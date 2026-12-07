# Monos Track (English)

Monos Track is a personal finance application built with React 19, TypeScript, Vite, Tailwind CSS, Supabase, TanStack Router, TanStack Query, and Zustand.

Last updated: 2026-12-05.

## Latest updates

- Protected application area for dashboard, movements, and settings.
- Financial dashboard with monthly/year filters, summary cards, income vs. expense charts, and expense breakdowns.
- Movement management with create, list, detail, edit, and delete flows, plus repeated-submission protection and safe date-only formatting.
- Financial query cache scoped by authenticated user and application view, with cache cleanup on logout/account deletion.
- Receipt image uploads and signed/private receipt access through Supabase Storage.
- Complete Settings page:
  - editable first and last name;
  - read-only login email;
  - persisted light/dark theme;
  - auto-balance preference stored in Supabase user metadata;
  - custom income and expense categories with RLS;
  - password change with reauthentication and active-session cleanup;
  - account deletion UI and Supabase Edge Function support.
- Cross-platform local Supabase runner for Windows/WSL and native Linux.
- Dashboard chart filters and movement data loading corrected, including year/month boundaries.
- Dependencies patched and upgraded; ESLint 10 is configured.
- React Compiler enabled through the Vite/Babel toolchain.

> The `delete-account` Edge Function is implemented but not yet deployed. The account deletion UI reports a controlled error until the function is available.

## Features

- Supabase authentication and session persistence.
- Route protection with TanStack Router `beforeLoad` guards.
- Dashboard metrics and Chart.js visualizations.
- Movement form validation with React Hook Form and Zod.
- Optional movement receipt uploads in the private `receipts` Supabase bucket.
- Movement history loaded by the Supabase client.
- User settings for profile, preferences, password security, custom categories, and account deletion.
- Persistent light/dark theme and responsive interface.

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
- Sileo
- ESLint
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
- `supabase/functions/delete-account/` — account deletion Edge Function
- `scripts/dev-db.mjs` — cross-platform local Supabase launcher

## Documentation

- [Documentation index](docs/README.md)
- [Application audit](docs/audits/2026-11-29-app-review.md)
- [Backlog](docs/backlog.md)
- [Settings specification](docs/features/settings.md)

## Environment variables

Create a `.env` file in the project root:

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

## Available scripts

| Command | Description |
|---|---|
| `pnpm run dev` | Start the Vite development server |
| `pnpm run build` | Run the TypeScript build and create a production bundle |
| `pnpm run lint` | Run ESLint across the repository |
| `pnpm run preview` | Preview the production build |
| `pnpm run db:start` | Start the Supabase local stack |
| `pnpm run db:stop` | Stop the Supabase local stack |
| `pnpm run db:reset` | Reset the local Supabase database |
| `pnpm run db:pull` | Pull remote database changes |
| `pnpm run db:push` | Push local database changes |
| `pnpm run db:diff` | Compare local and remote database schemas |
| `pnpm run db:new -- <name>` | Create a new Supabase migration |

Cross-platform local database helper:

```bash
pnpm run db:local
pnpm run db:local -- --reset
pnpm run db:local -- --stop
pnpm run db:local -- --help
```

The local helper uses a temporary work directory and requires Docker.

## Supabase setup

The database migrations include movement receipts, private bucket configuration, owner-based storage paths, and per-user custom categories with RLS.

To deploy the account deletion function:

```bash
supabase login
supabase functions deploy delete-account
```

