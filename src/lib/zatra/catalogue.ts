// Fixed fees published on www.zatra.co/pricing/ (read 27 December 2026).
// Only fixed fees are listed: "from" and range fees are never issued
// automatically. The live page is re-checked before every issue.

export interface FixedPackage {
  code: string
  name: string
  match: RegExp
  amount: number
  perYear?: boolean
  /** Published as "from": quoted as indicative, never invoiced. */
  from?: boolean
  desk: string
  titleInk: string
  delivers: string[]
  timeline: string
  excludes: string
}

export const FIXED_PACKAGES: FixedPackage[] = [
  {
    code: 'EXE', name: 'Executive Investor & Regulated Setup', match: /executive investor/i, amount: 2987, from: true,
    desk: 'Company Setup Desk', titleInk: 'Investor and Regulated Setup',
    delivers: ['Everything in the Standard Business Setup', 'Fast Track mode', 'Named sector-licence and permit applications',
      'TISEZA eligibility and application support where applicable', 'Full enhanced bank KYC narrative',
      'A named senior adviser', '90-day compliance launch plan'],
    timeline: 'Fast Track: seven working days without a sector permit; with a sector permit, as the issuing authority processes it.',
    excludes: 'Environmental Impact Assessment and technical studies, environmental approvals beyond initial route mapping, land acquisition and due diligence, additional entities or applicants, litigation and hearings, laboratory and engineering studies, and government and third-party charges.',
  },
  {
    code: 'MAD', name: 'Multi-Agency Mandates Desk', match: /mandates desk/i, amount: 14875, from: true,
    desk: 'Company Setup Desk', titleInk: 'Multi-Agency Project',
    delivers: ['Senior project and regulatory route diagnosis', 'Multi-agency approval and dependency map',
      'NEMC screening and EIA pathway coordination where legally required', 'TISEZA eligibility and registration pathway',
      'Sector-regulator and operating-licence roadmap', 'A named senior mandate lead', '12-month implementation roadmap'],
    timeline: 'Route diagnosis begins after complete intake and initial acceptance.',
    excludes: 'The EIA technical study, regulator fees, land, laboratory and certification charges, and any guarantee of approval or outcome.',
  },
  {
    code: 'SBS', name: 'Standard Business Setup', match: /standard business setup/i, amount: 1847,
    desk: 'Company Setup Desk', titleInk: 'Company Registration',
    delivers: ['Company registration coordination', 'Incorporation documents', 'Tax-structure review',
      'Ordinary business-licence support', 'Bank-readiness checklist', 'Notarisation support',
      'Priority desk', '.tz domain, professional email and digital stamp'],
    timeline: 'Seven working days after complete documents for the core route, subject to authority processing.',
    excludes: 'Work and residence permits, nominee services, TISEZA support, environmental impact assessment, land work and government charges.',
  },
  {
    code: 'SAS', name: 'Senior Advisory Session', match: /advisory session/i, amount: 59,
    desk: 'Company Setup Desk', titleInk: 'Advisory',
    delivers: ['One session with a senior adviser'],
    timeline: 'Held Monday to Friday, 08:30 to 17:30 East Africa Time, at the booked time.',
    excludes: 'The fee is payable in full at booking and is not credited against a package.',
  },
  {
    code: 'WP2', name: 'Work and Residence Permits, Two People', match: /permit.*(two|2)\b/i, amount: 2500,
    desk: 'Permits & People Desk', titleInk: 'Work and Residence',
    delivers: ['Work and residence permit applications for two people'],
    timeline: 'Follows the issuing authority after complete documents.',
    excludes: 'Government and immigration charges, billed separately at cost.',
  },
  {
    code: 'WP1', name: 'Work and Residence Permits, One Person', match: /work (and|&) residence permit/i, amount: 1500,
    desk: 'Permits & People Desk', titleInk: 'Work and Residence',
    delivers: ['Work and residence permit applications for one person'],
    timeline: 'Follows the issuing authority after complete documents.',
    excludes: 'Government and immigration charges, billed separately at cost.',
  },
  {
    code: 'NOM', name: 'Nominee Shareholder', match: /nominee shareholder/i, amount: 500, perYear: true,
    desk: 'Company Setup Desk', titleInk: 'Corporate Service',
    delivers: ['Nominee shareholder for one year, subject to identity checks and a signed agreement'],
    timeline: 'Starts after identity checks and signature of the agreement.',
    excludes: 'Government charges.',
  },
  {
    code: 'NED', name: 'Non-Executive Director', match: /non-executive director/i, amount: 1000, perYear: true,
    desk: 'Company Setup Desk', titleInk: 'Corporate Service',
    delivers: ['Non-executive director for one year, subject to identity checks and a signed appointment letter'],
    timeline: 'Starts after identity checks and signature of the appointment letter.',
    excludes: 'Government charges.',
  },
  {
    code: 'ROA', name: 'Registered Office Address', match: /registered office/i, amount: 600, perYear: true,
    desk: 'Company Setup Desk', titleInk: 'Corporate Service',
    delivers: ['Registered office address for one year, paid annually'],
    timeline: 'Starts on receipt of the fee.',
    excludes: 'Government charges.',
  },
]

/** Rebuild the services of an issued document from its stored names. */
export function servicesByName(names: string): FixedPackage[] | null {
  const found = names.split(' + ').map((n) => FIXED_PACKAGES.find((p) => p.name === n))
  return found.every(Boolean) ? (found as FixedPackage[]) : null
}

export function findFixedPackage(name: string, amount: number): FixedPackage | null {
  const hit = FIXED_PACKAGES.find((p) => p.match.test(name))
  return hit && hit.amount === amount ? hit : null
}
