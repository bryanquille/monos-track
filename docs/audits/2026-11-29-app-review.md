# Auditoría de la aplicación — Monos Track

| Campo           | Valor                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------- |
| Fecha           | 2026-11-29                                                                                      |
| Commit revisado | `288225e`                                                                                       |
| Alcance         | Auth, dashboard, movimientos, settings, Supabase, tooling y documentación                       |
| Método          | Revisión manual + `pnpm run lint` + `tsc --noEmit` + `pnpm audit --prod` + advisors de Supabase |
| Nota global     | **6/10**                                                                                        |

## Resumen ejecutivo

Monos Track es un MVP funcional de finanzas personales con una base técnica razonable: React 19, TypeScript estricto, TanStack Router/Query, Zustand, Supabase con RLS y Tailwind v4. La estructura por features es clara y el proyecto compila y pasa ESLint.

El problema principal no es la arquitectura, sino la **correctitud de varios flujos** y la **falta de tests/CI**. Hay bugs que hacen que una edición no se guarde, que el perfil no guarde nada, que los gráficos mezclen datos de distintos años y que la caché pueda mostrar datos de otra sesión. También hay dependencias vulnerables y privilegios de base de datos más amplios de lo necesario.

Como MVP personal: **7,5/10**. Como app financiera lista para producción: **4,5/10**. Nota global ponderada: **6/10**.

## Calificación por área

| Área                        | Nota | Comentario                                           |
| --------------------------- | ---: | ---------------------------------------------------- |
| Arquitectura y organización |  7,5 | Feature-based, TS estricto, separación razonable     |
| Correctitud funcional       |    5 | Varios bugs que rompen flujos reales                 |
| Seguridad                   |  6,5 | RLS bien planteado, pero hay detalles serios         |
| UX / accesibilidad          |  5,5 | Funciona, pero faltan estados, foco y semántica      |
| Testing / CI                |    2 | No hay tests ni pipelines                            |
| Documentación               |    6 | README útil, pero con afirmaciones que no se cumplen |

## Alcance y método

Se revisaron:

- `README.md`, `AGENTS.md`, `package.json`, `vite.config.ts`, `tsconfig*.json`, `eslint.config.js`.
- `src/` completo: rutas, features, stores, hooks, schemas, API y componentes.
- `supabase/config.jsonc` y migraciones.
- Dependencias instaladas y audit de producción.
- Proyecto remoto de Supabase en modo lectura: tablas y advisors de seguridad/performance.

Verificación ejecutada:

- `pnpm run lint` — pasa.
- `pnpm exec tsc -p tsconfig.app.json --noEmit` — pasa.
- `pnpm audit --prod` — 18 advisories: 1 crítica, 10 altas, 6 moderadas, 1 baja.
- Supabase advisors — 1 aviso de seguridad, 2 de performance.

No se ejecutó `pnpm run build` durante la revisión para no generar artefactos (`dist`, `tsbuildinfo`) sin necesidad.

## Fortalezas

- Stack moderno y coherente: React 19, Vite, TanStack Router/Query, Zustand, Tailwind v4, Zod y React Hook Form.
- TypeScript estricto, ESLint configurado y compilación de tipos limpia.
- RLS activado en `public.movements`; cada usuario solo ve/edita/borra sus filas.
- Bucket `receipts` privado, con límite de 5 MB, MIME types permitidos, políticas por propietario y subida restringida a `${user.id}/...`.
- Validación de formularios con Zod y validación de archivos en cliente.
- `submitMovementToSupabase` limpia el archivo si falla el insert en DB.
- `.env` está ignorado y no está trackeado; la publishable key de Supabase es pública por diseño y no hay `service_role` en el cliente.
- Estructura `features/` + `shared/` fácil de entender.
- Uso de TanStack Query para estado remoto y Zustand para estado local/auth/tema.

## Hallazgos P0 — Bloqueantes

### P0-1 — Editar un movimiento sin recibo no persiste y muestra éxito

**Evidencia:** `src/features/movements/hooks/useUpdateMovement.ts:14`

```ts
if (id && oldReceiptPath) {
  return await updateMovementInSupabase({ id, data, oldReceiptPath })
}
```

**Impacto:** si el movimiento no tiene recibo (`oldReceiptPath` es `null`/`undefined`), la mutación no llama a Supabase, resuelve `undefined`, dispara `onSuccess`, invalida la query y muestra “Movimiento actualizado”. El usuario cree que guardó y no se actualizó nada.

**Recomendación:** llamar a la API siempre que exista `id`; pasar `oldReceiptPath` como opcional y manejar `null` dentro de la API. Añadir test de edición sin recibo.

### P0-2 — La pantalla de perfil no guarda y hace un GET nativo

