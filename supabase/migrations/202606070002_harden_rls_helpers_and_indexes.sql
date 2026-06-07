create schema if not exists private;

grant usage on schema private to anon, authenticated, service_role;

create or replace function private.current_operator_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
    select role from public.operator_profiles where user_id = auth.uid()
$$;

create or replace function private.is_operator()
returns boolean
language sql
stable
security definer
set search_path = public, private
as $$
    select private.current_operator_role() in ('admin', 'operator', 'viewer')
$$;

create or replace function private.is_operator_writer()
returns boolean
language sql
stable
security definer
set search_path = public, private
as $$
    select private.current_operator_role() in ('admin', 'operator')
$$;

create or replace function private.is_operator_admin()
returns boolean
language sql
stable
security definer
set search_path = public, private
as $$
    select private.current_operator_role() = 'admin'
$$;

grant execute on function private.current_operator_role() to anon, authenticated, service_role;
grant execute on function private.is_operator() to anon, authenticated, service_role;
grant execute on function private.is_operator_writer() to anon, authenticated, service_role;
grant execute on function private.is_operator_admin() to anon, authenticated, service_role;

drop policy if exists operator_profiles_select on public.operator_profiles;
drop policy if exists operator_profiles_admin_write on public.operator_profiles;
create policy operator_profiles_select on public.operator_profiles
    for select using (user_id = (select auth.uid()) or private.is_operator_admin());
create policy operator_profiles_admin_insert on public.operator_profiles
    for insert with check (private.is_operator_admin());
create policy operator_profiles_admin_update on public.operator_profiles
    for update using (private.is_operator_admin()) with check (private.is_operator_admin());
create policy operator_profiles_admin_delete on public.operator_profiles
    for delete using (private.is_operator_admin());

drop policy if exists operator_read_zalo_accounts on public.zalo_accounts;
drop policy if exists operator_write_zalo_accounts on public.zalo_accounts;
create policy operator_read_zalo_accounts on public.zalo_accounts
    for select using (private.is_operator());
create policy operator_insert_zalo_accounts on public.zalo_accounts
    for insert with check (private.is_operator_writer());
create policy operator_update_zalo_accounts on public.zalo_accounts
    for update using (private.is_operator_writer()) with check (private.is_operator_writer());
create policy operator_delete_zalo_accounts on public.zalo_accounts
    for delete using (private.is_operator_writer());

drop policy if exists admin_only_credentials on public.zalo_credentials;
create policy admin_select_credentials on public.zalo_credentials
    for select using (private.is_operator_admin());
create policy admin_insert_credentials on public.zalo_credentials
    for insert with check (private.is_operator_admin());
create policy admin_update_credentials on public.zalo_credentials
    for update using (private.is_operator_admin()) with check (private.is_operator_admin());
create policy admin_delete_credentials on public.zalo_credentials
    for delete using (private.is_operator_admin());

drop policy if exists admin_only_proxies on public.zalo_proxies;
create policy admin_select_proxies on public.zalo_proxies
    for select using (private.is_operator_admin());
create policy admin_insert_proxies on public.zalo_proxies
    for insert with check (private.is_operator_admin());
create policy admin_update_proxies on public.zalo_proxies
    for update using (private.is_operator_admin()) with check (private.is_operator_admin());
create policy admin_delete_proxies on public.zalo_proxies
    for delete using (private.is_operator_admin());

drop policy if exists operator_read_threads on public.message_threads;
drop policy if exists operator_write_threads on public.message_threads;
create policy operator_read_threads on public.message_threads
    for select using (private.is_operator());
create policy operator_insert_threads on public.message_threads
    for insert with check (private.is_operator_writer());
create policy operator_update_threads on public.message_threads
    for update using (private.is_operator_writer()) with check (private.is_operator_writer());
create policy operator_delete_threads on public.message_threads
    for delete using (private.is_operator_writer());

drop policy if exists operator_read_messages on public.zalo_messages;
drop policy if exists operator_write_messages on public.zalo_messages;
create policy operator_read_messages on public.zalo_messages
    for select using (private.is_operator());
create policy operator_insert_messages on public.zalo_messages
    for insert with check (private.is_operator_writer());
