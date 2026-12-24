# Settings Feature

- Estado: Implementado en main, desplegado y con QA remoto completado (2026-12-14)
- Fecha: 2026-11-29
- Alcance: página de Settings + persistencia mínima necesaria
- Relacionado: [Auditoría 2026-11-29](../audits/2026-11-29-app-review.md), [Backlog](../backlog.md)

## 0. Estado de implementación

- Fecha: 2026-12-13
- Código: las cuatro secciones están implementadas (`ProfileSection`, `PreferencesSection`, `SecuritySection`, `DangerZoneSection`).
- Categorías custom: alta con emoji, edición, archivado, aviso de emoji faltante e integración con movimientos y dashboard (S-10, 2026-12-13).
- Refactors compartidos: `passwordSchema`, `PasswordStrength` y `useShowPassword` movidos a `src/shared/`; `queryClient` singleton con limpieza al cerrar sesión.
- Migraciones: `supabase/migrations/20261130041857_user_categories.sql` (2026-11-30) y `supabase/migrations/20261213043627_custom_categories_archive_emoji.sql` (2026-12-13), aplicadas en remoto; RLS/grants, índices y constraints verificados.
- Edge Function: `supabase/functions/delete-account/index.ts` (lógica en `handler.ts`), desplegada en remoto el 2026-12-12, verificada con un e2e local y cubierta con tests Vitest del handler (2026-12-24).
- Entorno local: `pnpm db:local` (workaround storage v1.80.0 en Windows/WSL por Node 26/Alpine); `.env` apunta al proyecto remoto. El seed local (`supabase/seed.sql`) carga el usuario `demo@monos-track.dev` / `MonosDemo123!`, categorías custom y movimientos de ejemplo.
- Borrado de cuenta: sin feature flag. La función borra primero la cuenta (cascada DB), limpia Storage después y devuelve `storageCleanup`; si la función no está disponible, el cliente muestra un error controlado.
- Auto-balance: solo persiste la preferencia; la UI muestra el badge “Próximamente” y no automatiza movimientos.
- Tests: Vitest + React Testing Library cubre página, componentes, hooks, API, esquemas y utilidades de Settings; la suite completa y sus umbrales se documentan en [P1-7](../backlog.md) y en el README. Además hay e2e de navegador contra el stack remoto.
- Verificación manual (2026-12-14): flujo completo pasado en Chrome headless contra el proyecto remoto con dos usuarios desechables; responsive 375/768/1280, teclado, foco en modales y borrado con dos cuentas.

### Verificación remota (2026-12-14)

1. Flujo completo con un usuario desechable: perfil (metadatos en Supabase), tema persistido, auto-balance, categorías (alta, edición y archivado) y borrado.
2. Responsive a 375/768/1280 sin desbordamiento horizontal; pestañas con ratón y flechas; foco dentro de los tres modales y restauración al cerrar con Escape.
3. Borrado con dos cuentas: la frase incorrecta devuelve 400 sin borrar; el borrado elimina la cuenta A, sus movimientos/categorías/recibos y deja intactos la cuenta B y sus datos.

La función ya está desplegada:

```bash
pnpm exec supabase functions deploy delete-account --yes
```

### Entorno local

- `pnpm db:local` arranca Supabase en un workdir temporal (`os.tmpdir()/monos-track-local`) sin modificar `supabase/config.jsonc` ni `.temp`.
- Windows/WSL: fija storage `v1.80.0` y la migración `revoke-grants-to-unused-operations` por el segfault de Alpine + Node 26.
- Linux nativo: usa la versión de storage del repo (`v1.100.0` si `.temp` está disponible; si no, el default del CLI). Si también falla, `pnpm db:local --legacy-storage`.
- Flags: `--reset`, `--stop`, `--help`.
- Requiere Docker y `pnpm install`; no ejecutar junto a `pnpm db:start` (mismos puertos).
- `secure_password_change` y requisitos letters+digits están activos en `supabase/config.jsonc` para el stack local y en el proyecto remoto (P1-15/P1-16, 2026-12-12). No usar `supabase config push`: el config local apunta a `localhost`, usa el seed local y desactiva realtime.

## 1. Objetivo

Construir una página de configuración con cuatro secciones:

1. Perfil
2. Preferencias
3. Seguridad
4. Peligro

La página debe ser funcional, accesible y segura. Las funcionalidades que dependen de otras features deben quedar con su modelo, API y contratos listos, pero sin implementar la integración completa.

