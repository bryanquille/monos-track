# Backlog

Última actualización: 2026-12-26
Origen: [Auditoría 2026-11-29](audits/2026-11-29-app-review.md)

Estados: `Pendiente` | `En curso` | `Hecho` | `Descartado`

Este archivo es la fuente de verdad del trabajo pendiente mientras no se use GitHub Issues.

## P0 — Bloqueantes

| ID   | Área      | Hallazgo                                                             | Evidencia                                                                                                                                         | Estado | Notas                                                                                                 |
| ---- | --------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------- |
| P0-1 | movements | Editar un movimiento sin recibo no persiste y muestra éxito          | `src/features/movements/hooks/useUpdateMovement.ts:17-21`                                                                                         | Hecho  | La mutación llama a la API siempre que exista `id`; `oldReceiptPath` nullable                         |
| P0-2 | settings  | Guardar perfil no hace nada y hace un GET nativo con datos en la URL | `src/features/settings/components/ProfileSection.tsx`                                                                                             | Hecho  | RHF + Zod, email de solo lectura y sin GET nativo                                                     |
| P0-3 | cache     | Caché compartida entre usuarios y entre vistas con shapes distintos  | `src/features/dashboard/pages/DashboardPage.tsx:26`, `src/features/movements/pages/MovementsRegisterPage.tsx:36`, `src/shared/lib/queryClient.ts` | Hecho  | `financialDataKeys` por usuario y vista; invalidaciones por prefijo y `queryClient.clear()` al logout |
| P0-4 | dashboard | El gráfico mensual de gastos por categoría mezcla años               | `src/features/dashboard/hooks/useExpensesByCategory.ts:60`                                                                                        | Hecho  | Filtra por `selectedYear` y mes antes de agrupar                                                      |
| P0-5 | dashboard | El gráfico de últimos 6 meses pierde datos del año anterior          | `src/features/dashboard/utils/fiterDataForChartBars.ts:11`                                                                                        | Hecho  | Busca cada mes requerido sobre el dataset completo                                                    |
| P0-6 | movements | La fecha del modal de eliminación se muestra desplazada              | `src/features/movements/components/MovementDeleteModal.tsx:47`                                                                                    | Hecho  | Nuevo helper `formatDateOnly` sin ajuste de zona horaria                                              |

## P1 — Robustez

| ID    | Área      | Hallazgo                                                          | Evidencia                                                                                                                            | Estado    | Notas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----- | --------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1-1  | deps      | Dependencias vulnerables                                          | `pnpm audit --prod`                                                                                                                  | Hecho     | `pnpm audit --prod` y `pnpm audit` sin vulnerabilidades (2026-12-07)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| P1-2  | db        | `truncate` concedido a `anon` y `authenticated`                   | `supabase/migrations/20261206234727_db_hardening.sql`                                                                                | Hecho     | Grants mínimos aplicados; `anon` sin acceso y `authenticated` solo DML (2026-12-06)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| P1-3  | db        | FK `movements_user_id_fkey` sin índice                            | Advisor de performance de Supabase                                                                                                   | Hecho     | Índice `movements_user_id_idx` aplicado; el advisor solo reporta `unused_index` informativo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| P1-4  | db        | Políticas RLS reevalúan `auth.uid()` por fila                     | Advisor de performance de Supabase                                                                                                   | Hecho     | Políticas actualizadas a `(select auth.uid())`; advisor sin `auth_rls_initplan`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| P1-5  | auth      | Leaked Password Protection deshabilitado                          | Advisor de seguridad de Supabase                                                                                                     | Pendiente | Confirmado en remoto (2026-12-08); requiere plan Pro. Decisión 2026-12-15: bloqueado indefinidamente, no se prevé migrar por ahora                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| P1-6  | auth      | La app puede quedarse cargando si falla `getSession`              | `src/app/RootComponent.tsx`                                                                                                          | Hecho     | Recuperación con `catch/finally`; ya no bloquea la carga                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| P1-7  | testing   | Sin tests ni CI                                                   | `vitest.config.ts`, `.github/workflows/ci.yml`, `src/test/`                                                                          | Hecho     | CI con install/format/lint/typecheck/test:coverage/build; Vitest + RTL (jsdom) con Supabase mockeado. Línea base 2026-12-15: 359 tests en 70 archivos; estado 2026-12-24: 445 tests en 81 archivos y cobertura 93,97 % sentencias / 94,57 % líneas / 94,03 % funciones / 82,19 % ramas (incluye 26 tests del handler `delete-account`). Umbrales globales y por dominio en `vitest.config.ts` (bloquean CI); regresiones P0/P1/P2 con test nombrado por hallazgo                                                                                                                                                                                                                                                  |
| P1-8  | dashboard | `HigherExpenses` puede romper con una categoría desconocida       | `src/features/dashboard/components/HigherExpenses.tsx:40`                                                                            | Hecho     | `find` + fallback `📦`/valor original; ya no lanza con categorías desconocidas (2026-12-06)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| P1-9  | movements | Consistencia Storage/DB en update y delete                        | `src/features/movements/api/movements.api.ts:98-136`, `:146-165`                                                                     | Hecho     | Update: DB primero y limpieza después; delete: fila primero y Storage después. Verificado en local con 18 comprobaciones (2026-12-06). Se corrigió `uploadedReceiptPath` (2026-12-07); revisar `?? null` en `newReceiptPath` (latente)                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| P1-10 | settings  | El email de `updateUserProfile` se guarda en metadata, no en Auth | `src/features/settings/api/settings.api.ts`                                                                                          | Hecho     | `updateProfile` ya no envía email                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| P1-11 | movements | Cambiar el tipo en edición no actualiza las categorías            | `src/features/movements/components/MovementEditModal.tsx:41-51`, `:235-249`                                                          | Hecho     | Categorías derivadas de `useWatch`; opción vacía y limpieza de categoría inválida. Lint/build OK (2026-12-09)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| P1-12 | movements | El modal de edición se cierra ante error y descarta cambios       | `src/features/movements/components/MovementEditModal.tsx:80-82`                                                                      | Hecho     | Cierra solo en `onSuccess`; el toast mantiene el error y el modal conserva los cambios. Lint/build OK (2026-12-09)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| P1-13 | movements | IDs DOM duplicados entre registro y edición                       | `src/features/movements/components/MovementsRegisterForm.tsx:17-18`, `src/features/movements/components/MovementEditModal.tsx:19-20` | Hecho     | `useId` prefija IDs de campos y errores; `htmlFor`/`aria-describedby` alineados. Lint/build OK (2026-12-09)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| P1-14 | auth      | Login exige 8 y puede bloquear cuentas antiguas de 6–7            | `src/features/auth/schemas/loginSchema.ts:8-11`                                                                                      | Hecho     | Login valida solo presencia; registro/cambio mantienen mínimo 8. Lint/build OK (2026-12-09)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| P1-15 | auth      | Cambio de contraseña sin reautenticación server-side              | `supabase/config.jsonc:264`, `src/features/settings/api/settings.api.ts:107-132`                                                     | Hecho     | `secure_password_change` activo en local y remoto (2026-12-12); fallo de `signOut` ya no rompe el cambio; reauth cliente existente y tests                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| P1-16 | auth      | Política de Auth remota incompleta                                | `supabase/config.jsonc:207`, `:216`, `:248-252`, `:262`                                                                              | Hecho     | Requisitos letters+digits y mínimo 8 activos en remoto (2026-12-12); el cliente exige mayúscula, número y símbolo. Email confirmations, CAPTCHA, MFA (Pro) y timeouts quedan fuera de alcance por decisión                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| P1-17 | privacy   | Transcripts privados trackeados en repo público                   | `docs/opencode-sessions.md`                                                                                                          | Hecho     | 3 transcripts fuera del árbol y de la historia con `git-filter-repo` (2026-12-10); reescritura `7cb6d84`; docs `620e9d9`; verificado 2026-12-10: `05c4418` ya no existe en GitHub (API 422, raw 404)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| P1-18 | tooling   | `strict` no está activo en los tsconfig referenciados             | `tsconfig.app.json`, `tsconfig.node.json`                                                                                            | Hecho     | `strict: true` en ambos tsconfig; `tsc -b` y lint OK (2026-12-10)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| P1-19 | settings  | Borrado de cuenta no atómico y flujo cliente frágil               | `supabase/functions/delete-account/index.ts:76-132`, `src/features/settings/hooks/useDeleteAccount.ts:15-24`                         | Hecho     | Auth-first con cascada DB; Storage best-effort y flag `storageCleanup`; hook con `try/finally`. E2E local 2026-12-12: frase incorrecta 400, correcta 200 y filas/recibos a 0. Reauth/rate limit fuera de alcance                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| P1-20 | dashboard | “Mes anterior” incorrecto en enero y centinela mal escrito        | `src/features/dashboard/hooks/useHigherExpenses.ts:47-90`                                                                            | Hecho     | `noYearSelected`; enero usa diciembre del año anterior; cálculo memoizado. Lint/build OK (2026-12-09)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| P1-21 | testing   | E2E de navegador solo manual                                      | `README.md` (e2e manuales 2026-12-14)                                                                                                | En curso  | Playwright en CI: login, alta/edición/borrado con y sin recibo, settings y borrado de cuenta. Plan 2026-12-26 (T1–T13): Supabase local efímero en cada PR con seed E2E mínimo, job no bloqueante hasta estabilizar y luego required check; Chromium escritorio + viewport móvil 375 px. T1 (andamiaje Playwright), T2 (seed E2E + stack local), T3 (wiring de app, helpers y spec de auth), T4 (workflow E2E no bloqueante + artefactos), T5 (spec movimientos sin recibo), T6 (spec movimientos con recibo), T7 (spec dashboard), T8 (spec settings: perfil y preferencias), T9 (spec categorías personalizadas), T10 (spec cambio de contraseña), T11 (spec borrado de cuenta) y T12 (spec móvil 375 px) hechos |

