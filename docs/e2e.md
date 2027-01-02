# E2E en CI — P1-21 (plan y seguimiento)

- Estado global: `En curso` — T1–T12 `Hecho`; T13 `Pendiente`
- Última actualización: 2027-01-01
- Origen: [Backlog](backlog.md) (P1-21)
- Objetivo: automatizar los E2E de navegador con Playwright en CI sobre un Supabase local efímero, ejecutados en cada PR, con seed E2E mínimo propio y cobertura de los flujos críticos.

> Este archivo es el punto de entrada para retomar el trabajo en otra sesión. Antes de empezar, leer las decisiones, el estado de progreso y la tarea siguiente.

## Cómo continuar en otra sesión

1. Leer este archivo, en especial **Decisiones**, **Progreso** y la tarea pendiente con menor ID.
2. Comprobar el estado de git (`git status`, `git branch --show-current`) y que la tarea anterior esté fusionada en `main` (o saber desde qué rama continuar).
3. Ejecutar **una sola tarea** por sesión/PR. Al terminarla:
   - actualizar la tabla **Progreso** y la sección de la tarea con rama, commit y verificación;
   - actualizar la fecha de **Última actualización**;
   - ejecutar los checks indicados en **Reglas de trabajo**;
   - hacer commit y push a la rama de la tarea y abrir PR a `main` (o dejar el enlace de comparación si no hay `gh`).
4. Detenerse y reportar; no encadenar la siguiente tarea sin pedirlo.

## Decisiones acordadas (2026-12-26)

| Tema               | Decisión                                                                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend E2E        | Supabase local efímero en el runner de GitHub Actions (Docker + Supabase CLI), sin secretos ni proyecto remoto                                            |
| Frecuencia         | En cada PR y también en push a `main`; `workflow_dispatch` para ejecución manual                                                                          |
| Bloqueo de merge   | Job E2E separado que se ejecuta en cada PR pero **no bloquea** al inicio; tras varios PRs estables se marca como required check en GitHub                 |
| Datos              | `supabase/seed.e2e.sql` mínimo y dedicado, separado de `supabase/seed.sql` (demo local); nunca ejecutar el seed E2E en remoto                             |
| Alcance            | Núcleo (login, movimientos con/sin recibo, settings, borrar cuenta), dashboard, categorías custom, cambio de contraseña y responsive móvil                |
| Navegador          | Solo Chromium: proyecto de escritorio para todos los flujos + proyecto móvil con viewport 375×667 limitado a `*.mobile.spec.ts`                           |
| Estrategia de seed | Un usuario fijo en `seed.e2e.sql` sin datos; los specs que consumen cuenta o mutan credenciales/categorías usan un usuario desechable por test            |
| App bajo prueba    | Playwright ejecuta build de producción + `vite preview` en `127.0.0.1:5173` con las variables de `.e2e/stack.env` (sin secretos en git)                   |
| Edge Function      | `supabase functions serve delete-account --workdir "$E2E_WORKDIR"`; CLI 3.4.0 inyecta las claves en el runtime local y omite `SUPABASE_*` de `--env-file` |
| Automatización PR  | `gh` no está instalado en el entorno local; el push por SSH funciona y el PR se abre desde el enlace que devuelve GitHub                                  |

## Reglas de trabajo

