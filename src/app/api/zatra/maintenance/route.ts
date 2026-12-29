import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/flows/admin-client'
import { runBackup, runSelfTest } from '@/lib/zatra/maintenance'
import { hasTimerSecret } from '@/lib/zatra/secret'

export const maxDuration = 60

export async function POST(request: Request) {
  const db = supabaseAdmin()
  if (!(await hasTimerSecret(db, request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const body = (await request.json().catch(() => ({}))) as { task?: string; conversationId?: string }
  try {
    if (body.task === 'backup') return NextResponse.json(await runBackup(db))
    if (body.task === 'selftest' && body.conversationId) {
      return NextResponse.json(await runSelfTest(db, body.conversationId))
    }
    return NextResponse.json({ error: 'unknown task' }, { status: 400 })
  } catch (err) {
    console.error('[zatra maintenance]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}