## P2 — Calidad / UX

| ID    | Área            | Hallazgo                                                                  | Evidencia                                                                                                                                                                                                                        | Estado | Notas                                                                                                                                                                                                                                                                                                                               |
| ----- | --------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P2-1  | forms           | Los formularios se resetean antes de que termine la mutación              | `src/features/auth/components/LoginForm.tsx`, `RegisterForm.tsx`                                                                                                                                                                 | Hecho  | `reset()` movido a `onSuccess` en ambos formularios (2026-12-07)                                                                                                                                                                                                                                                                    |
| P2-2  | auth            | El login exige 8 caracteres, pero Supabase permite 6                      | `src/features/auth/schemas/loginSchema.ts:10`, `supabase/config.jsonc:213`                                                                                                                                                       | Hecho  | Mínimo 8 alineado local/remoto; solo longitud. Lockout de login en P1-14; `password_requirements` en P1-16                                                                                                                                                                                                                          |
| P2-3  | supabase        | `site_url` local apunta al puerto 3000                                    | `supabase/config.jsonc:190`                                                                                                                                                                                                      | Hecho  | `site_url` y redirects locales actualizados a 5173                                                                                                                                                                                                                                                                                  |
| P2-4  | supabase        | `seed.sql` referenciado pero inexistente                                  | `supabase/config.jsonc`                                                                                                                                                                                                          | Hecho  | `supabase/seed.sql` creado con usuario demo local, 3 categorías custom y 12 movimientos (2026-12-24); seed activado y `db:local` lo conserva en el workdir temporal                                                                                                                                                                 |
| P2-5  | docs            | README promete realtime y devtools que no están implementados             | `README.md`                                                                                                                                                                                                                      | Hecho  | README corregido; la copy de UI que promete realtime/E2E pasa a P2-19                                                                                                                                                                                                                                                               |
| P2-6  | a11y            | Modales sin rol, focus trap ni cierre con Escape                          | componentes de movimientos                                                                                                                                                                                                       | Hecho  | Modal compartido sobre `<dialog>` nativo (role/aria-modal, focus trap, Escape, backdrop y restauración de foco); detalle/edición/borrado migrados; e2e remoto 2026-12-14                                                                                                                                                            |
| P2-7  | a11y            | `index.html` está en `lang="en"` con UI en español                        | `index.html:2`                                                                                                                                                                                                                   | Hecho  | `index.html` usa `lang="es"`                                                                                                                                                                                                                                                                                                        |
| P2-8  | perf            | Fuentes de Google externas                                                | `src/index.css:1`                                                                                                                                                                                                                | Hecho  | Fuentes self-hosted con Fontsource variable (Geist, Geist Mono y Plus Jakarta Sans); solo se descarga el subset latin y no hay peticiones a Google; verificado en build de producción (2026-12-14)                                                                                                                                  |
| P2-9  | perf            | Los movimientos se paginan solo en cliente                                | `MovementsList.tsx:20`                                                                                                                                                                                                           | Hecho  | Paginación server-side con `useInfiniteQuery` y `.range()` (10 por página, `count: exact`); orden estable por `movement_date`, `created_at` e `id`; botón Cargar más con conteo, estado de carga y error de página; evita el truncado de `max_rows: 1000` (2026-12-16)                                                              |
| P2-10 | maintainability | Guards de auth duplicados en 6 rutas                                      | `src/routes/**`                                                                                                                                                                                                                  | Hecho  | `routeGuards` con `requireAuth`/`redirectIfAuthenticated` y `getSession` tolerante a errores y timeout; 6 rutas migradas; tests de guardas; e2e remoto 2026-12-14                                                                                                                                                                   |
| P2-11 | tooling         | Prettier y `@tanstack/eslint-plugin-query` instalados sin config efectiva | `package.json`, `eslint.config.js`                                                                                                                                                                                               | Hecho  | Plugin Query con `flat/recommended`; `ecmaVersion: 2023`; globals para scripts/Edge Function; `routeTree.gen.ts` ignorado; Prettier con `.prettierrc.json`, `.prettierignore` y scripts `format`/`format:check` (2026-12-10)                                                                                                        |
| P2-12 | db              | Faltan constraints de amount, categoría y método de pago                  | `supabase/migrations/20261212004312_movements_constraints.sql`                                                                                                                                                                   | Hecho  | Migración aplicada en remoto (2026-12-12); constraints `amount > 0` y `payment_method` válido verificados. `category` se omite a propósito para no romper categorías custom                                                                                                                                                         |
| P2-13 | auth            | El parámetro `redirect` de las rutas protegidas se ignora                 | `src/routes/_app/dashboard/*.tsx`, `useLoginForm.ts`                                                                                                                                                                             | Hecho  | Login valida/sanea `redirect` y vuelve a la ruta original; bordes cubiertos en P2-22                                                                                                                                                                                                                                                |
| P2-14 | deps            | Devtools de TanStack en `dependencies` pero sin montar                    | `package.json:25`, `package.json:27`                                                                                                                                                                                             | Hecho  | `@tanstack/react-query-devtools` y `@tanstack/react-router-devtools` movidos a `devDependencies`; no se montaron (2026-12-10)                                                                                                                                                                                                       |
| P2-15 | settings        | El botón de editar avatar no hace nada                                    | `src/features/settings/components/ProfileSection.tsx`                                                                                                                                                                            | Hecho  | Se reemplazó por un avatar estático con `UserCircle`                                                                                                                                                                                                                                                                                |
| P2-16 | ux              | Sin error boundary ni estados de error/carga en queries                   | `src/app/App.tsx`, `DashboardPage.tsx`, `MovementsRegisterPage.tsx`                                                                                                                                                              | Hecho  | `AppErrorBoundary` global; dashboard con loader y error + reintento en vez de `$0.00`; aviso y reintento si fallan las categorías al registrar; e2e remoto 2026-12-14                                                                                                                                                               |
| P2-17 | security        | No hay configuración de cabeceras de seguridad en el repo                 | `public/_headers`, `public/theme-init.js`, `index.html`                                                                                                                                                                          | Hecho  | `public/_headers` con CSP, HSTS, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy`, `Permissions-Policy` y `X-Content-Type-Options`; script de tema externalizado para `script-src 'self'`; `font-src 'self' data:` para la fuente inline de Vite; verificado con `wrangler dev`, Chrome headless y en producción (2026-12-20) |
| P2-18 | tooling         | ESLint 9 deprecado                                                        | `package.json`                                                                                                                                                                                                                   | Hecho  | ESLint 10.16.0 + `@eslint/js` 10.0.1; `pnpm audit deprecations` = 0                                                                                                                                                                                                                                                                 |
| P2-19 | ux/docs         | La UI promete realtime/E2E no implementados                               | `src/features/movements/pages/MovementsRegisterPage.tsx:120,129`, `src/features/home/pages/HomePage.tsx:60`, `src/features/auth/pages/RegisterPage.tsx:54`                                                                       | Hecho  | Copy ajustada a lo real: “cifrado en tránsito y en reposo”, análisis al instante y respaldo en la cuenta; sin promesas de realtime/E2E. Tests de HomePage y RegisterPage (2026-12-14)                                                                                                                                               |
| P2-20 | a11y            | Botones icono y menú móvil sin etiquetas/estado/foco                      | `src/shared/components/header/HamburguerMenuButton.tsx:22-27`, `src/shared/components/DarkThemeButton.tsx:16-20`, `src/features/movements/components/MovementsList.tsx:111-131`, `src/shared/components/header/Navbar.tsx:35-41` | Hecho  | `aria-label/expanded/controls` en menú, `aria-pressed` en tema, etiquetas contextuales en acciones, Escape cierra el menú, `aria-current` del router y nav invisible hasta abrir; e2e remoto 2026-12-14                                                                                                                             |
| P2-21 | ux              | Gráficos sin estado vacío                                                 | `src/features/dashboard/components/DoughnutChart.tsx:76-113`, `src/features/dashboard/components/HigherExpenses.tsx:23-107`                                                                                                      | Hecho  | Estados vacíos en dona y top 5 cuando el periodo no tiene gastos; tests unitarios y e2e remoto con usuario sin datos (2026-12-14)                                                                                                                                                                                                   |
| P2-22 | auth            | Bordes del redirect de login                                              | `src/routes/login.tsx:6-12`, `src/features/auth/hooks/useLoginForm.ts:20`, `src/features/auth/hooks/useRegisterForm.ts:24`                                                                                                       | Hecho  | `sanitizeRedirect` compartido evita `/login`/`/register`, preserva query/hash, propaga redirect login↔registro y navega con `replace: true`                                                                                                                                                                                         |
| P2-23 | ux              | Errores crudos, `alert()` y ruido de consola                              | `src/features/auth/hooks/useRegisterForm.ts:23,27`, `src/features/auth/hooks/useLoginForm.ts:25`, `src/features/movements/api/movements.api.ts:57,122,153`                                                                       | Hecho  | `getAuthErrorMessage` traduce errores de Supabase; sistema de toasts propio reemplaza `alert()`; API de movimientos devuelve mensajes genéricos; logs de mutaciones/URL firmada eliminados                                                                                                                                          |
| P2-24 | db/storage      | Defensa en profundidad DB/Storage                                         | `supabase/migrations/20261212004514_db_defense_in_depth.sql`, `supabase/migrations/20261217063537_restrict_default_privileges.sql`, `src/features/movements/api/movements.api.ts`                                                | Hecho  | Migraciones verificadas (2026-12-12 y 2026-12-17): FK cascade, filtros `user_id`, revoke TRUNCATE, grants `service_role`, MIME, defaults de `postgres` sin acceso para roles API/`PUBLIC`, `auto_expose` desactivado y límite global 5 MB.                                                                                          |
| P2-25 | docs/deploy     | Comandos de despliegue con `supabase` global                              | `README.md:144-147`, `docs/features/settings.md:23-27`                                                                                                                                                                           | Hecho  | README (EN/ES) y `docs/features/settings.md` usan `pnpm exec supabase ...` (2026-12-10)                                                                                                                                                                                                                                             |
| P2-26 | docs/repo       | Favicons relativos y artefactos/docs desactualizados                      | `index.html:8-27`, `file-structure.md`, `project-distribution.svg`, `README.md:14`, notas Supabase                                                                                                                               | Hecho  | Favicons apuntan a `/favicons/...`; artefactos obsoletos ya no existen; README actualizado (2026-12-10)                                                                                                                                                                                                                             |
| P2-27 | tooling         | Reproducibilidad incompleta                                               | `package.json`, `pnpm-workspace.yaml`, `.env.example`, `LICENSE`                                                                                                                                                                 | Hecho  | `packageManager` eliminado; `pnpm-workspace.yaml` root-only, lockfile y `engines.node`; `.env.example` y `LICENSE` MIT. En Windows, pnpm standalone falla si la ruta tiene espacios: usar una ruta sin espacios (2026-12-11)                                                                                                        |
| P2-28 | ux/code         | Microcopy, edge cases y código muerto                                     | `src/shared/components/UserName.tsx:13`, `src/features/movements/components/MovementDetailsModal.tsx:126`, `src/features/movements/schemas/movementsSchema.ts:17-19`, typos, archivos sin uso                                    | Hecho  | Fallbacks de nombre/descripción, fechas `dd-Mmm-yyyy` en lista/detalle, “Sí, eliminar”, typos y `role="alert"`; eliminados `ExpensePercentageInfo` y mocks sin uso (2026-12-14)                                                                                                                                                     |
| P2-29 | runtime         | Arranque robusto                                                          | `src/app/RootComponent.tsx:16-43`                                                                                                                                                                                                | Hecho  | Sesión con timeout de 8 s y suscripción previa a eventos; tema aplicado antes del primer paint; `SIGNED_OUT` externo limpia caché y devuelve al login si estaba en ruta protegida; e2e remoto 2026-12-14                                                                                                                            |
| P2-30 | perf            | Bundle principal >500 kB                                                  | salida de build (chunk principal ~672 kB)                                                                                                                                                                                        | Hecho  | `codeSplitting` separa react, supabase, tanstack y ui; entrada de 15,6 kB y mayor chunk 330 kB (emoji lazy); sin aviso >500 kB. 2026-12-22: sileo/motion sustituidos por toasts propios sin dependencias (contraste claro/oscuro verificado); chunk `motion-vendor` eliminado (~144 kB menos en carga inicial)                      |

| P2-31 | deps | `node-domexception@1.0.0` deprecado vía `wrangler > cloudflare > formdata-node` | `pnpm audit deprecations` | Pendiente | Detectado el 2026-12-26 al añadir Playwright; no viene de Playwright y no bloquea CI. Dejarlo para después: actualizar `wrangler`/`cloudflare` o esperar una versión que elimine la dependencia |

## Feature Settings

| ID   | Tarea                                                                      | Depende de | Estado |
| ---- | -------------------------------------------------------------------------- | ---------- | ------ |
| S-1  | Perfil: nombre, apellido y email de solo lectura                           | P0-2       | Hecho  |
| S-2  | Preferencias: tema claro/oscuro                                            | —          | Hecho  |
| S-3  | Preferencias: switch de auto-balance (solo persistencia)                   | —          | Hecho  |
| S-4  | Preferencias: categorías personalizadas de gastos e ingresos               | S-7        | Hecho  |
| S-5  | Seguridad: cambio de contraseña con reautenticación                        | —          | Hecho  |
| S-6  | Peligro: eliminación de cuenta con frase de confirmación                   | S-8        | Hecho  |
| S-7  | Migración `user_categories` + RLS + grants                                 | —          | Hecho  |
| S-8  | Edge Function `delete-account`                                             | —          | Hecho  |
| S-9  | Tests y checklist manual de Settings                                       | S-1..S-8   | Hecho  |
| S-10 | Categorías custom: archivado, emoji editable e integración con movimientos | S-4, S-7   | Hecho  |

> Implementación de código completada. Las migraciones `user_categories`, `db_hardening`, `movements_constraints`, `db_defense_in_depth` y `custom_categories_archive_emoji` están aplicadas en remoto; la Edge Function `delete-account` está desplegada y verificada con un e2e local (2026-12-12). El auto-balance solo persiste la preferencia y la UI muestra el badge “Próximamente”. El stack local se arranca con `pnpm db:local` (Windows/WSL usa storage v1.80.0 por Node 26/Alpine; Linux nativo usa la versión del repo). El e2e de navegador de categorías custom pasó contra el stack local (2026-12-13); la cobertura de componentes/hooks quedó cerrada con P1-7 (2026-12-15).

Ver [spec de Settings](features/settings.md).

## Feature Categorías personalizadas

- Estado: `Hecho` — implementado y aplicado en remoto el 2026-12-13.
- Origen: decisión de producto 2026-12-11.
- Relacionado: S-4, S-7, [spec de Settings](features/settings.md).

### Objetivo

Completar el ciclo de vida de las categorías personalizadas:

- Usarlas en los formularios de movimientos (registro y edición).
- Archivarlas sin perder el nombre/emoji en movimientos históricos.
- Añadir emoji obligatorio y editable en categorías de gasto, sin duplicados.

### Decisiones de producto

- Borrado lógico con `archived_at`: la categoría sale de listados activos y selects nuevos, pero los movimientos anteriores siguen resolviendo su nombre y emoji.
- Emoji obligatorio al crear o editar categorías de gasto; las categorías de ingreso no usan emoji.
- Emoji editable y único entre categorías built-in y custom, incluidas las archivadas.
- Picker completo con `emoji-picker-react` v5, cargado de forma lazy.
- Una categoría activa sin emoji se muestra con aviso y acción para asignarlo; no se bloquea la app ni se autoselecciona un emoji.

### Tareas

| ID   | Tarea                                                                  | Depende de | Estado |
| ---- | ---------------------------------------------------------------------- | ---------- | ------ |
| CC-1 | Migración: `archived_at`, índice activo, unique de emoji y check       | S-7        | Hecho  |
| CC-2 | Tipos, API, hooks y query keys: editar emoji, archivar y errores       | CC-1       | Hecho  |
| CC-3 | Utilidades: categorías activas, lookup histórico y duplicados de emoji | CC-2       | Hecho  |
| CC-4 | Picker de emoji: dependencia, layer CSS, lazy y celdas deshabilitadas  | CC-3       | Hecho  |
| CC-5 | Settings: alta con emoji, edición, aviso de emoji faltante y archivado | CC-4       | Hecho  |
| CC-6 | Movimientos: schema dinámico, selects, edición y resolución histórica  | CC-3       | Hecho  |
| CC-7 | Dashboard: usar categorías custom en gráficos y Top 5                  | CC-3       | Hecho  |
| CC-8 | Docs y verificación: spec, lint, build, format y pruebas manuales      | CC-1..CC-7 | Hecho  |

### Detalle técnico

#### Migración

Nueva migración `supabase/migrations/<timestamp>_custom_categories_archive_emoji.sql`:

```sql
alter table public.user_categories
  add column if not exists archived_at timestamptz;

