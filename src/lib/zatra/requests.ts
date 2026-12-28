// The two lines the assistant writes when a client asks or accepts.

export interface Line {
  packageName: string
  amount: number
}

export interface QuotationRequest {
  kind: 'quotation' | 'proforma'
  addons: Line[]
  packageName: string
  amount: number
  clientName: string
  email: string
  scope: string
}

const REQUEST =
  /^(Quotation|Pro-forma) requested:\s*(.+?),\s*(?:(?:from\s+)?USD\s*([\d,]+)(?:\s+a year)?|fee to be scoped),\s*for\s+(.+?),\s*to\s+([^\s,]+@[^\s,]+\.[a-z]{2,}?)\.?\s+Scope:\s*(.+)$/im

export function parseQuotationRequest(text: string): QuotationRequest | null {
  const m = text.match(REQUEST)
  if (!m) return null
  return {
    kind: m[1].toLowerCase() === 'quotation' ? 'quotation' : 'proforma',
    addons: parseAddons(text),
    packageName: m[2].trim(),
    amount: m[3] ? Number(m[3].replace(/,/g, '')) : 0,
    clientName: m[4].trim().slice(0, 90),
    email: m[5].trim(),
    scope: withCapital(m[6].trim().replace(/\.$/, '').slice(0, 400), text),
  }
}

/** Keep an exact "Share capital: TZS n" line with the scope. */
function withCapital(scope: string, text: string): string {
  const capital = text.match(/^Share capital:\s*TZS\s*([\d,]+)\s*\.?\s*$/im)?.[1]
  const withShare = capital ? `${scope}; share capital TZS ${capital.replace(/,$/, '')}` : scope
  // Items the client says they do not need. The package fee does not change.
  const skip = text.match(/^Not required:\s*(.+?)\.?\s*$/im)?.[1]
  return skip && !/^none\b/i.test(skip)
    ? `${withShare}; not required by the Client, with the package fee unchanged: ${skip.slice(0, 200)}`
    : withShare
}

/** "Add-ons: <name>, USD <fee>; <name>, USD <fee>." on its own line. */
function parseAddons(text: string): Line[] {
  const line = text.match(/^Add-ons:\s*(.+)$/im)?.[1]
  if (!line || /^none\b/i.test(line)) return []
  return line
    .replace(/\.\s*$/, '')
    .split(';')
    .map((part) => part.match(/^\s*(.+),\s*USD\s*([\d,]+)/i))
    .map((m) => ({
      packageName: m?.[1].trim() ?? '',
      amount: m ? Number(m[2].replace(/,/g, '')) : 0,
    }))
}

export function isAcceptance(text: string): boolean {
  return /^Quotation accepted:/im.test(text)
}

export function clientCode(name: string): string {
  const words = name
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !['LIMITED', 'LTD', 'THE', 'CO', 'COMPANY', 'MR', 'MRS', 'MS'].includes(w))
  const code = words.length > 1 ? words.map((w) => w[0]).join('') : (words[0] ?? 'CL')
  return code.slice(0, 4)
}
