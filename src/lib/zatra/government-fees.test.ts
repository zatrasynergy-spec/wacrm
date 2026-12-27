import { describe, it, expect } from 'vitest'
import { governmentFees, registrationFee, shareCapital } from './government-fees'
import { parseQuotationRequest } from './requests'

describe('government fees', () => {
  it('uses the register bands', () => {
    expect(registrationFee(1_000_000)).toBe(95_000)
    expect(registrationFee(10_000_000)).toBe(260_000)
    expect(registrationFee(100_000_000)).toBe(400_000)
    expect(registrationFee(20_000_000_000)).toBe(1_000_000)
  })
  it('totals only exact amounts, and never guesses a capital', () => {
    expect(shareCapital('capital under TZS 100m')).toBeNull()
    expect(shareCapital('share capital TZS 100 million')).toBeNull()
    const r = parseQuotationRequest(
      'Quotation requested: Standard Business Setup, USD 1,847, for A Ltd, to a@b.com. Scope: trade.\nShare capital: TZS 10,000,000.',
    )!
    expect(shareCapital(r.scope)).toBe(10_000_000)
    const total = governmentFees(['SBS'], r.scope).reduce((s, f) => s + (f.tzs ?? 0), 0)
    expect(total).toBe(330_000)
    expect(governmentFees(['SAS'], '')).toEqual([])
  })
})