## 2. Fuera de alcance

- Cambiar el email de autenticación.
- Subir o cambiar avatar.
- Crear movimientos automáticos de arrastre de balance.
- MFA, gestión de dispositivos o sesiones más allá de cerrar otras sesiones al cambiar contraseña.
- Internacionalización, moneda o notificaciones.

## 3. Estado actual y problemas a resolver

- `ProfileSection` tiene un `<form>` sin `onSubmit`; el botón hace un GET nativo y no guarda.
- `updateUserProfile` existe pero no se usa.
- `updateUserProfile` escribe `email` dentro de `user_metadata`, lo cual no cambia el email de login.
- No existe tabla de preferencias ni de categorías personalizadas.
- No existe cambio de contraseña.
- No existe eliminación de cuenta.
- El tema ya existe en `useTheme` con persistencia local.
- La ruta `/dashboard/settings` ya está protegida por `beforeLoad`.
- El botón de editar avatar no tiene comportamiento.

## 4. Stack tecnológico y convenciones

### Base

- React 19 + TypeScript estricto.
- Vite + TanStack Router.
- La ruta ya existe: `src/routes/_app/dashboard/settings.tsx`.
- No crear una ruta nueva ni un layout nuevo.
- Tailwind CSS v4 + `cn()` para clases condicionales.
- React Compiler está activo; no añadir `useMemo`/`useCallback` manuales sin necesidad.

### Formularios

- React Hook Form + `zodResolver`.
- Zod para todos los schemas.
- Tipos inferidos con `z.infer`.
- Patrón existente:
  `useForm<Input, unknown, Output>({ resolver: zodResolver(schema) })`.
- Errores de campo con `formState.errors` y `role="alert"`.
- Errores de servidor con `setError('root', ...)` o toast propio (`toast`).
- `reset()` solo en `onSuccess`, nunca antes de que termine la mutación.
- Deshabilitar submit con `isPending` de la mutación.
- No usar formularios controlados manualmente salvo switches simples.

### Datos y estado

- Supabase JS desde `src/shared/lib/supabase.ts`.
- TanStack Query para todo dato remoto:
  - `useQuery` para lecturas.
  - `useMutation` para escrituras.
  - `queryClient.invalidateQueries()` después de mutaciones.
  - `queryClient.clear()` al cerrar sesión o eliminar cuenta.
- Zustand:
  - `useAuthStore` para el usuario autenticado.
  - `useTheme` para el tema.
  - No crear un store nuevo de Settings.
- Estado local de UI con `useState`:
  - modal abierto/cerrado.
  - tab de categorías.
  - formularios locales.
- No usar Redux, React Context ni otra librería de estado para Settings.

### UI

- Tailwind CSS v4 siguiendo el diseño actual:
  - cards `rounded-xl`, `border`, `bg-white dark:bg-tertiary-dark`.
  - textos `text-gray-text dark:text-neutral-dark`.
  - contenedores `w-[95%] max-w-7xl mx-auto`.
  - grids responsive `grid-cols-1 md:grid-cols-2`.
- `cn()` de `src/shared/utils/cn.ts` para clases condicionales.
- `lucide-react` para iconos.
- Sistema de toasts propio (`toast`) en `src/shared/stores/toastStore.ts` y `Toaster` en `RootComponent`. No usar `alert`.
- `Loader` existente para estados de carga de página.
- No añadir librería de componentes ni de modales.
- Modales accesibles:
  - `<dialog>` nativo o `role="dialog"`, `aria-modal`, focus trap, Escape y restauración de foco.
- UI en español.

### Backend

- Supabase Postgres + RLS para `user_categories`.
- Supabase Auth para perfil, preferencias, contraseña y sesión.
- Edge Function en Deno/TypeScript para eliminar cuenta.
- `service_role` solo en la Edge Function, nunca en el cliente.
- Si se adopta, generar tipos con Supabase y usar `database.types.ts`; si no, definir tipos manuales en `settingsTypes.ts`.

### Testing

- Si se aprueba infraestructura de tests: Vitest + React Testing Library.
- No usar Jest.
- Mockear `supabase` y el módulo `toastStore` en tests de hooks/componentes.
- La lógica de la Edge Function se prueba con Vitest (`supabase/functions/delete-account/handler.test.ts`); el despliegue se valida con el checklist manual/e2e.

