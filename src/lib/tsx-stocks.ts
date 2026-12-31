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
import { existsSync, readdirSync, readFileSync } from 'node:fs';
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
  /** Shortened display name (strips verbose legal/share-class suffixes for clean <title> and headings). */
  displayCompany?: string;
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
  r1w?: string;
  r1m?: string;
  r3m?: string;
  r6m?: string;
  rYtd?: string;
  r1y?: string;
  r5y?: string;
  r10y?: string;
  rAllTime?: string;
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

  // Deep 3-statement fundamentals, cash flow, balance sheet, enterprise multiples & dividend streaks
  fiscalPeriod?: string;
  fiscalPeriodEnd?: string;
  revenueGrowthYoY?: string;
  grossProfit?: string;
  operatingIncome?: string;
  ebitda?: string;
  epsDiluted?: string;
  epsGrowthYoY?: string;
  epsEstimateAnnual?: string;

  grossMargin?: string;
  operatingMargin?: string;
  pretaxMargin?: string;
  netMargin?: string;
  fcfMargin?: string;
  roe?: string;
  roa?: string;
  roic?: string;

  totalAssets?: string;
  totalLiabilities?: string;
  totalEquity?: string;
  cashAndShortTerm?: string;
  totalDebt?: string;
  netDebt?: string;
  currentRatio?: string;
  quickRatio?: string;
  debtToEquity?: string;
  cashToDebt?: string;
  bookValuePerShare?: string;
  cashPerShare?: string;
  revenuePerShare?: string;
  ebitdaPerShare?: string;
  totalDebtPerShare?: string;

  operatingCashFlow?: string;
  investingCashFlow?: string;
  financingCashFlow?: string;
  capex?: string;
  freeCashFlow?: string;
  ocfPerShare?: string;
  fcfPerShare?: string;

  netIncomeEstimateNtm?: string;
  fcfEstimateNtm?: string;
  volume1d?: string;
  relativeVolume1d?: string;
  dailyDollarVolume?: string;

  enterpriseValue?: string;
  evToRevenue?: string;
  evToEbit?: string;
  evToEbitda?: string;
  priceToCashFlow?: string;
  priceToCash?: string;

  dpsQuarterly?: string;
  dpsNext12m?: string;
  trailingYieldPct?: string;
  divGrowthYoY?: string;
  divPayoutYears?: number;
  divGrowthYears?: number;

  vol1w?: string;
  vol1m?: string;
  dayChangePct?: string;

  // Parsed numeric helpers for sorting, screening, and comparison winners
  priceNum?: number;
  marketCapB?: number;
  r1wNum?: number;
  r1mNum?: number;
  r3mNum?: number;
  r6mNum?: number;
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
  revenueGrowthNum?: number;
  epsGrowthNum?: number;
  grossMarginNum?: number;
  operatingMarginNum?: number;
  netMarginNum?: number;
  fcfMarginNum?: number;
  roeNum?: number;
  roaNum?: number;
  roicNum?: number;
  currentRatioNum?: number;
  debtToEquityNum?: number;
  evToEbitdaNum?: number;
  ocfB?: number;
  investingCfB?: number;
  financingCfB?: number;
  fcfB?: number;
  netIncomeB?: number;
  netIncomeEstNtmB?: number;
  fcfEstNtmB?: number;
  netDebtB?: number;
  totalDebtB?: number;
  cashB?: number;
  evB?: number;
  ebitdaB?: number;
  epsNum?: number;
  epsEstNum?: number;
  bvpsNum?: number;
  dpsNum?: number;
  dpsNext12mNum?: number;
  volume1dNum?: number;
  relativeVolume1dNum?: number;
  dailyDollarVolumeM?: number;
  divGrowthYoYNum?: number;
  vol1mNum?: number;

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

