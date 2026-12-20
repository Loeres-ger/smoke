-- Hardening before the code goes public. Everything a user may do beyond
-- these rules runs through Edge Functions (service role), which check it.

-- Profiles: users edit only city, region, bio and visibility themselves.
-- Username (blocked words, uniqueness), points, coins, rank and title change
-- only through Edge Functions.
drop policy if exists "create" on public.user_profile;
create policy "create" on public.user_profile for insert with check (public.is_admin());

create function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' and not public.is_admin() then
    new.username := old.username;
    new.points := old.points;
    new.coins := old.coins;
    new.rank_id := old.rank_id;
    new.selected_item_id := old.selected_item_id;
  end if;
  return new;
end $$;
create trigger guard_update before update on public.user_profile
  for each row execute function public.guard_profile_update();

-- Vending machines: reported and updated only through the report functions.
drop policy if exists "create" on public.vending_machine;
drop policy if exists "update" on public.vending_machine;
create policy "create" on public.vending_machine for insert with check (public.is_admin());
create policy "update" on public.vending_machine for update using (public.is_admin()) with check (public.is_admin());

-- Friendships: only created by accepting a request, so nobody can add
-- themselves to someone's friends (and read their private feed).
drop policy if exists "create" on public.friendship;
drop policy if exists "update" on public.friendship;
create policy "create" on public.friendship for insert with check (public.is_admin());
create policy "update" on public.friendship for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "create" on public.friendship_request;
drop policy if exists "update" on public.friendship_request;
create policy "create" on public.friendship_request for insert with check (public.is_admin());
create policy "update" on public.friendship_request for update using (public.is_admin()) with check (public.is_admin());

-- Trade offers change status only through the trade function.
drop policy if exists "update" on public.trade_offer;
create policy "update" on public.trade_offer for update using (public.is_admin()) with check (public.is_admin());

-- Uploads: images only for machine photos, images and videos for feed posts.
update storage.buckets
  set file_size_limit = 10 * 1024 * 1024,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/gif']
  where id = 'public-files';
update storage.buckets
  set file_size_limit = 50 * 1024 * 1024,
      allowed_mime_types = array['image/*', 'video/*']
  where id = 'private-files';