create index if not exists user_categories_active_user_kind_idx
  on public.user_categories (user_id, kind)
  where archived_at is null;

create unique index if not exists user_categories_user_kind_emoji_key
  on public.user_categories (user_id, kind, emoji)
  where kind = 'expense' and emoji is not null;

alter table public.user_categories
  add constraint user_categories_expense_emoji_required
  check (kind <> 'expense' or emoji is not null or archived_at is not null)
  not valid;
```

- El índice único protege duplicados exactos; la UI normaliza `\uFE0F` para casos como `🛍️` vs `🛍`.
- `not valid` permite que una categoría existente sin emoji siga funcionando, pero bloquea nuevos gastos activos sin emoji.
- Migración aplicada en remoto el 2026-12-13; índices y constraints verificados.

#### Datos y reglas

- `listCustomCategories` devuelve todas las categorías, incluidas las archivadas.
- `getAvailableCategories(kind, categories)` excluye archivadas; se usa en selects de movimientos nuevos.
- `getCategoryInfo(kind, value, categories)` incluye archivadas; se usa en listados, detalles, borrado y dashboard.
- El modal de edición incluye la categoría actual aunque esté archivada, para no romper movimientos históricos.
- Los nombres/valores archivados conservan el unique; no se podrá reutilizar el mismo `value` hasta implementar una restauración.

#### Emoji

- Emoji obligatorio solo en gastos al crear/editar.
- `normalizeEmoji` debe eliminar variaciones (`\uFE0F`) antes de comparar.
- El set de emojis usados incluye built-in + custom (activas y archivadas), excluyendo la categoría que se edita.
- El picker deshabilita visualmente los emojis usados y muestra el motivo; la validación se repite al guardar.
- Usar `emoji-picker-react` v5 con `cssLayer="epr"`, `className="emoji-picker"`, `colorScheme` según el tema, `labels` en español, celdas `Emoji` personalizadas y carga lazy.
- Declarar en `src/index.css`: `@layer theme, base, epr, components, utilities;` para que el preflight de Tailwind no anule los estilos del picker; `epr` queda después de `base` y antes de `components` y `utilities`.
- No añadir una librería de modales; reutilizar el patrón existente.

#### Settings

- `CategoryForm`: añadir `emoji` al schema/RHF, selector obligatorio para gastos e inclusión del emoji al crear.
- `CustomCategoriesSection`: mostrar emoji, aviso “Falta emoji” y acciones editar/eliminar en categorías activas.
- Editar emoji mediante modal o panel con el mismo picker.
- Eliminar debe abrir confirmación y archivar; el texto debe aclarar que los movimientos anteriores conservan nombre y emoji.
- Invalidar `customCategoryKeys.user(userId)` después de crear, editar o archivar.

#### Movimientos

- Convertir `MovementsSchema` en factory: `createMovementsSchema({ incomeValues, expenseValues })`.
- `MovementsRegisterForm` y `MovementEditModal` usan built-in + categorías activas.
- Las opciones del select muestran el emoji cuando exista.
- Si una categoría deja de estar disponible, limpiar el select o mostrar error.
- `MovementsRegisterPage` obtiene las categorías una vez y las pasa a lista, detalles, edición y borrado.
- Listados/detalles/borrado usan `getCategoryInfo` y fallback al `value`.

#### Dashboard

- Pasar las categorías custom a `useExpensesByCategory` y `HigherExpenses`.
- Resolver label, color, border y emoji con `getCategoryInfo`; las archivadas siguen apareciendo en históricos.

### Criterios de aceptación

- [x] Una categoría custom de gasto se crea con emoji y aparece en el select de gastos.
- [x] Una categoría custom de ingreso aparece en el select de ingresos sin emoji.
- [x] Un emoji usado por built-in u otra custom no se puede seleccionar/guardar.
- [x] El emoji de una categoría custom de gasto se puede editar.
- [x] Archivar una categoría la quita de la lista activa y de los selects nuevos.
- [x] Los movimientos anteriores conservan nombre y emoji de la categoría archivada.
- [x] El dashboard muestra label/color/emoji correctos para categorías custom y archivadas.
- [x] Un gasto activo sin emoji muestra aviso y acción para asignarlo; no se autoselecciona emoji.
- [x] La migración remota queda aplicada con índice único y constraint verificados.
- [x] `pnpm run lint`, `pnpm run build`, `pnpm run format:check`, `pnpm run test` y `pnpm dev` funcionan.

### Riesgos y notas

- El `value` único de una categoría archivada no se puede reutilizar; si se necesita, añadir restauración o un flujo de renombrado en otra iteración.
- El unique de DB solo protege duplicados exactos; la normalización de variaciones vive en la UI.
- La categoría existente sin emoji queda editable; no se le asigna un emoji automáticamente.
- `emoji-picker-react` aumenta el bundle; debe cargarse lazy y verificar el layer de Tailwind v4.
- Vitest cubre schemas, utilidades y API; el flujo UI completo se verificó con un e2e de navegador contra el stack local. El e2e aún no está en CI.

### Verificación sugerida

- `pnpm run lint`
- `pnpm run build`
- `pnpm run format:check`
- `pnpm dev`
- Probar alta/edición/archivado, duplicados de emoji, modo oscuro, móvil, teclado/Escape y persistencia de históricos.
- Consultar en Supabase el índice `user_categories_user_kind_emoji_key` y la columna `archived_at`.

## Notas de Supabase

- Proyecto remoto (2026-12-13): `public.movements` (~251 filas) y `public.user_categories` (1 fila); migraciones `remote_schema`, `receipts_bucket`, `receipts_owner_folder`, `user_categories`, `db_hardening`, `movements_constraints`, `db_defense_in_depth` y `custom_categories_archive_emoji` aplicadas. Edge Function `delete-account` desplegada.
- API keys (2026-12-20): el cliente usa `VITE_SUPABASE_PUBLISHABLE_KEY`; la Edge Function `delete-account` usa `SUPABASE_PUBLISHABLE_KEYS`/`SUPABASE_SECRET_KEYS` (`default`) con fallback legacy y `verify_jwt: true`; tras verificar producción se desactivaron las API keys JWT legacy (`anon`/`service_role`).
- RLS activo en `movements`, `user_categories` y `storage.objects`; políticas por `auth.uid()` verificadas.
- Bucket `receipts`: privado, 5 MB, `image/jpeg|png|webp`; límite global de Storage también en 5 MB (2026-12-17).
- Privilegios por defecto remotos (2026-12-17): `postgres` sin grants por defecto en `public` para `anon`, `authenticated` ni `service_role`, y sin `EXECUTE` para `PUBLIC` en funciones nuevas; `supabase_admin` conserva sus defaults inmutables pero no posee objetos en `public`. Los objetos nuevos requieren grants explícitos en su migración.
- Config remota (2026-12-17): `api.auto_expose_new_tables` desactivado y `storage.file_size_limit` 5 MiB aplicados; migración `20261217063537_restrict_default_privileges` aplicada.
- Advisors de seguridad: solo `Leaked Password Protection` deshabilitado.
- Advisors de performance: solo `unused_index_public_movements_movements_user_id_idx` informativo; sin FK sin índice ni RLS initplan.
- Constraints remotos: `amount > 0` y `payment_method` válido aplicados; `category` se omite a propósito para no romper categorías custom; `movements.user_id` y `user_categories.user_id` con `ON DELETE CASCADE`.
- La configuración local (`supabase/config.jsonc`) usa `site_url` 5173 y seed activado con `supabase/seed.sql` (solo local; nunca ejecutar en remoto); `db:local` usa un workdir temporal, mantiene el seed y desactiva realtime.

## Verificación 2026-12-08

- `pnpm run lint` — OK
- `tsc -p tsconfig.app.json --noEmit` — OK
- `tsc -p tsconfig.node.json --noEmit` — OK
- `pnpm audit --prod` — 0 vulnerabilidades
- `git diff --check` — OK
- Build no re-ejecutado durante la verificación; último build pre-commit — OK

## Verificación 2026-12-10

- `pnpm run lint` — OK
- `pnpm run build` — OK (aviso de chunk principal >500 kB, P2-30)
- `pnpm run format:check` — OK; Prettier aplicado al repo con `.prettierrc.json`
- `tsc -b` con `strict: true` en app/node — OK
- Dependencias verificadas con pnpm 12.29.0 en ruta sin espacios; `packageManager` eliminado y `pnpm-workspace.yaml` + lockfile como reproducibilidad
- En Windows, pnpm standalone falla si la ruta contiene espacios (`ENOENT _tmp_...`); mover el repo a una ruta sin espacios
- `LICENSE` MIT añadido; README (EN/ES) y backlog actualizados
- Historial reescrito sin `session-*`; reescritura `7cb6d84`; docs `620e9d9`; árbol idéntico salvo los 3 transcripts eliminados
- GitHub: solo `main`; `05c4418` ya no resuelve (API 422 “No commit found”, raw 404); sin tags, releases ni forks
- Rama `ui-ux-experiments` eliminada en local y remoto; el remoto solo tiene `main`

## Verificación 2026-12-11

- `pnpm install --frozen-lockfile` — OK en ruta sin espacios (`...\monos-track-verify`, pnpm 12.29.0)
- `pnpm run lint` — OK
- `pnpm run build` — OK (mismo aviso de chunk principal, P2-30)
- `pnpm run format:check` — OK en el repo principal con LF
- `pnpm` standalone en Windows falla con rutas que contienen espacios; el proyecto debe ubicarse en una ruta sin espacios (ej. `C:\dev\monos-track`)

## Verificación 2026-12-12

- `pnpm install` — OK; entorno reproduccido tras clonar
- `pnpm run lint` — OK
- `pnpm run build` — OK (aviso conocido de chunk principal, P2-30)
- `pnpm run test` — OK, 39 tests en 8 archivos
- `pnpm run format:check` — OK
- `supabase functions deploy delete-account` — OK (CLI 3.4.0, edge-runtime 1.79.5)
- E2E local con Docker (`pnpm db:local` + `functions serve`): frase incorrecta → 400 sin borrar; frase correcta → 200 `{ok:true, storageCleanup:true}`; movimientos, categorías, recibos y usuario a 0; login posterior → 400
- P1-19: orden auth-first aprovechando la cascada de FK; limpieza de Storage best-effort tras borrar la cuenta y flag `storageCleanup` en la respuesta

## Verificación 2026-12-13

- `pnpm run lint` — OK
- `pnpm run typecheck` (`tsc -b`) — OK
- `pnpm run test` — OK, 57 tests en 11 archivos
- `pnpm run format:check` — OK
- `pnpm run build` — OK (aviso conocido de chunk principal, P2-30)
- Migración `20261213043627_custom_categories_archive_emoji` aplicada en local (Docker) y remoto; `archived_at`, índices y constraints `not valid` verificados con SQL.
- Pruebas de API/RLS en local: duplicados de nombre/emoji (`23505`), gasto sin emoji (`23514`), ingreso sin emoji, archivado, nombre/emoji archivados reservados, aislamiento RLS y cascada al borrar usuario.
- E2E de navegador con Chrome headless contra el stack local: login, alta de categoría con emoji, edición, movimiento con categoría custom, archivado, histórico con emoji/label, ausencia en selects nuevos, edición con categoría archivada, dashboard y consola sin errores.
- Build de producción con `emoji-picker-react` cargado de forma lazy; capa `epr` declarada después de `base` y antes de `components`/`utilities` de Tailwind para no ser anulada por el preflight.

## Verificación 2026-12-14

- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK.
- `pnpm run test` — OK, 159 tests en 36 archivos.
- `pnpm run build` — OK sin aviso de chunks >500 kB; entrada `index` de 10,9 kB y mayores chunks: `esm` (emoji, lazy) 330 kB, `dashboard` 201 kB, `supabase-vendor` 196 kB y `react-vendor` 189 kB.
- Fuentes self-hosted con Fontsource; verificado en preview de producción: solo se descargan woff2 `latin`/`symbols2` locales, cero peticiones a Google Fonts y `Geist Variable` activa.
- E2E de accesibilidad y movimientos contra el preview de producción: TODO OK, sin errores de consola.
- E2E de guards, recarga autenticada y cierre de sesión externo contra dev: TODO OK.
- S-9: 11 archivos de test nuevos para componentes/página de Settings (perfil, seguridad, tema, auto-balance, categorías, modales y zona de peligro).
- S-9: e2e remoto con dos cuentas desechables A/B. Responsive 375/768/1280 sin desbordamiento, pestañas con ratón/flechas, foco dentro de los tres modales, Escape con restauración de foco, tema persistido, perfil guardado en Supabase, categorías alta/edición/archivado y consola sin errores.
- S-9: `delete-account` en remoto: frase incorrecta → 400 sin borrar; borrado desde la UI con redirección, cascada de movimientos/categorías, Storage vacío y datos de B intactos.
- S-9: los tres modales de Settings usan el `Modal` compartido (bloqueo de scroll, Escape y restauración de foco).

## Verificación 2026-12-15

- `pnpm run test:coverage` — OK, 359 tests en 70 archivos; cobertura: 91,61 % sentencias, 92,5 % líneas, 90,17 % funciones y 79,11 % ramas.
- Umbrales activos en `vitest.config.ts` (sentencias/líneas/funciones/ramas): global 90/90/90/75; `movements/{api,hooks}` 91/91/99/78, `dashboard/{hooks,utils}` 99/99/99/88, `auth/{hooks,utils}` 97/99/99/89 y `settings/{api,hooks,utils}` 96/97/97/90. Comprobado que un umbral incumplido hace fallar el comando.
- `.github/workflows/ci.yml` ejecuta `pnpm run test:coverage` en lugar de `pnpm run test`, así que una bajada de cobertura hace fallar CI. Desde 2026-12-26 la branch protection de `main` exige pull request y el check `Lint, types, tests and build` en verde; no requiere aprobaciones para trabajar en solitario.
- CI en verde en el primer run tras el push a `main` (2026-12-15): install, format:check, lint, typecheck, test:coverage y build en Ubuntu/Node 24.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` y `pnpm run build` — OK.
- Nuevos helpers de test: `src/test/utils/queryClient.tsx`, `src/test/factories/{movements,dashboard}.ts` y `src/test/mocks/supabase.ts`; `src/test/setup.ts` añade `URL.createObjectURL`, `URL.revokeObjectURL` y `ResizeObserver`.
- Regresiones cubiertas con test nombrado por hallazgo: P0-1, P0-3, P0-4, P0-5, P0-6, P1-9, P1-11, P1-12, P1-13, P1-20, P2-1, P2-13 y P2-23.
- `coverage/` está en `.gitignore` y en los `globalIgnores` de ESLint.

