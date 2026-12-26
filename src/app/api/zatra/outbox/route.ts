import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/flows/admin-client'
import { engineSendText } from '@/lib/flows/meta-send'

// ============================================================
// Zatra fork: checked outbox.
//
// The group's AI desks cannot hold a wacrm API key, so they write
// customer messages (quotations, consultation confirmations) into
// `public.zatra_outbox` instead. A row is sent only when a SECOND
// desk has approved it (DB constraint: checked_by <> maker_seat).
//
// A pg_cron job in the same database calls this route once a minute
// while approved rows exist, with a shared secret that lives only in
// `public.zatra_secrets` (service-role only) — nothing to configure
// in the host's environment.
//
// Guards, in order: secret, two-agent approval, known contact,
// stop list, WhatsApp's 24-hour customer window.
// ============================================================

export const maxDuration = 60

const BATCH = 10
const MAX_ATTEMPTS = 3
const WINDOW_MS = 24 * 60 * 60 * 1000
const STOP_TAG = 'Stop list'

interface OutboxRow {
  id: string
  account_id: string
  to_phone: string
  body: string
  maker_seat: string
  checked_by: string | null
  attempts: number
}

function digits(value: string): string {
  return value.replace(/\D/g, '')
}

export async function POST(request: Request) {
  const db = supabaseAdmin()

  const { data: secretRow } = await db
    .from('zatra_secrets')
    .select('value')
    .eq('name', 'outbox')
    .maybeSingle()
  const expected = (secretRow?.value as string | undefined) ?? ''
  if (!expected) {
    return NextResponse.json({ error: 'outbox not configured' }, { status: 503 })
  }
  const supplied = request.headers.get('x-zatra-outbox') ?? ''
  const suppliedBuf = Buffer.from(supplied)
  const expectedBuf = Buffer.from(expected)
  if (
    suppliedBuf.length !== expectedBuf.length ||
    !timingSafeEqual(suppliedBuf, expectedBuf)
  ) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: due, error } = await db
    .from('zatra_outbox')
    .select('id, account_id, to_phone, body, maker_seat, checked_by, attempts')
    .eq('status', 'approved')
    .lt('attempts', MAX_ATTEMPTS)
    .order('created_at', { ascending: true })
    .limit(BATCH)
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const result = { sent: 0, held: 0, failed: 0 }

  for (const row of (due ?? []) as OutboxRow[]) {
    // Claim: only one invocation may move a row out of 'approved'.
    const { data: claimed } = await db
      .from('zatra_outbox')
      .update({ status: 'sending', attempts: row.attempts + 1 })
      .eq('id', row.id)
      .eq('status', 'approved')
      .select('id')
    if (!claimed || claimed.length === 0) continue

    const finish = async (status: string, extra: Record<string, unknown> = {}) => {
      await db.from('zatra_outbox').update({ status, ...extra }).eq('id', row.id)
    }

    try {
      // Belt and braces: the DB constraint already enforces this.
      if (!row.checked_by || row.checked_by === row.maker_seat) {
        await finish('rejected', { error: 'not approved by a second desk' })
        result.held++
        continue
      }

      const phone = digits(row.to_phone)
      const { data: contacts } = await db
        .from('contacts')
        .select('id')
        .eq('account_id', row.account_id)
        .or(`phone_normalized.eq.${phone},phone.eq.${phone},phone.eq.+${phone}`)
        .limit(1)
      const contactId = contacts?.[0]?.id as string | undefined
      if (!contactId) {
        await finish('failed', { error: 'no contact with this number' })
        result.failed++
        continue
      }

      const { data: tagged } = await db
        .from('contact_tags')
        .select('id, tags!inner(name)')
        .eq('contact_id', contactId)
        .eq('tags.name', STOP_TAG)
        .limit(1)
      if (tagged && tagged.length > 0) {
        await finish('blocked_stop', { error: 'contact is on the stop list' })
        result.held++
        continue
      }

      const { data: convs } = await db
        .from('conversations')
        .select('id, user_id, last_inbound_at')
        .eq('account_id', row.account_id)
        .eq('contact_id', contactId)
        .order('last_message_at', { ascending: false, nullsFirst: false })
        .limit(1)
      const conv = convs?.[0] as
        | { id: string; user_id: string; last_inbound_at: string | null }
        | undefined
      const lastInbound = conv?.last_inbound_at
        ? new Date(conv.last_inbound_at).getTime()
        : 0
      if (!conv || Date.now() - lastInbound > WINDOW_MS) {
        await finish('window_closed', {
          error: 'customer has not written in the last 24 hours',
        })
        result.held++
        continue
      }

      const sent = await engineSendText({
        accountId: row.account_id,
        userId: conv.user_id,
        conversationId: conv.id,
        contactId,
        text: row.body,
        aiGenerated: true,
      })
      await finish('sent', {
        sent_at: new Date().toISOString(),
        wa_message_id: sent.whatsapp_message_id,
        error: null,
      })
      result.sent++
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      const final = row.attempts + 1 >= MAX_ATTEMPTS
      await finish(final ? 'failed' : 'approved', { error: message.slice(0, 500) })
      result.failed++
    }
  }

  return NextResponse.json(result)
}
