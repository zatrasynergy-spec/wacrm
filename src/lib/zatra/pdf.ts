// Zatra house document (A4): quotation with proposal, or pro-forma.
import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { LOGO_PATH, LOGO_VIEWBOX, MONTSERRAT_BOLD, MONTSERRAT_REGULAR } from './assets'
import type { FixedPackage } from './catalogue'
import { FEES_STATED_AT, governmentFees } from './government-fees'

const hex = (h: string) =>
  rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255)
const INK = hex('#0B0E12'), RED = hex('#900303'), SEC = hex('#6B7078'), LABEL = hex('#5A5E64')
const FAINT = hex('#8C9098'), ZEBRA = hex('#F1F3F7'), HAIR = hex('#E4E8EF'), LOGO = hex('#F6010F')
const W = 595.3, H = 841.9, L = 54, R = 56, CW = W - L - R, BOTTOM = 72

export interface DocInput {
  kind: 'quotation' | 'proforma'
  ref: string
  againstRef?: string
  pkg: FixedPackage
  addons?: FixedPackage[]
  clientName: string
  scope: string
  date: string
  validUntil: string
  /** Typed by the owner; printed on pro-formas only. */
  paymentDetails?: string
}

export async function renderDocument(d: DocInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  const reg = await pdf.embedFont(Buffer.from(MONTSERRAT_REGULAR, 'base64'), { subset: true })
  const bold = await pdf.embedFont(Buffer.from(MONTSERRAT_BOLD, 'base64'), { subset: true })
  const indicative = !!d.pkg.from
  const title = d.kind === 'proforma' ? 'Pro-Forma Invoice' : indicative ? 'Indicative Quotation' : 'Quotation'
  pdf.setTitle(`${title} ${d.ref} · ${d.pkg.name}`)
  pdf.setAuthor('Zatra Consultants Limited')

  const pages: PDFPage[] = []
  let page!: PDFPage
  let y = 0 // distance from the top
  const addPage = (top: number) => {
    page = pdf.addPage([W, H])
    pages.push(page)
    y = top
  }
  const text = (s: string, x: number, top: number, size: number, font: PDFFont = reg, color = INK) =>
    page.drawText(s, { x, y: H - top - size, size, font, color })
  const right = (s: string, edge: number, top: number, size: number, font: PDFFont = reg, color = INK) =>
    text(s, edge - font.widthOfTextAtSize(s, size), top, size, font, color)
  const rule = (top: number, t: number, color = INK, x = L, width = CW) =>
    page.drawRectangle({ x, y: H - top - t, width, height: t, color })
  const logo = (x: number, top: number, width: number) => {
    const [vx, vy, vw] = LOGO_VIEWBOX
    const k = width / vw
    page.drawSvgPath(LOGO_PATH, { x: x - vx * k, y: H - top + vy * k, scale: k, color: LOGO, borderWidth: 0 })
  }
  const wrap = (s: string, font: PDFFont, size: number, width: number) => {
    const lines: string[] = []
    let line = ''
    for (const word of s.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word
      if (line && font.widthOfTextAtSize(next, size) > width) {
        lines.push(line)
        line = word
      } else line = next
    }
    if (line) lines.push(line)
    return lines
  }
  const need = (h: number) => {
    if (y + h > H - BOTTOM) addPage(54)
  }
  const para = (s: string, size = 10, color = INK, after = 8, font: PDFFont = reg) => {
    for (const line of wrap(s, font, size, CW)) {
      need(size * 1.4)
      text(line, L, y, size, font, color)
      y += size * 1.4
    }
    y += after
  }
  let section = 0
  const heading = (s: string) => {
    need(80)
    y += 14
    text(`${++section}.  ${s.toUpperCase()}`, L, y, 9.5, bold)
    y += 20
  }
  const table = (head: [string, string], rows: [string, string][], total?: [string, string]) => {
    need(20 + Math.min(rows.length, 3) * 17)
    rule(y, 17, INK)
    text(head[0].toUpperCase(), L + 7, y + 5, 7, bold, rgb(1, 1, 1))
    right(head[1].toUpperCase(), W - R - 7, y + 5, 7, bold, rgb(1, 1, 1))
    y += 17
    rows.forEach(([a, b], i) => {
      const lines = wrap(a, reg, 8.5, CW - 110)
      const h = 8 + lines.length * 11.5
      need(h)
      if (i % 2 === 1) rule(y, h, ZEBRA)
      lines.forEach((ln, j) => text(ln, L + 7, y + 5 + j * 11.5, 8.5))
      right(b, W - R - 7, y + 5, 8.5)
      y += h
      rule(y, 0.25, HAIR)
    })
    if (total) {
      need(24)
      rule(y, 1.25)
      text(total[0].toUpperCase(), L + 7, y + 8, 7.5, bold)
      right(total[1], W - R - 7, y + 7, 9, bold)
      y += 23
      rule(y, 1.25)
    }
    y += 12
  }

  const govFees = () => {
    heading('Government fees, paid at cost, not invoiced by Zatra')
    const fees = governmentFees(services.map((s) => s.code), d.scope)
    if (fees.length === 0) {
      para('No government fee applies to the service on this document.')
      return
    }
    const header = () => {
      rule(y, 17, INK)
      const white = rgb(1, 1, 1)
      text('ITEM AND LEGAL BASIS', L + 7, y + 5, 7, bold, white)
      text('PAID TO', L + 300, y + 5, 7, bold, white)
      right('AMOUNT', W - R - 7, y + 5, 7, bold, white)
      y += 17
    }
    need(60)
    header()
    fees.forEach((f, i) => {
      const item = wrap(f.item, reg, 8.5, 282)
      const basis = wrap(f.basis, reg, 7, 282)
      const h = 9 + item.length * 11.5 + basis.length * 9.5
      if (y + h > H - BOTTOM) {
        addPage(54)
        header()
      }
      if (i % 2 === 1) rule(y, h, ZEBRA)
      item.forEach((s, j) => text(s, L + 7, y + 5 + j * 11.5, 8.5))
      basis.forEach((s, j) => text(s, L + 7, y + 5 + item.length * 11.5 + j * 9.5, 7, reg, SEC))
      wrap(f.paidTo, reg, 8, 82).forEach((s, j) => text(s, L + 300, y + 5 + j * 11, 8))
      right(f.amount, W - R - 7, y + 5, 8.5)
      y += h
      rule(y, 0.25, HAIR)
    })
    const known = fees.reduce((sum, f) => sum + (f.tzs ?? 0), 0)
    if (known > 0) {
      need(24)
      rule(y, 1.25)
      text('FIXED TZS ITEMS ABOVE', L + 7, y + 8, 7.5, bold)
      right(`TZS ${known.toLocaleString('en-US')}`, W - R - 7, y + 7, 9, bold)
      y += 23
      rule(y, 1.25)
    }
    y += 10
    para(`Fees as the instruments print them, stated at ${FEES_STATED_AT}. They are paid to the authority against its control number, and the amount on the control number governs on the day of payment. They are not part of the Zatra professional fee.`, 9, SEC)
  }

  // Letterhead
  addPage(43)
  logo(L, y + 12, 112.5)
  page.drawRectangle({ x: L + 147.5, y: H - y - 64, width: 0.5, height: 64, color: HAIR })
  const firm: [string, number, PDFFont, typeof INK][] = [
    ['ZATRA CONSULTANTS LIMITED', 8, bold, INK],
    [d.pkg.desk.toUpperCase(), 6, bold, LABEL],
    ['First Floor, Mwenge Tower, Sinza A, Sam Nujoma Road', 6.5, reg, SEC],
    ['Opposite Mlimani City, Dar es Salaam, Tanzania', 6.5, reg, SEC],
    ['+255 788 466 212  ·  WhatsApp +255 703 912 965', 6.5, reg, SEC],
    ['sales@zatra.co  ·  zatra.co', 6.5, reg, SEC],
  ]
  let fy = y + 6
  for (const [s, size, font, color] of firm) {
    right(s, W - R, fy, size, font, color)
    fy += size + 3.6
  }
  y += 76
  rule(y, 1.5)
  rule(y + 14, 0.5, HAIR)
  y += 23
  text('PRIVATE AND CONFIDENTIAL', L, y, 6.5, bold)
  right(title.toUpperCase(), W - R, y, 6.5, bold, FAINT)
  y += 22
  const ink = d.kind === 'quotation' ? d.pkg.titleInk : 'Pro-Forma Invoice'
  for (const [s, color] of [[ink, INK], [`${d.pkg.name}.`, RED]] as const) {
    for (const line of wrap(s.toUpperCase(), bold, 20, CW)) {
      text(line, L, y, 20, bold, color)
      y += 24
    }
  }
  y += 8
  rule(y, 1.25)
  y += 11
  const meta: [string, string][] = [
    ['FOR', d.clientName],
    ['FROM', 'Zatra Consultants Limited'],
    ['DATE', `${d.date}  ·  Reference ${d.ref}${d.againstRef ? `  ·  Against ${d.againstRef}` : ''}`],
  ]
  for (const [k, v] of meta) {
    text(k, L, y + 1.5, 6.5, bold, LABEL)
    for (const line of wrap(v, reg, 9, CW - 40)) {
      text(line, L + 40, y, 9)
      y += 12
    }
    y += 3
  }
  y += 6
  rule(y, 0.5, HAIR)
  y += 14

  const services = [d.pkg, ...(d.addons ?? [])]
  const usd = (n: number) => `USD ${n.toLocaleString('en-US')}.00`
  const fee = `${indicative ? 'from ' : ''}${usd(services.reduce((sum, s) => sum + s.amount, 0))}`
  const feeRows: [string, string][] = services.map((s) => [
    `${s.name}${s.perYear ? ', one year' : ''}`,
    s.upTo
      ? `${usd(s.amount)} to ${s.upTo.toLocaleString('en-US')}.00`
      : `${s.from ? 'from ' : ''}${usd(s.amount)}`,
  ])

  if (d.kind === 'quotation') {
    para(`This quotation sets out what Zatra Consultants Limited will deliver for ${d.clientName}, the fee and the terms. It rests on the particulars given by the Client: ${d.scope}.`)
    heading('What Zatra delivers')
    para(services.flatMap((s) => s.delivers).join('  ·  '), 9)
    heading('Professional fee')
    table(['Description', 'USD'], feeRows, ['Total professional fee', fee])
    para('No VAT is charged on this professional fee. The invoice is issued in Tanzanian shillings; the USD figure is indicative.', 9, SEC)
    govFees()
    heading('Timeline')
    para(services.map((s) => (services.length > 1 ? `${s.name}: ${s.timeline}` : s.timeline)).join(' '))
    heading('Exclusions')
    // A service the client chose is not an exclusion.
    const chosen = services.map((s) => s.code)
    const excludes = d.pkg.excludes.filter(
      (x) =>
        !(chosen.some((c) => c.startsWith('WP')) && /work and residence permit/i.test(x)) &&
        !((chosen.includes('NOM') || chosen.includes('NED')) && /^nominee/i.test(x)),
    )
    para(`${services.length > 1 ? 'Outside the services listed above: ' : ''}${excludes.join('. ')}.`)
    para('Approval is not guaranteed and rests with the issuing authority or bank.', 9, SEC)
    heading('Acceptance and payment')
    para('The professional fee is payable in full on acceptance, before work starts. The Refund Policy published on zatra.co applies.')
    para(
      indicative
        ? `This is an indicative quotation at the published starting fee. The exact professional fee is confirmed in writing after scoping, and nothing is payable until the Client has accepted that figure. Valid until ${d.validUntil}.`
        : `To accept, the Client replies ACCEPT with the full legal name in the same WhatsApp chat. This quotation is valid until ${d.validUntil}.`,
    )
  } else {
    para(
      d.againstRef
        ? `This pro-forma invoice is raised against quotation ${d.againstRef}, accepted by the Client. Government fees are not invoiced by Zatra.`
        : `This pro-forma invoice is raised at the request of ${d.clientName} for the services chosen. It rests on the particulars given by the Client: ${d.scope}. Government fees are not invoiced by Zatra.`,
    )
    heading('Professional fee')
    table(['Description', 'USD'], feeRows, ['Amount due', fee])
    para('No VAT is charged on this professional fee. This is not a tax invoice.', 9, SEC)
    govFees()
    heading('Terms')
    para('Payment: due in full now, before work starts, settled in Tanzanian shillings at the Bank of Tanzania mean indicative rate on the date of payment.')
    const account = d.paymentDetails?.trim()
    if (account) {
      para(`Remittance: quote ${d.ref} and pay only into this account.`)
      for (const line of account.split(/\r?\n/).filter(Boolean)) para(line, 10, INK, 1, bold)
      y += 7
    } else {
      para(`Remittance: to Zatra Consultants Limited, quoting ${d.ref}. Account details accompany the Service Agreement. Do not pay into any account sent in a chat message.`)
    }
    para(`Validity: until ${d.validUntil}.`)
  }

  need(40)
  y += 6
  rule(y, 1.25)
  y += 9
  text(`Issued by the ${d.pkg.desk}`, L, y, 8, bold)
  y += 13
  text('Zatra Consultants Limited  ·  sales@zatra.co', L, y, 7, reg, SEC)

  pages.forEach((p, i) => {
    page = p
    rule(H - 52, 0.5, HAIR)
    logo(L, H - 45, 64.5)
    const strip = 'COMPANY SETUP · MINING & MINERALS · PERMITS & PEOPLE · TAX & TRA · AGRI & TRADE'
    text(strip, (W - bold.widthOfTextAtSize(strip, 5.5)) / 2, H - 43, 5.5, bold)
    const conf = 'Confidential. Prepared for the addressee and not for circulation.'
    text(conf, (W - reg.widthOfTextAtSize(conf, 5.5)) / 2, H - 32, 5.5, reg, FAINT)
    right(`Page ${i + 1} of ${pages.length}`, W - R, H - 40, 6, reg, FAINT)
  })

  return pdf.save()
}
