/**
 * Canadian-Owned US Stock & ETF Bridge (P2 Section 4.4 Phase A).
 *
 * Covers the top 50 US stocks & US-listed ETFs most heavily held by Canadian DIY investors,
 * differentiated with Canadian-specific mechanics:
 *  - RRSP vs. TFSA vs. FHSA 15% US dividend withholding tax (Canada-US Tax Treaty Art. XXI)
 *  - CAD-Hedged CIBC CDR availability & hedge-cost tradeoff vs. direct USD listing
 *  - Nearest Canadian-listed ETF alternative & Norbert's Gambit / FX guidance
 *  - Optional drop-in CSV screener enrichment at src/data/us-screener.csv (zero invented prices!)
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type DividendTier = 'none' | 'low' | 'moderate' | 'high';

export interface UsSecuritySpec {
  ticker: string;
  company: string;
  exchange: 'NASDAQ' | 'NYSE' | 'NYSE Arca';
  kind: 'Stock' | 'ETF';
  category: string;
  /** CIBC CAD-Hedged CDR ticker in Canada when available (e.g. 'NVDA', 'GOOG', 'BRK', 'VISA'). */
  cdrTicker?: string;
  /** Nearest Canadian-listed ETF alternative (e.g. 'VFV / VSP' for VOO). */
  canadianEtfAlt?: string;
  /** Published US ETF expense ratio when kind === 'ETF' (verified). */
  expenseRatio?: string;
  /** Dividend profile for Canadian 15% US withholding tax guidance. */
  dividendTier: DividendTier;
  summary: string;
  canadianAngle: string;
}

export interface UsSecurity extends UsSecuritySpec {
  slug: string;
  asOfDate: Date;
  // Optional live screener metrics hydrated automatically when src/data/us-screener.csv is present
  priceUsd?: string;
  marketCapUsd?: string;
  pe?: string;
  fwdPe?: string;
  yieldPct?: string;
  r1y?: string;
}