## 5. UX general

- Una sola página con cuatro tarjetas/secciones apiladas.
- Orden: Perfil → Preferencias → Seguridad → Peligro.
- La sección Peligro debe tener borde/acento rojo y estar visualmente separada.
- Responsive: una columna en móvil; ancho máximo consistente con el resto del dashboard.
- Cada sección tiene título, descripción corta, contenido y acciones.
- Estados: idle, loading, success, error.
- Toasts con el sistema propio (`toast`).
- Formularios con `onSubmit` + `preventDefault`; nunca submit nativo.
- Botones deshabilitados mientras hay una mutación.
- Accesibilidad: labels, `aria-describedby`, `aria-invalid`, foco visible, teclado.

## 6. Sección 1 — Perfil

### Campos

- Nombre(s): editable.
- Apellido(s): editable.
- Email: solo lectura.

### Comportamiento

- Cargar valores desde `useAuthStore().user`.
- `email` se muestra con `readOnly` y texto de ayuda:
  “El email se usa para iniciar sesión y no se puede cambiar aquí.”
- Guardar nombre/apellido con:
  `supabase.auth.updateUser({ data: { first_name, last_name } })`.
- No enviar email en el payload.
- Al success:
  - toast de éxito (`toast.success`).
  - `reset` con los valores devueltos.
  - actualizar el auth store con el usuario devuelto para reflejo inmediato.
- Al error:
  - toast de error (`toast.error`).
  - conservar los valores escritos.

### Validación

- Nombre y apellido: requeridos, trim, máximo 50 caracteres.
- No permitir solo espacios.

### Tecnologías

- React Hook Form + Zod (`profileSchema`).
- `useMutation` con TanStack Query.
- `supabase.auth.updateUser`.
- `useAuthStore` para leer y actualizar el usuario.
- `toast` para éxito/error.
- Tailwind + `cn` para el card y los inputs.
- `Mail` de `lucide-react` para el email de solo lectura.

### Criterios de aceptación

- [ ] Guardar nombre/apellido persiste en Supabase.
- [ ] El header muestra el nombre actualizado.
- [ ] El email no se puede editar.
- [ ] El formulario no recarga ni expone datos en la URL.
- [ ] Error y loading visibles.

## 7. Sección 2 — Preferencias

### 7.1 Tema

- Reutilizar `useTheme`.
- Control claro/oscuro.
- Cambio inmediato y persistido en localStorage.
- No se guarda en Supabase; es preferencia del dispositivo.

### 7.2 Arrastre automático de balance

- Switch/checkbox: “Agregar balance del mes anterior al mes actual”.
- Estado inicial: `false`.
- Persistir en `user_metadata.preferences.auto_balance_carry_over`.
- Mostrar badge o helper “Próximamente”.
- Al cambiarlo, guardar la preferencia, pero no crear movimientos.
- Dejar un contrato documentado para la futura feature de arrastre.

### 7.3 Categorías personalizadas

Dos subsecciones: Gastos e Ingresos.

- Listar categorías activas y, en un bloque desplegable, las archivadas.
- Formulario para añadir: nombre + emoji (solo gastos) + tipo.
- Generar `value` como slug a partir del nombre; no cambia al editar.
- Validar:
  - 2–40 caracteres y trim.
  - No vacío.
  - No duplicado contra categorías integradas.
  - No duplicado contra categorías del mismo usuario y tipo, incluidas las archivadas.
  - Emoji obligatorio y único en gastos; se normaliza `\uFE0F` antes de comparar.
- Para gastos, asignar color/borde automáticamente desde una paleta para que los gráficos no queden en negro.
- Editar nombre y emoji en un modal; el `value` interno se conserva.
- Archivar con confirmación: sale de los selects nuevos, pero los movimientos históricos conservan label y emoji.
- Mostrar aviso “Falta emoji” en una categoría de gasto activa sin emoji (caso `novia`); la acción de editar obliga a asignarlo.
- El picker `emoji-picker-react` carga de forma lazy y deshabilita los emojis ya usados por built-in o custom.
- Persistir en `public.user_categories`; invalidar `customCategoryKeys.user(userId)` tras cada mutación.
- Exponer helpers compartidos para movimientos y dashboard.

### Tecnologías

#### Tema

