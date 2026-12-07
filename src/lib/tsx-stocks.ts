/**
 * Unified TSX stock data layer for canonical /stocks/tsx/[ticker]/ hubs,
 * /compare/[a]-vs-[b]/ matchups, and /screens/[slug]/ dynamic lists.
 *
 * Merges:
 *  1. All 12 weekly-refreshed sector peer tables (src/content/sectors/*.md)
 *  2. All published single-stock briefs (src/content/briefs/*.md), including
 *     Bull/Bear/Watch takeaways, logos, and YouTube video metadata
 *  3. Optional full TSX screener CSV at src/data/tsx-screener.csv (when dropped in,
 *     automatically scales ticker coverage with market-cap & completeness gating)
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { extractPeerTables, type PeerTable } from './peer-tables';
import youtubeVideos from '../data/youtube-videos.json';

export interface YoutubeMeta {
  id: string;
  title: string;
  description: string;
  uploadDate: string;
  durationSeconds: number;
}

export interface StockBriefRef {
  id: string;
  title: string;
  description: string;
  pubDate: Date;
  url: string;
  image?: string;
  imageAlt?: string;
  price?: string;
  change?: string;
  marketCap?: string;
}

export interface TsxStock {
  ticker: string;
  slug: string;
  company: string;
  market: string;
  sectorName: string;
  sectorSlug?: string;
  asOfDate: Date;
  screenerFile?: string;
  hasFullScreener: boolean;
  /** Indexation quality gate: liquid / complete stocks are indexable; thin shells are noindexed. */
  indexable: boolean;
  logo?: string;

  // Formatted display strings (as captured from screener / brief)
  price?: string;
  marketCap?: string;
  revenue?: string;
  netIncome?: string;
  r1m?: string;
  r3m?: string;
  r6m?: string;
  rYtd?: string;
  r1y?: string;
  r5y?: string;
  r10y?: string;
  pe?: string;
  fwdPe?: string;
  peg?: string;
  ps?: string;
  pb?: string;
  pfcf?: string;
  dps?: string;
  yieldPct?: string;
  payoutPct?: string;
  rating?: string;
  target1y?: string;
  upsidePct?: string;
  analysts?: string;

  // Parsed numeric helpers for sorting, screening, and comparison winners
  priceNum?: number;
  marketCapB?: number;
  r1mNum?: number;
  rYtdNum?: number;
  r1yNum?: number;
  r5yNum?: number;
  r10yNum?: number;
  peNum?: number;
  fwdPeNum?: number;
  pbNum?: number;
  psNum?: number;
  pfcfNum?: number;
  yieldNum?: number;
  payoutNum?: number;
  upsideNum?: number;
  analystsNum?: number;

  // Linked editorial assets
  briefs: StockBriefRef[];
  latestTakeaways?: {
    shortVersion?: string;
    bull: string[];
    bear: string[];
    watch: string[];
    bottomLine?: string;
  };
  video?: YoutubeMeta;
  /** Embedded YouTube video ID from the brief (even before metadata is added to youtube-videos.json). */
  videoEmbedId?: string;
}

const YT_META = youtubeVideos as Record<string, Omit<YoutubeMeta, 'id'>>;
const YT_ID_RE = /\[Watch on YouTube\]\(https?:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/watch\?v=)([A-Za-z0-9_-]{11})/i;

