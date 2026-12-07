import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { INVESTING_CATEGORIES } from '../lib/investing-categories';
import { SITE, YOUTUBE_URL } from '../lib/seo';

export const GET: APIRoute = async () => {
  const [briefs, sectors, wraps] = await Promise.all([
    getCollection('briefs', ({ data }) => !data.draft),
    getCollection('sectors', ({ data }) => !data.draft),
    getCollection('marketWrap', ({ data }) => !data.draft),
  ]);

  const sortedBriefs = [...briefs].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  const sortedSectors = [...sectors].sort((a, b) => a.data.sector.localeCompare(b.data.sector));
  const sortedWraps = [...wraps].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  const iso = (d: Date) => d.toISOString().slice(0, 10);

  const lines: string[] = [
    '# StockSummarizer',
    '',
    '> Plain-English TSX stock summaries, weekly Canadian sector deep dives and embeddable peer comparison tables, daily S&P/TSX Composite market wraps, and evergreen investing literacy guides for Canadian DIY investors. Free to read; educational only, not financial advice.',
    '',
    '## Core Pillars',
    `- [Homepage](${SITE}/): Overview of latest TSX close, recent stock briefs, sector deep dives, and guides`,
    `- [Stock Summaries](${SITE}/summaries/): ${sortedBriefs.length} single-name TSX stock briefs with bull/bear cases, peer tables, and catalysts`,
    `- [Sector Snapshots](${SITE}/sectors/): ${sortedSectors.length} living Canadian sector deep dives refreshed weekly from TSX screener data`,
    `- [TSX Peer Comparison Tables](${SITE}/peer-tables/): Free embeddable valuation, return, dividend, and analyst-target tables across ${sortedSectors.length} TSX sectors`,
    `- [Daily TSX Market Wrap](${SITE}/market-wrap/): ${sortedWraps.length} daily S&P/TSX Composite close recaps`,
    `- [Investing Literacy](${SITE}/investing/): Evergreen Canadian DIY guides across ${INVESTING_CATEGORIES.length} topic hubs`,
    '',
    '## Free Datasets & Embeddable Peer Tables',
    `- [TSX Data & Free Datasets Hub](${SITE}/data/): Central directory of CSV datasets, weekly peer tables, PDF checklist, and RSS feeds`,
    `- [Q3 2026 TSX Earnings Season Dataset](${SITE}/data/q3-2026-earnings/): Structured summary table of TSX Q3 2026 earnings coverage with beat/miss verdicts and stock reactions`,
    `- [Q3 2026 TSX Earnings CSV Download](${SITE}/data/q3-2026-earnings.csv): Direct UTF-8 CSV download`,
    `- [The Canadian Bank & Dividend Earnings Checklist (Free PDF)](${SITE}/ebooks/#bank-checklist): 2-page printable Big Six & TSX dividend earnings framework`,
    ...sortedSectors.map(
      (s) =>
        `- [${s.data.sector} Peer Comparison Tables](${SITE}/peer-tables/${s.id}/): Overview, performance, valuation, dividend, and analyst-target tables (close ${iso(s.data.screenerCloseDate ?? s.data.screenerDate)})`,
    ),
    '',
    '## Sector Deep Dives',
    ...sortedSectors.map(
      (s) =>
        `- [${s.data.sector} — ${s.data.title}](${SITE}/sectors/${s.id}/): Updated ${iso(s.data.updatedDate)}`,
    ),
    '',
    '## Latest Stock Summaries (TSX)',
    ...sortedBriefs.slice(0, 25).map(
      (b) =>
        `- [${b.data.company} (${b.data.ticker}) — ${b.data.title}](${SITE}/summaries/${b.id}/): Published ${iso(b.data.pubDate)}`,
    ),
    '',
    '## Latest TSX Market Wraps',
    ...sortedWraps.slice(0, 10).map(
      (w) =>
        `- [${w.data.title}](${SITE}/market-wrap/${w.id}/): TSX ${w.data.tsxClose} (${w.data.tsxChange}), ${iso(w.data.pubDate)}`,
    ),
    '',
    '## Investing Literacy Hubs',
    ...INVESTING_CATEGORIES.map(
      (c) => `- [${c.name}](${SITE}/investing/${c.slug}/): ${c.blurb}`,
    ),
    '',
    '## Editorial Trust, Feeds & Channels',
    `- [About & Editorial Methodology](${SITE}/about/#editorial-methodology): Primary data sources, screener cadence, currency discipline, and correction policy`,
    `- [Author: Andrew](${SITE}/author/andrew/): Founder & lead writer profile`,
    `- [Disclosures](${SITE}/disclosures/): Educational framing, affiliate policy, and accuracy standards`,
    `- [Combined RSS Feed](${SITE}/rss.xml): All recent posts`,
    `- [Stock Summaries RSS Feed](${SITE}/summaries/rss.xml): Single-stock TSX briefs`,
    `- [Market Wrap RSS Feed](${SITE}/market-wrap/rss.xml): Daily S&P/TSX close recaps`,
    `- [YouTube Channel](${YOUTUBE_URL}): Paired video stock summaries and market shorts`,
    `- [XML Sitemap](${SITE}/sitemap-index.xml): Full crawlable URL index`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
