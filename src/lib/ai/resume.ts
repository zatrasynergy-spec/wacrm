// Zatra fork: a chat handed to a person goes back to the assistant when
// nobody has replied for two hours. Never for the stop list.
import type { SupabaseClient } from '@supabase/supabase-js'

const QUIET_MS = 2 * 60 * 60 * 1000

export async function resumeIfUnattended(
  db: SupabaseClient,
  conversationId: string,
  contactId: string,
): Promise<boolean> {
  try {
    const { data: stopped, error: tagError } = await db
      .from('contact_tags')
      .select('id, tags!inner(name)')
      .eq('contact_id', contactId)
      .eq('tags.name', 'Stop list')
      .limit(1)
    if (tagError || (stopped && stopped.length > 0)) return false

    const { data: replies, error } = await db
      .from('messages')
      .select('id')
      .eq('conversation_id', conversationId)
      .in('sender_type', ['agent', 'bot'])
      .gte('created_at', new Date(Date.now() - QUIET_MS).toISOString())
      .limit(1)
    if (error || (replies && replies.length > 0)) return false

    const { error: updateError } = await db
      .from('conversations')
      .update({ ai_autoreply_disabled: false, assigned_agent_id: null, ai_reply_count: 0 })
      .eq('id', conversationId)
    return !updateError
  } catch {
    return false
  }
}
