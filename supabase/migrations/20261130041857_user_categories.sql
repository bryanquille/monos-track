-- Categorías personalizadas por usuario
-- Cada usuario solo puede ver, crear, actualizar y eliminar sus propias filas.

create table if not exists public.user_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  kind text not null check (kind in ('income', 'expense')),
  value text not null check (value ~ '^[a-z0-9_]+$'),
  label text not null check (
    char_length(label) between 2 and 40
    and label = btrim(label)
  ),
  color text,
  border text,
  emoji text,
  created_at timestamptz not null default now(),
  unique (user_id, kind, value)
);

create index if not exists user_categories_user_kind_idx
  on public.user_categories (user_id, kind);

alter table public.user_categories enable row level security;

create policy "Ver categorías propias"
  on public.user_categories for select
  using ((select auth.uid()) = user_id);

create policy "Crear categorías propias"
  on public.user_categories for insert
  with check ((select auth.uid()) = user_id);

create policy "Actualizar categorías propias"
  on public.user_categories for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Eliminar categorías propias"
  on public.user_categories for delete
  using ((select auth.uid()) = user_id);

revoke all on table public.user_categories from anon;
grant select, insert, update, delete
  on table public.user_categories to authenticated;