create policy operator_update_messages on public.zalo_messages
    for update using (private.is_operator_writer()) with check (private.is_operator_writer());
create policy operator_delete_messages on public.zalo_messages
    for delete using (private.is_operator_writer());

drop policy if exists operator_read_events on public.conversation_events;
drop policy if exists operator_write_events on public.conversation_events;
create policy operator_read_events on public.conversation_events
    for select using (private.is_operator());
create policy operator_insert_events on public.conversation_events
    for insert with check (private.is_operator_writer());
create policy operator_update_events on public.conversation_events
    for update using (private.is_operator_writer()) with check (private.is_operator_writer());
create policy operator_delete_events on public.conversation_events
    for delete using (private.is_operator_writer());

drop policy if exists operator_read_campaigns on public.campaigns;
drop policy if exists operator_write_campaigns on public.campaigns;
create policy operator_read_campaigns on public.campaigns
    for select using (private.is_operator());
create policy operator_insert_campaigns on public.campaigns
    for insert with check (private.is_operator_writer());
create policy operator_update_campaigns on public.campaigns
    for update using (private.is_operator_writer()) with check (private.is_operator_writer());
create policy operator_delete_campaigns on public.campaigns
    for delete using (private.is_operator_writer());

drop policy if exists operator_read_campaign_actions on public.campaign_actions;
drop policy if exists operator_write_campaign_actions on public.campaign_actions;
create policy operator_read_campaign_actions on public.campaign_actions
    for select using (private.is_operator());
create policy operator_insert_campaign_actions on public.campaign_actions
    for insert with check (private.is_operator_writer());
create policy operator_update_campaign_actions on public.campaign_actions
    for update using (private.is_operator_writer()) with check (private.is_operator_writer());
create policy operator_delete_campaign_actions on public.campaign_actions
    for delete using (private.is_operator_writer());

drop policy if exists operator_read_worker_heartbeats on public.worker_heartbeats;
drop policy if exists admin_write_worker_heartbeats on public.worker_heartbeats;
create policy operator_read_worker_heartbeats on public.worker_heartbeats
    for select using (private.is_operator());
create policy admin_insert_worker_heartbeats on public.worker_heartbeats
    for insert with check (private.is_operator_admin());
create policy admin_update_worker_heartbeats on public.worker_heartbeats
    for update using (private.is_operator_admin()) with check (private.is_operator_admin());
create policy admin_delete_worker_heartbeats on public.worker_heartbeats
    for delete using (private.is_operator_admin());

drop policy if exists admin_read_audit_events on public.audit_events;
drop policy if exists admin_write_audit_events on public.audit_events;
create policy admin_read_audit_events on public.audit_events
    for select using (private.is_operator_admin());
create policy admin_insert_audit_events on public.audit_events
    for insert with check (private.is_operator_admin());
create policy admin_update_audit_events on public.audit_events
    for update using (private.is_operator_admin()) with check (private.is_operator_admin());
create policy admin_delete_audit_events on public.audit_events
    for delete using (private.is_operator_admin());

drop policy if exists admin_app_settings on public.app_settings;
create policy admin_select_app_settings on public.app_settings
    for select using (private.is_operator_admin());
create policy admin_insert_app_settings on public.app_settings
    for insert with check (private.is_operator_admin());
create policy admin_update_app_settings on public.app_settings
    for update using (private.is_operator_admin()) with check (private.is_operator_admin());
create policy admin_delete_app_settings on public.app_settings
    for delete using (private.is_operator_admin());

create index if not exists audit_events_actor_user_id_idx on public.audit_events (actor_user_id);
create index if not exists campaign_actions_account_id_idx on public.campaign_actions (account_id);
create index if not exists campaign_actions_campaign_id_idx on public.campaign_actions (campaign_id);
create index if not exists campaigns_owner_user_id_idx on public.campaigns (owner_user_id);
create index if not exists zalo_accounts_owner_user_id_idx on public.zalo_accounts (owner_user_id);

drop function if exists public.is_operator_admin();
drop function if exists public.is_operator_writer();
drop function if exists public.is_operator();
drop function if exists public.current_operator_role();