**Evidencia:** `src/features/settings/components/ProfileSection.tsx:66`, `src/features/settings/api/settings.api.ts:4`

El `<form>` no tiene `onSubmit` ni `preventDefault`. El botón “Guardar cambios” es `type="submit"`, así que hace un GET nativo a la misma ruta con `first_name`, `last_name` y `email` en el query string, recarga y no guarda. Además, `updateUserProfile` existe pero no se usa; si se conectara tal cual, `updateUser({ data: { email } })` escribe el email en `user_metadata`, no cambia el email de autenticación.

**Impacto:** la feature de settings está incompleta; se exponen datos personales en la URL/historial y se pierde la edición.

**Recomendación:** implementar el formulario con RHF + Zod y `onSubmit`; email de solo lectura; guardar solo `first_name` y `last_name` con `supabase.auth.updateUser({ data })`; eliminar o corregir `updateUserProfile`.

### P0-3 — Caché compartida entre usuarios y entre vistas

**Evidencia:** `src/features/dashboard/pages/DashboardPage.tsx:26`, `src/features/movements/pages/MovementsRegisterPage.tsx:36`, `src/main.tsx:6`, `src/features/auth/store/authStore.ts:17`

Dashboard y movimientos usan la misma key `['financial-data']`, pero con `select` distintos:

- Dashboard: `movement_type, amount, movement_date, created_at, category`.
- Movimientos: `*`.

Si el dashboard carga primero, la lista de movimientos puede recibir objetos sin `id`, `description` o `receipt_path` durante los 5 minutos de `staleTime`. Peor: `logout()` no limpia el `QueryClient`; si otro usuario inicia sesión en la misma pestaña, puede ver datos cacheados del usuario anterior hasta que expiren.

**Impacto:** datos incorrectos en la UI y posible fuga de datos entre sesiones.

**Recomendación:** keys por usuario (`['financial-data', userId]`) y por vista, o unificar el `select`; limpiar `queryClient.clear()` al cerrar sesión y al eliminar cuenta.

### P0-4 — El gráfico mensual de gastos por categoría mezcla años

**Evidencia:** `src/features/dashboard/hooks/useExpensesByCategory.ts:60`

```ts
const filteredByMonth = expensesData.filter(
  (item) => Number(item.movement_date.slice(5, 7)) === monthSelectedIndex,
)
```

**Impacto:** seleccionar noviembre de 2025 suma también noviembre de 2024 y anteriores.

**Recomendación:** filtrar también por `selectedYear` antes de agrupar por categoría.

### P0-5 — El gráfico de últimos 6 meses pierde el año anterior

**Evidencia:** `src/features/dashboard/utils/fiterDataForChartBars.ts:11`, `:29`, `:37`

`selectedYearData` filtra solo el año seleccionado, pero `requiredMonths` puede incluir meses del año anterior. Esos meses se calculan contra un dataset que no los contiene y salen en cero.

**Impacto:** el gráfico muestra datos incompletos cuando la ventana de 6 meses cruza el cambio de año.

**Recomendación:** filtrar desde el dataset completo por año/mes requerido, o incluir explícitamente los datos del año anterior.

### P0-6 — La fecha del modal de eliminación se muestra desplazada

**Evidencia:** `src/features/movements/components/MovementDeleteModal.tsx:47`

```ts
const formattedDay = String(createdDate.getDate() + 1).padStart(2, '0')
```

`new Date('YYYY-MM-DD')` se interpreta como UTC. Sumar 1 al día compensa en algunos husos negativos, pero en UTC o husos positivos muestra el día siguiente.

**Impacto:** el usuario confirma la eliminación de una fecha distinta a la real.

**Recomendación:** parsear la fecha como local (`new Date(`${date}T00:00:00`)`) o formatear sin sumar días.

## Hallazgos P1 — Robustez

### P1-1 — Dependencias vulnerables

`pnpm audit --prod` reporta 18 advisories en 6 paquetes:

- **Crítica:** `seroval` (transitiva de TanStack Router).
- **Altas:** `nanoid`, `postcss`, `source-map-js`, `vite`, `zod`.
- **Moderadas:** `vite`, `postcss`.
- **Baja:** `vite`.

La mayoría son de tooling de build, pero `seroval` es runtime y `zod` procesa input del usuario. Actualizar TanStack Router, Zod, Vite, PostCSS y dependencias transitivas; volver a ejecutar `pnpm audit`.

### P1-2 — Privilegios excesivos en la base de datos

**Evidencia:** `supabase/migrations/20261128033744_remote_schema.sql:39`

```sql
grant references, trigger, truncate, maintain on table public.movements to anon;
```

También se concede `all` a `authenticated`, que incluye `truncate`.

