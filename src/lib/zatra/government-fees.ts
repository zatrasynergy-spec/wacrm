// Government fees shown on every document, from Zatra Handbook 06
// (Tanzania Government Fees 2026, fees stated at 26 September 2026).
// Never add a figure here that is not in that register.

export const FEES_STATED_AT = '26 September 2026'

export interface GovFee {
  item: string
  basis: string
  paidTo: string
  amount: string
  /** Set only when the amount is certain, so it can be totalled. */
  tzs?: number
}

const BANDS: [number, number][] = [
  [1_000_000, 95_000], [5_000_000, 175_000], [20_000_000, 260_000],
  [50_000_000, 290_000], [100_000_000, 400_000], [500_000_000, 450_000],
  [1_000_000_000, 500_000], [10_000_000_000, 600_000], [Infinity, 1_000_000],
]

/** F0001: registration fee by nominal share capital. */
export function registrationFee(capital: number): number {
  return BANDS.find(([upTo]) => capital <= upTo)![1]
}

/** "share capital TZS 10,000,000" as written into the scope. */
export function shareCapital(scope: string): number | null {
  const m = scope.match(/share capital\s*(?:of\s*)?TZS\s*([\d,]+)(?![\d,]*\s*(?:m\b|million|bn|billion))/i)
  const n = m ? Number(m[1].replace(/,/g, '')) : 0
  return n > 20_000 ? n : null
}

const tzs = (n: number) => `TZS ${n.toLocaleString('en-US')}`
const COMPANIES = 'Companies Act Cap. 212 R.E. 2023, s.458'
const PERMITS = 'Non-Citizens (Employment Regulation) Act Cap. 436 R.E. 2023'
const IMMIGRATION = 'Immigration Act Cap. 54 R.E. 2023, s.50(1)(j)'

function setupFees(capital: number | null): GovFee[] {
  return [
    { item: 'Company name reservation', basis: COMPANIES, paidTo: 'BRELA', amount: tzs(50_000), tzs: 50_000 },
    capital
      ? { item: `Company registration, share capital ${tzs(capital)}`, basis: COMPANIES, paidTo: 'BRELA', amount: tzs(registrationFee(capital)), tzs: registrationFee(capital) }
      : { item: 'Company registration, by nominal share capital: up to 1m 95,000; to 5m 175,000; to 20m 260,000; to 50m 290,000; to 100m 400,000; to 500m 450,000; to 1bn 500,000; to 10bn 600,000; above 1,000,000 (TZS)', basis: COMPANIES, paidTo: 'BRELA', amount: 'By capital' },
    { item: 'Stamp duty on the memorandum and articles, TZS 10,000 each', basis: 'Stamp Duty Act Cap. 189 R.E. 2023', paidTo: 'TRA', amount: tzs(20_000), tzs: 20_000 },
    { item: 'Filing of each further document required by the Registrar, including beneficial ownership forms', basis: COMPANIES, paidTo: 'BRELA', amount: 'TZS 22,000 each' },
    { item: 'Business licence, set by the activity and the place of business; foreign-owned businesses pay the US dollar rows. Renewed every 12 months', basis: 'Business Licensing Act Cap. 101 R.E. 2023, Schedule', paidTo: 'BRELA or the council', amount: 'By activity' },
  ]
}

function permitFees(people: number): GovFee[] {
  const each = people > 1 ? ', for each of the two people' : people === 1 ? '' : ', per person'
  return [
    { item: `Work permit${each}: USD 1,000 for Class A (investor) and Class C (other professions), USD 500 for Class B (prescribed professions)`, basis: PERMITS, paidTo: 'Labour Commissioner', amount: 'USD 500 to 1,000' },
    { item: `Residence permit${each} (none is granted without a work permit): Class A investor USD 3,000 (East African citizens USD 1,500); Class B employee USD 2,000 (East African citizens USD 500)`, basis: IMMIGRATION, paidTo: 'Immigration', amount: 'USD 500 to 3,000' },
    { item: `Re-entry pass${each}, per applicant and dependant`, basis: IMMIGRATION, paidTo: 'Immigration', amount: 'USD 50' },
  ]
}

const TISEZA = 'Investment and Special Economic Zones Regulations 2025, GN 466 of 2025'
const MINING_DEALER = 'Mining (Minerals and Mineral Concentrates Trading) Regulations 2018, GN 2 of 2018'

function regulatedFees(scope: string): GovFee[] {
  const fees: GovFee[] = [
    { item: 'TISEZA certificate of incentives, only where sought: TZS 4,000,000 domestic, TZS 6,000,000 foreign or joint venture. Minimum investment capital TZS 150,000,000 domestic, TZS 1,500,000,000 foreign or joint venture', basis: TISEZA, paidTo: 'TISEZA', amount: 'If sought' },
  ]
  if (/mining|mineral|gold|gemstone/i.test(scope)) {
    fees.push(
      { item: 'Mineral dealer licence, where the business is trading: application USD 200; licence for gold, metallic and coloured gemstones USD 1,000. The company must be at least 25% Tanzanian-held', basis: MINING_DEALER, paidTo: 'Mining Commission', amount: 'USD 1,200' },
      { item: 'Other mineral rights are charged by licence class, confirmed once the activity is fixed. A Primary Mining Licence is not available to foreigners', basis: 'Mining Act Cap. 123 R.E. 2023; GN 1 of 2018', paidTo: 'Mining Commission', amount: 'By class' },
    )
  }
  return fees
}

/** Government fees for the chosen services (catalogue codes). */
export function governmentFees(codes: string[], scope: string): GovFee[] {
  const fees: GovFee[] = []
  const filing = (item: string): GovFee => ({ item, basis: COMPANIES, paidTo: 'BRELA', amount: 'TZS 22,000 per form' })
  for (const code of codes) {
    if (code === 'SBS') fees.push(...setupFees(shareCapital(scope)))
    if (code === 'EXE' || code === 'MAD') {
      fees.push(...setupFees(shareCapital(scope)), ...regulatedFees(scope))
      // Investor and work clients need both permits; skip if a permit add-on lists them.
      if (/foreign|expat|non-citizen/i.test(scope) && !codes.some((c) => c.startsWith('WP'))) {
        fees.push(...permitFees(0))
      }
    }
    if (code === 'CR' || code === 'FTC' || code === 'FO') {
      fees.push(
        { item: 'Filing of the annual return', basis: COMPANIES, paidTo: 'BRELA', amount: tzs(22_000), tzs: 22_000 },
        { item: 'Business licence renewal, set by the activity and the place of business', basis: 'Business Licensing Act Cap. 101 R.E. 2023, Schedule', paidTo: 'BRELA or the council', amount: 'By activity' },
      )
    }
    if (code === 'WP1') fees.push(...permitFees(1))
    if (code === 'WP2') fees.push(...permitFees(2))
    if (code === 'NOM') fees.push(filing('Beneficial ownership filing for the nominee shareholding'))
    if (code === 'NED') fees.push(filing('Filing of the director appointment'))
    if (code === 'ROA') fees.push(filing('Filing of the registered office, where it changes'))
  }
  return fees
}
