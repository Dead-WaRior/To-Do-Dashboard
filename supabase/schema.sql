-- ============================================================
--  TODOS TABLE
-- ============================================================
create table if not exists public.todos (
  id          uuid primary key default gen_random_uuid(),
  title       text        not null,
  status      text        not null default 'pending'
                check (status in ('pending','in_progress','completed','blocked')),
  priority    text        not null default 'medium'
                check (priority in ('low','medium','high','critical')),
  assigned_agent text,
  updated_at  timestamptz not null default now()
);

-- Auto-update updated_at on every row change
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists todos_set_updated_at on public.todos;
create trigger todos_set_updated_at
  before update on public.todos
  for each row execute function public.set_updated_at();

-- ============================================================
--  REALTIME  (run in Supabase Dashboard → Table Editor → Replication
--  OR paste this in the SQL Editor)
-- ============================================================
-- Enable realtime publication for todos
alter publication supabase_realtime add table public.todos;

-- ============================================================
--  ROW LEVEL SECURITY  (permissive for demo; tighten in prod)
-- ============================================================
alter table public.todos enable row level security;

create policy "Allow all for demo"
  on public.todos for all
  using (true)
  with check (true);

-- ============================================================
--  SEED DATA
-- ============================================================
insert into public.todos (title, status, priority, assigned_agent) values
  ('Initialize vector database connections',  'completed',   'high',     'agent-atlas'),
  ('Run nightly model evaluation suite',      'in_progress', 'critical', 'agent-nova'),
  ('Sync embeddings to production cluster',   'pending',     'high',     'agent-helix'),
  ('Audit API rate-limit thresholds',         'pending',     'medium',   'agent-atlas'),
  ('Generate weekly performance report',      'in_progress', 'medium',   'agent-orion'),
  ('Patch dependency CVE-2024-3912',          'blocked',     'critical', 'agent-nova'),
  ('Clean up orphaned S3 buckets',            'pending',     'low',      'agent-helix'),
  ('Validate prompt injection guardrails',    'completed',   'high',     'agent-orion');
