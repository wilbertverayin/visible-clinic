# VisibleClinic landing page

Vite site. The waitlist form inserts into the Supabase table `waitlist_signups`.

## Environment variables

Copy `.env.example` to `.env.local`.

| Variable | Value |
|---|---|
| `VITE_SUPABASE_URL` | Project URL (Project Settings, API) |
| `VITE_SUPABASE_ANON_KEY` | The `anon` public key. Never use the `service_role` key. |

The anon key is public by design. The table's row level security allows inserts only, so the key cannot read signups. For the GitHub Pages deploy, both are repository secrets with the same names, read at build time.

## Database

Migrations live in `supabase/migrations`. Apply with `supabase db push` after `supabase link`, or paste the file into the Supabase SQL editor. Read signups in the Supabase dashboard (Table Editor), which bypasses row level security.

## Scripts

- `npm run dev`
- `npm test`
- `npm run build`
