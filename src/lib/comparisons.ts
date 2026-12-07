/**
 * High-intent TSX "Stock vs. Stock" comparison matchups (/compare/[slug]/).
 * All metrics are sourced dynamically from src/lib/tsx-stocks.ts (zero hardcoded numbers).
 */
import { getAllTsxStocks, tickerToSlug, type TsxStock } from './tsx-stocks';

export interface ComparisonSpec {
  a: string; // Ticker A (e.g. 'RY')
  b: string; // Ticker B (e.g. 'TD')
  category: string;
}

export interface ComparisonPair {
  slug: string;
  category: string;
  a: TsxStock;
  b: TsxStock;
}

export const COMPARISON_SPECS: ComparisonSpec[] = [
  // Big Six & Canadian Banks (15)
  { a: 'RY', b: 'TD', category: 'Canadian Banks' },
  { a: 'BNS', b: 'BMO', category: 'Canadian Banks' },
  { a: 'CM', b: 'NA', category: 'Canadian Banks' },
  { a: 'RY', b: 'BNS', category: 'Canadian Banks' },
  { a: 'RY', b: 'BMO', category: 'Canadian Banks' },
  { a: 'RY', b: 'CM', category: 'Canadian Banks' },
  { a: 'RY', b: 'NA', category: 'Canadian Banks' },
  { a: 'TD', b: 'BNS', category: 'Canadian Banks' },
  { a: 'TD', b: 'BMO', category: 'Canadian Banks' },
  { a: 'TD', b: 'CM', category: 'Canadian Banks' },
  { a: 'TD', b: 'NA', category: 'Canadian Banks' },
  { a: 'BMO', b: 'CM', category: 'Canadian Banks' },
  { a: 'BMO', b: 'NA', category: 'Canadian Banks' },
  { a: 'BNS', b: 'CM', category: 'Canadian Banks' },
  { a: 'NA', b: 'EQB', category: 'Canadian Banks' },

  // Telecoms (5)
  { a: 'BCE', b: 'T', category: 'Telecoms' },
  { a: 'T', b: 'RCI.B', category: 'Telecoms' },
  { a: 'BCE', b: 'RCI.B', category: 'Telecoms' },
  { a: 'RCI.B', b: 'QBR.B', category: 'Telecoms' },
  { a: 'T', b: 'QBR.B', category: 'Telecoms' },

  // Utilities (6)
  { a: 'FTS', b: 'EMA', category: 'Utilities' },
  { a: 'FTS', b: 'H', category: 'Utilities' },
  { a: 'EMA', b: 'CU', category: 'Utilities' },
  { a: 'FTS', b: 'CU', category: 'Utilities' },
  { a: 'BEP.UN', b: 'CPX', category: 'Utilities' },
  { a: 'FTS', b: 'AQN', category: 'Utilities' },

  // Pipelines & Midstream (5)
  { a: 'ENB', b: 'TRP', category: 'Pipelines & Midstream' },
  { a: 'PPL', b: 'KEY', category: 'Pipelines & Midstream' },
  { a: 'ENB', b: 'PPL', category: 'Pipelines & Midstream' },
  { a: 'TRP', b: 'PPL', category: 'Pipelines & Midstream' },
  { a: 'ENB', b: 'SOBO', category: 'Pipelines & Midstream' },

  // Oil & Gas Producers (7)
  { a: 'CNQ', b: 'SU', category: 'Oil & Gas Producers' },
  { a: 'CNQ', b: 'IMO', category: 'Oil & Gas Producers' },
  { a: 'CNQ', b: 'CVE', category: 'Oil & Gas Producers' },
  { a: 'SU', b: 'CVE', category: 'Oil & Gas Producers' },
  { a: 'SU', b: 'IMO', category: 'Oil & Gas Producers' },
  { a: 'TOU', b: 'PEY', category: 'Oil & Gas Producers' },
  { a: 'WCP', b: 'TVE', category: 'Oil & Gas Producers' },

  // Rails & Transportation (4)
  { a: 'CNR', b: 'CP', category: 'Rails & Transportation' },
  { a: 'WCN', b: 'GFL', category: 'Rails & Transportation' },
  { a: 'TFII', b: 'MTL', category: 'Rails & Transportation' },
  { a: 'AC', b: 'CJT', category: 'Rails & Transportation' },

  // Retail & Consumer (6)
  { a: 'ATD', b: 'DOL', category: 'Retail & Consumer' },
  { a: 'L', b: 'MRU', category: 'Retail & Consumer' },
  { a: 'L', b: 'EMP.A', category: 'Retail & Consumer' },
  { a: 'MRU', b: 'EMP.A', category: 'Retail & Consumer' },
  { a: 'DOL', b: 'ATZ', category: 'Retail & Consumer' },
  { a: 'L', b: 'ATD', category: 'Retail & Consumer' },

  // Insurers (5)
  { a: 'MFC', b: 'SLF', category: 'Insurers' },
  { a: 'MFC', b: 'GWO', category: 'Insurers' },
  { a: 'SLF', b: 'GWO', category: 'Insurers' },
  { a: 'IFC', b: 'FFH', category: 'Insurers' },
  { a: 'MFC', b: 'POW', category: 'Insurers' },

  // Gold & Base Metals (6)
  { a: 'AEM', b: 'ABX', category: 'Gold & Mining' },
  { a: 'WPM', b: 'FNV', category: 'Gold & Mining' },
  { a: 'AEM', b: 'WPM', category: 'Gold & Mining' },
  { a: 'K', b: 'ABX', category: 'Gold & Mining' },
  { a: 'TECK.B', b: 'FM', category: 'Gold & Mining' },
  { a: 'LUN', b: 'HBM', category: 'Gold & Mining' },

  // Software & Tech (5)
  { a: 'SHOP', b: 'CSU', category: 'Software & Tech' },
  { a: 'CSU', b: 'TOI', category: 'Software & Tech' },
  { a: 'SHOP', b: 'CLS', category: 'Software & Tech' },
  { a: 'TRI', b: 'GIB.A', category: 'Software & Tech' },
  { a: 'DSG', b: 'KXS', category: 'Software & Tech' },

  // REITs (6)
  { a: 'REI.UN', b: 'SRU.UN', category: 'Canadian REITs' },
  { a: 'CHP.UN', b: 'CRT.UN', category: 'Canadian REITs' },
  { a: 'GRT.UN', b: 'DIR.UN', category: 'Canadian REITs' },
  { a: 'CAR.UN', b: 'BEI.UN', category: 'Canadian REITs' },
  { a: 'REI.UN', b: 'CHP.UN', category: 'Canadian REITs' },
  { a: 'FCR.UN', b: 'REI.UN', category: 'Canadian REITs' },
];

export function comparisonSlug(tickerA: string, tickerB: string): string {
  return `${tickerToSlug(tickerA)}-vs-${tickerToSlug(tickerB)}`;
}

export async function getAllComparisons(): Promise<ComparisonPair[]> {
  const stocks = await getAllTsxStocks();
  const byTicker = new Map(stocks.map((s) => [s.ticker.toUpperCase(), s]));
  const pairs: ComparisonPair[] = [];
  for (const spec of COMPARISON_SPECS) {
    const a = byTicker.get(spec.a.toUpperCase());
    const b = byTicker.get(spec.b.toUpperCase());
    if (!a || !b) continue;
    pairs.push({
      slug: comparisonSlug(a.ticker, b.ticker),
      category: spec.category,
      a,
      b,
    });
  }
  return pairs;
}

export async function getComparisonsForTicker(ticker: string): Promise<ComparisonPair[]> {
  const tk = ticker.toUpperCase();
  const all = await getAllComparisons();
  return all.filter((p) => p.a.ticker === tk || p.b.ticker === tk);
}
