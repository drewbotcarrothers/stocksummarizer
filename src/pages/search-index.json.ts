import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { INVESTING_CATEGORIES, splitInvestingId } from '../lib/investing-categories';
import { getAllTsxStocks } from '../lib/tsx-stocks';
import { getAllComparisons } from '../lib/comparisons';
import { getAllScreens } from '../lib/screens';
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
  const [briefs, sectors, wraps, investing, tsxStocks, comparisons, screens] = await Promise.all([
    getCollection('briefs', ({ data }) => !data.draft),
    getCollection('sectors', ({ data }) => !data.draft),
    getCollection('marketWrap', ({ data }) => !data.draft),
    getCollection('investing', ({ data }) => !data.draft),
    getAllTsxStocks(),
    getAllComparisons(),
    getAllScreens(),
  ]);

  const catNames = Object.fromEntries(INVESTING_CATEGORIES.map((c) => [c.slug, c.name]));

  const items: SearchItem[] = [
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
        .join(' · ') || `${s.company} TSX stock hub`,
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
