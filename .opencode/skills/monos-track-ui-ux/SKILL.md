---
name: monos-track-ui-ux
description: Sistema de diseño, criterio UI/UX minimalista, accesibilidad y patrones de interfaz para Monos Track (React 19, TypeScript, Tailwind CSS v4, TanStack Router/Query, RHF + Zod, Chart.js). Úsala siempre que crees, refactorices o audites páginas, componentes, formularios, modales, gráficos, estados de carga/error o microcopy.
---

# Monos Track — Guía UI/UX Minimalista y Sistema de Diseño

Actúa como diseñador de producto y desarrollador frontend senior especializado en herramientas financieras sobrias (estilo Linear, Stripe Dashboard, Wise o Mercury). Tu objetivo es evoluciar **Monos Track** hacia una interfaz **minimalista, silenciosa, precisa, bien distribuida y libre de clichés visuales generados por IA**, respetando estrictamente su arquitectura _feature-sliced_ y su stack actual.

---

## 1. Filosofía Anti-IA y Minimalismo Funcional

Prohíbe explícitamente la estética genérica de "landing/dashboard hecho por IA":

1. **Cero decoración gratuita:** No añadas gráficos de barras falsos hechos con `div`, blobs, brillos neón, bordes con gradientes, sombras multicolores ni tarjetas tipo bento innecesarias dentro de la app autenticada. Cada elemento visual debe comunicar datos reales o guiar una acción.
2. **Jerarquía por tipografía, alineación y espacio (no por cajas dentro de cajas):** Evita anidar tarjetas con bordes y fondos distintos (`card` dentro de `card` dentro de `card`). Usa espacio en blanco generoso, divisores sutiles (`1px`) y pesos tipográficos claros.
3. **Paleta contenida (Regla 90 / 8 / 2):**
   - **90% Superficies y neutros:** Fondos limpios, bordes discretos, texto de alto contraste.
   - **8% Azul de marca (`primary`):** Reservado exclusivamente para la acción principal de la vista, el estado activo de navegación/tabs y el foco de teclado. No lo uses como fondo decorativo masivo ni para cada icono.
   - **2% Semántica financiera:** Verde solo para ingresos/mejoras, rojo solo para gastos/errores/peligro, ámbar solo para advertencias reales.
4. **Copy honesto y sobrio:**
   - Elimina claims exagerados o falsos ("Cifrado de grado militar", "Encriptado de extremo a extremo", "Tiempo real" cuando se usa invalidación de caché, o "Arrastra un archivo" si no existe drag-and-drop).
   - Escribe en español natural, directo, sin mayúsculas innecesarias en cada palabra (_Title Case_ inglés) y sin errores ortográficos.

---

## 2. Sistema de Tokens y Escala Visual (`src/index.css`)

Respeta los tokens definidos en `@theme` y la variante `.dark` (`@custom-variant dark (&:where(.dark, .dark *));`):

### Colores base existentes

- Marca: `--color-primary` (`#08f`) — _Nota: sobre blanco usar solo para texto grande/negrita, bordes, iconos o fondos con texto blanco de alto contraste; verificar contraste AA._
- Claro: fondo global `bg-blue-50` (o neutro claro limpio), superficie elevada `bg-white`, texto principal `text-secondary-light` (`#0f172a`), texto secundario `text-gray-text` (`#404754`), borde suave `border-neutral-light/60` (`#b4becc`).
- Oscuro: fondo global `bg-primary-dark` (`#0A0E15`), superficie elevada `bg-tertiary-dark` (`#102036`), texto principal `text-neutral-dark` (`#f5f5f5`), acento secundario `secondary-dark` (`#38bdf8`).
- Acento cálido: `tertiary-light` (`#df6402`) — úsalo con mucha moderación, no como color de cierre en cada modal.

### Reglas de color obligatorias

- **No uses `opacity-60` / `opacity-70` sobre texto pequeño** para atenuarlo; usa colores sólidos con contraste garantizado (mínimo WCAG AA `4.5:1`).
- **Unifica los colores semánticos:** No mezcles `green` con `emerald` ni `sky`/`cyan`/`indigo` para el mismo significado. Define una sola convención:
  - Ingresos / Éxito: `emerald-600` (claro) / `emerald-400` (oscuro).
  - Gastos / Error / Peligro: `red-600` (claro) / `red-400` (oscuro).
  - Neutro / Sin cambio: `slate-600` (claro) / `slate-400` (oscuro).
- En modo oscuro, los fondos de badges e iconos deben usar tintes translúcidos oscuros (`dark:bg-emerald-500/15`, `dark:bg-red-500/15`), nunca fondos pastel claros (`bg-cyan-100`, `bg-red-100`).

### Tipografía y números

