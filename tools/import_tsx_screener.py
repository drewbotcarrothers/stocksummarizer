#!/usr/bin/env python3
"""
Validate and import a full TSX screener CSV (e.g. tsx-2026-12-01.csv) into
src/data/tsx-screener.csv + src/data/tsx-screener.meta.json to scale /stocks/tsx/
from 134 hubs to 300–500 liquid TSX companies with strict quality gating.

Usage:
  python3 tools/import_tsx_screener.py path/to/tsx-2026-12-01.csv --close-date 2026-11-30
"""
from __future__ import annotations

import argparse
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_CSV = ROOT / "src" / "data" / "tsx-screener.csv"
OUT_META = ROOT / "src" / "data" / "tsx-screener.meta.json"


def parse_mcap_b(raw: str | None) -> float | None:
    if not raw:
        return None
    s = re.sub(r"[CAUS$C,~ ]", "", raw, flags=re.I)
    m = re.match(r"^(-?\d+(?:\.\d+)?)([TBMK])?$", s, flags=re.I)
    if not m:
        return None
    v = float(m.group(1))
    u = (m.group(2) or "").upper()
    if u == "T":
        return v * 1000.0
    if u == "B":
        return v
    if u == "M":
        return v / 1000.0
    if u == "K":
        return v / 1_000_000.0
    return v / 1_000_000_000.0


def main() -> None:
    p = argparse.ArgumentParser(description="Import and quality-gate a TSX screener CSV into src/data/tsx-screener.csv")
    p.add_argument("source_csv", help="Path to source TSX screener CSV (e.g. tsx-2026-12-01.csv)")
    p.add_argument("--close-date", required=True, help="Market close date inside snapshot (YYYY-MM-DD)")
    p.add_argument("--min-mcap-b", type=float, default=0.25, help="Minimum market cap in C$B to include (default 0.25)")
    args = p.parse_args()

    src = Path(args.source_csv)
    if not src.exists():
        raise SystemExit(f"Source CSV not found: {src}")

    with src.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        headers = reader.fieldnames or []
        rows = list(reader)

    kept = []
    indexable = 0
    for r in rows:
        tk = (r.get("Symbol") or r.get("Ticker") or "").strip()
        price_raw = (r.get("Price") or "").replace("$", "").replace(",", "").strip()
        mcap_b = parse_mcap_b(r.get("Market Capitalization") or r.get("MarketCap") or r.get("Market cap"))
        try:
            price = float(price_raw)
        except ValueError:
            price = 0.0
        if not tk or price <= 0 or mcap_b is None or mcap_b < args.min_mcap_b:
            continue
        if mcap_b >= 0.5:
            indexable += 1
        kept.append(r)

    OUT_CSV.parent.mkdir(parents=True, exist_ok=True)
    with OUT_CSV.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=headers)
        writer.writeheader()
        writer.writerows(kept)

    meta = {
        "sourceFile": src.name,
        "closeDate": args.close_date,
        "sourceRows": len(rows),
        "importedRows": len(kept),
        "indexableRows": indexable,
    }
    OUT_META.write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    print(
        f"Imported {len(kept)}/{len(rows)} rows (>= C${args.min_mcap_b}B) into {OUT_CSV}\n"
        f"Indexable hubs (>= C$0.5B): {indexable} | Meta written to {OUT_META}\n"
        f"Next step: run `npm run build` to generate expanded /stocks/tsx/ hubs."
    )


if __name__ == "__main__":
    main()
