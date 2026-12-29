# StockSummarizer.com — Growth Execution Plan & Roadmap

> **Last Updated:** December 29, 2026  
> **Repository:** `drewbotcarrothers/stocksummarizer` (`main` branch)  
> **Companion Audit:** [`Gemini/growth-audit.md`](growth-audit.md) (also tracked at `docs/growth-audit.md`)  
> **Build Footprint:** 509 baseline URLs → **1,255 static Astro pages** (**1,067 sitemap URLs**, **1,168 search-indexed items**)

---

## 1. Execution Status Overview

| Phase | Scope | Status | Commit | Key Deliverables |
| :--- | :--- | :---: | :---: | :--- |
| **P0** | Technical SEO, Schema, Feeds, Freshness & E-E-A-T | **Done** | `ccc3464` | ≤60-char titles, ≤155-char descriptions, `max-image-preview:large`, `Organization`/`WebSite`/`CollectionPage`/`Dataset` JSON-LD, fixed `dateModified` shallow-clone bug, `/rss.xml`, `/llms.txt`, custom `404.astro`, footer sister-site cleanup, upgraded `/about/` & `/author/andrew/` |
| **P1** | UX, Navigation, Search & Retention Loops | **Done** | `61e28ce` | `/data/` hub, `Peer Tables` + `Data` in primary nav, global `Cmd+K` search (`/search-index.json`), hub filters, newsletter signup cards, 2-page Bank Earnings Checklist PDF lead magnet on `/ebooks/`, `ShareBar` (`$TICKER.TO`), Peer Table Copy (Sheets/MD) + 2× PNG download |
| **P2 (4.1–4.3)** | Programmatic TSX SEO Wedge | **Done** | `911ffac` | Canonical `/stocks/tsx/[ticker]/` hubs (71 with verified `VideoObject`), 70 `/compare/[a]-vs-[b]/` TSX matchups across 11 sectors, 10 weekly `/screens/[slug]/` dynamic lists, upward brief→hub linking |
| **P3 (5.1–5.3)** | Interactive Tools, Earnings/Discover & Content Audit | **Done** | `12ee8c0` | `/tools/` hub + 4 Canadian calculators (2026 Eligible Dividend Tax Credit, TFSA/RRSP/FHSA w/ 15% US WHT, live Big Six Bank DRIP, Reverse DCF), `/earnings/tsx-this-week/` + 5 single-URL `NewsArticle` Discover trackers, 360-guide audit script + 4 upgraded Canadian guides |
| **P2 (4.4 Scale-Up)** | Full TSX CSV (513 Hubs), ETF Matchups & US Bridge | **Done** | *current* | Auto-discovers `data/screener/tsx-2026-12-28.csv` (2,564 rows) → **513 `/stocks/tsx/[ticker]/` hubs** (386 indexable in `sitemap-0.xml`, 127 `noindex` shells), **8 Canadian ETF matchups** (`xeqt-vs-veqt`, `vfv-vs-vsp`, `xiu-vs-xic`, `zwb-vs-zeb`, `vdy-vs-xei`, `xgro-vs-vgro`, `xbal-vs-vbal`, `cash-to-vs-cbil`), **`/stocks/us/` + 50 US stock/ETF Canadian guides** (RRSP vs TFSA 15% WHT, CDRs, FX), and `tools/import_tsx_screener.py` |
| **P2 (4.4B)** | Full S&P 500 Screener Scale | **Ready for US CSV** | — | Drop `src/data/us-screener.csv` to hydrate and expand `/stocks/us/[ticker]/` once Phase A templates rank |
| **P3 (5.1 Final)** | GSC-Verified `/investing/` Pruning & 301s | **Pending GSC CSV** | — | Merge 90-day GSC `Pages.csv` via `tools/audit_investing_guides.py --gsc-csv Pages.csv`, consolidate cannibalized spokes via `public/.htaccess` 301s |
| **P4** | Off-Site Distribution & Backlink Flywheel | **Planned** | — | Reddit native data posts, X/LinkedIn earnings PNG table cards, YouTube pinned-comment funnel, quarterly CSV digital PR outreach |

---

