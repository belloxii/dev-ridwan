-- Chat schema for the contact section.
--
-- Run once: Supabase dashboard → SQL Editor → New query → paste → Run.
-- Re-running is safe; every statement is guarded.
--
-- Why it looks like this
-- ---------------------------------------------------------------------------
-- A signed-in visitor's browser talks to Supabase *directly* — that's what
-- makes their side of the chat realtime, and it means RLS is the only thing
-- standing between one visitor and another's messages. So the policies here are
-- load-bearing security, not bookkeeping.
--
-- Guests have no `auth.uid()`. Their rows are therefore unreachable with the
-- anon key by construction, and are served only through this app's API routes
-- using the service role key.
--
-- The owner is authenticated by this app's PIN gate, which Supabase knows
-- nothing about, so the owner's side also goes through the service role.

create extension if not exists pgcrypto;

/* --------------------------------- tables --------------------------------- */

create table if not exists public.threads (
  id uuid primary key default gen_random_uuid(),
  -- Null for guests. Set to the Supabase user for Google sign-ins.
  user_id uuid references auth.users (id) on delete cascade,
  -- Random, and lives in the guest's localStorage. Their only proof of identity.
  guest_token text unique,
  visitor_name text not null check (char_length(visitor_name) between 1 and 120),
  visitor_email text not null check (char_length(visitor_email) between 3 and 200),
  -- True only when the email came from Google, i.e. it has actually been proven.
  verified boolean not null default false,
  avatar_url text,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  owner_unread int not null default 0,
  -- A row is reachable one way or the other; never neither.
  constraint threads_identity check (user_id is not null or guest_token is not null)
);

-- One thread per signed-in visitor, so returning users continue the same
-- conversation instead of starting a new one.
create unique index if not exists threads_user_id_key
  on public.threads (user_id)
  where user_id is not null;

create index if not exists threads_recent_idx
  on public.threads (last_message_at desc);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  thread_id uuid not null references public.threads (id) on delete cascade,
  sender text not null check (sender in ('visitor', 'owner')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index if not exists messages_thread_idx
  on public.messages (thread_id, id);

/* -------------------------------- triggers -------------------------------- */

-- `threads.last_message_at` and `owner_unread` cannot be maintained in
-- application code: a signed-in visitor inserts straight into `messages` from
-- the browser and never touches this app's server. A trigger is the only place
-- that sees every write.
create or replace function public.chat_on_message_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.threads
     set last_message_at = new.created_at,
         owner_unread = case
           when new.sender = 'visitor' then owner_unread + 1
           else owner_unread
         end
   where id = new.thread_id;
  return new;
end;
$$;

drop trigger if exists chat_message_inserted on public.messages;
create trigger chat_message_inserted
  after insert on public.messages
  for each row execute function public.chat_on_message_insert();

-- Same reasoning for rate limiting. The app's own limiter can't see a direct
-- browser insert, so the cap lives next to the data.
create or replace function public.chat_enforce_message_rate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent int;
begin
  select count(*) into recent
    from public.messages
   where thread_id = new.thread_id
     and sender = new.sender
     and created_at > now() - interval '1 minute';

  if recent >= 20 then
    raise exception 'Too many messages in a short time. Please slow down.';
  end if;

  return new;
end;
$$;

drop trigger if exists chat_message_rate on public.messages;
create trigger chat_message_rate
  before insert on public.messages
  for each row execute function public.chat_enforce_message_rate();

/* ---------------------------------- RLS ----------------------------------- */

alter table public.threads enable row level security;
alter table public.messages enable row level security;

-- Default-deny: with RLS on and no policy matching, the anon key can do
-- nothing. Each policy below opens exactly one door. The service role bypasses
-- RLS entirely, which is why its key is server-only.

drop policy if exists "threads: read own" on public.threads;
create policy "threads: read own"
  on public.threads for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "threads: create own" on public.threads;
create policy "threads: create own"
  on public.threads for insert to authenticated
  with check (user_id = auth.uid() and guest_token is null);

-- Deliberately no UPDATE or DELETE policy for visitors. There is nothing on a
-- thread they need to change, and without one they can't reset `owner_unread`
-- to hide a message.

drop policy if exists "messages: read own thread" on public.messages;
create policy "messages: read own thread"
  on public.messages for select to authenticated
  using (
    exists (
      select 1 from public.threads t
       where t.id = messages.thread_id
         and t.user_id = auth.uid()
    )
  );

drop policy if exists "messages: send as visitor" on public.messages;
create policy "messages: send as visitor"
  on public.messages for insert to authenticated
  with check (
    -- A visitor can never forge a message from the owner.
    sender = 'visitor'
    and exists (
      select 1 from public.threads t
       where t.id = messages.thread_id
         and t.user_id = auth.uid()
    )
  );

/* -------------------------------- realtime -------------------------------- */

-- Postgres Changes only broadcasts tables in this publication, and it re-checks
-- the subscriber's RLS before delivering each row — so this exposes nothing the
-- policies above don't already allow.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;


/* -------------------------- portfolio engagement ------------------------- */

-- Public visitors cannot access this table directly. The portfolio's server
-- API uses the server-only service role key to record interactions and read
-- aggregate counts. RLS is enabled with no anon/authenticated policies.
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
