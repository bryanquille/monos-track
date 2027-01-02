# E2E con Playwright en CI — P1-21

- Estado: `Hecho` — T1–T13 completados
- Última actualización: 2027-01-01
- Origen: [Backlog](backlog.md) (P1-21)
- Workflow: [.github/workflows/e2e.yml](../.github/workflows/e2e.yml)
- Configuración: [playwright.config.ts](../playwright.config.ts)

Guía de la suite E2E de navegador de Monos Track. Playwright ejecuta Chromium de escritorio y un proyecto móvil de 375×667 contra un Supabase local efímero, con un seed E2E mínimo y usuarios desechables por test. No usa secretos ni datos del proyecto remoto.

## Resumen

- **28 tests E2E en 8 specs**: 24 de escritorio (`chromium`) y 4 móviles (`mobile-chromium`).
- **CI**: job `Playwright E2E` en cada PR, push a `main` y `workflow_dispatch`; required check en branch protection de `main` junto a `Lint, types, tests and build`.
- **Stack**: Supabase local efímero con Docker + Supabase CLI en un workdir temporal, seed `supabase/seed.e2e.sql`.
- **App**: build de producción + `vite preview` en `127.0.0.1:5173`.
- **Duración**: ~2m20s de media en CI (runs recientes 2m00–2m40s; CI ~1m) y ~64s en local con build + preview.

## Inicio rápido local

Requisitos:

- Node >=22.19 (CI usa Node 24), pnpm 12 y Docker.
- Dependencias y Chromium:

```bash
pnpm install
pnpm exec playwright install chromium
```

En Linux sin dependencias del sistema: `pnpm exec playwright install --with-deps chromium`.

1. Arrancar el stack E2E:

```bash
pnpm e2e:stack:start
```

Genera `.e2e/stack.env` (ignorado por git) y deja Supabase en los puertos locales habituales (API 54321, DB 54322). No ejecutar a la vez que `pnpm db:local` ni `pnpm db:start`.

2. Servir la Edge Function `delete-account` en otra terminal (necesaria para la suite completa):

```bash
pnpm exec supabase functions serve delete-account \
  --workdir /tmp/monos-track-e2e \
  --env-file /dev/null
```

En Linux/macOS/WSL el workdir es `/tmp/monos-track-e2e`; si `os.tmpdir()` es otro, usa el valor `E2E_WORKDIR` de `.e2e/stack.env`. La CLI 3.4.0 ignora `SUPABASE_*` en `--env-file`, pero el runtime local inyecta `SUPABASE_URL` y las claves publishable/secret (el handler admite también las variables legacy).

3. Lanzar Playwright:

```bash
pnpm test:e2e
```

Playwright lee `.e2e/stack.env` al cargar la configuración y, si `E2E_BASE_URL` no está definido, ejecuta `pnpm run build && pnpm exec vite preview --host 127.0.0.1 --port 5173 --strictPort` antes de los tests. Los specs que no son `delete-account.spec.ts` no necesitan la Edge Function.

4. Parar el entorno: `Ctrl+C` en la función y `pnpm e2e:stack:stop`, que detiene los contenedores y elimina el workdir temporal y `.e2e/stack.env`.

> La preview usa el puerto 5173 con `strictPort` y `reuseExistingServer: false`; para ejecutar E2E no debe haber otro servidor de desarrollo o preview ocupando ese puerto.

## Comandos

| Comando                                                                               | Uso                                                                      |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `pnpm e2e:stack:start`                                                                | Arranca el Supabase local E2E y escribe `.e2e/stack.env`                 |
| `pnpm e2e:stack:stop`                                                                 | Detiene el stack E2E y limpia workdir y `.e2e/stack.env`                 |
| `pnpm test:e2e`                                                                       | Ejecuta la suite completa (ambos proyectos; build + preview automáticos) |
| `pnpm exec playwright test e2e/auth.spec.ts --project=chromium`                       | Ejecuta un spec concreto de escritorio                                   |
| `pnpm exec playwright test e2e/mobile-flows.mobile.spec.ts --project=mobile-chromium` | Ejecuta el spec móvil                                                    |
| `pnpm test:e2e:ui`                                                                    | Abre el modo UI interactivo de Playwright                                |
| `pnpm exec playwright test --project=chromium --headed`                               | Ejecuta el proyecto de escritorio con navegador visible                  |
| `pnpm exec playwright test --debug`                                                   | Abre el inspector de Playwright                                          |
| `pnpm exec playwright test e2e/auth.spec.ts --trace on`                               | Fuerza la captura de traza en local                                      |
| `pnpm exec playwright test --list`                                                    | Lista los tests sin ejecutarlos (también requiere `.e2e/stack.env`)      |
| `pnpm exec playwright show-report`                                                    | Abre el informe HTML local de la última ejecución                        |
| `pnpm exec playwright show-trace test-results/<test>/trace.zip`                       | Abre una traza en el Trace Viewer                                        |