## 2. Completed Architecture Inventory (P0–P3 + P2.4)

### Core Data & SEO Infrastructure
- **SEO & Schema Library:** `src/lib/seo.ts` (`formatSeoTitle`, `formatMetaDescription`, `truncateAtWord`, `resolveDates`, `organizationLd`, `websiteLd`, `collectionPageLd`, `peerTableDatasetLd`, `webAppLd`, `articleLd`, `videoLd`, `faqLd`)
- **Unified TSX Data Layer:** `src/lib/tsx-stocks.ts` (merges 12 sector peer tables + all published briefs + auto-discovered `data/screener/tsx-YYYY-MM-DD.csv` with `>= C$500M` indexation gating and sitemap exclusion for `noindex` shells)
- **Comparisons, ETFs, US Bridge & Screens:** `src/lib/comparisons.ts` (70 TSX pairs), `src/lib/etf-comparisons.ts` (8 Canadian ETF pairs), `src/lib/us-stocks.ts` (50 US-for-Canadians stock & ETF hubs), `src/lib/screens.ts` (10 weekly screens)
- **Tax & Earnings Modules:** `src/lib/ca-tax-2026.ts` (all 13 Canadian jurisdictions), `src/lib/earnings-calendar.ts`, `src/lib/earnings-q3-2026.ts`
- **Feeds & AI Discovery:** `src/pages/rss.xml.ts`, `src/pages/summaries/rss.xml.ts`, `src/pages/market-wrap/rss.xml.ts`, `src/pages/llms.txt.ts`, `src/pages/search-index.json.ts`

### Live Interactive Tools (`/tools/`)
1. `/tools/canadian-dividend-tax-calculator/` — All 13 provinces/territories, 38% gross-up, 15.0198% federal DTC, Ontario surtax, Quebec abatement, OAS clawback alert, vs. capital gains & interest.
2. `/tools/tfsa-vs-rrsp-vs-fhsa-calculator/` — 4-way after-tax wealth simulation modeling 15% US dividend withholding tax, RRSP Treaty Article XXI exemption, Canadian-wrapped US ETFs (`VFV`/`XEQT`), and tax-refund reinvestment.
3. `/tools/canadian-bank-drip-calculator/` — Pre-loaded from the latest weekly TSX screener (`tsx-2026-12-28.csv`) with RY, TD, BMO, BNS, CM, NA, EQB, and Equal-Weight Big Six basket; DRIP ON vs. OFF bonus and year-by-year schedule.
4. `/tools/reverse-dcf-fair-value-calculator/` — Bisection Reverse DCF solver for market-implied growth, 12 TSX presets, exit-multiple value, Bear/Base/Bull gauge, and 5×5 WACC × Growth matrix.

### Earnings & Google Discover Engine (`/earnings/`)
- Weekly Hub: `/earnings/tsx-this-week/` + `/earnings/` directory
- Single-URL Preview → Actuals collection (`src/content/earnings/`) with `NewsArticle` + `FAQPage` schema, `1280×720` thumbnails, `max-image-preview:large`, and SOP in `docs/earnings-preview-template.md`.

---

## 3. Next Execution Phases (Prioritized Plan)

### Phase A — Operational Quick Wins (Immediate, 1–3 Days)
1. **Connect Live Newsletter ESP:** Set `PUBLIC_NEWSLETTER_ENDPOINT` in production hosting env vars (see `.env.example`) so `NewsletterSignup.astro` and the `/ebooks/` PDF unlock post directly to Beehiiv / ConvertKit / MailerLite / Buttondown.
2. **Submit Updated Sitemap & Monitor GSC:** Re-submit `https://stocksummarizer.com/sitemap-index.xml` in Google Search Console and track indexation of the 386 indexable `/stocks/tsx/` hubs, 50 `/stocks/us/` guides, 78 `/compare/` matchups, 10 `/screens/`, `/tools/`, and `/earnings/`.
3. **Keep Weekly Screener Drops Automatic:** Dropping each Monday's `data/screener/tsx-YYYY-MM-DD.csv` automatically refreshes all 513 `/stocks/tsx/[ticker]/` hubs, 10 `/screens/`, and the Bank DRIP calculator at build time.

