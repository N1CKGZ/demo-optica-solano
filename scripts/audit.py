#!/usr/bin/env python3
"""
Automated Playwright Visual, Accessibility, Interactive & Anti-Slop Audit
for Óptica Solano.

Usage:
  python3 scripts/audit.py --url http://127.0.0.1:4173 --out-dir audit-output
  python3 scripts/audit.py --url http://127.0.0.1:4173 --out-dir audit-output --strict
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from playwright.sync_api import sync_playwright

BANNED_FONTS = [
    "fraunces",
    "plus jakarta sans",
    "inter",
    "roboto",
    "playfair display",
    "space grotesk",
]

BANNED_COPY_PHRASES = [
    "eleva tu experiencia",
    "eleva tu estilo",
    "eleva tu mirada",
    "descubre la excelencia",
    "descubre la magia",
    "en el corazón de",
    "en el corazon de",
    "más que un",
    "mas que un",
    "pasión por el detalle",
    "pasion por el detalle",
    "redefiniendo el arte",
    "donde la tradición se encuentra",
    "donde la tradicion se encuentra",
    "comprometidos con la calidad",
    "sumérgete en",
    "sumergete en",
    "transforma tu mirada",
    "transforma tu estilo",
    "tu aliado ideal",
    "sitio de muestra",
    "calle de muestra",
    "america/mexico_city",
    "websfactory",
]

CONTRAST_AND_DOM_JS = r"""
() => {
  function parseRgba(str) {
    if (!str) return null;
    const m = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
    if (!m) return null;
    return {
      r: parseFloat(m[1]),
      g: parseFloat(m[2]),
      b: parseFloat(m[3]),
      a: m[4] !== undefined ? parseFloat(m[4]) : 1,
    };
  }

  function blend(fg, bg) {
    const a = fg.a;
    return {
      r: fg.r * a + bg.r * (1 - a),
      g: fg.g * a + bg.g * (1 - a),
      b: fg.b * a + bg.b * (1 - a),
      a: 1,
    };
  }

  function effectiveBg(el) {
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const bg = parseRgba(getComputedStyle(cur).backgroundColor);
      if (bg && bg.a > 0) layers.push(bg);
      cur = cur.parentElement;
    }
    let acc = { r: 243, g: 242, b: 236, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) {
      acc = blend(layers[i], acc);
    }
    return acc;
  }

  function relLum({ r, g, b }) {
    const toLin = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }

  function contrastRatio(c1, c2) {
    const l1 = relLum(c1);
    const l2 = relLum(c2);
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  // Overflow
  const overflowPx = Math.max(
    0,
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  );

  // Images
  const imgs = Array.from(document.querySelectorAll('img')).map((img) => ({
    src: img.currentSrc || img.getAttribute('src') || '',
    alt: img.getAttribute('alt') || '',
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
  }));
  const brokenImages = imgs.filter((i) => !i.complete || i.naturalWidth === 0);
  const missingAlt = imgs.filter((i) => !i.alt.trim());

  // Loaded webfonts
  const loadedFonts = Array.from(document.fonts)
    .filter((f) => f.status === 'loaded')
    .map((f) => `${f.family} (${f.weight} ${f.style})`);

  // Computed font families across key elements
  const fontSampleSelectors = ['body', 'h1', 'h2', 'h3', 'p', 'button', 'nav a'];
  const computedFonts = {};
  for (const sel of fontSampleSelectors) {
    const el = document.querySelector(sel);
    if (el) computedFonts[sel] = getComputedStyle(el).fontFamily;
  }

  // Heading & landmarks
  const h1Count = document.querySelectorAll('h1').length;
  const hasMain = !!document.querySelector('main');
  const hasHeader = !!document.querySelector('header');
  const hasFooter = !!document.querySelector('footer');
  const hasTailwindCdn = Array.from(document.querySelectorAll('script')).some((s) =>
    (s.src || '').includes('cdn.tailwindcss.com')
  );

  // Contrast audit on visible text nodes
  const contrastFailures = [];
  const textEls = document.querySelectorAll('h1, h2, h3, h4, p, a, button, li, label');
  for (const el of textEls) {
    const text = (el.textContent || '').trim();
    if (!text) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) continue;
    // Skip visually-hidden sr-only helpers
    if (rect.width <= 2 && rect.height <= 2) continue;

    const fgRaw = parseRgba(cs.color);
    if (!fgRaw) continue;
    const bg = effectiveBg(el);
    const fg = fgRaw.a < 1 ? blend(fgRaw, bg) : fgRaw;
    const ratio = contrastRatio(fg, bg);
    const fontSize = parseFloat(cs.fontSize) || 16;
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const isLarge = fontSize >= 24 || (fontSize >= 18.66 && weight >= 700);
    const minReq = isLarge ? 3.0 : 4.5;
    if (ratio < minReq) {
      contrastFailures.push({
        tag: el.tagName.toLowerCase(),
        text: text.slice(0, 60),
        ratio: Number(ratio.toFixed(2)),
        required: minReq,
        color: cs.color,
        bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`,
      });
    }
  }

  // Stuck opacity: 0 sections after scrolling
  const stuckHidden = [];
  for (const el of document.querySelectorAll('section, article, h1, h2, [data-reveal]')) {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) < 0.05) {
      stuckHidden.push({
        tag: el.tagName.toLowerCase(),
        id: el.id || '',
        className: (el.className || '').toString().slice(0, 60),
      });
    }
  }

  // Body text for cliché scanning
  const bodyText = (document.body.innerText || '').toLowerCase();

  return {
    overflowPx,
    imageCount: imgs.length,
    brokenImages,
    missingAltCount: missingAlt.length,
    loadedFonts: Array.from(new Set(loadedFonts)),
    computedFonts,
    h1Count,
    landmarks: { hasMain, hasHeader, hasFooter },
    hasTailwindCdn,
    contrastFailures: contrastFailures.slice(0, 25),
    stuckHidden: stuckHidden.slice(0, 20),
    bodyText,
  };
}
"""


def smooth_scroll_page(page: Any) -> None:
    total_height = page.evaluate("() => document.body.scrollHeight")
    step = 480
    y = 0
    while y < total_height:
        page.evaluate(f"window.scrollTo(0, {y})")
        page.wait_for_timeout(160)
        y += step
        total_height = page.evaluate("() => document.body.scrollHeight")
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    page.wait_for_timeout(350)
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(350)


def run_audit(url: str, out_dir: Path) -> dict[str, Any]:
    out_dir.mkdir(parents=True, exist_ok=True)

    console_errors: list[str] = []
    page_errors: list[str] = []
    failed_requests: list[dict[str, Any]] = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # 1. DESKTOP PASS (1440x900)
        desktop_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = desktop_ctx.new_page()
        page.on(
            "console",
            lambda msg: console_errors.append(msg.text)
            if msg.type == "error"
            else None,
        )
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on(
            "response",
            lambda res: failed_requests.append({"url": res.url, "status": res.status})
            if res.status >= 400
            else None,
        )

        page.goto(url, wait_until="networkidle", timeout=30000)
        page.evaluate("() => document.fonts.ready")
        page.wait_for_timeout(700)
        page.screenshot(path=str(out_dir / "desktop-above-fold.png"))

        smooth_scroll_page(page)
        page.wait_for_timeout(450)
        page.screenshot(path=str(out_dir / "desktop-full.png"), full_page=True)

        desktop_metrics = page.evaluate(CONTRAST_AND_DOM_JS)

        # Basic interactive sanity checks (tabs/filters & dialogs)
        interactive_report: dict[str, Any] = {
            "tabButtonsFound": 0,
            "tabClickWorked": None,
            "dialogTriggersFound": 0,
            "dialogOpenCloseWorked": None,
        }
        tabs = page.locator('[role="tab"], [data-filter], button[aria-pressed]')
        interactive_report["tabButtonsFound"] = tabs.count()
        if tabs.count() >= 2:
            try:
                tabs.nth(1).click(timeout=2000)
                page.wait_for_timeout(250)
                interactive_report["tabClickWorked"] = True
            except Exception as exc:  # noqa: BLE001
                interactive_report["tabClickWorked"] = f"error: {exc}"

        dialog_triggers = page.locator(
            '[data-open-dossier], [data-open-booking], [aria-haspopup="dialog"]'
        )
        interactive_report["dialogTriggersFound"] = dialog_triggers.count()
        if dialog_triggers.count() >= 1:
            try:
                dialog_triggers.first.click(timeout=2000)
                page.wait_for_timeout(300)
                page.keyboard.press("Escape")
                page.wait_for_timeout(250)
                interactive_report["dialogOpenCloseWorked"] = True
            except Exception as exc:  # noqa: BLE001
                interactive_report["dialogOpenCloseWorked"] = f"error: {exc}"

        desktop_ctx.close()

        # 2. MOBILE PASS (390x844)
        mobile_ctx = browser.new_context(
            viewport={"width": 390, "height": 844},
            has_touch=True,
            is_mobile=True,
        )
        mpage = mobile_ctx.new_page()
        mpage.on(
            "console",
            lambda msg: console_errors.append(f"[mobile] {msg.text}")
            if msg.type == "error"
            else None,
        )
        mpage.on("pageerror", lambda err: page_errors.append(f"[mobile] {err}"))
        mpage.goto(url, wait_until="networkidle", timeout=30000)
        mpage.evaluate("() => document.fonts.ready")
        mpage.wait_for_timeout(600)
        mpage.screenshot(path=str(out_dir / "mobile-above-fold.png"))

        smooth_scroll_page(mpage)
        mpage.wait_for_timeout(400)
        mpage.screenshot(path=str(out_dir / "mobile-full.png"), full_page=True)

        mobile_overflow = mpage.evaluate(
            "() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)"
        )
        mobile_nav_check = mpage.evaluate(
            r"""() => {
              const header = document.querySelector('header');
              if (!header) return { hasHeader: false, hasVisibleMenuButton: false, hasVisibleLinks: false };
              const buttons = Array.from(header.querySelectorAll('button')).filter((b) => {
                const r = b.getBoundingClientRect();
                const cs = getComputedStyle(b);
                return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
              });
              const navLinks = Array.from(header.querySelectorAll('nav a')).filter((a) => {
                const r = a.getBoundingClientRect();
                const cs = getComputedStyle(a);
                return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
              });
              return {
                hasHeader: true,
                hasVisibleMenuButton: buttons.length > 0,
                hasVisibleLinks: navLinks.length > 0,
              };
            }"""
        )
        mobile_ctx.close()

        # 3. REDUCED-MOTION PASS
        rm_ctx = browser.new_context(
            viewport={"width": 1440, "height": 900},
            reduced_motion="reduce",
        )
        rpage = rm_ctx.new_page()
        rpage.goto(url, wait_until="networkidle", timeout=30000)
        rpage.evaluate("() => document.fonts.ready")
        rpage.wait_for_timeout(300)
        rm_metrics = rpage.evaluate(
            r"""() => {
              const h1 = document.querySelector('h1');
              const h1Opacity = h1 ? parseFloat(getComputedStyle(h1).opacity) : null;
              const hiddenSections = Array.from(document.querySelectorAll('section, main > *'))
                .filter((el) => {
                  const r = el.getBoundingClientRect();
                  const cs = getComputedStyle(el);
                  return r.height > 0 && cs.display !== 'none' && parseFloat(cs.opacity) < 0.9;
                }).length;
              return { h1Opacity, hiddenSections };
            }"""
        )
        rm_ctx.close()
        browser.close()

    # Anti-slop checks on desktop metrics
    body_text = desktop_metrics.pop("bodyText", "")
    banned_copy_hits = [p for p in BANNED_COPY_PHRASES if p in body_text]

    banned_font_hits: list[str] = []
    for sel, fam in desktop_metrics["computedFonts"].items():
        fam_lower = fam.lower()
        for bf in BANNED_FONTS:
            if bf in fam_lower:
                banned_font_hits.append(f"{sel}: {fam}")

    critical_failures: list[str] = []
    if console_errors:
        critical_failures.append(f"Console errors: {len(console_errors)}")
    if page_errors:
        critical_failures.append(f"Page errors: {len(page_errors)}")
    if failed_requests:
        critical_failures.append(f"Failed HTTP requests: {len(failed_requests)}")
    if desktop_metrics["brokenImages"]:
        critical_failures.append(
            f"Broken images: {len(desktop_metrics['brokenImages'])}"
        )
    if desktop_metrics["overflowPx"] > 1:
        critical_failures.append(
            f"Desktop horizontal overflow: {desktop_metrics['overflowPx']}px"
        )
    if mobile_overflow > 1:
        critical_failures.append(f"Mobile horizontal overflow: {mobile_overflow}px")
    if desktop_metrics["h1Count"] != 1:
        critical_failures.append(f"Expected 1 <h1>, found {desktop_metrics['h1Count']}")
    if desktop_metrics["hasTailwindCdn"]:
        critical_failures.append("Tailwind Play CDN detected!")
    if banned_font_hits:
        critical_failures.append(f"Banned fonts detected: {banned_font_hits}")
    if banned_copy_hits:
        critical_failures.append(f"Banned AI-slop copy phrases: {banned_copy_hits}")
    if desktop_metrics["stuckHidden"]:
        critical_failures.append(
            f"Elements stuck at opacity 0 after scroll: {len(desktop_metrics['stuckHidden'])}"
        )
    if desktop_metrics["contrastFailures"]:
        critical_failures.append(
            f"WCAG AA contrast failures: {len(desktop_metrics['contrastFailures'])}"
        )
    if (
        mobile_nav_check["hasHeader"]
        and not mobile_nav_check["hasVisibleMenuButton"]
        and not mobile_nav_check["hasVisibleLinks"]
    ):
        critical_failures.append("Mobile navigation missing (no visible links or menu button)")
    if rm_metrics["h1Opacity"] is not None and rm_metrics["h1Opacity"] < 0.95:
        critical_failures.append(
            f"Reduced-motion h1 opacity too low: {rm_metrics['h1Opacity']}"
        )

    report = {
        "url": url,
        "screenshots": {
            "desktopAboveFold": str(out_dir / "desktop-above-fold.png"),
            "desktopFull": str(out_dir / "desktop-full.png"),
            "mobileAboveFold": str(out_dir / "mobile-above-fold.png"),
            "mobileFull": str(out_dir / "mobile-full.png"),
        },
        "consoleErrors": console_errors,
        "pageErrors": page_errors,
        "failedRequests": failed_requests,
        "desktop": desktop_metrics,
        "mobile": {
            "overflowPx": mobile_overflow,
            "navCheck": mobile_nav_check,
        },
        "reducedMotion": rm_metrics,
        "interactive": interactive_report,
        "antiSlop": {
            "bannedFontHits": banned_font_hits,
            "bannedCopyHits": banned_copy_hits,
        },
        "criticalFailures": critical_failures,
        "passed": len(critical_failures) == 0,
    }

    report_path = out_dir / "audit-report.json"
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description="Playwright Visual & Anti-Slop Audit")
    parser.add_argument("--url", required=True, help="Target URL, e.g. http://127.0.0.1:4173")
    parser.add_argument("--out-dir", default="audit-output", help="Directory for screenshots and report")
    parser.add_argument("--strict", action="store_true", help="Exit 1 if any critical failures are found")
    args = parser.parse_args()

    report = run_audit(args.url, Path(args.out_dir))
    print(f"Audit complete for {args.url}")
    print(f"  Report: {Path(args.out_dir) / 'audit-report.json'}")
    print(f"  Images: {report['desktop']['imageCount']} (broken: {len(report['desktop']['brokenImages'])})")
    print(f"  Loaded fonts: {len(report['desktop']['loadedFonts'])}")
    print(f"  Overflow: desktop={report['desktop']['overflowPx']}px, mobile={report['mobile']['overflowPx']}px")
    print(f"  Contrast failures: {len(report['desktop']['contrastFailures'])}")
    print(f"  Critical failures: {len(report['criticalFailures'])}")
    for item in report["criticalFailures"]:
        print(f"    - {item}")

    if args.strict and not report["passed"]:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
