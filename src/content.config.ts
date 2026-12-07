import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const briefs = defineCollection({
  loader: glob({ base: './src/content/briefs', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Optional compact SERP title (≤60 chars) while editorial H1 stays descriptive. */
    seoTitle: z.string().optional(),
    /** Optional compact SERP meta description (≤155 chars). */
    seoDescription: z.string().optional(),
    ticker: z.string(),
    company: z.string(),
    market: z.string(),
    sector: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    price: z.string().optional(),
    change: z.string().optional(),
    marketCap: z.string().optional(),
    // Featured image = the post's YouTube thumbnail, web-optimised into public/images/summaries/
    // (tools/blog_featured_image.py). Root-relative .jpg path; a .webp and -640 variants sit beside it.
    image: z.string().startsWith('/images/').optional(),
    imageAlt: z.string().optional(),
    // Company logo (the one the video used), normalised into public/images/logos/<ticker>.png
    // (trimmed, fits 96x96, transparent, dark-on-light). Shown on the homepage "All stock summaries" cards.
    logo: z.string().startsWith('/images/logos/').optional(),
    draft: z.boolean().default(false),
  }),
});

/** Living sector deep-dives at /sectors/<slug>/ (Andrew format lock 2026-10-27). */
const sectors = defineCollection({
  loader: glob({ base: './src/content/sectors', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    sector: z.string(),
    thesis: z.string(),
    pubDate: z.coerce.date().optional(),
    updatedDate: z.coerce.date(),
    screenerDate: z.coerce.date(),
    /** Market close date inside the screener snapshot (e.g. 2026-11-30 for the Dec 1 export). */
    screenerCloseDate: z.coerce.date().optional(),
    /** Source screener CSV filename (e.g. tsx-2026-12-01.csv). */
    screenerFile: z.string().optional(),
    /** Row count in the source screener CSV snapshot. */
    screenerRows: z.number().int().positive().optional(),
    // Featured image under public/images/sectors/<slug>.jpg, with .webp and -640
    // siblings (same 1280×720 / 640×360 contract as summary thumbnails).
    image: z.string().startsWith('/images/').optional(),
    imageAlt: z.string().optional(),
    imageCredit: z.string().optional(),
    draft: z.boolean().default(false),
    author: z.string().default('Andrew'),
  }),
});

/** Daily Canadian/TSX session notes at /market-wrap/<id>/. */
const marketWrap = defineCollection({
  loader: glob({ base: './src/content/market-wrap', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    // Actual publish moment in ET with offset, e.g. 2026-12-03T16:25:00-05:00. Optional: when absent,
    // schema datePublished falls back to 5:00 PM America/Toronto on the session date.
    publishedAt: z.coerce.date().optional(),
    sessionLabel: z.string(),
    tsxClose: z.string(),
    tsxChange: z.string(),
    // Required on every published wrap (Andrew, 2026-10-28). Root-relative JPEG
    // under public/images/market-wrap/, with .webp and -640 siblings (same
    // 1280×720 / 640×360 contract as summary and sector thumbnails).
    image: z.string().startsWith('/images/'),
    imageAlt: z.string().min(1),
    imageCredit: z.string().min(1),
    draft: z.boolean().default(false),
    author: z.string().default('Andrew'),
  }),
});

/**
 * Investing Literacy evergreen posts at /investing/<category>/<slug>/
 * (Andrew evergreen plan 2026-10-28). Nested under src/content/investing/<category>/.
 */
const investing = defineCollection({
  loader: glob({ base: './src/content/investing', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    category: z.enum([
      'analyze',
      'valuation',
      'dividends',
      'indexes-etfs',
      'sectors',
      'process',
      'accounts',
      'brokers-tools',
      'glossary',
      'primers',
      'pathways',
      'frameworks',
    ]),
    role: z.enum(['Hub', 'Spoke']).default('Spoke'),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    image: z.string().startsWith('/images/').optional(),
    imageAlt: z.string().optional(),
    imageCredit: z.string().optional(),
    draft: z.boolean().default(false),
    author: z.string().default('Andrew'),
    /** Soft monetization hint for editorial (not rendered as UI chrome). */
    monetization: z.enum(['affiliate', 'ebook', 'ads', 'mixed']).optional(),
  }),
});

/**
 * TSX Earnings Previews & Rapid Earnings-Day Actuals at /earnings/<id>/.
 * Single-URL lifecycle: pre-publish with stage="preview" 3–5 days before release,
 * then flip to stage="actuals" on the exact same URL within 30–60 minutes of the
 * press release with actuals vs. estimates, dividend action, and NewsArticle schema.
 */
const earnings = defineCollection({
  loader: glob({ base: './src/content/earnings', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    /** Optional compact SERP title (<=60 chars). */
    seoTitle: z.string().optional(),
    /** Crisp curiosity-led Google Discover headline (<=65 chars). */
    discoverHeadline: z.string().max(65).optional(),
    description: z.string(),
    seoDescription: z.string().optional(),
    ticker: z.string(),
    company: z.string(),
    market: z.string().default('TSX'),
    sector: z.string(),
    quarter: z.string(),
    stage: z.enum(['preview', 'actuals']).default('preview'),
    reportDate: z.coerce.date(),
    reportTiming: z.enum(['BMO', 'AMC', 'Intraday', 'TBD']).default('BMO'),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    publishedAt: z.coerce.date().optional(),
    verdict: z.enum(['Preview', 'Beat', 'Miss', 'Mixed', 'In-line']).default('Preview'),
    consensusEps: z.string().optional(),
    actualEps: z.string().optional(),
    consensusRevenue: z.string().optional(),
    actualRevenue: z.string().optional(),
    dividendAction: z.string().optional(),
    stockReaction: z.string().optional(),
    relatedBriefId: z.string().optional(),
    // 1280x720 high-contrast thumbnail for Google Discover (max-image-preview:large)
    image: z.string().startsWith('/images/').optional(),
    imageAlt: z.string().optional(),
    draft: z.boolean().default(false),
    author: z.string().default('Andrew'),
  }),
});

export const collections = { briefs, sectors, marketWrap, investing, earnings };