export function usTickerToSlug(ticker: string): string {
  return ticker.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const DEFAULT_AS_OF = new Date('2026-12-29T12:00:00Z');

export const US_BRIDGE_SPECS: UsSecuritySpec[] = [
  // --- US Mega-Cap Tech & AI (12) ---
  {
    ticker: 'NVDA',
    company: 'NVIDIA Corporation',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'NVDA',
    canadianEtfAlt: 'XQQ / QQC / TEC',
    dividendTier: 'low',
    summary: 'Global leader in AI data-centre GPUs, accelerated computing platforms, and CUDA software.',
    canadianAngle: 'With a token dividend yield (<0.1%), 15% US withholding tax in a TFSA is practically zero — making TFSA tax-free upside the primary draw for Canadian NVDA buyers.',
  },
  {
    ticker: 'AAPL',
    company: 'Apple Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'AAPL',
    canadianEtfAlt: 'VFV / XQQ / TEC',
    dividendTier: 'low',
    summary: 'Consumer ecosystem giant spanning iPhone, Mac, wearables, and high-margin recurring Services.',
    canadianAngle: 'Apple’s dividend yield is modest (~0.4%–0.6%), so TFSA withholding drag is tiny (~0.07%/yr); long-term holders often prefer USD shares over the CAD-hedged CDR to avoid ~0.60%/yr FX hedge drag.',
  },
  {
    ticker: 'MSFT',
    company: 'Microsoft Corporation',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'MSFT',
    canadianEtfAlt: 'VFV / XQQ / TEC',
    dividendTier: 'low',
    summary: 'Enterprise software and Azure cloud leader integrating AI copilots across Office 365 and developer tools.',
    canadianAngle: 'A low-yield dividend grower (~0.7%–0.8%); RRSP eliminates the small 15% US withholding tax, while TFSA shields capital gains tax-free with negligible annual dividend drag.',
  },
  {
    ticker: 'AMZN',
    company: 'Amazon.com, Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'AMZN',
    canadianEtfAlt: 'VFV / XQQ / TEC',
    dividendTier: 'none',
    summary: 'E-commerce logistics powerhouse, AWS cloud computing leader, and fast-growing digital advertising business.',
    canadianAngle: 'Because Amazon pays no dividend, Canadian investors face 0% US withholding tax inside a TFSA, FHSA, or RRSP — making a TFSA ideal for uncapped tax-free compounding.',
  },
  {
    ticker: 'META',
    company: 'Meta Platforms, Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'META',
    canadianEtfAlt: 'VFV / XQQ / TEC',
    dividendTier: 'low',
    summary: 'Digital advertising leader across Facebook, Instagram, and WhatsApp investing heavily in AI infrastructure.',
    canadianAngle: 'Meta initiated a small dividend (<0.5% yield), so TFSA withholding tax drag is minimal; check USD conversion costs vs. the META CDR hedge spread before choosing a listing.',
  },
  {
    ticker: 'GOOGL',
    company: 'Alphabet Inc. (Class A)',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'GOOG',
    canadianEtfAlt: 'VFV / XQQ / TEC',
    dividendTier: 'low',
    summary: 'Parent company of Google Search, YouTube, Android, Google Cloud, and DeepMind AI.',
    canadianAngle: 'Alphabet’s small dividend (~0.4%–0.5%) creates minimal TFSA withholding drag; note that CIBC’s Canadian CDR trades under GOOG (tracking Class C shares) rather than GOOGL.',
  },
  {
    ticker: 'TSLA',
    company: 'Tesla, Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'TSLA',
    canadianEtfAlt: 'VFV / XQQ',
    dividendTier: 'none',
    summary: 'Electric vehicle, grid-scale energy storage, and autonomous driving / robotics company.',
    canadianAngle: 'Tesla pays no dividend, meaning 0% US withholding tax in a TFSA or FHSA — but high volatility creates permanent TFSA room loss if sold at a loss.',
  },
  {
    ticker: 'AVGO',
    company: 'Broadcom Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'AVGO',
    canadianEtfAlt: 'XQQ / QQC / TEC',
    dividendTier: 'moderate',
    summary: 'Custom AI silicon, networking semiconductors, and VMware enterprise infrastructure software leader.',
    canadianAngle: 'Broadcom pairs AI growth with a meaningful dividend growth record; holding USD shares directly in an RRSP eliminates the 15% US withholding tax on its quarterly payouts.',
  },
  {
    ticker: 'AMD',
    company: 'Advanced Micro Devices, Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'AMD',
    canadianEtfAlt: 'XQQ / QQC / TEC',
    dividendTier: 'none',
    summary: 'High-performance CPUs (EPYC, Ryzen) and data-centre AI accelerators (Instinct).',
    canadianAngle: 'AMD pays no dividend, so Canadian investors pay zero US dividend withholding tax in a TFSA, RRSP, or FHSA.',
  },
  {
    ticker: 'NFLX',
    company: 'Netflix, Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'NFLX',
    canadianEtfAlt: 'VFV / XQQ',
    dividendTier: 'none',
    summary: 'Global streaming entertainment leader scaling ad-supported tiers and live sports content.',
    canadianAngle: 'Pays zero dividend — 0% US withholding tax in a TFSA. The NFLX CDR allows smaller CAD purchases without USD conversion.',
  },
  {
    ticker: 'ORCL',
    company: 'Oracle Corporation',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'ORAC',
    canadianEtfAlt: 'VFV / TEC',
    dividendTier: 'low',
    summary: 'Enterprise database incumbent and fast-expanding Oracle Cloud Infrastructure (OCI) AI data-centre provider.',
    canadianAngle: 'Note CIBC’s Canadian CDR ticker is ORAC (not ORCL). Low dividend yield keeps TFSA withholding drag small.',
  },
  {
    ticker: 'PLTR',
    company: 'Palantir Technologies Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Mega-Cap Tech & AI',
    cdrTicker: 'PLTR',
    canadianEtfAlt: 'VFV / XQQ / TEC',
    dividendTier: 'none',
    summary: 'Enterprise and defence AI software platform provider (Foundry, Gotham, AIP).',
    canadianAngle: 'Zero dividend means 0% US withholding tax in a TFSA; high valuation volatility makes position sizing critical inside registered accounts where capital losses cannot be claimed.',
  },

  // --- Top US ETFs Popular in Canada (8) ---
  {
    ticker: 'VOO',
    company: 'Vanguard S&P 500 ETF',
    exchange: 'NYSE Arca',
    kind: 'ETF',
    category: 'US-Listed ETFs Popular in Canada',
    canadianEtfAlt: 'VFV (unhedged) / VSP (CAD-hedged)',
    expenseRatio: '0.03%',
    dividendTier: 'moderate',
    summary: 'Ultra-low-cost US-listed ETF tracking the S&P 500 Index for a 0.03% expense ratio.',
    canadianAngle: 'Canada’s #1 RRSP optimization play: holding VOO directly in an RRSP saves both 0.06%/yr in MER vs. VFV (0.03% vs. 0.09%) and the entire 15% US dividend withholding tax.',
  },
  {
    ticker: 'VTI',
    company: 'Vanguard Total Stock Market ETF',
    exchange: 'NYSE Arca',
    kind: 'ETF',
    category: 'US-Listed ETFs Popular in Canada',
    canadianEtfAlt: 'VUN (TSX CAD unhedged)',
    expenseRatio: '0.03%',
    dividendTier: 'moderate',
    summary: 'Total US equity market ETF owning ~3,600+ large-, mid-, and small-cap US companies for 0.03%.',
    canadianAngle: 'Inside an RRSP, VTI eliminates the 15% US dividend withholding tax and undercuts Canadian-listed VUN (0.17% MER) by 0.14%/yr.',
  },
  {
    ticker: 'QQQ',
    company: 'Invesco QQQ Trust (Nasdaq-100)',
    exchange: 'NASDAQ',
    kind: 'ETF',
    category: 'US-Listed ETFs Popular in Canada',
    canadianEtfAlt: 'QQC (unhedged) / XQQ (CAD-hedged)',
    expenseRatio: '0.20%',
    dividendTier: 'low',
    summary: 'Flagship ETF tracking the 100 largest non-financial companies listed on the Nasdaq exchange.',
    canadianAngle: 'For buy-and-hold Canadians with USD in an RRSP, QQQM (0.15% ER) holds the identical index for 0.05%/yr less; in CAD, QQC (0.21% MER) beats CAD-hedged XQQ (0.39% MER) on fees.',
  },
  {
    ticker: 'QQQM',
    company: 'Invesco NASDAQ 100 ETF',
    exchange: 'NASDAQ',
    kind: 'ETF',
    category: 'US-Listed ETFs Popular in Canada',
    canadianEtfAlt: 'QQC (unhedged) / XQQ (CAD-hedged)',
    expenseRatio: '0.15%',
    dividendTier: 'low',
    summary: 'Lower-cost buy-and-hold sibling to QQQ tracking the exact same Nasdaq-100 Index for 0.15%.',
    canadianAngle: 'Better long-term USD choice than QQQ for Canadian RRSP investors; 0% US withholding tax in an RRSP under Canada–US Tax Treaty Article XXI.',
  },
  {
    ticker: 'SPY',
    company: 'SPDR S&P 500 ETF Trust',
    exchange: 'NYSE Arca',
    kind: 'ETF',
    category: 'US-Listed ETFs Popular in Canada',
    canadianEtfAlt: 'VFV / ZSP / XUS',
    expenseRatio: '0.0945%',
    dividendTier: 'moderate',
    summary: 'World’s most liquid S&P 500 ETF and benchmark options-trading vehicle.',
    canadianAngle: 'Canadian buy-and-hold investors generally prefer VOO (0.03% ER) over SPY (0.0945% ER) inside an RRSP unless actively trading SPY options.',
  },
  {
    ticker: 'SCHD',
    company: 'Schwab U.S. Dividend Equity ETF',
    exchange: 'NYSE Arca',
    kind: 'ETF',
    category: 'US-Listed ETFs Popular in Canada',
    canadianEtfAlt: 'No direct CAD clone (see VGG / ZDY / XDU)',
    expenseRatio: '0.06%',
    dividendTier: 'high',
    summary: 'Tracks the Dow Jones U.S. Dividend 100 Index — 100 high-quality US dividend payers screened for cash flow, ROE, and 10-year payout records (0.06% ER).',
    canadianAngle: 'Strongly favors an RRSP for Canadians: with a ~3%+ dividend yield, avoiding the 15% US withholding tax in an RRSP saves ~0.45%–0.50% per year vs. holding SCHD in a TFSA or FHSA.',
  },
  {
    ticker: 'VIG',
    company: 'Vanguard Dividend Appreciation ETF',
    exchange: 'NYSE Arca',
    kind: 'ETF',
    category: 'US-Listed ETFs Popular in Canada',
    canadianEtfAlt: 'VGG (TSX CAD unhedged)',
    expenseRatio: '0.04%',
    dividendTier: 'moderate',
    summary: 'Tracks US companies with 10+ consecutive years of annual dividend increases (0.04% ER).',
    canadianAngle: 'Holding VIG in USD inside an RRSP avoids the 15% US withholding tax and saves materially on MER compared with Canadian-wrapped VGG.',
  },
  {
    ticker: 'VYM',
    company: 'Vanguard High Dividend Yield ETF',
    exchange: 'NYSE Arca',
    kind: 'ETF',
    category: 'US-Listed ETFs Popular in Canada',
    canadianEtfAlt: 'ZDY / XHD (Canadian-listed US dividend ETFs)',
    expenseRatio: '0.04%',
    dividendTier: 'high',
    summary: 'Broad market-cap-weighted basket of ~500+ above-average-yielding US dividend stocks for 0.04%.',
    canadianAngle: 'Best held inside an RRSP to eliminate the 15% US dividend withholding tax on its quarterly income stream.',
  },

  // --- US Financials, Payments & Compounders (8) ---
  {
    ticker: 'BRK.B',
    company: 'Berkshire Hathaway Inc. (Class B)',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Financials & Compounders',
    cdrTicker: 'BRK',
    canadianEtfAlt: 'VFV / XUS',
    dividendTier: 'none',
    summary: 'Diversified insurance, railroad (BNSF), utility, energy, and equity conglomerate built by Warren Buffett.',
    canadianAngle: 'One of the most tax-efficient US holdings for Canadians: zero dividend means 0% US withholding tax in a TFSA, FHSA, or non-registered account — and no annual taxable income until you sell.',
  },
  {
    ticker: 'JPM',
    company: 'JPMorgan Chase & Co.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Financials & Compounders',
    cdrTicker: 'JPM',
    canadianEtfAlt: 'VFV / ZUB',
    dividendTier: 'moderate',
    summary: 'Largest US money-centre bank across consumer banking, investment banking, and asset management.',
    canadianAngle: 'Unlike Canada’s Big Six banks (RY, TD, NA), JPM dividends do NOT receive the Canadian Eligible Dividend Tax Credit in taxable accounts — hold in an RRSP to waive 15% US WHT.',
  },
  {
    ticker: 'V',
    company: 'Visa Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Financials & Compounders',
    cdrTicker: 'VISA',
    canadianEtfAlt: 'VFV',
    dividendTier: 'low',
    summary: 'Global digital payments network earning toll-booth volume fees with ~65%+ operating margins.',
    canadianAngle: 'Note CIBC’s Canadian CDR trades under ticker VISA (not V). Low dividend yield (~0.7%) keeps TFSA withholding drag minor.',
  },
  {
    ticker: 'MA',
    company: 'Mastercard Incorporated',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Financials & Compounders',
    cdrTicker: 'MA',
    canadianEtfAlt: 'VFV',
    dividendTier: 'low',
    summary: 'Global payments processing and value-added cybersecurity/analytics network.',
    canadianAngle: 'Low dividend yield (<0.7%) makes TFSA withholding drag minimal while sheltering long-term capital gains tax-free.',
  },
  {
    ticker: 'BAC',
    company: 'Bank of America Corporation',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Financials & Compounders',
    cdrTicker: 'BAC',
    canadianEtfAlt: 'VFV / ZUB',
    dividendTier: 'moderate',
    summary: 'Major US consumer, Merrill wealth management, and commercial banking franchise.',
    canadianAngle: 'Moderate US dividend (~2%+); an RRSP avoids the 15% US withholding tax that applies inside a TFSA or FHSA.',
  },
  {
    ticker: 'GS',
    company: 'The Goldman Sachs Group, Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Financials & Compounders',
    cdrTicker: 'GS',
    canadianEtfAlt: 'VFV / ZUB',
    dividendTier: 'moderate',
    summary: 'Global investment banking, institutional trading, and asset/wealth management leader.',
    canadianAngle: 'US-source dividend does not qualify for the Canadian DTC; RRSP protects dividends from 15% US withholding.',
  },
  {
    ticker: 'AXP',
    company: 'American Express Company',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Financials & Compounders',
    cdrTicker: 'AXP',
    canadianEtfAlt: 'VFV',
    dividendTier: 'low',
    summary: 'Closed-loop premium credit card, travel, and commercial payments network.',
    canadianAngle: 'Available in CAD via CIBC’s AXP CDR; modest dividend yield keeps TFSA withholding drag low.',
  },
  {
    ticker: 'BLK',
    company: 'BlackRock, Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Financials & Compounders',
    cdrTicker: 'BLK',
    canadianEtfAlt: 'VFV',
    dividendTier: 'moderate',
    summary: 'World’s largest asset manager, parent of iShares ETFs (including XEQT, XIC, and XIU in Canada) and Aladdin.',
    canadianAngle: 'Pays a ~2% US dividend — RRSP eliminates the 15% US withholding tax on quarterly payouts.',
  },

  // --- US Consumer, Retail & Industrial Leaders (10) ---
  {
    ticker: 'COST',
    company: 'Costco Wholesale Corporation',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'COST',
    canadianEtfAlt: 'VFV / XQQ',
    dividendTier: 'low',
    summary: 'Membership warehouse club with high renewal rates, private-label scale (Kirkland), and strong Canadian footprint.',
    canadianAngle: 'Low regular dividend yield (~0.5%) keeps TFSA withholding minimal — note that Costco’s occasional large special dividends also face 15% US WHT in a TFSA (0% in an RRSP).',
  },
  {
    ticker: 'WMT',
    company: 'Walmart Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'WMT',
    canadianEtfAlt: 'VFV',
    dividendTier: 'low',
    summary: 'Global omnichannel grocery, retail, e-commerce, and retail-media powerhouse.',
    canadianAngle: 'Defensive consumer staple with a ~1% US dividend; RRSP waives 15% WHT, while TFSA works cleanly if you expect mostly capital appreciation.',
  },
  {
    ticker: 'HD',
    company: 'The Home Depot, Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'HD',
    canadianEtfAlt: 'VFV',
    dividendTier: 'moderate',
    summary: 'North America’s largest home-improvement retailer serving DIY and professional contractors.',
    canadianAngle: 'With a ~2.2%–2.5% dividend yield, holding HD in an RRSP avoids ~0.35%/yr of unrecoverable US withholding drag.',
  },
  {
    ticker: 'MCD',
    company: 'McDonald’s Corporation',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'MCD',
    canadianEtfAlt: 'VFV',
    dividendTier: 'moderate',
    summary: 'Global franchised quick-service restaurant and real-estate royalty business.',
    canadianAngle: 'Reliable US dividend grower (~2.3%+ yield); RRSP is the cleanest Canadian shelter for zero US withholding tax.',
  },
  {
    ticker: 'KO',
    company: 'The Coca-Cola Company',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'KO',
    canadianEtfAlt: 'VFV / SCHD',
    dividendTier: 'high',
    summary: 'Global beverage concentrate icon and 60+ year US Dividend King.',
    canadianAngle: 'High-priority RRSP candidate for Canadians: ~3% yield suffers a meaningful 15% permanent withholding haircut inside a TFSA or FHSA.',
  },
  {
    ticker: 'PEP',
    company: 'PepsiCo, Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'PEP',
    canadianEtfAlt: 'VFV / SCHD',
    dividendTier: 'high',
    summary: 'Global snacking (Frito-Lay, Quaker) and beverage conglomerate.',
    canadianAngle: 'With a ~3%+ dividend yield, RRSP placement protects the full quarterly US payout from 15% IRS withholding.',
  },
  {
    ticker: 'PG',
    company: 'The Procter & Gamble Company',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'PG',
    canadianEtfAlt: 'VFV / SCHD',
    dividendTier: 'moderate',
    summary: 'Household staples leader behind Tide, Pampers, Gillette, and Crest.',
    canadianAngle: 'Defensive US dividend payer (~2.4%+ yield) — best held in an RRSP to preserve the full dividend.',
  },
  {
    ticker: 'DIS',
    company: 'The Walt Disney Company',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'DIS',
    canadianEtfAlt: 'VFV',
    dividendTier: 'low',
    summary: 'Theme parks, cruise lines, film studios, ESPN, and Disney+ streaming ecosystem.',
    canadianAngle: 'Modest semi-annual dividend (~0.8%–1%); available in CAD via the DIS CDR or direct USD NYSE shares.',
  },
  {
    ticker: 'NKE',
    company: 'NIKE, Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'NKE',
    canadianEtfAlt: 'VFV',
    dividendTier: 'moderate',
    summary: 'Global athletic footwear, apparel, and Jordan brand leader.',
    canadianAngle: 'Moderate US dividend (~2% yield); RRSP eliminates 15% US withholding tax on quarterly payouts.',
  },
  {
    ticker: 'SBUX',
    company: 'Starbucks Corporation',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Consumer & Retail Leaders',
    cdrTicker: 'SBUX',
    canadianEtfAlt: 'VFV',
    dividendTier: 'moderate',
    summary: 'Global specialty coffee chain and consumer-packaged beverage brand.',
    canadianAngle: 'With a ~2.4%+ dividend yield, holding SBUX in an RRSP avoids the 15% US withholding drag seen in a TFSA.',
  },

  // --- US Healthcare, Energy & Enterprise Leaders (12) ---
  {
    ticker: 'LLY',
    company: 'Eli Lilly and Company',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'LLY',
    canadianEtfAlt: 'VFV / XLV',
    dividendTier: 'low',
    summary: 'Pharmaceutical innovator leading GLP-1 metabolic therapies (Mounjaro, Zepbound) and oncology.',
    canadianAngle: 'Low dividend yield (<0.8%) makes TFSA withholding drag minor while shielding high-growth upside tax-free; LLY CDR offers fractional CAD access to a high-priced USD share.',
  },
  {
    ticker: 'UNH',
    company: 'UnitedHealth Group Incorporated',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'UNH',
    canadianEtfAlt: 'VFV',
    dividendTier: 'moderate',
    summary: 'Largest US health insurer and Optum health-services/pharmacy platform.',
    canadianAngle: 'Moderate dividend (~1.6%–2%+); RRSP saves 15% US WHT on payouts while USD shares avoid CDR hedge spread.',
  },
  {
    ticker: 'JNJ',
    company: 'Johnson & Johnson',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'JNJ',
    canadianEtfAlt: 'VFV / SCHD',
    dividendTier: 'high',
    summary: 'Diversified pharmaceutical and MedTech giant with 60+ consecutive years of dividend increases.',
    canadianAngle: 'Classic RRSP holding for Canadian dividend investors: ~3%+ yield avoids 15% US withholding tax inside an RRSP.',
  },
  {
    ticker: 'ABBV',
    company: 'AbbVie Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'ABBV',
    canadianEtfAlt: 'VFV / SCHD',
    dividendTier: 'high',
    summary: 'Biopharma leader in immunology (Skyrizi, Rinvoq), aesthetics, and neuroscience.',
    canadianAngle: 'High US dividend payer (~3.2%+ yield) — strong candidate for RRSP placement over TFSA to save 15% US WHT.',
  },
  {
    ticker: 'PFE',
    company: 'Pfizer Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'PFE',
    canadianEtfAlt: 'VFV / SCHD',
    dividendTier: 'high',
    summary: 'Global pharmaceutical company spanning oncology (Seagen), vaccines, and primary care.',
    canadianAngle: 'High dividend yield (~5%–6%+) makes RRSP placement critical: 15% US withholding in a TFSA cuts annual yield by ~0.75%–0.90%/yr.',
  },
  {
    ticker: 'MRK',
    company: 'Merck & Co., Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'MRK',
    canadianEtfAlt: 'VFV / SCHD',
    dividendTier: 'high',
    summary: 'Biopharmaceutical leader anchored by oncology immunotherapy Keytruda and vaccines.',
    canadianAngle: 'Pays a ~3%+ US dividend; RRSP waives the 15% US withholding tax automatically.',
  },
  {
    ticker: 'XOM',
    company: 'Exxon Mobil Corporation',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'XOM',
    canadianEtfAlt: 'VFV / XLE',
    dividendTier: 'high',
    summary: 'Largest US integrated oil, LNG, refining, and chemicals supermajor (40+ year dividend grower).',
    canadianAngle: 'Compare against TSX peers CNQ and SU (which qualify for the Canadian Eligible Dividend Tax Credit in taxable accounts). Hold XOM in an RRSP to eliminate 15% US WHT.',
  },
  {
    ticker: 'CVX',
    company: 'Chevron Corporation',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'CVX',
    canadianEtfAlt: 'VFV / SCHD',
    dividendTier: 'high',
    summary: 'Integrated global energy major with strong Permian Basin, LNG, and shareholder-return focus.',
    canadianAngle: 'High US dividend (~4%+) loses ~0.60%/yr to IRS withholding in a TFSA — hold USD CVX shares inside an RRSP.',
  },
  {
    ticker: 'CRM',
    company: 'Salesforce, Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'CRM',
    canadianEtfAlt: 'VFV / TEC',
    dividendTier: 'low',
    summary: 'Enterprise CRM, cloud data, Slack, and Agentforce AI software leader.',
    canadianAngle: 'Small dividend (~0.5% yield) keeps TFSA withholding drag negligible.',
  },
  {
    ticker: 'CSCO',
    company: 'Cisco Systems, Inc.',
    exchange: 'NASDAQ',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'CSCO',
    canadianEtfAlt: 'VFV / SCHD',
    dividendTier: 'high',
    summary: 'Enterprise networking hardware, AI data-centre switching, and Splunk cybersecurity software provider.',
    canadianAngle: 'Pays a ~2.5%–3% US dividend; RRSP waives 15% US withholding tax compared with a TFSA or FHSA.',
  },
  {
    ticker: 'IBM',
    company: 'International Business Machines Corp.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'IBM',
    canadianEtfAlt: 'VFV',
    dividendTier: 'high',
    summary: 'Hybrid cloud (Red Hat), enterprise consulting, mainframe infrastructure, and AI software provider.',
    canadianAngle: 'High-yielding US tech payer (~2.5%–3%+); RRSP placement preserves the full quarterly dividend free of 15% US WHT.',
  },
  {
    ticker: 'UBER',
    company: 'Uber Technologies, Inc.',
    exchange: 'NYSE',
    kind: 'Stock',
    category: 'US Healthcare & Energy Leaders',
    cdrTicker: 'UBER',
    canadianEtfAlt: 'VFV',
    dividendTier: 'none',
    summary: 'Global mobility, delivery (Uber Eats), and freight marketplace compounding free cash flow.',
    canadianAngle: 'Zero dividend means 0% US withholding tax inside a TFSA, FHSA, or RRSP; also trades in CAD via the UBER CDR.',
  },
];

function parseOptionalUsScreenerCsv(): Map<string, Record<string, string>> {
  const map = new Map<string, Record<string, string>>();
  const csvPath = join(process.cwd(), 'src', 'data', 'us-screener.csv');
  if (!existsSync(csvPath)) return map;
  try {
    const raw = readFileSync(csvPath, 'utf8').trim();
    const lines = raw.split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return map;
    const splitCsv = (line: string) => {
      const cells: string[] = [];
      let cur = '';
      let inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
          else inQ = !inQ;
        } else if (ch === ',' && !inQ) {
          cells.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      cells.push(cur.trim());
      return cells;
    };
    const headers = splitCsv(lines[0]);
    for (let i = 1; i < lines.length; i++) {
      const vals = splitCsv(lines[i]);
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => { obj[h] = vals[idx] ?? ''; });
      const tk = (obj.Symbol || obj.Ticker || '').replace(/^(NASDAQ|NYSE|AMEX|ARCA):/i, '').trim().toUpperCase();
      if (tk) map.set(tk, obj);
    }
  } catch {
    return map;
  }
  return map;
}

