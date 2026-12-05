-- 1) Privacy: records stored the creator's email in "created_by", and several
--    tables (profiles, vending machines, ...) are publicly readable, so emails
--    leaked to anyone. The column is unused; stop filling it and clear it.
create or replace function public.set_record_meta() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    if coalesce(auth.role(), '') <> 'service_role' then
      new.created_by_id := auth.uid()::text;
    end if;
    new.created_by := null;
    new.created_date := now();
  else
    new.id := old.id;
    new.created_date := old.created_date;
    new.created_by_id := old.created_by_id;
    new.created_by := null;
  end if;
  new.updated_date := now();
  return new;
end $$;

do $$
declare t record;
begin
  for t in
    select table_name from information_schema.columns
    where table_schema = 'public' and column_name = 'created_by'
  loop
    execute format('update public.%I set created_by = null where created_by is not null', t.table_name);
  end loop;
end $$;

-- 2) Default ranks (the rank table was empty, so nobody had a rank).
insert into public.rank (id, name, min_points, icon, sort_order, active) values
  ('rank-1', 'Anfänger', 0, '🚬', 0, true),
  ('rank-2', 'Kippen-Sucher', 200, '🔍', 1, true),
  ('rank-3', 'Automaten-Spürnase', 500, '👃', 2, true),
  ('rank-4', 'Rauch-Scout', 1000, '🧭', 3, true),
  ('rank-5', 'Kippen-Profi', 2000, '🎯', 4, true),
  ('rank-6', 'Automaten-Meister', 5000, '🏆', 5, true),
  ('rank-7', 'Rauch-Legende', 10000, '👑', 6, true)
on conflict (id) do nothing;