## Verificación 2026-12-17

- Migración `20261217063537_restrict_default_privileges` aplicada en remoto; `pg_default_acl` de `postgres` en `public` solo conserva privilegios del propietario y no hay defaults globales de `postgres` para funciones.
- `api.auto_expose_new_tables: false` en `supabase/config.jsonc`; la configuración remota de Data API ya estaba alineada.
- Límite global de Storage actualizado en remoto a 5 MiB mediante `supabase config push`; bucket `receipts` sigue privado, 5 MB y MIME `image/jpeg|png|webp`.
- `supabase config validate` — OK.
- `pnpm run lint`, `pnpm run typecheck`, `pnpm run test:coverage` (372 tests en 71 archivos; 91,88 % sentencias, 92,64 % líneas, 90,75 % funciones y 80,06 % ramas) y `pnpm run build` — OK.
- `pnpm run format:check` no se ejecutó sobre el repo completo porque el checkout local tiene CRLF (`core.autocrlf=true`) y Prettier exige LF; se validó el formato de los archivos tocados.
- No se ejecutó `pnpm db:local --reset` porque el daemon de Docker no estaba disponible en el entorno; la migración se aplicó y verificó en remoto.

## Verificación 2026-12-20

- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run test:coverage` (372 tests en 71 archivos; 91,88 % sentencias, 92,64 % líneas, 90,75 % funciones y 80,06 % ramas) y `pnpm run build` — OK.
- Cloudflare Workers Static Assets: `wrangler.jsonc` con `dist` y fallback SPA; build `pnpm run build` y deploy `npx wrangler deploy`; `wrangler deploy --dry-run` OK y build/deploy desde Cloudflare Workers Builds verificado en producción.
- `pnpm exec wrangler dev` y `curl -sSI` en local: CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy` presentes en `/` y rutas SPA; `/theme-init.js` responde 200 `text/javascript`; `/_headers` no se expone como archivo público.
- Producción (`https://monos-track.bryanquille.workers.dev`): cabeceras verificadas con `curl`; bundle con `sb_publishable_` y sin JWT legacy; CSP con `font-src 'self' data:` tras corregir la fuente inline de Vite; Chrome headless en local sin violaciones CSP en `/login`.
- Supabase: Edge Function `delete-account` migrada a las nuevas API keys (`SUPABASE_PUBLISHABLE_KEYS`/`SUPABASE_SECRET_KEYS`) con `verify_jwt: true`; logs de producción con `POST`/`OPTIONS` 200 y sin avisos de fallback; tras verificar login y borrado de cuenta con una cuenta desechable se desactivaron las API keys JWT legacy.
- Smoke test de producción con cuenta desechable: tema, login, dashboard, subida/preview de recibo, selector de emojis, toasts y eliminación de cuenta (usuario y datos borrados en Supabase) OK, sin violaciones CSP. El 401/403 de `/auth/v1/logout` tras borrar la cuenta es esperado: el usuario ya no existe y `signOut` limpia la sesión local.

