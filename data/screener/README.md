# TSX TradingView CSV workflow

Screener: https://www.tradingview.com/screener/Aco3vcrr/

## Daily pull
1. Open the screener (TSX / Canadian focus).
2. For each category tab (Overview, Performance, Valuation, Dividends, Profitability, Income Statement, Balance Sheet, Cash Flow, Techninals, Forecasts — whatever appears), export CSV.
3. Save into `raw/YYYY-MM-DD/` with names like:
   - `overview.csv`
   - `performance.csv`
   - `valuation.csv`
   - `dividends.csv`
   - `profitability.csv`
   - `income_statement.csv`
   - `balance_sheet.csv`
   - `cash_flow.csv`
   - `technicals.csv`
   - `forecasts.csv`
4. Merge:
   ```bash
   python3 /workspace/stocksummarizer/scripts/merge_tsx_csvs.py YYYY-MM-DD
   ```
5. Output: `merged/tsx-YYYY-MM-DD.csv` (joined on symbol).

Category columns are prefixed (`overview__Price`, `technicals__RSI`, …) so fields do not collide.

## Source machine (updated 2026-11-30)
Screener exports ('TSX Screen_<date>*.csv', ~10 files) are copied read-only from ~/Downloads on Andrew's new Mac, andrews-mbp.lan (machineId 20cf1e53-e234-458f-8e05-9d14f2b9c1a4). The old Mac andrews-mbp-3.lan (3bb24e22-8b01-47b3-bcf4-99b463d83742) was traded in; don't use it. Nothing renders on either Mac.

## Files in this folder
- `tsx-YYYY-MM-DD.csv`: dated weekly merges (YYYY-MM-DD = export date), identical to `data/tsx/merged/` on the build box.
- Latest merge: `tsx-2026-12-28.csv` (Monday Dec 28, 2026 export, Thursday Dec 24 close — early 1:00 pm close; TSX closed Fri Dec 25 for Christmas and Mon Dec 28 for Boxing Day observed; 2,564 symbols).
- `src/data/tsx-screener.csv` in the repo is the latest merge remapped to the column names read by `src/lib/tsx-stocks.ts` (Symbol, Description, Price, Market Capitalization, Sector, Price to Earnings Ratio (TTM), Price to Book Ratio, Dividend Yield Forward = indicated yield). Refresh it whenever a new merge lands here.
