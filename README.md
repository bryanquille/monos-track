# Monos Track (English)

Monos Track is a personal finance application built with React 19, TypeScript, Vite, Tailwind CSS, Supabase, TanStack Router, TanStack Query, and Zustand.

Last updated: 2027-01-01.

## Latest updates

- Protected application area for dashboard, movements, and settings.
- Financial dashboard with monthly/year filters, summary cards, income vs. expense charts, and expense breakdowns.
- Movement management with create, server-side paginated list, detail, edit, and delete flows, plus repeated-submission protection and safe date-only formatting.
- Financial query cache scoped by authenticated user and application view, with cache cleanup on logout/account deletion.
- Receipt image uploads and signed/private receipt access through Supabase Storage.
- Complete Settings page:
  - editable first and last name;
  - read-only login email;
  - persisted light/dark theme;
  - auto-balance preference stored in Supabase user metadata (automation not implemented; the UI shows a "coming soon" badge);
  - custom income and expense categories with RLS, emoji, editing, and soft archive;
  - custom active/archived categories integrated into movements, filters, and the dashboard;
  - password change with reauthentication and active-session cleanup;
  - account deletion UI and Supabase Edge Function support.
- Cross-platform local Supabase runner for Windows/WSL and native Linux.
- Dashboard chart filters and movement data loading corrected, including year/month boundaries.
- Session recovery, dashboard fallback, and receipt/DB consistency fixes.
- Database hardening: least-privilege grants, explicit grants for new objects in `public`, an index for `movements.user_id`, and RLS policies using `(select auth.uid())`; Storage is limited globally and per bucket to 5 MB.
- Dependency audit reports 0 vulnerabilities; ESLint 10 and Prettier are configured, TypeScript strict mode is enabled, and TanStack Query lint rules are active.
- Automated test suite for domain logic (movements, dashboard, auth, settings, and shared stores/hooks) with enforced coverage thresholds in CI.
- Browser E2E suite with Playwright in CI (28 tests across desktop Chromium and a 375 px mobile project) against an ephemeral local Supabase stack with a dedicated E2E seed; the `Playwright E2E` check is required on `main`. See [docs/e2e.md](docs/e2e.md).
- React Compiler enabled through the Vite/Babel toolchain.
- Cloudflare Workers Static Assets deployment (`wrangler.jsonc`) with `public/_headers` security headers (CSP, HSTS, frame, referrer, permissions, nosniff); the pre-paint theme script is served from `/theme-init.js` and `font-src` allows the inline Vite font subset.
- Browser client and `delete-account` Edge Function migrated to Supabase's new publishable/secret API keys; production verified and legacy JWT-based API keys disabled.
- Replaced `sileo`/`motion` with a dependency-free toast system (`src/shared/stores/toastStore.ts` and `Toaster`), removing the `motion-vendor` chunk while keeping accessible contrast in light and dark themes.
- Password strength panel and emoji picker updated for WCAG AA contrast in light/dark themes; emoji picker layers now respect Tailwind's base reset and use compact responsive spacing with Spanish labels.
- All native selects now use a shared themed `Select` component with explicit light/dark control and option colors (WCAG AA), plus an animated `ChevronDown` indicator driven by the native `select:open` state (with a JS fallback) that rotates smoothly on open/close and respects reduced motion.
- Settings category form: the "Añadir" button now aligns at the bottom with the name input and emoji picker on desktop instead of sticking to the top of the row.
- Responsive pass for 320–1280px and landscape: dynamic viewport heights (`dvh`) with scrollable auth screens, `ResizeObserver`-driven header offsets, mobile menu that closes at `md` and releases scroll lock, modals with internal scroll and stacked mobile buttons, inline password strength panel, and touch-friendly movement actions and charts without horizontal overflow.
- Mobile menu layering fixed with an explicit z-index scale (emoji picker 30, backdrop 40, header/menu 50, toasts 60), so positioned page controls (`Select` wrappers, Ingreso/Gasto toggle) no longer paint above the dimmed backdrop.
- Sticky header: the app header now stays 10px from the top while scrolling across all breakpoints, with a soft shadow (light) and subtle inset ring (dark) to separate it from cards and the page background, while `body`/`#root` use `overflow-x-clip` to preserve horizontal clipping without breaking sticky positioning. Mobile menu offsets, backdrop layers and auth pages remain unchanged.
- Movements page: floating "back to top" button appears after scrolling past 600px once the movements list has started (so it does not overlap the registration form), stays 16px from the bottom/right safe areas at every breakpoint, uses z-30 below the backdrop/header/toasts, respects reduced motion, and moves focus to the page heading on activation.
- Settings custom categories: rows use a compact single-line layout on mobile (emoji, name/slug and actions side by side, 54px tall), with 36×36px touch targets, truncation for long names and badges wrapping inside the text column.
- Local seed data (`supabase/seed.sql`) is enabled: a demo account (`demo@monos-track.dev` / `MonosDemo123!`), three custom categories (one archived) and 12 movements for local development; `pnpm db:local` keeps the seed active.
- `delete-account` Edge Function logic extracted into a testable handler with 26 Vitest tests covering CORS, auth, confirmation, account deletion, Storage cleanup, and legacy API key fallback.

