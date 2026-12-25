-- Portfolio-only schema for an existing Supabase project.
-- No existing BOXA tables, policies, functions or data are modified.
begin;
create schema portfolio_private;
revoke all on schema portfolio_private from public, anon, authenticated;

create table public.portfolio_hobbies (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  title text not null check (char_length(title) between 1 and 120),
  description text not null check (char_length(description) between 1 and 2000),
  image_url text check (image_url is null or image_url ~ '^https://'),
  icon text not null default 'spark' check (icon in ('camera','game','globe','spark')),
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index portfolio_hobbies_display_idx on public.portfolio_hobbies (sort_order, created_at) where published;
alter table public.portfolio_hobbies enable row level security;
revoke all on public.portfolio_hobbies from public, anon, authenticated;
grant select (id,title,description,image_url,icon,sort_order,published) on public.portfolio_hobbies to anon, authenticated;
create policy portfolio_hobbies_public_read on public.portfolio_hobbies for select to anon, authenticated using (published = true);

create table public.portfolio_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  legacy_id text unique,
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) between 3 and 254 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  topic text not null default 'other' check (topic in ('web','mobile','aiot','database','research','other')),
  message text not null check (char_length(message) between 10 and 3000),
  locale text not null default 'en' check (locale in ('en','fr','ja','sw','rn')),
  created_at timestamptz not null default now()
);
create index portfolio_messages_created_idx on public.portfolio_messages (created_at desc);
create index portfolio_messages_email_created_idx on public.portfolio_messages (email, created_at desc);
alter table public.portfolio_messages enable row level security;
revoke all on public.portfolio_messages from public, anon, authenticated;
grant insert (request_id,name,email,topic,message,locale) on public.portfolio_messages to anon;
create policy portfolio_messages_public_submit on public.portfolio_messages for insert to anon with check (
  char_length(name) between 2 and 100 and char_length(message) between 10 and 3000
);

-- Anonymous inserts are intentionally allowed, but private messages are never readable by visitors.
-- A private, non-callable trigger normalizes fields and limits bursts without collecting IP addresses.
create function portfolio_private.limit_message_submission()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.name := btrim(new.name);
  new.email := lower(btrim(new.email));
  new.message := btrim(new.message);
  if current_setting('role', true) = 'anon' then
    perform pg_advisory_xact_lock(731726598);
    if exists(select 1 from public.portfolio_messages where request_id = new.request_id) then
      raise unique_violation using message = 'Duplicate submission';
    end if;
    if (select count(*) from public.portfolio_messages where email = new.email and created_at >= now() - interval '1 hour') >= 3
      or (select count(*) from public.portfolio_messages where created_at >= now() - interval '1 hour') >= 50 then
      raise exception 'Please try again later' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function portfolio_private.limit_message_submission() from public, anon, authenticated;
create trigger portfolio_limit_messages before insert on public.portfolio_messages for each row execute function portfolio_private.limit_message_submission();

-- Analytics accept only opt-in, coarse event names and locales. No cookies, IP addresses,
-- fingerprints, user IDs, URLs, contact details or chat content are sent to this table.
-- The trigger records daily totals and discards the incoming row immediately.
create table public.portfolio_analytics_intake (
  event_name text not null check (event_name in ('page_view','project_open','contact_submit','studio_open')),
  locale text not null check (locale in ('en','fr','ja','sw','rn'))
);
alter table public.portfolio_analytics_intake enable row level security;
revoke all on public.portfolio_analytics_intake from public, anon, authenticated;
grant insert(event_name,locale) on public.portfolio_analytics_intake to anon;
create policy portfolio_analytics_submit on public.portfolio_analytics_intake for insert to anon with check (
  event_name in ('page_view','project_open','contact_submit','studio_open') and locale in ('en','fr','ja','sw','rn')
);
create table public.portfolio_analytics_daily (
  event_date date not null default (now() at time zone 'UTC')::date,
  event_name text not null check (event_name in ('page_view','project_open','contact_submit','studio_open')),
  locale text not null check (locale in ('en','fr','ja','sw','rn')),
  event_count bigint not null default 0 check (event_count >= 0),
  primary key (event_date,event_name,locale)
);
alter table public.portfolio_analytics_daily enable row level security;
revoke all on public.portfolio_analytics_daily from public, anon, authenticated;
create function portfolio_private.aggregate_analytics()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Validate before writing: the trigger returns null, so row checks never run on the intake table.
  if new.event_name is null or new.locale is null
     or new.event_name not in ('page_view','project_open','contact_submit','studio_open')
     or new.locale not in ('en','fr','ja','sw','rn') then
    raise exception 'Invalid analytics event';
  end if;
  insert into public.portfolio_analytics_daily(event_date,event_name,locale,event_count)
  values ((now() at time zone 'UTC')::date,new.event_name,new.locale,1)
  on conflict(event_date,event_name,locale) do update
  set event_count = portfolio_analytics_daily.event_count + 1;
  return null;
end;
$$;
revoke all on function portfolio_private.aggregate_analytics() from public, anon, authenticated;
create trigger portfolio_aggregate_event before insert on public.portfolio_analytics_intake for each row execute function portfolio_private.aggregate_analytics();
commit;