- Zustand `useTheme` con `persist`.
- Extender `themeStore` con `setTheme(isDark: boolean)` si se necesita un selector claro/oscuro.
- Tailwind `dark:` y la clase `.dark` que ya aplica `RootComponent`.
- Iconos `Sun` y `Moon` de `lucide-react`.

#### Auto-balance

- `useState` para el valor visual del switch.
- Zod para validar el payload.
- `useMutation` para guardar.
- `supabase.auth.updateUser({ data: { preferences: { ... } } })`.
- `toast` para confirmar.
- No crear movimientos; solo persistir la preferencia.

#### Categorías personalizadas

- TanStack Query:
  - `useCustomCategories(userId)` con key `customCategoryKeys.user(userId)`.
  - Mutaciones para crear, actualizar y archivar.
  - Invalidar `customCategoryKeys.user(userId)` en success.
- Supabase `.from('user_categories')`.
- React Hook Form + Zod (`createCustomCategorySchema(kind)`).
- Utilidades en `src/features/settings/utils/categorySlug.ts`: `getAvailableCategories`, `getCategoryInfo`, `findDuplicateCategory`, `normalizeEmoji`, `isEmojiUsed`.
- `emoji-picker-react` v5 con `cssLayer="epr"`, `className="emoji-picker"`, `colorScheme` según el tema, `labels` en español y componente `Emoji` propio para deshabilitar usados.
- `src/index.css`: `@layer theme, base, epr, components, utilities;` antes de Tailwind; `epr` va después de `base` para que el preflight no elimine paddings, bordes ni estados del picker. Variables de tema y espaciado en `.emoji-picker` (un solo marco con el wrapper, búsqueda de 36px, etiquetas de 32px y celdas de 40px) y panel responsive (`left-0 right-0` en móvil y `22rem` anclado a la derecha desde `sm`).
- `useState` para el tab Gastos/Ingresos y modales de edición/archivado.
- Tailwind + `cn` para listas y formularios.
- `lucide-react` para `Plus`, `PencilLine`, `Archive`, `TriangleAlert` y `LoaderCircle`.
- `toast` para éxito/error.
- Colores dinámicos con `style={{ backgroundColor, borderColor }}`; no construir clases Tailwind dinámicas.

### Criterios de aceptación

- [x] El tema cambia y persiste.
- [x] La preferencia de auto-balance se guarda y se recupera.
- [x] Se pueden añadir categorías de gasto e ingreso.
- [x] No se permiten duplicados de nombre/emoji ni nombres inválidos.
- [x] Las categorías aparecen listadas tras recargar.
- [x] Las categorías activas aparecen en movimientos; las archivadas solo en históricos.
- [x] Editar y archivar categorías funciona sin romper movimientos anteriores.

## 8. Sección 3 — Seguridad

### Cambio de contraseña

Campos:

- Contraseña actual.
- Nueva contraseña.
- Confirmar nueva contraseña.

Flujo:

1. Validar formulario.
2. Reautenticar con `supabase.auth.signInWithPassword({ email, password: currentPassword })`.
3. Si falla, mostrar “Contraseña actual incorrecta”.
4. Actualizar con `supabase.auth.updateUser({ password: newPassword })`.
5. Cerrar otras sesiones con `supabase.auth.signOut({ scope: 'others' })`.
6. Toast de éxito y limpiar campos.

Reglas:

- Nueva contraseña: mínimo 8, mayúscula, número y carácter especial.
- Debe ser distinta de la actual.
- Confirmación debe coincidir.
- No loggear contraseñas.
- Deshabilitar botón mientras se procesa.
- Reutilizar `PasswordStrength` si es posible.

### Endurecimiento

- Activar Leaked Password Protection en Supabase Auth (requiere plan Pro; pendiente).
- `secure_password_change = true` en local y remoto (2026-12-12).
- Requisitos letters+digits y mínimo 8 activos en local y remoto (2026-12-12). El cliente sigue exigiendo mayúscula, número y símbolo.
- Email confirmations, CAPTCHA, MFA y timeouts de sesión quedan pendientes por decisión de alcance (MFA requiere Pro; CAPTCHA requiere claves del proveedor).
- No mostrar detalles internos de Supabase al usuario.

### Tecnologías

