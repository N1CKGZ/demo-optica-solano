# DESIGN.md — Óptica Solano Art Direction & System Contract

> **Brand**: **Óptica Solano** — Casa de Anteojería Artesanal, Taller de Armazones y Optometría Clínica
> **Location**: Colima 184, Planta Baja, Colonia Roma Norte, Cuauhtémoc, 06700 Ciudad de México
> **Language**: Natural Mexican Spanish (`es-MX`)
> **Tone**: Calm, architectural, clinically trustworthy, tactilely artisanal—like visiting an independent Kyoto/Milan/CDMX optical studio on a bright morning.

---

## 1. Material-Derived Color System (`oklch` + Hex)

Pulled from physical studio materials: mineral limestone travertine, optical blueprint cobalt, bottle-glass green mineral lenses, and deep optical slate ink.

| Role | Token | Hex | `oklch()` | Usage & Ratio |
|---|---|---|---|---|
| **Primary Surface** | `--bg-paper` | `#F3F2EC` | `oklch(0.957 0.009 98)` | Main canvas (~60% of viewport) |
| **Secondary Surface** | `--bg-stone` | `#E7E5DC` | `oklch(0.920 0.013 96)` | Subtle bands, spec drawers, warm editorial plates (~20%) |
| **Primary Ink / Dark Band** | `--ink-slate` | `#121E24` | `oklch(0.228 0.022 224)` | Primary typography & 1–2 dark architectural workshop/clinical spreads (~12%) |
| **Muted Ink** | `--ink-muted` | `#46545B` | `oklch(0.435 0.020 222)` | Secondary captions & labels (`>= 7.1:1` on `#F3F2EC`, `>= 6.1:1` on `#E7E5DC`) |
| **Precision Accent** | `--accent-cobalt` | `#1B49C4` | `oklch(0.455 0.195 262)` | Primary CTAs, active optical calibration markers, `:focus-visible`, clinical precision highlights (~5%) |
| **Botanical / Lens Accent** | `--accent-bottle` | `#1E4D3B` | `oklch(0.382 0.068 164)` | Mineral lens tint highlights, availability indicators, workshop notes (~3%) |
| **Hairline Border** | `--line-subtle` | `rgba(18,30,36,0.14)` | `color-mix(in oklch, var(--ink-slate) 14%, transparent)` | Editorial rules, specification tables |
| **Dark-Band Text** | `--ink-on-dark` | `#F3F2EC` | `oklch(0.957 0.009 98)` | High-contrast text on `#121E24` (`15.6:1`) |
| **Dark-Band Muted** | `--ink-on-dark-muted` | `#B8C3C8` | `oklch(0.808 0.014 222)` | Secondary text on `#121E24` (`9.6:1`) |

### Strict Color Prohibitions
- **NEVER** use terracotta/rust, metallic gold (`#D4AF37`), indigo/purple gradients, pure `#000000`, pure `#FFFFFF` full-page backgrounds, or colored left-stripe card borders.
- Minimum contrast: `>= 4.5:1` for body text, `>= 3:1` for display text and UI controls.

---

## 2. Typography Architecture (Self-Hosted Variable Fonts)

| Role | Family | Package | Characteristics |
|---|---|---|---|
| **Editorial Display** | `Newsreader Variable` | `@fontsource-variable/newsreader` | Optical-size serif (`opsz` 6–72), subtle crispness; tight leading `0.94–1.04`, tracking `-0.028em` to `-0.038em`. Use upright primarily; reserve italic for quiet emphasis, never a single colored italic gimmick word in every heading. |
| **Humanist Sans / UI** | `Hanken Grotesk Variable` | `@fontsource-variable/hanken-grotesk` | Crisp geometric-humanist workhorse for navigation, body (`16px–17px`, line-height `1.58`, max measure `62ch`), and buttons. |
| **Optical Spec Mono** | `IBM Plex Mono` | `@fontsource/ibm-plex-mono` | Used **strictly** for authentic optical measurements (`48 □ 21 — 145 mm`, `n = 1.67`, `UV400`, appointment slots, prices) with `font-variant-numeric: tabular-nums`. Never decorate non-technical headings with fake code tags. |

### Fluid Type Scale
- `--text-display`: `clamp(2.9rem, 7.2vw, 6.4rem)` (Hero `<h1>`, single `<h1>` per page)
- `--text-h2`: `clamp(2.05rem, 4.2vw, 3.6rem)`
- `--text-h3`: `clamp(1.35rem, 2.2vw, 1.85rem)`
- `--text-body`: `clamp(1rem, 1.1vw, 1.08rem)`
- `--text-small`: `0.875rem`
- `--text-spec`: `0.8125rem` (`IBM Plex Mono`, `tabular-nums`)

