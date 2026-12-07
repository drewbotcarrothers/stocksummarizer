/** Sitewide SEO helpers: dates, JSON-LD, related-reading matching (2026-11-01). */
import { execFileSync } from 'node:child_process';
import youtubeVideos from '../data/youtube-videos.json';

export const SITE = 'https://stocksummarizer.com';
export const YOUTUBE_URL = 'https://www.youtube.com/@stocksummarizer';
export const AUTHOR_NAME = 'Andrew';
export const AUTHOR_URL = `${SITE}/author/andrew/`;
export const AUTHOR_BIO =
  'Andrew is a personal finance expert, DIY investor and life optimizer based in Toronto, Canada. With over 19 years of corporate experience at a leading Canadian company, Andrew combines deep industry knowledge with a passion for technology to help others navigate personal finance and streamline their daily lives.';
export const LOGO_URL = `${SITE}/logo.png`;
export const DEFAULT_OG_IMAGE = '/og-default.png';
export const DEFAULT_OG_W = 1200;
export const DEFAULT_OG_H = 630;

export const fmtLong = (d: Date) =>
  d.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

const DANGLING_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'by', 'for', 'from', 'in', 'into', 'of', 'on', 'or', 'the', 'to', 'vs', 'with',
]);

/** Cleanly truncate text on a word boundary (never mid-word) within maxLen characters. */
export function truncateAtWord(input: string, maxLen: number): string {
  const clean = input.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const budget = Math.max(1, maxLen - 1); // reserve 1 char for ellipsis
  let slice = clean.slice(0, budget + 1);
  const lastSpace = slice.lastIndexOf(' ');
  if (lastSpace > Math.floor(budget * 0.5)) {
    slice = slice.slice(0, lastSpace);
  } else {
    slice = clean.slice(0, budget);
  }
  // Strip trailing punctuation and dangling connector words.
  slice = slice.replace(/[\s,;:\-–—(/]+$/g, '');
  const parts = slice.split(' ');
  while (parts.length > 2 && DANGLING_WORDS.has(parts[parts.length - 1].toLowerCase())) {
    parts.pop();
  }
  const out = parts.join(' ').replace(/[\s,;:\-–—(/]+$/g, '');
  return `${out}…`;
}

/**
 * Format a page <title> capped at <=60 chars with clean word-boundary handling.
 * Keeps ` · StockSummarizer` when it fits cleanly within 60 chars; otherwise keeps a clean
 * descriptive title <=60 chars without mid-word cuts.
 */
export function formatSeoTitle(rawTitle: string, maxLen = 60): string {
  const clean = rawTitle.replace(/\s+/g, ' ').trim();
  const suffix = ' · StockSummarizer';
  if (clean.includes('StockSummarizer')) {
    return truncateAtWord(clean, maxLen);
  }
  if (clean.length + suffix.length <= maxLen) {
    return `${clean}${suffix}`;
  }
  if (clean.length <= maxLen) {
    return clean;
  }
  // Prefer the lead clause before a semicolon when it forms a clean headline.
  const semi = clean.indexOf(';');
  if (semi >= 24 && semi <= maxLen) {
    const lead = clean.slice(0, semi).trim();
    return lead.length + suffix.length <= maxLen ? `${lead}${suffix}` : lead;
  }
  return truncateAtWord(clean, maxLen);
}

/**
 * Format a meta description capped at <=155 chars.
 * Prefers ending on a complete sentence between 85 and 155 chars before falling back to word truncation.
 */
export function formatMetaDescription(rawDesc: string, maxLen = 155): string {
  const clean = rawDesc.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const window = clean.slice(0, maxLen + 1);
  // Look for the last sentence boundary inside [85, maxLen].
  let bestSentence = -1;
  const sentenceRe = /[.!?](?=\s|$)/g;
  let m: RegExpExecArray | null;
  while ((m = sentenceRe.exec(window))) {
    const end = m.index + 1;
    if (end >= 85 && end <= maxLen) bestSentence = end;
  }
  if (bestSentence !== -1) {
    return clean.slice(0, bestSentence).trim();
  }
  return truncateAtWord(clean, maxLen);
}

let shallowRepo: boolean | undefined;
function isShallowRepo(): boolean {
  if (shallowRepo !== undefined) return shallowRepo;
  try {
    const out = execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    shallowRepo = out === 'true';
  } catch {
    shallowRepo = true;
  }
  return shallowRepo;
}

const gitCache = new Map<string, { first?: Date; last?: Date }>();
/**
 * First/last commit dates for a content file.
 * Returns empty on shallow clones or when git is unavailable so HEAD's commit timestamp
 * is never falsely stamped onto unrelated pages.
 */
export function gitDates(filePath?: string): { first?: Date; last?: Date } {
  if (!filePath || isShallowRepo()) return {};
  if (gitCache.has(filePath)) return gitCache.get(filePath)!;
  let out: { first?: Date; last?: Date } = {};
  try {
    const log = execFileSync('git', ['log', '--follow', '--format=%cI', '--', filePath], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .trim()
      .split('\n')
      .filter(Boolean);
    if (log.length) out = { last: new Date(log[0]), first: new Date(log[log.length - 1]) };
  } catch {
    /* no git */
  }
  gitCache.set(filePath, out);
  return out;
}

const slugDate = (id: string) => {
  const m = id.match(/(\d{4}-\d{2}-\d{2})/);
  return m ? new Date(`${m[1]}T12:00:00Z`) : undefined;
};

/** UTC offset (minutes, e.g. -300 for EST) of America/Toronto at a given instant. */
function torontoOffsetMinutes(at: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Toronto',
    hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(at);
  const g = (t: string) => Number(parts.find((x) => x.type === t)!.value);
  const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'));
  return Math.round((asUtc - at.getTime()) / 60000);
}

/** The instant of a given Toronto wall-clock time on a calendar date (YYYY-MM-DD). DST-safe. */
export function torontoInstant(ymd: string, hour = 17, minute = 0): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  const guess = Date.UTC(y, m - 1, d, hour, minute);
  let off = torontoOffsetMinutes(new Date(guess));
  let t = guess - off * 60000;
  off = torontoOffsetMinutes(new Date(t));
  t = guess - off * 60000;
  return new Date(t);
}

/**
 * datePublished for a Market Wrap: the actual ET publish time when the post sets `publishedAt`,
 * otherwise 5:00 PM America/Toronto on the session date (never midnight UTC).
 */
export function wrapPublishedAt(sessionDate: Date, publishedAt?: Date): Date {
  if (publishedAt) return publishedAt;
  return torontoInstant(sessionDate.toISOString().slice(0, 10), 17, 0);
}

/**
 * Resolve published + updated dates without build-time or shallow-clone drift:
 *  - published: explicit frontmatter pubDate -> full-history git first commit -> slug date -> explicit updated -> fallback.
 *  - updated: explicit frontmatter updatedDate when present; otherwise equals published so unrelated deploys never stamp fake dateModified values.
 */
export function resolveDates(opts: { id: string; filePath?: string; pub?: Date; updated?: Date }) {
  const needsGit = !opts.pub;
  const g = needsGit ? gitDates(opts.filePath) : {};
  const published = opts.pub ?? g.first ?? slugDate(opts.id) ?? opts.updated ?? new Date();
  let updated = opts.updated ?? published;
  if (updated < published) updated = published;
  return { published, updated };
}

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE}/#organization`,
    name: 'StockSummarizer',
    url: SITE,
    description:
      'Plain-English TSX stock summaries, weekly Canadian sector peer tables, daily S&P/TSX market wraps, and investing literacy guides for DIY investors.',
    logo: {
      '@type': 'ImageObject',
      url: LOGO_URL,
      width: 256,
      height: 256,
    },
    sameAs: [YOUTUBE_URL],
  };
}