## Verificación 2026-12-22

- P2-30 (opcional): `sileo` y sus dependencias transitivas (`motion`, `framer-motion`, `motion-dom`, `motion-utils`) eliminados de `package.json`/lockfile; chunk `motion-vendor` retirado de `vite.config.ts`.
- Toasts propios en `src/shared/stores/toastStore.ts` y `src/shared/components/toast/`: sin dependencias nuevas, superficie opaca y tokens sólidos en claro/oscuro, `role="status"`/`role="alert"`, pausa al hover/foco, cierre manual y animación CSS desactivada con `prefers-reduced-motion`.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK.
- `pnpm run test:coverage` — OK, 384 tests en 73 archivos; cobertura 92,05 % sentencias / 92,79 % líneas / 91,04 % funciones / 80,13 % ramas; `toastStore` 100 %.
- `pnpm run build` — OK sin aviso >500 kB; sin chunk `motion-vendor`; entrada `index` 15,60 kB (gzip 5,94 kB); mayores chunks: `esm` 330,04 kB (emoji lazy), `dashboard` 200,87 kB, `supabase-vendor` 196,03 kB y `react-vendor` 189,11 kB.
- `PasswordStrength`: superficie opaca propia (`bg-white dark:bg-primary-dark`) con borde; eliminado el override de fondo de `SecuritySection`; título y requisitos con tokens sólidos (pendientes `gray-text`/`neutral-light`, cumplidos `emerald-700`/`emerald-400`) y barras `red`/`orange`/`amber`/`emerald-600` en claro y `red`/`orange`/`yellow`/`emerald-400` en oscuro. Contraste calculado ≥4,5:1 en texto y ≥3:1 en barras.
- Selector de emojis: orden de capas corregido (`theme, base, epr, components, utilities`), picker sin doble marco (`border: 0`, radio 0) y variables de tema/espaciado en `.emoji-picker` (cabecera compacta, búsqueda 36px, etiquetas 32px, celdas 40px); panel responsive (`left-0 right-0` en móvil y `22rem` anclado a la derecha desde `sm`), textos en español, foco visible y loading sin salto de altura. Nuevo `EmojiPickerField.test.tsx`.
- `pnpm run test:coverage` — OK, 397 tests en 74 archivos; cobertura 93,57 % sentencias / 94,05 % líneas / 92,97 % funciones / 81,83 % ramas; `EmojiPickerField.tsx` 100 % sentencias/líneas/funciones.
- `pnpm run build` — OK sin aviso >500 kB; sin chunk `motion-vendor`; entrada `index` 15,60 kB y CSS principal 91,79 kB (gzip 16,11 kB).
- Selects nativos: componente compartido `src/shared/components/Select.tsx` y estilos `.select-field` en `src/index.css`; colores explícitos en control y opciones (`#0f172a` sobre `#ffffff` = 17,85:1 en claro; `#f5f5f5` sobre `#102036` = 15,03:1 en oscuro), `color-scheme` coherente y flecha `ChevronDown` animada con rotación de 200 ms, `motion-reduce` y `aria-hidden`. La rotación usa `select:open` como fuente de verdad del picker nativo (con fallback JS para navegadores sin soporte), de modo que la flecha vuelve sola al cerrarse sin necesitar blur ni un clic extra. Eliminadas las clases de texto oscuro contradictorias en las opciones de `DashboardFilters`, `MovementsRegisterForm` y `MovementEditModal`.
- Contraste de selects verificado en Chrome headless sobre el CSS de producción: control y opción en claro (`rgb(255,255,255)` / `rgb(15,23,42)`) y oscuro (`rgb(16,32,54)` / `rgb(245,245,245)`); flecha con contraste 9,34:1 en claro y 8,72:1 en oscuro.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK.
- `pnpm run test:coverage` — OK, 400 tests en 76 archivos; cobertura 93,79 % sentencias / 94,30 % líneas / 93,70 % funciones / 82,23 % ramas; nuevos tests `Select.test.tsx` y `DashboardFilters.test.tsx`.
- `pnpm run build` — OK sin aviso >500 kB; CSS principal 92,80 kB (gzip 16,31 kB) con la regla `.select-field:open+.select-chevron{rotate:180deg}`; chunk `Select` 2,84 kB (gzip 1,55 kB).
- `CategoryForm` de Configuración: retirado `sm:self-start` del botón «Añadir» para que herede `sm:items-end` de la fila y quede alineado por abajo con el input y el selector de emoji en escritorio; en móvil mantiene el ancho completo. Eliminado el import de `cn` sin uso.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK; tests de `CategoryForm` y `CustomCategoriesSection` — 17/17 OK.
- `pnpm run test:coverage` — OK, 400 tests en 76 archivos; cobertura sin cambios (93,79 % sentencias / 94,30 % líneas / 93,70 % funciones / 82,23 % ramas).
- `pnpm run build` — OK sin aviso >500 kB; CSS principal 92,76 kB (gzip 16,30 kB).