- React Hook Form + Zod (`passwordChangeSchema`).
- `useShowPassword` existente para mostrar/ocultar cada campo.
- `PasswordStrength` existente, generalizado para aceptar `Control<{ password: string }>`; controla su propia superficie (`bg-white dark:bg-primary-dark`) y usa tokens sólidos con contraste AA en claro/oscuro. `SecuritySection` solo ajusta su posición (`static mt-2`).
- `useMutation` con TanStack Query.
- Supabase Auth:
  - `signInWithPassword` para reautenticar.
  - `updateUser({ password })` para cambiar.
  - `signOut({ scope: 'others' })` para cerrar otras sesiones.
- `toast` para éxito/error.
- No usar `console.log` con contraseñas ni errores sensibles.
- `setError('currentPassword', ...)` cuando la contraseña actual sea incorrecta.

### Refactor necesario

- Extraer la regla de contraseña a un schema compartido:
  `src/shared/schemas/passwordSchema.ts`.
- Reutilizarla en `registerSchema` y en `settingsSchemas`.
- Generalizar `PasswordStrength` para que no dependa de `RegisterData`.

### Criterios de aceptación

- [ ] No se puede cambiar sin la contraseña actual.
- [ ] La nueva contraseña cumple la política.
- [ ] Se cierran otras sesiones.
- [ ] Errores claros y sin filtrar información sensible.

## 9. Sección 4 — Peligro: eliminar cuenta

### UI

- Tarjeta roja con advertencia.
- Botón “Eliminar cuenta”.
- Modal de confirmación con:
  - Lista de lo que se borrará: movimientos, recibos, categorías, preferencias y cuenta.
  - Frase personalizada visible.
  - Input para escribirla.
  - Botón confirmar deshabilitado hasta que coincida exactamente.
  - Botón cancelar.
  - Estado de loading y error.

### Frase

Propuesta:

`ELIMINAR MI CUENTA <email-del-usuario>`

Ejemplo:

`ELIMINAR MI CUENTA bryan@ejemplo.com`

- Comparación exacta, case-sensitive, tras trim.
- La frase se valida también en el servidor.

### Backend

La eliminación real no puede hacerse solo con el cliente. Requiere una Edge Function `delete-account`:

1. Verificar JWT del usuario.
2. Validar la frase contra el email del JWT.
3. Borrar objetos de Storage en `${user.id}/`.
4. Borrar movimientos del usuario.
5. Borrar categorías del usuario.
6. Borrar el usuario con `auth.admin.deleteUser(user.id)` usando service role solo en el servidor.
7. Responder éxito/error.

Reglas:

- El service role nunca va al frontend.
- Si la Edge Function no está desplegada, el botón debe estar deshabilitado o fallar de forma controlada; nunca fingir éxito.
- Tras éxito: signOut, limpiar QueryClient y navegar a `/`.
- Probar con un usuario de prueba, no con la cuenta real.

### Tecnologías

- Modal con `<dialog>` nativo + Tailwind.
- React Hook Form + Zod (`deleteAccountSchema`).
- `useWatch` para habilitar el botón solo cuando la frase coincida.
- `useMutation` con TanStack Query.
- `supabase.functions.invoke('delete-account', { body: { confirmation } })`.
- `useNavigate` de TanStack Router para volver a `/`.
- `useQueryClient().clear()` para limpiar caché.
- `useAuthStore` o `supabase.auth.signOut()` para cerrar sesión.
- `toast` para éxito/error.
- `lucide-react` para `AlertTriangle`, `Trash2`, `X`.
- Edge Function Deno/TypeScript con `@supabase/supabase-js` y service role solo en servidor.

### Criterios de aceptación

- [ ] El botón no elimina nada sin la frase correcta.
- [ ] El modal se puede cancelar.
- [ ] El servidor rechaza frases inválidas.
- [ ] Se borran movimientos, recibos, categorías y cuenta.
- [ ] Tras eliminar, la sesión se cierra y no quedan datos cacheados.

## 10. Modelo de datos

### `public.user_categories`

```sql
create table public.user_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('income', 'expense')),
  value text not null,
  label text not null,
  color text,
  border text,
  emoji text,
  created_at timestamptz not null default now(),
  unique (user_id, kind, value)
);

create index user_categories_user_kind_idx
  on public.user_categories (user_id, kind);

alter table public.user_categories enable row level security;

create policy "Ver categorías propias"
  on public.user_categories for select
  using ((select auth.uid()) = user_id);

create policy "Crear categorías propias"
  on public.user_categories for insert
  with check ((select auth.uid()) = user_id);

create policy "Actualizar categorías propias"
  on public.user_categories for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Eliminar categorías propias"
  on public.user_categories for delete
  using ((select auth.uid()) = user_id);

revoke all on public.user_categories from anon;
grant select, insert, update, delete on public.user_categories to authenticated;
```