### Prohibited Fonts
`Fraunces`, `Plus Jakarta Sans`, `Inter`, `Roboto`, `Playfair Display`, `Space Grotesk`.

---

## 3. Grid, Layout Rhythm & Anti-Template Pacing

- **Grid**: 12-column Swiss architectural grid, max container `1380px`, fluid outer margins `clamp(1.25rem, 4vw, 3.5rem)`, column gap `clamp(1rem, 2vw, 1.75rem)`.
- **Zero Template Cadence**: Vary density, polarity (paper → stone → deep optical slate → paper), and visual scale between consecutive bands.
- **Signature Layout Primitives**:
  1. **Asymmetric Architectural Hero**: Full-presence editorial headline + precision optical scale indicator paired with an art-directed hero plate (zero badge pill above `<h1>`, zero "Ficha del local" box).
  2. **Hairline-Ruled Collection Lookbook + Interactive Lens/Caliber Dossier**: Filterable frame catalog with View Transitions / GSAP `Flip`, real bespoke photography, exact frame measurements (`calibre □ puente — varilla`), and a focus-trapped **Optical Dossier Drawer** where visitors inspect frame geometry, compare lens indices (`1.56 / 1.60 / 1.67`) & mineral tints, and estimate their pair.
  3. **Dark Optical Slate Workshop & Clinical Chapter (`#121E24`)**: Pinned/scrolled editorial sequence illustrating the 45-minute clinical optometry protocol and hand-finishing in the Colima 184 workshop.
  4. **Interactive Visual Prescription / Lens & Fit Lab (Signature Interaction)**: Tactile real-business tool letting visitors test face-bridge fit, toggle lens coatings (antirreflejante mineral, filtro solar verde botella, fotocromático), or book a validated clinical optometry appointment (with genuine slot availability logic respecting closing hours and 45-min exam duration).
  5. **Editorial Stories & Visit Roma Norte**: Grounded craftsperson bios, authentic neighborhood directions, realistic opening schedule, and quiet architectural footer.

---

## 4. Bespoke Photography & Visual Direction Bible

All imagery must be locally bundled WebP assets generated under **one unified art direction** (zero mixed stock, zero `imagen: null`, zero emojis):
- **Lighting**: Directional north-facing natural daylight through tall Roma Norte windows, soft architectural shadows on raw limestone travertine and brushed anodized aluminum trays.
- **Color Grade**: Neutral-cool mineral highlights, rich deep bottle-green and slate shadows, warm natural tortoiseshell/amber acetate accents—no oversaturated orange/teal LUTs, no neon studio lighting.
- **Composition**: Editorial 4:5 and 16:10 framing, crisp macro focus on five-barrel hinges, milled cellulose acetate bevels, glass optometry phoropter lenses, and hands adjusting frames on a timber/stone workbench.
- **Framing**: Crisp `2px` architectural corners with subtle `1px` hairline frames (`--line-subtle`), never heavy drop shadows or rounded SaaS cards.

---

## 5. Motion Tokens & Choreography Contract

- **Curves**: `--ease-editorial: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-optical: cubic-bezier(0.22, 1, 0.36, 1)`.
- **Smooth Scroll**: `lenis` on desktop fine-pointer devices only, synced to `ScrollTrigger.update` via `gsap.ticker`, automatically disabled on touch & `prefers-reduced-motion: reduce`.
- **Signature Moments (20% GSAP)**:
  1. Masked `SplitText` (`mask: "lines"`) hero headline + `clip-path` hero plate reveal after `document.fonts.ready`.
  2. Scroll-linked curtain reveals + subtle `scale(1.07 → 1)` inside photographic frames.
  3. Pinned or scroll-scrubbed Clinical Optometry & Workshop chapter on desktop.
  4. `Flip` / View Transitions API state morphing on collection filter tabs and lens-lab presets.
- **Native CSS (80%)**: `@starting-style` drawer/dialog transitions, crisp hover states, hairline link underlines, and scroll progress bar.

---

## 6. Component & Accessibility Contract

- **Navigation**: Minimal sticky architectural header with brand wordmark, 4 concise links (`Colección`, `Taller`, `Optometría`, `Visítanos`), primary CTA (`Agendar examen`), and a full-featured accessible mobile drawer `< 768px`.
- **Affordances**: Static photographic frames (`2px` radius) vs. interactive buttons (`999px` pill or crisp `4px` tactile outline with `1px` solid slate/cobalt border and smooth hover inversion).
- **Keyboard & Screen Readers**: Skip-to-content link, single `<h1>`, focus-trapped dialogs, `aria-live="polite"` for interactive estimator/booking updates, zero `innerHTML` nuking on micro-interactions.
