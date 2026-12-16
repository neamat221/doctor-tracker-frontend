# Doctor Tracker – Frontend (Next.js)

## Description
Doctor Tracker is a secure admin portal for hospital teams to manage doctors and their patients. It pairs fast server-side search, filtering and pagination with a live dashboard that shows patient trends, workload per doctor and common conditions. This repo is the Next.js client; it talks to the separate `doctor-tracker-backend` Express API over REST.

## Setup Guide
1. Start MongoDB and the backend first (see `doctor-tracker-backend/README.md`; run `npm run seed`).
2. Requires Node 18+.
3. `npm install`
4. `cp .env.example .env.local` (local API defaults to `/api`, proxied to `http://localhost:5000`).
5. `npm run dev` and open http://localhost:3000
6. Sign in with `admin@doctortracker.com` / `Admin@12345`.

## Vercel Deployment
Set these Vercel environment variables for the deployed app:
- `NEXT_PUBLIC_SITE_URL`: your public frontend URL, e.g. `https://doctor-forend.vercel.app`
- `BACKEND_URL`: the deployed Express API base URL, e.g. `https://doctor-backend-updetede.vercel.app`
- `NEXT_PUBLIC_API_URL`: `/api` (uses the Next.js rewrite to `BACKEND_URL`)

SEO, Open Graph, Twitter cards, `robots.txt`, `sitemap.xml`, the web manifest, and generated share-preview images are served automatically. Facebook, Messenger, WhatsApp, and LinkedIn will show the MedTrack title, description, website name, and cover image after redeploying.

Run both apps on `localhost` in development so the auth cookie is shared (ports do not matter).

## System Architecture
```
Browser ──► Next.js (3000)            Express API (5000) ──► MongoDB
 │  middleware.js: no cookie → /login   │  helmet, CORS (credentials), rate-limited login
 │  TanStack Query cache                │  protect (JWT cookie) → zod validation → controller
 └──── fetch(credentials: include) ────►│  indexed find/aggregate → { data, meta }
```
1. Login posts to `/api/auth/login`; the API sets a signed JWT in an httpOnly cookie.
2. Next.js middleware redirects visitors without that cookie to `/login`, and every API route re-verifies the token.
3. Pages use TanStack Query: filters live in state, search is debounced, results are cached per filter set, and mutations invalidate only the affected queries.

## Technical Decisions
**1. Separate Next.js client and Express API (not API routes).** The spec lists both a single-app and a split architecture; I chose the split. The API can scale and deploy independently, is reusable by other clients, and shows clear REST boundaries. Trade-off: cross-origin cookie config (documented in the backend README).

**2. TanStack Query instead of Redux/Context for server state.** Almost all state here is server data. TanStack Query supplies caching, request de-duplication, `keepPreviousData` for flicker-free pagination, and targeted invalidation, removing most hand-written loading logic and unneeded re-renders. Local UI state (filters, modals) stays in `useState`.

Other choices: httpOnly cookie JWT (not reachable by XSS), Zod validation on every write and query, compound MongoDB indexes matched to filter and sort, and one grouped query for patient counts per page of doctors.

## Visual Evidence
Run the app and add screenshots here (desktop and mobile, e.g. `docs/dashboard-desktop.png`, `docs/dashboard-mobile.png`, doctors, patients).
