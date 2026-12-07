import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { INVESTING_CATEGORIES } from '../lib/investing-categories';
import { getAllTsxStocks } from '../lib/tsx-stocks';
import { getAllComparisons } from '../lib/comparisons';
import { getAllScreens } from '../lib/screens';
import { TOOL_CATALOG } from '../lib/ca-tax-2026';
import { SITE, YOUTUBE_URL } from '../lib/seo';

export const GET: APIRoute = async () => {
  const [briefs, sectors, wraps, earningsEntries, tsxStocks, comparisons, screens] = await Promise.all([
    getCollection('briefs', ({ data }) => !data.draft),
    getCollection('sectors', ({ data }) => !data.draft),
    getCollection('marketWrap', ({ data }) => !data.draft),
    getCollection('earnings', ({ data }) => !data.draft),
    getAllTsxStocks(),
    getAllComparisons(),
    getAllScreens(),
  ]);

  const sortedBriefs = [...briefs].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  const sortedSectors = [...sectors].sort((a, b) => a.data.sector.localeCompare(b.data.sector));
  const sortedWraps = [...wraps].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  const sortedEarnings = [...earningsEntries].sort((a, b) => b.data.reportDate.valueOf() - a.data.reportDate.valueOf());

  const iso = (d: Date) => d.toISOString().slice(0, 10);

  const lines: string[] = [
    '# StockSummarizer',
    '',
    '> Plain-English TSX stock summaries, canonical Canadian ticker hubs, head-to-head stock comparisons, dynamic weekly TSX stock screens, interactive Canadian investing calculators, TSX earnings scorecards, weekly sector deep dives and embeddable peer comparison tables, daily S&P/TSX Composite market wraps, and evergreen investing literacy guides for Canadian DIY investors. Free to read; educational only, not financial advice.',
    '',
    '## Core Pillars',
    `- [Homepage](${SITE}/): Overview of latest TSX close, recent stock briefs, sector deep dives, calculators, and guides`,
    `- [Canadian Investing Calculators & Tools](${SITE}/tools/): 4 interactive Canadian DIY tools (2026 Eligible Dividend Tax Credit, TFSA vs. RRSP vs. FHSA with 15% US withholding tax, live Big Six Bank DRIP, and Reverse DCF)`,
    `- [TSX Earnings Calendar & Scoreboard](${SITE}/earnings/tsx-this-week/): Weekly TSX earnings actuals vs. consensus, Big Six dividend actions, and macro catalysts`,
    `- [Canonical TSX Stock Hubs](${SITE}/stocks/tsx/): ${tsxStocks.length} evergreen TSX ticker pages with valuation multiples, dividend yields, peer tables, and coverage timelines`,
    `- [TSX Stock vs. Stock Comparisons](${SITE}/compare/): ${comparisons.length} side-by-side Canadian stock matchups (RY vs TD, ENB vs TRP, BCE vs T, CNQ vs SU, and more)`,
    `- [Dynamic TSX Stock Screens](${SITE}/screens/): ${screens.length} weekly refreshed Canadian stock lists (highest dividends, covered payouts, cheapest P/E, 10Y compounders, analyst upside)`,
    `- [Stock Summaries](${SITE}/summaries/): ${sortedBriefs.length} single-name TSX stock briefs with bull/bear cases, peer tables, and catalysts`,
    `- [Sector Snapshots](${SITE}/sectors/): ${sortedSectors.length} living Canadian sector deep dives refreshed weekly from TSX screener data`,
    `- [TSX Peer Comparison Tables](${SITE}/peer-tables/): Free embeddable valuation, return, dividend, and analyst-target tables across ${sortedSectors.length} TSX sectors`,
    `- [Daily TSX Market Wrap](${SITE}/market-wrap/): ${sortedWraps.length} daily S&P/TSX Composite close recaps`,
    `- [Investing Literacy](${SITE}/investing/): Evergreen Canadian DIY guides across ${INVESTING_CATEGORIES.length} topic hubs`,
    '',
    '## Interactive Canadian Investing Calculators',
    ...TOOL_CATALOG.map((t) => `- [${t.title}](${SITE}${t.href}): ${t.summary}`),
    '',
    '## TSX Earnings Trackers (Preview -> Actuals)',
    `- [TSX Earnings This Week Hub](${SITE}/earnings/tsx-this-week/): Weekly calendar, Big Six Q4 scoreboard & macro catalysts`,
    ...sortedEarnings.map(
      (e) => `- [${e.data.company} (${e.data.ticker}) ${e.data.quarter} — ${e.data.verdict}](${SITE}/earnings/${e.id}/): ${e.data.actualEps ?? 'Preview'}, ${e.data.dividendAction ?? 'n/a'}`,
    ),
    '',
    '## Dynamic TSX Screens',
    ...screens.map((sc) => `- [${sc.title}](${SITE}/screens/${sc.slug}/): ${sc.stocks.length} matching TSX stocks`),
    '',
    '## Popular TSX Stock Comparisons',
    ...comparisons.slice(0, 20).map(
      (p) => `- [${p.a.ticker} vs ${p.b.ticker} (${p.a.company} vs ${p.b.company})](${SITE}/compare/${p.slug}/)`,
    ),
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