PostgREST no expone `TRUNCATE` normalmente, así que no es una explotación directa hoy, pero es defensa en profundidad. Revocar privilegios innecesarios a `anon` y limitar `authenticated` a `select, insert, update, delete`.

### P1-3 — FK de movements sin índice

El advisor de performance de Supabase detecta `movements_user_id_fkey` sin índice. Añadir un índice por `user_id` (y considerar `user_id, movement_date` para las consultas del dashboard).

### P1-4 — RLS reevalúa `auth.uid()` por fila

Las cuatro políticas de `movements` usan `auth.uid()` directamente. El advisor recomienda `(select auth.uid())` para que se evalúe una vez por consulta. Es una mejora de performance, no un fallo de seguridad.

### P1-5 — Leaked Password Protection deshabilitado

El advisor de seguridad de Supabase indica que la protección contra contraseñas filtradas está desactivada. Activar `Leaked Password Protection` en Supabase Auth. Es especialmente relevante para la sección de Seguridad de Settings.

### P1-6 — La app puede quedarse cargando si falla `getSession`

**Evidencia:** `src/app/RootComponent.tsx:27`

```ts
supabase.auth.getSession().then(({ data: { session } }) => {
  setSession(session?.user ?? null)
})
```

Si la promesa falla, `isLoading` queda en `true` y el `FullScreenLoader` nunca desaparece.

**Recomendación:** `catch/finally` para marcar loading como `false` y mostrar un estado de error recuperable.

### P1-7 — Sin tests ni CI

No hay test runner, tests unitarios, tests de integración ni workflows de CI. Para una app financiera, esto es el mayor riesgo a medio plazo. Se recomienda Vitest + React Testing Library y un pipeline con `lint`, `typecheck`, `test` y `audit`.

### P1-8 — `HigherExpenses` puede romper con una categoría desconocida

**Evidencia:** `src/features/dashboard/components/HigherExpenses.tsx:40`

```tsx
{
  EXPENSE_CATEGORIES.filter((item) => item.value === item.value)[0].emoji
}
```

El `filter(...)[0]` puede ser `undefined` si la DB contiene una categoría que no está en `EXPENSE_CATEGORIES`. La DB no tiene constraint de categoría, así que datos antiguos/importados pueden tumbar el render.

**Recomendación:** usar `find` con fallback (`?? '📦'`, `?? item.value`).

### P1-9 — Consistencia Storage/DB en update y delete

- `updateMovementInSupabase` sube el recibo nuevo, borra el viejo y luego actualiza la DB. Si la DB falla, el movimiento queda apuntando a un recibo borrado.
- `deleteMovementFromSupabase` borra el recibo antes de borrar la fila. Si la DB falla, queda una fila con un recibo inexistente.

**Recomendación:** hacer el cambio de DB primero y limpiar Storage después, o implementar compensación/rollback.

### P1-10 — El email de `updateUserProfile` se guarda en metadata

**Evidencia:** `src/features/settings/api/settings.api.ts:4`

```ts
supabase.auth.updateUser({
  data: { first_name, last_name, email },
})
```

Esto no cambia el email de login; solo escribe `email` en `user_metadata`. En la feature Settings el email será de solo lectura, así que la API debe dejar de enviarlo.

## Hallazgos P2 — Calidad / UX

| ID    | Hallazgo                                                     | Evidencia                               |
| ----- | ------------------------------------------------------------ | --------------------------------------- |
| P2-1  | Los formularios se resetean antes de que termine la mutación | `LoginForm.tsx`, `RegisterForm.tsx:25`  |
| P2-2  | El login exige 8 caracteres, pero Supabase permite 6         | `loginSchema.ts:10`, `config.jsonc:212` |
| P2-3  | `site_url` local apunta al puerto 3000                       | `config.jsonc:189`                      |
| P2-4  | `seed.sql` referenciado pero inexistente                     | `config.jsonc`                          |
| P2-5  | README promete realtime y devtools no montados               | `README.md:20`, `:121`                  |
| P2-6  | Modales sin rol, focus trap ni Escape                        | componentes de movimientos              |
| P2-7  | `index.html` en `lang="en"` con UI en español                | `index.html:2`                          |
| P2-8  | Fuentes de Google y avatar de Unsplash externos              | `index.css:1`, `ProfileSection.tsx`     |
| P2-9  | Movimientos paginados solo en cliente                        | `MovementsList.tsx:20`                  |
| P2-10 | Guards de auth duplicados en 5 rutas                         | `src/routes/**`                         |
| P2-11 | Prettier y plugin de query sin config efectiva               | `package.json`, `eslint.config.js`      |
| P2-12 | Faltan constraints de amount/categoría/método de pago        | migración de movements                  |
| P2-13 | El parámetro `redirect` se ignora                            | rutas protegidas, `useLoginForm.ts`     |
| P2-14 | Devtools de TanStack en `dependencies` sin montar            | `package.json:24`, `:26`                |
| P2-15 | El botón de editar avatar no hace nada                       | `ProfileSection.tsx`                    |
| P2-16 | Sin error boundary ni estados de error/carga                 | `App.tsx`, dashboard, movimientos       |
| P2-17 | Sin cabeceras de seguridad en el repo                        | deployment                              |