> The `delete-account` Edge Function is deployed and verified with a local e2e run and a remote disposable account (2026-12-14).

## Features

- Supabase authentication and session persistence.
- Route protection with TanStack Router `beforeLoad` guards.
- Dashboard metrics and Chart.js visualizations.
- Movement form validation with React Hook Form and Zod.
- Optional movement receipt uploads in the private `receipts` Supabase bucket.
- Movement history loaded by the Supabase client.
- User settings for profile, preferences, password security, custom categories, and account deletion.
- Persistent light/dark theme and responsive interface.
- Accessible built-in toast notifications for success, warning, and error feedback.
- Accessible native selects with explicit WCAG AA light/dark contrast tokens and animated dropdown indicators.

## Tech stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- TanStack Router
- TanStack Query
- Zustand
- React Hook Form
- Zod
- Supabase JS
- Supabase Postgres, Storage, Auth, RLS, and Edge Functions
- Chart.js and react-chartjs-2
- Lucide React
- ESLint and Prettier
- Playwright
- React Compiler

## Application routes

- `/` — public landing page
- `/login` — sign in
- `/register` — registration
- `/dashboard` — protected financial dashboard
- `/dashboard/movements` — movement registration and history
- `/dashboard/settings` — profile, preferences, security, and account settings

## Project structure

- `src/app/` — application bootstrap and root provider/component
- `src/features/auth/` — authentication UI, schemas, hooks, and auth store
- `src/features/home/` — public landing page
- `src/features/dashboard/` — dashboard cards, charts, filters, and hooks
- `src/features/movements/` — movement form, listing, modals, schemas, and API
- `src/features/settings/` — profile, preferences, categories, password, and account deletion
- `src/shared/` — reusable components, stores, constants, schemas, utilities, and Supabase setup
- `src/routes/` — TanStack Router routes and auth guards
- `supabase/migrations/` — database and RLS migrations
- `supabase/seed.sql` — local demo seed data (never run against the remote project)
- `supabase/seed.e2e.sql` — minimal E2E seed data (never run against the remote project)
- `supabase/functions/delete-account/` — account deletion Edge Function (`index.ts` wiring, `handler.ts` testable logic, and `handler.test.ts`)
- `scripts/dev-db.mjs` — cross-platform local Supabase launcher
- `scripts/e2e-stack.mjs` — ephemeral local Supabase stack launcher for E2E
- `e2e/` — Playwright specs (desktop and mobile `*.mobile.spec.ts`), helpers, and fixtures
- `.github/workflows/e2e.yml` — Playwright E2E CI workflow

## Documentation

- [Documentation index](docs/README.md)
- [Application audit](docs/audits/2026-11-29-app-review.md)
- [Backlog](docs/backlog.md)
- [E2E guide](docs/e2e.md)
- [Settings specification](docs/features/settings.md)

## Environment variables