export function tickerToSlug(ticker: string): string {
  return ticker
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripMd(s?: string): string {
  if (!s) return '';
  return s
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function cleanCell(raw?: string): string | undefined {
  const v = stripMd(raw);
  if (!v || v === '—' || v === '-' || v.toLowerCase() === 'n/a') return undefined;
  return v;
}

function parseNum(raw?: string): number | undefined {
  if (!raw) return undefined;
  const normalized = raw
    .replace(/[−–]/g, '-')
    .replace(/CA\$|US\$|C\$|\$|%|x|,/gi, '')
    .replace(/\+/g, '')
    .trim();
  const n = Number.parseFloat(normalized);
  return Number.isFinite(n) ? n : undefined;
}

function parseMarketCapB(raw?: string): number | undefined {
  if (!raw) return undefined;
  const s = raw.replace(/[−–]/g, '-').replace(/CA\$|US\$|C\$|\$|,|~/gi, '').trim();
  const m = s.match(/^(-?\d+(?:\.\d+)?)\s*([TBMK])?$/i);
  if (!m) return undefined;
  const val = Number.parseFloat(m[1]);
  const unit = (m[2] ?? '').toUpperCase();
  if (unit === 'T') return val * 1000;
  if (unit === 'B') return val;
  if (unit === 'M') return val / 1000;
  if (unit === 'K') return val / 1_000_000;
  return val / 1_000_000_000;
}

function parseCompanyTicker(cell: string): { company: string; ticker: string } | undefined {
  const clean = stripMd(cell);
  if (/^average$/i.test(clean)) return undefined;
  const m = clean.match(/^(.+?)\s*\(([A-Z0-9.-]+)\)$/);
  if (!m) return undefined;
  return { company: m[1].trim(), ticker: m[2].trim().toUpperCase() };
}

function extractSectionText(body: string | undefined, headingPattern: RegExp): string | undefined {
  if (!body) return undefined;
  const lines = body.split('\n');
  const start = lines.findIndex((l) => headingPattern.test(l));
  if (start < 0) return undefined;
  let end = lines.findIndex((l, i) => i > start && /^##\s/.test(l));
  if (end < 0) end = lines.length;
  return lines.slice(start + 1, end).join('\n').trim();
}

function extractBullets(sectionText?: string): string[] {
  if (!sectionText) return [];
  const bullets: string[] = [];
  for (const line of sectionText.split('\n')) {
    const m = line.match(/^\s*(?:[-*]|\d+\.)\s+(.+)$/);
    if (m) {
      const cleaned = m[1]
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/\*(.+?)\*/g, '$1')
        .trim();
      if (cleaned) bullets.push(cleaned);
    }
  }
  return bullets.slice(0, 4);
}

function extractLeadParagraph(sectionText?: string): string | undefined {
  if (!sectionText) return undefined;
  const paras = sectionText
    .split(/\n\s*\n/)
    .map((p) =>
      p
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/\*(.+?)\*/g, '$1')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((p) => p && !p.startsWith('|') && !p.startsWith('<'));
  return paras[0];
}

/** Extract all markdown tables in a brief body keyed by table type. */
function extractBriefFocusMetrics(body: string | undefined, ticker: string): Partial<TsxStock> {
  if (!body) return {};
  const lines = body.split('\n');
  const out: Partial<TsxStock> = {};
  const tkUpper = ticker.toUpperCase();

  for (let i = 0; i < lines.length - 2; i++) {
    if (!lines[i].startsWith('|') || !/^\|\s*:?-/.test(lines[i + 1])) continue;
    const hdr = lines[i]
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => stripMd(c).toLowerCase());
    let j = i + 2;
    for (; j < lines.length && lines[j].startsWith('|'); j++) {
      const cells = lines[j]
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());
      const parsed = parseCompanyTicker(cells[0] ?? '');
      if (!parsed || parsed.ticker !== tkUpper) continue;

      const get = (re: RegExp) => {
        const idx = hdr.findIndex((h) => re.test(h));
        return idx >= 0 ? cleanCell(cells[idx]) : undefined;
      };

      if (hdr.some((h) => /market cap/.test(h))) {
        out.price ??= get(/^price$/);
        out.marketCap ??= get(/market cap/);
        out.revenue ??= get(/revenue/);
        out.netIncome ??= get(/net income/);
      } else if (hdr.some((h) => /^1y$/.test(h))) {
        out.r1m ??= get(/^1m$/);
        out.r3m ??= get(/^3m$/);
        out.r6m ??= get(/^6m$/);
        out.rYtd ??= get(/^ytd$/);
        out.r1y ??= get(/^1y$/);
        out.r5y ??= get(/^5y$/);
        out.r10y ??= get(/^10y$/);
      } else if (hdr.some((h) => /fwd p\/e/.test(h))) {
        out.pe ??= get(/^p\/e$/);
        out.fwdPe ??= get(/fwd p\/e/);
        out.peg ??= get(/^peg$/);
        out.ps ??= get(/^p\/s$/);
        out.pb ??= get(/^p\/b$/);
        out.pfcf ??= get(/p\/fcf/);
      } else if (hdr.some((h) => /yield/.test(h))) {
        out.dps ??= get(/dividend/);
        out.yieldPct ??= get(/yield/);
        out.payoutPct ??= get(/payout/);
      } else if (hdr.some((h) => /target/.test(h))) {
        out.rating ??= get(/rating/);
        out.target1y ??= get(/target/);
        out.upsidePct ??= get(/upside/);
        out.analysts ??= get(/analysts/);
      }
    }
    i = j - 1;
  }
  return out;
}