- Una tarea por rama/PR a `main` (la rama está protegida: PR obligatoria y check `Lint, types, tests and build` en verde).
- Antes de cerrar cada tarea deben pasar: `pnpm run format:check`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run test:coverage` y `pnpm run build`.
- Los specs E2E viven en `e2e/` y no los ejecuta Vitest ni afectan a los umbrales de cobertura.
- El job E2E de CI es **no bloqueante** hasta T13; no tocar branch protection antes.
- No commitear `playwright-report/`, `test-results/`, `.env` ni secretos. Las claves locales se obtienen del stack Supabase E2E.
- Si Docker no está disponible en local, la verificación real de los specs se hace en el job E2E no bloqueante del PR.
- `seed.e2e.sql` es solo para local/CI; `supabase/seed.sql` sigue siendo el seed de desarrollo y no se modifica.

## Progreso

| ID  | Tarea                                            | Depende de | Estado    | Rama / commit                            | Notas                                        |
| --- | ------------------------------------------------ | ---------- | --------- | ---------------------------------------- | -------------------------------------------- |
| T1  | Andamiaje de Playwright y configuración del repo | —          | Hecho     | `main` (PR #1, merge `63638b7`)          | Fusionado; rama eliminada                    |
| T2  | `seed.e2e.sql` + script de stack Supabase E2E    | T1         | Hecho     | `main` (PR #2, merge `9967219`)          | Fusionado; rama eliminada; validado en local |
| T3  | Wiring de app + helpers + spec de auth           | T2         | Hecho     | `main` (PR #4, merge `f3ba140`)          | Fusionado; rama eliminada                    |
| T4  | Workflow CI E2E no bloqueante + artefactos       | T3         | Hecho     | `main` (PR #6, merge `1d56208`)          | Fusionado; rama eliminada; CI/E2E en verde   |
| T5  | Spec movimientos sin recibo                      | T4         | Hecho     | `main` (PR #8, merge `21ce55c`)          | Fusionado; rama eliminada; CI/E2E en verde   |
| T6  | Spec movimientos con recibo                      | T5         | Hecho     | `main` (PR #10, merge `7012589`)         | Fusionado; rama eliminada; CI/E2E en verde   |
| T7  | Spec dashboard                                   | T4         | Hecho     | `main` (PR #12, merge `bd70244`)         | Fusionado; rama eliminada; CI/E2E en verde   |
| T8  | Spec settings: perfil y preferencias             | T4         | Hecho     | `main` (PR #14, merge `9c4e14a`)         | Fusionado; rama eliminada; CI/E2E en verde   |
| T9  | Spec categorías personalizadas                   | T4         | Hecho     | `main` (PR #16, merge `33e5f8f`)         | Fusionado; rama eliminada; CI/E2E en verde   |
| T10 | Spec cambio de contraseña                        | T4         | Hecho     | `main` (PR #18, merge `5bae160`)         | Fusionado; rama eliminada; CI/E2E en verde   |
| T11 | Spec borrado de cuenta                           | T4, T10    | Hecho     | `main` (PR #20, merge `5ec8276`)         | Fusionado; rama eliminada; CI/E2E en verde   |
| T12 | Proyecto móvil Chromium 375 px                   | T5, T6, T8 | Hecho     | `chore/p1-21-t12-e2e-mobile` @ `3b84cff` | PR #22 abierto; CI/E2E en verde              |
| T13 | Docs, backlog, estabilización y required check   | Todas      | Pendiente | —                                        | Paso manual de branch protection en GitHub   |

## Detalle de tareas

### T1 — Andamiaje de Playwright y configuración del repo (`Hecho`)

- **Objetivo**: dejar Playwright instalado y configurado sin añadir aún specs reales.
- **Implementado (2026-12-26, rama `chore/p1-21-t1-playwright-setup`, commit `2bc8862`)**:
  - `@playwright/test` 1.66.1 en `devDependencies`; scripts `test:e2e` y `test:e2e:ui`.
  - `playwright.config.ts`: `testDir: './e2e'`, `baseURL` configurable por `E2E_BASE_URL` (por defecto `http://127.0.0.1:5173`), `forbidOnly` en CI, 1 reintento en CI, `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'`, reporter `list` + HTML.
  - Proyectos: `chromium` (escritorio, ignora `*.mobile.spec.ts`) y `mobile-chromium` (Pixel 5 con viewport 375×667, solo `*.mobile.spec.ts`).
  - `tsconfig.e2e.json` referenciado desde `tsconfig.json`; overrides de ESLint para `playwright.config.ts` y `e2e/**/*.ts`; `playwright-report/` y `test-results/` ignorados en git, ESLint y Prettier.
  - `e2e/.gitkeep` como placeholder hasta T3; P1-21 marcado `En curso` en `docs/backlog.md`.