Copy `.env.example` to `.env` and fill in your Supabase project values:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

The application requires a private Supabase Storage bucket named `receipts`. Receipt paths use the `${user.id}/${filename}` format.

## Installation

```bash
pnpm install
pnpm run dev
```

The Vite development server runs at `http://localhost:5173` by default.

> On Windows, clone the repository to a path without spaces (for example, `C:\dev\monos-track`). Standalone pnpm fails when the path contains spaces.

## Available scripts

| Command                     | Description                                             |
| --------------------------- | ------------------------------------------------------- |
| `pnpm run dev`              | Start the Vite development server                       |
| `pnpm run build`            | Run the TypeScript build and create a production bundle |
| `pnpm run lint`             | Run ESLint across the repository                        |
| `pnpm run test`             | Run the Vitest suite once                               |
| `pnpm run test:watch`       | Run the Vitest suite in watch mode                      |
| `pnpm run test:coverage`    | Run the suite with coverage and enforce thresholds      |
| `pnpm run format`           | Format the repository with Prettier                     |
| `pnpm run format:check`     | Check formatting without writing files                  |
| `pnpm run preview`          | Preview the production build                            |
| `pnpm run db:start`         | Start the Supabase local stack                          |
| `pnpm run db:stop`          | Stop the Supabase local stack                           |
| `pnpm run db:reset`         | Reset the local Supabase database                       |
| `pnpm run db:pull`          | Pull remote database changes                            |
| `pnpm run db:push`          | Push local database changes                             |
| `pnpm run db:diff`          | Compare local and remote database schemas               |
| `pnpm run db:new -- <name>` | Create a new Supabase migration                         |
| `pnpm run db:local`         | Start Supabase locally with a temporary work directory  |
| `pnpm run test:e2e`         | Run the full Playwright E2E suite (requires E2E stack)  |
| `pnpm run test:e2e:ui`      | Open Playwright tests in UI mode                        |
| `pnpm run e2e:stack:start`  | Start the ephemeral E2E Supabase stack                  |
| `pnpm run e2e:stack:stop`   | Stop the E2E stack and remove its temporary workdir     |

Cross-platform local database helper:

```bash
pnpm run db:local
pnpm run db:local -- --reset
pnpm run db:local -- --stop
pnpm run db:local -- --help
```

The local helper uses a temporary work directory and requires Docker.

Local resets load `supabase/seed.sql` with the demo account `demo@monos-track.dev` / `MonosDemo123!`, three custom categories (one archived) and 12 movements. The seed is intended only for the local stack and must never be run against the remote project.

## Testing

Vitest and React Testing Library run in jsdom and mock Supabase at the boundary, so the suite never hits the network. Tests live next to the code as `*.test.ts(x)`. The `delete-account` Edge Function handler is also covered by Vitest (`supabase/functions/delete-account/handler.test.ts`).

Browser E2E tests live in `e2e/` and run with Playwright against a local Supabase stack started with `pnpm e2e:stack:start`. The suite covers desktop Chromium and a 375 px mobile project (`*.mobile.spec.ts`); specs use disposable local users and never touch the remote project. Serve the `delete-account` Edge Function before running the full suite locally; CI does this automatically in the `Playwright E2E` job. See [docs/e2e.md](docs/e2e.md) for commands, seed details, CI, and trace debugging.

CI runs `pnpm run test:coverage`; the thresholds in `vitest.config.ts` make CI fail if coverage drops. Coverage is measured over `src/features/**` and `src/shared/{hooks,lib,stores,schemas,utils}/**`. `src/app/**`, `src/routes/**`, type-only files, and generated files are excluded because they are thin wiring already covered by the guard/session tests.

Branch protection on public `main` requires a pull request and green `Lint, types, tests and build` and `Playwright E2E` checks before merging (approvals are not required for solo work).

The thresholds were set on 2026-12-15 from the measured baseline: 90% statements, lines, and functions and 75% branches globally, with higher per-domain values. They only move up; lowering one requires an explicit decision recorded in the backlog.

## Supabase setup

