# CourtCrowd

CourtCrowd is a mobile app that shows real-time activity at pickleball courts: how many people are playing, how busy it is, how long the wait is, and what skill levels are there. Players can find a court that fits them before they drive over.

See also `AGENTS.md` (Expo-specific rules: use `npx expo install`, Expo Router in `src/app/`, run typecheck before finishing).

## About the developer

Samuel is a high school student building this as a real working product, and new to app development.

- Explain what you're doing in plain language, and say how to test each change on the phone (Expo Go).
- Work in small steps. Finish one feature and make sure it runs before starting the next.
- Before installing a new package or service, say what it is and why it's needed.

## Core features (full vision)

- **Draggable map**: pins for nearby courts; pan and zoom.
- **Court detail page**: name, address, number of courts, indoor/outdoor, weather.
- **Live player count**: how many people are at a court right now.
- **Busyness level**: Empty / Light / Busy / Packed, based on players per court.
- **Wait time estimate**: players waiting vs. open courts.
- **Skill-level distribution**: beginner / intermediate / advanced mix right now.
- **Weather status**: current conditions per court (matters most outdoors).
- **Indoor facility booking**: reserve time at indoor courts.

## Where the live data comes from

User check-ins:
- A player taps "I'm here" at a court and picks their skill level.
- A check-in expires automatically (~2 hours) if they don't check out.
- Player count, busyness, wait time and skill mix are all calculated from active check-ins.
- Later: verify location so people can only check in near the court.

## Business model (build last)

- Subscription with tiers based on features.
- Booking through the app is free; the only fees are a private court's own fees.

## Long-term goal

Scale to other court sports (tennis, basketball, padel, ...). Keep data models general: use a `sport` field; don't hard-code "pickleball" everywhere.

## Tech stack

- Expo (React Native) + TypeScript, tested with Expo Go.
- Expo Router for screens (`src/app/`).
- Supabase: Postgres database, accounts, real-time updates.
- react-native-maps for the map on phones; Leaflet + react-leaflet (OpenStreetMap) for the browser preview.
- Open-Meteo for weather (free, no API key).
- API keys live in `.env`, which is never committed to git.

## Project layout

- `src/app/` — screens (each file is a screen; `_layout.tsx` is the navigator)
  - `index.tsx` — map + bottom card for the tapped court
  - `court/[id].tsx` — court detail screen
- `src/components/CourtMap.tsx` — phone map; `CourtMap.web.tsx` — browser map (Expo picks by platform)
- `src/components/WeatherCard.tsx` — weather box on the court screen
- `src/services/weather.ts` — Open-Meteo request, weather-code labels, play-conditions note
- `src/hooks/useWeather.ts` — loads weather with loading/error/retry
- `supabase/migrations/` — database setup scripts, run in order in Supabase → SQL Editor. Never edit one that has already been run; add a new numbered file instead. Samuel's Supabase project does NOT auto-grant table access to the app: every new table needs explicit `grant select/insert/... on ... to authenticated/anon` lines (plus RLS policies). Local test DBs must `revoke` the default grants to match.
- `src/services/checkIns.ts`, `src/hooks/useCheckIn.ts`, `src/components/CheckInCard.tsx` — check in/out + player count on the court screen
- `src/lib/navigation.ts` — `closePopup()` for Log in/Account (go back, or to a fallback page)
- `src/lib/auth.tsx` — `AuthProvider` + `useAuth()` (who is logged in)
- `src/app/login.tsx`, `src/app/account.tsx` — log in / sign up (accepts `returnTo`), and account + log out. Normal stack screens, not modals: modals lost the back history on web.
- `src/lib/supabase.ts` — the Supabase connection (reads `.env`; see `.env.example`)
- `src/components/DevConnectionBadge.tsx` — dev-only "Supabase: connected" badge on the map
- `src/components/mapRegion.ts` — map start position (Walnut, CA)
- `src/data/courts.ts` — `Court` type and placeholder courts

## Running it

Samuel develops on a Chromebook (Linux terminal, "penguin"). Start with `npx expo start --tunnel` (needs `npx expo login` once). Press `w` or open the Web link for the browser preview; scan the QR code with Expo Go for the phone. The browser preview is a convenience — the phone is the real test.

## Build plan

1. **Map + courts**: map screen with ~5 placeholder court pins, court detail screen with weather.
2. **Accounts + check-ins**: sign up/log in, check in/out, auto-expiring check-ins, live count.
3. **Smart stats**: busyness, wait time, skill distribution.
4. **Real court data**: real local courts; users can suggest new courts.
5. **Booking + subscriptions**: indoor booking and paid tiers.

## Launch strategy

Start with a few courts near Samuel (Walnut, CA) so friends can be the first real users, then expand.

## Privacy rules (important: many users may be teens)

- Nobody can see WHO is at a court. Apps only get totals via `court_activity()`.
- Players can read only their own check-ins (Row Level Security).
- All check-in changes go through `check_in()` / `check_out()` database functions; the app cannot insert/update rows directly.

## Future ideas (not scheduled yet)

- **Fun, cartoon-style 3D map** — simpler and more playful than a normal map.
  - Easy first (works in Expo Go): cartoon pickleball/paddle pins, pins colored by busyness (after Phase 3), bounce/slide animations, decluttered map style, tilted 3D view.
  - Later (needs a development build, not Expo Go): switch to Mapbox or MapLibre with a custom cartoon map style, 3D buildings/court models. Do this around when we make the development build for the App Store.
- **CourtCrowd Roblox game** — play pickleball on a map of real courts showing live CourtCrowd data. Revisit after the app has real users (Roblox audience is young and Roblox limits linking to outside apps).

## Current status

- [x] Phase 1: Map + courts (done 2026-12-14)
  - [x] Expo project created (TypeScript, Expo Router)
  - [x] Map screen with 5 placeholder court pins (placeholder spots around Walnut, CA — Samuel's city)
  - [x] Browser preview of the map (Leaflet)
  - [x] Court detail screen (tap pin → bottom card → "View court")
  - [x] Weather on court detail screen (Open-Meteo; outdoor "good to play?" note) — confirmed working
- [ ] Phase 2: Accounts + check-ins
  - [x] Weather auto-refresh (bonus, end of Phase 1)
  - [x] Supabase client + .env setup + dev connection badge on the map — confirmed connected
  - [x] Sign up / log in / log out (email + password, name saved as display_name) — confirmed working with real Supabase
  - [x] Check in / check out with skill level; check-ins expire after 2 hours (DB: supabase/migrations/0001_check_ins.sql) — 0001 run; needs 0002 (read grant) run, then Samuel to test
  - [ ] Live player count on the court screen (Supabase realtime)
- [ ] Before launch: turn Supabase "Confirm email" back ON (Authentication → Sign In / Providers → Email) and set up email redirect + custom SMTP. It's OFF during development.
- [ ] Phase 3: Smart stats
- [ ] Phase 4: Real court data
- [ ] Phase 5: Booking + subscriptions
