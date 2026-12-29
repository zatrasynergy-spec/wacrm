// Zatra fork: nightly backup to the web host and a delivery self-test.
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { randomUUID } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { engineSendMedia } from '@/lib/flows/meta-send'
import { findFixedPackage } from './catalogue'
import { renderDocument } from './pdf'

/** Business records only. Never tables holding keys or tokens. */
const TABLES = [
  'accounts', 'contacts', 'contact_tags', 'tags', 'contact_notes', 'conversations',
  'messages', 'deals', 'pipelines', 'pipeline_stages', 'quick_replies',
  'ai_knowledge_documents', 'zatra_documents', 'zatra_outbox',
]
const KEEP = 30

export async function runBackup(db: SupabaseClient) {
  const data: Record<string, unknown[]> = {}
  for (const table of TABLES) {
    const rows: unknown[] = []
    for (let from = 0; ; from += 1000) {
      const { data: page, error } = await db.from(table).select('*').range(from, from + 999)
      if (error) throw new Error(`${table}: ${error.message}`)
      rows.push(...(page ?? []))
      if (!page || page.length < 1000) break
    }
    data[table] = rows
  }
  const { data: config } = await db.from('ai_configs').select('system_prompt, model, provider')
  data.ai_instructions = config ?? []

  // Outside the published site, so a deploy never removes it and the web never serves it.
  const dir = join(homedir(), 'zatra-backups')
  await mkdir(dir, { recursive: true, mode: 0o700 })
  const file = `wacrm-${new Date().toISOString().slice(0, 10)}.json.gz`
  const bytes = gzipSync(JSON.stringify(data))
  await writeFile(join(dir, file), bytes, { mode: 0o600 })
  const old = (await readdir(dir)).filter((f) => f.startsWith('wacrm-')).sort().slice(0, -KEEP)
  await Promise.all(old.map((f) => unlink(join(dir, f))))
  return {
    file,
    dir,
    bytes: bytes.length,
    rows: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])),
  }
}

/** The owner's own handset: the only number a self-test may write to. */
const TEST_PHONE = '255747912965'

export async function runSelfTest(db: SupabaseClient, conversationId: string) {
  const { data: conv } = await db
    .from('conversations')
    .select('id, account_id, user_id, contact_id, contacts(phone)')
    .eq('id', conversationId)
    .single()
  const contact = conv?.contacts as unknown as { phone: string } | null
  if (!conv || contact?.phone.replace(/\D/g, '') !== TEST_PHONE) {
    throw new Error('self-test is limited to the owner test number')
  }
  const bytes = await renderDocument({
    kind: 'quotation',
    ref: 'ZCL/TEST/SBS-000',
    pkg: findFixedPackage('Standard Business Setup', 1847)!,
    clientName: 'TEST ONLY, please ignore',
    scope: 'delivery test; share capital TZS 10,000,000',
    date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Dar_es_Salaam' }),
    validUntil: 'not valid: test document',
  })
  const path = `account-${conv.account_id}/documents/${randomUUID()}.pdf`
  const upload = await db.storage.from('chat-media').upload(path, bytes, { contentType: 'application/pdf' })
  if (upload.error) throw new Error(upload.error.message)
  const sent = await engineSendMedia({
    accountId: conv.account_id as string,
    userId: conv.user_id as string,
    conversationId: conv.id as string,
    contactId: conv.contact_id as string,
    kind: 'document',
    link: `/api/media/chat-media/${path}`,
    filename: 'Zatra-TEST-Quotation.pdf',
    caption: 'TEST from Zatra systems: checking that quotation PDFs arrive. Nothing to pay or accept.',
  })
  await db
    .from('messages')
    .update({ media_url: `/api/media/chat-media/${path}` })
    .eq('conversation_id', conv.id)
    .eq('message_id', sent.whatsapp_message_id)
  return { messageId: sent.whatsapp_message_id }
}