Todas las órdenes de Playwright cargan `playwright.config.ts` y, por tanto, exigen que `.e2e/stack.env` exista: arranca antes el stack E2E aunque solo quieras listar tests.

## Cobertura de specs

| Spec                              | Proyecto          | Tests | Qué cubre                                                                                                                                                                                     |
| --------------------------------- | ----------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `e2e/auth.spec.ts`                | `chromium`        | 3     | Login con usuario seed, credenciales incorrectas y redirección de ruta protegida con vuelta tras autenticar.                                                                                  |
| `e2e/movements.spec.ts`           | `chromium`        | 8     | Alta, edición y borrado de gastos e ingresos sin recibo; alta con recibo, detalle con URL firmada, edición conservando recibo y borrado con limpieza en Storage.                              |
| `e2e/dashboard.spec.ts`           | `chromium`        | 3     | Estado vacío, resumen del mes con tarjetas/gráficos/Top 5 y filtros por mes, año y vistas anual o sin año.                                                                                    |
| `e2e/settings-profile.spec.ts`    | `chromium`        | 3     | Email de solo lectura y persistencia de perfil, tema claro/oscuro y arrastre automático con badge `Próximamente`.                                                                             |
| `e2e/custom-categories.spec.ts`   | `chromium`        | 3     | Categoría de gasto con emoji, duplicados y edición; categoría de ingreso usada en un movimiento; archivado con histórico y exclusión de movimientos nuevos.                                   |
| `e2e/security.spec.ts`            | `chromium`        | 2     | Validaciones de cambio de contraseña; cambio efectivo, cierre de sesión y login con contraseña antigua/nueva.                                                                                 |
| `e2e/delete-account.spec.ts`      | `chromium`        | 2     | Frase incorrecta rechazada en cliente y servidor sin borrar datos; frase correcta elimina cuenta, movimientos, categoría y recibo, redirige e impide el login posterior.                      |
| `e2e/mobile-flows.mobile.spec.ts` | `mobile-chromium` | 4     | Login móvil, menú móvil (abrir/cerrar/Escape y bloqueo de scroll), CRUD de movimiento en tarjetas móviles y ausencia de scroll horizontal en inicio, login, dashboard, movimientos y ajustes. |

Total: **28 tests** (24 de escritorio + 4 móviles).

### Helpers y fixtures

- `e2e/support/auth.ts`: `SEED_USER`, `submitLoginForm`, `loginByUi` y `createDisposableUser` (signup local con email aleatorio y sesión devuelta).
- `e2e/support/movements.ts`: `seedMovements`, que inserta movimientos por la API REST local (PostgREST) con el token del usuario y respetando RLS.
- `e2e/support/navigation.ts`: `waitForPath`, espera de navegación por ruta y query opcional sin tiempos fijos.
- `e2e/support/stack-env.ts`: lee `.e2e/stack.env` y falla con un mensaje claro si falta.
- `e2e/fixtures/receipt.png`: PNG pequeño válido usado como recibo en los tests de Storage.

## Stack local y datos de prueba

### `scripts/e2e-stack.mjs`

