---
name: SafeRoute
description: Personal Safety & Smart Urban Mobility — Cartographic City Atlas & Civic Transit Wayfinding
colors:
  primary-navy: "#0e1b2e"
  rail-slate: "#101d30"
  safe-teal: "#0d9488"
  safe-green: "#15803d"
  caution-amber: "#d97706"
  sos-crimson: "#dc2626"
  daylight-canvas: "#f5f6f3"
  surface-card: "#ffffff"
  hairline-border: "#dde3ea"
  muted-ink: "#526173"
  night-canvas: "#0a111c"
  night-surface: "#131f31"
typography:
  headline:
    fontFamily: "Roboto, system-ui, -apple-system, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Roboto, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "0em"
  body:
    fontFamily: "Roboto, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "Roboto, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.02em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "14px"
  xl: "18px"
spacing:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
components:
  button-primary:
    backgroundColor: "{colors.primary-navy}"
    textColor: "{colors.surface-card}"
    rounded: "{rounded.md}"
    padding: "12px 18px"
    height: "48px"
  button-sos:
    backgroundColor: "{colors.sos-crimson}"
    textColor: "{colors.surface-card}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    height: "54px"
  card-surface:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.primary-navy}"
    rounded: "{rounded.lg}"
    padding: "16px"
---

# Design System: SafeRoute

## Overview

**Creative North Star: "Cartographic City Atlas & Civic Transit Wayfinding"**

SafeRoute treats personal safety and urban mobility as calm, decisive infrastructure rather than an alarmist panic tool. Its visual language pairs daylight alabaster surfaces (`#f5f6f3`) and hairline structural borders (`#dde3ea`) with a committed deep-slate navigation rail (`#101d30`), plus a high-contrast Night Commute dark theme (`#0a111c` / `#131f31`) for dusk and nocturnal travel.

**Key Characteristics:**
- Adaptive Material 3 shell (`NavigationRail` on expanded screens ≥ 860px, 5-item `NavigationBar` on compact mobile screens).
- Strict semantic state encoding where emerald teal, amber, and crimson signal safety status, caution, and SOS emergencies—never decorative accents.
- Tabular numeric alignment (`tabular-nums`) across safety scores, arrival ETAs, distances, fares, and GPS coordinates so sorting never causes visual jitter.
- Signature **Corridor Telemetry Strip** and interactive **Cartographic Safety Map Canvas** with layer toggles and animated live GPS pulse.

## Colors

Restrained daylight-atlas neutrals paired with high-contrast nocturnal slate and strict semantic state tokens.

### Primary
- **Deep Slate Navy** (`#0e1b2e`): Primary actions, app bar, active route selection, and light-mode primary ink.
- **Midnight Rail Slate** (`#101d30`): Committed expanded navigation rail, login atlas panel, and dashboard safety command bar.

### Secondary
- **Safe Corridor Teal** (`#0d9488`): Active live location sharing, safe-route corridor highlights, and high safety score badges (≥85/100).

### Semantic & State
- **SOS Crimson** (`#dc2626`): Reserved strictly for One-Tap SOS triggers, active emergency banners, critical incident severity, and missed check-ins.
- **Caution Amber** (`#d97706`): Advisory route disclaimers, moderate safety scores (70–84/100), and pending verification indicators.

### Neutral
- **Daylight Alabaster** (`#f5f6f3`): Light-mode scaffold ground.
- **Pure Surface** (`#ffffff`): Elevated flat card containers in light mode.
- **Hairline Rule** (`#dde3ea`): 1px structural borders replacing drop shadows.
- **Muted Slate Ink** (`#526173`): Secondary metadata and captions at ≥4.5:1 contrast.
- **Night Commute Asphalt** (`#0a111c`) & **Night Surface** (`#131f31`): First-class dark theme canvas and card surfaces.

**The State-Signal Rule.** Saturated crimson, amber, and teal appear only on meaningful safety states, active tracking indicators, and route telemetry—never as ambient page decoration.

## Typography

