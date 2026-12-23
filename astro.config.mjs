// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import rehypeYoutubeEmbed from './src/lib/rehype-youtube-embed.mjs';

const SITE = 'https://stocksummarizer.com';

/** Read one scalar frontmatter field (YYYY-MM-DD or ISO timestamp) from a markdown file. */
function fm(text, key) {
  const m = text.match(new RegExp(`^${key}:\\s*"?([0-9]{4}-[0-9]{2}-[0-9]{2}(?:[T ][^"\\s]+)?)"?\\s*$`, 'm'));
  return m ? m[1] : undefined;
}
const toIso = (v, hourUtc = 12) => {
  if (!v) return undefined;
  const d = new Date(v.length === 10 ? `${v}T${String(hourUtc).padStart(2, '0')}:00:00Z` : v);
  return Number.isNaN(d.valueOf()) ? undefined : d.toISOString();
};

/**
 * <lastmod> per URL, from dates already in each post's frontmatter (no guessing):
 *  - /market-wrap/<id>/   publishedAt, else the session date
 *  - /summaries/<id>/     pubDate
 *  - /sectors/<slug>/     updatedDate
 *  - /investing/<c>/<s>/  updatedDate, else pubDate
 * Section indexes and the homepage take the newest date beneath them.
 */
function buildLastmod() {
  const map = new Map();
  const sections = {
    'market-wrap': { dir: 'src/content/market-wrap', keys: ['updatedDate', 'publishedAt', 'pubDate'] },
    summaries: { dir: 'src/content/briefs', keys: ['updatedDate', 'pubDate'] },
    sectors: { dir: 'src/content/sectors', keys: ['updatedDate'] },
  };
  const newest = {};
  const walk = (dir) =>
    !existsSync(dir)
      ? []
      : readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory() ? walk(join(dir, e.name)) : /\.(md|mdx)$/.test(e.name) ? [join(dir, e.name)] : [],
        );
  const note = (section, iso) => {
    if (iso && (!newest[section] || iso > newest[section])) newest[section] = iso;
  };
  for (const [section, { dir, keys }] of Object.entries(sections)) {
    for (const file of walk(dir)) {
      const text = readFileSync(file, 'utf8');
      const id = file.slice(dir.length + 1).replace(/\.(md|mdx)$/, '').toLowerCase();
      // Wraps without an explicit publishedAt are treated as ~5 PM ET (22:00 UTC) on the session date.
      const iso = toIso(keys.map((k) => fm(text, k)).find(Boolean), section === 'market-wrap' ? 22 : 12);
      if (!iso) continue;
      map.set(`${SITE}/${section}/${id}/`, iso);
      note(section, iso);
    }
  }
  const invDir = 'src/content/investing';
  for (const file of walk(invDir)) {
    const text = readFileSync(file, 'utf8');
    const id = file.slice(invDir.length + 1).replace(/\.(md|mdx)$/, '').toLowerCase();
    const iso = toIso(fm(text, 'updatedDate') ?? fm(text, 'pubDate'));
    if (!iso) continue;
    map.set(`${SITE}/investing/${id}/`, iso);
    note('investing', iso);
  }
  for (const section of ['market-wrap', 'summaries', 'sectors', 'investing']) {
    if (newest[section]) map.set(`${SITE}/${section}/`, newest[section]);
  }
  const all = Object.values(newest).sort();
  if (all.length) map.set(`${SITE}/`, all[all.length - 1]);
  return map;
}
const lastmod = buildLastmod();

const ROBOTS_NOINDEX_RE = /<meta\s+name=["']robots["']\s+content=["'][^"']*\bnoindex\b/i;

/** True when the built HTML for this sitemap URL emits a noindex robots meta tag. */
function builtHtmlHasNoindex(pageUrl) {
  const pathname = new URL(pageUrl).pathname.replace(/^\//, '');
  const candidates = pathname.endsWith('.html')
    ? [join(process.cwd(), 'dist', pathname)]
    : [
        join(process.cwd(), 'dist', pathname, 'index.html'),
        join(process.cwd(), 'dist', `${pathname.replace(/\/$/, '')}.html`),
      ];
  for (const file of candidates) {
    if (!existsSync(file)) continue;
    return ROBOTS_NOINDEX_RE.test(readFileSync(file, 'utf8'));
  }
  return false;
}

// https://astro.build/config
export default defineConfig({
  site: SITE,
  markdown: {
    rehypePlugins: [rehypeYoutubeEmbed],
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    mdx(),
    sitemap({
      // Keep noindex quality gates (thin-shell TSX hubs, /embed/, /404/) out of the XML sitemap.
      filter: (page) =>
        !page.includes('/embed/') &&
        !page.endsWith('/404/') &&
        !page.endsWith('/404.html') &&
        !builtHtmlHasNoindex(page),
      serialize(item) {
        const lm = lastmod.get(item.url);
        if (lm) item.lastmod = lm;
        return item;
      },
    }),
  ],
});