- Usa un workdir temporal (`os.tmpdir()/monos-track-e2e`; en Linux `/tmp/monos-track-e2e`) y copia `supabase/` sin modificar `supabase/config.jsonc` ni `supabase/seed.sql` del repo.
- Parchea solo la copia: `sql_paths` apunta a `./seed.e2e.sql`, realtime se desactiva, `sign_in_sign_ups` y `token_refresh` se amplían a 1000 y se conservan las versiones de CLI de `supabase/.temp` si existen.
- Arranca un subconjunto de Supabase excluyendo `realtime,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor`; ejecuta `db reset` con migraciones y seed; escribe `.e2e/stack.env` con `E2E_WORKDIR`, `E2E_API_URL`, `E2E_PUBLISHABLE_KEY`, `E2E_SECRET_KEY`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
- `edge-runtime` queda excluido: por eso `delete-account` se sirve aparte en local y en CI.
- En Windows/WSL usa automáticamente storage `v1.80.0` y la migración `revoke-grants-to-unused-operations` por el problema de Alpine/Node 26; `--legacy-storage` fuerza ese modo. `--stop` detiene y limpia; `--help` muestra las opciones.
- `.e2e/` está ignorado por git, ESLint y Prettier. Nunca commitear `.e2e/stack.env`, claves locales, `playwright-report/` ni `test-results/`.

### `supabase/seed.e2e.sql` frente a `supabase/seed.sql`

| Aspecto      | `supabase/seed.e2e.sql` (E2E)                                                            | `supabase/seed.sql` (demo local)                                                               |
| ------------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Propósito    | Datos mínimos para local/CI                                                              | Datos de demostración para desarrollo local                                                    |
| Stack        | `pnpm e2e:stack:start`                                                                   | `pnpm db:local` o reset del stack local                                                        |
| Usuario fijo | `e2e@monos-track.test` / `E2ePassword123!` (UUID `e2e00000-0000-4000-8000-000000000001`) | `demo@monos-track.dev` / `MonosDemo123!` (UUID `11111111-1111-4111-8111-111111111111`)         |
| Datos        | Sin movimientos ni categorías personalizadas (permite probar estados vacíos)             | 3 categorías personalizadas (una archivada) y 12 movimientos (6 actuales + 6 del mes anterior) |
| Uso remoto   | Nunca ejecutar en remoto                                                                 | Nunca ejecutar en remoto                                                                       |

- El usuario fijo de `seed.e2e.sql` solo se usa para login básico y el smoke test de CI; los tests que crean o mutan datos usan `createDisposableUser` (signup local con email `e2e-<uuid>@monos-track.test`, contraseña `E2ePassword123!`, confirmación desactivada en la config local) y reciben `id` y `accessToken`.
- `seedMovements` y los tests de `delete-account` preparan datos con la API local usando el token del propio usuario; cada test queda aislado y es repetible sin limpieza manual porque el stack se recrea al arrancar.
- Los E2E no leen `.env`, no usan el proyecto remoto ni secretos remotos; la app se construye con las variables locales de `.e2e/stack.env`.

## CI (`e2e.yml`)

- **Disparadores**: `pull_request`, `push` a `main` y `workflow_dispatch`.
- **Permisos y concurrencia**: `contents: read`; grupo `e2e-${{ github.ref }}` con cancelación en curso; `timeout-minutes: 30`.
- **Job**: `Playwright E2E` en `ubuntu-latest` (el antiguo nombre `Playwright E2E (non-blocking)` se renombró en T13; el required check de branch protection debe usar el nombre nuevo).
- **Pasos**:
  1. Reserva de puertos `54320-54329` con `sudo sysctl -w net.ipv4.ip_local_reserved_ports=54320-54329` para evitar que conexiones salientes efímeras del runner ocupen un puerto fijo de Supabase.
  2. Checkout, pnpm 12, Node 24 con caché de pnpm, `pnpm install --frozen-lockfile` y `pnpm exec playwright install --with-deps chromium`.
  3. `pnpm e2e:stack:start` y exportación de las variables de `.e2e/stack.env` a `$GITHUB_ENV`, incluido `E2E_BASE_URL=http://127.0.0.1:5173`.
  4. Servicio de `delete-account` en background con espera activa y smoke test: login con el usuario seed y frase incorrecta que debe responder HTTP 400 con `Frase de confirmación inválida`.
  5. `pnpm run build` y arranque de `vite preview` en `127.0.0.1:5173` con `--strictPort`; con `E2E_BASE_URL` definido, Playwright no levanta su propio servidor.
  6. `pnpm exec playwright test`.
  7. En caso de fallo: muestra los logs de `delete-account` y de la preview y sube los artefactos `playwright-report` y `playwright-test-results` con retención de 7 días.
