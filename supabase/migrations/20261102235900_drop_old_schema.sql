-- Removes the empty tables and helpers from an earlier attempt (September 2026)
-- that lived in this Supabase project, so the init migration starts clean.
-- Everything uses IF EXISTS, so this is a no-op on a fresh project.
drop trigger if exists on_auth_user_created on auth.users;

drop table if exists
  public.users,
  public.app_settings,
  public.ranks,
  public.shop_items,
  public.vending_machines,
  public.shop_reports,
  public.user_profiles,
  public.user_items,
  public.points_transactions,
  public.currency_transactions,
  public.friendships,
  public.friendship_requests
  cascade;

drop function if exists public.handle_new_auth_user() cascade;
drop function if exists public.set_updated_at() cascade;
drop function if exists public.is_admin() cascade;
