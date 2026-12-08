---
version: 1
slug: "saferoute-app-lib-app-dart"
primary_target: "saferoute_app/lib/app.dart"
related_targets: ["saferoute_app/lib/ui/core/theme.dart","saferoute_app/lib/ui/features/dashboard/views/dashboard_screen.dart"]
---

# Surface Brief: SafeRoute App Shell & Dashboard

- **Mode:** Operate (adaptive Android & Web)
- **Primary Target:** `saferoute_app/lib/app.dart`

## Direction contract

- **THESIS:** SafeRoute refuses generic "grid of 8 equal icon cards" dashboards and panic-only red apps. It organizes urban safety around live spatial clarity: an immediate safety command bar (GPS state, active check-in/share status, one-tap SOS) paired with an interactive safety map and transit-grade corridor telemetry.
- **OWN-WORLD:** Cartographic City Atlas & Civic Transit Wayfinding. Daylight alabaster canvas (`#F6F7F4`), pure crisp surfaces (`#FFFFFF`), deep slate navigation rail (`#0E1B2E`), hairline structural borders (`#DDE3EA`), and nocturnal dark-mode counterpart (`#0A111C` / `#131F31`). Semantic tokens (`#0D9488` safe corridor, `#D97706` caution, `#DC2626` SOS/critical) act strictly as state signals, paired with tabular numerals for scores, ETAs, fares, and distances.
- **STORY:** A commuter opens SafeRoute and immediately verifies GPS lock, active live-share/check-in status, and one-tap SOS reachability, then plans or sorts safer routes, transit options, nearby emergency help, or incident reports without visual clutter.
- **FIRST VIEWPORT:** Top navigation bar with light/dark theme switch, notification badge, and profile access; on desktop/tablet, a committed deep-slate `NavigationRail`; on mobile, a 5-destination Material 3 `NavigationBar`. Above the fold sits the primary safety status banner (with high-contrast SOS action and quick route jump), live safety map canvas with interactive layer filters, and immediate access to active travel/alerts.
- **FORM:** Candidate 3 — Cartographic City Atlas & Civic Transit Wayfinding (position 3 of 7 grounded directions; `seed:1a966c2222725575`; degraded roll with no external challengers).
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
