-- Post likes and shares.
-- Run this in Supabase SQL Editor after the existing chat schema.
-- The table has RLS enabled with no public policies. All writes and count
-- reads go through the server API using the server-only service-role key.

create table if not exists public.post_engagements (
  id uuid primary key default gen_random_uuid(),
  post_id text not null check (char_length(post_id) between 2 and 101),
  visitor_name text not null check (char_length(visitor_name) between 1 and 120),
  visitor_email text not null check (char_length(visitor_email) between 3 and 200),
  action text not null check (action in ('like', 'share')),
  created_at timestamptz not null default now()
);

create unique index if not exists post_engagements_unique_like
  on public.post_engagements (post_id, visitor_email, action)
  where action = 'like';

create index if not exists post_engagements_post_action_idx
  on public.post_engagements (post_id, action);

alter table public.post_engagements enable row level security;
