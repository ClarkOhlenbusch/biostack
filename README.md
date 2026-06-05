# BioStack

A clean, white biohacking stack tracker. Organize your compounds on a visual shelf — vials, droppers, and nasal sprays — with dose, frequency, volume, and source details.

## Features

- **Shelf view** — compounds displayed like items on a shelf
- **Admin icons** — vial, dropper, or nasal spray based on how you take it
- **Detail panel** — click any compound to see full info
- **Cloud sync** — sign in with email magic link; data stored in Supabase
- **Drag and drop** — rearrange compounds across shelves

## Run locally

```bash
npm install
cp .env.example .env.local   # add your Supabase URL + anon key
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/publishable key |
| `NEXT_PUBLIC_SITE_URL` | Production URL (optional; Vercel sets `NEXT_PUBLIC_VERCEL_URL` automatically) |

## Database

Migrations live in `supabase/migrations/`. Apply to a linked project:

```bash
supabase link --project-ref YOUR_REF
supabase db push
supabase config push
```

## Deploy to Vercel

1. Import [github.com/ClarkOhlenbusch/biostack](https://github.com/ClarkOhlenbusch/biostack) at [vercel.com/new](https://vercel.com/new)
2. Add the two `NEXT_PUBLIC_SUPABASE_*` env vars
3. Deploy

Or from the CLI (after `vercel login`):

```bash
npx vercel env add NEXT_PUBLIC_SUPABASE_URL production
npx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
npx vercel --prod
```

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Supabase (Postgres + Auth)

## Disclaimer

This app is for personal tracking only. It does not provide medical advice.
