import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { INVESTING_CATEGORIES, splitInvestingId } from '../lib/investing-categories';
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
  const [briefs, sectors, wraps, investing] = await Promise.all([
    getCollection('briefs', ({ data }) => !data.draft),
    getCollection('sectors', ({ data }) => !data.draft),
    getCollection('marketWrap', ({ data }) => !data.draft),
    getCollection('investing', ({ data }) => !data.draft),
  ]);

  const catNames = Object.fromEntries(INVESTING_CATEGORIES.map((c) => [c.slug, c.name]));

  const items: SearchItem[] = [
    ...briefs
      .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
      .map((b) => ({
        t: 'stock' as const,
        k: b.data.ticker.toUpperCase(),
        c: `${b.data.company} · ${b.data.sector}`,
        h: b.data.title,
        d: truncateAtWord(b.data.description, 110),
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
          d: truncateAtWord(s.data.description, 110),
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
        d: truncateAtWord(w.data.description, 110),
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
          d: truncateAtWord(p.data.description, 100),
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
