-- Initial schema for Smoke (migrated from Base44).
-- Every table carries the record metadata the app expects: id, created_date,
-- updated_date, created_by_id and created_by.

-- ---------------------------------------------------------------------------
-- Users: app-side data for each Supabase Auth account.
-- ---------------------------------------------------------------------------
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  email text,
  full_name text,
  role text not null default 'user' check (role in ('admin', 'user')),
  theme_preference text default 'system',
  show_machines boolean default true,
  show_tobacco_shops boolean default true,
  show_other_shops boolean default true
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.users where id = auth.uid() and role = 'admin');
$$;

-- The first account ever created becomes admin, every later one a normal user.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.users (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    case when exists (select 1 from public.users) then 'user' else 'admin' end
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts that existed before this migration; the oldest one becomes admin.
insert into public.users (id, email, full_name, role, created_date)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
  case when row_number() over (order by u.created_at) = 1 then 'admin' else 'user' end,
  u.created_at
from auth.users u
on conflict (id) do nothing;

create function public.handle_user_email_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.users set email = new.email where id = new.id;
  return new;
end $$;
create trigger on_auth_user_email_changed after update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- Only admins and Edge Functions may change role or email.
create function public.guard_user_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.id := old.id;
  new.created_date := old.created_date;
  new.updated_date := now();
  if coalesce(auth.role(), '') <> 'service_role' and not public.is_admin() then
    new.role := old.role;
    new.email := old.email;
  end if;
  return new;
end $$;
create trigger guard_update before update on public.users
  for each row execute function public.guard_user_update();

alter table public.users enable row level security;
create policy "read" on public.users for select using (id = auth.uid() or public.is_admin());
create policy "update" on public.users for update
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
grant select, update on public.users to authenticated;
grant all on public.users to service_role;

-- ---------------------------------------------------------------------------
-- Record metadata for all entity tables. Clients can never claim a record for
-- someone else; only Edge Functions (service role) may set the owner.
-- ---------------------------------------------------------------------------
create function public.set_record_meta() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    if coalesce(auth.role(), '') <> 'service_role' then
      new.created_by_id := auth.uid()::text;
      new.created_by := auth.jwt() ->> 'email';
    end if;
    new.created_date := now();
  else
    new.id := old.id;
    new.created_date := old.created_date;
    new.created_by_id := old.created_by_id;
    new.created_by := old.created_by;
  end if;
  new.updated_date := now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- File storage: public files (machine photos) and private files (feed media,
-- only reachable through signed URLs created by Edge Functions).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('public-files', 'public-files', true), ('private-files', 'private-files', false)
on conflict (id) do nothing;

create policy "upload public files" on storage.objects for insert to authenticated
  with check (bucket_id = 'public-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "upload private files" on storage.objects for insert to authenticated
  with check (bucket_id = 'private-files' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- Entity tables (from the former Base44 entity schemas).
-- ---------------------------------------------------------------------------

-- AppSettings
create table public.app_settings (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  maintenance_mode boolean default false,
  maintenance_message text default '',
  registration_enabled boolean default true
);
create trigger set_meta before insert or update on public.app_settings for each row execute function public.set_record_meta();
alter table public.app_settings enable row level security;
create policy "read" on public.app_settings for select using (true);
create policy "create" on public.app_settings for insert with check (public.is_admin());
create policy "update" on public.app_settings for update using (public.is_admin()) with check (public.is_admin());
create policy "delete" on public.app_settings for delete using (public.is_admin());
grant select, insert, update, delete on public.app_settings to anon, authenticated;
grant all on public.app_settings to service_role;

-- CurrencyTransaction
create table public.currency_transaction (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  action text not null,
  amount double precision not null,
  reason text,
  related_item_id text
);
create trigger set_meta before insert or update on public.currency_transaction for each row execute function public.set_record_meta();
alter table public.currency_transaction enable row level security;
create policy "read" on public.currency_transaction for select using ((created_by_id = auth.uid()::text or public.is_admin()));
create policy "create" on public.currency_transaction for insert with check (public.is_admin());
create policy "update" on public.currency_transaction for update using (public.is_admin()) with check (public.is_admin());
create policy "delete" on public.currency_transaction for delete using (public.is_admin());
grant select, insert, update, delete on public.currency_transaction to anon, authenticated;
grant all on public.currency_transaction to service_role;

-- FeedComment
create table public.feed_comment (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  post_id text not null,
  post_author_id text,
  author_id text,
  text text not null,
  author_name text
);
create trigger set_meta before insert or update on public.feed_comment for each row execute function public.set_record_meta();
alter table public.feed_comment enable row level security;
create policy "read" on public.feed_comment for select using (public.is_admin());
create policy "create" on public.feed_comment for insert with check (public.is_admin());
create policy "update" on public.feed_comment for update using (public.is_admin()) with check (public.is_admin());
create policy "delete" on public.feed_comment for delete using (public.is_admin());
grant select, insert, update, delete on public.feed_comment to anon, authenticated;
grant all on public.feed_comment to service_role;

-- FeedPost
create table public.feed_post (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  text text,
  media_file_uri text,
  media_type text,
  location_label text,
  latitude double precision,
  longitude double precision
);
create trigger set_meta before insert or update on public.feed_post for each row execute function public.set_record_meta();
alter table public.feed_post enable row level security;
create policy "read" on public.feed_post for select using ((created_by_id = auth.uid()::text or public.is_admin()));
create policy "create" on public.feed_post for insert with check (created_by_id = auth.uid()::text);
create policy "update" on public.feed_post for update using ((created_by_id = auth.uid()::text or public.is_admin())) with check ((created_by_id = auth.uid()::text or public.is_admin()));
create policy "delete" on public.feed_post for delete using ((created_by_id = auth.uid()::text or public.is_admin()));
grant select, insert, update, delete on public.feed_post to anon, authenticated;
grant all on public.feed_post to service_role;

-- FeedReaction
create table public.feed_reaction (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  post_id text not null,
  user_id text,
  reaction text not null
);
create trigger set_meta before insert or update on public.feed_reaction for each row execute function public.set_record_meta();
alter table public.feed_reaction enable row level security;
create policy "read" on public.feed_reaction for select using (public.is_admin());
create policy "create" on public.feed_reaction for insert with check (public.is_admin());
create policy "update" on public.feed_reaction for update using (public.is_admin()) with check (public.is_admin());
create policy "delete" on public.feed_reaction for delete using (public.is_admin());
grant select, insert, update, delete on public.feed_reaction to anon, authenticated;
grant all on public.feed_reaction to service_role;

-- Friendship
create table public.friendship (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  friend_id text not null,
  friend_username text
);
create trigger set_meta before insert or update on public.friendship for each row execute function public.set_record_meta();
alter table public.friendship enable row level security;
create policy "read" on public.friendship for select using ((created_by_id = auth.uid()::text or friend_id = auth.uid()::text or public.is_admin()));
create policy "create" on public.friendship for insert with check (created_by_id = auth.uid()::text);
create policy "update" on public.friendship for update using ((created_by_id = auth.uid()::text or friend_id = auth.uid()::text or public.is_admin())) with check ((created_by_id = auth.uid()::text or friend_id = auth.uid()::text or public.is_admin()));
create policy "delete" on public.friendship for delete using ((created_by_id = auth.uid()::text or friend_id = auth.uid()::text or public.is_admin()));
grant select, insert, update, delete on public.friendship to anon, authenticated;
grant all on public.friendship to service_role;

-- FriendshipRequest
create table public.friendship_request (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  to_id text not null,
  to_username text,
  status text default 'pending'
);
create trigger set_meta before insert or update on public.friendship_request for each row execute function public.set_record_meta();
alter table public.friendship_request enable row level security;
create policy "read" on public.friendship_request for select using ((created_by_id = auth.uid()::text or to_id = auth.uid()::text or public.is_admin()));
create policy "create" on public.friendship_request for insert with check (created_by_id = auth.uid()::text);
create policy "update" on public.friendship_request for update using ((to_id = auth.uid()::text or public.is_admin())) with check ((to_id = auth.uid()::text or public.is_admin()));
create policy "delete" on public.friendship_request for delete using ((created_by_id = auth.uid()::text or to_id = auth.uid()::text or public.is_admin()));
grant select, insert, update, delete on public.friendship_request to anon, authenticated;
grant all on public.friendship_request to service_role;

-- PointsTransaction
create table public.points_transaction (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  action text not null,
  points double precision not null,
  related_machine_id text,
  reason text
);
create trigger set_meta before insert or update on public.points_transaction for each row execute function public.set_record_meta();
alter table public.points_transaction enable row level security;
create policy "read" on public.points_transaction for select using ((created_by_id = auth.uid()::text or public.is_admin()));
create policy "create" on public.points_transaction for insert with check (public.is_admin());
create policy "update" on public.points_transaction for update using (public.is_admin()) with check (public.is_admin());
create policy "delete" on public.points_transaction for delete using (public.is_admin());
grant select, insert, update, delete on public.points_transaction to anon, authenticated;
grant all on public.points_transaction to service_role;

-- Rank
create table public.rank (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  name text not null,
  min_points double precision default 0 not null,
  icon text,
  sort_order double precision default 0,
  active boolean default true
);
create trigger set_meta before insert or update on public.rank for each row execute function public.set_record_meta();
alter table public.rank enable row level security;
create policy "read" on public.rank for select using (true);
create policy "create" on public.rank for insert with check (public.is_admin());
create policy "update" on public.rank for update using (public.is_admin()) with check (public.is_admin());
create policy "delete" on public.rank for delete using (public.is_admin());
grant select, insert, update, delete on public.rank to anon, authenticated;
grant all on public.rank to service_role;

-- ShopItem
create table public.shop_item (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  name text not null,
  description text,
  price double precision not null,
  type text default 'title',
  icon text,
  sort_order double precision default 0,
  active boolean default true,
  rarity double precision default 1,
  case_id text,
  case_color text
);
create trigger set_meta before insert or update on public.shop_item for each row execute function public.set_record_meta();
alter table public.shop_item enable row level security;
create policy "read" on public.shop_item for select using (true);
create policy "create" on public.shop_item for insert with check (public.is_admin());
create policy "update" on public.shop_item for update using (public.is_admin()) with check (public.is_admin());
create policy "delete" on public.shop_item for delete using (public.is_admin());
grant select, insert, update, delete on public.shop_item to anon, authenticated;
grant all on public.shop_item to service_role;

-- ShopReport
create table public.shop_report (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  osm_id text not null,
  shop_name text,
  latitude double precision,
  longitude double precision,
  report_type text not null
);
create trigger set_meta before insert or update on public.shop_report for each row execute function public.set_record_meta();
alter table public.shop_report enable row level security;
create policy "read" on public.shop_report for select using (true);
create policy "create" on public.shop_report for insert with check ((auth.uid() is not null or public.is_admin()));
create policy "update" on public.shop_report for update using (public.is_admin()) with check (public.is_admin());
create policy "delete" on public.shop_report for delete using (public.is_admin());
grant select, insert, update, delete on public.shop_report to anon, authenticated;
grant all on public.shop_report to service_role;

-- TradeOffer
create table public.trade_offer (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  from_user_id text not null,
  from_username text,
  to_user_id text not null,
  to_username text,
  offered_item_id text not null,
  offered_item_name text,
  offered_item_icon text,
  requested_item_id text not null,
  requested_item_name text,
  requested_item_icon text,
  status text default 'pending'
);
create trigger set_meta before insert or update on public.trade_offer for each row execute function public.set_record_meta();
alter table public.trade_offer enable row level security;
create policy "read" on public.trade_offer for select using ((created_by_id = auth.uid()::text or to_user_id = auth.uid()::text or public.is_admin()));
create policy "create" on public.trade_offer for insert with check (public.is_admin());
create policy "update" on public.trade_offer for update using ((created_by_id = auth.uid()::text or to_user_id = auth.uid()::text or public.is_admin())) with check ((created_by_id = auth.uid()::text or to_user_id = auth.uid()::text or public.is_admin()));
create policy "delete" on public.trade_offer for delete using ((created_by_id = auth.uid()::text or to_user_id = auth.uid()::text or public.is_admin()));
grant select, insert, update, delete on public.trade_offer to anon, authenticated;
grant all on public.trade_offer to service_role;

-- UserItem
create table public.user_item (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  shop_item_id text not null,
  shop_item_name text,
  shop_item_icon text,
  owner_id text
);
create trigger set_meta before insert or update on public.user_item for each row execute function public.set_record_meta();
alter table public.user_item enable row level security;
create policy "read" on public.user_item for select using ((owner_id = auth.uid()::text or created_by_id = auth.uid()::text or public.is_admin()));
create policy "create" on public.user_item for insert with check (public.is_admin());
create policy "update" on public.user_item for update using (public.is_admin()) with check (public.is_admin());
create policy "delete" on public.user_item for delete using (public.is_admin());
grant select, insert, update, delete on public.user_item to anon, authenticated;
grant all on public.user_item to service_role;

-- UserProfile
create table public.user_profile (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  username text not null,
  points double precision default 0,
  coins double precision default 0,
  rank_id text,
  selected_item_id text,
  city text,
  region text,
  profile_visible boolean default true,
  bio text
);
create trigger set_meta before insert or update on public.user_profile for each row execute function public.set_record_meta();
alter table public.user_profile enable row level security;
create policy "read" on public.user_profile for select using (true);
create policy "create" on public.user_profile for insert with check (created_by_id = auth.uid()::text);
create policy "update" on public.user_profile for update using ((created_by_id = auth.uid()::text or public.is_admin())) with check ((created_by_id = auth.uid()::text or public.is_admin()));
create policy "delete" on public.user_profile for delete using (public.is_admin());
grant select, insert, update, delete on public.user_profile to anon, authenticated;
grant all on public.user_profile to service_role;

-- VendingMachine
create table public.vending_machine (
  id text primary key default gen_random_uuid()::text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default auth.uid()::text,
  created_by text,
  name text,
  latitude double precision not null,
  longitude double precision not null,
  address text,
  operator text,
  brand text,
  payment_cash boolean default true,
  payment_card boolean default false,
  status text default 'active',
  review_status text default 'active',
  photo_url text,
  source text default 'user',
  osm_id text,
  verified boolean default false,
  last_checked text,
  confirmation_count double precision default 0,
  report_count double precision default 0,
  data_quality_score double precision default 0
);
create trigger set_meta before insert or update on public.vending_machine for each row execute function public.set_record_meta();
alter table public.vending_machine enable row level security;
create policy "read" on public.vending_machine for select using (true);
create policy "create" on public.vending_machine for insert with check ((auth.uid() is not null or public.is_admin()));
create policy "update" on public.vending_machine for update using ((auth.uid() is not null or public.is_admin())) with check ((auth.uid() is not null or public.is_admin()));
create policy "delete" on public.vending_machine for delete using (public.is_admin());
grant select, insert, update, delete on public.vending_machine to anon, authenticated;
grant all on public.vending_machine to service_role;