- Revisión responsive: `body`/`#root`, login, registro, loaders y `BackScreen` usan alturas dinámicas (`dvh`); login en landscape (667×375) y móvil 320×568 hacen scroll completo sin recortar el footer.
- Cabecera: `useElementWidthHeight` actualiza medidas con `ResizeObserver` + evento `resize`; el menú móvil se cierra al cruzar `md` (768 px) y libera `.no-scroll`. Verificado en Chrome headless: abierto en 320/375/667×375 dentro del viewport y cerrado al redimensionar a 768.
- Modales de Configuración, movimientos y detalle/edición usan `max-h`/`dvh` con scroll interno, anchos `min(…, calc(100vw-2rem))`, cabecera apilable y botones a ancho completo en móvil; el selector de emoji se alinea dentro del modal y el panel de fortaleza de contraseña pasa a flujo normal (sin tapar campos).
- Lista de movimientos con botones táctiles de 36–40 px y filas con wrap; gráfico de dona y Top 5 con `min-w-0`/`w-full`; corregida la clase inválida `px-` de `MovementsRegisterPage` y el título responsive.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK.
- `pnpm run test:coverage` — OK, 406 tests en 77 archivos; cobertura 93,87 % sentencias / 94,48 % líneas / 93,94 % funciones / 82,03 % ramas. Nuevos tests: `LoginPage.test.tsx` y casos de `ResizeObserver`, menú móvil a `md`, panel de emoji alineable, botones táctiles y `PasswordStrength` en flujo normal.
- `pnpm run build` — OK sin aviso >500 kB; CSS principal 93,61 kB (gzip 16,45 kB).
- QA visual en Chrome headless sobre preview de producción: `/`, `/login` y `/register` en 320, 375, 667×375 (landscape), 768, 1024 y 1440 sin desbordamiento horizontal; menú móvil abierto correctamente en 320/375/landscape. Las vistas autenticadas (dashboard, movimientos y configuración) se validaron con los tests y revisión de clases/CSS.

