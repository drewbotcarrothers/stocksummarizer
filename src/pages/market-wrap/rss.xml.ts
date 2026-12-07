import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, formatMetaDescription, wrapPublishedAt } from '../../lib/seo';

export async function GET(context: APIContext) {
  const wraps = (await getCollection('marketWrap', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  return rss({
    title: 'StockSummarizer — Daily TSX Market Wrap',
    description:
      'Where the S&P/TSX Composite finished each trading day and why — index close, sector movers, big stocks, and what to watch next.',
    site: context.site ?? SITE,
    items: wraps.map((w) => ({
      title: w.data.title,
      description: formatMetaDescription(w.data.seoDescription ?? w.data.description, 240),
      pubDate: wrapPublishedAt(w.data.pubDate, w.data.publishedAt),
      link: `/market-wrap/${w.id}/`,
      categories: ['Market Wrap', 'TSX'],
    })),
    customData: '<language>en-CA</language>',
  });
}
