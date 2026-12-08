# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Primary users are urban commuters—especially students, working professionals, women, and daily solo or transit travellers—navigating cities at varying times of day and night. Secondary users are trusted emergency contacts (viewing shared status) and Safety Operations Administrators moderating community incident reports and emergency hubs.

## Product Purpose

SafeRoute combines personal security tools and smart urban mobility in a single cross-platform (Android & Web) application so commuters can plan safer illuminated journeys, share live GPS progress, trigger one-tap SOS alerts, discover nearby emergency facilities, compare public transport options, and report urban hazards.

## Positioning

Unlike standalone SOS panic-button apps or standard shortest-path map apps, SafeRoute unifies safety-scored navigation (street lighting, footfall, verified incident reports), multi-modal urban transit, live journey check-ins, and community hazard reporting with transparent non-guarantee safety guidance.

## Operating Context

- Used on-the-go one-handed on Android phones (often outdoors at dusk or night, under stress or time pressure) and on desktop/tablet Web browsers for route planning, live monitoring, and admin moderation.
- Requires reliable quick-access SOS, readable safety/lighting scores, multi-criteria sorting across routes, transport, emergency services, community reports, contacts, and journeys, plus clear network/error/empty states.

## Capabilities and Constraints

- 12 modules backed by a Node.js + SQLite REST API (`backend/src/server.js`): Auth & Verification, Personal Safety Dashboard, Emergency SOS + Helplines + False-Alarm Cancel, Live Location Sharing, Safe Route Navigation, Public Transport & Urban Mobility, Nearby Emergency Services, Community Safety Reporting, Trusted Contacts, Travel History & Safety Check-ins, Notifications, and Admin Management.
- Mandatory sorting controls across Routes, Public Transport, Emergency Services, Community Reports, Trusted Contacts, and Journeys.
- Explicit disclaimer: no route is guaranteed risk-free; safety scores are advisory indicators based on lighting, activity, and verified reports.
- Inferred default (user proceeded directly without further interview): Support both calm daytime clarity and high-contrast dusk/night legibility across Material 3 adaptive phone, tablet, and web viewports, keeping all existing functionality and demo accounts intact.

## Brand Commitments

- Name: **SafeRoute** — *Personal Safety & Smart Urban Mobility*.
- Tone: Calm, trustworthy, decisive, never alarmist or gamified.

## Evidence on Hand

- Full-stack codebase in `saferoute_app/` (Flutter Android + Web) and `backend/` (Node.js + SQLite) with seeded urban corridor data, demo accounts (`ananya@saferoute.app` / `admin@saferoute.app`), and interactive custom safety map canvas.

## Product Principles

1. **Emergency first, zero clutter:** Critical safety actions (SOS, live location status, active check-in) are always one tap away without burying daily transit tools.
2. **Earn trust through clarity:** Safety scores, lighting levels, and hazard counts are presented transparently with explicit disclaimers—never false certainty.
3. **One-handed mobile speed, wide-screen precision:** Thumb-reachable primary controls on compact screens; structured multi-pane workspace on desktop/tablet web.
4. **Actionable sorting & scanning:** Commuters can sort routes, transit, help centers, and reports by what matters most right now (safety, speed, distance, fare, or severity).
5. **Graceful fallback everywhere:** Clear loading, empty, and offline/retry states with zero dead ends.

## Accessibility & Inclusion

- Minimum 48×48 dp touch targets on Android and web controls, ≥4.5:1 contrast for body text and ≥3:1 for large text/UI controls, visible focus states for keyboard navigation on web, and semantic labels/icons so status is never conveyed by color alone.
