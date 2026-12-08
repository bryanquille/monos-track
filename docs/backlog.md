# Backlog

Última actualización: 2026-12-08
Origen: [Auditoría 2026-11-29](audits/2026-11-29-app-review.md)

Estados: `Pendiente` | `En curso` | `Hecho` | `Descartado`

Este archivo es la fuente de verdad del trabajo pendiente mientras no se use GitHub Issues.

## P0 — Bloqueantes

| ID | Área | Hallazgo | Evidencia | Estado | Notas |
|---|---|---|---|---|---|
| P0-1 | movements | Editar un movimiento sin recibo no persiste y muestra éxito | `src/features/movements/hooks/useUpdateMovement.ts:14` | Hecho | La mutación llama a la API siempre que exista `id`; `oldReceiptPath` nullable |
| P0-2 | settings | Guardar perfil no hace nada y hace un GET nativo con datos en la URL | `src/features/settings/components/ProfileSection.tsx` | Hecho | RHF + Zod, email de solo lectura y sin GET nativo |
| P0-3 | cache | Caché compartida entre usuarios y entre vistas con shapes distintos | `src/features/dashboard/pages/DashboardPage.tsx:26`, `src/features/movements/pages/MovementsRegisterPage.tsx:36`, `src/shared/lib/queryClient.ts` | Hecho | `financialDataKeys` por usuario y vista; invalidaciones por prefijo y `queryClient.clear()` al logout |
| P0-4 | dashboard | El gráfico mensual de gastos por categoría mezcla años | `src/features/dashboard/hooks/useExpensesByCategory.ts:60` | Hecho | Filtra por `selectedYear` y mes antes de agrupar |
| P0-5 | dashboard | El gráfico de últimos 6 meses pierde datos del año anterior | `src/features/dashboard/utils/fiterDataForChartBars.ts:11` | Hecho | Busca cada mes requerido sobre el dataset completo |
| P0-6 | movements | La fecha del modal de eliminación se muestra desplazada | `src/features/movements/components/MovementDeleteModal.tsx:47` | Hecho | Nuevo helper `formatDateOnly` sin ajuste de zona horaria |

## P1 — Robustez

| ID | Área | Hallazgo | Evidencia | Estado | Notas |
|---|---|---|---|---|---|
| P1-1 | deps | Dependencias vulnerables | `pnpm audit --prod` | Hecho | `pnpm audit --prod` y `pnpm audit` sin vulnerabilidades (2026-12-07) |
| P1-2 | db | `truncate` concedido a `anon` y `authenticated` | `supabase/migrations/20261206234727_db_hardening.sql` | Hecho | Grants mínimos aplicados; `anon` sin acceso y `authenticated` solo DML (2026-12-06) |
| P1-3 | db | FK `movements_user_id_fkey` sin índice | Advisor de performance de Supabase | Hecho | Índice `movements_user_id_idx` aplicado; el advisor solo reporta `unused_index` informativo |
| P1-4 | db | Políticas RLS reevalúan `auth.uid()` por fila | Advisor de performance de Supabase | Hecho | Políticas actualizadas a `(select auth.uid())`; advisor sin `auth_rls_initplan` |
| P1-5 | auth | Leaked Password Protection deshabilitado | Advisor de seguridad de Supabase | Pendiente | Requiere plan Pro; confirmar disponibilidad antes de activarlo |
| P1-6 | auth | La app puede quedarse cargando si falla `getSession` | `src/app/RootComponent.tsx` | Hecho | Recuperación con `catch/finally`; ya no bloquea la carga |
| P1-7 | testing | Sin tests ni CI | repo | Pendiente | Vitest + React Testing Library y pipeline |
| P1-8 | dashboard | `HigherExpenses` puede romper con una categoría desconocida | `src/features/dashboard/components/HigherExpenses.tsx:40` | Hecho | `find` + fallback `📦`/valor original; ya no lanza con categorías desconocidas (2026-12-06) |
| P1-9 | movements | Consistencia Storage/DB en update y delete | `src/features/movements/api/movements.api.ts:96`, `:135` | Hecho | Update: DB primero y limpieza después; delete: fila primero y Storage después. Verificado en local con 18 comprobaciones, incluidos fallos de DB forzados (2026-12-06). Se corrigió `uploadedReceiptPath` no declarado en update (2026-12-07) |
| P1-10 | settings | El email de `updateUserProfile` se guarda en metadata, no en Auth | `src/features/settings/api/settings.api.ts` | Hecho | `updateProfile` ya no envía email |

## P2 — Calidad / UX

