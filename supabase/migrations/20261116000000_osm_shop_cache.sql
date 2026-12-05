-- Cache for tobacco shops found in OpenStreetMap, per map cell. Overpass is slow
-- and often overloaded, so each cell is fetched at most once a day. Only Edge
-- Functions (service role) read or write it.
create table public.osm_shop_cache (
  cell text primary key,
  shops jsonb not null,
  fetched_at timestamptz not null default now()
);
alter table public.osm_shop_cache enable row level security;
grant all on public.osm_shop_cache to service_role;
