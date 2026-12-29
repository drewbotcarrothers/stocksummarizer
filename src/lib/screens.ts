/**
 * Dynamic TSX Stock Screens (/screens/[slug]/), auto-generated from the weekly
 * TSX screener snapshot inside src/lib/tsx-stocks.ts.
 */
import { getAllTsxStocks, median, type TsxStock } from './tsx-stocks';

export interface TsxScreen {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  eyebrow: string;
  criteria: string;
  caution: string;
  primaryMetricLabel: string;
  primaryMetricKey: keyof TsxStock;
  stocks: TsxStock[];
  asOfDate: Date;
  medianYield?: number;
  medianPe?: number;
}

interface ScreenDef {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  eyebrow: string;
  criteria: string;
  caution: string;
  primaryMetricLabel: string;
  primaryMetricKey: keyof TsxStock;
  filter: (s: TsxStock) => boolean;
  sort: (a: TsxStock, b: TsxStock) => number;
  limit?: number;
}

const SCREEN_DEFS: ScreenDef[] = [
  {
    slug: 'highest-dividend-tsx-stocks',
    title: 'Highest Dividend Yield TSX Stocks',
    seoTitle: 'Highest Dividend Yield TSX Stocks (Weekly Screen)',
    description:
      'Liquid TSX stocks ranked by indicated dividend yield (3.5%+), with payout ratios, forward P/E, and 1-year returns from our weekly Canadian screener.',
    eyebrow: 'Dividend Income Screen',
    criteria: 'Liquid TSX sector leaders with an indicated yield of 3.5% or higher, sorted highest yield first.',
    caution:
      'High yields can reflect falling share prices or stretched cash flows. Always inspect payout ratios (or AFFO/DCF for REITs and pipelines) before chasing top-decile yields.',
    primaryMetricLabel: 'Indicated yield',
    primaryMetricKey: 'yieldPct',
    filter: (s) => s.hasFullScreener && s.indexable && (s.yieldNum ?? 0) >= 3.5 && (s.yieldNum ?? 0) <= 20,
    sort: (a, b) => (b.yieldNum ?? 0) - (a.yieldNum ?? 0),
    limit: 30,
  },
  {
    slug: 'tsx-dividend-covered-income',
    title: 'High-Yield TSX Stocks With Covered Payouts',
    seoTitle: 'Covered TSX Dividend Stocks: 3%+ Yield & Payout ≤75%',
    description:
      'Canadian TSX stocks yielding 3.0%+ with trailing payout ratios between 1% and 75% — screening for dividend income without extreme earnings stretch.',
    eyebrow: 'Dividend Safety Screen',
    criteria: 'Liquid TSX stocks (≥ C$500M) with indicated dividend yield ≥ 3.0% and positive trailing payout ratio ≤ 75%, sorted by yield descending.',
    caution:
      'Trailing payout ratios use GAAP net income, which can look low at cyclical earnings peaks (energy, mining) and artificially high for REITs or pipelines.',
    primaryMetricLabel: 'Indicated yield',
    primaryMetricKey: 'yieldPct',
    filter: (s) =>
      s.hasFullScreener &&
      s.indexable &&
      (s.yieldNum ?? 0) >= 3.0 &&
      (s.yieldNum ?? 0) <= 20 &&
      (s.payoutNum ?? 0) > 0 &&
      (s.payoutNum ?? 999) <= 75,
    sort: (a, b) => (b.yieldNum ?? 0) - (a.yieldNum ?? 0),
    limit: 25,
  },
  {
    slug: 'cheapest-tsx-stocks-by-pe',
    title: 'Cheapest TSX Stocks by Trailing P/E',
    seoTitle: 'Cheapest TSX Stocks by P/E Ratio (Weekly Screen)',
    description:
      'Lowest trailing P/E liquid Canadian TSX stocks, paired with forward P/E, price-to-book, dividend yield, and 1-year price return.',
    eyebrow: 'Value Screen',
    criteria: 'Liquid TSX stocks (≥ C$500M) with trailing P/E ≥ 3.0x (filtering one-time accounting gains), ranked from lowest multiple upward.',
    caution:
      'Cyclical producers (oil, gas, base metals, gold) often print their lowest trailing P/E near commodity cycle peaks. Compare trailing P/E against forward P/E and sector medians.',
    primaryMetricLabel: 'Trailing P/E',
    primaryMetricKey: 'pe',
    filter: (s) => s.hasFullScreener && s.indexable && (s.peNum ?? 0) >= 3,
    sort: (a, b) => (a.peNum ?? 999) - (b.peNum ?? 999),
    limit: 25,
  },
  {
    slug: 'cheapest-tsx-stocks-by-forward-pe',
    title: 'Cheapest TSX Stocks by Forward P/E',
    seoTitle: 'Cheapest TSX Stocks by Forward P/E (Weekly Screen)',
    description:
      'Liquid Canadian TSX stocks trading at the lowest forward P/E multiples, alongside trailing P/E, dividend yield, and Street consensus upside.',
    eyebrow: 'Forward Value Screen',
    criteria: 'Liquid TSX stocks (≥ C$500M) with forward P/E ≥ 3.0x, ranked from cheapest forward earnings multiple upward.',
    caution:
      'Forward P/E relies on analyst EPS forecasts that can reset sharply during macro slowdowns or commodity swings. Pair it with balance-sheet leverage and consensus analyst count.',
    primaryMetricLabel: 'Forward P/E',
    primaryMetricKey: 'fwdPe',
    filter: (s) => s.hasFullScreener && s.indexable && (s.fwdPeNum ?? 0) >= 3,
    sort: (a, b) => (a.fwdPeNum ?? 999) - (b.fwdPeNum ?? 999),
    limit: 25,
  },
  {
    slug: 'canadian-bank-dividend-yields',
    title: 'Canadian Bank Dividend Yields & Multiples',
    seoTitle: 'Canadian Bank Dividend Yields & Valuation (Big Six)',
    description:
      'Big Six Canadian banks (RY, TD, BMO, BNS, CM, NA) plus EQB ranked by indicated dividend yield, with payout ratios, P/B, forward P/E, and targets.',
    eyebrow: 'Sector Income Screen',
    criteria: 'All 7 liquid Canadian banks (Big Six + challenger EQB), sorted by indicated dividend yield descending.',
    caution:
      'Canadian banks are total-return compounders as much as dividend vehicles — weigh dividend yield alongside CET1 capital ratios, PCL credit trends, and P/B vs. ROE.',
    primaryMetricLabel: 'Indicated yield',
    primaryMetricKey: 'yieldPct',
    filter: (s) => s.sectorSlug === 'banks',
    sort: (a, b) => (b.yieldNum ?? 0) - (a.yieldNum ?? 0),
  },
  {
    slug: 'canadian-reit-yields',
    title: 'Canadian REIT Distribution Yields & Valuation',
    seoTitle: 'Canadian REIT Yields & Multiples (TSX Screen)',
    description:
      'Liquid TSX REITs ranked by indicated distribution yield, with price-to-book, 1-year returns, and analyst targets from our weekly screener.',
    eyebrow: 'REIT Income Screen',
    criteria: 'All liquid TSX REITs in our Real Estate peer set, ranked by indicated distribution yield descending.',
    caution:
      'REITs should be evaluated on FFO/AFFO per unit and debt-refinancing schedules rather than GAAP P/E. Remember that REIT distributions are typically better placed inside a TFSA or RRSP.',
    primaryMetricLabel: 'Indicated yield',
    primaryMetricKey: 'yieldPct',
    filter: (s) => s.sectorSlug === 'real-estate-reits',
    sort: (a, b) => (b.yieldNum ?? 0) - (a.yieldNum ?? 0),
  },
  {
    slug: 'top-tsx-stocks-by-1y-return',
    title: 'Top Performing TSX Stocks Over 1 Year',
    seoTitle: 'Top Performing TSX Stocks (1-Year Return Screen)',
    description:
      'Biggest 1-year winners across liquid Canadian TSX stocks, paired with 1-month momentum, forward P/E, and remaining upside to consensus targets.',
    eyebrow: 'Momentum Screen',
    criteria: 'Liquid TSX stocks (≥ C$500M) ranked by trailing 1-year price return descending.',
    caution:
      'Strong trailing 1-year returns can mean re-rating is already priced in. Check 1-month pullback trends and implied upside to consensus targets before chasing winners.',
    primaryMetricLabel: '1Y return',
    primaryMetricKey: 'r1y',
    filter: (s) => s.hasFullScreener && s.indexable && s.r1yNum !== undefined,
    sort: (a, b) => (b.r1yNum ?? -999) - (a.r1yNum ?? -999),
    limit: 25,
  },
  {
    slug: 'top-tsx-compounders-10y',
    title: 'Top 10-Year TSX Stock Compounders',
    seoTitle: 'Top 10-Year TSX Stock Compounders (Long-Term Screen)',
    description:
      'Canadian TSX stocks with the strongest 10-year price appreciation across tech, industrials, financials, mining, and retail — plus current valuation multiples.',
    eyebrow: 'Long-Term Compounders',
    criteria: 'Liquid TSX stocks (≥ C$500M) with 10-year price-return history, ranked by 10Y return descending.',
    caution:
      'Price returns exclude reinvested dividends (which represent a large share of total return for banks, pipelines, and utilities). Past compounding does not guarantee future multiples.',
    primaryMetricLabel: '10Y return',
    primaryMetricKey: 'r10y',
    filter: (s) => s.hasFullScreener && s.indexable && s.r10yNum !== undefined,
    sort: (a, b) => (b.r10yNum ?? -999) - (a.r10yNum ?? -999),
    limit: 25,
  },
  {
    slug: 'tsx-stocks-with-most-analyst-upside',
    title: 'TSX Stocks With Widest Analyst Target Upside',
    seoTitle: 'TSX Stocks With Most Analyst Upside (Weekly Screen)',
    description:
      'Liquid Canadian stocks with at least 5 covering analysts ranked by implied upside to MarketBeat TSE 1-year consensus targets.',
    eyebrow: 'Consensus Target Screen',
    criteria: 'TSX stocks with ≥ 5 covering analysts and positive implied upside to CAD consensus target, sorted highest upside first.',
    caution:
      'A sharp share-price drop mechanically widens implied upside before analysts cut targets. Read target upside alongside recent 1-month performance and earnings catalysts.',
    primaryMetricLabel: 'Implied upside',
    primaryMetricKey: 'upsidePct',
    filter: (s) => s.hasFullScreener && (s.analystsNum ?? 0) >= 5 && (s.upsideNum ?? -999) > 0,
    sort: (a, b) => (b.upsideNum ?? -999) - (a.upsideNum ?? -999),
    limit: 25,
  },
  {
    slug: 'largest-tsx-stocks-by-market-cap',
    title: 'Largest TSX Stocks by Market Cap',
    seoTitle: 'Largest TSX Stocks by Market Cap (Top 25 Canada)',
    description:
      'The 25 largest Canadian companies across our 12 TSX sectors ranked by market capitalization, with valuation multiples, dividend yields, and 1-year returns.',
    eyebrow: 'Canadian Blue Chips',
    criteria: 'Top 25 TSX sector leaders ranked by CAD market capitalization descending.',
    caution:
      'Canada’s top index weights are heavily concentrated in financials, energy, and railways. Check sector concentration before adding more large-cap exposure to a TSX core portfolio.',
    primaryMetricLabel: 'Market cap',
    primaryMetricKey: 'marketCap',
    filter: (s) => s.hasFullScreener && (s.marketCapB ?? 0) > 0,
    sort: (a, b) => (b.marketCapB ?? 0) - (a.marketCapB ?? 0),
    limit: 25,
  },
];

export async function getAllScreens(): Promise<TsxScreen[]> {
  const all = await getAllTsxStocks();
  const latestAsOf =
    all
      .filter((s) => s.hasFullScreener)
      .map((s) => s.asOfDate)
      .sort((a, b) => b.valueOf() - a.valueOf())[0] ?? new Date();

  return SCREEN_DEFS.map((def) => {
    const matched = all.filter(def.filter).sort(def.sort);
    const stocks = def.limit ? matched.slice(0, def.limit) : matched;
    return {
      slug: def.slug,
      title: def.title,
      seoTitle: def.seoTitle,
      description: def.description,
      eyebrow: def.eyebrow,
      criteria: def.criteria,
      caution: def.caution,
      primaryMetricLabel: def.primaryMetricLabel,
      primaryMetricKey: def.primaryMetricKey,
      stocks,
      asOfDate: latestAsOf,
      medianYield: median(stocks.map((s) => s.yieldNum)),
      medianPe: median(stocks.map((s) => (s.peNum && s.peNum > 0 ? s.peNum : undefined))),
    };
  });
}
