#!/usr/bin/env python3
"""Add the background photos a StockSummarizer stock video used to its blog post.

For one post (ticker + date, or post slug) the script:
  1. finds the background photos the landscape video used:
       - Remotion props  artifacts/remotion_props*.json  "backgroundImage"  -> public/<ticker>_bg_*.jpg
         (falls back to the props build script, then to public/<ticker>_bg_*.jpg)
       - a still from the raw opening clip (research/ source video when it can be matched,
         otherwise the project's public/<ticker>_hook_clip.mp4) - never a rendered frame
       - the thumbnail background (--bg in shorts/<pkg>/thumbnail_cli.txt, or
         "(also used in thumbnail)" in credits.md)
  2. drops duplicates and near-duplicates (perceptual dHash), and anything in --exclude
  3. picks 3-5 photos and centre-crops them to 16:9, writing 1280x720 and 640x360
     WebP + JPEG to public/images/summaries/<ticker>-<date>-<desc>.*
  4. inserts <figure class="sector-photo"><picture> blocks before these headings, in order:
       ## What happened | the news subsection (first ### under What happened) |
       ### Overview table | ## Bull case | ## Bear case
     Headings that do not exist are skipped. Alt text and captions carry the
     credit and licence from the package credits.md; AI backgrounds keep the AI disclosure.

Idempotent: a post that already has /images/summaries/<ticker>-<date>- figures is left alone
(use --force to rebuild). --dry-run prints the plan and writes nothing.

Examples
  python3 tools/blog_video_backgrounds.py --ticker AGI --date 2026-12-29 --dry-run
  python3 tools/blog_video_backgrounds.py --slug 2026-12-29-agi-alamos-gold-buyback-renewal
  python3 tools/blog_video_backgrounds.py --ticker ACO.X --date 2026-12-25 \
      --project /workspace/OpenMontage/projects/aco-emera-merger-vote
"""
from __future__ import annotations

import argparse
import glob
import hashlib
import html
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

REPO_DEFAULT = Path(__file__).resolve().parents[1]
SHORTS_DEFAULT = Path("/workspace/stocksummarizer/shorts")
PROJECTS_DEFAULT = Path("/workspace/OpenMontage/projects")

MAX_PHOTOS = 5
MIN_PHOTOS = 3
DHASH_DUP = 60  # 256-bit dHash distance below which two photos count as near-duplicates

LICENCE_URLS = [
    (r"CC BY-SA 4\.0", "https://creativecommons.org/licenses/by-sa/4.0/"),
    (r"CC BY-SA 3\.0", "https://creativecommons.org/licenses/by-sa/3.0/"),
    (r"CC BY-SA 2\.0", "https://creativecommons.org/licenses/by-sa/2.0/"),
    (r"CC BY 4\.0", "https://creativecommons.org/licenses/by/4.0/"),
    (r"CC BY 3\.0", "https://creativecommons.org/licenses/by/3.0/"),
    (r"CC BY 2\.0", "https://creativecommons.org/licenses/by/2.0/"),
    (r"CC0", "https://creativecommons.org/publicdomain/zero/1.0/"),
    (r"[Pp]ublic domain", "https://creativecommons.org/publicdomain/mark/1.0/"),
    (r"Pexels License", "https://www.pexels.com/license/"),
]


def log(msg: str) -> None:
    print(msg, file=sys.stderr)


def norm_ticker(t: str) -> str:
    return re.sub(r"[^a-z0-9]", "", t.lower().split(".")[0])


# ---------------------------------------------------------------- locating things
def find_post(repo: Path, slug: str | None, ticker: str | None, date: str | None) -> Path:
    briefs = repo / "src/content/briefs"
    if slug:
        slug = slug.strip("/").split("/")[-1]
        slug = slug[:-3] if slug.endswith(".md") else slug
        p = briefs / f"{slug}.md"
        if p.exists():
            return p
        hits = [h for h in briefs.glob("*.md") if h.stem.lower() == slug.lower()]
        if hits:
            return hits[0]
        raise SystemExit(f"post not found for slug {slug}")
    if not (ticker and date):
        raise SystemExit("give --slug, or --ticker and --date")
    t = norm_ticker(ticker)
    hits = sorted(h for h in briefs.glob(f"{date}-*.md")
                  if h.stem.split("-")[3].lower() == t)
    if not hits:
        raise SystemExit(f"no post for {ticker} on {date} in {briefs}")
    return hits[0]


