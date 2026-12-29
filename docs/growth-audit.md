# StockSummarizer.com — SEO, UX & 100x Traffic Growth Reference Playbook

> **Audit Date:** December 7, 2026  
> **Target Site:** [https://stocksummarizer.com/](https://stocksummarizer.com/)  
> **Observed Stack:** Astro v7.3.2 (static HTML, fast initial load, 0 console/network errors on valid routes)  
> **Current Sitemap Footprint:** 509 URLs (`sitemap-index.xml` → `sitemap-0.xml`)

---

## 1. Baseline Snapshot & Core Diagnosis

| URL Pattern | Count | Share | Current Role / Issue |
| :--- | :---: | :---: | :--- |
| `/investing/...` | 373 | 73.3% | Generic investing literacy guides competing directly with Investopedia/NerdWallet/AI Overviews |
| `/summaries/...` | 76 | 14.9% | `/summaries/` + 75 date-stamped TSX stock briefs (no canonical ticker hub) |
| `/market-wrap/...` | 28 | 5.5% | `/market-wrap/` + 27 daily TSX close wraps (good `NewsArticle` + `FAQPage` schema) |
| `/sectors/...` | 13 | 2.6% | `/sectors/` + 12 sector deep dives (some stale dates/text mismatches) |
| `/peer-tables/...` | 13 | 2.6% | `/peer-tables/` + 12 embeddable peer tables (**hidden from primary nav**) |
| Core / Data / Other | 6 | 1.2% | `/`, `/about/`, `/author/andrew/`, `/data/q3-2026-earnings/`, `/disclosures/`, `/ebooks/` |

> [!IMPORTANT]
> **Core Strategic Insight:** Your site already maintains a **2,448-row TSX screener dataset** (`tsx-2026-11-23.csv` cited on `/peer-tables/banks/`), clean editorial design, paired YouTube/Shorts videos, and embeddable tables. Right now, that unfair advantage is locked inside 75 dated blog posts with zero search, zero email capture, and minimal off-site distribution. Scaling 100x requires **fixing technical trust signals first**, then **unlocking programmatic evergreen stock/comparison pages, Canadian tools, earnings-day Discover spikes, and owned/community distribution loops**.

---

## 2. P0 — Technical SEO, Schema & Hygiene Fixes (Days 1–14)

### 2.1 Titles, Meta Descriptions & JSON-LD Headline Truncation
- [x] **Cap `<title>` tags at ≤60 characters** and **`meta description` at ≤155 characters** across all templates (currently up to 138 chars and 316 chars on `/summaries/.../`).
  - Add dedicated optional frontmatter fields (`seoTitle`, `seoDescription`) so editorial H1 headlines can stay descriptive while SERP snippets stay punchy and un-truncated.
- [x] **Fix mid-word `BlogPosting.headline` truncation:** Currently hard-sliced at 110 characters (e.g., `"...~2.5x book, cons"`). Truncate cleanly on a word boundary or pull from `seoTitle`.
- [x] **Add `max-image-preview:large` robots directive** in `<head>` on all article/summary/wrap pages to unlock large-card **Google Discover** eligibility:
  ```html
  <meta name="robots" content="index,follow,max-image-preview:large" />
  ```

### 2.2 Missing Structured Data (JSON-LD) & Social Cards
- [x] **Homepage (`/`):**
  - Add default `og:image` and `twitter:image` (`1200×630` branded card).
  - Add `WebSite` (with `SearchAction` once search is live) + `Organization` JSON-LD (linking `sameAs` to `https://www.youtube.com/@stocksummarizer` and future social profiles).
- [x] **Hub & Directory Pages (`/summaries/`, `/investing/`, `/sectors/`, `/peer-tables/`):**
  - Add `CollectionPage` + `ItemList` JSON-LD so search engines understand hub hierarchy.
- [x] **Data & Peer Table Pages (`/peer-tables/*`):**
  - Add `Dataset` or `Table` / `WebPage` + `BreadcrumbList` JSON-LD matching the strong pattern already used on `/data/q3-2026-earnings/`.

### 2.3 Freshness Integrity & Verified Copy/Data Bugs
- [x] **Stop stamping build-time `dateModified` across all pages:** Currently unrelated pages share `2026-12-06T12:35:18.000Z`. Populate `dateModified` from explicit frontmatter or per-file `git log -1 --format=%cI` only when content or underlying numbers meaningfully change.
- [x] **Fix `/sectors/banks/` date and stat inconsistencies:**
  - Header badge says `Updated December 1, 2026`, H1 still says `Q3 earnings`, and opening copy references `October 25, 2026 screener` (`+37%`) conflicting with the subtitle (`+25%`).
  - Automate header badges, subtitles, and data-source footnotes from a single frontmatter/data object so copy never drifts from the CSV snapshot.
- [x] **Fix `/peer-tables/banks/` issues:**
  - Fix typo: `"read thebanks sector deep dive"` → `"read the banks sector deep dive"`.
  - Align `"Data as of December 1, 2026"` with `"Source: TSX screener merge tsx-2026-11-23.csv (November 20 close)"` so both pull dynamically from the CSV metadata date.
- [x] **Fix empty/broken `<img>` attributes on homepage (`/`):** Audit the 3 `<img>` elements with empty `src=""` and missing `alt`/`aria-hidden`.

### 2.4 Feeds, AI Discovery & Branded 404
- [x] **Add `/rss.xml` (and optional `/summaries/rss.xml`, `/market-wrap/rss.xml`):**
  - Use `@astrojs/rss` and declare `<link rel="alternate" type="application/rss+xml" title="StockSummarizer" href="/rss.xml" />` in `<head>`.
  - Enables automated newsletter triggers, syndication, feed readers, and news pipelines.
- [x] **Create `/llms.txt`:** Provide a clean Markdown index of your core pillars, ticker hubs, peer tables, and CSV datasets so AI search engines (Perplexity, ChatGPT Search, Gemini) cite StockSummarizer cleanly.
- [x] **Build a custom `src/pages/404.astro`:** Replace the unbranded generic host 404 with a branded page featuring the header nav, ticker search bar, latest briefs, and popular peer tables.

### 2.5 YMYL E-E-A-T & Cross-Site Network Risk
- [x] **Move `"More from our network"` out of the global footer:**
  - Currently pushes 7 outbound sister-site links (`canadianoptimizer.com`, `canadiancreditcardfinder.com`, `latestmortgagerates.ca`, `canadiandatainsights.com`, `makemoneyoptimizer.com`, `savingoptimizer.com`, `aitoolsoptimizer.com`) across all 509 pages (~3,563 sitewide cross-links).
  - Restrict sister-site mentions to `/about/` only so `stocksummarizer.com` avoids multi-domain finance/affiliate network footprints.
- [x] **Upgrade `/author/andrew/` and `/about/` for Finance YMYL Trust:**
  - Expand `/author/andrew/` from 70 words to a credible editorial bio (background, investing focus, social/LinkedIn/YouTube verification links via `sameAs` in `ProfilePage`/`Person` schema).
  - Add a dedicated **Editorial & Data Methodology** section on `/about/` documenting data sources (SEDAR+, TSX filings, screener cadence), fact-checking process, and correction policy.

---

## 3. P1 — UX, Navigation & Owned Retention Loops (Days 7–21)

### 3.1 Surface Your Best Linkable Assets in Navigation
- [x] **Add `Peer Tables` (`/peer-tables/`) and `Data` (`/data/`) to primary header and footer navigation.** These are your most differentiated, bookmarkable, and link-worthy pages.

### 3.2 Instant Global Ticker & Content Search
- [x] **Add a header search bar + `Cmd+K` modal** powered by **Pagefind** (zero-backend static search built right into Astro build) or a lightweight static JSON index (`tickers.json` + guides).
- [x] **Add search, ticker lookup, sector filter, and sort controls** on `/summaries/` and `/investing/`.

### 3.3 Email Capture & Newsletter Automation (Stop Leaking 95% of Visitors)
- [x] **Launch a Daily or Weekly Brief Newsletter** (repurposing the `/market-wrap/` you already write):
  - Pitch: *"The 3-Minute TSX Close & Earnings Brief — free every weekday at 4:30 PM ET."*
  - Placements: Homepage hero/below-fold bar, inline mid-article box on stock summaries, end of every Market Wrap, and sticky/footer card.
- [x] **Replace `"Coming soon"` dead ends on `/ebooks/`:**
  - Ship 1 focused PDF lead magnet immediately (e.g., *"The Canadian Bank & Dividend Earnings Checklist"*) behind an email capture form, plus waitlist forms for upcoming guides.
- [x] **Add frictionless share buttons** (Copy Link, Share on X with `$TICKER` cashtag prefilled, Reddit share) and one-click **"Copy Table / Download PNG"** on peer tables.

---

## 4. P2 — Programmatic SEO Architecture (10x–20x Organic Surface Area)

> [!TIP]
> **Rule #1 for Programmatic Finance SEO:** Never dump 2,448 thin pages into Google at once. Gate indexation with quality thresholds (market cap, liquidity, complete data fields) and pair structured screener metrics with genuine analytical commentary, peer context, and dynamic takeaways.

### 4.1 Canonical Evergreen Ticker Hubs (`/stocks/tsx/[ticker]/`)
- [x] **Full TSX Rollout (`data/screener/tsx-2026-12-28.csv`):** Auto-discovers the latest weekly screener export in `data/screener/tsx-YYYY-MM-DD.csv` (falling back to `src/data/tsx-screener.csv`) to build **513 canonical `/stocks/tsx/[ticker]/` hubs** — **386 indexable** (`>= C$500M` market cap + all sector leaders & covered briefs, all included in `sitemap-0.xml`) and **127 `noindex,follow` mid/small-cap shells** (`C$250M–C$499M`, automatically excluded from `sitemap-0.xml`).
- [x] **Required Page Modules (per ticker):**
  1. Compact SEO `<title>`: `National Bank (TSX: NA) Valuation & Dividend` (capped ≤60 chars)
  2. Latest Snapshot Strip: Price, Market Cap, P/E, Forward P/E, P/B, Dividend Yield, 1Y Return, 1Y Target & Upside, As-Of Date (all synced to CSV/sector snapshot).
  3. **Valuation vs. Sector Peers Table** (auto-generated from sector screener data).
  4. **Latest Earnings & Bull / Bear / Watch Summary** (pulled from the newest dated brief, with peer-relative commentary fallback).
  5. **Embedded YouTube Video / Short** (when available) with `VideoObject` schema.
  6. **Historical Briefs Timeline** linking to `/summaries/YYYY-MM-DD-.../` (which link *up* to `/stocks/tsx/[ticker]/` to concentrate link equity).
  7. **Related Comparisons** (`NA vs RY`, `NA vs CM`, `NA vs BMO`, etc.) + `FAQPage` schema answering common ticker questions.

### 4.2 High-Intent "Stock vs. Stock" & Canadian ETF Comparison Pages (`/compare/[a]-vs-[b]/`)
- [x] Launched **70 high-intent Canadian retail TSX matchups** across all 11 major sectors plus **8 flagship Canadian ETF comparisons** (`xeqt-vs-veqt`, `vfv-vs-vsp`, `xiu-vs-xic`, `zwb-vs-zeb`, `vdy-vs-xei`, `xgro-vs-vgro`, `xbal-vs-vbal`, `cash-to-vs-cbil`):
  - Banks: `ry-vs-td`, `bns-vs-bmo`, `cm-vs-na`, `ry-vs-bns`, plus 11 more Big Six + EQB pairs
  - Telecoms & Utilities: `bce-vs-t`, `t-vs-rci-b`, `fts-vs-ema`, `fts-vs-h`, `ema-vs-cu`, etc.
  - Energy & Pipelines: `enb-vs-trp`, `cnq-vs-su`, `ppl-vs-key`, `cnq-vs-imo`, `tou-vs-pey`, etc.
  - Rails, Retailers, Insurers, Mining, Tech & REITs: `cnr-vs-cp`, `atd-vs-dol`, `l-vs-mru`, `mfc-vs-slf`, `aem-vs-abx`, `shop-vs-csu`, `rei-un-vs-sru-un`, etc.
  - Canadian ETFs: `xeqt-vs-veqt`, `vfv-vs-vsp`, `xiu-vs-xic`, `zwb-vs-zeb`, `vdy-vs-xei`, `xgro-vs-vgro`, `xbal-vs-vbal`, `cash-to-vs-cbil`
- [x] Includes: At-a-glance scorecard, full side-by-side metrics/fund-facts table, dividend & valuation / MER & account-location breakdown, plain-English "Which fits which investor" verdict, and `FAQPage` schema.

### 4.3 Dynamic Screener Lists (`/screens/[slug]/`)
- [x] Auto-generated **10 weekly refreshed TSX screens** from screener data:
  - `/screens/highest-dividend-tsx-stocks/`
  - `/screens/tsx-dividend-covered-income/`
  - `/screens/cheapest-tsx-stocks-by-pe/`
  - `/screens/cheapest-tsx-stocks-by-forward-pe/`
  - `/screens/canadian-bank-dividend-yields/`
  - `/screens/canadian-reit-yields/`
  - `/screens/top-tsx-stocks-by-1y-return/`
  - `/screens/top-tsx-compounders-10y/`
  - `/screens/tsx-stocks-with-most-analyst-upside/`
  - `/screens/largest-tsx-stocks-by-market-cap/`

### 4.4 TAM Expansion Beyond TSX (The 100x Multiplier)
TSX-only limits English search volume to ~5–10% of retail investor demand. Expand in two deliberate phases once TSX templates rank:
- [x] **Phase A (Canadian-Owned US Bridge):** Built `/stocks/us/` hub + **50 canonical `/stocks/us/[ticker]/` pages** covering top US stocks & ETFs heavily held by Canadians (`NVDA`, `AAPL`, `MSFT`, `AMZN`, `META`, `GOOGL`, `TSLA`, `VOO`, `QQQ`, `SCHD`, `BRK.B`, etc.) with Canadian-specific sections (RRSP vs. TFSA 15% US dividend withholding tax, CAD-hedged CDR vs. USD listing, Canadian ETF alternatives, Norbert's Gambit FX playbook, and optional `src/data/us-screener.csv` drop-in support).
- [ ] **Phase B (Full S&P 500 Coverage):** Roll out full 500-stock `/stocks/us/[ticker]/` & US peer/comparison hubs once a US screener CSV is committed (`src/data/us-screener.csv`) and Phase A templates rank.

---

## 5. P3 — Content Pruning, Interactive Tools & Earnings/Discover Engine

### 5.1 Audit & Prune the 373 `/investing/` Guides
- [ ] Export 90-day Google Search Console impressions/clicks for all `/investing/` URLs (`Pages.csv`) and run `python3 tools/audit_investing_guides.py --gsc-csv Pages.csv` (baseline automated cannibalization & Canadian-intent audit already generated in `docs/investing-content-audit.md` across all 360 guides).
- [ ] **Consolidate cannibalized articles** (301 redirect overlapping thin topics into comprehensive pillar guides via `public/.htaccess` once GSC traffic confirms winners).
- [x] **Re-angle flagship surviving guides for Canadian + ticker-specific intent** (upgraded `bank-operating-metrics-to-track`, `fhsa-for-stock-investors-horizon-matching`, `account-location-canadian-dividend-stocks`, and `valuing-canadian-banks-pb-roe` with verified Big Six Q4 FY2026 / TSX screener tables and interactive calculator CTAs).

### 5.2 Build Link-Magnet Interactive Calculators (`/tools/`)
Tools earn passive backlinks, high dwell time, and repeat visits:
- [x] **Canadian Eligible Dividend Tax Credit Calculator** (`/tools/canadian-dividend-tax-calculator/` — all 13 provinces/territories, 2026 brackets, 38% gross-up, Ontario surtax, Quebec abatement, OAS watch, vs. capital gains & interest)
- [x] **TFSA vs. RRSP vs. FHSA Stock & Dividend Growth Calculator** (`/tools/tfsa-vs-rrsp-vs-fhsa-calculator/` — factoring 15% US withholding tax & RRSP Canada–US treaty exemption)
- [x] **Canadian Bank DRIP & Dividend Income Calculator** (`/tools/canadian-bank-drip-calculator/` — pre-loaded with live RY/TD/BNS/BMO/CM/NA/EQB screener yields)
- [x] **Reverse DCF / Fair Value Multiples Calculator** (`/tools/reverse-dcf-fair-value-calculator/` — bisection implied-growth solver, TSX presets, 5×5 sensitivity matrix)

### 5.3 Earnings-Day Spike & Google Discover Workflow
- [x] Create an **Earnings Calendar Hub (`/earnings/tsx-this-week/`)** tracking verified TSX earnings actuals vs. estimates, dividend actions, and upcoming macro catalysts (plus `/earnings/` directory).
- [x] **Pre-publish preview pages 3–5 days before earnings** & **update the exact same URL within 30–60 minutes of the press release** (built `earnings` Astro collection at `/earnings/[id]/` with `stage: preview | actuals` single-URL lifecycle + `docs/earnings-preview-template.md` SOP + 5 live Q4 FY2026 trackers).
- [x] Pair with `1280×720` high-contrast thumbnails + crisp curiosity-led `discoverHeadline` (≤65 chars) + `NewsArticle` schema + `max-image-preview:large` to trigger **Google Discover** distribution.

---

## 6. P4 — Off-Site Distribution & Backlink Flywheel

Currently, off-site mentions are near zero outside your YouTube channel (`@stocksummarizer`). Turn every piece of analysis into multi-channel distribution:

- [ ] **Reddit Native Data Posts (`r/CanadianInvestor`, `r/PersonalFinanceCanada`, `r/DividendInvesting`, `r/JustBuyXEQT`):**
  - Publish **native Markdown summaries + clean comparison tables** on major earnings days (e.g., *"I compiled all Big Six Canadian Bank Q4 numbers into one table [OC]"*).
  - Put a single soft attribution link at the bottom pointing to the interactive peer table & CSV download.
- [ ] **X (FinTwit) & LinkedIn Visual Data Cards:**
  - Export your dark-header peer tables as crisp PNG cards on earnings mornings tagged with relevant cashtags (`$RY.TO $TD.TO $NA.TO $BNS.TO`).
- [ ] **Close the YouTube → Website Funnel:**
  - Pin a comment on every `@stocksummarizer` long-form video and Short with a concrete asset CTA: *"Get the full interactive peer table + free CSV download here → [URL]"*.
- [ ] **Embeddable Table & Dataset Digital PR:**
  - Pitch Canadian personal finance bloggers, Substack writers, and journalists with your free quarterly CSV datasets (`/data/q4-2026-earnings/`) and free embeddable tables (`/peer-tables/`) — each embed includes a clean `"Data by StockSummarizer"` attribution link.

---

## 7. 30 / 60 / 90-Day Execution Roadmap

### Days 1–30: Fix Leaks, Trust Signals & Retention
- [x] Fix title/meta lengths, JSON-LD truncation, missing hub schemas, homepage `og:image`, and `max-image-preview:large`.
- [x] Fix build-time `dateModified`, `/sectors/banks/` stale text, `"thebanks"` typo, and broken homepage `<img>` tags.
- [x] Add `/rss.xml`, `/llms.txt`, custom `404.astro`, and add `/peer-tables/` + `/data/` to primary nav.
- [x] Move sister-site network links out of global footer; upgrade `/author/andrew/` and `/about/` E-E-A-T.
- [x] Ship global ticker search (`Pagefind` / `/search-index.json`), newsletter signup across site, and 1 live PDF lead magnet on `/ebooks/`.

### Days 31–60: Unlock Programmatic TSX Wedge & Distribution
- [ ] Launch `/stocks/tsx/[ticker]/` canonical hubs for the top 300 liquid TSX companies from your screener CSV.
- [ ] Launch top 50 `/compare/[a]-vs-[b]/` pages and top 10 `/screens/[slug]/` dynamic lists.
- [ ] Build and ship the first 2 Canadian interactive calculators (`/tools/`).
- [ ] Start weekly Reddit native data posts, X table cards, and YouTube pinned-comment conversion links.

### Days 61–90: Prune, Speed Up Earnings & Expand TAM
- [ ] Run GSC pruning/consolidation on the 373 `/investing/` guides.
- [ ] Launch `/earnings/` calendar + rapid earnings-day update workflow optimized for Google Discover.
- [ ] Expand ticker & comparison hubs to top 50 Canadian-popular US stocks & ETFs (`NVDA`, `AAPL`, `VFV`, `XEQT`, etc.).
- [ ] Run quarterly TSX Earnings Dataset outreach to Canadian finance writers/newsletters for authoritative backlinks.

---

## 8. Key Metrics to Track Weekly

| Category | Metric | Target Direction |
| :--- | :--- | :--- |
| **Search** | Indexed pages vs. pages with >0 impressions (GSC) | Raise active-page ratio above 70% |
| **Search CTR** | Non-brand CTR on `/summaries/` and `/stocks/` | Move from <2% toward 4–6%+ via clean titles |
| **Discover / News** | Google Discover impressions & clicks on earnings days | Establish recurring earnings-week spikes |
| **Authority** | Referring domains (especially finance blogs/newsletters) | Grow via embeddable peer tables & CSV datasets |
| **Engagement** | Pages per session & Search bar usage | Lift from ~1.2 to 2.5+ via ticker hubs & search |
| **Owned Audience** | Newsletter subscriber conversion rate | Target 2–4% of unique visitors |