- **Branch protection**: `main` exige pull request y los checks `Lint, types, tests and build` (`.github/workflows/ci.yml`) y `Playwright E2E` en verde; no requiere aprobaciones para trabajar en solitario. El required check `Playwright E2E` se configuró manualmente en GitHub (Settings → Branches/Rules) al cerrar T13.

### Estabilidad y duración

- **Histórico T4–T12 (revisión 2027-01-01)**: 38 ejecuciones del workflow E2E, 37 en verde y 1 fallo. El único fallo fue el run inicial de T12 (`cc5e574`), por colisión de puertos al iniciar Supabase; se corrigió con la reserva de puertos `54320-54329` (`3b84cff`). Desde el fix, las 5 ejecuciones siguientes (PR de T12, PR de limpieza y pushes a `main`) fueron verdes.
- **Duración**: media ~140s (2m20s) en ejecuciones exitosas; runs recientes 118–160s. Ejemplo de desglose en `main`: Chromium ~21s, stack Supabase ~55s, servir y verificar `delete-account` ~13s, build ~9s y tests ~31s.
- **Decisión sobre caché de navegadores**: no se cachea Chromium. La instalación ronda los 20s y el job completo queda en ~2,5 min con timeout de 30 min; añadir una caché de navegadores aportaría poco ahorro y más mantenimiento/riesgo de caché obsoleta. Revisar si el job crece de forma notable.
- **CI check**: `Lint, types, tests and build` tarda ~1 min.

## Depuración y trazas

- Configuración (`playwright.config.ts`): `forbidOnly` en CI, 1 reintento en CI (`retries: 0` en local), `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'` y `video: 'retain-on-failure'`; reporter `list` + HTML.
- **En local** los fallos dejan capturas y vídeo en `test-results/` y el informe en `playwright-report/`. Como en local no hay reintentos, la traza no se genera por defecto: fuerza `--trace on` (o `--trace retain-on-failure`) para conservarla.
- **En CI** el primer intento fallido se reintenta con traza; si el job falla, descarga los artefactos `playwright-report` y `playwright-test-results` desde la ejecución de GitHub Actions (7 días de retención). El paso `Show service logs on failure` imprime además los logs de `delete-account` y de la preview.
- **Ver una traza**: `pnpm exec playwright show-trace <ruta>/trace.zip` o arrastrando el `.zip` al Trace Viewer; el informe HTML se abre con `pnpm exec playwright show-report`.
- **Iterar un fallo**: `pnpm exec playwright test <spec> --last-failed`, `--workers=1`, `--headed`, `--debug` o `pnpm test:e2e:ui`.

### Problemas frecuentes

| Síntoma                                   | Causa / solución                                                                                           |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `No se encontró .e2e/stack.env...`        | Arranca `pnpm e2e:stack:start` antes de cualquier orden de Playwright (incluido `--list`).                 |
| `delete-account` responde 404 o falla     | La Edge Function no está servida en local; ejecuta el comando de `functions serve delete-account`.         |
| `address already in use` en 54321/54322   | Otro Supabase local (`db:local`/`db:start`) o contenedor usa los puertos; detenlo. En CI están reservados. |
| Falta Chromium o dependencias del sistema | `pnpm exec playwright install chromium` (o `--with-deps chromium` en Linux).                               |
| `Port 5173 is already in use`             | Hay un `dev`/`preview` ocupando el puerto; detenlo antes de lanzar Playwright (`strictPort`).              |
| Fallo de storage en Windows/WSL           | Se activa automáticamente el modo legacy; usar `--legacy-storage` si hace falta forzarlo.                  |
| Docker no disponible en local             | La verificación real se hace en el job `Playwright E2E` del PR y se descargan los artefactos si falla.     |

## Estructura de archivos

