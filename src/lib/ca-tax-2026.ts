/**
 * Canadian 2026 Personal Income & Eligible Dividend Tax Reference Tables.
 *
 * Used by /tools/canadian-dividend-tax-calculator/ and /tools/tfsa-vs-rrsp-vs-fhsa-calculator/.
 * Educational planning parameters (2026 indexed estimates):
 *  - Eligible dividend gross-up: 38% (taxable dividend = cash * 1.38)
 *  - Federal eligible dividend tax credit: 15.0198% of taxable dividend (6/11 of gross-up)
 *  - Quebec federal abatement: 16.5% reduction of basic federal tax
 *  - Ontario surtax: 20% on basic Ontario tax over threshold 1 + 36% over threshold 2
 *  - Capital gains inclusion rate: 50%
 */

export interface TaxBracket {
  /** Upper bound of taxable income for this bracket (null = top bracket). */
  upTo: number | null;
  /** Marginal statutory tax rate (decimal, e.g. 0.205 for 20.5%). */
  rate: number;
}

export interface ProvinceTaxProfile {
  code: string;
  name: string;
  bpa: number;
  brackets: TaxBracket[];
  /** Provincial eligible dividend tax credit as a fraction of the GROSSED-UP (taxable) dividend. */
  eligibleDtcRate: number;
  /** Optional Ontario-style surtax tiers applied to basic provincial tax after non-refundable credits. */
  surtax?: { threshold1: number; rate1: number; threshold2: number; rate2: number };
  /** Quebec federal tax abatement (0.165 for QC, 0 elsewhere). */
  fedAbatement?: number;
}

export const ELIGIBLE_GROSS_UP = 0.38;
export const FEDERAL_ELIGIBLE_DTC = 0.150198;
export const CAPITAL_GAINS_INCLUSION = 0.5;
export const OAS_CLAWBACK_THRESHOLD_2026 = 95323;

export const FEDERAL_2026 = {
  bpa: 16452,
  brackets: [
    { upTo: 58523, rate: 0.14 },
    { upTo: 117045, rate: 0.205 },
    { upTo: 181440, rate: 0.26 },
    { upTo: 258482, rate: 0.29 },
    { upTo: null, rate: 0.33 },
  ] as TaxBracket[],
};