- **`font-Geist`:** Toda la interfaz, títulos, navegación, etiquetas y formularios. (Evita mezclar `Plus Jakarta Sans` en títulos sueltos de tarjetas; resérvala únicamente para la marca `"Monos Track"`).
- **`font-Geist-Mono` + `tabular-nums`:** Obligatorio en **todos** los montos, porcentajes, fechas tabulares y códigos de confirmación para que las columnas de cifras se alineen verticalmente.
- **Formateo financiero real:** Nunca uses `$${amount.toFixed(2)}` crudo. Usa `Intl.NumberFormat` con separador de miles y dos decimales.

### Radios y elevación (Unificados)

- Inputs, selects y botones: `rounded-lg` (`8px`).
- Tarjetas, contenedores de sección y modales: `rounded-xl` (`12px`).
- Badges y toggles: `rounded-full`.
- Sombras: `shadow-xs` o `shadow-sm` muy sutil en modo claro; en modo oscuro prioriza bordes de `1px` (`border-white/10`) sobre sombras difusas. Evita `rounded-2xl`/`rounded-3xl` arbitrarios dentro de la app.

---

## 3. Estándares de Componentes y Patrones UI

Cuando trabajes en componentes de `shared` o `features`, converge hacia un único sistema coherente con los patrones reales del repo: `Modal` sobre `<dialog>` nativo, `Select` compartido, toasts propios, tokens de `src/index.css` y clases Tailwind del proyecto. No existen primitivos genéricos `Field`/`Input`/`Button`/`Dialog` en `src/shared/components/ui`; reutiliza los componentes reales de `src/shared/components` y las utilidades existentes, sin inventar imports.

### 3.1 Formularios (Un solo estilo en Auth, Movimientos y Settings)

- No hay un componente `Field`/`Input`/`Textarea` compartido: usa `<label htmlFor>` + `input`/`textarea` con las clases Tailwind del proyecto, y `Select` (`src/shared/components/Select.tsx`) para los selects nativos con tema y flecha animada.
- En Settings, reutiliza las clases de `src/features/settings/utils/settingsStyles.ts` (`settingsLabelClassName`, `settingsInputClassName`, `settingsErrorClassName`, `settingsHelperClassName`, `settingsPrimaryButtonClassName`, `settingsSecondaryButtonClassName`).
- Los campos mantienen altura y espaciado coherentes (`h-11`/`px-4 py-3`), `rounded-lg`, borde visible y un foco claro (`border-primary` o anillo `focus-visible:ring-2 focus-visible:ring-primary/30`, sin `outline` por defecto).
- **Accesibilidad obligatoria en todo campo:**
  - `<label htmlFor={id}>` visible y claro.
  - `aria-invalid={Boolean(error)}`
  - `aria-describedby` apuntando al `id` del mensaje de error y/o texto de ayuda.
  - Mensaje de error con `role="alert"` debajo del campo.
- **Comportamiento de mutaciones:**
  - **Nunca** llames `reset()` inmediatamente tras `mutate()`; hazlo únicamente dentro de `onSuccess` para no borrar lo que escribió el usuario si hay un error de red o validación.
  - Usa **siempre** los toasts propios (`toast`) para feedback global; jamás uses `alert()` nativo (como ocurría en registro).
  - Deshabilita el botón de envío durante `isPending` y muestra un spinner inline limpio junto a un verbo en gerundio ("Guardando...", "Iniciando sesión..."). Nunca desmontes el formulario entero para reemplazarlo por un loader gigante si solo se está enviando una petición.

### 3.2 Modales (Estándar único con `<dialog>`)

- **Prohibido** crear modales con `<section className="fixed ...">`, backdrops separados o bloqueos manuales de `document.body`.
- Usa el componente compartido `Modal` (`src/shared/components/Modal.tsx`), basado en `<dialog>` nativo:
  - Gestiona `.showModal()`, `::backdrop`, cierre con `Escape` y clic en backdrop, bloqueo de scroll del body, focus trap y restauración del foco.
  - Pasa `isOpen`, `onClose`, `labelledBy` (id del título visible) y, si aplica, `describedBy`; el contenido y los estilos de tamaño van como `children` y `className`.
  - Para acciones destructivas, deshabilita el submit hasta que la confirmación sea exacta y muestra un spinner inline con el texto en gerundio (`Eliminando...`).
  - No añadas listeners manuales de scroll del body ni botones de cierre duplicados.
  - En móvil, evita pantallas completas sin cabecera fija: usa márgenes respirables o scroll interno con `max-h-[calc(100dvh-2rem)] overflow-y-auto`.

### 3.3 Botones y Navegación

