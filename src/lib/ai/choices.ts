// Zatra fork: tappable answers. The model ends a reply with
// [[CHOICES: <list button label> | <choice> | <choice> ...]] and the
// auto-reply sends it as WhatsApp reply buttons or a list.

/** Prefix of the ids on buttons/rows the assistant sends, so the webhook
 *  knows a tap on one should be answered by the assistant. */
export const AI_CHOICE_ID_PREFIX = 'zai_'

const MARKER = /\[\[CHOICES:([^\]]*)\]\]/g

export interface ParsedChoices {
  body: string
  buttonLabel: string
  choices: string[]
}

export function parseChoices(text: string): ParsedChoices {
  const matches = [...text.matchAll(MARKER)]
  const body = text.replace(MARKER, '').trim()
  const parts = (matches.at(-1)?.[1] ?? '')
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean)
  const [buttonLabel = '', ...choices] = parts
  return { body, buttonLabel, choices: [...new Set(choices)] }
}

/** Plain-text form, used when an interactive message cannot be sent. */
export function choicesAsText(text: string): string {
  const { body, choices } = parseChoices(text)
  if (choices.length === 0) return body
  return `${body}\n\n${choices.map((c, i) => `${i + 1}. ${c}`).join('\n')}`
}

/** Which WhatsApp control fits, within Meta's limits. */
export function choiceKind(p: ParsedChoices): 'buttons' | 'list' | 'text' {
  const n = p.choices.length
  if (!p.body || n < 2 || n > 10) return 'text'
  if (n <= 3 && p.choices.every((c) => c.length <= 20)) return 'buttons'
  return p.choices.every((c) => c.length <= 24) ? 'list' : 'text'
}
