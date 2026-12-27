// The two lines the assistant writes when a client asks or accepts.

export interface QuotationRequest {
  packageName: string
  amount: number
  clientName: string
  email: string
  scope: string
}

const REQUEST =
  /^Quotation requested:\s*(.+?),\s*USD\s*([\d,]+)(?:\s+a year)?,\s*for\s+(.+?),\s*to\s+([^\s,]+@[^\s,]+\.[a-z]{2,}?)\.?\s+Scope:\s*(.+)$/im

export function parseQuotationRequest(text: string): QuotationRequest | null {
  const m = text.match(REQUEST)
  if (!m) return null
  return {
    packageName: m[1].trim(),
    amount: Number(m[2].replace(/,/g, '')),
    clientName: m[3].trim().slice(0, 90),
    email: m[4].trim(),
    scope: m[5].trim().replace(/\.$/, '').slice(0, 400),
  }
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