The database migrations include movement receipts, private bucket configuration, owner-based storage paths, per-user custom categories with RLS, and default privileges that do not auto-expose new objects in `public`; grant access explicitly in each migration. The local config disables `auto_expose_new_tables` and uses a 5 MB global Storage limit.

To deploy the account deletion function:

```bash
pnpm exec supabase login
pnpm exec supabase functions deploy delete-account
```

The Edge Function reads the auto-injected `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEYS`, and `SUPABASE_SECRET_KEYS` secrets (using the `default` key). The legacy `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` variables remain only as a compatibility fallback; production uses the new keys and legacy JWT-based API keys are disabled.

## Deployment (Cloudflare Workers)

The repository is configured as a Cloudflare Worker with static assets (`wrangler.jsonc`), serving `dist/` with SPA fallback. In Cloudflare Workers Builds use:

- Build command: `pnpm run build`
- Deploy command: `npx wrangler deploy`
- Build variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (publishable browser key only; never configure the Supabase secret key)

Security headers are defined in `public/_headers` and applied by Workers Static Assets.

To verify the production build locally:

```bash
pnpm run build
pnpm exec wrangler dev
```

Configure the Supabase Auth Site URL and Redirect URLs with the deployed `workers.dev` URL. The deployed app was verified in production and the legacy Supabase API keys were deactivated.

## Implementation notes

- `src/main.tsx` creates the React Query client and renders the application.
- `src/app/RootComponent.tsx` synchronizes the Supabase session and applies the saved theme.
- `src/shared/lib/supabase.ts` validates environment variables and creates the Supabase client.
- `src/features/auth/store/authStore.ts` owns the authentication state.
- `src/shared/lib/queryKeys.ts` provides financial query keys scoped by user and view.
- `src/shared/stores/toastStore.ts` and `src/shared/components/toast/` implement the dependency-free toast store and renderer mounted by `RootComponent`.
- `src/shared/components/Select.tsx` provides the themed native select wrapper, animated `ChevronDown` indicator, and shared control/option contrast tokens via `.select-field`; the chevron follows the native `select:open` state so it resets as soon as the picker closes.
- `src/shared/lib/queryClient.ts` provides the TanStack Query client; logout clears shared cached data.
- `src/features/movements/api/movements.api.ts` handles movement CRUD and receipt storage consistency.
- `src/shared/utils/formatDateOnly.ts` prevents timezone shifts for date-only values.
- `src/routeTree.gen.ts` is generated by TanStack Router and must not be edited manually.

## Current limitations

- Supabase pending items: leaked password protection (requires Pro) and a `category` constraint (intentionally omitted for custom categories).

## License

Released under the [MIT License](LICENSE).

---

# Monos Track (Español)

Monos Track es una aplicación de finanzas personales construida con React 19, TypeScript, Vite, Tailwind CSS, Supabase, TanStack Router, TanStack Query y Zustand.

Última actualización: 2027-01-01.

## Últimos cambios

- Zona protegida de la aplicación para dashboard, movimientos y configuración.
- Dashboard financiero con filtros por mes/año, tarjetas de resumen, gráficos de ingresos vs. gastos y desglose de categorías.
- Gestión de movimientos con crear, listado con paginación server-side, ver detalle, editar y eliminar, protección frente a envíos repetidos y formato seguro de fechas.
- Caché financiera aislada por usuario y vista de la aplicación, con limpieza al cerrar sesión o eliminar la cuenta.
- Subida de comprobantes y acceso privado/firmado desde Supabase Storage.
- Página de Configuración completa:
  - nombre y apellido editables;
  - email de inicio de sesión solo lectura;
  - tema claro/oscuro persistido;
  - preferencia de arrastre automático guardada en los metadatos del usuario (sin automatización todavía; la UI muestra el badge "Próximamente");
  - categorías personalizadas de ingresos y gastos con RLS, emoji, edición y archivado lógico;
  - integración de categorías custom (activas y archivadas) en movimientos, filtros y dashboard;
  - cambio de contraseña con reautenticación y cierre de otras sesiones;
  - interfaz y Edge Function preparadas para eliminar la cuenta.
