# SafeRoute – Personal Safety & Smart Urban Mobility

SafeRoute is a Docker-first, TypeScript monorepo combining a **Node.js + SQLite** REST API, a **Next.js** Web Admin Operations Console & Public Live Share Tracker, a **React Native (Expo)** Android Mobile App, and shared reusable packages (`@saferoute/shared` & `@saferoute/ui`).

## Project Structure

- `backend/` — Zero-dependency Node.js 24 REST API (`node:http` + `node:sqlite`) implementing all 12 modules, SQLite persistence (`saferoute.db`), HMAC token auth, and server-side sorting.
- `packages/shared/` — `@saferoute/shared`: Shared TypeScript models, `SafeRouteApiClient`, Daylight Atlas / Night Commute design tokens, sort option configs, cartographic map projection math, and React hooks.
- `packages/ui/` — `@saferoute/ui`: Cross-platform reusable UI components (`SafetyBadge`, `SurfaceCard`, `ActionButton`, `StateBanner`, `StatStrip`, `SortFilterBar`, `SafetyMapCanvas`) with `.tsx` (Next.js Web) and `.native.tsx` (React Native Android) implementations.
- `web/` — Next.js App Router Web Application:
  - **Admin Operations Console** (`/`, `/login`, `/reports`, `/hubs`, `/users`) — Live metrics, SOS dispatch feed, community report moderation, user monitor, and emergency hub CRUD.
  - **Public Live Share Tracker** (`/track`, `/track/[token]`) — Real-time trusted-contact journey tracker with GPS breadcrumbs.
- `mobile/` — React Native (Expo) Android Mobile App covering all 11 commuter safety & urban mobility modules.

## Single-Command Docker Startup

### Development Stack (Hot Reload: Backend + Next.js Web + Expo Metro)
```bash
docker compose -f docker-compose.dev.yml up --build
```
- **Next.js Web Admin & Tracker:** `http://localhost:3001`
- **Backend REST API:** `http://localhost:3000`
- **Expo Metro Bundler (Android):** `http://localhost:8081`

### Production Stack (Backend + Next.js Standalone Web)
```bash
docker compose up --build -d
# or explicitly:
docker compose -f docker-compose.prod.yml up --build -d
```
- **Next.js Web Admin & Tracker:** `http://localhost:3001`
- **Backend REST API:** `http://localhost:3000` (connect Android devices/emulators to this endpoint; Android emulator uses `http://10.0.2.2:3000`).

## Local Development (Without Docker)

```bash
# 1. Install monorepo dependencies
npm install

# 2. Run backend API (http://localhost:3000)
npm run dev:backend

# 3. Run Next.js web app (http://localhost:3001)
npm run dev:web

# 4. Run React Native Android app
npm run dev:mobile
```

## Demo Accounts

- **Admin (Next.js Web Console):** `admin@saferoute.app` / `AdminSafe@123`
- **Commuter (React Native Android App):** `ananya@saferoute.app` / `SafeRoute@123`
- **Demo Live Share Token:** `SR-LIVE-8924` (viewable at `http://localhost:3001/track/SR-LIVE-8924`)

## Verification Commands

```bash
npm run test:backend
npm run typecheck:shared
npm run typecheck:ui
npm run typecheck:web
npm run typecheck:mobile
npm run build:web
```

## Production Deployment & GitHub Actions CI/CD (`waywise.crucibles.studio`)

* **Live URL:** `https://waywise.crucibles.studio` (Next.js Web Admin Console & Public Live Share Tracker)
* **API Endpoint:** `https://waywise.crucibles.studio/api/*` (proxied by Caddy to `127.0.0.1:3000`)
* **Reverse Proxy Config:** [deploy/waywise.caddy](file:///c:/Users/USER/Documents/Projects/waywise/deploy/waywise.caddy)
* **GitHub Actions Workflow:** [.github/workflows/deploy.yml](file:///c:/Users/USER/Documents/Projects/waywise/.github/workflows/deploy.yml) runs tests, typechecks, and `next build` on every push to `main`, then deploys via SSH + `docker compose -f docker-compose.prod.yml up -d --build`.

### Required GitHub Repository Secrets
Add these under **Settings → Secrets and variables → Actions** in `edwinsanjo/waywise`:
* `VM_HOST`: `130.210.50.253`
* `VM_USER`: `ubuntu`
* `VM_SSH_KEY`: Private SSH key authorized on the VM
* `SAFEROUTE_SECRET` *(optional)*: Signing secret for JWT tokens (auto-generated on first deploy if omitted)

