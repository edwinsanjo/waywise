# SafeRoute Design System (`DESIGN.md`)

**Aesthetic Direction:** *Nocturnal Civic Telemetry & Precision Transit Wayfinding*
**Core Palette:** `#0b132b` · `#1c2541` · `#3a506b` · `#5bc0be`

SafeRoute's web console, public live tracker, and Android distribution portal treat urban safety and transit operations as calm, precision civic infrastructure. Instead of generic rounded SaaS cards, heavy drop shadows, or decorative gradients, the interface relies on deep nocturnal navy planes, disciplined `1px` steel hairlines, monospace telemetry readouts, and restrained verdigris cyan accents.

---

## 1. Color System & Usage Ratios

### Core 4-Stop Palette (Primary Nocturnal Theme)

| Token | Hex | RGB | Role & Usage Rule |
|---|---|---|---|
| **Abyssal Ground** (`canvas`) | `#0b132b` | `11, 19, 43` | Page canvas, input wells, map ground, top-level backdrop (~55% of viewport). |
| **Naval Surface** (`surface`) | `#1c2541` | `28, 37, 65` | Elevated panels, navigation rail, table headers, device preview frame (~28% of viewport). |
| **Steel Slate** (`slate` / `hairline`) | `#3a506b` | `58, 80, 107` | `1px` structural borders, grid lines, muted labels, secondary button borders, inactive track fills (~12% of viewport). |
| **Verdigris Cyan** (`signal` / `safe`) | `#5bc0be` | `91, 192, 190` | Primary CTAs, active route vectors, live GPS beacons, healthy/verified status, focus rings (~5% of viewport). |

### Supporting Ink & Semantic State Tokens

* **Primary Ink (Dark Ground):** `#f1f5f9` (headings/primary text), `#cbd5e1` (body copy), `#8da2bd` (high-contrast muted metadata derived from `#3a506b` lightened for >= 4.5:1 AA readability on `#0b132b`/`#1c2541`).
* **Daylight Harbor Theme (Optional Light Toggle):**
  * Canvas: `#f2f5f9` · Surface: `#ffffff` · Subtle Surface: `#e6ecf3`
  * Primary Ink: `#0b132b` · Secondary Ink: `#3a506b` · Hairline: `#c8d3e0`
  * Signal Accent: `#2b8c8a` (deepened verdigris for >= 4.5:1 contrast on white)
* **Strict Semantic States (Reserved exclusively for live safety signals):**
  * **SOS / Critical (`sos`):** `#ef4444` (dark) / `#dc2626` (light), container `rgba(239, 68, 68, 0.14)`.
  * **Caution / Pending (`caution`):** `#f59e0b` (dark) / `#b45309` (light), container `rgba(245, 158, 11, 0.14)`.
  * **Info (`info`):** `#7dd3fc` (dark) / `#1d4ed8` (light).

**The Restraint Rule:** `#5bc0be` and semantic reds/ambers must never be used as decorative background gradients or ambient glow blobs. They appear strictly on primary actions, active navigation indicators, live telemetry beacons, and status labels.

---

## 2. Typography & Tabular Precision

* **Display / Headings:** `Plus Jakarta Sans` (`font-display`), weights `700`–`800`, tight tracking (`-0.03em`), line-height `1.08`–`1.2`.
* **Body & Controls:** `Inter` (`font-sans`), weights `400`–`600`, `14px` base (`0.875rem`), line-height `1.5`.
* **Telemetry / Indices / Coordinates:** `JetBrains Mono` (`font-mono`), `tabular-nums`, weights `500`–`700`, `11px`–`13px`.

**Mandatory Tabular Rule:** Every numeric metric, GPS coordinate, SHA-256 hash, timestamp, distance, ETA, and table counter MUST render with `font-variant-numeric: tabular-nums` so sorting and live polling never cause horizontal layout shift.

---

## 3. Layout, Grids & Flat-Ledger Geometry

* **No Card-Soup / No Nested Cards:** Prefer **ruled ledgers** (rows separated by `1px solid rgba(58, 80, 107, 0.42)`), clean split panes, and unified KPI strips over wrapping every item in a rounded white/dark box.
* **Zero Drop Shadows:** Depth is created strictly via tonal plane shifts (`#0b132b` → `#1c2541`) and `1px` structural hairlines (`#3a506b`). Never use `box-shadow` blur for elevation.
* **Corner Radii:** Crisp architectural radii — `6px` for badges/tags, `8px` for buttons and inputs, `12px` for major containers and the map viewport. Avoid bubbly `20px+` pill cards.
* **Breakpoints:**
  * `< 860px`: Collapsible header drawer + single-column stacked workspace.
  * `>= 860px`: Persistent `236px` left command rail (`#0b132b` / `#1c2541`) paired with constrained `1200px` main workspace.

---

## 4. Signature Components & Surfaces

1. **Cartographic Vector Map (`SafetyMapCanvas`):**
   * Ground `#0b132b`, city blocks `#1c2541`, street grid `#273854`, arterial roads `#3a506b`, verified safe corridors `#5bc0be`, live GPS pulse `#5bc0be`.
   * Compact HUD overlays in `JetBrains Mono` (`tabular-nums`) with layer toggles (`Routes`, `Hazards`, `Help`).
2. **Unified KPI Ledger Strip (`StatStrip`):**
   * Single horizontal container divided by `1px` vertical `#3a506b` hairlines—never 8 detached metric cards.
3. **Rule-Separated Capability & Moderation Lists:**
   * Rows separated by `1px` horizontal borders with left-aligned monospace indices (`01`, `02`, ...) or status markers, clear title/subtitle hierarchy, and right-aligned action buttons (`min-height: 40px`–`48px`).
4. **Android Release Sheet (`/android`):**
   * Asymmetric two-column layout: editorial release header + direct `#5bc0be` APK download button + ruled capability ledger on the left; live Android device preview frame + verification checksum spec on the right.

---

## 5. Anti-AI-Slop Do's and Don'ts

### Do
* **Do** use the exact `#0b132b` / `#1c2541` / `#3a506b` / `#5bc0be` tonal hierarchy across all web views.
* **Do** align telemetry, coordinates, SHA-256 strings, and metrics in `JetBrains Mono` with `tabular-nums`.
* **Do** keep `44px`–`48px` minimum hit targets and >= 4.5:1 text contrast on every interactive control.
* **Do** preserve the explicit non-guarantee safety disclaimer on routing and mobile overview surfaces.

### Don't
* **Don't** create generic 3-column "Step 01 / Step 02 / Step 03" cards or 6-card "icon inside a rounded tinted square" feature grids.
* **Don't** stack 4+ pill badges on every heading or use status dots purely for decoration.
* **Don't** nest cards inside cards, add colorful gradient blurs behind headings, or apply soft drop shadows.
* **Don't** put Admin-only controls in the mobile app or duplicate heavy decorative copy on operational screens.