def post_date_ticker(post: Path) -> tuple[str, str]:
    parts = post.stem.split("-")
    return "-".join(parts[:3]), parts[3]


def find_package(shorts: Path, ticker: str, date: str, explicit: str | None) -> Path | None:
    if explicit:
        return Path(explicit)
    t = norm_ticker(ticker)
    cands = sorted(d for d in shorts.glob(f"*-{date}") if d.is_dir()
                   and norm_ticker(d.name[: -(len(date) + 1)]).startswith(t))
    return cands[0] if cands else None


def find_project(ticker: str, package: Path | None, explicit: str | None) -> Path | None:
    if explicit:
        return Path(explicit)
    t = norm_ticker(ticker)
    if package:
        for f in ("thumbnail_cli.txt", "finalize_after_upload.sh", "packaging.md", "credits.md"):
            p = package / f
            if p.exists():
                m = re.search(r"/workspace/OpenMontage/projects/([A-Za-z0-9._-]+)", p.read_text(errors="ignore"))
                if m and (PROJECTS_DEFAULT / m.group(1)).is_dir():
                    return PROJECTS_DEFAULT / m.group(1)
    cands = [d for d in PROJECTS_DEFAULT.glob("*") if d.is_dir()
             and (list((d / "public").glob(f"{t}_bg_*")) or list((d / "public").glob(f"{t}_hook_clip.*")))]
    if len(cands) == 1:
        return cands[0]
    if cands:
        cands.sort(key=lambda d: d.stat().st_mtime, reverse=True)
        log(f"note: several projects match {ticker}; using {cands[0]}")
        return cands[0]
    return None


# ---------------------------------------------------------------- candidates
def props_backgrounds(project: Path, ticker: str) -> tuple[list[str], str | None, str]:
    """Return (background file names in order of first appearance, hook video name, source)."""
    t = norm_ticker(ticker)
    props = sorted((project / "artifacts").glob("remotion_props*.json"))
    props.sort(key=lambda p: (p.name != "remotion_props_v1.json", p.name))
    for p in props:
        try:
            txt = p.read_text()
        except OSError:
            continue
        names: list[str] = []
        for m in re.finditer(r'"backgroundImage"\s*:\s*"([^"]+)"', txt):
            n = os.path.basename(m.group(1))
            if n not in names:
                names.append(n)
        hv = re.search(r'"backgroundVideo"\s*:\s*"([^"]+)"', txt)
        if names:
            return names, (os.path.basename(hv.group(1)) if hv else None), str(p)
    # fallback: props build script (older builds, e.g. TVK)
    for s in sorted((project / "scripts").glob("*.py")):
        txt = s.read_text(errors="ignore")
        names = []
        for m in re.finditer(rf'({t}_bg_[A-Za-z0-9_\-]+\.(?:jpg|jpeg|png|webp))', txt, re.I):
            if m.group(1) not in names:
                names.append(m.group(1))
        if names:
            hv = re.search(rf'({t}_hook_clip\.\w+)', txt)
            return names, (hv.group(1) if hv else None), str(s)
    names = sorted(os.path.basename(f) for f in glob.glob(str(project / "public" / f"{t}_bg_*.*")))
    hooks = sorted(glob.glob(str(project / "public" / f"{t}_hook_clip.*")))
    return names, (os.path.basename(hooks[0]) if hooks else None), "public/ glob"


def thumbnail_bg(package: Path | None, credits: str) -> str | None:
    if package and (package / "thumbnail_cli.txt").exists():
        m = re.search(r"--bg\s+(\S+)", (package / "thumbnail_cli.txt").read_text())
        if m:
            return os.path.basename(m.group(1).strip("'\""))
    for line in credits.splitlines():
        if "thumbnail" in line.lower() and "_bg_" in line:
            m = re.search(r"([A-Za-z0-9_\-]+_bg_[A-Za-z0-9_\-]+\.\w+)", line)
            if m and re.search(r"also used in (the )?thumbnail|used in thumbnail|thumbnail", line, re.I):
                return m.group(1)
    return None


def extract_frame(video: Path, t: float, out: Path) -> bool:
    r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(video),
                        "-frames:v", "1", str(out)], capture_output=True)
    return r.returncode == 0 and out.exists()