| ID | Área | Hallazgo | Evidencia | Estado | Notas |
|---|---|---|---|---|---|
| P2-1 | forms | Los formularios se resetean antes de que termine la mutación | `src/features/auth/components/LoginForm.tsx`, `RegisterForm.tsx` | Hecho | `reset()` movido a `onSuccess` en ambos formularios (2026-12-07) |
| P2-2 | auth | El login exige 8 caracteres, pero Supabase permite 6 | `src/features/auth/schemas/loginSchema.ts:10`, `supabase/config.jsonc:213` | Hecho | Política local y remota alineadas a 8; verificado en el dashboard de Supabase (2026-12-08) |
| P2-3 | supabase | `site_url` local apunta al puerto 3000 | `supabase/config.jsonc:190` | Hecho | `site_url` y redirects locales actualizados a 5173 |
| P2-4 | supabase | `seed.sql` referenciado pero inexistente | `supabase/config.jsonc` | Hecho | Seed desactivado hasta definir `seed.sql`; `db:local` tolera el seed ya desactivado |
| P2-5 | docs | README promete realtime y devtools que no están implementados | `README.md` | Hecho | Verificado: el README actual no menciona realtime ni devtools |
| P2-6 | a11y | Modales sin rol, focus trap ni cierre con Escape | componentes de movimientos | Pendiente | Mejorar accesibilidad |
| P2-7 | a11y | `index.html` está en `lang="en"` con UI en español | `index.html:2` | Hecho | `index.html` usa `lang="es"` |
| P2-8 | perf | Fuentes de Google externas | `src/index.css:1` | Pendiente | Avatar ya es estático (P2-15); queda self-host de fuentes |
| P2-9 | perf | Los movimientos se paginan solo en cliente | `MovementsList.tsx:20` | Pendiente | Paginación server-side si crece |
| P2-10 | maintainability | Guards de auth duplicados en 5 rutas | `src/routes/**` | Pendiente | Extraer helper `requireAuth` |
| P2-11 | tooling | Prettier y `@tanstack/eslint-plugin-query` instalados sin config efectiva | `package.json`, `eslint.config.js` | Pendiente | Añadir script/config |
| P2-12 | db | Faltan constraints de amount, categoría y método de pago | `supabase/migrations/20261128033744_remote_schema.sql` | Pendiente | `movement_type` ya tiene CHECK; faltan `amount`, `category` y `payment_method` |
| P2-13 | auth | El parámetro `redirect` de las rutas protegidas se ignora | `src/routes/_app/dashboard/*.tsx`, `useLoginForm.ts` | Hecho | Login valida/sanea `redirect` y vuelve a la ruta original; guard de Settings corregido a `/dashboard/settings` (2026-12-07) |
| P2-14 | deps | Devtools de TanStack en `dependencies` pero sin montar | `package.json:24`, `package.json:26` | Pendiente | Quitar si no se usan |
| P2-15 | settings | El botón de editar avatar no hace nada | `src/features/settings/components/ProfileSection.tsx` | Hecho | Se reemplazó por un avatar estático con `UserCircle` |
| P2-16 | ux | Sin error boundary ni estados de error/carga en queries | `src/app/App.tsx`, `DashboardPage.tsx`, `MovementsRegisterPage.tsx` | Pendiente | Añadir estados y boundary |
| P2-17 | security | No hay configuración de cabeceras de seguridad en el repo | deployment | Pendiente | CSP/HSTS/X-Frame-Options si el hosting no las añade |
| P2-18 | tooling | ESLint 9 deprecado | `package.json` | Hecho | ESLint 10.16.0 + `@eslint/js` 10.0.1; `pnpm audit deprecations` = 0 |

## Feature Settings

| ID | Tarea | Depende de | Estado |
|---|---|---|---|
| S-1 | Perfil: nombre, apellido y email de solo lectura | P0-2 | Hecho |
| S-2 | Preferencias: tema claro/oscuro | — | Hecho |
| S-3 | Preferencias: switch de auto-balance (solo persistencia) | — | Hecho |
| S-4 | Preferencias: categorías personalizadas de gastos e ingresos | S-7 | Hecho |
| S-5 | Seguridad: cambio de contraseña con reautenticación | — | Hecho |
| S-6 | Peligro: eliminación de cuenta con frase de confirmación | S-8 | En curso |
| S-7 | Migración `user_categories` + RLS + grants | — | Hecho |
| S-8 | Edge Function `delete-account` | — | En curso |
| S-9 | Tests y checklist manual de Settings | S-1..S-8 | Pendiente |

> Implementación de código completada. Las migraciones `user_categories` y `db_hardening` están aplicadas en remoto; la Edge Function está creada pero no desplegada. El auto-balance solo persiste la preferencia y la UI muestra el badge “Próximamente”. El stack local se arranca con `pnpm db:local` (Windows/WSL usa storage v1.80.0 por Node 26/Alpine; Linux nativo usa la versión del repo). Vitest + RTL quedan en backlog por decisión del usuario.

Ver [spec de Settings](features/settings.md).

## Notas de Supabase

- Proyecto remoto (2026-12-07): `public.movements` (12 filas) y `public.user_categories` (0 filas); migraciones `user_categories` y `db_hardening` aplicadas.
- Advisors de seguridad: solo `Leaked Password Protection` deshabilitado.
- Advisors de performance: solo `unused_index_public_movements_movements_user_id_idx` informativo; sin FK sin índice ni RLS initplan.
- La configuración local (`supabase/config.jsonc`) usa `site_url` 5173, seed desactivado y `seed.sql` inexistente; `db:local` usa un workdir temporal.
