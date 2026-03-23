# OPS // TASK MONITOR
**Real-time agent task dashboard built with Next.js 14 + Supabase Realtime**

---

## Stack
- **Next.js 14** (App Router, TypeScript)
- **Supabase** (Postgres + Realtime websockets)
- **CSS Modules** — zero external UI libraries

---

## Setup in 5 steps

### 1. Clone & install
```bash
npm install
```

### 2. Create a Supabase project
Go to [supabase.com](https://supabase.com) → New Project.

### 3. Run the schema
In your Supabase dashboard → **SQL Editor**, paste and run the contents of:
```
supabase/schema.sql
```
This creates the `todos` table, the `updated_at` trigger, enables Realtime,
sets up RLS, and seeds 8 example tasks.

### 4. Configure environment variables
```bash
cp .env.local.example .env.local
```
Fill in your values from **Supabase → Project Settings → API**:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### 5. Run
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## How Realtime works

```
Supabase Postgres
      │
      │  Row-level change (INSERT / UPDATE / DELETE)
      ▼
supabase_realtime publication
      │
      │  WebSocket (no polling)
      ▼
Browser: channel.on('postgres_changes', ...)
      │
      │  React state update
      ▼
UI flashes the changed row — no refresh needed
```

The subscription is set up in `components/TodoDashboard.tsx`:
```ts
supabase
  .channel('todos-realtime')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'todos' }, handler)
  .subscribe()
```

---

## Simulating agent updates

Open **Supabase → Table Editor → todos** and edit any row's `status`.
The dashboard reflects the change **instantly** via websocket.

Or run SQL:
```sql
update todos
set status = 'completed'
where assigned_agent = 'agent-nova';
```

---

## Project structure
```
├── app/
│   ├── globals.css          # Design tokens, animations, base styles
│   ├── layout.tsx           # Font imports, metadata
│   └── page.tsx             # Entry point
├── components/
│   ├── TodoDashboard.tsx    # Main component: data fetching, realtime, UI
│   └── TodoDashboard.module.css
├── lib/
│   └── supabase.ts          # Supabase client singleton + types
├── supabase/
│   └── schema.sql           # Table, trigger, RLS, realtime, seed data
└── .env.local.example
```

---

## Features
- ✅ Live updates via Supabase Realtime WebSocket
- ✅ Flash animation on changed rows
- ✅ Inline status selector (updates DB directly)
- ✅ Filter by status, full-text search
- ✅ Add / delete tasks
- ✅ Stats bar with completion progress
- ✅ Live connection indicator
- ✅ Responsive layout