/** Produce a clean, human-readable company name without verbose share-class / corporate suffixes. */
export function cleanDisplayCompany(name: string): string {
  let s = name.trim();
  // Remove trailing share-class or trust boilerplate
  s = s
    .replace(/,?\s*\b(?:Subordinate|Multiple|Restricted)\s+Voting\s+Shares?\b/gi, '')
    .replace(/,?\s*\b(?:Common|Ordinary)\s+Shares?\b/gi, '')
    .replace(/,?\s*\bClass\s+[A-Z0-9]+\b/gi, '')
    .replace(/,?\s*\bSeries\s+[A-Z0-9]+\b/gi, '')
    .replace(/,?\s*\b(?:Limited|Ltd\.?|Incorporated|Inc\.?|Corporation|Corp\.?|Company|Co\.?|LP|L\.P\.?|PLC|N\.V\.?|S\.A\.?)\b\.?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[,\s-]+$/g, '')
    .trim();
  return s.length >= 2 ? s : name.trim();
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
  s.displayCompany = cleanDisplayCompany(s.company);
  s.priceNum = parseNum(s.price);
  s.marketCapB = parseMarketCapB(s.marketCap);
  s.r1wNum = parseNum(s.r1w);
  s.r1mNum = parseNum(s.r1m);
  s.r3mNum = parseNum(s.r3m);
  s.r6mNum = parseNum(s.r6m);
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
  s.revenueGrowthNum = parseNum(s.revenueGrowthYoY);
  s.epsGrowthNum = parseNum(s.epsGrowthYoY);
  s.grossMarginNum = parseNum(s.grossMargin);
  s.operatingMarginNum = parseNum(s.operatingMargin);
  s.netMarginNum = parseNum(s.netMargin);
  s.fcfMarginNum = parseNum(s.fcfMargin);
  s.roeNum = parseNum(s.roe);
  s.roaNum = parseNum(s.roa);
  s.roicNum = parseNum(s.roic);
  s.currentRatioNum = parseNum(s.currentRatio);
  s.debtToEquityNum = parseNum(s.debtToEquity);
  s.evToEbitdaNum = parseNum(s.evToEbitda);
  s.ocfB = parseMarketCapB(s.operatingCashFlow);
  s.investingCfB = parseMarketCapB(s.investingCashFlow);
  s.financingCfB = parseMarketCapB(s.financingCashFlow);
  s.fcfB = parseMarketCapB(s.freeCashFlow);
  s.netIncomeB = parseMarketCapB(s.netIncome);
  s.netIncomeEstNtmB = parseMarketCapB(s.netIncomeEstimateNtm);
  s.fcfEstNtmB = parseMarketCapB(s.fcfEstimateNtm);
  s.netDebtB = parseMarketCapB(s.netDebt);
  s.totalDebtB = parseMarketCapB(s.totalDebt);
  s.cashB = parseMarketCapB(s.cashAndShortTerm);
  s.evB = parseMarketCapB(s.enterpriseValue);
  s.ebitdaB = parseMarketCapB(s.ebitda);
  s.epsNum = parseNum(s.epsDiluted);
  s.epsEstNum = parseNum(s.epsEstimateAnnual);
  s.bvpsNum = parseNum(s.bookValuePerShare);
  s.dpsNum = parseNum(s.dps);
  s.dpsNext12mNum = parseNum(s.dpsNext12m);
  s.divGrowthYoYNum = parseNum(s.divGrowthYoY);
  s.vol1mNum = parseNum(s.vol1m);
  s.relativeVolume1dNum = parseNum(s.relativeVolume1d);
  if (s.volume1dNum && s.priceNum && s.priceNum > 0) {
    const dvM = (s.volume1dNum * s.priceNum) / 1e6;
    s.dailyDollarVolumeM = dvM;
    s.dailyDollarVolume = dvM >= 1000 ? `$${(dvM / 1000).toFixed(2)}B` : dvM >= 1 ? `$${dvM.toFixed(1)}M` : `$${Math.round(dvM * 1000)}K`;
  }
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
interface ScreenerCsvPayload {
  rows: Record<string, string>[];
  sourceFile: string;
  fileDate?: string;
}

function parseCsvText(raw: string): Record<string, string>[] {
  const lines = raw.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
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

function loadLatestScreenerCsv(): ScreenerCsvPayload {
  // 1. Prefer the newest dated full merge in data/screener/tsx-YYYY-MM-DD.csv (163-col TradingView merge)
  const screenerDir = join(process.cwd(), 'data/screener');
  if (existsSync(screenerDir)) {
    const dated = readdirSync(screenerDir)
      .filter((f) => /^tsx-\d{4}-\d{2}-\d{2}\.csv$/i.test(f))
      .sort();
    if (dated.length > 0) {
      const latest = dated[dated.length - 1];
      const fileDate = latest.match(/(\d{4}-\d{2}-\d{2})/)?.[1];
      return {
        rows: parseCsvText(readFileSync(join(screenerDir, latest), 'utf8')),
        sourceFile: latest,
        fileDate,
      };
    }
  }
  // 2. Fallback to optional src/data/tsx-screener.csv
  const fallbackPath = join(process.cwd(), 'src/data/tsx-screener.csv');
  if (existsSync(fallbackPath)) {
    return {
      rows: parseCsvText(readFileSync(fallbackPath, 'utf8')),
      sourceFile: 'tsx-screener.csv',
    };
  }
  return { rows: [], sourceFile: 'none' };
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

  // 3. Full TSX screener CSV ingestion (auto-discovers latest data/screener/tsx-YYYY-MM-DD.csv,
  //    quality-gated: >= C$250M built, >= C$500M indexable; PR/WT/DB/USD-only classes skipped)
  const { rows: csvRows, sourceFile: csvSourceName, fileDate: csvFileDate } = loadLatestScreenerCsv();

  // Derive stable close date from matching sector frontmatter (never build-time new Date())
  const matchingSector = sectors.find((s) => s.data.screenerFile === csvSourceName);
  const newestSectorClose = sectors
    .map((s) => s.data.screenerCloseDate ?? s.data.screenerDate)
    .sort((a, b) => b.valueOf() - a.valueOf())[0];
  let csvAsOfDate =
    matchingSector?.data.screenerCloseDate ??
    matchingSector?.data.screenerDate ??
    (csvFileDate ? new Date(`${csvFileDate}T12:00:00Z`) : newestSectorClose ?? new Date('2026-12-24T12:00:00Z'));

  const metaPath = join(process.cwd(), 'src/data/tsx-screener.meta.json');
  if (!matchingSector && existsSync(metaPath)) {
    try {
      const meta = JSON.parse(readFileSync(metaPath, 'utf8')) as { closeDate?: string };
      if (meta.closeDate) csvAsOfDate = new Date(`${meta.closeDate}T12:00:00Z`);
    } catch {
      /* ignore malformed meta */
    }
  }

  const fmtPctCell = (raw?: string): string | undefined => {
    const v = cleanCell(raw);
    if (!v) return undefined;
    if (v.includes('%')) return v;
    const n = parseNum(v);
    if (n === undefined) return undefined;
    return `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;
  };
  const fmtYieldCell = (raw?: string): string | undefined => {
    const v = cleanCell(raw);
    if (!v) return undefined;
    if (v.includes('%')) return v;
    const n = parseNum(v);
    if (n === undefined || n <= 0) return undefined;
    return `${n.toFixed(2)}%`;
  };
  const fmtMultCell = (raw?: string): string | undefined => {
    const n = parseNum(cleanCell(raw));
    if (n === undefined || n <= 0) return undefined;
    return n.toFixed(1);
  };
  const fmtBillions = (raw?: string): string | undefined => {
    const n = parseNum(cleanCell(raw));
    if (n === undefined || !Number.isFinite(n)) return undefined;
    const sign = n < 0 ? '−' : '';
    const abs = Math.abs(n);
    if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(1)}B`;
    if (abs >= 1_000_000) return `${sign}$${Math.round(abs / 1_000_000)}M`;
    if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}K`;
    return undefined;
  };
  const cleanRating = (raw?: string): string | undefined => {
    const v = cleanCell(raw);
    if (!v || /^no rating$/i.test(v)) return undefined;
    return v;
  };
  const fmtSignedDollars = (raw?: string): string | undefined => {
    const n = parseNum(cleanCell(raw));
    if (n === undefined || !Number.isFinite(n)) return undefined;
    return `${n < 0 ? '−' : ''}$${Math.abs(n).toFixed(2)}`;
  };
  const fmtMarginPct = (raw?: string): string | undefined => {
    const n = parseNum(cleanCell(raw));
    if (n === undefined || !Number.isFinite(n)) return undefined;
    if (Math.abs(n) > 500) return undefined; // guard extreme denominator artifacts
    return `${n.toFixed(1)}%`;
  };
  const fmtRatio = (raw?: string): string | undefined => {
    const n = parseNum(cleanCell(raw));
    if (n === undefined || !Number.isFinite(n) || n < 0 || n > 1000) return undefined;
    return `${n.toFixed(2)}x`;
  };
  const fmtPosInt = (raw?: string): number | undefined => {
    const n = parseNum(cleanCell(raw));
    if (n === undefined || !Number.isFinite(n) || n < 1) return undefined;
    return Math.round(n);
  };

  for (const row of csvRows) {
    const tk = (row.symbol || row.Symbol || row.Ticker || '').replace(/^(TSX|TSE):/i, '').trim().toUpperCase();
    if (!tk) continue;
    // Skip preferreds, warrants, debentures, and USD duplicate .U share classes
    if (/\.(PR|WT|DB|U)(\.|$)/i.test(tk)) continue;

    const priceCurrency = (row['overview__Price - Currency'] || 'CAD').trim().toUpperCase();
    if (priceCurrency !== 'CAD') continue;

    const priceVal = parseNum(row['overview__Price'] || row.Price);
    const mcapB = parseMarketCapB(
      row['overview__Market capitalization'] || row['Market Capitalization'] || row.MarketCap || row['Market cap'],
    );
    if (!priceVal || priceVal <= 0 || !mcapB) continue;

    const existing = byTicker.get(tk);
    // Gate brand-new CSV-only rows to liquid issuers (>= C$250M; >= C$500M indexable)
    if (!existing && mcapB < 0.25) continue;

    const dpsVal = parseNum(
      cleanCell(row['dividends__Dividends per share, Annual'] || row['Dividends per Share (Annual)'] || row.DPS),
    );
    const dpsQVal = parseNum(cleanCell(row['dividends__Dividends per share, Quarterly']));
    const dpsNextVal = parseNum(cleanCell(row['forecasts__Dividends per share estimate, Next 12 months']));
    const targetVal = parseNum(cleanCell(row['Target 1Y'] || row.Target1Y || row['Analyst Target']));

    const hydrated: Partial<TsxStock> = {
      price: `$${priceVal.toFixed(2)}`,
      marketCap: mcapB >= 1 ? `$${mcapB.toFixed(1)}B` : `$${Math.round(mcapB * 1000)}M`,
      revenue: fmtBillions(row['income_statement__Total revenue, Trailing 12 months']) ?? cleanCell(row['Total Revenue (TTM)'] || row.Revenue),
      netIncome: fmtBillions(row['income_statement__Net income, Trailing 12 months']) ?? cleanCell(row['Net Income (TTM)'] || row.NetIncome),
      r1w: fmtPctCell(row['performance__Performance %, 1 week']),
      r1m: fmtPctCell(row['performance__Performance %, 1 month'] || row['Performance % 1M'] || row['1M']),
      r3m: fmtPctCell(row['performance__Performance %, 3 months']),
      r6m: fmtPctCell(row['performance__Performance %, 6 months']),
      rYtd: fmtPctCell(row['performance__Performance %, Year to date'] || row['Performance % YTD'] || row.YTD),
      r1y: fmtPctCell(row['performance__Performance %, 1 year'] || row['Performance % 1Y'] || row['1Y']),
      r5y: fmtPctCell(row['performance__Performance %, 5 years'] || row['Performance % 5Y'] || row['5Y']),
      r10y: fmtPctCell(row['performance__Performance %, 10 years']),
      rAllTime: fmtPctCell(row['performance__Performance %, All Time']),
      pe: fmtMultCell(row['valuation__Price to earnings ratio'] || row['overview__Price to earnings ratio'] || row['Price to Earnings Ratio (TTM)'] || row.PE),
      fwdPe: fmtMultCell(row['forecasts__Price to earnings ratio forward'] || row['Forward P/E'] || row.FwdPE),
      peg: fmtMultCell(row['valuation__Price to earning to growth, Trailing 12 months']),
      ps: fmtMultCell(row['valuation__Price to sales ratio'] || row['Price to Sales (FY)'] || row.PS),
      pb: fmtMultCell(row['valuation__Price to book ratio'] || row['Price to Book Ratio'] || row.PB),
      pfcf: fmtMultCell(row['valuation__Price to free cash flow ratio'] || row['Price to Free Cash Flow (TTM)'] || row.PFCF),
      dps: dpsVal && dpsVal > 0 ? `$${dpsVal.toFixed(2)}` : undefined,
      yieldPct: fmtYieldCell(
        row['dividends__Dividend yield % (indicated)'] ||
          row['Dividend Yield Forward'] ||
          row['dividends__Dividend yield %, Trailing 12 months'] ||
          row.Yield,
      ),
      payoutPct: fmtYieldCell(row['dividends__Dividend payout ratio %, Trailing 12 months'] || row['Payout Ratio (TTM)'] || row.Payout),
      rating: cleanRating(row['overview__Analyst rating'] || row['Analyst Rating'] || row.Rating),
      target1y: targetVal && targetVal > 0 ? `$${targetVal.toFixed(2)}` : undefined,
      upsidePct:
        targetVal && targetVal > 0
          ? `${(((targetVal - priceVal) / priceVal) * 100 >= 0 ? '+' : '')}${(((targetVal - priceVal) / priceVal) * 100).toFixed(1)}%`
          : undefined,
      analysts: cleanCell(row.Analysts),

      // Deep 3-statement fundamentals
      fiscalPeriod: cleanCell(row['income_statement__Recent fiscal period, Current'] || row['balance_sheet__Recent fiscal period, Current']),
      fiscalPeriodEnd: cleanCell(row['income_statement__Fiscal period end date, Current'] || row['balance_sheet__Fiscal period end date, Current']),
      revenueGrowthYoY: fmtPctCell(row['income_statement__Revenue growth %, TTM YoY']),
      grossProfit: fmtBillions(row['income_statement__Gross profit, Trailing 12 months']),
      operatingIncome: fmtBillions(row['income_statement__Operating income, Trailing 12 months']),
      ebitda: fmtBillions(row['income_statement__EBITDA, Trailing 12 months']),
      epsDiluted: fmtSignedDollars(row['income_statement__Earnings per share diluted, Trailing 12 months'] || row['overview__Earnings per share diluted, Trailing 12 months']),
      epsGrowthYoY: fmtPctCell(row['income_statement__Earnings per share diluted growth %, TTM YoY']),
      epsEstimateAnnual: fmtSignedDollars(row['forecasts__Earnings per share estimate, Annual']),

      grossMargin: fmtMarginPct(row['profitability__Gross margin %, Trailing 12 months']),
      operatingMargin: fmtMarginPct(row['profitability__Operating margin %, Trailing 12 months']),
      pretaxMargin: fmtMarginPct(row['profitability__Pretax margin %, Trailing 12 months']),
      netMargin: fmtMarginPct(row['profitability__Net margin %, Trailing 12 months']),
      fcfMargin: fmtMarginPct(row['profitability__Free cash flow margin %, Trailing 12 months']),
      roe: fmtMarginPct(row['profitability__Return on equity %, Trailing 12 months']),
      roa: fmtMarginPct(row['profitability__Return on assets %, Trailing 12 months']),
      roic: fmtMarginPct(row['profitability__Return on invested capital %, Trailing 12 months']),

      totalAssets: fmtBillions(row['balance_sheet__Total assets, Quarterly']),
      totalLiabilities: fmtBillions(row['balance_sheet__Total liabilities, Quarterly']),
      totalEquity: fmtBillions(row['balance_sheet__Total equity, Quarterly']),
      cashAndShortTerm: fmtBillions(row['balance_sheet__Cash and short-term investments, Quarterly']),
      totalDebt: fmtBillions(row['balance_sheet__Total debt, Quarterly']),
      netDebt: fmtBillions(row['balance_sheet__Net debt, Quarterly']),
      currentRatio: fmtRatio(row['balance_sheet__Current ratio, Quarterly']),
      quickRatio: fmtRatio(row['balance_sheet__Quick ratio, Quarterly']),
      debtToEquity: fmtRatio(row['balance_sheet__Debt to equity ratio, Quarterly']),
      cashToDebt: fmtRatio(row['balance_sheet__Cash to debt ratio, Quarterly']),
      bookValuePerShare: fmtSignedDollars(row['per_share__Book value per share, Quarterly']),
      cashPerShare: fmtSignedDollars(row['per_share__Cash per share, Quarterly']),
      revenuePerShare: fmtSignedDollars(row['per_share__Revenue per share, Trailing 12 months']),
      ebitdaPerShare: fmtSignedDollars(row['per_share__EBITDA per share, Trailing 12 months']),
      totalDebtPerShare: fmtSignedDollars(row['per_share__Total debt per share, Quarterly']),

      operatingCashFlow: fmtBillions(row['cash_flow__Cash flow from operating activities, Trailing 12 months']),
      investingCashFlow: fmtBillions(row['cash_flow__Cash flow from investing activities, Trailing 12 months']),
      financingCashFlow: fmtBillions(row['cash_flow__Cash flow from financing activities, Trailing 12 months']),
      capex: fmtBillions(row['cash_flow__Capital expenditures, Trailing 12 months']),
      freeCashFlow: fmtBillions(row['cash_flow__Free cash flow, Trailing 12 months']),
      ocfPerShare: fmtSignedDollars(row['per_share__Operating cash flow per share, Trailing 12 months']),
      fcfPerShare: fmtSignedDollars(row['per_share__Free cash flow per share, Trailing 12 months']),

      netIncomeEstimateNtm: fmtBillions(row['forecasts__Net income estimate, Next 12 months']),
      fcfEstimateNtm: fmtBillions(row['forecasts__Free cash flow estimate, Next 12 months']),
      volume1d: (() => {
        const v = parseNum(cleanCell(row['overview__Volume, 1 day']));
        if (v === undefined || v <= 0) return undefined;
        return v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(0)}K` : `${Math.round(v)}`;
      })(),
      volume1dNum: (() => {
        const v = parseNum(cleanCell(row['overview__Volume, 1 day']));
        return v !== undefined && v > 0 ? v : undefined;
      })(),
      relativeVolume1d: fmtRatio(row['overview__Relative volume, 1 day']),

      enterpriseValue: fmtBillions(row['valuation__Enterprise value']),
      evToRevenue: fmtMultCell(row['valuation__Enterprise value to revenue ratio, Trailing 12 months']),
      evToEbit: fmtMultCell(row['valuation__Enterprise value to EBIT ratio, Trailing 12 months']),
      evToEbitda: fmtMultCell(row['valuation__Enterprise value to EBITDA ratio, Trailing 12 months']),
      priceToCashFlow: fmtMultCell(row['valuation__Price to cash flow ratio']),
      priceToCash: fmtMultCell(row['valuation__Price to cash ratio']),

      dpsQuarterly: dpsQVal && dpsQVal > 0 ? `$${dpsQVal.toFixed(2)}` : undefined,
      dpsNext12m: dpsNextVal && dpsNextVal > 0 ? `$${dpsNextVal.toFixed(2)}` : undefined,
      trailingYieldPct: fmtYieldCell(row['dividends__Dividend yield %, Trailing 12 months']),
      divGrowthYoY: fmtPctCell(row['dividends__Dividends per share growth %, Annual YoY']),
      divPayoutYears: fmtPosInt(row['dividends__Continuous dividend payout']),
      divGrowthYears: fmtPosInt(row['dividends__Continuous dividend growth']),

      vol1w: fmtYieldCell(row['performance__Volatility, 1 week']),
      vol1m: fmtYieldCell(row['performance__Volatility, 1 month']),
      dayChangePct: fmtPctCell(row['overview__Price change %, 1 day']),
    };

    if (existing) {
      if (!existing.hasFullScreener) {
        // Brief-only stocks not in the 12 sector peer tables: refresh live metrics when CSV is newer
        const csvIsNewer = csvAsOfDate > existing.asOfDate;
        existing.hasFullScreener = true;
        existing.screenerFile = csvSourceName;
        if (csvIsNewer) existing.asOfDate = csvAsOfDate;
        for (const [k, v] of Object.entries(hydrated)) {
          if (v !== undefined && (csvIsNewer || (existing as unknown as Record<string, unknown>)[k] === undefined)) {
            (existing as unknown as Record<string, unknown>)[k] = v;
          }
        }
        // Keep brief-sourced 1Y target upside math consistent if price refreshed without a CSV target
        if (csvIsNewer && !hydrated.target1y && existing.target1y) {
          const tNum = parseNum(existing.target1y);
          if (tNum && tNum > 0 && priceVal > 0) {
            const up = ((tNum - priceVal) / priceVal) * 100;
            existing.upsidePct = `${up >= 0 ? '+' : ''}${up.toFixed(1)}%`;
          }
        }
      } else {
        // Sector-table leaders: preserve curated peer-table numbers, backfill deep 3-statement fields
        for (const [k, v] of Object.entries(hydrated)) {
          if (v !== undefined && (existing as unknown as Record<string, unknown>)[k] === undefined) {
            (existing as unknown as Record<string, unknown>)[k] = v;
          }
        }
      }
      continue;
    }

    const company = (
      row['overview__Description'] ||
      row['valuation__Description'] ||
      row.Description ||
      row.Name ||
      row.Company ||
      tk
    ).trim();
    const rowDate = cleanCell(row.CloseDate || row.AsOfDate);
    const stock: TsxStock = {
      ticker: tk,
      slug: tickerToSlug(tk),
      company,
      market: 'TSX',
      sectorName: cleanCell(row['overview__Sector'] || row.Sector) || 'TSX Equities',
      asOfDate: rowDate ? new Date(`${rowDate}T12:00:00Z`) : csvAsOfDate,
      screenerFile: csvSourceName,
      hasFullScreener: true,
      indexable: mcapB >= 0.5, // stricter indexation threshold (>= C$500M) for CSV-only hubs
      ...hydrated,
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