- Menú móvil (z-index): `BackScreen` no tenía `z-index` y los elementos `relative/absolute` con `z-auto` posteriores en el DOM (selects de dashboard/movimientos y toggle Ingreso/Gasto) se pintaban por encima del backdrop. Escala explícita: `EmojiPickerField` `z-30`, `BackScreen` `z-40`, `Header` (con el menú) `z-50` y `Toaster` `z-[60]`. Sin cambios de layout, offsets ni breakpoints.
- Tests nuevos `BackScreen.test.tsx` y `Header.test.tsx`; ampliados `EmojiPickerField.test.tsx` y `Toaster.test.tsx` con el contrato de capas. `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK.
- `pnpm run test:coverage` — OK, 410 tests en 79 archivos; cobertura 93,87 % sentencias / 94,48 % líneas / 93,94 % funciones / 82,03 % ramas.
- `pnpm run build` — OK sin aviso >500 kB; CSS principal 93,65 kB (gzip 16,47 kB).
- QA visual en Chrome headless sobre preview de producción: `/`, `/login` y `/register` en 320, 375, 667×375, 768 y 1280 sin desbordamiento horizontal; menú dentro del viewport en 320/375/landscape y cierre con liberación de `.no-scroll` a 768. Con un bloque `position: relative; z-index: auto` inyectado en `main`, `elementFromPoint` devuelve el backdrop (`z-index: 40`) mientras los enlaces del menú siguen accesibles dentro del header (`z-index: 50`), en claro y oscuro.

- Header sticky: `Header.tsx` pasa de `relative z-50` a `sticky top-2.5 z-50` manteniendo `mt-2.5`, ancho, centrado y `z-50`. `body` y `#root` cambian `overflow-x-hidden` por `overflow-x-clip` en `index.css` para no crear un scroll container que anule el sticky, conservando el recorte del menú fuera de pantalla.
- Sin cambios en `Navbar`, `BackScreen`, `HamburguerMenuButton`, `useElementWidthHeight` ni `AppLayout`; el offset del menú móvil (`headerHeight + 28px`) sigue alineado porque el header sticky permanece a 10 px del top. Test `Header.test.tsx` actualizado con `sticky`, `top-2.5` y `z-50`.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK.
- `pnpm run test:coverage` — OK, 410 tests en 79 archivos; cobertura sin cambios (93,87 % sentencias / 94,48 % líneas / 93,94 % funciones / 82,03 % ramas).
- `pnpm run build` — OK sin aviso >500 kB; CSS principal 93,73 kB (gzip 16,49 kB).
- QA visual en Chrome headless sobre preview de producción: header a `top: 10px` antes y después de hacer scroll en 320, 375, 667×375, 768 y 1280, sin desbordamiento horizontal ni cambios de ancho/posición horizontal. Con la página desplazada 500 px, el menú móvil abre alineado con el header (18 px de separación), el backdrop `z-40` cubre un bloque `fixed` con `z-index: auto`, los enlaces siguen accesibles dentro del header `z-50`, y al cerrar o redimensionar a 768 se mantiene el scroll y se libera `.no-scroll`. `/login` y `/register` siguen haciendo scroll normal sin overflow horizontal; modo oscuro verificado.
- Elevación del header sticky: añadidas clases `shadow-md shadow-neutral-light/50 inset-ring-1 inset-ring-secondary-light/10` en claro y `dark:shadow-lg dark:shadow-primary-dark/80 dark:inset-ring-neutral-light/15` en oscuro (Tailwind v4 usa `inset-ring-*` en lugar de `ring-inset`). No cambia geometría, altura, ancho, `top-2.5` ni z-index; el offset del menú móvil sigue en 18 px. Test `Header.test.tsx` ampliado con `shadow-md` e `inset-ring-1`.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK.
- `pnpm run build` — OK sin aviso >500 kB; CSS principal 95,41 kB (gzip 16,46 kB).
- QA visual en Chrome headless sobre preview de producción en claro y oscuro: header a `top: 10px` con scroll en 320, 375, 667×375, 768 y 1280, sin overflow horizontal; sombra/ring computados en ambos temas, menú móvil alineado (18 px de separación) y backdrop/funcionamiento intactos.

