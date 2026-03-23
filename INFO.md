# Todo Dashboard

## What this project does

A simple Todo Dashboard web app built with Next.js and Supabase. It lt The app demonstrates a full-stack workflow using Next.js for the frontend and Supabase for backend services (database and auth).

## Tech stack

- Next.js (React)
- TypeScript
- Supabase (Postgres, Auth)
- Tailwind CSS (likely, check styles)

## Prerequisites

- Node.js (16+ recommended)
- npm or yarn
- A Supabase project (for database + auth)

## Setup

1. Install dependencies:
   npm install

2. Create environment variables. Add a .env.local file with at least:
   NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
   SUPABASE_SERVICE_ROLE_KEY=<service-role-key> # only if server-side calls need it

3. Initialize Supabase (if not already):
   - Create a Postgres table for todos (id, title, notes, completed, user_id, created_at)
   - Enable Auth if using user accounts

## Running locally

Start the dev server:
npm run dev
Open http://localhost:3000 in your browser.

## Build and deploy

Build for production:
npm run build
Start production server:
npm start

Deploy to Vercel by connecting the repository and setting the same environment variables in the Vercel dashboard.

## Project layout (high level)

- app/ or pages/ — Next.js routes and pages
- components/ — React components
- lib/ — helpers (Supabase client, utils)
- supabase/ — SQL migrations or local Supabase config

## Notes

- Keep secrets out of git; .gitignore already includes .env\* entries.
- If using Supabase migrations, follow their CLI docs to apply them.

## Contributing

Open PRs, follow code style, and run tests (if present) before merging.

## Contact

For questions, check project README.md or open an issue in the repo.
