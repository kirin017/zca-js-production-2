create extension if not exists pgcrypto;

create table if not exists public.operator_profiles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    role text not null default 'viewer' check (role in ('admin', 'operator', 'viewer')),
    display_name text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.zalo_accounts (
    account_id text primary key,
    owner_user_id uuid references auth.users(id) on delete set null,
    own_id text,
    display_name text,
    status text not null default 'offline' check (status in ('offline', 'warming', 'active', 'limited', 'locked', 'error')),
    proxy_ref text,
    last_login_at timestamptz,
    last_seen_at timestamptz,
    metadata jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.zalo_credentials (
    account_id text primary key references public.zalo_accounts(account_id) on delete cascade,
    imei_ciphertext text,
    user_agent_ciphertext text,
    cookie_ciphertext text,
    language text,
    updated_at timestamptz not null default now()
);

create table if not exists public.zalo_proxies (
    proxy_id text primary key,
    label text not null,
    url_ciphertext text not null,
    added_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.message_threads (
    account_id text not null references public.zalo_accounts(account_id) on delete cascade,
    thread_id text not null,
    thread_type text not null check (thread_type in ('user', 'group')),
    display_name text,
    avatar_url text,
    last_message_at timestamptz,
    metadata jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now(),
    primary key (account_id, thread_id)
);

create table if not exists public.zalo_messages (
    message_id uuid primary key default gen_random_uuid(),
    account_id text not null references public.zalo_accounts(account_id) on delete cascade,
    thread_id text not null,
    thread_type text not null check (thread_type in ('user', 'group')),
    direction text not null check (direction in ('inbound', 'outbound', 'unknown')),
    sender_id text,
    sender_name text,
    message_text text,
    attachments jsonb not null default '[]'::jsonb,
    raw jsonb not null default '{}'::jsonb,
    message_at timestamptz,
    created_at timestamptz not null default now()
);

create index if not exists zalo_messages_account_thread_created_idx
    on public.zalo_messages (account_id, thread_id, created_at desc);

create table if not exists public.conversation_events (
    event_id text primary key,
    account_id text not null references public.zalo_accounts(account_id) on delete cascade,
    thread_id text not null,
    thread_type text not null check (thread_type in ('user', 'group')),
    direction text not null check (direction in ('inbound', 'outbound', 'unknown')),
    message_text text,
    attachments jsonb not null default '[]'::jsonb,
    campaign_id text,
    source_id text,
    raw jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists conversation_events_account_created_idx
    on public.conversation_events (account_id, created_at desc);

create table if not exists public.campaigns (
    campaign_id text primary key,
    name text not null,
    status text not null default 'draft' check (status in ('draft', 'active', 'paused', 'completed', 'archived')),
    owner_user_id uuid references auth.users(id) on delete set null,
    metadata jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.campaign_actions (
    action_id text primary key,
    campaign_id text references public.campaigns(campaign_id) on delete set null,
    account_id text references public.zalo_accounts(account_id) on delete set null,
    target_type text not null check (target_type in ('user', 'group', 'phone', 'group_link')),
    target_id text not null,
    action_type text not null,
    status text not null default 'queued' check (status in ('queued', 'approved', 'running', 'success', 'failed', 'skipped', 'blocked')),
    risk_level text not null default 'medium' check (risk_level in ('low', 'medium', 'high', 'asset_critical')),
    payload jsonb not null default '{}'::jsonb,
    result jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists campaign_actions_status_created_idx
    on public.campaign_actions (status, created_at);

create table if not exists public.worker_heartbeats (
    worker_id text primary key,
    runtime text not null,
    status text not null default 'online' check (status in ('online', 'draining', 'offline')),
    metadata jsonb not null default '{}'::jsonb,
    last_seen_at timestamptz not null default now()
);

create table if not exists public.audit_events (
    audit_id uuid primary key default gen_random_uuid(),
    request_id text,
    actor_user_id uuid references auth.users(id) on delete set null,
    method text not null,
    path text not null,
    status integer,
    duration_ms integer,
    account_id text,
    metadata jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists audit_events_created_idx on public.audit_events (created_at desc);

create table if not exists public.app_settings (
    key text primary key,
    value jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

alter table public.operator_profiles enable row level security;
alter table public.zalo_accounts enable row level security;
alter table public.zalo_credentials enable row level security;
alter table public.zalo_proxies enable row level security;
alter table public.message_threads enable row level security;
alter table public.zalo_messages enable row level security;
alter table public.conversation_events enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_actions enable row level security;
alter table public.worker_heartbeats enable row level security;
alter table public.audit_events enable row level security;
alter table public.app_settings enable row level security;

create or replace function public.current_operator_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
    select role from public.operator_profiles where user_id = auth.uid()
$$;

create or replace function public.is_operator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select public.current_operator_role() in ('admin', 'operator', 'viewer')
$$;

create or replace function public.is_operator_writer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select public.current_operator_role() in ('admin', 'operator')
$$;

create or replace function public.is_operator_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select public.current_operator_role() = 'admin'
$$;

drop policy if exists operator_profiles_select on public.operator_profiles;
create policy operator_profiles_select on public.operator_profiles
    for select using (user_id = auth.uid() or public.is_operator_admin());

drop policy if exists operator_profiles_admin_write on public.operator_profiles;
create policy operator_profiles_admin_write on public.operator_profiles
    for all using (public.is_operator_admin()) with check (public.is_operator_admin());

drop policy if exists operator_read_zalo_accounts on public.zalo_accounts;
create policy operator_read_zalo_accounts on public.zalo_accounts
    for select using (public.is_operator());

drop policy if exists operator_write_zalo_accounts on public.zalo_accounts;
create policy operator_write_zalo_accounts on public.zalo_accounts
    for all using (public.is_operator_writer()) with check (public.is_operator_writer());

drop policy if exists admin_only_credentials on public.zalo_credentials;
create policy admin_only_credentials on public.zalo_credentials
    for all using (public.is_operator_admin()) with check (public.is_operator_admin());

drop policy if exists admin_only_proxies on public.zalo_proxies;
create policy admin_only_proxies on public.zalo_proxies
    for all using (public.is_operator_admin()) with check (public.is_operator_admin());

drop policy if exists operator_read_threads on public.message_threads;
create policy operator_read_threads on public.message_threads
    for select using (public.is_operator());

drop policy if exists operator_write_threads on public.message_threads;
create policy operator_write_threads on public.message_threads
    for all using (public.is_operator_writer()) with check (public.is_operator_writer());

drop policy if exists operator_read_messages on public.zalo_messages;
create policy operator_read_messages on public.zalo_messages
    for select using (public.is_operator());

drop policy if exists operator_write_messages on public.zalo_messages;
create policy operator_write_messages on public.zalo_messages
    for all using (public.is_operator_writer()) with check (public.is_operator_writer());

drop policy if exists operator_read_events on public.conversation_events;
create policy operator_read_events on public.conversation_events
    for select using (public.is_operator());

drop policy if exists operator_write_events on public.conversation_events;
create policy operator_write_events on public.conversation_events
    for all using (public.is_operator_writer()) with check (public.is_operator_writer());

drop policy if exists operator_read_campaigns on public.campaigns;
create policy operator_read_campaigns on public.campaigns
    for select using (public.is_operator());

drop policy if exists operator_write_campaigns on public.campaigns;
create policy operator_write_campaigns on public.campaigns
    for all using (public.is_operator_writer()) with check (public.is_operator_writer());

drop policy if exists operator_read_campaign_actions on public.campaign_actions;
create policy operator_read_campaign_actions on public.campaign_actions
    for select using (public.is_operator());

drop policy if exists operator_write_campaign_actions on public.campaign_actions;
create policy operator_write_campaign_actions on public.campaign_actions
    for all using (public.is_operator_writer()) with check (public.is_operator_writer());

drop policy if exists operator_read_worker_heartbeats on public.worker_heartbeats;
create policy operator_read_worker_heartbeats on public.worker_heartbeats
    for select using (public.is_operator());

drop policy if exists admin_write_worker_heartbeats on public.worker_heartbeats;
create policy admin_write_worker_heartbeats on public.worker_heartbeats
    for all using (public.is_operator_admin()) with check (public.is_operator_admin());

drop policy if exists admin_read_audit_events on public.audit_events;
create policy admin_read_audit_events on public.audit_events
    for select using (public.is_operator_admin());

drop policy if exists admin_write_audit_events on public.audit_events;
create policy admin_write_audit_events on public.audit_events
    for all using (public.is_operator_admin()) with check (public.is_operator_admin());

drop policy if exists admin_app_settings on public.app_settings;
create policy admin_app_settings on public.app_settings
    for all using (public.is_operator_admin()) with check (public.is_operator_admin());
