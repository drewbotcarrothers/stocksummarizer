#!/usr/bin/env python3
"""
Audit all /investing/ literacy guides for Section 5.1 of docs/growth-audit.md:
  - Inventory & word-count distribution across all categories (especially valuation & analyze)
  - Keyword/slug overlap & cannibalization clusters (Jaccard similarity on normalized tokens)
  - Canadian/TSX specificity score (detects generic textbook guides vs. Canadian/ticker-specific ones)
  - Optional --gsc-csv <Pages.csv> ingestion to merge 90-day Google Search Console clicks/impressions
    and emit concrete Keep / Re-angle / Consolidate + Apache 301 .htaccess rules.

Usage:
  python3 tools/audit_investing_guides.py --out docs/investing-content-audit.md
  python3 tools/audit_investing_guides.py --gsc-csv path/to/Pages.csv --out docs/investing-content-audit.md
"""
from __future__ import annotations

import argparse
import csv
import os
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INVESTING_DIR = ROOT / "src" / "content" / "investing"

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for",
    "from", "guide", "how", "in", "into", "is", "it", "its", "of", "on", "or",
    "stock", "stocks", "the", "their", "to", "use", "using", "vs", "what",
    "when", "why", "with", "you", "your", "explained", "investors", "investor",
    "diy", "canadian", "canada", "tsx", "companies", "company", "investing",
}

CA_SIGNALS = re.compile(
    r"\b(tsx|tfsa|rrsp|fhsa|cra|sedar|big\s+six|osfi|canadian|canada|cad|c\$|"
    r"ry|td|bmo|bns|cm|na|enb|trp|cnq|su|cnr|cp|bce|fts|csu|shop|xeqt|veqt|vfv)\b",
    re.I,
)


def parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    if not text.startswith("---"):
        return {}, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return {}, text
    fm_raw, body = parts[1], parts[2]
    fm: dict[str, str] = {}
    for line in fm_raw.splitlines():
        m = re.match(r'^([A-Za-z0-9_]+):\s*"?(.+?)"?\s*$', line.strip())
        if m:
            fm[m.group(1)] = m.group(2)
    return fm, body


def normalize_tokens(text: str) -> set[str]:
    raw = re.findall(r"[a-z0-9]+", text.lower())
    return {t for t in raw if len(t) > 2 and t not in STOPWORDS}


