---
name: frontend
description: Build and edit the Papaznieks frontend (Vite + React 19 + Tailwind PWA). Use when adding/editing pages, components, hooks, styles, or routing for this mobile team game. Covers the project's conventions — mobile-first layout, the medieval-fantasy Tailwind palette, Latvian UI text, and the Supabase + offline-sync data layer.
---

# Papaznieks frontend

Mobile-first PWA komandu spēle. Stack: **Vite 8 + React 19 + React Router 7 + Tailwind 3 + Supabase + idb** (offline). UI teksts un komentāri ir **latviešu valodā**.

## Project map

- `src/App.jsx` — router (`/play/:token`, `/play/:token/:taskId`, `/leaderboard/:gameId`, `*` → Home)
- `src/pages/` — `Play`, `Task`, `Leaderboard` (route-level screens)
- `src/components/` — presentational: `TaskCard`, `SubmissionForm`, `ScoreBadge`, `LeaderboardRow`, `SyncStatus`
- `src/hooks/` — `useGame`, `useTeam`, `useLeaderboard`, `useSyncStatus` (data + state)
- `src/lib/` — `supabase.js` (client), `sync.js` (push/pull), `offline.js` (idb cache), `admin.js`
- `src/index.css` — Tailwind layers + font imports + global base styles
- `tailwind.config.js` — custom theme (palette, fonts, `max-w-app`, shadows)

## Conventions

**Components** — function components, default export, `.jsx`. Keep `pages/` thin (data wiring via hooks); keep `components/` presentational and prop-driven.

**Data** — never call Supabase from a component. Read/write through a hook in `src/hooks/`, which goes through `src/lib/` (`sync.js` / `offline.js`). The app must work offline: writes queue locally and sync when online — check `useSyncStatus` / `SyncStatus` patterns before adding network calls.

**Styling** — Tailwind utility classes only, no CSS modules. Mobile-first; wrap screens to phone width with `max-w-app` (430px) centered. Use the theme palette, not raw hex:
- `night` (#0d1810) — vāks/navigācija; `parchment*` — saturs; `ink`/`ink2` — teksts
- `fire` (#c8521a) — galvenais akcents; `ember`/`gold` — sekundārie; `leaf*` — pareizi/punkti
- Fonts: `font-display` (Cinzel, virsraksti), `font-fell`, `font-body` (Crimson Pro)
- `min-h-dvh` for full-height screens; shadows `shadow-parch` / `shadow-parch-lg`

**Theme** — viduslaiku fantāzija. Decorative runes/glow use low-opacity absolute-positioned `pointer-events-none` layers (see `App.jsx` Home).

**Text** — all user-facing strings and comments in Latvian.

## Workflow

- Dev server: `npm run dev` (Vite). Lint: `npm run lint`. Build: `npm run build`.
- After UI changes, prefer the `run` skill to launch and visually confirm on a mobile viewport.
- Match the surrounding file's idiom (naming, comment density, class ordering) before introducing new patterns.