- Lanzador local de Supabase compatible con Windows/WSL y Linux nativo.
- Correcciones en los filtros de dashboard, carga de movimientos y límites entre años/meses.
- Recuperación de sesión, fallback del dashboard y consistencia recibos/DB.
- Hardening de base de datos: grants mínimos, grants explícitos para objetos nuevos en `public`, índice para `movements.user_id` y políticas RLS con `(select auth.uid())`; Storage limitado globalmente y por bucket a 5 MB.
- Auditoría de dependencias sin vulnerabilidades; ESLint 10 y Prettier configurados, TypeScript estricto y reglas de lint de TanStack Query activas.
- Suite de tests del dominio (movimientos, dashboard, auth, configuración y stores/hooks compartidos) con umbrales de cobertura que bloquean CI.
- Suite E2E de navegador con Playwright en CI (28 tests en Chromium escritorio y proyecto móvil de 375 px) contra un stack local efímero de Supabase con seed E2E propio; el check `Playwright E2E` es obligatorio en `main`. Ver [docs/e2e.md](docs/e2e.md).
- React Compiler habilitado mediante el toolchain de Vite/Babel.
- Despliegue en Cloudflare Workers Static Assets (`wrangler.jsonc`) con cabeceras de seguridad en `public/_headers` (CSP, HSTS, frame, referrer, permissions, nosniff); el script de tema previo al primer paint se sirve desde `/theme-init.js` y `font-src` permite el subset de fuente inline de Vite.
- Cliente de navegador y Edge Function `delete-account` migrados a las nuevas API keys publishable/secret de Supabase; producción verificada y API keys JWT legacy desactivadas.
- Se sustituyeron `sileo`/`motion` por un sistema de toasts propio sin dependencias (`src/shared/stores/toastStore.ts` y `Toaster`), eliminando el chunk `motion-vendor` y manteniendo contraste accesible en tema claro y oscuro.
- Panel de fortaleza de contraseña y selector de emojis actualizados para contraste WCAG AA en claro/oscuro; las capas del picker respetan el reset base de Tailwind y usan espaciado compacto responsive con textos en español.
- Todos los selects nativos usan un componente compartido `Select` con colores explícitos de control y opciones en claro/oscuro (WCAG AA) y una flecha `ChevronDown` animada que sigue el estado nativo `select:open` (con fallback JS), rota suavemente al abrir/cerrar y respeta `prefers-reduced-motion`.
- Formulario de categorías en Configuración: el botón «Añadir» ahora se alinea por abajo con el input de nombre y el selector de emoji en escritorio en lugar de quedar arriba de la fila.
- Revisión responsive de 320 a 1280 px y landscape: alturas dinámicas (`dvh`) con pantallas de acceso desplazables, cabecera medida con `ResizeObserver`, menú móvil que se cierra en `md` y libera el bloqueo de scroll, modales con scroll interno y botones apilados en móvil, panel de fortaleza de contraseña en línea, acciones táctiles en movimientos y gráficos sin desbordamiento horizontal.
- Capas del menú móvil corregidas con una escala explícita de z-index (selector de emoji 30, backdrop 40, header/menú 50, toasts 60), de modo que los controles posicionados de la página (selects y toggle Ingreso/Gasto) ya no se pintan por encima del fondo atenuado.
- Header sticky: la cabecera se mantiene a 10 px del borde superior al hacer scroll en todos los breakpoints, con una sombra suave (claro) y un anillo interior sutil (oscuro) para diferenciarla de las cards y del fondo; `body`/`#root` usan `overflow-x-clip` para conservar el recorte horizontal sin romper el sticky. Los offsets del menú móvil, las capas del backdrop y las pantallas de acceso no cambian.
- Página de movimientos: botón flotante «Volver arriba» que aparece tras superar 600 px de scroll una vez iniciada la lista de movimientos (para no solaparse con el formulario de registro), queda a 16 px de las safe areas inferior/derecha en todos los breakpoints, usa `z-30` por debajo del backdrop/header/toasts, respeta `prefers-reduced-motion` y mueve el foco al título de la página al pulsarlo.
- Categorías personalizadas en Configuración: filas compactas en una sola línea en móvil (emoji, nombre/slug y acciones al lado, 54 px de alto), con objetivos táctiles de 36×36 px, truncado de nombres largos y badges que envuelven dentro de la columna de texto.
- Datos de seed local (`supabase/seed.sql`) activados: cuenta demo (`demo@monos-track.dev` / `MonosDemo123!`), tres categorías personalizadas (una archivada) y 12 movimientos para desarrollo; `pnpm db:local` mantiene el seed activo.
- Lógica de la Edge Function `delete-account` extraída a un handler testeable con 26 tests Vitest que cubren CORS, auth, confirmación, borrado de cuenta, limpieza de Storage y fallback de API keys legacy.