- **Verificación**: `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK. Config comprobada con specs temporales (eliminados): `chromium` lista escritorio y `mobile-chromium` solo `*.mobile.spec.ts`.
- **Fix de despliegue (commit `42746fb`)**: Cloudflare Workers Builds fallaba en ramas por falta de bloque `previews` al ejecutar `npx wrangler preview`; añadido `"previews": {}` a `wrangler.jsonc` y validado con `wrangler deploy --dry-run`. Para no generar previews, desactivar **Enable Preview Builds** en Cloudflare (Branch control); no se puede configurar desde el repo.
- **Estado**: fusionado en `main` (PR #1, merge `63638b7`); rama eliminada.

### T2 — Seed E2E mínimo y stack local E2E (`Hecho`)

- **Objetivo**: base de datos efímera con datos de prueba mínimos y arrancable en local/CI.
- **Implementado (2026-12-26, rama `chore/p1-21-t2-e2e-stack`, commit `101c75e`)**:
  - `supabase/seed.e2e.sql`: usuario fijo `e2e@monos-track.test` / `E2ePassword123!` (UUID `e2e00000-0000-4000-8000-000000000001`), email confirmado, metadatos básicos y **sin movimientos ni categorías**. Solo local/CI; no se modificó `supabase/seed.sql`.
  - `scripts/e2e-stack.mjs`: workdir temporal `/tmp/monos-track-e2e`; copia `supabase/`, parchea solo la copia (`sql_paths` → `./seed.e2e.sql`, realtime desactivado, `sign_in_sign_ups` y `token_refresh` a 1000), arranca los servicios necesarios excluyendo `edge-runtime` (igual que `dev-db.mjs`), ejecuta `db reset` y escribe `.e2e/stack.env` con `E2E_WORKDIR`, `E2E_API_URL`, `E2E_PUBLISHABLE_KEY`, `E2E_SECRET_KEY`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Soporta `--stop`, `--legacy-storage` y `--help`.
  - Scripts en `package.json`: `pnpm e2e:stack:start` y `pnpm e2e:stack:stop`. `.e2e/` ignorado por git, ESLint y Prettier.
- **Verificación (local con Docker 29.10.2)**:
  - `pnpm e2e:stack:start` → migraciones aplicadas, seed E2E cargado y `.e2e/stack.env` generado con claves `sb_publishable_...`/`sb_secret_...`.
  - Login vía API (`POST /auth/v1/token?grant_type=password`): HTTP 200 con `access_token` y email `e2e@monos-track.test`.
  - REST autenticado: `movements` 0 filas y `user_categories` 0 filas.
  - `pnpm e2e:stack:stop` → contenedores detenidos, workdir `/tmp/monos-track-e2e` y `.e2e/stack.env` eliminados.
  - `format:check`, `lint`, `typecheck`, `test:coverage` y `build` OK.
- **Estado**: fusionado en `main` (PR #2, merge `9967219`); rama eliminada.
- **Nota para T4**: el stack E2E excluye `edge-runtime`; `supabase functions serve delete-account --workdir "$E2E_WORKDIR"` debe arrancar su propio contenedor (validar en T4).

### T3 — Wiring de app, helpers y spec de auth (`Hecho`)

- **Objetivo**: primera ejecución E2E real contra el stack local.
- **Implementado (2026-12-26, rama `chore/p1-21-t3-e2e-auth`, commit `0a903c5`)**:
  - `playwright.config.ts`: `webServer` ejecuta `pnpm run build` + `vite preview` en `127.0.0.1:5173` con `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` leídas de `.e2e/stack.env`; `reuseExistingServer: false` para evitar probar contra otro servidor. Si se define `E2E_BASE_URL`, no arranca servidor local.
  - `e2e/support/stack-env.ts`: lee `.e2e/stack.env` y falla con mensaje claro si falta; ninguna clave se versiona.
  - `e2e/support/auth.ts`: credenciales del usuario seed, `submitLoginForm`/`loginByUi`, helper `createDisposableUser` mediante `POST /auth/v1/signup` local y `DEFAULT_TEST_PASSWORD`.
  - `e2e/support/navigation.ts`: helper `waitForPath` con parámetros de búsqueda opcionales.
  - `e2e/auth.spec.ts`: login correcto con usuario seed, credenciales incorrectas con toast de error y ruta protegida (`/dashboard/settings`) que redirige a login y vuelve tras autenticar con un usuario desechable.
- **Verificación**: `pnpm test:e2e --project=chromium` en verde (3 tests, ~14 s) y `pnpm test:e2e` sin `--project` también en verde; `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Nota para T4**: el `webServer` de Playwright ya hace build + preview; el workflow puede dejar que Playwright lo arranque o levantar la app antes y definir `E2E_BASE_URL`.
- **Estado**: fusionado en `main` (PR #4, merge `f3ba140`); rama eliminada.

### T4 — Workflow CI E2E no bloqueante (`Hecho`)

- **Objetivo**: ejecutar los E2E en cada PR sin bloquear merges todavía.
- **Implementado (2026-12-27, rama `chore/p1-21-t4-e2e-ci`, commits `d39e49f`, `b9da3f2`)**:
  - `.github/workflows/e2e.yml` separado de `ci.yml`: se dispara con `pull_request`, `push` a `main` y `workflow_dispatch`; permisos `contents: read`, concurrencia `e2e-${{ github.ref }}` con cancelación y timeout de 30 minutos.
  - Job `Playwright E2E (non-blocking)`: checkout, pnpm 12, Node 24, `pnpm install --frozen-lockfile`, `pnpm exec playwright install --with-deps chromium`, `pnpm e2e:stack:start`, `delete-account` en background, build + `vite preview`, `pnpm exec playwright test`, logs de servicios y artefactos si falla.
  - El stack exporta sus variables a `$GITHUB_ENV`; la app se construye con `pnpm run build` y se sirve con `vite preview` en `127.0.0.1:5173`, y `E2E_BASE_URL` evita que Playwright arranque otro servidor.
  - `delete-account` se sirve con `pnpm exec supabase functions serve delete-account --workdir "$E2E_WORKDIR" --env-file /dev/null`. Validado con CLI 3.4.0: las variables `SUPABASE_*` de `--env-file` se omiten, pero el runtime local inyecta `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEYS` y `SUPABASE_SECRET_KEYS` (el handler también mantiene el fallback legacy). Un smoke test con login del usuario seed y frase incorrecta exige HTTP 400 y confirma que la configuración está completa.
  - En caso de fallo se suben los artefactos `playwright-report` (`playwright-report/`) y `playwright-test-results` (`test-results/`) con `if-no-files-found: ignore`, además de mostrar los logs de `delete-account` y de la preview.
  - Sin cambios en `.github/workflows/ci.yml` ni en branch protection; el job no será required hasta T13.
- **Verificación local (2026-12-27)**: simulación completa del flujo con Docker 29.10.2: smoke de `delete-account` HTTP 400, build y preview OK, 3 specs de auth en verde en 9,2 s; duración total de la simulación 2m28s (incluye arranque del stack). `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2026-12-27, PR #6)**: `Lint, types, tests and build` en verde (1m31s); job `Playwright E2E (non-blocking)` en verde (1m43s). Tras el merge, push a `main`: CI y E2E en verde (E2E 1m50s); `.github/workflows/ci.yml` sin cambios.
- **Estado**: fusionado en `main` (PR #6, merge `1d56208`); rama eliminada.

### T5 — Spec movimientos sin recibo (`Hecho`)

- **Objetivo**: cubrir el alta, edición y borrado de movimientos sin recibo con usuarios aislados.
- **Implementado (2026-12-27, rama `chore/p1-21-t5-e2e-movements`, commits `2003076`, `1dac860`)**:
  - `e2e/movements.spec.ts` con 4 casos: alta de gasto e ingreso sin recibo con persistencia tras recargar, edición de importe/categoría/fecha con comprobación tras recargar y borrado comprobando importe, tipo, categoría y fecha en el modal.
  - Cada test crea su propio usuario desechable con `createDisposableUser`, inicia sesión por UI y navega a `/dashboard/movements`; los datos quedan aislados y el spec es repetible en local/CI sin limpieza adicional.
  - Aserciones sobre la tabla de escritorio, filas por descripción y modales por rol/nombre accesible; no hizo falta helper de datos por API.
- **Verificación local (2026-12-27)**: `pnpm exec playwright test e2e/movements.spec.ts --project=chromium` en verde (4 tests, 21,5 s con build + preview); suite completa `pnpm test:e2e` en verde (7 tests, 26,3 s). `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2026-12-27, PR #8)**: `Lint, types, tests and build` en verde (58s); job `Playwright E2E (non-blocking)` en verde (2m02s). Tras el merge, push a `main`: CI (1m08s) y E2E (1m57s) en verde.
- **Estado**: fusionado en `main` (PR #8, merge `21ce55c`); rama eliminada.

### T6 — Spec movimientos con recibo (`Hecho`)

- **Objetivo**: cubrir movimientos con recibo y su integración con Supabase Storage.
- **Implementado (2026-12-27, rama `chore/p1-21-t6-e2e-receipts`, commits `32465f7`, `75086f5`)**:
  - `e2e/fixtures/receipt.png`: PNG válido pequeño (32×32) usado como recibo en los tests.
  - `e2e/movements.spec.ts`: bloque `Movimientos con recibo` con 4 casos: alta con recibo y previsualización del archivo, detalle con imagen firmada (URL firmada del usuario y carga real de la imagen), edición conservando el recibo (aviso de recibo existente, recarga y detalle posterior) y borrado con recibo comprobando el modal y que la URL firmada del archivo deja de responder tras eliminar.
  - Usuarios desechables por test; los helpers del spec adjuntan el fixture y validan la imagen firmada.
- **Verificación local (2026-12-27)**: `pnpm exec playwright test e2e/movements.spec.ts --project=chromium` en verde (8 tests, 30,0 s con build + preview); suite completa `pnpm test:e2e` en verde (11 tests, 33,6 s). `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2026-12-27, PR #10)**: `Lint, types, tests and build` en verde (1m27s); job `Playwright E2E (non-blocking)` en verde (2m42s). Tras el merge, push a `main`: CI (1m08s) y E2E (2m02s) en verde.
- **Estado**: fusionado en `main` (PR #10, merge `7012589`); rama eliminada.

### T7 — Spec dashboard (`Hecho`)

- **Objetivo**: cubrir el resumen, los gráficos, los filtros y el estado vacío del dashboard con datos aislados por usuario.
- **Implementado (2026-12-28, rama `chore/p1-21-t7-e2e-dashboard`, commits `b029d6a`, `2fbb965`)**:
  - `e2e/support/movements.ts`: helper `seedMovements` que inserta movimientos por API REST local usando el token del usuario desechable; `createDisposableUser` ahora devuelve `accessToken`.
  - `e2e/dashboard.spec.ts` con 3 casos: estado vacío para usuario sin movimientos (tarjetas en `$0.00`, mensajes de periodo sin gastos, filtros por defecto y gráfico de barras), resumen con datos del mes actual (tarjetas, tendencias, gráfico de dona con leyenda y porcentajes, Top 5 con comparativa y ambos canvases renderizados, más recarga) y filtros por mes/año (mes anterior, mismo mes del año anterior, vista anual `Escoge un mes` y estado `Escoger un año`).
  - Fechas y periodos se calculan relativos al día actual; los usuarios desechables aíslan los datos de cada test.
- **Verificación local (2026-12-28)**: `pnpm exec playwright test e2e/dashboard.spec.ts --project=chromium` en verde (3 tests, 31,1 s con build + preview); suite completa `pnpm test:e2e` en verde (14 tests, 33,2 s). `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2026-12-28, PR #12)**: `Lint, types, tests and build` en verde (1m22s); job `Playwright E2E (non-blocking)` en verde (2m49s). Tras el merge, push a `main`: CI (56s) y E2E (1m57s) en verde.
- **Estado**: fusionado en `main` (PR #12, merge `bd70244`); rama eliminada.

### T8 — Spec settings: perfil y preferencias (`Hecho`)

- **Objetivo**: cubrir perfil, tema y arrastre automático de balance en ajustes con usuarios desechables.
- **Implementado (2026-12-28, rama `chore/p1-21-t8-e2e-settings`, commits `d89bce4`, `29c1ac4`)**:
  - `e2e/settings-profile.spec.ts` con 3 casos y un usuario desechable por test:
    - Perfil: comprueba email de solo lectura (`readonly`, `aria-readonly`, no editable y texto de ayuda), guarda nombre y apellido con toast de éxito, verifica el nombre actualizado en la cabecera del dashboard (`Bienvenido, ...`), recarga y comprueba persistencia, y confirma los valores al volver a ajustes.
    - Tema: alterna claro → oscuro → claro, verifica `aria-pressed` y la clase `dark` en `<html>`, y recarga tras cada cambio para confirmar la persistencia.
    - Auto-balance: comprueba el badge `Próximamente`, guarda el switch con toast de éxito y recarga para verificar que permanece activado.
- **Verificación local (2026-12-28)**: `pnpm exec playwright test e2e/settings-profile.spec.ts --project=chromium` en verde (3 tests, 16,6 s con build + preview); suite completa `pnpm test:e2e` en verde (17 tests, 41,5 s). `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2026-12-28, PR #14)**: `Lint, types, tests and build` en verde (1m15s); job `Playwright E2E (non-blocking)` en verde (2m05s). Tras el merge, push a `main`: CI (1m28s) y E2E (2m04s) en verde.
- **Estado**: fusionado en `main` (PR #14, merge `9c4e14a`); rama eliminada.

### T9 — Spec categorías personalizadas (`Hecho`)

- **Objetivo**: cubrir CRUD, archivado e integración de categorías personalizadas con movimientos y dashboard usando usuarios desechables.
- **Implementado (2026-12-29, rama `chore/p1-21-t9-e2e-custom-categories`, commits `89475ec`, `024c07c`)**:
  - `e2e/custom-categories.spec.ts` con 3 casos y un usuario desechable por test (no requirió partir en T9a/T9b):
    - Gastos: crea “Veterinaria” con emoji 🐾 mediante el selector (buscador y `gridcell` accesible), verifica slug y persistencia; comprueba que el emoji usado aparece deshabilitado como `paw prints (ya está en uso)` y que enviar sin emoji muestra `Elige un emoji para la categoría`; crea “Clases de música” con 🎸; edita “Veterinaria” a “Clínica Veterinaria” con 🦴 (bloquea 🎸 en uso), conserva el slug `veterinaria` y recarga para confirmar persistencia.
    - Ingresos: crea “Alquileres” sin selector de emoji, recarga y persiste; registra un movimiento con esa categoría (opción `Alquileres`) y comprueba fila y recarga.
    - Archivado e histórico: crea un gasto “🐾 Perros”, registra un movimiento con esa categoría, la archiva desde ajustes (modal, toast y sección `Archivadas (1)` sin acciones, persistente tras recargar); el movimiento histórico conserva “🐾 Perros” en tabla y detalle; el formulario de nuevo gasto excluye la categoría archivada mientras el modal de edición conserva la opción actual; el dashboard mantiene el gasto, la leyenda de la dona y “Top 5 - Mayores Gastos” con emoji y nombre.
- **Verificación local (2026-12-29)**: `pnpm exec playwright test e2e/custom-categories.spec.ts --project=chromium` en verde (3 tests, 16,1 s); suite completa `pnpm test:e2e` en verde (20 tests, 48,0 s). `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2026-12-29, PR #16)**: `Lint, types, tests and build` en verde (1m24s); job `Playwright E2E (non-blocking)` en verde (2m57s). Tras el merge, push a `main`: CI (1m36s) y E2E (2m13s) en verde.
- **Estado**: fusionado en `main` (PR #16, merge `33e5f8f`); rama eliminada.

### T10 — Spec cambio de contraseña (`Hecho`)

- **Objetivo**: cubrir las validaciones, el cambio de contraseña y el posterior inicio de sesión con la nueva usando un usuario desechable.
- **Implementado (2026-12-30, rama `chore/p1-21-t10-e2e-security`, commits `3d3d86d`, `08a8b54`)**:
  - `e2e/security.spec.ts` con 2 casos y un usuario desechable por test:
    - Validaciones: nueva contraseña débil y confirmación distinta muestran los errores de política y coincidencia sin éxito; contraseña actual incorrecta muestra `La contraseña actual es incorrecta` (`aria-invalid="true"`), mantiene el botón habilitado y no muestra toast de éxito.
    - Cambio y sesión: cambia la contraseña desde ajustes con toast `Contraseña actualizada` y cierre de otras sesiones, comprueba que se limpian los campos, cierra sesión por UI y verifica que el login con la contraseña antigua falla (`Correo o contraseña incorrectos.`) y con la nueva entra al dashboard.
- **Verificación local (2026-12-30)**: `pnpm exec playwright test e2e/security.spec.ts --project=chromium` en verde (2 tests, 31,2 s con build + preview); suite completa `pnpm test:e2e` en verde (22 tests, 56,0 s). `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2026-12-30, PR #18)**: `Lint, types, tests and build` en verde (1m40s); job `Playwright E2E (non-blocking)` en verde (2m32s). Tras el merge, push a `main`: CI (1m24s) y E2E (2m26s) en verde.
- **Estado**: fusionado en `main` (PR #18, merge `5bae160`); rama eliminada.

### T11 — Spec borrado de cuenta (`Hecho`)

- **Objetivo**: cubrir el rechazo de frases incorrectas, el borrado efectivo de la cuenta con datos propios, la redirección y el bloqueo del login posterior usando usuarios desechables.
- **Implementado (2026-12-31, rama `chore/p1-21-t11-e2e-delete-account`, commit `cfd929b`)**:
  - `e2e/delete-account.spec.ts` con 2 casos y un usuario desechable por test; cada usuario tiene un movimiento, una categoría personalizada y un recibo propios creados por REST/Storage locales.
  - Frase incorrecta: la Edge Function local `delete-account` responde HTTP 400 (`Frase de confirmación inválida`) y la cuenta, el login y los datos propios siguen intactos; en UI el modal muestra la frase exacta, mantiene `Eliminar mi cuenta` deshabilitado con frase incorrecta o distinta capitalización, no muestra éxito y al cancelar conserva la sesión y los datos.
  - Frase correcta: el botón se habilita solo con la frase exacta, elimina la cuenta y sus datos (movimientos, categoría y recibo en Storage verificados con la clave secreta local), muestra el toast `Cuenta eliminada` con limpieza completa, redirige a `/`, cierra sesión y el login posterior con las credenciales borradas falla con `Correo o contraseña incorrectos.`.
- **Verificación local (2026-12-31)**: Edge Function servida en local con `supabase functions serve delete-account --workdir "$E2E_WORKDIR" --env-file /dev/null`; `pnpm exec playwright test e2e/delete-account.spec.ts --project=chromium` en verde (2 tests, 38,8 s con build + preview); suite completa `pnpm test:e2e` en verde (24 tests, 59,2 s). `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2026-12-31, PR #20)**: `Lint, types, tests and build` en verde (1m11s); job `Playwright E2E (non-blocking)` en verde (2m38s). Tras el merge, push a `main`: CI (1m13s) y E2E (1m51s) en verde.
- **Estado**: fusionado en `main` (PR #20, merge `5ec8276`); rama eliminada.

### T12 — Proyecto móvil Chromium 375 px (`Hecho`)

- **Objetivo**: cubrir login, menú móvil (abrir/cerrar/Escape), alta/edición/borrado de movimiento y ausencia de scroll horizontal en el proyecto `mobile-chromium` con viewport 375×667.
- **Implementado (2027-01-01, rama `chore/p1-21-t12-e2e-mobile`, commit `2aa550d`)**:
  - `e2e/mobile-flows.mobile.spec.ts` (coincide con `**/*.mobile.spec.ts`: excluido del proyecto `chromium` y ejecutado en `mobile-chromium`) con 4 casos y un usuario desechable por test:
    - Login desde `/login` hasta el dashboard sin scroll horizontal.
    - Menú móvil: estado inicial oculto, apertura con `aria-expanded`, enlaces visibles y bloqueo `no-scroll`, cierre con el botón y con `Escape`, y restauración del scroll.
    - Alta, edición y borrado de un gasto en la vista móvil de tarjetas: toast, importe/fecha/descripción, tabla de escritorio oculta, modal de edición, persistencia tras recargar, modal de borrado y estado vacío persistente.
    - Ausencia de scroll horizontal (`scrollWidth <= 375 px`) en inicio, login, dashboard con datos y gráfico, movimientos con descripción larga y ajustes, navegando mediante el menú móvil.
  - Sin cambios en `playwright.config.ts` ni en `.github/workflows/ci.yml` (el proyecto móvil ya estaba definido desde T1 y el job E2E sigue siendo no bloqueante).
  - Fix de estabilidad en `.github/workflows/e2e.yml` (commit `3b84cff`): paso `Reserve Supabase host ports` que ejecuta `sudo sysctl -w net.ipv4.ip_local_reserved_ports=54320-54329` antes de levantar el stack, para evitar que una conexión saliente del runner ocupe un puerto fijo de Supabase dentro del rango efímero de Linux (`32768-60999`).
- **Verificación local (2027-01-01)**:
  - `pnpm exec playwright test e2e/mobile-flows.mobile.spec.ts --project=mobile-chromium` en verde (4 tests, 21,3 s con build + preview).
  - Edge Function `delete-account` servida en local y suite completa `pnpm test:e2e` en verde (28 tests: 24 `chromium` + 4 `mobile-chromium`, 1,1 min en Playwright, ~67 s incluyendo build + preview).
  - `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2027-01-01, PR #22)**:
  - Run inicial (`cc5e574`): `Lint, types, tests and build` en verde; `Playwright E2E (non-blocking)` falló al iniciar el stack de Supabase por colisión de puertos en el runner.
  - Tras el fix `3b84cff`: `Lint, types, tests and build` en verde (1m32s) y `Playwright E2E (non-blocking)` en verde (2m04s; job 2m01s) con los 28 tests, incluidos los 4 de `mobile-chromium`.
- **Estado**: PR #22 abierto con CI y E2E en verde; pendiente de merge.

### T13 — Docs, backlog, estabilización y required check (`Pendiente`)

- **Entregables**:
  - Convertir este archivo en la documentación final de E2E (stack local, comandos, seed E2E, depuración con trazas, diferencias con `seed.sql`).
  - Actualizar README (EN/ES), `AGENTS.md` y `docs/backlog.md`.
  - Revisar duración/flakiness del job; opcional cachear navegadores de Playwright si es lento.
  - Tras varios PRs con el job E2E en verde estable, añadir el check E2E como **required** en branch protection (paso manual en GitHub) y pasar P1-21 a `Hecho`.
- **Verificación**: suite completa en local/CI y todos los checks en verde.

## Pendientes relacionados

- **P2-31 (nuevo, en `docs/backlog.md`)**: corregir `node-domexception@1.0.0` deprecado detectado con `pnpm audit deprecations` al añadir Playwright; viene de `wrangler > cloudflare > formdata-node`, no de Playwright. Dejarlo para después; no bloquea CI.
- **Cloudflare (manual)**: si no se quieren previews por rama, desactivar **Enable Preview Builds** en Cloudflare (Settings → Build → Branch control); no se puede configurar desde el repo.
- **P1-21**: marcar el check E2E como required solo cuando esté estable (T13).

## Entorno y notas útiles

- Fecha de inicio del plan: 2026-12-26. Node `v24.21.0`, pnpm `12.26.0`, Playwright `@playwright/test` 1.66.1.
- `gh` no está instalado; el remoto es SSH (`git@github.com:bryanquille/monos-track.git`). Tras `git push -u origin HEAD`, GitHub imprime el enlace para crear el PR.
- Playwright valida `.e2e/stack.env` al cargar la configuración: arrancar `pnpm e2e:stack:start` antes de `pnpm test:e2e` (incluido `--list`). En local hace falta `pnpm exec playwright install chromium` una vez.
- `pnpm audit deprecations` reporta 1 paquete deprecado (`node-domexception` vía `wrangler`), registrado como P2-31.
- Docker 29.10.2 validado en local el 2026-12-26; `pnpm e2e:stack:start` requiere Docker y deja el stack en `/tmp/monos-track-e2e`.
- En CI, el workflow E2E reserva los puertos `54320-54329` (`net.ipv4.ip_local_reserved_ports`) antes de arrancar Supabase para evitar colisiones con conexiones salientes efímeras del runner.
