-- Datos mínimos para E2E local/CI. No ejecutar en el proyecto remoto.
--
-- Usuario E2E: e2e@monos-track.test / E2ePassword123!
-- Se carga al arrancar el stack E2E (`pnpm e2e:stack:start`) mediante
-- `supabase db reset` con este seed. No hay movimientos ni categorías para
-- poder probar estados vacíos; cada test crea y limpia sus propios datos.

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
  'e2e00000-0000-4000-8000-000000000001',
  'authenticated',
  'authenticated',
  'e2e@monos-track.test',
  extensions.crypt('E2ePassword123!', extensions.gen_salt('bf')),
  now(),
  '{"provider": "email", "providers": ["email"]}'::jsonb,
  '{"first_name": "E2E", "last_name": "Test", "preferences": {"auto_balance_carry_over": false}}'::jsonb,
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
  'e2e00000-0000-4000-8000-000000000001',
  'e2e00000-0000-4000-8000-000000000001',
  jsonb_build_object(
    'sub', 'e2e00000-0000-4000-8000-000000000001',
    'email', 'e2e@monos-track.test',
    'email_verified', true,
    'phone_verified', false
  ),
  'email',
  now(),
  now(),
  now()
)
on conflict (provider_id, provider) do nothing;
