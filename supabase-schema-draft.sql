-- LES HABITUES — schema proposal (NOT DEPLOYED)
-- Draft only. Do not run against a live project until an adult administrator
-- has reviewed the architecture, privacy notice, retention policy and access model.
-- No real customer data or credentials belong in this file.

create schema if not exists app_private;

-- Keep all customer and operational records out of the public Data API.
revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to service_role;

create table if not exists app_private.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  timezone text not null default 'Europe/Brussels',
  reward_visit_threshold integer not null default 5 check (reward_visit_threshold between 1 and 50),
  inactivity_days_before_recall integer not null default 30 check (inactivity_days_before_recall between 7 and 365),
  created_at timestamptz not null default now()
);

create table if not exists app_private.restaurant_members (
  restaurant_id uuid not null references app_private.restaurants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'manager', 'staff')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (restaurant_id, user_id)
);

create table if not exists app_private.customers (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references app_private.restaurants(id) on delete cascade,
  first_name text not null check (char_length(trim(first_name)) between 2 and 60),
  phone_e164 text not null check (phone_e164 ~ '^\\+[1-9][0-9]{7,14}$'),
  qr_token_hash text not null unique,
  whatsapp_opt_in boolean not null default false,
  whatsapp_opt_in_at timestamptz,
  whatsapp_opt_out_at timestamptz,
  consent_text_version text,
  last_visit_at timestamptz,
  last_whatsapp_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (restaurant_id, phone_e164),
  check (
    not whatsapp_opt_in
    or (whatsapp_opt_in_at is not null and whatsapp_opt_out_at is null)
  )
);

create table if not exists app_private.customer_consent_events (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references app_private.restaurants(id) on delete cascade,
  customer_id uuid not null references app_private.customers(id) on delete cascade,
  channel text not null check (channel = 'whatsapp'),
  action text not null check (action in ('opt_in', 'opt_out')),
  source text not null check (source in ('signup_form', 'customer_request', 'staff_recorded')),
  consent_text_version text,
  occurred_at timestamptz not null default now()
);

create table if not exists app_private.visits (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references app_private.restaurants(id) on delete cascade,
  customer_id uuid not null references app_private.customers(id) on delete cascade,
  staff_user_id uuid references auth.users(id) on delete set null,
  visited_at timestamptz not null default now(),
  scan_request_id uuid not null unique
);

create table if not exists app_private.rewards (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references app_private.restaurants(id) on delete cascade,
  customer_id uuid not null references app_private.customers(id) on delete cascade,
  cycle_number integer not null check (cycle_number > 0),
  unlocked_at timestamptz not null default now(),
  redeemed_at timestamptz,
  unique (customer_id, cycle_number)
);

create table if not exists app_private.whatsapp_outbox (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references app_private.restaurants(id) on delete cascade,
  customer_id uuid not null references app_private.customers(id) on delete cascade,
  message_purpose text not null check (message_purpose in ('inactivity_recall', 'reward_notice')),
  template_name text not null,
  template_language text not null default 'fr',
  status text not null default 'draft'
    check (status in ('draft', 'queued', 'sent', 'failed', 'cancelled', 'suppressed')),
  dry_run boolean not null default true,
  scheduled_at timestamptz,
  sent_at timestamptz,
  provider_message_id text,
  idempotency_key text not null unique,
  last_error_code text,
  created_at timestamptz not null default now()
);

create index if not exists customers_recall_candidates_idx
  on app_private.customers (restaurant_id, last_visit_at)
  where whatsapp_opt_in = true;

create index if not exists whatsapp_outbox_pending_idx
  on app_private.whatsapp_outbox (status, scheduled_at)
  where status in ('draft', 'queued');

-- Defense in depth: RLS is enabled, and no policies are created for browser roles.
-- Only trusted server-side code using a privileged server identity may operate here.
alter table app_private.restaurants enable row level security;
alter table app_private.restaurant_members enable row level security;
alter table app_private.customers enable row level security;
alter table app_private.customer_consent_events enable row level security;
alter table app_private.visits enable row level security;
alter table app_private.rewards enable row level security;
alter table app_private.whatsapp_outbox enable row level security;

revoke all on all tables in schema app_private from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema app_private to service_role;

alter default privileges in schema app_private
  revoke all on tables from public, anon, authenticated;

alter default privileges in schema app_private
  grant select, insert, update, delete on tables to service_role;

-- Important implementation notes:
-- 1. The QR code must contain only a random opaque token. Hash it server-side
--    (SHA-256) and store only the hash in qr_token_hash.
-- 2. Never put phone numbers, names beyond what the UI needs, or consent state in the QR.
-- 3. The public signup endpoint must validate inputs, rate-limit requests and include
--    anti-abuse protection before writing to the database.
-- 4. Staff actions must require Supabase Auth and verify restaurant membership server-side.
-- 5. Every opt-out must set whatsapp_opt_in=false and create an opt_out consent event.
-- 6. The n8n workflow must re-check opt-in immediately before any send.
-- 7. dry_run defaults to true. Do not change it for real messaging without adult review,
--    approved WhatsApp templates and configured business credentials.
