import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, formatMetaDescription, wrapPublishedAt } from '../lib/seo';

export async function GET(context: APIContext) {
  const [briefs, wraps, sectors, investing] = await Promise.all([
    getCollection('briefs', ({ data }) => !data.draft),
    getCollection('marketWrap', ({ data }) => !data.draft),
    getCollection('sectors', ({ data }) => !data.draft),
    getCollection('investing', ({ data }) => !data.draft),
  ]);

  const items = [
    ...briefs.map((b) => ({
      title: b.data.title,
      description: formatMetaDescription(b.data.seoDescription ?? b.data.description, 240),
      pubDate: b.data.pubDate,
      link: `/summaries/${b.id}/`,
      categories: ['Stock Summaries', b.data.sector, b.data.ticker],
    })),
    ...wraps.map((w) => ({
      title: w.data.title,
      description: formatMetaDescription(w.data.seoDescription ?? w.data.description, 240),
      pubDate: wrapPublishedAt(w.data.pubDate, w.data.publishedAt),
      link: `/market-wrap/${w.id}/`,
      categories: ['Market Wrap', 'TSX'],
    })),
    ...sectors.map((s) => ({
      title: s.data.title,
      description: formatMetaDescription(s.data.seoDescription ?? s.data.description, 240),
      pubDate: s.data.updatedDate,
      link: `/sectors/${s.id}/`,
      categories: ['Sector Snapshots', s.data.sector],
    })),
    ...investing.map((p) => ({
      title: p.data.title,
      description: formatMetaDescription(p.data.seoDescription ?? p.data.description, 240),
      pubDate: p.data.updatedDate ?? p.data.pubDate,
      link: `/investing/${p.id}/`,
      categories: ['Investing Literacy', p.data.category],
    })),
  ]
    .sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf())
    .slice(0, 60);

  return rss({
    title: 'StockSummarizer — TSX Stock Summaries, Sector Tables & Market Wraps',
    description:
      'Plain-English TSX stock summaries, weekly sector deep dives and peer tables, daily S&P/TSX close wraps, and Canadian DIY investing guides.',
    site: context.site ?? SITE,
    items,
    customData: '<language>en-CA</language>',
  });
}
