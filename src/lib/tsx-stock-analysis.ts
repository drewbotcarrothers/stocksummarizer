/**
 * Pure, data-grounded analytical engine for canonical /stocks/tsx/[ticker]/ hubs.
 *
 * Every sentence, benchmark, strength, risk flag, and FAQ is derived strictly from
 * verified StockSummarizer TSX market data and peer-group medians — never fabricated.
 */
import { median, type TsxStock } from './tsx-stocks';

export interface PeerBenchmark {
  label: string;
  stockValue: string;
  peerMedian: string;
  deltaText: string;
  tone: 'favorable' | 'caution' | 'neutral';
  /** Normalized 0-100 visual bar widths for quick scanning. */
  stockBarPct: number;
  peerBarPct: number;
}

export interface AccountFitRow {
  account: string;
  verdict: 'Strong fit' | 'Good fit' | 'Situational' | 'Check tax mix';
  rationale: string;
}

export interface PillarScore {
  id: 'valuation' | 'profitability' | 'balance' | 'growth' | 'dividend';
  label: string;
  shortLabel: string;
  score: number; // 0-100
  grade: string; // A, B+, B, C+, C, D
  summary: string;
}

export interface ValuationScenario {
  caseLabel: 'Bear (−20% Multiple)' | 'Peer Median Multiple' | 'Bull (+20% Multiple)';
  basisLabel: string;
  multipleLabel: string;
  impliedPrice: string;
  deltaPct: string;
  deltaNum: number;
}

export interface CapitalStructure {
  equityB: number;
  debtB: number;
  cashB: number;
  evB: number;
  equitySharePct: number;
  debtSharePct: number;
  cashOffsetPct: number;
}

export interface InvestorFit {
  bestFor: string[];
  passIf: string[];
  archetype: string;
}

export interface ForecastComparisonRow {
  label: string;
  ltmValue: string;
  ntmValue: string;
  deltaText: string;
  tone: 'positive' | 'negative' | 'neutral';
}

export interface CashFlowWaterfall {
  ocfB: number;
  investingB: number;
  financingB: number;
  fcfB?: number;
  ocfLabel: string;
  investingLabel: string;
  financingLabel: string;
  fcfLabel?: string;
}

export interface LiquidityProfile {
  tier: 'Institutional Liquidity' | 'Active Liquidity' | 'Moderate Liquidity' | 'Thin Liquidity';
  badgeTone: 'favorable' | 'neutral' | 'caution';
  note: string;
  dailyDollarVolume?: string;
  volume1d?: string;
  relativeVolume1d?: string;
}

export interface RelatedLink {
  href: string;
  title: string;
  eyebrow: string;
  summary: string;
}

export interface StockDossier {
  shortName: string;
  sectorRank?: { rank: number; total: number };
  tsxRank?: { rank: number; total: number };
  earningsYield?: string;
  fwdEarningsYield?: string;
  netDebtToEbitda?: string;
  executiveLead: string;
  strengths: string[];
  risks: string[];
  benchmarks: PeerBenchmark[];
  pillars: PillarScore[];
  overallScore: number;
  overallGrade: string;
  valuationScenarios: ValuationScenario[];
  scenarioBasisNote?: string;
  capitalStructure?: CapitalStructure;
  cashFlowWaterfall?: CashFlowWaterfall;
  forecastRows: ForecastComparisonRow[];
  liquidity?: LiquidityProfile;
  investorFit: InvestorFit;
  relatedScreens: RelatedLink[];
  relatedGuides: RelatedLink[];
  profitabilityNote?: string;
  cashFlowNote?: string;
  balanceSheetNote?: string;
  accountHeadline: string;
  accountSummary: string;
  accountRows: AccountFitRow[];
  dueDiligence: { title: string; detail: string }[];
  faqs: { q: string; a: string }[];
}

const isTrustOrReit = (s: TsxStock) =>
  /\.UN$/i.test(s.ticker) || /reit|real estate/i.test(s.sectorName) || /trust|reit/i.test(s.company);

const isCapitalIntensiveFinance = (s: TsxStock) =>
  /finance|bank|insur|utilit|midstream|pipeline|telecom|reit|real estate/i.test(s.sectorName);

