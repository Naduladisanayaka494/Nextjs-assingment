-- 001_init.sql
-- Enable the pgcrypto extension (for gen_random_uuid)
create extension if not exists "pgcrypto";

-- tasks table
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  inserted_at timestamptz not null default now()
);

-- Row Level Security
alter table public.tasks enable row level security;

-- Policy: allow users to insert/select/update/delete only their own rows
create policy "Users can manage their tasks" on public.tasks
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Optional index
create index if not exists idx_tasks_user_id on public.tasks (user_id);