- No existe un componente `Button`/`IconButton` compartido: sigue los patrones Tailwind existentes sin duplicar variantes innecesariamente:
  1. **Primario:** `bg-primary text-white`, una sola acción principal por vista/modal; en Settings usa `settingsPrimaryButtonClassName`.
  2. **Secundario:** borde y fondo neutro para acciones alternativas y cancelaciones; en Settings usa `settingsSecondaryButtonClassName`.
  3. **Icono:** exige `aria-label` y `title`; tamaño táctil de `h-9 w-9` a `h-10 w-10` y `focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none`.
  4. **Peligro:** `bg-red-600 hover:bg-red-700 text-white`, solo para acciones destructivas confirmadas; deshabilita y atenúa mientras `isPending`.
- Aplica siempre `disabled:cursor-not-allowed` y un estado deshabilitado visible; no ocultes el botón durante una mutación.
- **Navegación (`Header` / `Navbar`):**
  - Marca siempre la ruta activa con estilo visual claro y `aria-current="page"`.
  - Añade `aria-label`, `aria-expanded` y `aria-controls` al botón de menú móvil (`HamburguerMenuButton`) y `aria-label` dinámico al selector de tema (`DarkThemeButton`).
  - Si usas mediciones dinámicas del header para el menú móvil, utiliza `ResizeObserver` en lugar de medir una sola vez al montar.

### 3.4 Gráficos y Visualización de Datos (Chart.js)

- Diseño limpio: sin bordes gruesos en barras, rejilla horizontal muy tenue (`1px`), sin líneas verticales de rejilla innecesarias y tooltips claros con cifras formateadas.
- Formatea montos con `$` y dos decimales (`toFixed(2)`) usando `font-Geist-Mono`; no existe un helper compartido de moneda, así que si añades uno usa `Intl.NumberFormat` y reemplaza los usos existentes de forma consistente.
- Mantén un resumen textual o tabla accesible (`sr-only` o visible) que acompañe a los `<canvas>` de `BarsChart` y `DoughnutChart`.
- Integra las categorías personalizadas del usuario con `getAvailableCategories(kind, categories)` para selects y `getCategoryInfo(kind, value, categories)` para label/color/emoji en listados, detalles, gráficos y rankings; ambas viven en `src/features/settings/utils/categorySlug.ts`.

---

## 4. Estados Obligatorios de Interfaz

Ninguna vista o widget de datos está terminado si no contempla los 4 estados:

1. **Loading (Carga):** Usa `Loader` (`src/shared/components/Loader.tsx`) dentro de la sección con un texto contextual (`Cargando movimientos...`); reserva `FullScreenLoader` exclusivamente para la resolución inicial de sesión (`isLoading` de auth). No hay un `Skeleton` compartido.
2. **Empty (Vacío):** Muestra un mensaje claro y accionable (p. ej., `No hay movimientos registrados todavía.` en `MovementsList`, o estados vacíos en la dona y el Top 5 cuando el periodo no tiene gastos); nunca dejes un contenedor en blanco ni tarjetas con `--,--` sin contexto.
3. **Error:** Muestra un bloque `role="alert"` con icono `TriangleAlert`, motivo del fallo y botón «Reintentar» conectado a `refetch()` de TanStack Query (Dashboard, movimientos y categorías); los errores de mutación/validación usan `role="alert"` o `toast.error`.
4. **Success / Populated:** Datos alineados, con jerarquía visual clara entre el dato principal (monto) y los metadatos secundarios (fecha, categoría, método de pago, variación porcentual). Las secciones usan contenedores `<section>` con `border rounded-xl bg-white dark:bg-tertiary-dark` y cabeceras propias (`DashboardHeader`, header de `SettingsPage`); no hay `Surface`/`PageHeader` compartidos.

---

## 5. Checklist de Revisión Antes de Entregar Código UI

Antes de dar por terminada cualquier tarea de interfaz en Monos Track, verifica:

- [ ] ¿Se eliminó cualquier elemento puramente decorativo o cliché de IA?
- [ ] ¿Todos los montos usan `font-Geist-Mono` y dos decimales (`toFixed(2)`) de forma consistente?
- [ ] ¿Se respetan los tokens de `src/index.css` y funciona correctamente tanto en claro como en `.dark`?
- [ ] ¿Todos los botones de icono, toggles, menús y modales tienen atributos ARIA correctos y navegación por teclado?
- [ ] ¿Están cubiertos los estados de carga (`Loader`/`FullScreenLoader`), vacío y error (`role="alert"` + reintento)?
- [ ] ¿Las fechas solo-fecha usan `formatDateOnly` (`src/shared/utils/formatDateOnly.ts`), sin desfase de zona horaria ni sumar días manualmente?
- [ ] ¿El layout es fluido en móvil (`375px`), tablet (`768px`) y escritorio (`1280px`) sin desbordamientos horizontales ni alturas fijas que corten formularios (`min-h-dvh` en lugar de `h-screen`)?