> La Edge Function `delete-account` está desplegada y verificada con e2e local y con una cuenta desechable en remoto (2026-12-14).

## Características

- Autenticación y persistencia de sesión con Supabase.
- Protección de rutas mediante guardas `beforeLoad` de TanStack Router.
- Métricas y visualizaciones con Chart.js.
- Validación de formularios con React Hook Form y Zod.
- Comprobantes opcionales en el bucket privado `receipts` de Supabase.
- Historial de movimientos respaldado por Supabase.
- Configuración de perfil, preferencias, seguridad, categorías y cuenta.
- Tema claro/oscuro persistente e interfaz responsive.
- Notificaciones toast propias y accesibles para feedback de éxito, aviso y error.
- Selects nativos accesibles con tokens explícitos de contraste WCAG AA en claro/oscuro y flecha animada.

## Stack tecnológico

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- TanStack Router
- TanStack Query
- Zustand
- React Hook Form
- Zod
- Supabase JS
- Supabase Postgres, Storage, Auth, RLS y Edge Functions
- Chart.js y react-chartjs-2
- Lucide React
- ESLint and Prettier
- Playwright
- React Compiler

## Rutas de la aplicación

- `/` — landing page pública
- `/login` — inicio de sesión
- `/register` — registro
- `/dashboard` — dashboard financiero protegido
- `/dashboard/movements` — registro e historial de movimientos
- `/dashboard/settings` — perfil, preferencias, seguridad y configuración de cuenta

## Estructura del proyecto

- `src/app/` — arranque de la aplicación y componente raíz
- `src/features/auth/` — interfaz, schemas, hooks y store de autenticación
- `src/features/home/` — landing page pública
- `src/features/dashboard/` — tarjetas, gráficos, filtros y hooks del dashboard
- `src/features/movements/` — formulario, listado, modales, schemas y API de movimientos
- `src/features/settings/` — perfil, preferencias, categorías, contraseña y eliminación de cuenta
- `src/shared/` — componentes reutilizables, stores, constantes, schemas, utilidades y Supabase
- `src/routes/` — rutas de TanStack Router y guardas de autenticación
- `supabase/migrations/` — migraciones de base de datos y RLS
- `supabase/seed.sql` — datos demo locales (nunca ejecutar contra el proyecto remoto)
- `supabase/seed.e2e.sql` — datos mínimos para E2E (nunca ejecutar contra el proyecto remoto)
- `supabase/functions/delete-account/` — Edge Function para eliminar cuentas (`index.ts` de wiring, `handler.ts` con lógica testeable y `handler.test.ts`)
- `scripts/dev-db.mjs` — lanzador multiplataforma de Supabase local
- `scripts/e2e-stack.mjs` — lanzador del stack local efímero de Supabase para E2E
- `e2e/` — specs Playwright (escritorio y móviles `*.mobile.spec.ts`), helpers y fixtures
- `.github/workflows/e2e.yml` — workflow CI de Playwright E2E

## Documentación

- [Índice de documentación](docs/README.md)
- [Auditoría de la aplicación](docs/audits/2026-11-29-app-review.md)
- [Backlog](docs/backlog.md)
- [Guía E2E](docs/e2e.md)
- [Especificación de Configuración](docs/features/settings.md)

