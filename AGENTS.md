# SafeRoute (`waywise`) — Agent Instructions

This repository is a Docker-first TypeScript monorepo for **SafeRoute** (*Personal Safety & Smart Urban Mobility*).

## Design Specification (Mandatory)

* **Design System:** Before modifying or creating any UI in `web/`, `mobile/`, or `packages/ui/`, you **MUST** read and follow **[DESIGN.md](./DESIGN.md)**.
* All web interfaces use the **Nocturnal Civic Telemetry** palette (`#0b132b`, `#1c2541`, `#3a506b`, `#5bc0be`), flat `1px` hairline geometry, `Plus Jakarta Sans` + `Inter` + `JetBrains Mono` (`tabular-nums`), and ruled ledgers instead of generic card grids.

## Repository Layout

* `backend/` — Zero-dependency Node.js 24 + `node:sqlite` REST API (`src/server.js`, `src/db.js`, `src/auth.js`, `src/seed.js`).
* `packages/shared/` (`@saferoute/shared`) — Shared TypeScript models, `SafeRouteApiClient`, theme palettes, sort options, cartographic projection math, and hooks.
* `packages/ui/` (`@saferoute/ui`) — Cross-platform components resolved via `.tsx` (Next.js Web) and `.native.tsx` (React Native Android).
* `web/` — Next.js App Router web app hosting the Admin Operations Console (`/`, `/login`, `/reports`, `/hubs`, `/users`), public Live Share Tracker (`/track`, `/track/[token]`), and Android APK distribution page (`/android`, `/android/download`).
* `mobile/` — React Native (Expo) Android-only commuter app covering all 11 commuter safety & mobility modules.
* `deploy/` & `.github/workflows/deploy.yml` — Caddy reverse proxy config for `waywise.crucibles.studio` and automated CI/CD deploy workflow.

## Verification & Commands

```bash
npm run test:backend
npm run typecheck:shared
npm run typecheck:ui
npm run typecheck:web
npm run typecheck:mobile
npm run build:web
```

* Local Dev Stack: `docker compose -f docker-compose.dev.yml up --build`
* Production Stack: `docker compose -f docker-compose.prod.yml up --build -d`