The Edge Function must have access to Supabase secrets for `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.

## Implementation notes

- `src/main.tsx` creates the React Query client and renders the application.
- `src/app/RootComponent.tsx` synchronizes the Supabase session and applies the saved theme.
- `src/shared/lib/supabase.ts` validates environment variables and creates the Supabase client.
- `src/features/auth/store/authStore.ts` owns the authentication state.
- `src/shared/lib/queryKeys.ts` provides financial query keys scoped by user and view.
- `src/shared/lib/queryClient.ts` provides the TanStack Query client; logout clears shared cached data.
- `src/features/movements/api/movements.api.ts` handles movement CRUD and receipt storage consistency.
- `src/shared/utils/formatDateOnly.ts` prevents timezone shifts for date-only values.
- `src/routeTree.gen.ts` is generated by TanStack Router and must not be edited manually.

## Current limitations

- No automated test runner or CI pipeline is configured.
- Some database recommendations and accessibility improvements remain pending in the backlog.
- The account deletion Edge Function is implemented but not deployed by default.
- Custom categories are managed in Settings but are not yet integrated into the movement form.
- Login redirect parameters and several auth/UX improvements remain pending.
- Supabase has pending database and security hardening tasks listed in the backlog.

## License

Private project. Do not distribute without authorization.

---

# Monos Track (Español)

Monos Track es una aplicación de finanzas personales construida con React 19, TypeScript, Vite, Tailwind CSS, Supabase, TanStack Router, TanStack Query y Zustand.

Última actualización: 2026-12-05.

## Últimos cambios

- Zona protegida de la aplicación para dashboard, movimientos y configuración.
- Dashboard financiero con filtros por mes/año, tarjetas de resumen, gráficos de ingresos vs. gastos y desglose de categorías.
- Gestión de movimientos con crear, listar, ver detalle, editar y eliminar, protección frente a envíos repetidos y formato seguro de fechas.
- Caché financiera aislada por usuario y vista de la aplicación, con limpieza al cerrar sesión o eliminar la cuenta.
- Subida de comprobantes y acceso privado/firmado desde Supabase Storage.
- Página de Configuración completa:
  - nombre y apellido editables;
  - email de inicio de sesión solo lectura;
  - tema claro/oscuro persistido;
  - preferencia de arrastre automático guardada en los metadatos del usuario;
  - categorías personalizadas de ingresos y gastos con RLS;
  - cambio de contraseña con reautenticación y cierre de otras sesiones;
  - interfaz y Edge Function preparadas para eliminar la cuenta.
- Lanzador local de Supabase compatible con Windows/WSL y Linux nativo.
- Correcciones en los filtros de dashboard, carga de movimientos y límites entre años/meses.
- Dependencias parcheadas y actualizadas; ESLint 10 configurado.
- React Compiler habilitado mediante el toolchain de Vite/Babel.

> La Edge Function `delete-account` está implementada, pero aún no está desplegada. La interfaz muestra un error controlado hasta que la función esté disponible.

## Características

- Autenticación y persistencia de sesión con Supabase.
- Protección de rutas mediante guardas `beforeLoad` de TanStack Router.
- Métricas y visualizaciones con Chart.js.
- Validación de formularios con React Hook Form y Zod.
- Comprobantes opcionales en el bucket privado `receipts` de Supabase.
- Historial de movimientos respaldado por Supabase.
- Configuración de perfil, preferencias, seguridad, categorías y cuenta.
- Tema claro/oscuro persistente e interfaz responsive.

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
- Sileo
- ESLint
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
- `supabase/functions/delete-account/` — Edge Function para eliminar cuentas
- `scripts/dev-db.mjs` — lanzador multiplataforma de Supabase local

## Documentación

- [Índice de documentación](docs/README.md)
- [Auditoría de la aplicación](docs/audits/2026-11-29-app-review.md)
- [Backlog](docs/backlog.md)
- [Especificación de Configuración](docs/features/settings.md)

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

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

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `pnpm run dev` | Inicia el servidor de desarrollo de Vite |
| `pnpm run build` | Ejecuta el build de TypeScript y genera el bundle de producción |
| `pnpm run lint` | Ejecuta ESLint en todo el repositorio |
| `pnpm run preview` | Previsualiza el build de producción |
| `pnpm run db:start` | Inicia Supabase local |
| `pnpm run db:stop` | Detiene Supabase local |
| `pnpm run db:reset` | Reinicia la base de datos local |
| `pnpm run db:pull` | Obtiene cambios remotos de la base de datos |
| `pnpm run db:push` | Envía cambios locales de la base de datos |
| `pnpm run db:diff` | Compara los schemas local y remoto |
| `pnpm run db:new -- <name>` | Crea una nueva migración de Supabase |

Ayudante local multiplataforma:

```bash
pnpm run db:local
pnpm run db:local -- --reset
pnpm run db:local -- --stop
pnpm run db:local -- --help
```

El ayudante usa un directorio temporal y requiere Docker.

## Configuración de Supabase

Las migraciones incluyen recibos de movimientos, configuración del bucket privado, rutas de Storage asociadas al propietario y categorías personalizadas por usuario con RLS.

Para desplegar la función de eliminación de cuenta:

```bash
supabase login
supabase functions deploy delete-account
```

La Edge Function necesita acceso a los secretos `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`.

## Notas clave de implementación

- `src/main.tsx` crea el cliente de React Query y renderiza la aplicación.
- `src/app/RootComponent.tsx` sincroniza la sesión de Supabase y aplica el tema guardado.
- `src/shared/lib/supabase.ts` valida las variables de entorno y crea el cliente.
- `src/features/auth/store/authStore.ts` administra el estado de autenticación.
- `src/shared/lib/queryKeys.ts` define claves financieras por usuario y vista.
- `src/shared/lib/queryClient.ts` configura TanStack Query y limpia caché al cerrar sesión.
- `src/features/movements/api/movements.api.ts` maneja CRUD de movimientos y consistencia de recibos.
- `src/shared/utils/formatDateOnly.ts` evita desplazamientos de zona horaria en fechas.
- `src/routeTree.gen.ts` es generado por TanStack Router y no debe editarse manualmente.

## Limitaciones actuales

- No hay runner de tests automatizados ni pipeline de CI configurado.
- Algunas recomendaciones de base de datos y mejoras de accesibilidad siguen pendientes en el backlog.
- La Edge Function de eliminación de cuenta está implementada, pero no desplegada por defecto.
- Las categorías personalizadas se administran en Configuración, pero todavía no están integradas en el formulario de movimientos.
- Los parámetros redirect de las rutas protegidas y varias mejoras de autenticación/UX siguen pendientes.
- Supabase mantiene tareas pendientes de seguridad y endurecimiento de base de datos documentadas en el backlog.

## Licencia

Proyecto privado. No distribuir sin autorización.
