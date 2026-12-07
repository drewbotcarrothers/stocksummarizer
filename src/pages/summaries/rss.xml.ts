import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, formatMetaDescription } from '../../lib/seo';

export async function GET(context: APIContext) {
  const briefs = (await getCollection('briefs', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  return rss({
    title: 'StockSummarizer — TSX Stock Summaries',
    description:
      'Free single-stock TSX briefs: what happened, why it matters, peer valuation tables, bull/bear cases, and what to watch next.',
    site: context.site ?? SITE,
    items: briefs.map((b) => ({
      title: b.data.title,
      description: formatMetaDescription(b.data.seoDescription ?? b.data.description, 240),
      pubDate: b.data.pubDate,
      link: `/summaries/${b.id}/`,
      categories: ['Stock Summaries', b.data.sector, b.data.ticker],
    })),
    customData: '<language>en-CA</language>',
  });
}
