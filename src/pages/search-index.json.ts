import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { INVESTING_CATEGORIES, splitInvestingId } from '../lib/investing-categories';
import { getAllTsxStocks } from '../lib/tsx-stocks';
import { getAllComparisons } from '../lib/comparisons';
import { getAllEtfComparisons } from '../lib/etf-comparisons';
import { getAllScreens } from '../lib/screens';
import { getAllUsSecurities } from '../lib/us-stocks';
import { TOOL_CATALOG } from '../lib/ca-tax-2026';
import { truncateAtWord } from '../lib/seo';

export interface SearchItem {
  t: 'stock' | 'peer-table' | 'sector' | 'market-wrap' | 'guide' | 'data';
  k?: string; // ticker
  c?: string; // company or sector/category label
  h: string; // title / headline
  d: string; // short description
  u: string; // root-relative url
  dt?: string; // YYYY-MM-DD
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

export const GET: APIRoute = async () => {
  const [briefs, sectors, wraps, investing, earningsEntries, tsxStocks, comparisons, screens] = await Promise.all([
    getCollection('briefs', ({ data }) => !data.draft),
    getCollection('sectors', ({ data }) => !data.draft),
    getCollection('marketWrap', ({ data }) => !data.draft),
    getCollection('investing', ({ data }) => !data.draft),
    getCollection('earnings', ({ data }) => !data.draft),
    getAllTsxStocks(),
    getAllComparisons(),
    getAllScreens(),
  ]);
  const etfComparisons = getAllEtfComparisons();
  const usSecurities = getAllUsSecurities();

  const catNames = Object.fromEntries(INVESTING_CATEGORIES.map((c) => [c.slug, c.name]));

  const items: SearchItem[] = [
    // Interactive Canadian investing calculators (/tools/)
    {
      t: 'data',
      c: 'Interactive Calculators',
      h: 'Canadian Investing Calculators & TSX Tools Hub',
      d: 'Dividend Tax Credit, TFSA vs RRSP vs FHSA, Big Six Bank DRIP, and Reverse DCF.',
      u: '/tools/',
    },
    ...TOOL_CATALOG.map((tool) => ({
      t: 'data' as const,
      c: `Calculator · ${tool.badge}`,
      h: tool.title,
      d: truncateAtWord(tool.summary, 105),
      u: tool.href,
    })),
    // TSX Earnings calendar & rapid trackers (/earnings/)
    {
      t: 'market-wrap',
      c: 'TSX Earnings Calendar',
      h: 'TSX Earnings Calendar & Scoreboard — This Week',
      d: 'Big Six Q4 2026 actuals vs. estimates, dividend actions, and Bank of Canada catalysts.',
      u: '/earnings/tsx-this-week/',
      dt: '2026-12-07',
    },
    ...earningsEntries
      .sort((a, b) => b.data.reportDate.valueOf() - a.data.reportDate.valueOf())
      .map((e) => ({
        t: 'stock' as const,
        k: e.data.ticker.toUpperCase(),
        c: `${e.data.company} · ${e.data.quarter} Earnings (${e.data.verdict})`,
        h: e.data.discoverHeadline ?? e.data.title,
        d: truncateAtWord(e.data.description, 100),
        u: `/earnings/${e.id}/`,
        dt: iso(e.data.updatedDate ?? e.data.reportDate),
      })),
    // Canadian ETF head-to-head comparisons (/compare/)
    ...etfComparisons.map((e) => ({
      t: 'peer-table' as const,
      k: `${e.a.ticker} vs ${e.b.ticker}`,
      c: `${e.category} · ETF Matchup`,
      h: `${e.a.ticker} vs ${e.b.ticker}: ${e.headlineAngle}`,
      d: `MER ${e.a.mer} vs ${e.b.mer} · ${e.a.distributionFreq} vs ${e.b.distributionFreq} · TFSA/RRSP/FHSA tax fit.`,
      u: `/compare/${e.slug}/`,
      dt: iso(e.asOfDate),
    })),
    // Top 50 US Stocks & ETFs for Canadian Investors (/stocks/us/)
    ...usSecurities.map((s) => ({
      t: 'stock' as const,
      k: s.ticker,
      c: `${s.company} · US ${s.kind} in Canada${s.cdrTicker ? ` (CDR: ${s.cdrTicker})` : ''}`,
      h: `${s.company} (${s.ticker}) in Canada — TFSA, RRSP & ${s.cdrTicker ? 'CDR' : 'Tax'} Guide`,
      d: truncateAtWord(s.canadianAngle, 100),
      u: `/stocks/us/${s.slug}/`,
      dt: iso(s.asOfDate),
    })),
    // Canonical TSX ticker hubs (prioritized first for ticker searches)
    ...tsxStocks.map((s) => ({
      t: 'stock' as const,
      k: s.ticker,
      c: `${s.company} · ${s.sectorName} Hub`,
      h: `${s.company} (TSX: ${s.ticker}) — Valuation, Dividend & Peers`,
      d: [
        s.price ? `Price ${s.price}` : null,
        s.pe ? `P/E ${s.pe}x` : null,
        s.yieldPct ? `Yield ${s.yieldPct}` : null,
        s.r1y ? `1Y ${s.r1y}` : null,
      ]
        .filter(Boolean)
        .join(' · ') || `${s.displayCompany ?? s.company} TSX stock profile`,
      u: `/stocks/tsx/${s.slug}/`,
      dt: iso(s.asOfDate),
    })),
    // Stock vs. Stock comparisons
    ...comparisons.map((p) => ({
      t: 'peer-table' as const,
      k: `${p.a.ticker} vs ${p.b.ticker}`,
      c: `${p.category} Comparison`,
      h: `${p.a.company} (${p.a.ticker}) vs ${p.b.company} (${p.b.ticker})`,
      d: `Compare P/E, dividend yield, returns & analyst targets for ${p.a.ticker} vs ${p.b.ticker}.`,
      u: `/compare/${p.slug}/`,
      dt: iso(p.a.asOfDate),
    })),
    // Dynamic TSX stock screens
    ...screens.map((sc) => ({
      t: 'data' as const,
      c: sc.eyebrow,
      h: sc.title,
      d: truncateAtWord(sc.description, 100),
      u: `/screens/${sc.slug}/`,
      dt: iso(sc.asOfDate),
    })),
    ...briefs
      .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
      .map((b) => ({
        t: 'stock' as const,
        k: b.data.ticker.toUpperCase(),
        c: `${b.data.company} · Dated Brief`,
        h: b.data.title,
        d: truncateAtWord(b.data.description, 105),
        u: `/summaries/${b.id}/`,
        dt: iso(b.data.pubDate),
      })),
    ...sectors
      .sort((a, b) => a.data.sector.localeCompare(b.data.sector))
      .flatMap((s) => [
        {
          t: 'peer-table' as const,
          c: s.data.sector,
          h: `${s.data.sector} Peer Comparison Tables (TSX)`,
          d: `Embeddable overview, performance, valuation, dividend & analyst target tables.`,
          u: `/peer-tables/${s.id}/`,
          dt: iso(s.data.screenerCloseDate ?? s.data.screenerDate),
        },
        {
          t: 'sector' as const,
          c: s.data.sector,
          h: s.data.title,
          d: truncateAtWord(s.data.description, 105),
          u: `/sectors/${s.id}/`,
          dt: iso(s.data.updatedDate),
        },
      ]),
    ...wraps
      .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
      .map((w) => ({
        t: 'market-wrap' as const,
        c: `TSX ${w.data.tsxClose} (${w.data.tsxChange})`,
        h: w.data.title,
        d: truncateAtWord(w.data.description, 105),
        u: `/market-wrap/${w.id}/`,
        dt: iso(w.data.pubDate),
      })),
    {
      t: 'data',
      c: 'CSV Dataset',
      h: 'Q3 2026 TSX Earnings Season Dataset (Free CSV)',
      d: 'Headline results, beat/miss verdicts, stock reactions and CSV download.',
      u: '/data/q3-2026-earnings/',
      dt: '2026-11-26',
    },
    {
      t: 'data',
      c: 'Data Hub',
      h: 'TSX Data, Peer Tables & Free CSV Downloads',
      d: 'All free StockSummarizer datasets, weekly peer tables, and feeds.',
      u: '/data/',
    },
    {
      t: 'data',
      c: 'Free PDF Checklist',
      h: 'The Canadian Bank & Dividend Earnings Checklist (PDF)',
      d: 'Free 2-page DIY checklist for Big Six banks and TSX dividend releases.',
      u: '/ebooks/',
    },
    ...investing
      .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
      .map((p) => {
        const { category, slug } = splitInvestingId(p.id);
        return {
          t: 'guide' as const,
          c: catNames[category] ?? category,
          h: p.data.title,
          d: truncateAtWord(p.data.description, 95),
          u: `/investing/${category}/${slug}/`,
          dt: iso(p.data.updatedDate ?? p.data.pubDate),
        };
      }),
  ];

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
