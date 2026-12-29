import { timingSafeEqual } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'

/** The timer's shared secret lives only in `zatra_secrets`. */
export async function hasTimerSecret(db: SupabaseClient, request: Request): Promise<boolean> {
  const { data } = await db.from('zatra_secrets').select('value').eq('name', 'outbox').maybeSingle()
  const expected = Buffer.from((data?.value as string | undefined) ?? '')
  const supplied = Buffer.from(request.headers.get('x-zatra-outbox') ?? '')
  return expected.length > 0 && supplied.length === expected.length && timingSafeEqual(supplied, expected)
}