### Preferencias

- `user_metadata.preferences.auto_balance_carry_over: boolean`
- No crear tabla de preferencias en esta iteración.
- El tema sigue en `useTheme`/localStorage.

### Tipos

- `CustomCategory` inferido de Zod o de `database.types.ts`.
- `UserPreferences` para `user_metadata.preferences`.

## 11. API y hooks

### Archivos previstos

- `src/features/settings/api/settings.api.ts`
  - `updateProfile`
  - `updatePreferences`
  - `listCustomCategories`
  - `createCustomCategory`
  - `changePassword`
  - `deleteAccount`
- `src/features/settings/hooks/`
  - `useUpdateProfile`
  - `useUpdatePreferences`
  - `useCustomCategories`
  - `useCreateCustomCategory`
  - `useChangePassword`
  - `useDeleteAccount`
- `src/features/settings/schemas/settingsSchemas.ts`
- `src/features/settings/types/settingsTypes.ts`
- Componentes:
  - `SettingsPage`
  - `ProfileSection`
  - `PreferencesSection`
  - `SecuritySection`
  - `DangerZoneSection`
  - `DeleteAccountModal`

### Convenciones

- Toda llamada a Supabase vive en `settings.api.ts`; los componentes no llaman a Supabase directamente.
- Los hooks usan TanStack Query.
- Keys:
  - `['user-categories', userId]`
- Invalidaciones:
  - categorías: `invalidateQueries({ queryKey: ['user-categories', userId] })`.
- Errores:
  - lanzar `Error` con mensaje en español.
  - mapear errores de Supabase a mensajes propios.
- Tipos:
  - `ProfileFormData`
  - `UserPreferences`
  - `CustomCategory`
  - `PasswordChangeData`
  - `DeleteAccountData`

## 12. Estado y query keys

| Estado                    | Tecnología                                              | Ubicación                              |
| ------------------------- | ------------------------------------------------------- | -------------------------------------- |
| Usuario autenticado       | Zustand `useAuthStore`                                  | `src/features/auth/store/authStore.ts` |
| Tema                      | Zustand `useTheme` + persist                            | `src/shared/stores/themeStore.ts`      |
| Perfil (nombre/apellido)  | Supabase Auth `user_metadata` + auth store              | `authStore`                            |
| Preferencias              | Supabase Auth `user_metadata` + TanStack Query mutation | `settings.api.ts`                      |
| Categorías personalizadas | TanStack Query + Supabase table                         | `settings.api.ts`                      |
| Formularios               | React Hook Form                                         | componentes de Settings                |
| Modal / tabs              | `useState` local                                        | componentes de Settings                |
| Toasts                    | `toast` (propio)                                        | hooks/componentes                      |
| Caché remota              | TanStack Query                                          | `QueryClient` global                   |

## 13. Preparado para otras features

- `useCustomCategories` y `getAvailableCategories(kind, custom)` quedan exportados para que Movimientos los use después.
- `preferences.auto_balance_carry_over` queda tipado y persistido para la futura automatización.
- `UserName` seguirá leyendo `user_metadata`, por lo que el perfil se refleja sin cambios.
- La eliminación de cuenta deja el contrato de limpieza de Storage/DB listo.
- El tema ya es compartido por el resto de la app.

## 14. Seguridad y privacidad

- RLS en `user_categories`; cada usuario solo ve sus filas.
- `user_id` con default `auth.uid()`.
- `revoke all` a `anon`.
- Email de autenticación de solo lectura.
- Reautenticación antes de cambiar contraseña.
- Cierre de otras sesiones tras el cambio.
- No loggear contraseñas.
- La Edge Function valida JWT y frase; service role solo en servidor.
- No confiar en la validación de la frase solo en el cliente.
- Limpiar `QueryClient` al eliminar cuenta/cerrar sesión.
- Activar Leaked Password Protection (Pro; pendiente).
- `secure_password_change` y requisitos letters+digits aplicados en el proyecto remoto el 2026-12-12.
- Probar la eliminación con un usuario de prueba.

## 15. Tests y verificación

### Unitarios

- Schemas de perfil, contraseña, categoría y frase.
- Generación de slug y normalización de emoji.
- Categorías activas, lookup histórico y detección de duplicados.
- Mapeo de errores `23505`/`23514`.
- Generador de frase de eliminación.

