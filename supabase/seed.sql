-- Datos de demostración solo para desarrollo local.
-- No ejecutar en el proyecto remoto.
--
-- Usuario demo: demo@monos-track.dev / MonosDemo123!
-- Se carga tras las migraciones al ejecutar `pnpm db:local --reset`
-- o `pnpm exec supabase db reset`.
-- Los ids son fijos y los inserts idempotentes para poder reejecutar el seed.

-- Usuario de Auth con email confirmado y contraseña válida para el login local.
insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change
)
values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-4111-8111-111111111111',
  'authenticated',
  'authenticated',
  'demo@monos-track.dev',
  extensions.crypt('MonosDemo123!', extensions.gen_salt('bf')),
  now(),
  '{"provider": "email", "providers": ["email"]}'::jsonb,
  '{"first_name": "Demo", "last_name": "Monos", "preferences": {"auto_balance_carry_over": false}}'::jsonb,
  now(),
  now(),
  '',
  '',
  '',
  ''
)
on conflict (id) do nothing;

insert into auth.identities (
  provider_id,
  user_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
values (
  '11111111-1111-4111-8111-111111111111',
  '11111111-1111-4111-8111-111111111111',
  jsonb_build_object(
    'sub', '11111111-1111-4111-8111-111111111111',
    'email', 'demo@monos-track.dev',
    'email_verified', true,
    'phone_verified', false
  ),
  'email',
  now(),
  now(),
  now()
)
on conflict (provider_id, provider) do nothing;

-- Categorías personalizadas: una de gasto activa, una de ingreso activa y
-- una de gasto archivada para conservar el histórico.
insert into public.user_categories (
  id,
  user_id,
  kind,
  value,
  label,
  color,
  border,
  emoji,
  created_at,
  archived_at
)
values
  (
    '22222222-2222-4222-8222-222222222221',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    'gym',
    'Gimnasio',
    '#8B5CF6',
    '#6D28D9',
    '🏋️',
    now(),
    null
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    '11111111-1111-4111-8111-111111111111',
    'income',
    'consultoria',
    'Consultoría',
    '#06B6D4',
    '#0E7490',
    null,
    now(),
    null
  ),
  (
    '22222222-2222-4222-8222-222222222223',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    'viajes',
    'Viajes',
    '#F43F5E',
    '#BE123C',
    '✈️',
    now(),
    now()
  )
on conflict do nothing;

-- 12 movimientos: 6 del mes actual y 6 del mes anterior. Con 10 por página,
-- la lista muestra la segunda página ("Cargar más") desde el primer arranque.
insert into public.movements (
  id,
  user_id,
  movement_type,
  amount,
  category,
  movement_date,
  payment_method,
  description
)
values
  (
    '33333333-3333-4333-8333-333333333331',
    '11111111-1111-4111-8111-111111111111',
    'income',
    2500,
    'salary',
    current_date,
    'deposit',
    'Salario mensual'
  ),
  (
    '33333333-3333-4333-8333-333333333332',
    '11111111-1111-4111-8111-111111111111',
    'income',
    450,
    'consultoria',
    current_date,
    'transfer',
    'Informe para cliente'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    850,
    'housing',
    current_date,
    'transfer',
    'Alquiler'
  ),
  (
    '33333333-3333-4333-8333-333333333334',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    54.3,
    'food',
    current_date,
    'credit_card',
    'Supermercado'
  ),
  (
    '33333333-3333-4333-8333-333333333335',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    35.9,
    'gym',
    current_date,
    'cash',
    'Mensualidad gimnasio'
  ),
  (
    '33333333-3333-4333-8333-333333333336',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    12.99,
    'entertainment',
    current_date,
    'credit_card',
    'Suscripción streaming'
  ),
  (
    '33333333-3333-4333-8333-333333333341',
    '11111111-1111-4111-8111-111111111111',
    'income',
    2500,
    'salary',
    (date_trunc('month', current_date) - interval '1 month')::date + 14,
    'deposit',
    'Salario mes anterior'
  ),
  (
    '33333333-3333-4333-8333-333333333342',
    '11111111-1111-4111-8111-111111111111',
    'income',
    300,
    'freelance',
    (date_trunc('month', current_date) - interval '1 month')::date + 15,
    'transfer',
    'Trabajo freelance'
  ),
  (
    '33333333-3333-4333-8333-333333333343',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    850,
    'housing',
    (date_trunc('month', current_date) - interval '1 month')::date + 16,
    'transfer',
    'Alquiler mes anterior'
  ),
  (
    '33333333-3333-4333-8333-333333333344',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    210.75,
    'food',
    (date_trunc('month', current_date) - interval '1 month')::date + 17,
    'cash',
    'Compras del mes'
  ),
  (
    '33333333-3333-4333-8333-333333333345',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    60,
    'transport',
    (date_trunc('month', current_date) - interval '1 month')::date + 18,
    'credit_card',
    'Transporte'
  ),
  (
    '33333333-3333-4333-8333-333333333346',
    '11111111-1111-4111-8111-111111111111',
    'expense',
    420,
    'viajes',
    (date_trunc('month', current_date) - interval '1 month')::date + 19,
    'credit_card',
    'Vuelos'
  )
on conflict (id) do nothing;
