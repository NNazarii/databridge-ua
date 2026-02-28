-- ============================================================
-- DataBridge UA — Initial Schema
-- Migration: 001_initial_schema.sql
-- ============================================================

-- ── Extensions ───────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Helper: updated_at trigger function ─────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- TABLES
-- ============================================================

-- ── profiles ─────────────────────────────────────────────────
-- One row per auth.users entry; created automatically via trigger.
create table if not exists public.profiles (
  id          uuid        primary key references auth.users(id) on delete cascade,
  full_name   text        not null default '',
  company     text        not null default '',
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- ── companies ────────────────────────────────────────────────
-- Cached company metadata fetched from EDRPOU registry.
create table if not exists public.companies (
  id              uuid        primary key default uuid_generate_v4(),
  edrpou          char(8)     not null unique,
  name_uk         text        not null,
  name_en         text,
  legal_form      text,
  status          text        not null default 'active'
                              check (status in ('active', 'suspended', 'liquidated', 'bankrupt')),
  address         text,
  registered_at   date,
  director        text,
  capital         numeric(18, 2),
  raw_data        jsonb,
  fetched_at      timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists companies_edrpou_idx on public.companies (edrpou);
create index if not exists companies_name_uk_idx on public.companies using gin (to_tsvector('simple', name_uk));

create trigger companies_updated_at
  before update on public.companies
  for each row execute procedure public.set_updated_at();

-- ── subscriptions ────────────────────────────────────────────
create table if not exists public.subscriptions (
  id                   uuid        primary key default uuid_generate_v4(),
  user_id              uuid        not null references auth.users(id) on delete cascade,
  stripe_customer_id   text        unique,
  stripe_subscription_id text      unique,
  plan                 text        not null default 'free'
                                   check (plan in ('free', 'starter', 'professional', 'enterprise')),
  status               text        not null default 'active'
                                   check (status in ('active', 'past_due', 'canceled', 'trialing', 'paused')),
  reports_limit        int         not null default 3,
  reports_used         int         not null default 0,
  current_period_start timestamptz,
  current_period_end   timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index if not exists subscriptions_user_id_idx on public.subscriptions (user_id);
create index if not exists subscriptions_stripe_customer_idx on public.subscriptions (stripe_customer_id);

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute procedure public.set_updated_at();

-- ── reports ──────────────────────────────────────────────────
create table if not exists public.reports (
  id              uuid        primary key default uuid_generate_v4(),
  user_id         uuid        not null references auth.users(id) on delete cascade,
  company_id      uuid        references public.companies(id) on delete set null,
  edrpou          char(8)     not null,
  language        char(2)     not null default 'EN'
                              check (language in ('EN', 'PL', 'DE', 'UK')),
  risk_score      smallint    not null default 0 check (risk_score between 0 and 100),
  risk_level      text        not null default 'low'
                              check (risk_level in ('low', 'medium', 'high', 'critical')),
  summary         text,
  full_report     jsonb,
  pdf_url         text,
  generation_ms   int,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists reports_user_id_idx     on public.reports (user_id);
create index if not exists reports_edrpou_idx      on public.reports (edrpou);
create index if not exists reports_created_at_idx  on public.reports (created_at desc);

create trigger reports_updated_at
  before update on public.reports
  for each row execute procedure public.set_updated_at();

-- ── monitoring ───────────────────────────────────────────────
-- Users can subscribe to company change alerts.
create table if not exists public.monitoring (
  id          uuid        primary key default uuid_generate_v4(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  edrpou      char(8)     not null,
  active      boolean     not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, edrpou)
);

create index if not exists monitoring_user_id_idx on public.monitoring (user_id);
create index if not exists monitoring_edrpou_idx  on public.monitoring (edrpou);

create trigger monitoring_updated_at
  before update on public.monitoring
  for each row execute procedure public.set_updated_at();

-- ── api_keys ─────────────────────────────────────────────────
create table if not exists public.api_keys (
  id          uuid        primary key default uuid_generate_v4(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  name        text        not null,
  key_hash    text        not null unique,   -- bcrypt or SHA-256 of the actual key
  key_prefix  char(8)     not null,          -- first 8 chars shown in UI for identification
  last_used   timestamptz,
  revoked     boolean     not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists api_keys_user_id_idx on public.api_keys (user_id);

create trigger api_keys_updated_at
  before update on public.api_keys
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles      enable row level security;
alter table public.companies     enable row level security;
alter table public.subscriptions enable row level security;
alter table public.reports       enable row level security;
alter table public.monitoring    enable row level security;
alter table public.api_keys      enable row level security;

-- ── profiles policies ────────────────────────────────────────
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- ── companies policies ───────────────────────────────────────
-- Company data is public (read-only for all authenticated users)
create policy "Authenticated users can read companies"
  on public.companies for select
  to authenticated
  using (true);

-- ── subscriptions policies ───────────────────────────────────
create policy "Users can view own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);

-- ── reports policies ─────────────────────────────────────────
create policy "Users can view own reports"
  on public.reports for select
  using (auth.uid() = user_id);

create policy "Users can insert own reports"
  on public.reports for insert
  with check (auth.uid() = user_id);

-- ── monitoring policies ──────────────────────────────────────
create policy "Users can manage own monitoring"
  on public.monitoring for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── api_keys policies ────────────────────────────────────────
create policy "Users can manage own API keys"
  on public.api_keys for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto-create profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, company)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'company', '')
  );

  -- Create a free subscription for the new user
  insert into public.subscriptions (user_id, plan, status, reports_limit)
  values (new.id, 'free', 'active', 3);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
