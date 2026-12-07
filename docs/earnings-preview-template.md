# TSX Earnings Preview → Actuals Rapid-Update SOP (Google Discover)

This workflow implements Section 5.3 of [`docs/growth-audit.md`](growth-audit.md): capturing rising pre-earnings search intent (`"[Company] Q1 earnings expectations"`) and updating the **exact same URL** within 30–60 minutes of the press release to trigger **Google Discover** distribution.

## 1. URL & File Naming Rule (Single Permanent URL)
Create one file per ticker + quarter under `src/content/earnings/`:

```text
src/content/earnings/<ticker>-q<N>-<YYYY>-earnings.md
# Example: src/content/earnings/ry-q1-2027-earnings.md
# Permanent URL: https://stocksummarizer.com/earnings/ry-q1-2027-earnings/
```

Never change the slug when moving from Preview → Actuals.

## 2. Step A — Pre-Publish Preview (3–5 Days Before Earnings)
1. Confirm the exact release date & timing (`BMO` or `AMC`) directly from the company's IR press release or SEDAR+. Never guess dates.
2. Create a crisp `1280×720` high-contrast chart thumbnail under `public/images/earnings/<slug>.jpg` (with `.webp` and `-640` variants via `tools/blog_featured_image.py`).
3. Set frontmatter with `stage: "preview"`, `verdict: "Preview"`, `seoTitle` (≤60 chars), and `discoverHeadline` (≤65 chars, curiosity-led):

```yaml
---
title: "Royal Bank (TSX: RY) Q1 2027 Earnings Preview: Estimates & What to Watch"
seoTitle: "Royal Bank (RY) Q1 2027 Earnings Preview"
discoverHeadline: "What to Watch Before Royal Bank (RY) Reports Q1 2027 Earnings"
description: "Royal Bank (TSX: RY) Q1 FY2027 earnings preview: consensus EPS, PCL expectations, valuation vs. Big Six peers, and key dividend/buyback catalysts."
ticker: "RY"
company: "Royal Bank of Canada"
market: "TSX"
sector: "Banks"
quarter: "Q1 FY2027"
stage: "preview"
reportDate: 2027-02-26
reportTiming: "BMO"
pubDate: 2027-02-22
verdict: "Preview"
consensusEps: "C$X.XX"
consensusRevenue: "C$XX.XB"
image: "/images/earnings/ry-q1-2027-earnings.jpg"
imageAlt: "Royal Bank (RY) Q1 2027 earnings expectations chart"
draft: false
author: "Andrew"
---
```

4. Build & deploy so Google indexes `/earnings/ry-q1-2027-earnings/` and adds it to `/earnings/tsx-this-week/` before earnings morning.

## 3. Step B — Earnings-Day Update (Within 30–60 Minutes of Press Release)
Edit the **same file** and update:
- `stage: "actuals"`
- `verdict`: `"Beat"` | `"Miss"` | `"Mixed"` | `"In-line"`
- `discoverHeadline`: crisp curiosity-led headline ≤65 chars reflecting the actual surprise (e.g., `"Royal Bank Beats Q1 Estimates and Hikes Dividend — Key Numbers"`)
- `actualEps`, `actualRevenue`, `dividendAction`, `stockReaction`
- `updatedDate`: today's date (`YYYY-MM-DD`) and `publishedAt`: exact ET timestamp (e.g. `2027-02-26T08:45:00-05:00`)
- Replace the preview expectations section with the **Actuals vs. Expectations** table and **3 bullets to watch next**.
- Keep the `## FAQ` section with `###` questions so `FAQPage` JSON-LD updates automatically alongside `NewsArticle` JSON-LD and `max-image-preview:large`.