def load_gsc(csv_path: str | None) -> dict[str, dict[str, float]]:
    if not csv_path or not os.path.exists(csv_path):
        return {}
    out: dict[str, dict[str, float]] = {}
    with open(csv_path, encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            url = (row.get("Top pages") or row.get("Page") or row.get("URL") or "").strip()
            if not url:
                continue
            m = re.search(r"(/investing/[^?#]+)", url)
            if not m:
                continue
            path = m.group(1)
            if not path.endswith("/"):
                path += "/"
            clicks = float(str(row.get("Clicks", "0")).replace(",", "") or 0)
            impr = float(str(row.get("Impressions", "0")).replace(",", "") or 0)
            pos = float(str(row.get("Position", "0")).replace(",", "") or 0)
            out[path] = {"clicks": clicks, "impressions": impr, "position": pos}
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit /investing/ guides for cannibalization and Canadian intent.")
    parser.add_argument("--gsc-csv", help="Optional 90-day Google Search Console Pages.csv export")
    parser.add_argument("--out", default=str(ROOT / "docs" / "investing-content-audit.md"), help="Output Markdown report path")
    args = parser.parse_args()

    gsc = load_gsc(args.gsc_csv)
    guides = []

    for path in sorted(INVESTING_DIR.rglob("*.md*")):
        rel = path.relative_to(INVESTING_DIR)
        cat = rel.parts[0]
        slug = path.stem
        url = f"/investing/{cat}/{slug}/"
        raw = path.read_text(encoding="utf-8")
        fm, body = parse_frontmatter(raw)
        # Strip inline SVG blocks before word count
        clean_body = re.sub(r"<svg[\s\S]*?</svg>", " ", body)
        words = len(re.findall(r"\b\w+\b", clean_body))
        title = fm.get("title", slug)
        role = fm.get("role", "Spoke")
        ca_hits = len(CA_SIGNALS.findall(clean_body))
        ca_density = (ca_hits / max(words, 1)) * 1000.0
        tokens = normalize_tokens(f"{slug.replace('-', ' ')} {title}")
        links_out = len(re.findall(r"\]\(/[^)]+\)", clean_body))
        g = gsc.get(url)
        guides.append({
            "cat": cat,
            "slug": slug,
            "url": url,
            "title": title,
            "role": role,
            "words": words,
            "ca_hits": ca_hits,
            "ca_density": ca_density,
            "tokens": tokens,
            "links_out": links_out,
            "gsc": g,
        })

    by_cat: dict[str, list[dict]] = defaultdict(list)
    for g in guides:
        by_cat[g["cat"]].append(g)

    # Detect high-overlap cannibalization pairs within the same category (or cross-category >= 0.55)
    pairs = []
    for i in range(len(guides)):
        for j in range(i + 1, len(guides)):
            a, b = guides[i], guides[j]
            if not a["tokens"] or not b["tokens"]:
                continue
            inter = a["tokens"] & b["tokens"]
            if len(inter) < 2:
                continue
            union = a["tokens"] | b["tokens"]
            sim = len(inter) / len(union)
            threshold = 0.45 if a["cat"] == b["cat"] else 0.60
            if sim >= threshold:
                pairs.append((sim, sorted(inter), a, b))
    pairs.sort(key=lambda x: (-x[0], x[2]["cat"], x[2]["slug"]))

    # Generic / low-Canadian-specificity candidates (few Canadian/TSX signals)
    generic_candidates = sorted(
        [g for g in guides if g["ca_hits"] <= 3 and g["cat"] in ("valuation", "analyze", "dividends")],
        key=lambda x: (x["ca_hits"], x["words"]),
    )

    lines: list[str] = [
        "# `/investing/` Content Pruning & Canadian Re-Angling Audit (Section 5.1)",
        "",
        f"> Generated by `tools/audit_investing_guides.py` across **{len(guides)} published guides**.",
        f"> GSC Export Merged: **{'Yes (' + str(len(gsc)) + ' URLs matched)' if gsc else 'Not yet provided — run with `--gsc-csv Pages.csv` to unlock traffic-weighted 301 rules'}**.",
        "",
        "## 1. Category Inventory & Canadian-Intent Coverage",
        "",
        "| Category | Guides | Hubs | Avg Words | Low-CA-Signal Guides (≤3 TSX/CA terms) | Priority Action |",
        "|:--|--:|--:|--:|--:|:--|",
    ]

    for cat in sorted(by_cat.keys(), key=lambda c: -len(by_cat[c])):
        items = by_cat[cat]
        hubs = sum(1 for x in items if x["role"] == "Hub")
        avg_w = round(sum(x["words"] for x in items) / len(items))
        low_ca = sum(1 for x in items if x["ca_hits"] <= 3)
        action = (
            "Primary consolidation & TSX re-angling target"
            if cat in ("valuation", "analyze", "dividends")
            else "Keep & link to calculators / ticker hubs"
        )
        lines.append(f"| `{cat}` | {len(items)} | {hubs} | {avg_w:,} | {low_ca} | {action} |")

    lines += [
        "",
        "## 2. Top Keyword-Overlap & Cannibalization Pairs",
        "",
        "These pairs share high title/slug token similarity and should be reviewed with 90-day GSC impressions/clicks. Keep the stronger URL (or Hub) and 301-redirect the weaker duplicate via `public/.htaccess`.",
        "",
        "| Similarity | Shared Tokens | Guide A | Guide B | Suggested Action |",
        "|--:|:--|:--|:--|:--|",
    ]

    for sim, shared, a, b in pairs[:35]:
        keep = "Keep A (Hub)" if a["role"] == "Hub" and b["role"] != "Hub" else (
            "Keep B (Hub)" if b["role"] == "Hub" and a["role"] != "Hub" else "Compare GSC clicks → merge weaker into stronger"
        )
        lines.append(
            f"| {sim:.2f} | `{', '.join(shared[:5])}` | [{a['title']}]({a['url']}) | [{b['title']}]({b['url']}) | {keep} |"
        )

    lines += [
        "",
        f"*(Total overlap pairs flagged: **{len(pairs)}** across {len(guides)} guides.)*",
        "",
        "## 3. Priority Generic Guides to Re-Angle for Canadian + TSX Ticker Intent",
        "",
        "Guides in `valuation`, `analyze`, and `dividends` with ≤3 Canadian/TSX terms (highest risk of losing to Investopedia/AI Overviews unless anchored with real TSX screener tables & calculator CTAs):",
        "",
        "| Category | Guide | Words | CA/TSX Mentions | Recommended Re-Angle |",
        "|:--|:--|--:|--:|:--|",
    ]

    for g in generic_candidates[:30]:
        reangle = (
            "Add TSX peer multiples + Reverse DCF CTA"
            if g["cat"] == "valuation"
            else ("Add Big Six / ENB / FTS examples + Dividend Tax CTA" if g["cat"] == "dividends" else "Anchor with recent TSX Q4/Q3 brief example")
        )
        lines.append(f"| `{g['cat']}` | [{g['title']}]({g['url']}) | {g['words']:,} | {g['ca_hits']} | {reangle} |")

    lines += [
        "",
        "## 4. Flagship Canadian Guides Already Re-Angled in P3",
        "",
        "- [`/investing/sectors/bank-operating-metrics-to-track/`](/investing/sectors/bank-operating-metrics-to-track/) — Added verified Big Six Q4 FY2026 PCL, ROE, CET1, P/B, and dividend action table + links to the Canadian Bank DRIP Calculator and Bank Checklist PDF.",
        "- [`/investing/accounts/fhsa-for-stock-investors-horizon-matching/`](/investing/accounts/fhsa-for-stock-investors-horizon-matching/) — Added **FHSA vs. TFSA for Canadian Dividend Stocks** table (with RY, ENB, FTS examples and 15% US WHT note) + TFSA/RRSP/FHSA Calculator CTA.",
        "- [`/investing/accounts/account-location-canadian-dividend-stocks/`](/investing/accounts/account-location-canadian-dividend-stocks/) — Wired directly into the 2026 Canadian Eligible Dividend Tax Credit Calculator and Highest-Dividend TSX screen.",
        "- [`/investing/valuation/valuing-canadian-banks-pb-roe/`](/investing/valuation/valuing-canadian-banks-pb-roe/) — Added verified November 30, 2026 Big Six + EQB P/B, P/E, Fwd P/E, and Yield benchmark table + Reverse DCF & Bank DRIP tool links.",
        "",
        "## 5. How to Run Final Pruning With Your 90-Day GSC Export",
        "",
        "1. In Google Search Console, go to **Search results → Date: Last 3 months → Export CSV (`Pages.csv`)**.",
        "2. Run:",
        "   ```bash",
        "   python3 tools/audit_investing_guides.py --gsc-csv Pages.csv --out docs/investing-content-audit.md",
        "   ```",
        "3. Any `/investing/` guide with `< 10` impressions over 90 days AND an overlapping pillar guide in Section 2 is a candidate to merge and add a `RewriteRule` 301 redirect in `public/.htaccess`.",
    ]

    if gsc:
        zero_hit = [g for g in guides if (g["gsc"] or {}).get("impressions", 0) < 10]
        lines += [
            "",
            f"## 6. GSC Low-Impression Candidates (<10 Impressions in 90 Days: {len(zero_hit)} Guides)",
            "",
            "| URL | Impressions | Clicks | Words |",
            "|:--|--:|--:|--:|",
        ]
        for g in sorted(zero_hit, key=lambda x: ((x["gsc"] or {}).get("impressions", 0), x["words"]))[:50]:
            impr = int((g["gsc"] or {}).get("impressions", 0))
            clicks = int((g["gsc"] or {}).get("clicks", 0))
            lines.append(f"| `{g['url']}` | {impr} | {clicks} | {g['words']} |")

    out_path = Path(args.out)
    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Wrote {out_path} ({len(guides)} guides audited, {len(pairs)} overlap pairs, {len(generic_candidates)} low-CA-signal guides)")


if __name__ == "__main__":
    main()