## Variables de entorno

Copia `.env.example` a `.env` y completa los valores de tu proyecto Supabase:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

La aplicación requiere un bucket privado de Supabase Storage llamado `receipts`. Las rutas de recibos usan el formato `${user.id}/${filename}`.

## Instalación

```bash
pnpm install
pnpm run dev
```

El servidor de desarrollo de Vite estará disponible en `http://localhost:5173` por defecto.

> En Windows, clona el repositorio en una ruta sin espacios (por ejemplo, `C:\dev\monos-track`). pnpm standalone falla cuando la ruta contiene espacios.

## Scripts disponibles

| Comando                     | Descripción                                                      |
| --------------------------- | ---------------------------------------------------------------- |
| `pnpm run dev`              | Inicia el servidor de desarrollo de Vite                         |
| `pnpm run build`            | Ejecuta el build de TypeScript y genera el bundle de producción  |
| `pnpm run lint`             | Ejecuta ESLint en todo el repositorio                            |
| `pnpm run test`             | Ejecuta la suite de Vitest una vez                               |
| `pnpm run test:watch`       | Ejecuta la suite de Vitest en modo watch                         |
| `pnpm run test:coverage`    | Ejecuta la suite con cobertura y valida los umbrales             |
| `pnpm run format`           | Formatea el repositorio con Prettier                             |
| `pnpm run format:check`     | Comprueba el formato sin escribir archivos                       |
| `pnpm run preview`          | Previsualiza el build de producción                              |
| `pnpm run db:start`         | Inicia Supabase local                                            |
| `pnpm run db:stop`          | Detiene Supabase local                                           |
| `pnpm run db:reset`         | Reinicia la base de datos local                                  |
| `pnpm run db:pull`          | Obtiene cambios remotos de la base de datos                      |
| `pnpm run db:push`          | Envía cambios locales de la base de datos                        |
| `pnpm run db:diff`          | Compara los schemas local y remoto                               |
| `pnpm run db:new -- <name>` | Crea una nueva migración de Supabase                             |
| `pnpm run db:local`         | Inicia Supabase local con un directorio temporal                 |
| `pnpm run test:e2e`         | Ejecuta la suite completa de Playwright E2E (requiere stack E2E) |
| `pnpm run test:e2e:ui`      | Abre los tests de Playwright en modo UI                          |
| `pnpm run e2e:stack:start`  | Inicia el stack efímero de Supabase para E2E                     |
| `pnpm run e2e:stack:stop`   | Detiene el stack E2E y elimina su directorio temporal            |

Ayudante local multiplataforma:

```bash
pnpm run db:local
pnpm run db:local -- --reset
pnpm run db:local -- --stop
pnpm run db:local -- --help
```

El ayudante usa un directorio temporal y requiere Docker.

Los resets locales cargan `supabase/seed.sql` con la cuenta demo `demo@monos-track.dev` / `MonosDemo123!`, tres categorías personalizadas (una archivada) y 12 movimientos. El seed es solo para el stack local y nunca debe ejecutarse contra el proyecto remoto.

## Testing

Vitest y React Testing Library se ejecutan en jsdom y mockean Supabase en el borde, así que la suite nunca hace peticiones de red. Los tests viven junto al código como `*.test.ts(x)`. El handler de la Edge Function `delete-account` también está cubierto con Vitest (`supabase/functions/delete-account/handler.test.ts`).

Los tests E2E de navegador viven en `e2e/` y se ejecutan con Playwright contra un stack local de Supabase arrancado con `pnpm e2e:stack:start`. La suite cubre Chromium de escritorio y un proyecto móvil de 375 px (`*.mobile.spec.ts`); los specs usan usuarios locales desechables y nunca tocan el proyecto remoto. Sirve la Edge Function `delete-account` antes de lanzar la suite completa en local; CI lo hace automáticamente en el job `Playwright E2E`. Ver [docs/e2e.md](docs/e2e.md) para comandos, seed, CI y depuración con trazas.