export const PROVINCES_2026: ProvinceTaxProfile[] = [
  {
    code: 'ON',
    name: 'Ontario',
    bpa: 12989,
    brackets: [
      { upTo: 53891, rate: 0.0505 },
      { upTo: 107785, rate: 0.0915 },
      { upTo: 150000, rate: 0.1116 },
      { upTo: 220000, rate: 0.1216 },
      { upTo: null, rate: 0.1316 },
    ],
    eligibleDtcRate: 0.1,
    surtax: { threshold1: 5818, rate1: 0.2, threshold2: 7446, rate2: 0.36 },
  },
  {
    code: 'BC',
    name: 'British Columbia',
    bpa: 13216,
    brackets: [
      { upTo: 50363, rate: 0.0506 },
      { upTo: 100728, rate: 0.077 },
      { upTo: 115648, rate: 0.105 },
      { upTo: 140430, rate: 0.1229 },
      { upTo: 190405, rate: 0.147 },
      { upTo: 265545, rate: 0.168 },
      { upTo: null, rate: 0.205 },
    ],
    eligibleDtcRate: 0.12,
  },
  {
    code: 'AB',
    name: 'Alberta',
    bpa: 22769,
    brackets: [
      { upTo: 61200, rate: 0.08 },
      { upTo: 154259, rate: 0.1 },
      { upTo: 185111, rate: 0.12 },
      { upTo: 246813, rate: 0.13 },
      { upTo: 370220, rate: 0.14 },
      { upTo: null, rate: 0.15 },
    ],
    eligibleDtcRate: 0.0812,
  },
  {
    code: 'QC',
    name: 'Quebec',
    bpa: 18952,
    brackets: [
      { upTo: 54345, rate: 0.14 },
      { upTo: 108680, rate: 0.19 },
      { upTo: 132245, rate: 0.24 },
      { upTo: null, rate: 0.2575 },
    ],
    eligibleDtcRate: 0.117,
    fedAbatement: 0.165,
  },
  {
    code: 'SK',
    name: 'Saskatchewan',
    bpa: 20381,
    brackets: [
      { upTo: 54532, rate: 0.105 },
      { upTo: 155805, rate: 0.125 },
      { upTo: null, rate: 0.145 },
    ],
    eligibleDtcRate: 0.11,
  },
  {
    code: 'MB',
    name: 'Manitoba',
    bpa: 15780,
    brackets: [
      { upTo: 47000, rate: 0.108 },
      { upTo: 100000, rate: 0.1275 },
      { upTo: null, rate: 0.174 },
    ],
    eligibleDtcRate: 0.08,
  },
  {
    code: 'NB',
    name: 'New Brunswick',
    bpa: 13664,
    brackets: [
      { upTo: 52333, rate: 0.094 },
      { upTo: 104666, rate: 0.14 },
      { upTo: 193861, rate: 0.16 },
      { upTo: null, rate: 0.195 },
    ],
    eligibleDtcRate: 0.14,
  },
  {
    code: 'NS',
    name: 'Nova Scotia',
    bpa: 11932,
    brackets: [
      { upTo: 30995, rate: 0.0879 },
      { upTo: 61991, rate: 0.1495 },
      { upTo: 97417, rate: 0.1667 },
      { upTo: 157124, rate: 0.175 },
      { upTo: null, rate: 0.21 },
    ],
    eligibleDtcRate: 0.0885,
  },
  {
    code: 'PE',
    name: 'Prince Edward Island',
    bpa: 15000,
    brackets: [
      { upTo: 33328, rate: 0.095 },
      { upTo: 64656, rate: 0.1347 },
      { upTo: 105000, rate: 0.166 },
      { upTo: 140000, rate: 0.1762 },
      { upTo: null, rate: 0.1875 },
    ],
    eligibleDtcRate: 0.105,
  },
  {
    code: 'NL',
    name: 'Newfoundland & Labrador',
    bpa: 11188,
    brackets: [
      { upTo: 44678, rate: 0.087 },
      { upTo: 89354, rate: 0.145 },
      { upTo: 159528, rate: 0.158 },
      { upTo: 223340, rate: 0.178 },
      { upTo: 285319, rate: 0.198 },
      { upTo: 570638, rate: 0.208 },
      { upTo: 1141275, rate: 0.213 },
      { upTo: null, rate: 0.218 },
    ],
    eligibleDtcRate: 0.063,
  },
  {
    code: 'YT',
    name: 'Yukon',
    bpa: 16452,
    brackets: [
      { upTo: 58523, rate: 0.064 },
      { upTo: 117045, rate: 0.09 },
      { upTo: 181440, rate: 0.109 },
      { upTo: 500000, rate: 0.128 },
      { upTo: null, rate: 0.15 },
    ],
    eligibleDtcRate: 0.1202,
  },
  {
    code: 'NT',
    name: 'Northwest Territories',
    bpa: 18198,
    brackets: [
      { upTo: 53003, rate: 0.059 },
      { upTo: 106009, rate: 0.086 },
      { upTo: 172346, rate: 0.122 },
      { upTo: null, rate: 0.1405 },
    ],
    eligibleDtcRate: 0.115,
  },
  {
    code: 'NU',
    name: 'Nunavut',
    bpa: 19659,
    brackets: [
      { upTo: 55801, rate: 0.04 },
      { upTo: 111602, rate: 0.07 },
      { upTo: 181439, rate: 0.09 },
      { upTo: null, rate: 0.115 },
    ],
    eligibleDtcRate: 0.0551,
  },
];

export const TOOL_CATALOG = [
  {
    slug: 'canadian-dividend-tax-calculator',
    href: '/tools/canadian-dividend-tax-calculator/',
    title: 'Canadian Eligible Dividend Tax Credit Calculator',
    shortTitle: 'Eligible Dividend Tax Credit',
    badge: 'All 13 Provinces · 2026',
    summary:
      'Calculate exact federal + provincial tax on TSX eligible dividends (38% gross-up & DTC), compare against capital gains and interest, and see your equivalent GIC yield.',
  },
  {
    slug: 'tfsa-vs-rrsp-vs-fhsa-calculator',
    href: '/tools/tfsa-vs-rrsp-vs-fhsa-calculator/',
    title: 'TFSA vs. RRSP vs. FHSA Stock & Dividend Growth Calculator',
    shortTitle: 'TFSA vs. RRSP vs. FHSA',
    badge: '15% US Withholding Tax',
    summary:
      'Compare after-tax wealth across TFSA, RRSP, FHSA, and taxable accounts — factoring the 15% US dividend withholding tax, Canada–US treaty exemption, and tax refund reinvestment.',
  },
  {
    slug: 'canadian-bank-drip-calculator',
    href: '/tools/canadian-bank-drip-calculator/',
    title: 'Canadian Bank DRIP & Dividend Income Calculator',
    shortTitle: 'Canadian Bank DRIP & Income',
    badge: 'Live Big Six Yields',
    summary:
      'Model dividend reinvestment (DRIP) compounding and future annual income using live RY, TD, BMO, BNS, CM, NA, and EQB yields from our weekly TSX screener.',
  },
  {
    slug: 'reverse-dcf-fair-value-calculator',
    href: '/tools/reverse-dcf-fair-value-calculator/',
    title: 'Reverse DCF & Fair Value Multiples Calculator',
    shortTitle: 'Reverse DCF & Fair Value',
    badge: 'TSX Leader Presets',
    summary:
      'Solve for the exact growth rate the market is pricing into any TSX stock, check intrinsic value & margin of safety, and inspect a 5×5 discount-rate sensitivity matrix.',
  },
] as const;