const fmtSignedPct = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(1)}%`;

function barPair(a: number, b: number): [number, number] {
  const max = Math.max(Math.abs(a), Math.abs(b), 0.01);
  return [
    Math.max(8, Math.min(100, Math.round((Math.abs(a) / max) * 100))),
    Math.max(8, Math.min(100, Math.round((Math.abs(b) / max) * 100))),
  ];
}

export function buildStockDossier(
  stock: TsxStock,
  peers: TsxStock[],
  allIndexable: TsxStock[],
  asOfLabel: string,
): StockDossier {
  const shortName = stock.displayCompany ?? stock.company;
  const peerCount = peers.length;

  // Sector & TSX market-cap ranks
  const sortedPeers = [...peers].sort((a, b) => (b.marketCapB ?? -1) - (a.marketCapB ?? -1));
  const peerIdx = sortedPeers.findIndex((p) => p.ticker === stock.ticker);
  const sectorRank = peerIdx >= 0 && sortedPeers.length > 1 ? { rank: peerIdx + 1, total: sortedPeers.length } : undefined;

  const tsxIdx = allIndexable.findIndex((p) => p.ticker === stock.ticker);
  const tsxRank = tsxIdx >= 0 ? { rank: tsxIdx + 1, total: allIndexable.length } : undefined;

  // Peer medians (excluding the subject stock itself for an uncontaminated peer benchmark)
  const otherPeers = peers.filter((p) => p.ticker !== stock.ticker);
  const peerMedPe = median(otherPeers.map((p) => (p.peNum && p.peNum > 0 && p.peNum < 250 ? p.peNum : undefined)));
  const peerMedFwdPe = median(otherPeers.map((p) => (p.fwdPeNum && p.fwdPeNum > 0 && p.fwdPeNum < 250 ? p.fwdPeNum : undefined)));
  const peerMedPb = median(otherPeers.map((p) => (p.pbNum && p.pbNum > 0 && p.pbNum < 100 ? p.pbNum : undefined)));
  const peerMedYield = median(otherPeers.map((p) => (p.yieldNum && p.yieldNum > 0 && p.yieldNum <= 25 ? p.yieldNum : undefined)));
  const peerMedRoe = median(otherPeers.map((p) => p.roeNum));
  const peerMedOpMargin = median(otherPeers.map((p) => p.operatingMarginNum));
  const peerMed1y = median(otherPeers.map((p) => p.r1yNum));

  // Derived ratios
  const earningsYield =
    stock.peNum && stock.peNum > 0 ? `${(100 / stock.peNum).toFixed(1)}%` : undefined;
  const fwdEarningsYield =
    stock.fwdPeNum && stock.fwdPeNum > 0 ? `${(100 / stock.fwdPeNum).toFixed(1)}%` : undefined;
  const netDebtToEbitda =
    stock.netDebtB !== undefined && stock.ebitdaB && stock.ebitdaB > 0
      ? stock.netDebtB <= 0
        ? 'Net cash'
        : `${(stock.netDebtB / stock.ebitdaB).toFixed(1)}x`
      : undefined;

  // 1. Executive Lead Paragraph
  const leadParts: string[] = [];
  if (stock.marketCap && sectorRank) {
    leadParts.push(
      `${shortName} (TSX: ${stock.ticker}) carries a ${stock.marketCap} market capitalization — #${sectorRank.rank} of ${sectorRank.total} in our Canadian ${stock.sectorName} peer set${tsxRank && tsxRank.rank <= 100 ? ` and #${tsxRank.rank} overall on the TSX` : ''}.`,
    );
  } else if (stock.marketCap) {
    leadParts.push(
      `${shortName} (TSX: ${stock.ticker}) is a ${stock.marketCap} Canadian ${stock.sectorName.toLowerCase()} issuer trading at ${stock.price ?? 'n/a'} as of ${asOfLabel}.`,
    );
  }
  if (stock.revenue || stock.pe || stock.fwdPe) {
    const revBit = stock.revenue
      ? `On ${stock.revenue} of trailing revenue${stock.revenueGrowthYoY ? ` (${stock.revenueGrowthYoY} YoY)` : ''}`
      : `As of ${asOfLabel}`;
    const multBit =
      stock.pe && stock.fwdPe
        ? `shares trade at ${stock.pe}x trailing and ${stock.fwdPe}x forward earnings`
        : stock.pe
          ? `shares trade at ${stock.pe}x trailing earnings`
          : stock.fwdPe
            ? `shares trade at ${stock.fwdPe}x forward earnings`
            : stock.pb
              ? `shares trade at ${stock.pb}x book value`
              : '';
    const peerBit =
      peerMedFwdPe && stock.fwdPeNum && stock.fwdPeNum > 0
        ? ` versus a ${peerMedFwdPe.toFixed(1)}x sector forward median`
        : peerMedPe && stock.peNum && stock.peNum > 0
          ? ` versus a ${peerMedPe.toFixed(1)}x sector median`
          : '';
    if (multBit) leadParts.push(`${revBit}, ${multBit}${peerBit}.`);
  }
  if (stock.yieldPct && stock.yieldNum && stock.yieldNum > 0) {
    leadParts.push(
      `The stock offers a ${stock.yieldPct} indicated dividend yield${stock.divPayoutYears && stock.divPayoutYears >= 5 ? ` backed by ${stock.divPayoutYears} consecutive years of payouts` : ''}${stock.r1y ? `, with a ${stock.r1y} one-year price return` : ''}.`,
    );
  } else if (stock.r1y) {
    leadParts.push(
      `${shortName} does not pay a regular dividend and has delivered a ${stock.r1y} one-year return${stock.r5y ? ` (${stock.r5y} over five years)` : ''}.`,
    );
  }
  const executiveLead =
    stock.latestTakeaways?.shortVersion ??
    leadParts.join(' ');

  // 2. Data-Backed Strengths & Risk Watchlist (for non-brief hubs or supplementary context)
  const strengths: string[] = [];
  const risks: string[] = [];

  // Scale & growth
  if (stock.revenue && stock.revenueGrowthNum !== undefined && stock.revenueGrowthNum >= 5) {
    strengths.push(
      `Top-line expansion: ${stock.revenue} in trailing revenue, growing ${stock.revenueGrowthYoY} year over year${stock.ebitda ? ` with ${stock.ebitda} in LTM EBITDA` : ''}.`,
    );
  } else if (stock.revenue && stock.ebitda) {
    strengths.push(
      `Established operating scale: ${stock.revenue} in trailing 12-month revenue${stock.revenueGrowthYoY ? ` (${stock.revenueGrowthYoY} YoY)` : ''} and ${stock.ebitda} in LTM EBITDA.`,
    );
  } else if (stock.revenueGrowthNum !== undefined && stock.revenueGrowthNum <= -5) {
    risks.push(
      `Revenue contraction: trailing revenue declined ${stock.revenueGrowthYoY} year over year${stock.revenue ? ` to ${stock.revenue}` : ''}.`,
    );
  }

  // Forward valuation compression or discount vs peers
  if (stock.peNum && stock.fwdPeNum && stock.peNum > 0 && stock.fwdPeNum > 0 && stock.fwdPeNum <= stock.peNum * 0.8) {
    strengths.push(
      `Forward earnings expansion: multiple compresses from ${stock.pe}x trailing to ${stock.fwdPe}x forward P/E${stock.epsEstimateAnnual ? ` (consensus annual EPS ${stock.epsEstimateAnnual})` : ''}${stock.epsGrowthNum && stock.epsGrowthNum > 15 ? `, following ${stock.epsGrowthYoY} YoY diluted EPS growth` : ''}.`,
    );
  } else if (peerMedFwdPe && stock.fwdPeNum && stock.fwdPeNum > 0 && stock.fwdPeNum < peerMedFwdPe * 0.92) {
    strengths.push(
      `Discount to ${stock.sectorName} peers: ${stock.fwdPe}x forward P/E sits ${Math.round(((peerMedFwdPe - stock.fwdPeNum) / peerMedFwdPe) * 100)}% below the ${peerMedFwdPe.toFixed(1)}x sector median.`,
    );
  } else if (peerMedPe && stock.peNum && stock.peNum > 0 && stock.peNum < peerMedPe * 0.9) {
    strengths.push(
      `Below-median earnings multiple: ${stock.pe}x trailing P/E sits under the ${peerMedPe.toFixed(1)}x ${stock.sectorName} peer median.`,
    );
  }

  if (peerMedPe && stock.peNum && stock.peNum > peerMedPe * 1.25 && (!stock.fwdPeNum || stock.fwdPeNum > peerMedFwdPe! * 1.15)) {
    risks.push(
      `Valuation premium: ${stock.pe}x trailing P/E${stock.fwdPe ? ` (${stock.fwdPe}x forward)` : ''} trades above the ${peerMedPe.toFixed(1)}x ${stock.sectorName} median, leaving less margin of safety if earnings slow.`,
    );
  } else if (stock.peNum && stock.fwdPeNum && stock.peNum > 30 && stock.fwdPeNum <= stock.peNum * 0.75) {
    risks.push(
      `Execution bar on forward estimates: ${stock.pe}x trailing P/E relies on hitting consensus earnings (${stock.fwdPe}x forward) to justify the current share price.`,
    );
  }

  // Profitability & margins
  if (stock.operatingMarginNum !== undefined && stock.operatingMarginNum >= 18) {
    strengths.push(
      `Strong operating profitability: ${stock.operatingMargin} operating margin${stock.roeNum && stock.roeNum >= 12 ? ` and ${stock.roe} return on equity` : ''}.`,
    );
  } else if (stock.roeNum !== undefined && stock.roeNum >= 15) {
    strengths.push(
      `High capital efficiency: ${stock.roe} return on equity${stock.roic ? ` (${stock.roic} ROIC)` : ''} over the trailing 12 months.`,
    );
  }
  if (
    stock.operatingMarginNum !== undefined &&
    stock.netMarginNum !== undefined &&
    stock.operatingMarginNum >= 15 &&
    stock.netMarginNum < 6
  ) {
    risks.push(
      `Wide gap between operating and bottom-line margins: ${stock.operatingMargin} operating margin narrows to ${stock.netMargin} net margin${stock.roe ? ` (${stock.roe} ROE)` : ''}, reflecting interest, depreciation, or non-controlling charges.`,
    );
  } else if (stock.netMarginNum !== undefined && stock.netMarginNum < 0) {
    risks.push(
      `Unprofitable on a trailing GAAP basis: LTM net margin is ${stock.netMargin}${stock.netIncome ? ` (${stock.netIncome} net income)` : ''}.`,
    );
  }

  // Cash flow
  if (stock.fcfB !== undefined && stock.fcfB > 0 && stock.fcfMarginNum !== undefined && stock.fcfMarginNum >= 8) {
    strengths.push(
      `Cash-generative model: ${stock.freeCashFlow} in trailing free cash flow (${stock.fcfMargin} FCF margin${stock.ocfPerShare ? `, ${stock.ocfPerShare}/sh operating cash flow` : ''}).`,
    );
  } else if (stock.fcfB !== undefined && stock.fcfB < 0) {
    risks.push(
      `Negative trailing free cash flow (${stock.freeCashFlow}): ${stock.operatingCashFlow ? `${stock.operatingCashFlow} operating cash flow was outweighed by ${stock.capex ?? 'elevated'} capital expenditures` : 'heavy capital spending exceeded operating cash flow'}.`,
    );
  }

  // Balance sheet
  if (stock.netDebtB !== undefined && stock.netDebtB <= 0 && stock.cashAndShortTerm) {
    strengths.push(
      `Net-cash balance sheet: ${stock.cashAndShortTerm} in cash and short-term investments exceeds ${stock.totalDebt ?? 'total debt'}${stock.currentRatio ? ` (current ratio ${stock.currentRatio})` : ''}.`,
    );
  } else if (stock.debtToEquityNum !== undefined && stock.debtToEquityNum >= 2.0) {
    const nuance = isCapitalIntensiveFinance(stock)
      ? ' (common in asset-heavy/financial structures, but verify non-recourse vs. corporate debt on SEDAR+)'
      : ' — check debt maturities and interest coverage';
    risks.push(
      `Elevated balance-sheet leverage: ${stock.debtToEquity} debt-to-equity with ${stock.netDebt ?? stock.totalDebt ?? 'meaningful'} net debt${stock.currentRatioNum && stock.currentRatioNum < 1 ? ` and a ${stock.currentRatio} current ratio` : ''}${nuance}.`,
    );
  } else if (stock.currentRatioNum !== undefined && stock.currentRatioNum < 1.0) {
    risks.push(
      `Tight near-term liquidity ratio: quarterly current ratio stands at ${stock.currentRatio}${stock.cashAndShortTerm ? ` with ${stock.cashAndShortTerm} in cash and short-term investments` : ''}.`,
    );
  }

  // Dividend streak & coverage
  if (stock.yieldNum && stock.yieldNum > 0) {
    if (stock.divPayoutYears && stock.divPayoutYears >= 10) {
      strengths.push(
        `Durable dividend track record: ${stock.divPayoutYears} consecutive years of payouts (${stock.yieldPct} yield${stock.divGrowthYoY ? `, ${stock.divGrowthYoY} YoY dividend growth` : ''}${stock.payoutPct ? `, ${stock.payoutPct} payout` : ''}).`,
      );
    } else if (stock.yieldNum >= 3.5 && stock.payoutNum && stock.payoutNum <= 75) {
      strengths.push(
        `Covered income stream: ${stock.yieldPct} indicated yield supported by a ${stock.payoutPct} trailing payout ratio.`,
      );
    }
    if (stock.payoutNum && stock.payoutNum > 90) {
      risks.push(
        `High earnings payout ratio (${stock.payoutPct}): verify cash-flow or FFO coverage before relying on the ${stock.yieldPct} dividend.`,
      );
    }
  }

  // Multi-year compounding / recent drawdown
  if (stock.r10yNum && stock.r10yNum >= 100) {
    strengths.push(
      `Proven long-term compounder: ${stock.r10y} 10-year price return${stock.r5y ? ` (${stock.r5y} over 5 years)` : ''}${stock.rating ? ` with a "${stock.rating}" consensus rating` : ''}.`,
    );
  } else if (stock.r5yNum && stock.r5yNum >= 75) {
    strengths.push(
      `Strong multi-year compounding: ${stock.r5y} 5-year price return${stock.rating ? ` alongside a "${stock.rating}" consensus mark` : ''}.`,
    );
  }
  if (stock.r1yNum !== undefined && stock.r1yNum <= -10) {
    risks.push(
      `Recent share-price pressure: down ${stock.r1y} over the past 12 months${peerMed1y !== undefined ? ` versus a ${fmtSignedPct(peerMed1y)} ${stock.sectorName} peer median` : ''}.`,
    );
  } else if (stock.r1yNum !== undefined && peerMed1y !== undefined && stock.r1yNum < peerMed1y - 8) {
    risks.push(
      `Relative 1-year lag: ${stock.r1y} trailing return trails the ${stock.sectorName} peer median (${fmtSignedPct(peerMed1y)}).`,
    );
  }

  // Ensure balanced fallback items if thin
  if (strengths.length < 2 && stock.rating && /buy/i.test(stock.rating)) {
    strengths.push(`Constructive Street sentiment: current consensus rating stands at "${stock.rating}"${stock.target1y ? ` with a ${stock.target1y} 1-year target` : ''}.`);
  }
  if (strengths.length < 2 && stock.marketCap) {
    strengths.push(`Liquid TSX listing (${stock.marketCap} market cap) with direct CAD settlement and no FX conversion drag for Canadian accounts.`);
  }
  if (risks.length < 2 && stock.vol1mNum && stock.vol1mNum >= 2.0) {
    risks.push(`Above-average price swings: 1-month realized volatility is ${stock.vol1m}, making position sizing and multi-quarter time horizons important.`);
  }
  if (risks.length < 2) {
    risks.push(`Point-in-time snapshot risk: multiples and margins reflect trailing ${stock.fiscalPeriod ?? 'reported'} statements and can shift quickly after quarterly results.`);
  }

  // 3. Peer Benchmarks (Visual comparison bars)
  const benchmarks: PeerBenchmark[] = [];
  if (stock.peNum && stock.peNum > 0 && stock.peNum < 250 && peerMedPe) {
    const pctDiff = ((stock.peNum - peerMedPe) / peerMedPe) * 100;
    const [sb, pb] = barPair(stock.peNum, peerMedPe);
    benchmarks.push({
      label: 'Trailing P/E',
      stockValue: `${stock.pe}x`,
      peerMedian: `${peerMedPe.toFixed(1)}x`,
      deltaText: Math.abs(pctDiff) < 5 ? 'In line with peers' : pctDiff < 0 ? `${Math.abs(Math.round(pctDiff))}% cheaper` : `${Math.round(pctDiff)}% premium`,
      tone: pctDiff < -5 ? 'favorable' : pctDiff > 15 ? 'caution' : 'neutral',
      stockBarPct: sb,
      peerBarPct: pb,
    });
  }
  if (stock.fwdPeNum && stock.fwdPeNum > 0 && stock.fwdPeNum < 250 && peerMedFwdPe) {
    const pctDiff = ((stock.fwdPeNum - peerMedFwdPe) / peerMedFwdPe) * 100;
    const [sb, pb] = barPair(stock.fwdPeNum, peerMedFwdPe);
    benchmarks.push({
      label: 'Forward P/E',
      stockValue: `${stock.fwdPe}x`,
      peerMedian: `${peerMedFwdPe.toFixed(1)}x`,
      deltaText: Math.abs(pctDiff) < 5 ? 'In line with peers' : pctDiff < 0 ? `${Math.abs(Math.round(pctDiff))}% cheaper` : `${Math.round(pctDiff)}% premium`,
      tone: pctDiff < -5 ? 'favorable' : pctDiff > 15 ? 'caution' : 'neutral',
      stockBarPct: sb,
      peerBarPct: pb,
    });
  }
  if (stock.pbNum && stock.pbNum > 0 && stock.pbNum < 100 && peerMedPb) {
    const pctDiff = ((stock.pbNum - peerMedPb) / peerMedPb) * 100;
    const [sb, pb] = barPair(stock.pbNum, peerMedPb);
    benchmarks.push({
      label: 'Price / Book',
      stockValue: `${stock.pb}x`,
      peerMedian: `${peerMedPb.toFixed(1)}x`,
      deltaText: Math.abs(pctDiff) < 5 ? 'Near peer median' : pctDiff < 0 ? `${Math.abs(Math.round(pctDiff))}% below median` : `${Math.round(pctDiff)}% above median`,
      tone: pctDiff < -5 ? 'favorable' : pctDiff > 25 ? 'caution' : 'neutral',
      stockBarPct: sb,
      peerBarPct: pb,
    });
  }
  if (stock.operatingMarginNum !== undefined && peerMedOpMargin !== undefined) {
    const diff = stock.operatingMarginNum - peerMedOpMargin;
    const [sb, pb] = barPair(Math.max(stock.operatingMarginNum, 0), Math.max(peerMedOpMargin, 0));
    benchmarks.push({
      label: 'Operating Margin',
      stockValue: stock.operatingMargin!,
      peerMedian: `${peerMedOpMargin.toFixed(1)}%`,
      deltaText: Math.abs(diff) < 1 ? 'In line with peers' : diff > 0 ? `+${diff.toFixed(1)} pts above` : `${diff.toFixed(1)} pts below`,
      tone: diff > 2 ? 'favorable' : diff < -3 ? 'caution' : 'neutral',
      stockBarPct: sb,
      peerBarPct: pb,
    });
  }
  if (stock.roeNum !== undefined && peerMedRoe !== undefined) {
    const diff = stock.roeNum - peerMedRoe;
    const [sb, pb] = barPair(Math.max(stock.roeNum, 0), Math.max(peerMedRoe, 0));
    benchmarks.push({
      label: 'Return on Equity',
      stockValue: stock.roe!,
      peerMedian: `${peerMedRoe.toFixed(1)}%`,
      deltaText: Math.abs(diff) < 1 ? 'In line with peers' : diff > 0 ? `+${diff.toFixed(1)} pts above` : `${diff.toFixed(1)} pts below`,
      tone: diff > 2 ? 'favorable' : diff < -3 ? 'caution' : 'neutral',
      stockBarPct: sb,
      peerBarPct: pb,
    });
  }
  if (stock.yieldNum !== undefined && stock.yieldNum > 0 && peerMedYield !== undefined) {
    const diff = stock.yieldNum - peerMedYield;
    const [sb, pb] = barPair(stock.yieldNum, peerMedYield);
    benchmarks.push({
      label: 'Dividend Yield',
      stockValue: stock.yieldPct!,
      peerMedian: `${peerMedYield.toFixed(2)}%`,
      deltaText: Math.abs(diff) < 0.15 ? 'Near sector median' : diff > 0 ? `+${diff.toFixed(2)} pts higher` : `${diff.toFixed(2)} pts lower`,
      tone: diff > 0.25 ? 'favorable' : 'neutral',
      stockBarPct: sb,
      peerBarPct: pb,
    });
  }
  if (stock.r1yNum !== undefined && peerMed1y !== undefined) {
    const diff = stock.r1yNum - peerMed1y;
    const [sb, pb] = barPair(stock.r1yNum, peerMed1y);
    benchmarks.push({
      label: '1-Year Return',
      stockValue: stock.r1y!,
      peerMedian: fmtSignedPct(peerMed1y),
      deltaText: Math.abs(diff) < 2 ? 'In line with peers' : diff > 0 ? `+${diff.toFixed(1)} pts ahead` : `${diff.toFixed(1)} pts behind`,
      tone: diff > 3 ? 'favorable' : diff < -5 ? 'caution' : 'neutral',
      stockBarPct: sb,
      peerBarPct: pb,
    });
  }

  // 4. Financial Statement Plain-English Notes
  let profitabilityNote: string | undefined;
  if (stock.operatingMargin && stock.netMargin) {
    profitabilityNote = `${shortName} converts ${stock.operatingMargin} of revenue into operating income and ${stock.netMargin} into GAAP net income${stock.roe ? ` (${stock.roe} ROE${stock.roic ? `, ${stock.roic} ROIC` : ''})` : ''}.`;
  } else if (stock.roe) {
    profitabilityNote = `Trailing return on equity sits at ${stock.roe}${stock.roa ? ` with ${stock.roa} return on assets` : ''}.`;
  }

  let cashFlowNote: string | undefined;
  if (stock.operatingCashFlow && stock.freeCashFlow) {
    if (stock.fcfB !== undefined && stock.fcfB < 0) {
      cashFlowNote = `Operating cash flow of ${stock.operatingCashFlow} was offset by ${stock.capex ?? 'elevated'} capital expenditures, leaving ${stock.freeCashFlow} in trailing free cash flow — check whether spending is discretionary growth CapEx or recurring maintenance.`;
    } else {
      cashFlowNote = `Operations generated ${stock.operatingCashFlow} in LTM cash flow and ${stock.freeCashFlow} in free cash flow after ${stock.capex ?? 'capital'} outlays${stock.fcfMargin ? ` (${stock.fcfMargin} FCF margin)` : ''}.`;
    }
  }

  let balanceSheetNote: string | undefined;
  if (stock.totalDebt && stock.cashAndShortTerm) {
    if (stock.netDebtB !== undefined && stock.netDebtB <= 0) {
      balanceSheetNote = `Cash and short-term investments (${stock.cashAndShortTerm}) exceed total debt (${stock.totalDebt}), putting ${shortName} in a net-cash position${stock.currentRatio ? ` with a ${stock.currentRatio} current ratio` : ''}.`;
    } else {
      balanceSheetNote = `Carries ${stock.totalDebt} in total debt against ${stock.cashAndShortTerm} in cash (${stock.netDebt ?? 'n/a'} net debt${netDebtToEbitda ? `, ${netDebtToEbitda} Net Debt/EBITDA` : ''}${stock.debtToEquity ? `, ${stock.debtToEquity} D/E` : ''}).${isCapitalIntensiveFinance(stock) ? ' For financial and infrastructure issuers, separate non-recourse asset/subsidiary debt from parent corporate debt in SEDAR+ notes.' : ''}`;
    }
  }

  // 5. Canadian Tax & Account-Location Playbook (TFSA vs RRSP vs FHSA vs Non-Registered)
  const y = stock.yieldNum ?? 0;
  const trust = isTrustOrReit(stock);
  let accountHeadline: string;
  let accountSummary: string;
  let accountRows: AccountFitRow[];

  if (trust) {
    accountHeadline = `TFSA / RRSP / FHSA preferred — ${stock.ticker} is a Canadian trust/REIT distribution`;
    accountSummary = `Unlike standard Canadian corporate dividends, REIT and trust distributions often mix ordinary income (fully taxed), Return of Capital (ROC, which lowers ACB), and capital gains. Sheltering ${stock.ticker} inside a TFSA, RRSP, or FHSA avoids annual T3 slip complexity and ordinary-income tax drag.`;
    accountRows = [
      { account: 'TFSA', verdict: 'Strong fit', rationale: `Tax-free compounding of ${stock.yieldPct ?? 'monthly/quarterly'} distributions with zero T3 ACB tracking or OAS clawback impact.` },
      { account: 'RRSP / FHSA', verdict: 'Strong fit', rationale: 'Full shelter from ordinary-income distribution tax; ideal for long-term income compounding (0% withholding on Canadian issuers).' },
      { account: 'Non-Registered', verdict: 'Check tax mix', rationale: 'Only attractive if a large share of distributions is Return of Capital (tax-deferred until sale) — requires manual ACB tracking every year.' },
    ];
  } else if (y >= 3.5) {
    accountHeadline = `High-yield Canadian dividend (${stock.yieldPct}) — TFSA first, then Non-Registered DTC`;
    accountSummary = `${shortName} pays a ${stock.yieldPct} Canadian dividend. In a TFSA, payouts compound completely tax-free with zero OAS clawback. Once registered accounts are full, Canadian eligible dividends qualify for the 2026 Federal & Provincial Dividend Tax Credit (38% gross-up, 15.0198% federal credit), making ${stock.ticker} far more tax-efficient in a taxable account than interest or US dividends.`;
    accountRows = [
      { account: 'TFSA', verdict: 'Strong fit', rationale: `100% tax-free dividends (${stock.yieldPct}) and capital gains; does not count toward OAS clawback income.` },
      { account: 'Non-Registered', verdict: 'Good fit', rationale: 'Qualifies for the Canadian Eligible Dividend Tax Credit — often taxed at single-digit or negative effective rates in lower/middle brackets (watch the 38% gross-up if near OAS clawback).' },
      { account: 'RRSP / FHSA', verdict: 'Good fit', rationale: 'Tax-deferred compounding, though RRSP withdrawals are eventually taxed as 100% ordinary income (forfeiting the DTC upon withdrawal).' },
    ];
  } else if (y > 0) {
    accountHeadline = `Total-return Canadian compounder (${stock.yieldPct} yield) — TFSA & RRSP shine`;
    accountSummary = `With a modest ${stock.yieldPct} dividend yield, most of ${shortName}’s long-term return comes from capital appreciation rather than cash payouts. Sheltering capital gains in a TFSA or FHSA is usually highest priority; in a non-registered account, capital gains are only taxed upon sale and dividends benefit from the Canadian Eligible Dividend Tax Credit.`;
    accountRows = [
      { account: 'TFSA', verdict: 'Strong fit', rationale: `Shields multi-year capital gains${stock.r10y ? ` (${stock.r10y} over 10Y)` : ''} and growing dividends (${stock.yieldPct}) completely tax-free.` },
      { account: 'RRSP / FHSA', verdict: 'Strong fit', rationale: 'Great for long-horizon compounding; upfront tax deduction boosts invested capital when your marginal tax bracket is high.' },
      { account: 'Non-Registered', verdict: 'Good fit', rationale: 'Tax-efficient backup once registered room is maxed: unrealized gains compound deferred and Canadian eligible dividends receive the DTC.' },
    ];
  } else {
    accountHeadline = `Non-dividend Canadian equity — prioritize TFSA for tax-free capital gains`;
    accountSummary = `${shortName} does not currently pay a regular dividend, meaning 100% of shareholder return comes from capital appreciation. Because there is no ongoing dividend tax drag, it works well in a TFSA (for completely tax-free upside) or a non-registered account (tax deferred until you sell, and capital losses can offset other gains).`;
    accountRows = [
      { account: 'TFSA', verdict: 'Strong fit', rationale: 'Shelters 100% of capital gains tax-free, though capital losses cannot be claimed if the thesis breaks.' },
      { account: 'Non-Registered', verdict: 'Good fit', rationale: 'Zero annual tax drag while holding; capital gains taxed at 50% inclusion only when sold, and losses remain deductible.' },
      { account: 'RRSP / FHSA', verdict: 'Situational', rationale: 'Strong tax-deferred growth, though eventual RRSP withdrawals convert capital gains into ordinary taxable income.' },
    ];
  }

  // 6. Sector + Metric-Specific Due-Diligence Checklist
  const dueDiligence: { title: string; detail: string }[] = [];
  if (stock.debtToEquityNum !== undefined && stock.debtToEquityNum >= 1.5) {
    dueDiligence.push({
      title: 'Separate corporate debt from asset-level debt',
      detail: `Quarterly debt-to-equity sits at ${stock.debtToEquity} (${stock.totalDebt ?? 'n/a'} total debt). Check the latest MD&A on SEDAR+ for debt maturity schedules, weighted-average interest rates, and whether subsidiary debt is non-recourse to parent shareholders.`,
    });
  } else {
    dueDiligence.push({
      title: 'Verify liquidity & credit facility headroom',
      detail: `Review the latest ${stock.fiscalPeriod ?? 'quarterly'} balance sheet notes (${stock.cashAndShortTerm ?? 'cash'} vs. ${stock.totalDebt ?? 'debt'}) to confirm covenant headroom and refinancing needs over the next 24 months.`,
    });
  }

  if (stock.fcfB !== undefined && stock.fcfB < 0) {
    dueDiligence.push({
      title: 'Distinguish growth CapEx from maintenance CapEx',
      detail: `Trailing free cash flow is ${stock.freeCashFlow} after ${stock.capex ?? 'capital'} spending. Check management’s MD&A breakdown between sustaining CapEx and discretionary expansion projects to gauge true normalized cash earnings.`,
    });
  } else if (stock.freeCashFlow) {
    dueDiligence.push({
      title: 'Check free cash flow conversion & capital allocation',
      detail: `With ${stock.freeCashFlow} in LTM free cash flow, track how management splits cash between dividends, share buybacks, debt reduction, and acquisitions.`,
    });
  }

  if (stock.peNum && stock.fwdPeNum && stock.fwdPeNum < stock.peNum * 0.8) {
    dueDiligence.push({
      title: 'Stress-test the forward earnings bridge',
      detail: `The jump from ${stock.pe}x trailing P/E to ${stock.fwdPe}x forward P/E assumes meaningful earnings growth (${stock.epsEstimateAnnual ?? 'higher EPS'}). Verify whether consensus reflects organic margin expansion, acquisitions, or one-time GAAP charges rolling off.`,
    });
  } else {
    dueDiligence.push({
      title: 'Compare GAAP net income to management’s adjusted metrics',
      detail: `Check the gap between GAAP earnings (${stock.netIncome ?? 'LTM net income'}) and management’s non-GAAP/normalized metrics (such as Adjusted EPS, FFO, or Distributable Earnings) in the latest earnings release.`,
    });
  }

  if (stock.yieldNum && stock.yieldNum > 0) {
    dueDiligence.push({
      title: 'Audit dividend coverage & currency exposure',
      detail: `${shortName} yields ${stock.yieldPct}${stock.payoutPct ? ` on a ${stock.payoutPct} earnings payout` : ''}${stock.divPayoutYears ? ` (${stock.divPayoutYears}-year payout streak)` : ''}. Confirm whether the dividend is declared in CAD or USD and covered by recurring cash flow.`,
    });
  } else {
    dueDiligence.push({
      title: 'Track share dilution and return on reinvested capital',
      detail: `Because ${shortName} retains all earnings instead of paying a dividend, monitor diluted share count trends and whether ROIC (${stock.roic ?? 'reported return on capital'}) stays above its cost of capital.`,
    });
  }

  dueDiligence.push({
    title: `Track ${stock.sectorName} macro & peer catalysts`,
    detail: `Compare ${stock.ticker}’s quarterly revenue growth (${stock.revenueGrowthYoY ?? 'latest YoY'}) and margins (${stock.operatingMargin ?? 'operating margin'}) against direct Canadian ${stock.sectorName.toLowerCase()} peers before sizing a position.`,
  });

  // 7. Expanded Factual FAQs (5-6 rich Q&As)
  const faqs: { q: string; a: string }[] = [];
  if (stock.pe || stock.fwdPe || stock.pb || stock.evToEbitda) {
    const mults = [
      stock.pe ? `a trailing P/E of ${stock.pe}x` : null,
      stock.fwdPe ? `a forward P/E of ${stock.fwdPe}x` : null,
      stock.evToEbitda ? `an EV/EBITDA of ${stock.evToEbitda}x` : null,
      stock.pb ? `a price-to-book ratio of ${stock.pb}x` : null,
    ].filter(Boolean);
    const peerCmp =
      peerMedPe !== undefined && stock.peNum && stock.peNum > 0
        ? ` The ${stock.sectorName} peer median trailing P/E is ${peerMedPe.toFixed(1)}x${peerMedFwdPe ? ` (${peerMedFwdPe.toFixed(1)}x forward)` : ''}.`
        : '';
    faqs.push({
      q: `How is ${shortName} (TSX: ${stock.ticker}) valued compared with TSX peers?`,
      a: `As of ${asOfLabel}, ${shortName} (${stock.ticker}) trades at ${mults.join(', ')}.${peerCmp}`,
    });
  }

  if (stock.yieldPct || stock.dps) {
    const streakPart = stock.divPayoutYears && stock.divPayoutYears >= 2
      ? ` It has maintained ${stock.divPayoutYears} consecutive years of dividend payouts${stock.divGrowthYoY ? ` with ${stock.divGrowthYoY} YoY dividend growth` : ''}.`
      : '';
    faqs.push({
      q: `What is ${shortName} (${stock.ticker})’s dividend yield, payout ratio, and streak?`,
      a: `${shortName} (TSX: ${stock.ticker}) carries an indicated dividend yield of ${stock.yieldPct ?? 'n/a'}${stock.dps ? ` (${stock.dps} annualized per share)` : ''}${stock.payoutPct ? ` on a ${stock.payoutPct} trailing payout ratio` : ''} as of ${asOfLabel}.${streakPart}`,
    });
  }

  if (stock.revenue || stock.operatingMargin || stock.operatingCashFlow) {
    faqs.push({
      q: `How profitable is ${shortName} (TSX: ${stock.ticker}) and how much cash flow does it generate?`,
      a: `Over the trailing 12 months${stock.fiscalPeriod ? ` through ${stock.fiscalPeriod}` : ''}, ${shortName} generated ${stock.revenue ?? 'n/a'} in revenue${stock.revenueGrowthYoY ? ` (${stock.revenueGrowthYoY} YoY)` : ''}${stock.operatingMargin ? `, a ${stock.operatingMargin} operating margin` : ''}${stock.netMargin ? `, and a ${stock.netMargin} net margin` : ''}${stock.roe ? ` (${stock.roe} ROE)` : ''}.${stock.operatingCashFlow ? ` Operating cash flow was ${stock.operatingCashFlow}${stock.freeCashFlow ? ` and free cash flow was ${stock.freeCashFlow}` : ''}.` : ''}`,
    });
  }

  if (stock.totalDebt && stock.cashAndShortTerm) {
    faqs.push({
      q: `How strong is ${shortName} (${stock.ticker})’s balance sheet and debt profile?`,
      a: `As of ${stock.fiscalPeriod ?? asOfLabel}, ${shortName} held ${stock.cashAndShortTerm} in cash and short-term investments against ${stock.totalDebt} in total debt (${stock.netDebt ?? 'n/a'} net debt)${stock.debtToEquity ? `, with a debt-to-equity ratio of ${stock.debtToEquity}` : ''}${stock.currentRatio ? ` and a current ratio of ${stock.currentRatio}` : ''}.`,
    });
  }

  if (stock.target1y) {
    faqs.push({
      q: `What is the 1-year analyst price target for ${shortName} (TSX: ${stock.ticker})?`,
      a: `The MarketBeat TSE 1-year consensus target for ${shortName} (${stock.ticker}) is ${stock.target1y}${stock.analysts ? ` across ${stock.analysts} covering analysts` : ''}${stock.upsidePct ? `, representing ${stock.upsidePct} implied upside versus the ${stock.price ?? ''} close` : ''}.`,
    });
  }

  faqs.push({
    q: `Should Canadian investors hold ${shortName} (TSX: ${stock.ticker}) in a TFSA, RRSP, or non-registered account?`,
    a: `${accountSummary} Because ${stock.ticker} is listed on the TSX in CAD, there is no 15% US dividend withholding tax in any Canadian account.`,
  });

  if (stock.r1y) {
    faqs.push({
      q: `How has ${shortName} (${stock.ticker}) stock performed over the past 1, 5, and 10 years?`,
      a: `${shortName} (${stock.ticker}) has returned ${stock.r1y} over 1 year${stock.rYtd ? ` (${stock.rYtd} YTD)` : ''}${stock.r5y ? `, ${stock.r5y} over 5 years` : ''}${stock.r10y ? `, and ${stock.r10y} over 10 years` : ''}${peerMed1y !== undefined ? ` — compared with a ${fmtSignedPct(peerMed1y)} 1-year median across ${stock.sectorName} TSX peers` : ''} as of ${asOfLabel}.`,
    });
  }

  // 8. Transparent 5-Pillar Fundamental Scorecard (0–100 per pillar, formula-driven from verified metrics)
  const clampScore = (v: number) => Math.max(20, Math.min(96, Math.round(v)));
  const toGrade = (sc: number) =>
    sc >= 86 ? 'A' : sc >= 78 ? 'A−' : sc >= 70 ? 'B+' : sc >= 62 ? 'B' : sc >= 54 ? 'C+' : sc >= 44 ? 'C' : 'D';

  // Pillar 1: Valuation vs. Sector Peers
  let valScore = 58;
  const valReasons: string[] = [];
  if (stock.fwdPeNum && stock.fwdPeNum > 0 && peerMedFwdPe) {
    const ratio = stock.fwdPeNum / peerMedFwdPe;
    valScore += ratio <= 0.8 ? 22 : ratio <= 0.95 ? 12 : ratio <= 1.1 ? 4 : ratio <= 1.3 ? -10 : -20;
    valReasons.push(`${stock.fwdPe}x fwd P/E vs. ${peerMedFwdPe.toFixed(1)}x median`);
  } else if (stock.peNum && stock.peNum > 0 && peerMedPe) {
    const ratio = stock.peNum / peerMedPe;
    valScore += ratio <= 0.8 ? 20 : ratio <= 0.95 ? 10 : ratio <= 1.15 ? 2 : -14;
    valReasons.push(`${stock.pe}x P/E vs. ${peerMedPe.toFixed(1)}x median`);
  }
  if (stock.pbNum && stock.pbNum > 0 && peerMedPb) {
    valScore += stock.pbNum < peerMedPb * 0.9 ? 8 : stock.pbNum > peerMedPb * 1.4 ? -8 : 0;
  }
  if (stock.peNum && stock.fwdPeNum && stock.fwdPeNum > 0 && stock.fwdPeNum < stock.peNum * 0.78) {
    valScore += 8;
    valReasons.push('sharp forward P/E compression');
  }
  if (stock.upsideNum && stock.upsideNum >= 12) valScore += 6;
  valScore = clampScore(valScore);

  // Pillar 2: Profitability & Capital Efficiency
  let profScore = 54;
  const profReasons: string[] = [];
  if (stock.operatingMarginNum !== undefined) {
    profScore += stock.operatingMarginNum >= 25 ? 20 : stock.operatingMarginNum >= 15 ? 12 : stock.operatingMarginNum >= 8 ? 5 : stock.operatingMarginNum < 0 ? -22 : -4;
    profReasons.push(`${stock.operatingMargin} op. margin`);
  }
  if (stock.roeNum !== undefined) {
    profScore += stock.roeNum >= 18 ? 16 : stock.roeNum >= 11 ? 9 : stock.roeNum >= 5 ? 2 : stock.roeNum < 0 ? -18 : -6;
    profReasons.push(`${stock.roe} ROE`);
  }
  if (stock.netMarginNum !== undefined) {
    profScore += stock.netMarginNum >= 15 ? 8 : stock.netMarginNum < 0 ? -12 : 0;
  }
  profScore = clampScore(profScore);

  // Pillar 3: Balance Sheet & Solvency (sector-aware for Finance/Utilities/REITs)
  let balScore = 62;
  const balReasons: string[] = [];
  const capInt = isCapitalIntensiveFinance(stock);
  if (stock.netDebtB !== undefined && stock.netDebtB <= 0) {
    balScore += 26;
    balReasons.push('net-cash balance sheet');
  } else {
    if (stock.debtToEquityNum !== undefined) {
      const hiThresh = capInt ? 3.5 : 1.5;
      const modThresh = capInt ? 1.8 : 0.75;
      balScore += stock.debtToEquityNum <= modThresh ? 14 : stock.debtToEquityNum <= hiThresh ? 0 : -20;
      balReasons.push(`${stock.debtToEquity} D/E`);
    }
    if (stock.currentRatioNum !== undefined) {
      balScore += stock.currentRatioNum >= 1.5 ? 10 : stock.currentRatioNum >= 1.0 ? 3 : capInt ? -6 : -14;
      balReasons.push(`${stock.currentRatio} current ratio`);
    }
    if (stock.netDebtB && stock.ebitdaB && stock.ebitdaB > 0) {
      const ndE = stock.netDebtB / stock.ebitdaB;
      balScore += ndE <= 2.0 ? 10 : ndE <= 4.0 ? 0 : -12;
    }
  }
  balScore = clampScore(balScore);

  // Pillar 4: Cash Flow & Growth Momentum
  let groScore = 54;
  const groReasons: string[] = [];
  if (stock.revenueGrowthNum !== undefined) {
    groScore += stock.revenueGrowthNum >= 12 ? 18 : stock.revenueGrowthNum >= 4 ? 10 : stock.revenueGrowthNum >= 0 ? 3 : -14;
    groReasons.push(`${stock.revenueGrowthYoY} rev. YoY`);
  }
  if (stock.epsGrowthNum !== undefined) {
    groScore += stock.epsGrowthNum >= 15 ? 14 : stock.epsGrowthNum >= 3 ? 6 : stock.epsGrowthNum < -10 ? -12 : 0;
  }
  if (stock.fcfB !== undefined) {
    if (stock.fcfB > 0) {
      groScore += stock.fcfMarginNum && stock.fcfMarginNum >= 10 ? 14 : 8;
      groReasons.push(`${stock.freeCashFlow} LTM FCF`);
    } else {
      groScore -= 12;
      groReasons.push(`${stock.freeCashFlow} LTM FCF`);
    }
  } else if (stock.ocfB !== undefined && stock.ocfB > 0) {
    groScore += 6;
    groReasons.push(`${stock.operatingCashFlow} LTM OCF`);
  }
  groScore = clampScore(groScore);

  // Pillar 5: Dividend & Multi-Year Track Record
  let divScore = 52;
  const divReasons: string[] = [];
  if (stock.yieldNum && stock.yieldNum > 0) {
    divScore += stock.yieldNum >= 3.0 ? 12 : 6;
    divReasons.push(`${stock.yieldPct} yield`);
    if (stock.divPayoutYears && stock.divPayoutYears >= 15) {
      divScore += 14;
      divReasons.push(`${stock.divPayoutYears}Y streak`);
    } else if (stock.divPayoutYears && stock.divPayoutYears >= 5) {
      divScore += 8;
    }
    if (stock.divGrowthYoYNum && stock.divGrowthYoYNum >= 5) divScore += 8;
    if (stock.payoutNum && stock.payoutNum > 95) divScore -= 14;
  }
  if (stock.r10yNum && stock.r10yNum >= 150) {
    divScore += 16;
    divReasons.push(`${stock.r10y} 10Y return`);
  } else if (stock.r5yNum && stock.r5yNum >= 60) {
    divScore += 12;
    divReasons.push(`${stock.r5y} 5Y return`);
  } else if (stock.r1yNum && stock.r1yNum >= 15) {
    divScore += 8;
    divReasons.push(`${stock.r1y} 1Y return`);
  } else if (stock.r1yNum && stock.r1yNum <= -20) {
    divScore -= 10;
  }
  divScore = clampScore(divScore);

  const pillars: PillarScore[] = [
    { id: 'valuation', label: 'Valuation', shortLabel: 'Value', score: valScore, grade: toGrade(valScore), summary: valReasons.join(' · ') || 'Peer multiple check' },
    { id: 'profitability', label: 'Profitability', shortLabel: 'Profit', score: profScore, grade: toGrade(profScore), summary: profReasons.join(' · ') || 'Trailing margin profile' },
    { id: 'balance', label: 'Balance Sheet', shortLabel: 'Balance', score: balScore, grade: toGrade(balScore), summary: balReasons.join(' · ') || 'Quarterly solvency check' },
    { id: 'growth', label: 'Cash Flow & Growth', shortLabel: 'Cash/Growth', score: groScore, grade: toGrade(groScore), summary: groReasons.join(' · ') || 'Operating cash trajectory' },
    { id: 'dividend', label: 'Dividend & Record', shortLabel: 'Track Record', score: divScore, grade: toGrade(divScore), summary: divReasons.join(' · ') || 'Total-return history' },
  ];
  const overallScore = Math.round(pillars.reduce((acc, p) => acc + p.score, 0) / pillars.length);
  const overallGrade = toGrade(overallScore);

  // 9. Mechanical Multiple Sensitivity Scenarios (Bear / Peer Median / Bull — strictly illustrative math)
  const valuationScenarios: ValuationScenario[] = [];
  let scenarioBasisNote: string | undefined;
  const priceNow = stock.priceNum;

  if (priceNow && priceNow > 0) {
    let baseMetric: number | undefined;
    let baseMult: number | undefined;
    let basisLabel = '';
    let multUnit = 'x';

    // Prefer Forward EPS × Sector Forward P/E median; fallback to Trailing EPS × Peer P/E; fallback to BVPS × Peer P/B
    if (stock.epsEstNum && stock.epsEstNum > 0 && peerMedFwdPe && peerMedFwdPe >= 4 && peerMedFwdPe <= 60) {
      baseMetric = stock.epsEstNum;
      baseMult = peerMedFwdPe;
      basisLabel = `Forward EPS (${stock.epsEstimateAnnual})`;
      scenarioBasisNote = `Illustrative sensitivity applying ±20% around the ${stock.sectorName} median forward P/E (${peerMedFwdPe.toFixed(1)}x) to consensus annual EPS (${stock.epsEstimateAnnual}). Mechanical math only — not a price target.`;
    } else if (stock.epsNum && stock.epsNum > 0 && peerMedPe && peerMedPe >= 4 && peerMedPe <= 60) {
      baseMetric = stock.epsNum;
      baseMult = peerMedPe;
      basisLabel = `Trailing EPS (${stock.epsDiluted})`;
      scenarioBasisNote = `Illustrative sensitivity applying ±20% around the ${stock.sectorName} median trailing P/E (${peerMedPe.toFixed(1)}x) to diluted LTM EPS (${stock.epsDiluted}). Mechanical math only — not a price target.`;
    } else if (stock.bvpsNum && stock.bvpsNum > 0 && peerMedPb && peerMedPb >= 0.4 && peerMedPb <= 15) {
      baseMetric = stock.bvpsNum;
      baseMult = peerMedPb;
      basisLabel = `Book Value/Sh (${stock.bookValuePerShare})`;
      scenarioBasisNote = `Illustrative sensitivity applying ±20% around the ${stock.sectorName} median P/B (${peerMedPb.toFixed(1)}x) to quarterly book value per share (${stock.bookValuePerShare}). Mechanical math only — not a price target.`;
    }

    if (baseMetric && baseMult) {
      const cases: ['Bear (−20% Multiple)' | 'Peer Median Multiple' | 'Bull (+20% Multiple)', number][] = [
        ['Bear (−20% Multiple)', baseMult * 0.8],
        ['Peer Median Multiple', baseMult],
        ['Bull (+20% Multiple)', baseMult * 1.2],
      ];
      for (const [caseLabel, mult] of cases) {
        const implied = baseMetric * mult;
        const deltaNum = ((implied - priceNow) / priceNow) * 100;
        // Skip extreme outlier distortions (e.g., unconsolidated vs consolidated EPS mismatch > +300% or < -85%)
        if (deltaNum > 300 || deltaNum < -85) {
          valuationScenarios.length = 0;
          scenarioBasisNote = undefined;
          break;
        }
        valuationScenarios.push({
          caseLabel,
          basisLabel,
          multipleLabel: `${mult.toFixed(1)}${multUnit}`,
          impliedPrice: `$${implied.toFixed(2)}`,
          deltaPct: fmtSignedPct(deltaNum),
          deltaNum,
        });
      }
    }
  }

  // 10. Capital Structure Breakdown (for EV stacked SVG)
  let capitalStructure: CapitalStructure | undefined;
  if (stock.marketCapB && stock.marketCapB > 0 && stock.totalDebtB !== undefined && stock.totalDebtB >= 0) {
    const cashB = Math.max(0, stock.cashB ?? 0);
    const grossTotal = stock.marketCapB + stock.totalDebtB;
    if (grossTotal > 0) {
      capitalStructure = {
        equityB: stock.marketCapB,
        debtB: stock.totalDebtB,
        cashB,
        evB: stock.evB && stock.evB > 0 ? stock.evB : Math.max(0.01, stock.marketCapB + stock.totalDebtB - cashB),
        equitySharePct: Math.round((stock.marketCapB / grossTotal) * 100),
        debtSharePct: Math.round((stock.totalDebtB / grossTotal) * 100),
        cashOffsetPct: Math.min(100, Math.round((cashB / grossTotal) * 100)),
      };
    }
  }

  // 11. "Who Should Consider vs. Pass" Investor-Fit Matrix
  let archetype = `Canadian ${stock.sectorName} Equity`;
  if (trust) archetype = 'Canadian Income Trust / REIT';
  else if (y >= 4.0) archetype = 'Canadian High-Yield Dividend Payer';
  else if (stock.r10yNum && stock.r10yNum >= 150 && y > 0) archetype = 'Long-Term Total-Return Compounder';
  else if (y === 0 && (stock.revenueGrowthNum ?? 0) >= 10) archetype = 'Reinvesting Growth Equity';
  else if (stock.peNum && peerMedPe && stock.peNum < peerMedPe * 0.85) archetype = 'Relative Value Opportunity';

  const bestFor: string[] = [];
  const passIf: string[] = [];

  if (y >= 3.5) {
    bestFor.push(`Income-focused Canadian investors seeking a ${stock.yieldPct} CAD payout${!trust ? ' eligible for the Dividend Tax Credit' : ' inside a TFSA or RRSP'}.`);
  } else if (stock.divPayoutYears && stock.divPayoutYears >= 15) {
    bestFor.push(`Long-term compounder portfolios valuing a ${stock.divPayoutYears}-year continuous dividend record${stock.divGrowthYoY ? ` (${stock.divGrowthYoY} YoY growth)` : ''}.`);
  } else if ((stock.revenueGrowthNum ?? 0) >= 8) {
    bestFor.push(`Growth-oriented TFSA investors targeting top-line expansion (${stock.revenueGrowthYoY} YoY revenue growth) over immediate yield.`);
  }
  if (stock.r10yNum && stock.r10yNum >= 100) {
    bestFor.push(`Buy-and-hold investors comfortable holding through short-term volatility for multi-year compounding (${stock.r10y} over 10Y).`);
  }
  if (stock.fwdPeNum && peerMedFwdPe && stock.fwdPeNum <= peerMedFwdPe * 1.02) {
    bestFor.push(`Value-conscious investors looking for ${stock.sectorName} exposure at or below peer forward multiples (${stock.fwdPe}x vs. ${peerMedFwdPe.toFixed(1)}x median).`);
  }
  if (bestFor.length < 2) {
    bestFor.push(`Canadian DIY investors seeking direct CAD exposure to ${shortName}’s ${stock.sectorName.toLowerCase()} footprint without US FX conversion drag.`);
  }

  if (y < 1.5) {
    passIf.push(`You need high immediate quarterly cash income today (${stock.yieldPct ? `current yield is ${stock.yieldPct}` : 'no regular dividend'}).`);
  }
  if (stock.debtToEquityNum && stock.debtToEquityNum >= 2.0) {
    passIf.push(`You prefer ultra-simple, debt-free balance sheets (reported debt-to-equity is ${stock.debtToEquity} with ${stock.netDebt ?? stock.totalDebt} net debt).`);
  }
  if (stock.fcfB !== undefined && stock.fcfB < 0) {
    passIf.push(`You require positive trailing free cash flow before buying (${stock.freeCashFlow} LTM FCF due to ${stock.capex ?? 'elevated'} CapEx).`);
  }
  if (stock.peNum && stock.fwdPeNum && stock.peNum > 28 && stock.fwdPeNum < stock.peNum * 0.8) {
    passIf.push(`You are uncomfortable underwriting forward consensus estimates (${stock.pe}x trailing requires execution toward ${stock.fwdPe}x forward).`);
  }
  if (passIf.length < 2) {
    passIf.push(`You want broad single-ticket diversification instead of single-company ${stock.sectorName.toLowerCase()} risk (compare XEQT/VEQT or XIC first).`);
  }

  // 12. 3-Bucket Cash Flow Waterfall (Operating / Investing / Financing)
  let cashFlowWaterfall: CashFlowWaterfall | undefined;
  if (
    stock.ocfB !== undefined &&
    stock.investingCfB !== undefined &&
    stock.financingCfB !== undefined &&
    stock.operatingCashFlow &&
    stock.investingCashFlow &&
    stock.financingCashFlow
  ) {
    cashFlowWaterfall = {
      ocfB: stock.ocfB,
      investingB: stock.investingCfB,
      financingB: stock.financingCfB,
      fcfB: stock.fcfB,
      ocfLabel: stock.operatingCashFlow,
      investingLabel: stock.investingCashFlow,
      financingLabel: stock.financingCashFlow,
      fcfLabel: stock.freeCashFlow,
    };
  }

  // 13. LTM vs. Next-12M Consensus Forecast Comparison
  const forecastRows: ForecastComparisonRow[] = [];
  const pushForecast = (label: string, ltmStr?: string, ntmStr?: string, ltmNum?: number, ntmNum?: number) => {
    if (!ltmStr || !ntmStr || ltmNum === undefined || ntmNum === undefined) return;
    let deltaText = 'Consensus forecast';
    let tone: 'positive' | 'negative' | 'neutral' = 'neutral';
    if (ltmNum > 0 && ntmNum > 0) {
      const pct = ((ntmNum - ltmNum) / ltmNum) * 100;
      if (Math.abs(pct) <= 500) {
        deltaText = `${fmtSignedPct(pct)} est.`;
        tone = pct >= 3 ? 'positive' : pct <= -3 ? 'negative' : 'neutral';
      }
    } else if (ltmNum <= 0 && ntmNum > 0) {
      deltaText = 'Expected swing to positive';
      tone = 'positive';
    } else if (ltmNum > 0 && ntmNum <= 0) {
      deltaText = 'Expected swing negative';
      tone = 'negative';
    }
    forecastRows.push({ label, ltmValue: ltmStr, ntmValue: ntmStr, deltaText, tone });
  };
  pushForecast('Net Income', stock.netIncome, stock.netIncomeEstimateNtm, stock.netIncomeB, stock.netIncomeEstNtmB);
  pushForecast('Free Cash Flow', stock.freeCashFlow, stock.fcfEstimateNtm, stock.fcfB, stock.fcfEstNtmB);
  pushForecast('Diluted EPS', stock.epsDiluted, stock.epsEstimateAnnual, stock.epsNum, stock.epsEstNum);
  pushForecast('Annual Dividend / Share', stock.dps, stock.dpsNext12m, stock.dpsNum, stock.dpsNext12mNum);

  // 14. Trading Liquidity Profile (Daily CAD Dollar Volume & Execution Guidance)
  let liquidity: LiquidityProfile | undefined;
  if (stock.dailyDollarVolumeM !== undefined && stock.volume1d) {
    const dvM = stock.dailyDollarVolumeM;
    if (dvM >= 25) {
      liquidity = {
        tier: 'Institutional Liquidity',
        badgeTone: 'favorable',
        note: `Heavy TSX daily turnover (${stock.dailyDollarVolume} CAD) typically supports tight bid-ask spreads for retail order sizes.`,
        dailyDollarVolume: stock.dailyDollarVolume,
        volume1d: stock.volume1d,
        relativeVolume1d: stock.relativeVolume1d,
      };
    } else if (dvM >= 5) {
      liquidity = {
        tier: 'Active Liquidity',
        badgeTone: 'favorable',
        note: `Healthy daily TSX volume (${stock.dailyDollarVolume} CAD); standard limit orders usually fill cleanly during regular TSX hours.`,
        dailyDollarVolume: stock.dailyDollarVolume,
        volume1d: stock.volume1d,
        relativeVolume1d: stock.relativeVolume1d,
      };
    } else if (dvM >= 1) {
      liquidity = {
        tier: 'Moderate Liquidity',
        badgeTone: 'neutral',
        note: `Moderate daily turnover (${stock.dailyDollarVolume} CAD). Canadian DIY investors should use limit orders rather than market orders to avoid slippage.`,
        dailyDollarVolume: stock.dailyDollarVolume,
        volume1d: stock.volume1d,
        relativeVolume1d: stock.relativeVolume1d,
      };
    } else {
      liquidity = {
        tier: 'Thin Liquidity',
        badgeTone: 'caution',
        note: `Lighter daily TSX turnover (${stock.dailyDollarVolume} CAD). Always use limit orders and check Level 1 bid-ask spreads before entering or exiting.`,
        dailyDollarVolume: stock.dailyDollarVolume,
        volume1d: stock.volume1d,
        relativeVolume1d: stock.relativeVolume1d,
      };
    }
  }

  // 15. Auto-Linked Related /screens/ & /investing/ Guides
  const relatedScreens: RelatedLink[] = [];
  const addScreen = (href: string, title: string, summary: string) => {
    if (relatedScreens.length < 4 && !relatedScreens.some((x) => x.href === href)) {
      relatedScreens.push({ href, title, eyebrow: 'TSX Screen', summary });
    }
  };
  if (/bank/i.test(stock.sectorName) || /bank/i.test(stock.company)) {
    addScreen('/screens/canadian-bank-dividend-yields/', 'Canadian Bank Dividend Yields', 'Compare Big Six and regional bank yields, P/B, and ROE.');
  }
  if (trust) {
    addScreen('/screens/canadian-reit-yields/', 'Canadian REIT Yields', 'Screen Canadian REIT & trust yields, payout ratios, and valuation.');
  }
  if (y >= 3.5) {
    addScreen('/screens/highest-dividend-tsx-stocks/', 'Highest-Dividend TSX Stocks', 'Ranked list of top-yielding Canadian dividend stocks.');
  }
  if (y >= 2.0 && stock.payoutNum !== undefined && stock.payoutNum > 0 && stock.payoutNum <= 75) {
    addScreen('/screens/tsx-dividend-covered-income/', 'Covered TSX Dividend Income', 'Canadian dividend payers with sustainable payout ratios.');
  }
  if (stock.fwdPeNum && stock.fwdPeNum > 0 && stock.fwdPeNum <= 15) {
    addScreen('/screens/cheapest-tsx-stocks-by-forward-pe/', 'Cheapest TSX Stocks by Forward P/E', 'Lowest forward earnings multiples across liquid TSX equities.');
  } else if (stock.peNum && stock.peNum > 0 && stock.peNum <= 15) {
    addScreen('/screens/cheapest-tsx-stocks-by-pe/', 'Cheapest TSX Stocks by Trailing P/E', 'Value-priced Canadian equities ranked by trailing P/E.');
  }
  if (stock.r10yNum && stock.r10yNum >= 150) {
    addScreen('/screens/top-tsx-compounders-10y/', 'Top 10-Year TSX Compounders', 'Canadian stocks with the strongest decade-long price compounding.');
  }
  if (stock.r1yNum && stock.r1yNum >= 25) {
    addScreen('/screens/top-tsx-stocks-by-1y-return/', 'Top TSX Stocks by 1-Year Return', 'Strongest 12-month momentum leaders on the TSX.');
  }
  if (stock.upsideNum && stock.upsideNum >= 12) {
    addScreen('/screens/tsx-stocks-with-most-analyst-upside/', 'TSX Stocks with Most Analyst Upside', 'Canadian stocks trading furthest below 1Y consensus targets.');
  }
  if (tsxRank && tsxRank.rank <= 60) {
    addScreen('/screens/largest-tsx-stocks-by-market-cap/', 'Largest TSX Stocks by Market Cap', 'Canada’s blue-chip TSX heavyweights ranked by market value.');
  }
  if (relatedScreens.length < 3) {
    addScreen('/screens/largest-tsx-stocks-by-market-cap/', 'Largest TSX Stocks by Market Cap', 'Benchmark against Canada’s largest TSX-listed companies.');
    addScreen('/screens/cheapest-tsx-stocks-by-forward-pe/', 'Cheapest TSX Stocks by Forward P/E', 'Compare forward valuation multiples across TSX sectors.');
  }

  const relatedGuides: RelatedLink[] = [];
  const addGuide = (href: string, title: string, summary: string) => {
    if (relatedGuides.length < 3 && !relatedGuides.some((x) => x.href === href)) {
      relatedGuides.push({ href, title, eyebrow: 'Canadian Guide', summary });
    }
  };
  const sec = stock.sectorName.toLowerCase();
  if (/bank/.test(sec) || /bank/i.test(stock.company)) {
    addGuide('/investing/sectors/how-canadian-banks-make-money/', 'How Canadian Banks Make Money', 'Net interest margin, CET1 capital, PCLs, and P/B-ROE valuation.');
    addGuide('/investing/valuation/valuing-canadian-banks-pb-roe/', 'Valuing Canadian Banks with P/B & ROE', 'Why P/B relative to ROE beats headline P/E for bank stocks.');
  } else if (/insur/.test(sec) || /insur|sun life|manulife|intact|great-west|fairfax/i.test(stock.company)) {
    addGuide('/investing/sectors/how-insurers-make-money/', 'How Canadian Insurers Make Money', 'Float, combined ratios, LICAT solvency, and rate sensitivity.');
  } else if (/financ/.test(sec)) {
    addGuide('/investing/sectors/how-diversified-financials-make-money/', 'How Diversified Financials Make Money', 'Fee-bearing AUM, carried interest, and capital-light economics.');
  } else if (trust || /real estate/.test(sec)) {
    addGuide('/investing/sectors/how-reits-make-money/', 'How Canadian REITs Make Money', 'AFFO payout ratios, cap rates, same-property NOI, and NAV.');
  } else if (/gold|precious|silver/i.test(stock.company) || /gold|precious/.test(sec)) {
    addGuide('/investing/sectors/how-gold-miners-make-money/', 'How Gold Miners Make Money', 'AISC, reserve life, jurisdiction risk, and FCF leverage to bullion.');
  } else if (/metal|mining|material/.test(sec)) {
    addGuide('/investing/sectors/how-base-metals-miners-make-money/', 'How Base Metals Miners Make Money', 'Cost curves, copper/nickel cycles, and balance-sheet discipline.');
  } else if (/pipeline|midstream|enbridge|tc energy|pembina|keyera|gibson|south bow/i.test(stock.company) || /midstream|pipeline/.test(sec)) {
    addGuide('/investing/sectors/how-midstream-pipelines-make-money/', 'How Midstream Pipelines Make Money', 'Take-or-pay contracts, distributable cash flow, and leverage.');
  } else if (/oil|energy|gas/.test(sec)) {
    addGuide('/investing/sectors/how-oil-gas-producers-make-money/', 'How Canadian Oil & Gas Producers Make Money', 'Netbacks, WCS differentials, breakeven oil, and shareholder returns.');
  } else if (/rail|cp |cn |canadian national|canadian pacific/i.test(stock.company)) {
    addGuide('/investing/sectors/how-railroads-make-money/', 'How Canadian Railroads Make Money', 'Operating ratio, pricing power, and regulated network moats.');
  } else if (/tech|software/.test(sec)) {
    addGuide('/investing/sectors/how-tech-companies-make-money/', 'How Canadian Tech Companies Make Money', 'Recurring ARR, gross retention, Rule of 40, and ROIC.');
  } else if (/telecom|communic/.test(sec)) {
    addGuide('/investing/sectors/how-telecoms-make-money/', 'How Canadian Telecoms Make Money', 'ARPU, wireless churn, spectrum CapEx, and FCF payout coverage.');
  } else if (/utilit/.test(sec)) {
    addGuide('/investing/sectors/how-utilities-make-money/', 'How Canadian Utilities Make Money', 'Rate-base growth, allowed ROE, and interest-rate sensitivity.');
  }

  if (y >= 2.0) {
    addGuide('/investing/accounts/account-location-canadian-dividend-stocks/', 'TFSA vs. RRSP vs. Taxable for Canadian Dividends', 'How the eligible Dividend Tax Credit changes optimal account placement.');
  } else {
    addGuide('/investing/accounts/account-location-growth-stocks/', 'Account Location for Growth Stocks in Canada', 'Where to hold low-yield compounders across TFSA, RRSP, and FHSA.');
  }
  addGuide('/investing/valuation/calculate-fcf-yield-in-cad-from-filings/', 'How to Calculate FCF Yield in CAD from SEDAR+ Filings', 'Step-by-step free cash flow math for Canadian DIY investors.');

  return {
    shortName,
    sectorRank,
    tsxRank,
    earningsYield,
    fwdEarningsYield,
    netDebtToEbitda,
    executiveLead,
    strengths: strengths.slice(0, 4),
    risks: risks.slice(0, 4),
    benchmarks,
    pillars,
    overallScore,
    overallGrade,
    valuationScenarios,
    scenarioBasisNote,
    capitalStructure,
    cashFlowWaterfall,
    forecastRows,
    liquidity,
    investorFit: {
      bestFor: bestFor.slice(0, 3),
      passIf: passIf.slice(0, 3),
      archetype,
    },
    relatedScreens,
    relatedGuides,
    profitabilityNote,
    cashFlowNote,
    balanceSheetNote,
    accountHeadline,
    accountSummary,
    accountRows,
    dueDiligence: dueDiligence.slice(0, 5),
    faqs: faqs.slice(0, 6),
  };
}