CI ejecuta `pnpm run test:coverage`; los umbrales de `vitest.config.ts` hacen fallar CI si la cobertura baja. La cobertura se mide sobre `src/features/**` y `src/shared/{hooks,lib,stores,schemas,utils}/**`. Quedan fuera `src/app/**`, `src/routes/**`, los tipos y los archivos generados porque son wiring fino ya cubierto por los tests de guardas y sesión.

La branch protection de `main` (repo público) exige pull request y los checks `Lint, types, tests and build` y `Playwright E2E` en verde antes del merge; no requiere aprobaciones para trabajar en solitario.

Los umbrales se fijaron el 2026-12-15 sobre la cobertura medida: 90 % de sentencias, líneas y funciones y 75 % de ramas a nivel global, con valores más altos por dominio. Solo se suben; bajarlos exige una decisión explícita registrada en el backlog.

## Configuración de Supabase

Las migraciones incluyen recibos de movimientos, configuración del bucket privado, rutas de Storage asociadas al propietario, categorías personalizadas por usuario con RLS y privilegios por defecto que no auto-exponen objetos nuevos en `public`; concede acceso explícitamente en cada migración. La configuración local desactiva `auto_expose_new_tables` y usa un límite global de Storage de 5 MB.

Para desplegar la función de eliminación de cuenta:

```bash
pnpm exec supabase login
pnpm exec supabase functions deploy delete-account
```

La Edge Function lee los secretos inyectados `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEYS` y `SUPABASE_SECRET_KEYS` (usando la key `default`). Las variables legacy `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` quedan solo como fallback de compatibilidad; producción usa las nuevas keys y las API keys JWT legacy están desactivadas.

## Despliegue (Cloudflare Workers)

El repositorio está configurado como un Worker de Cloudflare con assets estáticos (`wrangler.jsonc`), que sirve `dist/` con fallback SPA. En Cloudflare Workers Builds usa:

- Comando de build: `pnpm run build`
- Comando de deploy: `npx wrangler deploy`
- Variables de build: `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (solo la publishable key del navegador; nunca configures la secret key de Supabase)

Las cabeceras de seguridad se definen en `public/_headers` y las aplica Workers Static Assets.

Para verificar el build de producción en local:

```bash
pnpm run build
pnpm exec wrangler dev
```

Configura Site URL y Redirect URLs en Supabase Auth con la URL `workers.dev` desplegada. La app desplegada se verificó en producción y las API keys legacy de Supabase quedaron desactivadas.

## Notas clave de implementación

- `src/main.tsx` crea el cliente de React Query y renderiza la aplicación.
- `src/app/RootComponent.tsx` sincroniza la sesión de Supabase y aplica el tema guardado.
- `src/shared/lib/supabase.ts` valida las variables de entorno y crea el cliente.
- `src/features/auth/store/authStore.ts` administra el estado de autenticación.
- `src/shared/lib/queryKeys.ts` define claves financieras por usuario y vista.
- `src/shared/stores/toastStore.ts` y `src/shared/components/toast/` implementan el store y renderer de toasts sin dependencias, montados desde `RootComponent`.
- `src/shared/components/Select.tsx` implementa el wrapper de select nativo con tema compartido, flecha `ChevronDown` animada y tokens de contraste para control y opciones mediante `.select-field`; la flecha sigue el estado nativo `select:open` y vuelve en cuanto se cierra el picker.
- `src/shared/lib/queryClient.ts` configura TanStack Query y limpia caché al cerrar sesión.
- `src/features/movements/api/movements.api.ts` maneja CRUD de movimientos y consistencia de recibos.
- `src/shared/utils/formatDateOnly.ts` evita desplazamientos de zona horaria en fechas.
- `src/routeTree.gen.ts` es generado por TanStack Router y no debe editarse manualmente.

## Limitaciones actuales

- Pendientes de Supabase: leaked password protection (requiere Pro) y constraint de `category` (se omite a propósito por las categorías custom).

## Licencia

Distribuido bajo la [Licencia MIT](LICENSE).