## Seguridad y privacidad

### Lo que está bien

- RLS en `public.movements` y políticas de Storage correctas.
- Bucket privado, límite de tamaño, MIME types y paths por usuario.
- `.env` ignorado y no trackeado.
- No hay `service_role` en el cliente.
- La publishable key de Supabase es pública por diseño.

### Riesgos

- **Fuga de caché entre usuarios:** el problema de privacidad más serio. Se arregla limpiando el `QueryClient` al cerrar sesión y usando keys con `user.id`.
- **Privilegios excesivos:** `truncate` para `anon`/`authenticated`; revocar.
- **Contraseñas filtradas:** Leaked Password Protection deshabilitado.
- **Dependencias:** `seroval` crítica y `zod` alta; actualizar.
- **Cabeceras:** no hay CSP/HSTS/X-Frame-Options en el repo; si el hosting no las añade, faltan.
- **Errores crudos:** se muestran mensajes de Supabase directamente al usuario; mapearlos a mensajes propios.

## Base de datos y Supabase

- Proyecto remoto: solo `public.movements` (221 filas al momento de la revisión).
- RLS activo.
- `movements_user_id_fkey` referencia `auth.users(id)` sin `ON DELETE CASCADE`; la eliminación de cuenta debe borrar movimientos antes de borrar el usuario.
- No hay constraints para `amount > 0`, categoría válida o método de pago válido.
- No hay índice por `user_id`/`movement_date`.
- `site_url` local en 3000 y `seed.sql` inexistente.
- Advisors: leaked password protection, FK sin índice y RLS initplan.

## Testing y CI

- No hay test runner.
- No hay tests unitarios, de integración ni E2E.
- No hay workflows de CI.
- Recomendación: Vitest + React Testing Library para unit/componentes, tests de schemas/helpers y un pipeline con `lint`, `typecheck`, `test` y `audit`.

## Documentación

- README bilingüe y útil, pero afirma “real-time data”/“real-time flow” sin suscripciones Realtime (`supabase.channel`, `postgres_changes`).
- README dice que los Devtools están incluidos, pero no se montan en ningún componente.
- `AGENTS.md` es compacto y correcto.
- La documentación nueva vive en `docs/` con este audit, el backlog y las specs de features.

## Plan de acción

### P0

1. Corregir `useUpdateMovement` para actualizar sin recibo.
2. Implementar el formulario de perfil con RHF + Zod y email de solo lectura.
3. Aislar la caché por usuario y limpiar `QueryClient` al logout.
4. Corregir filtros de dashboard: mes por año, últimos 6 meses y fecha de eliminación.
5. Actualizar dependencias vulnerables.
6. Revocar privilegios excesivos y añadir constraints/índices.

### P1

7. Tests unitarios de fechas/filtros y tests de auth + CRUD.
8. CI con lint, typecheck, test y audit.
9. Error boundary y estados de carga/error.
10. `catch/finally` en la carga de sesión.
11. Corregir `HigherExpenses` con fallback.
12. Mejorar consistencia Storage/DB.
13. Activar Leaked Password Protection.

### P2

14. Alinear política de contraseñas.
15. Corregir `site_url` y `seed.sql`.
16. Actualizar README.
17. Mejorar accesibilidad de modales.
18. `lang="es"` y metadatos.
19. Self-host de fuentes/avatar.
20. Refactor de guards y tooling.

## Verificación

```bash
pnpm run lint
pnpm exec tsc -p tsconfig.app.json --noEmit
pnpm audit --prod
```

## Addendum — Supabase remoto

Consulta read-only al proyecto remoto:

- Solo existe `public.movements`.
- RLS activo.
- Advisor de seguridad: `Leaked Password Protection` deshabilitado.
- Advisor de performance: FK sin índice y RLS initplan.
- No hay tablas de perfiles, preferencias ni categorías personalizadas; la feature Settings necesitará una migración para `user_categories`.

## Addendum — 2026-12-07

El estado vigente está en [Backlog](../backlog.md). Varios hallazgos P0/P1 ya fueron resueltos, el proyecto remoto ahora incluye `public.user_categories` y la migración `db_hardening`, y el README/backlog se actualizaron. Esta auditoría se conserva como snapshot de 2026-11-29.
