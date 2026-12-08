-- P1-2: anon no necesita acceso a movements y authenticated solo DML.
-- TRUNCATE no está cubierto por RLS, así que estos privilegios sobran.
revoke all on table public.movements from anon;
revoke all on table public.movements from authenticated;
grant select, insert, update, delete on table public.movements to authenticated;

-- P1-3: índice para la FK movements_user_id_fkey y las consultas por usuario.
create index if not exists movements_user_id_idx
  on public.movements (user_id);

-- P1-4: RLS con auth.uid() evaluado una sola vez por consulta.
drop policy if exists "Los usuarios pueden ver sus propios movimientos" on public.movements;
create policy "Los usuarios pueden ver sus propios movimientos"
  on public.movements for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Los usuarios pueden insertar sus propios movimientos" on public.movements;
create policy "Los usuarios pueden insertar sus propios movimientos"
  on public.movements for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Los usuarios pueden actualizar sus propios movimientos" on public.movements;
create policy "Los usuarios pueden actualizar sus propios movimientos"
  on public.movements for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Los usuarios pueden eliminar sus propios movimientos" on public.movements;
create policy "Los usuarios pueden eliminar sus propios movimientos"
  on public.movements for delete
  using ((select auth.uid()) = user_id);