function hydrateNumerics(s: TsxStock): TsxStock {
  s.priceNum = parseNum(s.price);
  s.marketCapB = parseMarketCapB(s.marketCap);
  s.r1mNum = parseNum(s.r1m);
  s.rYtdNum = parseNum(s.rYtd);
  s.r1yNum = parseNum(s.r1y);
  s.r5yNum = parseNum(s.r5y);
  s.r10yNum = parseNum(s.r10y);
  s.peNum = parseNum(s.pe);
  s.fwdPeNum = parseNum(s.fwdPe);
  s.pbNum = parseNum(s.pb);
  s.psNum = parseNum(s.ps);
  s.pfcfNum = parseNum(s.pfcf);
  s.yieldNum = parseNum(s.yieldPct);
  s.payoutNum = parseNum(s.payoutPct);
  s.upsideNum = parseNum(s.upsidePct);
  s.analystsNum = parseNum(s.analysts);
  return s;
}

function applyTableRow(stock: TsxStock, table: PeerTable, cells: string[]) {
  const hdr = table.header.map((h) => stripMd(h).toLowerCase());
  const get = (re: RegExp) => {
    const idx = hdr.findIndex((h) => re.test(h));
    return idx >= 0 ? cleanCell(cells[idx]) : undefined;
  };
  if (table.key === 'overview') {
    stock.price = get(/^price$/) ?? stock.price;
    stock.marketCap = get(/market cap/) ?? stock.marketCap;
    stock.revenue = get(/revenue/) ?? stock.revenue;
    stock.netIncome = get(/net income/) ?? stock.netIncome;
  } else if (table.key === 'performance') {
    stock.r1m = get(/^1m$/) ?? stock.r1m;
    stock.r3m = get(/^3m$/) ?? stock.r3m;
    stock.r6m = get(/^6m$/) ?? stock.r6m;
    stock.rYtd = get(/^ytd$/) ?? stock.rYtd;
    stock.r1y = get(/^1y$/) ?? stock.r1y;
    stock.r5y = get(/^5y$/) ?? stock.r5y;
    stock.r10y = get(/^10y$/) ?? stock.r10y;
  } else if (table.key === 'valuation') {
    stock.pe = get(/^p\/e$/) ?? stock.pe;
    stock.fwdPe = get(/fwd p\/e/) ?? stock.fwdPe;
    stock.peg = get(/^peg$/) ?? stock.peg;
    stock.ps = get(/^p\/s$/) ?? stock.ps;
    stock.pb = get(/^p\/b$/) ?? stock.pb;
    stock.pfcf = get(/p\/fcf/) ?? stock.pfcf;
  } else if (table.key === 'dividends') {
    stock.dps = get(/dividend/) ?? stock.dps;
    stock.yieldPct = get(/yield/) ?? stock.yieldPct;
    stock.payoutPct = get(/payout/) ?? stock.payoutPct;
  } else if (table.key === 'analysts') {
    stock.rating = get(/rating/) ?? stock.rating;
    stock.target1y = get(/target/) ?? stock.target1y;
    stock.upsidePct = get(/upside/) ?? stock.upsidePct;
    stock.analysts = get(/analysts/) ?? stock.analysts;
  }
}

/** Optional CSV loader if src/data/tsx-screener.csv is present in the repo. */
function parseOptionalScreenerCsv(): Record<string, string>[] {
  const csvPath = join(process.cwd(), 'src/data/tsx-screener.csv');
  if (!existsSync(csvPath)) return [];
  const raw = readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const parseLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; continue; }
      if (ch === '"') { inQ = !inQ; continue; }
      if (ch === ',' && !inQ) { out.push(cur.trim()); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const headers = parseLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = parseLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = vals[i] ?? ''; });
    return obj;
  });
}

let cachedStocks: Promise<TsxStock[]> | undefined;

