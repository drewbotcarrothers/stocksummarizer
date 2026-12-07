/**
 * TSX Earnings Calendar & Scoreboard data helper for /earnings/tsx-this-week/ and /earnings/.
 *
 * Strictly combines ONLY verified in-repo data:
 *  1. Single-URL Preview -> Actuals pages in src/content/earnings/*.md
 *  2. Verified Q4 2026 results reported in StockSummarizer's published Dec 3–4 Market Wraps
 *     (RY, TD, DOO, DSG — cited with source wrap links, never invented)
 *  3. Verified upcoming macro catalysts from the latest TSX Market Wrap
 */
import { getCollection } from 'astro:content';
import { tickerToSlug } from './tsx-stocks';

export interface EarningsCalendarRow {
  ticker: string;
  tickerSlug: string;
  company: string;
  sector: string;
  quarter: string;
  reportDate: string; // YYYY-MM-DD
  timing: 'BMO' | 'AMC' | 'Intraday' | 'TBD';
  stage: 'preview' | 'actuals';
  verdict: 'Preview' | 'Beat' | 'Miss' | 'Mixed' | 'In-line';
  consensusEps: string;
  actualEps: string;
  dividendAction: string;
  stockReaction: string;
  trackerUrl?: string;
  briefUrl?: string;
  sourceLabel: string;
}

export interface MacroCatalyst {
  date: string;
  label: string;
  title: string;
  detail: string;
  sectorsAffected: string[];
  sourceUrl: string;
}

/** Verified Q4 / recent December 2026 TSX reporters cited directly in our Dec 3–4 Market Wraps. */
const WRAP_VERIFIED_REPORTERS: EarningsCalendarRow[] = [
  {
    ticker: 'RY',
    tickerSlug: 'ry',
    company: 'Royal Bank of Canada',
    sector: 'Banks',
    quarter: 'Q4 FY2026',
    reportDate: '2026-12-03',
    timing: 'BMO',
    stage: 'actuals',
    verdict: 'Miss',
    consensusEps: 'C$4.14 (1¢ miss)',
    actualEps: 'C$4.13 (~C$100M severance)',
    dividendAction: 'Raised +7%',
    stockReaction: '−0.23% to C$267.53 (Dec 3)',
    briefUrl: '/market-wrap/2026-12-03-tsx/',
    sourceLabel: 'Dec 3 Market Wrap',
  },
  {
    ticker: 'TD',
    tickerSlug: 'td',
    company: 'Toronto-Dominion Bank',
    sector: 'Banks',
    quarter: 'Q4 FY2026',
    reportDate: '2026-12-03',
    timing: 'BMO',
    stage: 'actuals',
    verdict: 'Miss',
    consensusEps: 'C$2.46',
    actualEps: 'C$2.44 (wealth softness)',
    dividendAction: 'Raised ~3.6%',
    stockReaction: '−3.88% to C$160.49 (Dec 3)',
    briefUrl: '/market-wrap/2026-12-03-tsx/',
    sourceLabel: 'Dec 3 Market Wrap',
  },
  {
    ticker: 'DOO',
    tickerSlug: 'doo',
    company: 'BRP Inc.',
    sector: 'Retail & Consumer',
    quarter: 'Q3 FY2027',
    reportDate: '2026-12-03',
    timing: 'BMO',
    stage: 'actuals',
    verdict: 'Beat',
    consensusEps: 'Beat estimates',
    actualEps: 'Rev C$2.47B (+9.8%); $45M tariff hit',
    dividendAction: 'n/a',
    stockReaction: '−8.14% to C$81.20 (Dec 3)',
    briefUrl: '/market-wrap/2026-12-03-tsx/',
    sourceLabel: 'Dec 3 Market Wrap',
  },
  {
    ticker: 'DSG',
    tickerSlug: 'dsg',
    company: 'Descartes Systems Group',
    sector: 'Software & Tech',
    quarter: 'Q3 FY2027',
    reportDate: '2026-12-02',
    timing: 'AMC',
    stage: 'actuals',
    verdict: 'Miss',
    consensusEps: 'Rev slightly below est.',
    actualEps: 'Revenue slight miss',
    dividendAction: 'No dividend',
    stockReaction: '−6.99% to C$125.95 (Dec 3)',
    briefUrl: '/market-wrap/2026-12-03-tsx/',
    sourceLabel: 'Dec 3 Market Wrap',
  },
];