- Botón «Volver arriba» en Registro de Movimientos: `BackToTopButton.tsx` aparece cuando `window.scrollY > 600` y la sección «Lista de registros» ya pasó el borde superior del viewport, evitando mostrarlo mientras se completa el formulario apilado en móvil/landscape. Escucha `scroll` pasivo y `resize`; al pulsar hace `window.scrollTo({ top: 0, behavior: prefers-reduced-motion ? 'auto' : 'smooth' })` y enfoca el `h1` con `preventScroll: true`. `MovementsRegisterPage.tsx` asigna refs a la lista y al título.
- Estilo: `fixed` abajo a la derecha con `env(safe-area-inset-bottom/right)`, 44×44 px, superficie blanca/`tertiary-dark` con borde y sombra sutil, `focus-visible` con ring, `z-30` (por debajo de `BackScreen` `z-40`, header `z-50` y toasts `z-[60]`; los modales `<dialog>` quedan en top layer). Sin variantes por breakpoint.
- Tests nuevos `BackToTopButton.test.tsx` (umbral, contexto de lista, scroll/resize, click, foco y reduced motion) y caso de integración en `MovementsRegisterPage.test.tsx`.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK.
- `pnpm run test:coverage` — OK, 418 tests en 80 archivos; cobertura 93,97 % sentencias / 94,57 % líneas / 94,03 % funciones / 82,19 % ramas.
- `pnpm run build` — OK sin aviso >500 kB; CSS principal 96,90 kB (gzip 16,81 kB).
- QA visual en Chrome headless sobre preview de producción con el markup y las clases compiladas del botón: geometría fija 44×44, `z-index: 30`, 16 px desde las safe areas inferior/derecha, dentro del viewport y sin overflow horizontal en 320×568, 375×667, 667×375, 768×1024, 1024×768, 1280×800 y 1440×900, en claro y oscuro. Con el menú móvil abierto, `elementFromPoint` sobre el botón devuelve el backdrop `z-40` y los enlaces del header `z-50` siguen accesibles. El umbral, la ocultación al volver arriba, el scroll suave/instantáneo y el foco están cubiertos por los tests de integración y del componente.

- Categorías personalizadas (Configuración, móvil): `CategoryRow` pasa de `flex-col` + acciones con `self-end` a una fila horizontal compacta (`flex items-center gap-2 px-3 py-2 sm:gap-3`), manteniendo emoji `h-9 w-9`, texto `min-w-0 flex-1` y acciones `shrink-0`; botones de editar/archivar ampliados a `h-9 w-9` con `focus-visible` ring. Añadido `min-w-0` al nombre para truncar correctamente. Altura de fila normal: 54 px (antes ~130–140 px); filas con badge y nombre largo llegan a 82 px sin desbordar; archivadas 54 px.
- Test de contrato de layout añadido en `CustomCategoriesSection.test.tsx`; tests funcionales existentes sin cambios.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck` — OK.
- `pnpm run test:coverage` — OK, 419 tests en 80 archivos; cobertura 93,97 % sentencias / 94,57 % líneas / 94,03 % funciones / 82,19 % ramas.
- `pnpm run build` — OK sin aviso >500 kB; CSS principal 97,10 kB (gzip 16,82 kB).
- QA visual en Chrome headless sobre preview de producción con el markup y las clases compiladas de las filas: 54 px por fila normal y 82 px con badge/nombre largo en 320×568, 375×667, 667×375, 768×1024 y 1280×800, sin overflow horizontal; botones de 36×36 px; truncado del nombre largo verificado en 320/375 y modo oscuro/claro revisados.

## Verificación 2026-12-24

- Limpieza de ramas remotas fusionadas: eliminadas `chore/ci-vitest-rtl`, `chore/p1-16-auth-policy`, `feat/p2-12-movements-constraints`, `feat/p2-24-db-defense-depth` y `fix/p1-15-secure-password-change`; `git fetch --prune` deja solo `origin/main` y la rama local `ui/sticky-header` eliminada tras integrar sus commits.
- Seed local (`supabase/seed.sql`): usuario `demo@monos-track.dev` / `MonosDemo123!` con login verificado, 3 categorías custom (una archivada) y 12 movimientos; `pnpm db:local --reset` aplica el seed sin errores y `db:local` lo conserva en el workdir temporal (solo desactiva realtime). El seed es solo para el stack local y nunca debe ejecutarse en remoto.
- Edge Function `delete-account`: lógica extraída a `handler.ts` con dependencias inyectadas e `index.ts` como wiring mínimo; 26 tests Vitest nuevos (CORS, auth, confirmación, borrado de cuenta, limpieza de Storage y fallback de API keys legacy). E2E local con el handler refactorizado: 200 `{ok:true, storageCleanup:true}` y filas de usuario/categorías/movimientos a 0.
- `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run test:coverage` (445 tests en 81 archivos; cobertura 93,97 % sentencias / 94,57 % líneas / 94,03 % funciones / 82,19 % ramas) y `pnpm run build` — OK. Prettier no tiene parser SQL, así que `supabase/seed.sql` queda fuera de `format:check`.

## Verificación 2026-12-26

- Branch protection activada en `main` (repo público, GitHub Free): pull request obligatoria sin aprobaciones y check `Lint, types, tests and build` de `.github/workflows/ci.yml` requerido antes del merge; force pushes y borrados bloqueados por defecto.
- Documentación sincronizada: skill de UI corregida con los componentes/utilidades reales de `main`, README (EN/ES), `AGENTS.md` y este backlog actualizados.
