# Papaznieks 🌿

Mobilā komandu spēle āra pasākumiem (Līgo/Jāņi). Komandas pilda uzdevumus —
atrod vietas, atbild uz jautājumiem, iesniedz foto/video. Punkti tiek skaitīti
automātiski, reāllaika tops redzams uz lielā ekrāna.

## Tech stack

- **Vite + React** — frontend
- **Tailwind CSS v3** — stili
- **Supabase** — DB + Storage + Realtime
- **vite-plugin-pwa + Workbox** — offline atbalsts (PWA)
- **lucide-react** — ikonas
- **Vercel** — hosting

## 1. Lokālā uzstādīšana

```bash
npm install
cp .env.example .env.local   # ieraksti savus Supabase datus
npm run dev
```

Aizpildi `.env.local`:

```
VITE_SUPABASE_URL=https://<projekts>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

## 2. Supabase

1. Izveido jaunu projektu [supabase.com](https://supabase.com).
2. SQL Editor → palaid [`supabase/schema.sql`](supabase/schema.sql) (tabulas, RLS,
   scoring funkcija, realtime).
3. SQL Editor → palaid [`supabase/seed.sql`](supabase/seed.sql) (testa spēle,
   komandas, uzdevumi + `submissions` storage bucket).
4. Settings → API → nokopē `Project URL` un `anon public` atslēgu uz `.env.local`.

> Storage bucket `submissions` tiek izveidots seed skriptā. Ja vēlies, vari to
> izveidot manuāli: Storage → New bucket → `submissions` (public).

## 3. Maršruti

| Route | Ekrāns |
|---|---|
| `/play/:token` | Komandas uzdevumu saraksts |
| `/play/:token/:taskId` | Uzdevuma forma (number/text/photo/video/combined) |
| `/leaderboard/:gameId` | Reāllaika tops (lielajam ekrānam) |

**Testa saites** (pēc seed):

- Spēle: `/play/token-ozoli-test`
- Tops: `/leaderboard/11111111-0000-0000-0000-000000000001`

## 4. Offline

- Pirmajā ielādē (ar WiFi) spēles dati tiek cache-oti `IndexedDB`.
- Teksta/ciparu un foto/video atbildes offline tiek liktas rindā (`IndexedDB`)
  un automātiski nosūtītas, tiklīdz parādās internets.
- Augšā redzams baneris “⏳ N gaida nosūtīšanu”.
- Leaderboard prasa internetu (Supabase Realtime).

## 5. Build & deploy (Vercel)

```bash
npm run build      # produkcijas build → dist/
npm run preview    # lokāli pārbaudīt build
```

Vercel: importē GitHub repo, pievieno env mainīgos
(`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). SPA rewrites ir
[`vercel.json`](vercel.json).

## Projekta struktūra

```
src/
├── lib/        supabase.js · offline.js (IndexedDB) · sync.js (upload+flush)
├── hooks/      useTeam · useGame · useLeaderboard · useSyncStatus
├── components/ TaskCard · SubmissionForm · ScoreBadge · SyncStatus · LeaderboardRow
└── pages/      Play · Task · Leaderboard
supabase/       schema.sql · seed.sql
```

## Nākamie soļi (pēc MVP)

- 🔴 Admin panelis — spēļu/komandu/uzdevumu izveide bez koda
- 🟡 Foto/video moderācija pirms punktiem
- 🟡 Push notifikācijas
- 🟢 Spēles vēsture / statistika
- 🟢 PWA ikonas — pašlaik `public/icons/` ir vietturi, aizvieto ar 192×192 un 512×512 PNG