**Display & Body Font:** Roboto / System UI sans-serif (`Roboto, system-ui, -apple-system, sans-serif`)
**Numeric Data:** Tabular lining numerals (`FontFeature.tabularFigures()`) for all scores, fares, ETAs, distances, and coordinates.

### Hierarchy
- **Headline** (800 weight, 22px / 1.375rem, 1.25 line-height, -0.02em tracking): Dashboard greeting, split login thesis, SOS status headers.
- **Title** (700 weight, 16px / 1rem, 1.35 line-height): Section headers, route titles, facility names.
- **Body** (400 weight, 14px / 0.875rem, 1.45 line-height): Incident descriptions, caution notes, guidance copy.
- **Label** (700 weight, 12px / 0.75rem, 1.2 line-height): Status chips, sort dropdown labels, compact telemetry readouts.

**The Tabular Sort Rule.** Every sortable metric (safety score, duration, fare, distance, rating) uses tabular figures so columns align cleanly when toggling sort fields or Asc/Desc order.

## Layout

- **Responsive Breakpoint (`860px`):** Below 860px, SafeRoute renders a Material 3 bottom `NavigationBar` with 5 primary destinations plus an app drawer for secondary tools. At 860px and above, it transitions to a 224px persistent `NavigationRail` alongside constrained content (`maxWidth: 900px–1120px`).
- **Spacing Rhythm:** 16px outer viewport padding, 12px–14px vertical separation between primary groups, and 48×48 dp minimum interactive touch targets across Android and Web.

## Elevation & Depth

SafeRoute is **flat by default** (`elevation: 0`). Depth and hierarchy are conveyed through tonal surface contrast (alabaster ground vs. white cards, night asphalt vs. elevated slate) and 1px hairline borders (`#dde3ea` / `#283a54`).

**The Flat-Atlas Rule.** Cards sit flush with 1px hairline borders instead of ambient shadows; selected routes and active SOS alerts elevate via 2px semantic border emphasis and tinted container surfaces.

## Shapes

- **Cards & Maps:** Soft architectural rounding (`14px`–`18px` radius).
- **Buttons & Inputs:** Consistent `12px` radius (`48px` minimum height; `54px` for primary SOS trigger).
- **Chips & Telemetry Strips:** `8px`–`10px` radius for compact filter chips, status badges, and waypoint strips.

## Components

### Buttons
- **Shape:** Rounded rectangle (`12px` radius), minimum `48px` height.
- **Primary:** `#0e1b2e` fill with crisp white 700-weight label (`12px 18px` padding).
- **SOS Action:** `#dc2626` fill, `54px` height, explicit icon + uppercase action label.
- **Outlined / Ghost:** `1px` hairline border (`#dde3ea`), matching `12px` radius and `48px` hit target.

### SortFilterBar
- **Structure:** Unified horizontal toolbar (`14px` radius, `1px` hairline border) containing sort icon + label, bordered sort-field dropdown, `Asc`/`Desc` toggle button (`40px` height), and optional trailing status filter.

### CorridorTelemetryStrip
- **Signature Component:** Horizontal metro-style waypoint strip inside Safe Route cards connecting start, illuminated intermediate nodes, and destination with safety-colored line segments.

### SkeletonList & EmptyStateView
- **States:** Animated tonal skeleton placeholders during async loads; centered recovery card with icon, explanation, and reset CTA whenever filters yield zero results.

## Do's and Don'ts

### Do:
- **Do** use `context.palette` semantic tokens (`safe`, `caution`, `sos`, `mutedText`, `hairline`) so every screen adapts cleanly between Daylight Atlas and Night Commute themes.
- **Do** pair every color-coded severity or status badge with an explicit label or icon.
- **Do** keep `48dp` minimum touch targets and `tabularNumericStyle` on all sorted metrics.

### Don't:
- **Don't** nest cards inside cards or place one-sided accent bars on rounded containers.
- **Don't** add decorative kickers/eyebrows above section headings or drop raw centered spinners over list content.
- **Don't** claim any route is guaranteed safe—always preserve the non-guarantee safety disclaimer.