### Integración / manual

- Guardar perfil y ver reflejo en header.
- Email `readOnly`.
- Tema persiste tras recargar.
- Auto-balance persiste.
- Crear categoría de gasto e ingreso; recargar y verificar.
- Duplicados de nombre y emoji rechazados.
- Editar emoji, archivar y comprobar el histórico.
- Categoría archivada ausente en selects nuevos pero visible al editar el movimiento.
- Cambio de contraseña: incorrecta, débil, mismatch, éxito.
- Eliminar cuenta: frase incorrecta, cancelar, error de Edge Function, éxito con usuario de prueba.
- RLS: usuario A no ve categorías de usuario B (verificado en local).
- Teclado: tabs, Enter, Escape en modal, foco.
- No hay GET nativo ni datos en URL.

### Stack de testing

- Vitest + React Testing Library + `@testing-library/user-event`.
- Mock de `src/shared/lib/supabase.ts`.
- Mock de `toastStore`.
- Edge Function: Vitest del handler + checklist manual/e2e.

## 16. Rollout

1. Crear migración `user_categories`.
2. Implementar API/hooks.
3. Implementar secciones Perfil y Preferencias.
4. Implementar Seguridad.
5. Implementar modal de Peligro.
6. Desplegar Edge Function `delete-account`.
7. El botón de eliminación ya está visible y muestra un error controlado si la función no está disponible; verificar el éxito tras desplegarla.
8. Probar con usuario de prueba.
9. Actualizar `docs/backlog.md` y `docs/audits/...`.

## 17. Decisiones resueltas

- Las categorías personalizadas usan borrado lógico: se archivan, siguen resolviendo label/emoji en históricos y no se pueden reutilizar nombre ni emoji.
- El auto-balance es interactivo, muestra el badge “Próximamente”, persiste la preferencia y no tiene efecto.
- La frase de eliminación incluye el email, por ser único.
- El cambio de contraseña cierra otras sesiones.
- El avatar es estático; no hay botón de edición.

## 18. Dependencias

- Se añadió `emoji-picker-react` v5 para el picker lazy; el resto de la UI usa las dependencias existentes.
- Los toasts usan el sistema propio (`src/shared/stores/toastStore.ts`), sin dependencia externa.
- Reutilizar:
  - `react-hook-form`
  - `@hookform/resolvers`
  - `zod`
  - `@tanstack/react-query`
  - `@supabase/supabase-js`
  - `zustand`
  - `lucide-react`
  - `tailwindcss`
  - `clsx` + `tailwind-merge` mediante `cn()`
- No introducir:
  - Axios.
  - Redux.
  - Librería de modales.
  - Librería de componentes UI.
  - Jest.
- Solo se añadiría Vitest + React Testing Library si se aprueba la infraestructura de tests.

## 19. Definition of Done

- [x] Las cuatro secciones están implementadas.
- [x] Las cuatro secciones son responsive (375/768/1280, verificado 2026-12-14).
- [x] Perfil guarda nombre/apellido y el email es de solo lectura.
- [x] El tema y el auto-balance persisten.
- [x] Se pueden añadir, editar y archivar categorías personalizadas de gasto e ingreso.
- [x] Los movimientos y el dashboard usan categorías custom activas y archivadas.
- [x] El cambio de contraseña reautentica y cierra otras sesiones.
- [x] La eliminación de cuenta exige la frase correcta y borra datos (e2e local 2026-12-12).
- [x] No hay GET nativo ni datos personales en la URL.
- [x] Los formularios usan RHF + Zod.
- [x] Los datos remotos usan TanStack Query.
- [x] La UI usa Tailwind + `cn` y sigue el diseño actual.
- [x] Los errores se muestran con `toast`.
- [x] RLS probado con dos usuarios.
- [x] E2E local de categorías custom (alta, edición, movimiento, archivado, histórico, dashboard y consola).
- [x] Edge Function probada en remoto con dos usuarios y aislamiento entre cuentas (2026-12-14).
- [x] `pnpm run lint` y `tsc -b` pasan.
- [x] `docs/backlog.md` actualizado.

> Checklist actualizado el 2026-12-14. La Edge Function, las categorías custom y el flujo completo de Settings están probados en remoto con usuarios desechables; responsive y teclado verificados. S-9 queda cerrado.
