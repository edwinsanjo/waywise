# SafeRoute – Personal Safety & Smart Urban Mobility

SafeRoute is a full-stack **Flutter (Android & Web)** and **Node.js + SQLite** application combining personal safety tools with smart urban mobility.

## Project Structure

- `backend/` — Node.js REST API (`node:http` + built-in `node:sqlite`) implementing all 12 modules, SQLite schema (`saferoute.db`), token authentication, and server-side sorting.
- `saferoute_app/` — Flutter application targeting **Android** and **Web**, structured with MVVM (`ViewModel` + `Repository` + `Services`) and `go_router`.

## Quick Start

### 1. Start the Backend Server

Requires Node.js >= 22.5 (tested on Node v24.13.0, zero external npm install required):

```bash
cd backend
npm start
```

The API listens on `http://localhost:3000` (and seeds `backend/saferoute.db` automatically on first run). When `saferoute_app/build/web` is built, the same server also serves the Flutter Web app directly at `http://localhost:3000/`.

Run backend tests:
```bash
cd backend
npm test
```

### 2. Run the Flutter App (Web or Android)

```bash
cd saferoute_app
flutter pub get --offline
flutter run -d chrome       # Web (uses http://localhost:3000)
flutter run -d android      # Android emulator (uses http://10.0.2.2:3000)
```

Run Flutter static analysis and tests:
```bash
cd saferoute_app
flutter analyze
flutter test
```

## Demo Accounts

- **Commuter:** `ananya@saferoute.app` / `SafeRoute@123`
- **Admin:** `admin@saferoute.app` / `AdminSafe@123`

## Implemented Modules (1–12) & Sorting Features

1. **User Registration & Authentication** — Sign up, login, email/phone verification, password reset, profile management, and backend URL config.
2. **Personal Safety Dashboard** — One-tap SOS button, live GPS display, active share/journey status, quick module grid, urban safety map, recent trips, and verified alerts.
3. **Emergency SOS & Alert System** — One-tap SOS trigger, GPS coordinates, trusted contact alerts, emergency helpline quick-dial (`112`, `1091`, `100`, `108`), SMS fallback, and false-alarm cancellation with confirmation.
4. **Live Location Sharing** — Duration presets, trusted contact selection, live share token, progress tracking, GPS ping updates, and stop-sharing control.
5. **Safe Route Navigation** — Alternative route comparison, custom urban map canvas, lighting/activity/incident metrics, non-guarantee safety disclaimer, and **Sorting** (`Safety Score`, `Fastest Time`, `Shortest Distance`, `Fewest Incidents`, `Street Lighting` + Asc/Desc).
6. **Public Transportation & Urban Mobility** — Bus, Metro, Auto, and Verified Cab listings with arrivals, fare estimates, search/mode filters, and **Sorting** (`Soonest Arrival`, `Lowest Fare`, `Nearest Stop`, `Safety Rating` + Asc/Desc).
7. **Nearby Emergency Services** — Police, Hospitals, Pharmacies, and Safe Havens with 24/7 & Open Now filter, call/directions actions, and **Sorting** (`Nearest Distance`, `Fastest Reach`, `Highest Rated`, `Name A–Z` + Asc/Desc).
8. **Community Safety Reporting** — Incident submission with category, severity, location, optional photo evidence, community confirmation upvotes, and **Sorting** (`Newest First`, `Severity`, `Most Confirmed`, `Nearest` + Asc/Desc).
9. **Trusted Contacts Management** — Add/remove contacts, toggle Primary SOS, Notify on SOS, and Live Location permissions, with **Sorting** (`Primary Contacts`, `Name A–Z` + Asc/Desc).
10. **Travel History & Safety Check-ins** — Start journey with arrival timer, Confirm Safe Arrival, missed check-in detection & simulation, status filters, and **Sorting** (`Most Recent`, `Alert Status`, `Safety Score`, `Distance` + Asc/Desc).
11. **Notifications & Alerts** — Category filtering, unread filter, mark read, and mark all read.
12. **Admin Management** — Safety & usage metrics, report moderation (`Verify` / `Dismiss`), user activity monitor, and emergency service hub creation.
