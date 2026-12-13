-- Archivado lógico y emoji único para categorías personalizadas.

alter table public.user_categories
  add column if not exists archived_at timestamptz;

-- Las categorías activas de un usuario/tipo son las que se ofrecen en selects.
create index if not exists user_categories_active_user_kind_idx
  on public.user_categories (user_id, kind)
  where archived_at is null;

-- Un emoji de gasto solo puede estar una vez por usuario, incluidas las archivadas.
create unique index if not exists user_categories_user_kind_emoji_key
  on public.user_categories (user_id, kind, emoji)
  where kind = 'expense' and emoji is not null;

alter table public.user_categories
  drop constraint if exists user_categories_expense_emoji_required,
  drop constraint if exists user_categories_emoji_format;

-- Los gastos nuevos o editados deben tener emoji. `not valid` deja pasar la
-- fila existente sin emoji para que el usuario pueda asignarlo desde Settings.
alter table public.user_categories
  add constraint user_categories_expense_emoji_required
  check (kind <> 'expense' or emoji is not null or archived_at is not null)
  not valid;

-- Evita emojis vacíos, con espacios en los extremos o cadenas arbitrariamente largas.
alter table public.user_categories
  add constraint user_categories_emoji_format
  check (emoji is null or (emoji = btrim(emoji) and char_length(emoji) between 1 and 16))
  not valid;
