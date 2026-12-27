import type { SupabaseClient } from '@supabase/supabase-js'
import type { ChatMessage } from './types'
import { aiContextMessageLimit } from './defaults'

interface DbMessage {
  sender_type: 'customer' | 'agent' | 'bot'
  content_text: string | null
  interactive_payload?: {
    button_label?: string
    buttons?: { title: string }[]
    sections?: { rows: { title: string }[] }[]
  } | null
}

/** Put the choices back on a past message the assistant sent, so the model
 *  sees what the customer was offered (and keeps using the marker). */
function withChoices(m: DbMessage): string {
  const text = m.content_text!.trim()
  const p = m.interactive_payload
  if (m.sender_type !== 'bot' || !p) return text
  const titles = (p.buttons ?? p.sections?.flatMap((s) => s.rows) ?? []).map(
    (c) => c.title,
  )
  if (titles.length === 0) return text
  return `${text}\n\n[[CHOICES: ${[p.button_label ?? 'Choose', ...titles].join(' | ')}]]`
}

/**
 * Fetch the last N text messages of a conversation and map them to the
 * provider-neutral chat shape. Customer messages become `user`; agent
 * and bot messages become `assistant`. Interactive messages and taps are
 * included. Other messages (media, templates) are excluded — they carry no text to model.
 *
 * Ordered oldest-first (chronological) so the transcript reads
 * naturally and the most recent customer message lands last.
 */
export async function buildConversationContext(
  db: SupabaseClient,
  conversationId: string,
  limit: number = aiContextMessageLimit(),
): Promise<ChatMessage[]> {
  const { data, error } = await db
    .from('messages')
    .select('sender_type, content_text, interactive_payload')
    .eq('conversation_id', conversationId)
    .in('content_type', ['text', 'interactive'])
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error

  const rows = ((data ?? []) as DbMessage[]).reverse()
  return rows
    .filter((m) => m.content_text && m.content_text.trim())
    .map((m) => ({
      role: m.sender_type === 'customer' ? 'user' : 'assistant',
      content: withChoices(m),
    }))
}
