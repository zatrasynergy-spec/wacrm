import { describe, it, expect } from 'vitest'
import { findFixedPackage, notAlreadyIncluded } from './catalogue'
import { clientCode, isAcceptance, parseQuotationRequest } from './requests'
import { renderDocument } from './pdf'

const line =
  'Quotation requested: Standard Business Setup, USD 1,847, for Mfano Test Limited, to test@example.com. Scope: trade; capital under TZS 100m.\n\nYour quotation follows.'

describe('zatra documents', () => {
  it('reads the request line', () => {
    expect(parseQuotationRequest(line)).toEqual({
      kind: 'quotation',
      addons: [],
      packageName: 'Standard Business Setup',
      amount: 1847,
      clientName: 'Mfano Test Limited',
      email: 'test@example.com',
      scope: 'trade; capital under TZS 100m',
    })
    expect(isAcceptance('Quotation accepted: Standard Business Setup, Mfano Test Limited.')).toBe(true)
    expect(clientCode('Mfano Test Limited')).toBe('MT')
  })
  it('reads chosen add-ons and a direct pro-forma', () => {
    const r = parseQuotationRequest(
      line.replace('Quotation requested', 'Pro-forma requested').replace('\n\n', '\nAdd-ons: Registered Office Address, USD 600; Nominee Shareholder, USD 500.\n\n'),
    )
    expect(r?.kind).toBe('proforma')
    expect(r?.addons).toEqual([
      { packageName: 'Registered Office Address', amount: 600 },
      { packageName: 'Nominee Shareholder', amount: 500 },
    ])
  })
  it('never sells twice what a package covers', () => {
    const sbs = findFixedPackage('Standard Business Setup', 1847)!
    const extras = [findFixedPackage('Senior Advisory Session', 59)!, findFixedPackage('Registered Office Address', 600)!]
    expect(notAlreadyIncluded(sbs, extras).map((p) => p.code)).toEqual(['ROA'])
  })
  it('issues only fixed fees at the published figure', () => {
    expect(findFixedPackage('Standard Business Setup', 1847)?.code).toBe('SBS')
    expect(findFixedPackage('Standard Business Setup', 1500)).toBeNull()
    expect(findFixedPackage('Multi-Agency Mandates Desk', 14875)?.from).toBe(true)
    expect(
      parseQuotationRequest(line.replace('USD 1,847', 'fee to be scoped'))?.amount,
    ).toBe(0)
    expect(findFixedPackage('Work and residence permits, two people', 2500)?.code).toBe('WP2')
    expect(parseQuotationRequest(line.replace('USD 1,847', 'from USD 2,987'))?.amount).toBe(2987)
  })
  it('renders a PDF', async () => {
    const bytes = await renderDocument({
      kind: 'quotation',
      ref: 'ZCL/MT/SBS-001',
      pkg: findFixedPackage('Standard Business Setup', 1847)!,
      clientName: 'Mfano Test Limited',
      scope: 'trade; capital under TZS 100m; two Tanzanian shareholders',
      date: '27 December 2026',
      validUntil: '26 January 2027',
    })
    expect(Buffer.from(bytes.slice(0, 4)).toString()).toBe('%PDF')
  })
})