export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    name: 'StockSummarizer',
    url: SITE,
    inLanguage: 'en-CA',
    description:
      'Clear, structured TSX stock summaries, sector snapshots, peer tables, and daily market wraps for Canadian DIY investors.',
    publisher: { '@id': `${SITE}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE}/summaries/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function collectionPageLd(o: {
  name: string;
  description: string;
  url: string;
  items: { name: string; url: string }[];
  order?: 'descending' | 'ascending' | 'unordered';
}) {
  const orderMap = {
    descending: 'https://schema.org/ItemListOrderDescending',
    ascending: 'https://schema.org/ItemListOrderAscending',
    unordered: 'https://schema.org/ItemListUnordered',
  } as const;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: o.name,
    description: formatMetaDescription(o.description),
    url: new URL(o.url, SITE).toString(),
    inLanguage: 'en-CA',
    isPartOf: { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'StockSummarizer', url: SITE },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: o.items.length,
      itemListOrder: orderMap[o.order ?? 'unordered'],
      itemListElement: o.items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: new URL(item.url, SITE).toString(),
        name: item.name,
      })),
    },
  };
}

export function peerTableDatasetLd(o: {
  name: string;
  description: string;
  url: string;
  dateModified: Date;
  tableTitles: string[];
  aboutUrl?: string;
}) {
  const fullUrl = new URL(o.url, SITE).toString();
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: o.name,
    description: formatMetaDescription(o.description),
    url: fullUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': fullUrl },
    creator: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'StockSummarizer', url: SITE },
    author: { '@type': 'Person', name: AUTHOR_NAME, url: AUTHOR_URL },
    dateModified: o.dateModified.toISOString().slice(0, 10),
    inLanguage: 'en-CA',
    spatialCoverage: 'Canada',
    isAccessibleForFree: true,
    variableMeasured: o.tableTitles,
    ...(o.aboutUrl ? { isBasedOn: new URL(o.aboutUrl, SITE).toString() } : {}),
  };
}

export function webAppLd(o: {
  name: string;
  description: string;
  url: string;
  featureList?: string[];
}) {
  const fullUrl = new URL(o.url, SITE).toString();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: o.name,
    description: formatMetaDescription(o.description),
    url: fullUrl,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    inLanguage: 'en-CA',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CAD',
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'StockSummarizer',
      url: SITE,
    },
    ...(o.featureList?.length ? { featureList: o.featureList } : {}),
  };
}

export function articleLd(o: {
  url: string;
  headline: string;
  description: string;
  image?: string;
  published: Date;
  updated: Date;
  section?: string;
  /** schema.org type; Market Wraps use NewsArticle. */
  type?: 'BlogPosting' | 'NewsArticle';
}) {
  return {
    '@context': 'https://schema.org',
    '@type': o.type ?? 'BlogPosting',
    headline: truncateAtWord(o.headline, 110),
    description: formatMetaDescription(o.description),
    image: [new URL(o.image ?? DEFAULT_OG_IMAGE, SITE).toString()],
    datePublished: o.published.toISOString(),
    dateModified: o.updated.toISOString(),
    inLanguage: 'en-CA',
    isAccessibleForFree: true,
    author: { '@type': 'Person', name: AUTHOR_NAME, url: AUTHOR_URL },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'StockSummarizer',
      url: SITE,
      logo: { '@type': 'ImageObject', url: LOGO_URL },
      sameAs: [YOUTUBE_URL],
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': new URL(o.url, SITE).toString() },
    ...(o.section ? { articleSection: o.section } : {}),
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: new URL(it.url, SITE).toString(),
    })),
  };
}

/**
 * FAQPage only when the post body already has an FAQ section ("## FAQ" / "Frequently asked questions")
 * with "### Question" subheads. Never invents questions.
 */
export function faqLd(body?: string) {
  if (!body) return undefined;
  const sec = body.match(/^##\s+[^\n]*(FAQ|Frequently asked questions|Common questions)[^\n]*\n([\s\S]*?)(?=^##\s|(?![\s\S]))/im);
  if (!sec) return undefined;
  const qas: { q: string; a: string }[] = [];
  const re = /^###\s+(.+)\n([\s\S]*?)(?=^###\s|(?![\s\S]))/gm;
  let m;
  while ((m = re.exec(sec[2]))) {
    const a = m[2].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`>]/g, '').trim();
    if (a) qas.push({ q: m[1].replace(/[*_`]/g, '').trim(), a });
  }
  if (!qas.length) return undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qas.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
  };
}

/** Brief "sector" (screener taxonomy) → sector deep-dive slugs. */
const BRIEF_SECTOR_MAP: Record<string, string[]> = {
  Finance: ['banks', 'insurers'],
  'Energy minerals': ['oil-gas-producers'],
  'Non-energy minerals': ['gold-precious-metals', 'base-metals-mining'],
  Utilities: ['utilities'],
  Communications: ['telecom'],
  Transportation: ['transportation'],
  'Retail trade': ['retail-consumer'],
  'Consumer services': ['retail-consumer'],
  'Technology services': ['software-tech'],
  'Electronic technology': ['software-tech'],
  'Industrial services': ['midstream-pipelines'],
};

/** Sector deep-dive slug → evergreen investing ids (category/slug). */
export const SECTOR_EVERGREEN: Record<string, string[]> = {
  banks: ['sectors/how-canadian-banks-make-money', 'sectors/bank-operating-metrics-to-track', 'valuation/valuing-canadian-banks-pb-roe'],
  insurers: ['sectors/how-insurers-make-money', 'sectors/how-diversified-financials-make-money'],
  'oil-gas-producers': ['sectors/how-oil-gas-producers-make-money', 'sectors/how-energy-services-make-money'],
  'gold-precious-metals': ['sectors/how-gold-miners-make-money'],
  'base-metals-mining': ['sectors/how-base-metals-miners-make-money'],
  utilities: ['sectors/how-utilities-make-money'],
  telecom: ['sectors/how-telecoms-make-money'],
  transportation: ['sectors/how-railroads-make-money'],
  'real-estate-reits': ['sectors/how-reits-make-money', 'valuation/valuing-reits-nav-ffo-affo', 'dividends/reit-distributions-vs-corporate-dividends'],
  'software-tech': ['sectors/how-tech-companies-make-money'],
  'midstream-pipelines': ['sectors/how-midstream-pipelines-make-money'],
  'retail-consumer': [],
};

/** Generic research evergreens used to fill related-reading blocks. */
export const GENERIC_EVERGREEN = [
  'analyze/research-tsx-stock-from-scratch',
  'analyze/how-to-read-quarterly-earnings-tsx',
  'analyze/compare-two-tsx-peers',
  'valuation/what-pe-means-canadian-diy',
  'dividends/avoid-dividend-traps-tsx',
  'valuation/ev-ebitda-for-canadian-diy-investors',
  'analyze/free-cash-flow-analysis',
  'pathways/canadian-diy-stock-investing-start-here',
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Does the text mention this ticker as a ticker (e.g. "(TD)" or "**TD**")? */
export const mentionsTicker = (text: string | undefined, ticker: string) =>
  !!text && new RegExp(`[(*]${esc(ticker)}[)*]`).test(text);

/** Sector slugs relevant to a brief: deep dives that mention the ticker, then the sector map. */
export function sectorsForBrief(
  brief: { data: { ticker: string; sector: string } },
  sectors: { id: string; body?: string }[],
): string[] {
  const hits = sectors.filter((s) => mentionsTicker(s.body, brief.data.ticker)).map((s) => s.id);
  for (const s of BRIEF_SECTOR_MAP[brief.data.sector] ?? []) if (!hits.includes(s)) hits.push(s);
  return hits.filter((id) => sectors.some((s) => s.id === id));
}

export interface LinkItem {
  href: string;
  title: string;
  kind: string;
}
export function uniqLinks(items: LinkItem[], exclude: string, max = 10): LinkItem[] {
  const seen = new Set([exclude]);
  const out: LinkItem[] = [];
  for (const it of items) {
    if (seen.has(it.href)) continue;
    seen.add(it.href);
    out.push(it);
    if (out.length >= max) break;
  }
  return out;
}

interface YoutubeVideoMeta {
  title: string;
  description: string;
  uploadDate: string;
  durationSeconds: number;
}
const YT_META = youtubeVideos as Record<string, YoutubeVideoMeta>;
const YT_ID_RE = /\[Watch on YouTube\]\(https?:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/watch\?v=)([A-Za-z0-9_-]{11})/i;

/**
 * VideoObject for the landscape video embedded in a post (the "Watch on YouTube" link the rehype plugin turns
 * into an iframe). Only emitted when that video ID has real metadata in src/data/youtube-videos.json
 * (collected from the public YouTube watch pages / TubeAlfred); never guessed.
 */
export function videoLd(body?: string) {
  const id = body?.match(YT_ID_RE)?.[1];
  const meta = id ? YT_META[id] : undefined;
  if (!id || !meta) return undefined;
  const m = meta.durationSeconds;
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: meta.title,
    description: meta.description,
    thumbnailUrl: [`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`],
    uploadDate: meta.uploadDate,
    duration: `PT${Math.floor(m / 60)}M${m % 60}S`,
    embedUrl: `https://www.youtube.com/embed/${id}`,
    contentUrl: `https://www.youtube.com/watch?v=${id}`,
    publisher: { '@type': 'Organization', name: 'StockSummarizer', url: SITE, logo: { '@type': 'ImageObject', url: LOGO_URL } },
  };
}
