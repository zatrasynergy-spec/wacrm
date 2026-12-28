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
  /** Top of a published range. */
  upTo?: number
  desk: string
  titleInk: string
  delivers: string[]
  timeline: string
  excludes: string[]
}

export const FIXED_PACKAGES: FixedPackage[] = [
  {
    code: "SBS", name: "Standard Business Setup", match: /standard business setup/i, amount: 1847,
    desk: "Company Setup Desk", titleInk: "Company Registration",
    delivers: [
      "Company registration coordination",
      "Incorporation documents",
      "Tax-structure review",
      "Ordinary business-licence support",
      "Bank-readiness checklist and notarisation support",
      "Priority desk, escalation and more frequent updates",
      "Bank-readiness file prepared earlier",
      ".tz domain, professional email and digital rubber stamp",
      "BAKITA translation coordination for agreed documents",
      "Applicability review and initial registration guidance for NSSF, WCF, OSHA, TBS or TMDA",
    ],
    timeline: "Seven working days after complete documents for the core Standard route, subject to authority processing.",
    excludes: [
      "Work and residence permit processing",
      "Nominee director or shareholder service",
      "Full application execution, inspection coordination, testing and certification unless expressly stated in writing",
      "TISEZA application support",
      "Environmental Impact Assessment or environmental approvals",
      "Land or property work",
      "Government, regulator, bank and statutory charges",
    ],
  },
  {
    code: "EXE", name: "Executive Investor & Regulated Setup", match: /executive investor/i, amount: 2987, from: true,
    desk: "Company Setup Desk", titleInk: "Investor and Regulated Setup",
    delivers: [
      "Everything in the Standard Business Setup",
      "Fast Track mode",
      "Named sector-licence and permit applications",
      "TISEZA eligibility and application support where applicable",
      "Full enhanced bank-KYC narrative",
      "Named senior adviser and a 90-day compliance launch plan",
    ],
    timeline: "Fast Track: seven working days without a sector permit; with a sector permit, as the issuing authority processes it. Route diagnosis begins within three working days after complete intake.",
    excludes: [
      "Environmental Impact Assessment and environmental or social technical studies",
      "NEMC or other environmental approval work beyond initial route mapping",
      "Land acquisition, title, lease or property due diligence",
      "Additional entities beyond the agreed company structure",
      "Additional applicants beyond the agreed immigration scope",
      "Litigation, appeals or regulator hearings",
      "Independent laboratory tests, engineering studies or specialist certifications",
      "Government and third-party charges",
    ],
  },
  {
    code: "MAD", name: "Multi-Agency Mandates Desk", match: /mandates desk/i, amount: 14875, from: true,
    desk: "Company Setup Desk", titleInk: "Multi-Agency Project",
    delivers: [
      "Senior project and regulatory route diagnosis",
      "Multi-agency approval and dependency map",
      "NEMC screening and EIA or ESIA pathway coordination where legally required (Zatra does not conduct the study)",
      "TISEZA eligibility and investment-registration pathway",
      "Sector-regulator and operating-licence roadmap",
      "Named senior mandate lead and a 12-month implementation roadmap document",
    ],
    timeline: "Senior route diagnosis begins after complete intake and initial acceptance.",
    excludes: [
      "The EIA technical study itself",
      "Regulator fees, land, laboratory and certification charges",
      "Any guarantee of approval or outcome",
    ],
  },
  {
    code: "CR", name: "Compliance Renewal", match: /compliance renewal/i, amount: 1240, from: true, upTo: 1640, perYear: true,
    desk: "Tax & TRA Desk", titleInk: "Annual Programme",
    delivers: [
      "BRELA annual-return coordination and filing",
      "Beneficial-ownership status review and reminder",
      "One ordinary municipal or business-licence renewal",
      "Registered office and correspondence administration",
      "Annual statutory obligations calendar",
      "Corporate documents register and one annual review call",
      "Up to two reminder and escalation cycles per obligation",
      "Employer and workplace applicability review",
      "NSSF, WCF and OSHA status verification where registration applies",
      "Annual corporate compliance health check",
      "Standard email support",
    ],
    timeline: "Twelve months from acceptance.",
    excludes: [
      "Bookkeeping, payroll processing or recurring tax-return preparation unless expressly added",
      "Sector permits, historical arrears, inspection remediation or change filings",
    ],
  },
  {
    code: "FTC", name: "Finance & Tax Control", match: /finance (&|and) tax control/i, amount: 4890, from: true, upTo: 6480, perYear: true,
    desk: "Tax & TRA Desk", titleInk: "Annual Programme",
    delivers: [
      "Everything in Compliance Renewal",
      "Named accounting contact",
      "Monthly categorisation, bank and payment-account reconciliation",
      "Monthly profit and loss, balance sheet and cash-position summary",
      "Routine VAT, PAYE, SDL and withholding-tax preparation and filing",
      "TRA annual income-tax return coordination",
      "Year-end financial statements from complete records",
      "Payroll compliance up to the agreed employee limit",
      "Estimated-tax assessment review and instalment monitoring",
      "Quarterly service-review call",
      "Annual bank and KYC records pack",
      "Secure monthly reporting pack",
    ],
    timeline: "Twelve months from acceptance.",
    excludes: [
      "Historic bookkeeping clean-up",
      "Inventory or complex cost accounting unless quoted",
      "Independent audit or assurance",
      "Tax investigations, objections and appeals",
      "Sector-permit management and immigration renewals",
    ],
  },
  {
    code: "FO", name: "Finance Office", match: /finance office/i, amount: 9150, from: true, upTo: 14380, perYear: true,
    desk: "Tax & TRA Desk", titleInk: "Annual Programme",
    delivers: [
      "Everything in Finance & Tax Control",
      "Dedicated bookkeeper or designated finance lead",
      "Formal monthly close, management accounts and receivables and payables ageing",
      "Thirteen-week cash-flow forecast",
      "Board-ready quarterly reporting pack",
      "Investor or lender information pack from maintained records",
      "Quarterly meeting with a named senior adviser",
      "Budget-versus-actual reporting where an approved budget is supplied",
      "Payroll oversight within the agreed employee limit",
      "Quarterly tax-risk review",
      "Annual bank KYC refresh pack",
      "Priority response and escalation",
    ],
    timeline: "Twelve months from acceptance.",
    excludes: [
      "Multiple companies, branches or consolidation (quoted separately)",
      "Inventory, import and export matching, commodity, mining or project cost accounting (quoted separately)",
      "Activity above the agreed transaction, payroll, account or currency limit",
    ],
  },
  {
    code: "IMS", name: "Import-Entry Feasibility & Supply Study", match: /import.entry feasibility/i, amount: 9164, from: true,
    desk: "Agri & Trade Desk", titleInk: "Investor Study",
    delivers: [
      "Ownership gate test under GN No. 487A of 2025",
      "Demand verdict for each shortlisted product, with its evidence",
      "Introductions to willing wholesalers and distributors, with supply terms recorded",
      "Mode of operation and vehicle, with reasons",
      "Landed-cost model per product line",
      "Written go, revise or stop verdict",
    ],
    timeline: "Written verdict about 25 working days after the signed scope and full payment.",
    excludes: [
      "Government, regulator, bank and statutory charges",
      "Company registration and licensing (priced under the setup routes)",
      "Onsite supplier verification (separate)",
      "Purchase of goods, or any guarantee of a supply contract, licence or outcome",
    ],
  },
  {
    code: "MEA", name: "Market-Entry Assessment", match: /market.entry assessment/i, amount: 239, from: true,
    desk: "Company Setup Desk", titleInk: "Advisory",
    delivers: [
      "Structure, licence route, timeline and cost for a defined Tanzanian activity, in writing",
    ],
    timeline: "Agreed in writing at scoping.",
    excludes: [
      "Government charges and company registration",
    ],
  },
  {
    code: "VER", name: "Onsite Supplier or Asset Verification", match: /verification/i, amount: 599, from: true,
    desk: "Company Setup Desk", titleInk: "Verification",
    delivers: [
      "Premises, ownership and payment-route checks on the ground before a deposit is paid",
    ],
    timeline: "Agreed in writing at scoping.",
    excludes: [
      "Government and third-party charges",
    ],
  },
  {
    code: 'SAS', name: 'Senior Advisory Session', match: /advisory session/i, amount: 59,
    desk: 'Company Setup Desk', titleInk: 'Advisory',
    delivers: ['One session with a senior adviser'],
    timeline: 'Held Monday to Friday, 08:30 to 17:30 East Africa Time, at the booked time.',
    excludes: ['The fee is payable in full at booking and is not credited against a package'],
  },
  {
    code: 'WP2', name: 'Work and Residence Permits, Two People', match: /permit.*(two|2)\b/i, amount: 2500,
    desk: 'Permits & People Desk', titleInk: 'Work and Residence',
    delivers: ['Work and residence permit applications for two people'],
    timeline: 'Follows the issuing authority after complete documents.',
    excludes: ['Government and immigration charges, billed separately at cost'],
  },
  {
    code: 'WP1', name: 'Work and Residence Permits, One Person', match: /work (and|&) residence permit/i, amount: 1500,
    desk: 'Permits & People Desk', titleInk: 'Work and Residence',
    delivers: ['Work and residence permit applications for one person'],
    timeline: 'Follows the issuing authority after complete documents.',
    excludes: ['Government and immigration charges, billed separately at cost'],
  },
  {
    code: 'NOM', name: 'Nominee Shareholder', match: /nominee shareholder/i, amount: 500, perYear: true,
    desk: 'Company Setup Desk', titleInk: 'Corporate Service',
    delivers: ['Nominee shareholder for one year, subject to identity checks and a signed agreement'],
    timeline: 'Starts after identity checks and signature of the agreement.',
    excludes: ['Government charges'],
  },
  {
    code: 'NED', name: 'Non-Executive Director', match: /non-executive director/i, amount: 1000, perYear: true,
    desk: 'Company Setup Desk', titleInk: 'Corporate Service',
    delivers: ['Non-executive director for one year, subject to identity checks and a signed appointment letter'],
    timeline: 'Starts after identity checks and signature of the appointment letter.',
    excludes: ['Government charges'],
  },
  {
    code: 'ROA', name: 'Registered Office Address', match: /registered office/i, amount: 600, perYear: true,
    desk: 'Company Setup Desk', titleInk: 'Corporate Service',
    delivers: ['Registered office address for one year, paid annually'],
    timeline: 'Starts on receipt of the fee.',
    excludes: ['Government charges'],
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

const SETUP = ['SBS', 'EXE', 'MAD']

/** Drop add-ons the main package already covers, so nothing is sold twice. */
export function notAlreadyIncluded(main: FixedPackage, addons: FixedPackage[]): FixedPackage[] {
  return addons.filter(
    (a) =>
      a !== main &&
      !(a.code === 'SAS' && SETUP.includes(main.code)) &&
      !(a.code === 'CR' && (main.code === 'FTC' || main.code === 'FO')),
  )
}
