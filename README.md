# ✈️ TravelPlanner

**🌐 Live demo: [travel-planner-ecru-delta.vercel.app](https://travel-planner-ecru-delta.vercel.app/)**

**Plan a whole trip in seconds.** Enter a destination and get a day-by-day itinerary built from real places: stops grouped by area, pinned on a map, checked against the weather and budgeted. Then refine it with an AI travel assistant.

> Works with **zero API keys**: it uses OpenStreetMap, Wikipedia and Open-Meteo. Add a free Gemini key to unlock AI-written itineraries and the chat assistant.

![Itinerary view](docs/itinerary.png)

## Features

| | |
|---|---|
| 🗺️ **Mapped itineraries** | Every stop is pinned on an interactive Leaflet/OSM map, with a colour-coded route for each day |
| 🧭 **Grouped by area** | Places are clustered by neighbourhood (k-means++ style seeding with balanced assignment) and ordered by nearest neighbour, so a day stays in one part of town |
| ✨ **AI planning** | Gemini (3.5 Flash-Lite by default, with automatic fallback to other current models) writes the plan with **structured JSON output**, grounded in the real place list. The output is validated with zod and enriched with true coordinates and photos |
| 🛟 **Graceful fallback** | No key, bad model output or an API outage? A deterministic planner builds the itinerary from the same data. The app never shows a blank screen |
| ☀️ **Weather-aware** | Live 16-day forecast, or "typical weather" from last year's data for trips further out. Tips and packing adapt to it |
| 💰 **Budget estimates** | Stay, food, activities and transport per tier, in ₹ / $ / €, total and per person |
| 💬 **Wayfarer assistant** | Streaming AI chat that knows which trip you're looking at |
| 🔐 **Accounts** | Save trips, make them public or private, share a link, print to PDF |
| 🌓 **Polish** | Dark mode, responsive layout, keyboard-accessible autocomplete, skip link, print stylesheet |

## Tech stack

- **Next.js 16** (App Router, Route Handlers, `proxy.ts`), **React 19**, **TypeScript** (strict)
- **Tailwind CSS v4** with a small custom design system
- **Drizzle ORM + libSQL**: a local SQLite file in development, [Turso](https://turso.tech) in production (works on Vercel)
- **NextAuth** credentials auth (bcrypt, JWT sessions)
- **Google Gen AI SDK** (`@google/genai`) for structured output and streaming
- **zod** as the single source of truth for request validation, model-output validation and the JSON schema sent to Gemini
- **Vitest**: 42 tests covering clustering, ranking, the fallback planner, AI-output repair, and the full pipeline with mocked APIs

## Architecture

```
POST /api/plan
  └─ planRequestSchema (zod)
     └─ generatePlan()
          ├─ geocode()            Nominatim → coordinates + bounding box
          ├─ findPlaces()         Wikipedia geosearch / search → filter, score, rank
          ├─ getSummary()         Wikipedia REST → overview + hero photo
          ├─ getWeather()         Open-Meteo forecast or archive
          ├─ Gemini (optional)    structured JSON → zod-validated → normalised
          │    └─ on failure ───► buildFallbackPlan()  (cluster + route + budget)
          └─ enrichDays()         match activities to real places → lat/lon/photos
```

Every external call has a timeout and is wrapped so that one failing source degrades the plan instead of breaking it. Results are cached in memory, and the AI endpoints are rate-limited per IP.

## Getting started

```bash
git clone https://github.com/vedantdubey2407/TravelPlanner.git
cd TravelPlanner
npm install
cp .env.example .env.local   # optional: add GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

The database (`local.db`) creates itself on first run.

To check that your Gemini key works, open http://localhost:3000/api/health?check=ai. It shows `"aiCheck": "ok"` or Google's exact error (with any key hidden).

| Variable | Required | Purpose |
|---|---|---|
| `NEXTAUTH_SECRET` | in production | Session signing (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | in production | Public URL of the site |
| `GEMINI_API_KEY` | no | AI itineraries and chat ([free key](https://aistudio.google.com/apikey)) |
| `DATABASE_URL` / `DATABASE_AUTH_TOKEN` | no | Turso URL + token. Defaults to `file:./local.db` |
| `CONTACT_EMAIL` | recommended | Sent in the User-Agent to OSM/Wikipedia, as their policies ask |

### Scripts

| | |
|---|---|
| `npm run dev` | Dev server |
| `npm run dev:offline` | Dev server with canned API responses: develop or demo without internet |
| `npm test` | Unit and pipeline tests |
| `npm run check` | Lint + typecheck + tests (what CI runs, plus the build) |
| `npm run db:studio` | Browse the database |

## Deploying to Vercel

1. On [vercel.com/new](https://vercel.com/new), import this GitHub repo (the defaults are fine).
2. Before deploying, add environment variables:
   - `NEXTAUTH_SECRET`: any long random string (required for sign-in)
   - `GEMINI_API_KEY`: optional, turns on AI plans and chat
3. Deploy. The planner works straight away.
4. For accounts and saved trips that persist, add a database: in the project, open **Storage → Create Database → Turso** (free). Vercel adds `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` automatically; redeploy. Tables are created on the first request. Without it, accounts live in a temporary file and reset now and then.

Check the deployment at `/api/health?check=ai`: it lists any missing settings under `warnings`.

## Screenshots

| Home | Dark mode | Assistant |
|---|---|---|
| ![](docs/landing.png) | ![](docs/dark.png) | ![](docs/assistant.png) |

## Data & credits

Places and photos from [Wikipedia](https://www.wikipedia.org) (CC BY-SA), maps © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, geocoding by [Nominatim](https://nominatim.org) and [Photon](https://photon.komoot.io), weather by [Open-Meteo](https://open-meteo.com).

Built by [Vedant Dubey](https://github.com/vedantdubey2407).