### Phase B — P3.1 Content Pruning & Consolidation (Days 3–14, Once GSC Export Ready)
1. Export 90-day Search Console page data (`Search results → Last 3 months → Export → Pages.csv`).
2. Run the automated audit & merge script:
   ```bash
   python3 tools/audit_investing_guides.py --gsc-csv Pages.csv --out docs/investing-content-audit.md
   ```
3. Review the flagged cannibalization clusters in `docs/investing-content-audit.md` (especially repeated `valuation/` spoke patterns and the 43 low-Canadian-signal guides in `analyze/`).
4. Merge `< 10` impression duplicates into their parent Hub pages and add `301` `RewriteRule` redirects in `public/.htaccess`.
5. Continue re-angling high-potential surviving guides with live TSX screener tables and contextual CTAs into `/tools/`.

### Phase C — P4 Off-Site Distribution & Backlink Flywheel (Ongoing Weekly)
1. **Reddit Native Data Posts (`r/CanadianInvestor`, `r/PersonalFinanceCanada`, `r/DividendInvesting`):**
   - Publish 1–2 native Markdown comparison tables per week (e.g., Big Six Q4/Q1 bank scoreboard, highest covered TSX dividend yields, Canadian bank P/B vs. ROE) using the one-click **Copy Markdown** button on `/peer-tables/[slug]/`.
   - Include a single non-promotional source link at the bottom pointing to the interactive table, calculator, or CSV dataset.
2. **X (FinTwit) & LinkedIn Visual Data Cards:**
   - Export dark-header 2× Retina PNG cards from `/peer-tables/[slug]/` on earnings mornings with cashtags (`$RY.TO $TD.TO $CM.TO $NA.TO $BNS.TO $BMO.TO`).
3. **YouTube → Website Funnel (`@stocksummarizer`):**
   - Pin a top comment on every landscape video and Short linking to the ticker's canonical `/stocks/tsx/[ticker]/` hub, peer table, or matching `/tools/` calculator.
4. **Digital PR for Datasets & Tools:**
   - Pitch Canadian personal-finance blogs, Substack newsletters, and journalists with quarterly TSX Earnings CSVs (`/data/q3-2026-earnings/`, upcoming Q4/Q1 CSVs), embeddable peer tables (`/peer-tables/`), and the 4 free Canadian calculators (`/tools/`).

### Phase D — P2 Section 4.4B Full S&P 500 Expansion (Days 30–90, After Phase A Ranks)
1. **Monitor Canadian-US Bridge Performance:** Track GSC impressions and clicks on `/stocks/us/[ticker]/` and the 8 Canadian ETF matchups (`xeqt-vs-veqt`, `vfv-vs-vsp`, `xiu-vs-xic`, `zwb-vs-zeb`, etc.).
2. **Scale to Full S&P 500 Coverage:** Commit `src/data/us-screener.csv` to hydrate live valuation metrics across the 50 bridge hubs and expand into full S&P 500 coverage + US peer matchups once Phase A validates organic clicks.

---

## 4. Guardrails & Weekly Verification Checklist

Before every major deploy:
1. Run `npm run build` and verify zero build errors.
2. Confirm every non-embed page keeps `<title>` ≤ 60 chars, `<meta name="description">` ≤ 155 chars, `max-image-preview:large`, valid JSON-LD, and accurate per-article `dateModified`.
3. Never fabricate financial figures, earnings dates, consensus estimates, or `VideoObject` metadata — pull strictly from verified screener CSVs, SEDAR+ filings, published briefs, and `src/data/youtube-videos.json`.
4. Track weekly KPIs from `growth-audit.md` Section 8:
   - GSC active-page ratio (target: >70% of indexed pages receiving impressions)
   - Non-brand CTR on `/summaries/`, `/stocks/tsx/`, `/compare/`, and `/tools/` (target: 4–6%+)
   - Google Discover earnings-week spikes on `/earnings/[id]/` and `/market-wrap/`
   - Referring domains & embed/calculator backlinks
   - Newsletter signup conversion rate (target: 2–4% of unique visitors)
