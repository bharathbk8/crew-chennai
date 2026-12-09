# Crew Chennai (working name)

A free, open community web app for runners, cyclists, swimmers and triathletes in Chennai.
Find groups on a neighbourhood map, turn up to open sessions this week, and find buddies for your next race.

**Browse without an account.** Sign in (Google, or phone once SMS is set up) only to join, RSVP or message.

## What's in it

| Page | What it does |
| --- | --- |
| `/` | Home: live stats, next sessions, groups to try, races, routes, safety promise |
| `/map` | Neighbourhood map of every public meeting point, filter by sport / beginner / women-only, groups per area |
| `/groups` | Directory with search, sport, area, beginner-friendly, women-only, evenings, weekends, free filters |
| `/groups/[slug]` | Group page: about, weekly schedule, next two weeks' sessions, pace groups, meeting-point map, coordinators, members, join, report |
| `/groups/new` | Propose a new group (goes to moderators first by default) |
| `/sessions` | Every open session in the next 7 days, by day, with filters and "I'm going" |
| `/races`, `/races/[slug]` | Race calendar and buddy board: who's going, what they need/offer (training partner, travel, room share, bike transport, pacer, carpool) |
| `/routes` | Popular routes with distance, elevation, water, safety notes |
| `/people`, `/people/[handle]` | Profiles with PBs, weekly volume, races, groups, "Say hi", report |
| `/me` | Edit your profile, read your messages |
| `/login` | Google sign-in, optional phone OTP |
| `/safety`, `/start`, `/about` | Safety guide, beginner paths, principles |

## Two modes

- **Preview mode** (no keys): runs on the built-in sample data in `lib/seed/`. Joining, RSVPs, race posts and "Say hi" work but are saved in the browser only. Good for showing people.
- **Live mode** (Supabase keys set): reads and writes the real database, with row-level security.

The sample groups, people and races are **made up** (realistic, but not real). Replace them before launch.

## Run locally

```bash
npm install
cp .env.example .env.local   # leave empty for preview mode
npm run dev                  # http://localhost:3000
```

## Going live

See **[SETUP.md](SETUP.md)** for step-by-step Supabase + Vercel/Netlify setup (about 20 minutes, all free tiers).
Open product decisions and the defaults chosen are in **[DECISIONS.md](DECISIONS.md)**.

## Tech

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Leaflet + OpenStreetMap/CARTO tiles · Supabase (Postgres, Auth, RLS).
