-- P2-24: defensa en profundidad en DB para borrado de cuenta y privilegios.
-- 1. Al borrar auth.users, sus movimientos se eliminan en cascada.
alter table public.movements
  drop constraint if exists movements_user_id_fkey;

alter table public.movements
  add constraint movements_user_id_fkey
  foreign key (user_id) references auth.users (id) on delete cascade;

-- 2. TRUNCATE no esta cubierto por RLS: authenticated solo conserva DML.
revoke all on table public.movements from authenticated;
grant select, insert, update, delete on table public.movements to authenticated;

revoke all on table public.user_categories from authenticated;
grant select, insert, update, delete on table public.user_categories to authenticated;

-- 3. La Edge Function delete-account usa service_role; los grants son explicitos.
grant select, delete on table public.movements to service_role;
grant select, delete on table public.user_categories to service_role;