/** Verified upcoming TSX macro & market catalysts from the Dec 4, 2026 Market Wrap. */
export const UPCOMING_CATALYSTS: MacroCatalyst[] = [
  {
    date: '2026-12-09',
    label: 'Wed, Dec 9 · 9:45 AM ET',
    title: 'Bank of Canada Interest Rate Decision',
    detail:
      'Markets price roughly a 95% probability of a 25 bps hike to 2.75% following Canada’s +23,900 November jobs rebound (unemployment down to 6.4%). Critical rate catalyst for Big Six bank NIMs, REIT cap rates, utilities, and telecoms.',
    sectorsAffected: ['Banks', 'REITs', 'Utilities', 'Telecoms'],
    sourceUrl: '/market-wrap/2026-12-04-tsx/',
  },
  {
    date: '2026-12-09',
    label: 'Wed, Dec 9 · 2:00 PM ET',
    title: 'US Federal Reserve Rate Decision & 2027 Dot Plot',
    detail:
      'Quarter-point hike expected alongside updated 2027 guidance after the soft US payrolls print (−6,000 jobs). Drives USD/CAD (70.40¢), Canadian 10-year yields (3.78%), and TSX gold/tech leadership.',
    sectorsAffected: ['Gold & Mining', 'Software & Tech', 'Banks'],
    sourceUrl: '/market-wrap/2026-12-04-tsx/',
  },
  {
    date: '2026-12-10',
    label: 'Week of Dec 7–11',
    title: 'AI Hardware Filing Watch (Celestica / US Tech) & Crude Inventories',
    detail:
      'Following Celestica’s −11.15% pullback on US AI headlines and two straight sessions of softer oil on rising US inventories, TSX tech hardware and energy producers remain on headline watch.',
    sectorsAffected: ['Software & Tech', 'Oil & Gas'],
    sourceUrl: '/market-wrap/2026-12-04-tsx/',
  },
];

export const CALENDAR_WEEK_LABEL = 'Week of December 7, 2026';
export const CALENDAR_UPDATED = new Date('2026-12-07T12:00:00Z');

export async function getEarningsCalendarRows(): Promise<EarningsCalendarRow[]> {
  const entries = await getCollection('earnings', ({ data }) => !data.draft);

  const fromCollection: EarningsCalendarRow[] = entries.map((e) => ({
    ticker: e.data.ticker.toUpperCase(),
    tickerSlug: tickerToSlug(e.data.ticker),
    company: e.data.company,
    sector: e.data.sector,
    quarter: e.data.quarter,
    reportDate: e.data.reportDate.toISOString().slice(0, 10),
    timing: e.data.reportTiming,
    stage: e.data.stage,
    verdict: e.data.verdict,
    consensusEps: e.data.consensusEps ?? 'n/a',
    actualEps: e.data.actualEps ?? (e.data.stage === 'preview' ? 'Pending release' : 'n/a'),
    dividendAction: e.data.dividendAction ?? 'n/a',
    stockReaction: e.data.stockReaction ?? (e.data.stage === 'preview' ? 'Pre-release' : 'n/a'),
    trackerUrl: `/earnings/${e.id}/`,
    briefUrl: e.data.relatedBriefId ? `/summaries/${e.data.relatedBriefId}/` : undefined,
    sourceLabel: e.data.stage === 'preview' ? 'Earnings Preview' : 'Full Earnings Tracker',
  }));

  const seenTickers = new Set(fromCollection.map((r) => `${r.ticker}-${r.reportDate}`));
  const merged = [
    ...fromCollection,
    ...WRAP_VERIFIED_REPORTERS.filter((r) => !seenTickers.has(`${r.ticker}-${r.reportDate}`)),
  ];

  // Previews first (soonest date first), then Actuals (newest report date first)
  return merged.sort((a, b) => {
    if (a.stage !== b.stage) return a.stage === 'preview' ? -1 : 1;
    if (a.stage === 'preview') return a.reportDate.localeCompare(b.reportDate);
    return b.reportDate.localeCompare(a.reportDate) || a.ticker.localeCompare(b.ticker);
  });
}