export function getAllUsSecurities(): UsSecurity[] {
  const csvMap = parseOptionalUsScreenerCsv();
  return US_BRIDGE_SPECS.map((spec) => {
    const row = csvMap.get(spec.ticker.toUpperCase());
    return {
      ...spec,
      slug: usTickerToSlug(spec.ticker),
      asOfDate: DEFAULT_AS_OF,
      priceUsd: row?.Price ? (row.Price.startsWith('$') ? `US${row.Price}` : `US$${row.Price}`) : undefined,
      marketCapUsd: row?.['Market Capitalization'] || row?.MarketCap || undefined,
      pe: row?.['Price to Earnings Ratio (TTM)'] || row?.PE || undefined,
      fwdPe: row?.['Forward P/E'] || row?.FwdPE || undefined,
      yieldPct: row?.['Dividend Yield Forward'] || row?.Yield || undefined,
      r1y: row?.['Performance % 1Y'] || row?.R1Y || undefined,
    };
  });
}

export function getUsSecurityBySlug(slug: string): UsSecurity | undefined {
  return getAllUsSecurities().find((s) => s.slug === slug);
}

export function getDividendWhtVerdict(tier: DividendTier, kind: 'Stock' | 'ETF') {
  if (tier === 'none') {
    return {
      badge: '0% WHT Impact (No Dividend)',
      bestAccount: 'TFSA or RRSP (TFSA shines for tax-free growth)',
      tfsaText: '0% US withholding tax (pays no dividend). 100% tax-free capital gains.',
      rrspText: '0% US withholding tax. Tax-deferred growth; withdrawals taxed as income.',
      fhsaText: '0% US withholding tax. Deductible + tax-free for qualifying first home.',
      taxableText: 'No annual dividend tax; only 50% of capital gains taxed when you sell. Track USD/CAD ACB.',
    };
  }
  if (tier === 'low') {
    return {
      badge: 'Minimal WHT Drag (Low Yield <1%)',
      bestAccount: 'TFSA (tax-free growth) or RRSP (0% WHT)',
      tfsaText: '15% US WHT applies to small dividends (~0.05%–0.12%/yr drag) — usually minor vs. tax-free gains.',
      rrspText: '0% US WHT under Canada–US Tax Treaty Article XXI (when held in USD directly).',
      fhsaText: '15% US WHT applies (FHSA is not treaty-exempt), though drag is tiny on <1% yields.',
      taxableText: 'US dividends taxed at full marginal rate (no Canadian DTC); 15% IRS WHT recoverable via Foreign Tax Credit.',
    };
  }
  if (tier === 'moderate') {
    return {
      badge: 'Moderate WHT Drag (RRSP Advantage)',
      bestAccount: `RRSP (${kind === 'ETF' ? 'USD ETF directly' : 'USD shares directly'})`,
      tfsaText: '15% US WHT lost permanently (~0.20%–0.40%/yr drag on quarterly dividends).',
      rrspText: '0% US WHT under Canada–US Tax Treaty Article XXI when holding the US-listed ticker directly.',
      fhsaText: '15% US WHT lost permanently (FHSA does not qualify for the RRSP treaty exemption).',
      taxableText: 'Taxed as foreign income (no Canadian DTC); 15% IRS WHT claimable via Foreign Tax Credit on T5.',
    };
  }
  return {
    badge: 'High WHT Impact — Strongly Favors RRSP',
    bestAccount: 'RRSP (Direct USD Listing — 0% WHT)',
    tfsaText: '15% US WHT permanently cuts a ~3%–5% yield by ~0.45%–0.75% every single year.',
    rrspText: '0% US WHT under Canada–US Tax Treaty Article XXI — keeps 100% of every US dividend.',
    fhsaText: '15% US WHT permanently deducted (not treaty-exempt like an RRSP).',
    taxableText: 'Taxed as ordinary foreign income (no Canadian DTC); 15% WHT offset via Foreign Tax Credit.',
  };
}