def video_duration(video: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 5.0


def dhash(im: Image.Image, n: int = 16) -> int:
    im = im.convert("L").resize((n + 1, n))
    px = im.tobytes()
    bits = 0
    for y in range(n):
        for x in range(n):
            bits = (bits << 1) | (px[y * (n + 1) + x] > px[y * (n + 1) + x + 1])
    return bits


def hdist(a: int, b: int) -> int:
    return bin(a ^ b).count("1")


def md5(p: Path) -> str:
    return hashlib.md5(p.read_bytes()).hexdigest()


def hook_still(project: Path, hook_name: str | None, tmp: Path) -> tuple[Path | None, str]:
    """A still from the raw opening clip. Prefer the raw source clip in research/ when it matches."""
    if not hook_name:
        hooks = sorted((project / "public").glob("*hook_clip.*"))
        if not hooks:
            return None, ""
        hook_name = hooks[0].name
    hook = project / "public" / hook_name
    if not hook.exists():
        return None, ""
    dur = video_duration(hook)
    refs = []
    for i, frac in enumerate((0.2, 0.5, 0.8)):
        f = tmp / f"hookref{i}.jpg"
        if extract_frame(hook, dur * frac, f):
            refs.append(dhash(Image.open(f)))
    raw = None
    research = project / "research"
    if refs and research.is_dir():
        best = None
        for v in sorted(research.rglob("*.mp4")):
            vd = video_duration(v)
            hits = 0
            for i in range(0, int(vd * 2) + 1):
                f = tmp / "rawprobe.jpg"
                if not extract_frame(v, i / 2, f):
                    continue
                h = dhash(Image.open(f))
                if min(hdist(h, r) for r in refs) <= 20:
                    hits += 1
            if hits >= 2 and (best is None or hits > best[0]):
                best = (hits, v)
        if best:
            raw = best[1]
    src = raw or hook
    sd = video_duration(src)
    out = tmp / "hook_still.jpg"
    # a little way in, so the frame is past any fade-in from black
    if not extract_frame(src, min(max(sd * 0.5, 0.5), max(sd - 0.1, 0)), out):
        return None, ""
    return out, ("raw opening clip " + str(src.relative_to(project))) if raw else ("opening clip " + hook.name)


# ---------------------------------------------------------------- credits
def hook_credit_entry(text: str) -> str | None:
    """The credit line for the opening clip: a line naming the hook clip, preferring one with a licence."""
    best = None
    for line in text.splitlines():
        if "hook_clip" in line:
            if best is None or ("by " in line and "by " not in best):
                best = line.strip().lstrip("-*0123456789. ").strip()
    return best


def parse_credits(text: str) -> dict[str, str]:
    """Map file name -> the credit text on its line."""
    out: dict[str, str] = {}
    for line in text.splitlines():
        files = re.findall(r"([A-Za-z0-9_\-]+\.(?:jpg|jpeg|png|webp|mp4))", line)
        if not files:
            continue
        body = line.strip().lstrip("-*0123456789. ").strip()
        for f in files:
            out.setdefault(f, body)
    return out


def credit_sentence(entry: str, fname: str) -> tuple[str, bool]:
    """Turn a credits.md line into 'Photo: Author, <licence>, via Source.' Returns (html, is_ai)."""
    is_ai = bool(re.search(r"AI-generated", entry, re.I))
    if is_ai:
        desc = entry
        m = re.search(r"—\s*(.+)$", entry)
        if m:
            desc = m.group(1)
        desc = re.sub(r"\s*\([^)]*(?:two-step|muted|used in|thumbnail)[^)]*\)", "", desc).strip().rstrip(".")
        if not re.search(r"AI-generated", desc):
            desc += " (AI-generated illustration)"
        desc = desc[0].upper() + desc[1:] if desc else "AI-generated illustration"
        return html.escape(desc) + ".", True
    urls = [u.rstrip(".)").rstrip(")") for u in re.findall(r"https?://[^\s]+", entry)]
    src_url = urls[0] if urls else None
    lic = None
    for pat, url in LICENCE_URLS:
        m = re.search(pat, entry)
        if m:
            lic = (m.group(0), url)
            break
    author = None
    m = re.search(r"\bby\s+(.+?)(?:,\s*(?:CC|public domain|Public domain|Pexels)|\s*\(Pexels ID|\s*,\s*via|\s*\(https?://)", entry)
    if m:
        author = m.group(1).strip().strip('"')
        author = re.sub(r"\s+from\s+US$", "", author)
    via = None
    if re.search(r"Wikimedia Commons", entry):
        via = "Wikimedia Commons"
    elif re.search(r"Pexels", entry):
        via = "Pexels"
    parts = []
    if author:
        parts.append(html.escape(author))
    if lic:
        parts.append(f'<a href="{lic[1]}">{html.escape(lic[0])}</a>')
    s = "Photo: " + ", ".join(parts) if parts else "Photo"
    if via:
        if via == "Wikimedia Commons" and src_url:
            s += f', via <a href="{html.escape(src_url)}">{via}</a>'
        else:
            s += f", via {via}"
    return s + ".", False


def commons_meta_credits(project: Path) -> dict[str, str]:
    """Fallback when the package has no credits.md: match public bg files to research/assets originals."""
    metas = list(project.rglob("commons_meta.json")) + list(project.rglob("meta.json"))
    originals: dict[str, dict] = {}
    for mp in metas:
        try:
            data = json.loads(mp.read_text())
        except Exception:
            continue
        if isinstance(data, dict):
            data = data.get("images") or data.get("files") or list(data.values())
        for e in data if isinstance(data, list) else []:
            if not isinstance(e, dict) or "file" not in e:
                continue
            f = mp.parent / os.path.basename(e["file"])
            if not f.exists():
                f = project / e["file"]
            if f.exists():
                originals[md5(f)] = e
    out = {}
    for bg in (project / "public").glob("*_bg_*"):
        e = originals.get(md5(bg))
        if e:
            title = e.get("title", "")
            author = e.get("artist") or e.get("author") or ""
            lic = e.get("license", "")
            page = e.get("page", "")
            out[bg.name] = f'{bg.name} — "{title.replace("File:", "")}" by {author}, {lic}, via Wikimedia Commons ({page})'
    return out


# ---------------------------------------------------------------- post structure
SLOTS = [
    ("what-happened", re.compile(r"^## What happened\b")),
    ("news-subsection", None),
    ("overview-table", re.compile(r"^### Overview table\b")),
    ("bull-case", re.compile(r"^## Bull case\b")),
    ("bear-case", re.compile(r"^## Bear case\b")),
]


def find_slots(lines: list[str]) -> list[tuple[str, int]]:
    slots = []
    wh = next((i for i, l in enumerate(lines) if SLOTS[0][1].match(l)), None)
    if wh is not None:
        slots.append(("what-happened", wh))
        # first ### heading between What happened and the next ## heading
        for j in range(wh + 1, len(lines)):
            if lines[j].startswith("## "):
                break
            if lines[j].startswith("### "):
                slots.append(("news-subsection", j))
                break
    for name, rx in SLOTS[2:]:
        i = next((k for k, l in enumerate(lines) if rx.match(l)), None)
        if i is not None:
            slots.append((name, i))
    return slots


def figure_html(base: str, alt: str, caption: str) -> str:
    sizes = "(min-width: 768px) 720px, calc(100vw - 2rem)"
    b = f"/images/summaries/{base}"
    return (
        '<figure class="sector-photo">\n'
        "  <picture>\n"
        f'    <source type="image/webp" srcset="{b}-640.webp 640w, {b}.webp 1280w" sizes="{sizes}" />\n'
        f'    <img src="{b}.jpg" srcset="{b}-640.jpg 640w, {b}.jpg 1280w" sizes="{sizes}" alt="{html.escape(alt, quote=True)}" width="1280" height="720" loading="lazy" decoding="async" />\n'
        "  </picture>\n"
        f"  <figcaption>{caption}</figcaption>\n"
        "</figure>\n"
    )


def crop_16x9(im: Image.Image) -> Image.Image:
    im = im.convert("RGB")
    w, h = im.size
    target = 16 / 9
    if w / h > target:
        nw = int(round(h * target))
        left = (w - nw) // 2
        im = im.crop((left, 0, left + nw, h))
    elif w / h < target:
        nh = int(round(w / target))
        top = (h - nh) // 2
        im = im.crop((0, top, w, top + nh))
    return im


def save_variants(im: Image.Image, outdir: Path, base: str) -> list[Path]:
    written = []
    for width, suffix in ((1280, ""), (640, "-640")):
        r = im.resize((width, width * 9 // 16), Image.LANCZOS)
        for ext, kw in (("jpg", dict(quality=82, progressive=True, optimize=True)), ("webp", dict(quality=80, method=6))):
            p = outdir / f"{base}{suffix}.{ext}"
            q = kw["quality"]
            while True:
                r.save(p, **{**kw, "quality": q})
                if p.stat().st_size < 200_000 or q <= 50:
                    break
                q -= 5
            written.append(p)
    return written


def desc_from_name(name: str, ticker: str) -> str:
    stem = Path(name).stem.lower()
    stem = re.sub(rf"^{norm_ticker(ticker)}_bg_", "", stem)
    stem = re.sub(r"[^a-z0-9]+", "-", stem).strip("-")
    return stem or "background"


def default_alt(desc_words: str, credit_entry: str) -> str:
    m = re.search(r'"([^"]+)"', credit_entry or "")
    if m and not re.search(r"AI-generated", credit_entry):
        t = re.sub(r"\.(jpe?g|png)$", "", m.group(1), flags=re.I)
        t = t.replace('"', "")
        t = re.sub(r"^\d+\s*[-–]\s*", "", t)
        return t.strip()
    return desc_words.replace("-", " ").capitalize()


# ---------------------------------------------------------------- main
def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ticker")
    ap.add_argument("--date", help="post date YYYY-MM-DD")
    ap.add_argument("--slug", help="post slug, e.g. 2026-12-29-agi-alamos-gold-buyback-renewal")
    ap.add_argument("--post", help="path to the post .md (alternative to --slug)")
    ap.add_argument("--project", help="OpenMontage project dir (default: found from the package)")
    ap.add_argument("--package", help="shorts package dir (default: /workspace/stocksummarizer/shorts/<ticker>-<date>)")
    ap.add_argument("--repo", default=str(REPO_DEFAULT), help="Astro repo root (default: the repo this script is in)")
    ap.add_argument("--shorts", default=str(SHORTS_DEFAULT))
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true", help="remove this post's existing background figures and redo them")
    ap.add_argument("--exclude", default="", help="comma-separated source file names to skip (e.g. agi_bg_ore2.jpg,hook)")
    ap.add_argument("--max", type=int, default=MAX_PHOTOS)
    ap.add_argument("--meta", help="JSON file with per-photo overrides: {source: {desc, alt, caption}}")
    args = ap.parse_args()

    repo = Path(args.repo).resolve()
    if args.post:
        post = Path(args.post).resolve()
        date, ftk = post_date_ticker(post)
    else:
        post = find_post(repo, args.slug, args.ticker, args.date)
        date, ftk = post_date_ticker(post)
    ticker = args.ticker or ftk
    t = norm_ticker(ticker)
    package = find_package(Path(args.shorts), ftk, date, args.package)
    project = find_project(ftk, package, args.project)
    if project is None or not project.is_dir():
        raise SystemExit(f"could not find the OpenMontage project for {ticker} {date}; pass --project")
    credits_text = ""
    credits_src = ""
    for c in [package / "credits.md" if package else None, project / "credits.md"]:
        if c and c.exists():
            credits_text = c.read_text()
            credits_src = str(c)
            break
    credits = parse_credits(credits_text)
    hook_entry = hook_credit_entry(credits_text)
    if hook_entry:
        for k in [k for k in credits if "hook_clip" in k]:
            credits[k] = hook_entry
    if not credits_text:
        credits = commons_meta_credits(project)
        credits_src = "project commons metadata (no credits.md)" if credits else "none"
    overrides = json.loads(Path(args.meta).read_text()) if args.meta else {}
    exclude = {e.strip() for e in args.exclude.split(",") if e.strip()}

    text = post.read_text()
    marker = f"/images/summaries/{t}-{date}-"
    already = marker in text
    if already and not args.force:
        print(json.dumps({"post": str(post), "status": "already-has-photos", "figures": text.count('<figure class="sector-photo">')}, indent=2))
        return 0

    tmp = Path(tempfile.mkdtemp(prefix="blogbg-"))
    try:
        names, hook_name, props_src = props_backgrounds(project, ftk)
        cands = []  # dicts: key, path, kind
        hs, hs_src = hook_still(project, hook_name, tmp)
        if hs and "hook" not in exclude:
            cands.append({"key": "hook", "path": hs, "kind": "hook", "src": hs_src,
                          "credit_file": hook_name})
        for n in names:
            p = project / "public" / n
            if not p.exists() or n in exclude:
                continue
            cands.append({"key": n, "path": p, "kind": "bg", "src": f"public/{n}", "credit_file": n})
        tb = thumbnail_bg(package, credits_text)
        for c in cands:
            c["thumb"] = (c["key"] == tb)
            c["hash"] = dhash(Image.open(c["path"]))

        # dedupe (keep the first occurrence; a hook still that duplicates a bg photo is dropped in favour of... keep hook first)
        uniq = []
        dropped = []
        for c in cands:
            dup = next((u for u in uniq if hdist(u["hash"], c["hash"]) < DHASH_DUP), None)
            if dup:
                if c["thumb"] and not dup["thumb"]:
                    dup["thumb"] = True
                dropped.append(f'{c["key"]} (near-duplicate of {dup["key"]})')
                continue
            uniq.append(c)

        lines = text.split("\n")
        if already and args.force:
            lines = strip_existing(lines, marker)
        slots = find_slots(lines)
        n_want = min(args.max, len(slots), len(uniq))
        chosen = uniq[:n_want]
        # make sure the thumbnail background is represented when there is room pressure
        if len(uniq) > n_want and not any(c["thumb"] for c in chosen):
            th = next((c for c in uniq if c["thumb"]), None)
            if th and chosen:
                chosen[-1] = th
                chosen.sort(key=lambda c: uniq.index(c))
        if len(chosen) < MIN_PHOTOS:
            log(f"warning: only {len(chosen)} usable photos/slots (want {MIN_PHOTOS}-{MAX_PHOTOS})")

        plan = []
        for c, (slot, idx) in zip(chosen, slots):
            ov = overrides.get(c["key"], {})
            if c["kind"] == "hook":
                desc = ov.get("desc", "hook")
            else:
                desc = ov.get("desc", desc_from_name(c["key"], ftk))
            base = f"{t}-{date}-{desc}"
            entry = credits.get(c["credit_file"], "")
            if c["kind"] == "hook" and not entry:
                entry = next((v for k, v in credits.items() if "hook_clip" in k), "")
            credit_html, is_ai = credit_sentence(entry, c["credit_file"]) if entry else ("", False)
            if c["kind"] == "hook":
                lead = ov.get("caption", "From the opening clip of the video.")
            else:
                lead = ov.get("caption", default_alt(desc, entry).rstrip(".") + ".")
                if c["thumb"]:
                    lead += " This photo is also the background of the video thumbnail."
            cap = lead + (" " + credit_html if credit_html else "")
            if c["kind"] != "hook" and not is_ai:
                cap += " Cropped and resized."
            if is_ai and "AI-generated" not in cap:
                cap += " AI-generated illustration."
            alt = ov.get("alt", default_alt(desc, entry) if c["kind"] != "hook" else "Still from the opening clip of the video")
            plan.append({"slot": slot, "line": idx + 1, "source": c["src"], "file_base": base,
                         "thumbnail_bg": c["thumb"], "ai": is_ai, "alt": alt, "caption": cap,
                         "credit_entry": entry})

        report = {"post": str(post), "project": str(project), "package": str(package) if package else None,
                  "backgrounds_from": props_src, "credits_from": credits_src,
                  "slots_found": [s for s, _ in slots], "dropped_duplicates": dropped,
                  "photos": plan, "dry_run": args.dry_run}
        print(json.dumps(report, indent=2, ensure_ascii=False))
        if args.dry_run:
            return 0

        outdir = repo / "public/images/summaries"
        outdir.mkdir(parents=True, exist_ok=True)
        by_key = {c["src"]: c for c in chosen}
        for p in plan:
            im = crop_16x9(Image.open(by_key[p["source"]]["path"]))
            save_variants(im, outdir, p["file_base"])

        # insert from the bottom so earlier indices stay valid
        for p in sorted(plan, key=lambda p: p["line"], reverse=True):
            idx = p["line"] - 1
            block = figure_html(p["file_base"], p["alt"], p["caption"]).rstrip("\n").split("\n")
            # keep exactly one blank line before the heading and one after the figure
            j = idx
            while j > 0 and lines[j - 1].strip() == "":
                j -= 1
            lines[j:idx] = [""] + block + [""]
        post.write_text("\n".join(lines))
        print(f"inserted {len(plan)} figures into {post}", file=sys.stderr)
        return 0
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def strip_existing(lines: list[str], marker: str) -> list[str]:
    out = []
    i = 0
    while i < len(lines):
        if lines[i].startswith('<figure class="sector-photo">'):
            j = i
            while j < len(lines) and "</figure>" not in lines[j]:
                j += 1
            block = "\n".join(lines[i:j + 1])
            if marker in block:
                i = j + 1
                # swallow one following blank line
                if i < len(lines) and lines[i].strip() == "":
                    i += 1
                continue
        out.append(lines[i])
        i += 1
    return out


if __name__ == "__main__":
    sys.exit(main())