- `playwright.config.ts`: proyectos `chromium` (ignora `**/*.mobile.spec.ts`) y `mobile-chromium` (solo `**/*.mobile.spec.ts`, Pixel 5 con viewport 375×667), `webServer`, reintentos, trazas, capturas, vídeo y reporters.
- `e2e/*.spec.ts` y `e2e/mobile-flows.mobile.spec.ts`: specs E2E; `e2e/support/` helpers; `e2e/fixtures/receipt.png` fixture de recibo.
- `scripts/e2e-stack.mjs` y `supabase/seed.e2e.sql`: stack local efímero y seed E2E mínimo.
- `supabase/seed.sql`: seed demo de desarrollo, no usado por E2E.
- `.github/workflows/e2e.yml`: workflow E2E; `.github/workflows/ci.yml`: formato, lint, tipos, tests, cobertura y build.
- `tsconfig.e2e.json` y overrides de ESLint para `playwright.config.ts` y `e2e/**/*.ts`.
- `vitest.config.ts` no incluye `e2e/`: los specs E2E no afectan a la cobertura de Vitest.
- Ignorados por git: `.e2e/`, `playwright-report/` y `test-results/`.

## Historial de implantación (T1–T13)

| ID  | Tarea                                            | Referencia en `main`             |
| --- | ------------------------------------------------ | -------------------------------- |
| T1  | Andamiaje de Playwright y configuración del repo | PR #1, merge `63638b7`           |
| T2  | `seed.e2e.sql` + script de stack Supabase E2E    | PR #2, merge `9967219`           |
| T3  | Wiring de app + helpers + spec de auth           | PR #4, merge `f3ba140`           |
| T4  | Workflow CI E2E no bloqueante + artefactos       | PR #6, merge `1d56208`           |
| T5  | Spec movimientos sin recibo                      | PR #8, merge `21ce55c`           |
| T6  | Spec movimientos con recibo                      | PR #10, merge `7012589`          |
| T7  | Spec dashboard                                   | PR #12, merge `bd70244`          |
| T8  | Spec settings: perfil y preferencias             | PR #14, merge `9c4e14a`          |
| T9  | Spec categorías personalizadas                   | PR #16, merge `33e5f8f`          |
| T10 | Spec cambio de contraseña                        | PR #18, merge `5bae160`          |
| T11 | Spec borrado de cuenta                           | PR #20, merge `5ec8276`          |
| T12 | Proyecto móvil Chromium 375 px + puertos CI      | PR #22, merge `c2a7729`          |
| T13 | Docs finales, estabilización y required check    | `main` (PR #24, merge `4d08a11`) |

### T13 — Cierre y required check (`Hecho`)

- **Implementado (2027-01-01, rama `chore/p1-21-t13-e2e-final`, PR #24)**:
  - `docs/e2e.md` convertido en la guía final de E2E (stack local, comandos, seed E2E frente a `seed.sql`, CI, estabilidad, depuración con trazas y problemas frecuentes).
  - README (inglés/español), `AGENTS.md`, `docs/README.md` y `docs/backlog.md` actualizados; P1-21 pasa a `Hecho`.
  - `.github/workflows/e2e.yml`: job renombrado de `Playwright E2E (non-blocking)` a `Playwright E2E`; sin cambios de pasos ni de `ci.yml`. Revisión de duración y flakiness sin añadir caché de navegadores.
  - Branch protection: `Playwright E2E` añadido como required check en GitHub (paso manual al cerrar T13; ver la sección de CI).
- **Verificación local (2027-01-01)**: suite completa `pnpm test:e2e` con stack E2E y Edge Function local en verde (28 tests, 1,0 min en Playwright, ~64s incluyendo build + preview); `format:check`, `lint`, `typecheck`, `test:coverage` (445 tests en 81 archivos) y `build` OK.
- **Verificación CI (2027-01-02 UTC)**:
  - PR #24 (`451d04f`): `Lint, types, tests and build` en verde (1m41s) y `Playwright E2E` en verde (run 2m32s; job 2m29s).
  - Push a `main` tras el merge (`4d08a11`): CI en verde (1m30s) y E2E en verde.
- **Estado**: fusionado en `main` (PR #24, merge `4d08a11`); rama eliminada.

## Pendientes relacionados

- **P2-31**: `node-domexception@1.0.0` deprecado vía `wrangler > cloudflare > formdata-node` (no viene de Playwright); no bloquea CI y queda registrado en `docs/backlog.md`.
- **Cloudflare (manual)**: si no se quieren previews por rama, desactivar **Enable Preview Builds** en Cloudflare (Settings → Build → Branch control); no se puede configurar desde el repo.
