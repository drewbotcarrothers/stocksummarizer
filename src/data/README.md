# `src/data/` — Screener & Video Metadata

## 1. Automatic Full TSX Screener Ingestion (`data/screener/tsx-YYYY-MM-DD.csv`)
`src/lib/tsx-stocks.ts` automatically discovers the newest `data/screener/tsx-YYYY-MM-DD.csv` (the 163-column TradingView merge) at build time and hydrates all liquid CAD TSX issuers (`>= C$250M` built, `>= C$500M` indexable, with `noindex` hubs automatically excluded from `sitemap-0.xml` by `astro.config.mjs`).

- Latest auto-loaded merge: `data/screener/tsx-2026-12-28.csv`
- Fallback: `src/data/tsx-screener.csv` (used only if `data/screener/tsx-*.csv` is absent)
- Optional helper script: `tools/import_tsx_screener.py`

## 2. Enriching `/stocks/us/` with Live US Screener Metrics
Drop a US screener export at `src/data/us-screener.csv` with `Symbol`, `Price`, `Market Capitalization`, `PE`, `FwdPE`, `Yield`, and `Performance % 1Y` — `src/lib/us-stocks.ts` automatically hydrates all 50 `/stocks/us/[ticker]/` hubs at build time.