export function getAllTsxStocks(): Promise<TsxStock[]> {
  if (cachedStocks) return cachedStocks;
  cachedStocks = buildStocks();
  return cachedStocks;
}

async function buildStocks(): Promise<TsxStock[]> {
  const [sectors, briefs] = await Promise.all([
    getCollection('sectors', ({ data }) => !data.draft),
    getCollection('briefs', ({ data }) => !data.draft),
  ]);

  const byTicker = new Map<string, TsxStock>();

  // 1. Ingest all 12 living sector peer tables (103 liquid TSX leaders on latest screener)
  for (const sector of sectors) {
    const tables = extractPeerTables(sector.body ?? '', {
      file: sector.data.screenerFile,
      rows: sector.data.screenerRows,
      exportDate: sector.data.screenerDate,
      closeDate: sector.data.screenerCloseDate,
    });
    const asOfDate = sector.data.screenerCloseDate ?? sector.data.screenerDate;

    for (const table of tables) {
      for (const row of table.rows) {
        const parsed = parseCompanyTicker(row[0] ?? '');
        if (!parsed) continue;
        let stock = byTicker.get(parsed.ticker);
        if (!stock) {
          stock = {
            ticker: parsed.ticker,
            slug: tickerToSlug(parsed.ticker),
            company: parsed.company,
            market: 'TSX',
            sectorName: sector.data.sector,
            sectorSlug: sector.id,
            asOfDate,
            screenerFile: sector.data.screenerFile,
            hasFullScreener: true,
            indexable: true,
            briefs: [],
          };
          byTicker.set(parsed.ticker, stock);
        }
        applyTableRow(stock, table, row);
      }
    }
  }

  // 2. Merge all published stock briefs (sorted newest first)
  const sortedBriefs = [...briefs].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  for (const brief of sortedBriefs) {
    const tk = brief.data.ticker.toUpperCase();
    let stock = byTicker.get(tk);
    if (!stock) {
      stock = {
        ticker: tk,
        slug: tickerToSlug(tk),
        company: brief.data.company,
        market: brief.data.market || 'TSX',
        sectorName: brief.data.sector,
        asOfDate: brief.data.pubDate,
        hasFullScreener: false,
        indexable: true,
        briefs: [],
      };
      byTicker.set(tk, stock);
    }

    if (brief.data.logo && !stock.logo) {
      stock.logo = brief.data.logo;
    }

    // Prefer full company name from brief if sector table used short name
    if (brief.data.company.length > stock.company.length && !brief.data.company.includes('(')) {
      stock.company = brief.data.company;
    }

    stock.briefs.push({
      id: brief.id,
      title: brief.data.title,
      description: brief.data.description,
      pubDate: brief.data.pubDate,
      url: `/summaries/${brief.id}/`,
      image: brief.data.image,
      imageAlt: brief.data.imageAlt,
      price: brief.data.price,
      change: brief.data.change,
      marketCap: brief.data.marketCap,
    });

    // Attach newest brief's Bull / Bear / Watch takeaways & YouTube video
    if (!stock.latestTakeaways) {
      const shortVersion = extractLeadParagraph(extractSectionText(brief.body, /^##\s+The short version/i));
      const bull = extractBullets(extractSectionText(brief.body, /^##\s+Bull case/i));
      const bear = extractBullets(extractSectionText(brief.body, /^##\s+Bear case/i));
      const watch = extractBullets(extractSectionText(brief.body, /^##\s+What to watch/i));
      const bottomLine = extractLeadParagraph(extractSectionText(brief.body, /^##\s+Bottom line/i));
      if (shortVersion || bull.length || bear.length || watch.length || bottomLine) {
        stock.latestTakeaways = { shortVersion, bull, bear, watch, bottomLine };
      }
    }

    if (!stock.videoEmbedId) {
      const ytId = brief.body?.match(YT_ID_RE)?.[1];
      if (ytId) {
        stock.videoEmbedId = ytId;
        if (YT_META[ytId]) {
          stock.video = { id: ytId, ...YT_META[ytId] };
        }
      }
    }

    // Backfill metrics from brief tables / frontmatter when ticker isn't in a sector deep dive
    if (!stock.hasFullScreener) {
      const extracted = extractBriefFocusMetrics(brief.body, tk);
      Object.assign(stock, {
        price: stock.price ?? extracted.price ?? brief.data.price,
        marketCap: stock.marketCap ?? extracted.marketCap ?? brief.data.marketCap,
        revenue: stock.revenue ?? extracted.revenue,
        netIncome: stock.netIncome ?? extracted.netIncome,
        r1m: stock.r1m ?? extracted.r1m,
        r3m: stock.r3m ?? extracted.r3m,
        r6m: stock.r6m ?? extracted.r6m,
        rYtd: stock.rYtd ?? extracted.rYtd,
        r1y: stock.r1y ?? extracted.r1y,
        r5y: stock.r5y ?? extracted.r5y,
        r10y: stock.r10y ?? extracted.r10y,
        pe: stock.pe ?? extracted.pe,
        fwdPe: stock.fwdPe ?? extracted.fwdPe,
        peg: stock.peg ?? extracted.peg,
        ps: stock.ps ?? extracted.ps,
        pb: stock.pb ?? extracted.pb,
        pfcf: stock.pfcf ?? extracted.pfcf,
        dps: stock.dps ?? extracted.dps,
        yieldPct: stock.yieldPct ?? extracted.yieldPct,
        payoutPct: stock.payoutPct ?? extracted.payoutPct,
        rating: stock.rating ?? extracted.rating,
        target1y: stock.target1y ?? extracted.target1y,
        upsidePct: stock.upsidePct ?? extracted.upsidePct,
        analysts: stock.analysts ?? extracted.analysts,
      });
    }
  }

  // 3. Optional full TSX screener CSV support (quality-gated: >= C$250M market cap for indexation)
  const csvRows = parseOptionalScreenerCsv();
  for (const row of csvRows) {
    const tk = (row.Symbol || row.Ticker || '').replace(/^TSX:/i, '').trim().toUpperCase();
    if (!tk || byTicker.has(tk)) continue;
    const mcapB = parseMarketCapB(row['Market Capitalization'] || row.MarketCap);
    // Gate CSV-only rows to liquid issuers (>= C$250M) with valid price
    const priceVal = parseNum(row.Price);
    if (!priceVal || !mcapB || mcapB < 0.25) continue;
    const company = (row.Description || row.Name || tk).trim();
    const stock: TsxStock = {
      ticker: tk,
      slug: tickerToSlug(tk),
      company,
      market: 'TSX',
      sectorName: row.Sector || 'TSX Equities',
      asOfDate: new Date(),
      screenerFile: 'tsx-screener.csv',
      hasFullScreener: true,
      indexable: mcapB >= 0.5, // stricter indexation threshold (>= C$500M) for CSV-only hubs
      price: `$${priceVal.toFixed(2)}`,
      marketCap: mcapB >= 1 ? `$${mcapB.toFixed(1)}B` : `$${Math.round(mcapB * 1000)}M`,
      pe: cleanCell(row['Price to Earnings Ratio (TTM)'] || row.PE),
      pb: cleanCell(row['Price to Book Ratio'] || row.PB),
      yieldPct: cleanCell(row['Dividend Yield Forward'] || row.Yield),
      briefs: [],
    };
    byTicker.set(tk, stock);
  }

  return Array.from(byTicker.values())
    .map(hydrateNumerics)
    .sort((a, b) => (b.marketCapB ?? -1) - (a.marketCapB ?? -1) || a.ticker.localeCompare(b.ticker));
}

export async function getStockBySlug(slug: string): Promise<TsxStock | undefined> {
  const all = await getAllTsxStocks();
  return all.find((s) => s.slug === slug);
}

export async function getSectorPeers(stock: TsxStock): Promise<TsxStock[]> {
  const all = await getAllTsxStocks();
  if (stock.sectorSlug) {
    return all.filter((s) => s.sectorSlug === stock.sectorSlug);
  }
  return all.filter((s) => s.sectorName === stock.sectorName).slice(0, 8);
}

export function median(values: (number | undefined)[]): number | undefined {
  const valid = values.filter((v): v is number => v !== undefined && Number.isFinite(v)).sort((a, b) => a - b);
  if (!valid.length) return undefined;
  const mid = Math.floor(valid.length / 2);
  return valid.length % 2 === 1 ? valid[mid] : (valid[mid - 1] + valid[mid]) / 2;
}
