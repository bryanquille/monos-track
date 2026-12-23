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

Cuando trabajes en componentes de `shared` o `features`, converge hacia un único sistema coherente. Los primitivos de `src/shared/components/ui` son la fuente de verdad; si una rama aún no los tiene (por ejemplo, `main` antes del merge de `ui-ux-experiments`), aplica el mismo criterio con los componentes existentes hasta integrarlos.

### 3.1 Formularios (Un solo estilo en Auth, Movimientos y Settings)

- Usa los primitivos compartidos de `src/shared/components/ui`:
  - `Field` + `Input` / `Select` / `Textarea` para labels, ayudas, errores y estados `aria-*`.
  - `Button` / `IconButton` para acciones; no dupliques clases de botón a mano.
- El campo estándar mantiene altura `h-11`, `px-3.5`, `rounded-lg`, borde `1px` y transición suave de foco con anillo visible (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary`).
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
- Usa el primitivo `Dialog` de `src/shared/components/ui/Dialog.tsx`:
  - Ya gestiona `<dialog>`, `.showModal()`, `::backdrop`, cierre con `Escape`, foco, restauración del foco, `aria-labelledby` y `aria-describedby`.
  - Pasa `title`, `description`, `children` y `footer`; para enviar un formulario desde el footer usa `form="id-del-formulario"` en el botón.
  - Para acciones destructivas, combina `Dialog` con `Button variant="danger"` y deshabilita el submit hasta que la confirmación sea exacta.
  - No añadas listeners manuales de scroll del body ni botones de cierre duplicados.
  - En móvil, evita pantallas completas sin cabecera fija: usa márgenes respirables o un _bottom-sheet_ limpio con cabecera fija y scroll interno.

### 3.3 Botones y Navegación

- Usa `Button` con las variantes compartidas `primary | secondary | ghost | danger` y tamaños `sm | md | lg | icon`:
  1. **Primario:** una sola acción principal por vista/modal.
  2. **Secundario:** acciones alternativas y cancelaciones.
  3. **Ghost / IconButton:** usa `IconButton` para acciones de solo icono; exige `label` y ya aplica `aria-label`/`title` con tamaño táctil `size-9`.
  4. **Peligro:** solo para acciones destructivas confirmadas.
- No recrees botones con clases sueltas; si necesitas una excepción visual, pásala por `className` sin duplicar la base.
- **Navegación (`Header` / `Navbar`):**
  - Marca siempre la ruta activa con estilo visual claro y `aria-current="page"`.
  - Añade `aria-label`, `aria-expanded` y `aria-controls` al botón de menú móvil (`HamburguerMenuButton`) y `aria-label` dinámico al selector de tema (`DarkThemeButton`).
  - Si usas mediciones dinámicas del header para el menú móvil, utiliza `ResizeObserver` en lugar de medir una sola vez al montar.

### 3.4 Gráficos y Visualización de Datos (Chart.js)

- Diseño limpio: sin bordes gruesos en barras, rejilla horizontal muy tenue (`1px`), sin líneas verticales de rejilla innecesarias y tooltips claros con cifras formateadas.
- Formatea montos con `Money` o `formatCurrency`; porcentajes con `formatPercentage`; números con `formatNumber`. No uses `$${amount.toFixed(2)}`.
- Mantén un resumen textual o tabla accesible (`sr-only` o visible) que acompañe a los `<canvas>` de `BarsChart` y `DoughnutChart`.
- Integra las categorías personalizadas del usuario con `getAvailableCategories` / `getCategoryLabel` tanto en el formulario de movimientos como en los colores/etiquetas de gráficos y rankings.

---

## 4. Estados Obligatorios de Interfaz

Ninguna vista o widget de datos está terminado si no contempla los 4 estados:

1. **Loading (Carga):** Usa `Skeleton` con las mismas dimensiones que las tarjetas, filas o gráficos finales (evita saltos de layout _CLS_). Reserva `FullScreenLoader` exclusivamente para la resolución inicial de sesión.
2. **Empty (Vacío):** Usa `EmptyState` con un mensaje claro, empático y accionable (ej. _"Aún no tienes gastos registrados en este período"_ + botón directo a registrar movimiento), nunca un contenedor en blanco ni tarjetas con `--,--` sin contexto.
3. **Error:** Usa `ErrorState` con el motivo del fallo y `onRetry` conectado a `refetch()` de TanStack Query.
4. **Success / Populated:** Datos alineados, con jerarquía visual clara entre el dato principal (monto) y los metadatos secundarios (fecha, categoría, método de pago, variación porcentual). Usa `Surface` para tarjetas/secciones y `PageHeader` para cabeceras de página.

---

## 5. Checklist de Revisión Antes de Entregar Código UI

Antes de dar por terminada cualquier tarea de interfaz en Monos Track, verifica:

- [ ] ¿Se eliminó cualquier elemento puramente decorativo o cliché de IA?
- [ ] ¿Todos los montos usan `Money` o `formatCurrency`, `font-Geist-Mono` y `tabular-nums`?
- [ ] ¿Se respetan los tokens de `src/index.css` y funciona correctamente tanto en claro como en `.dark`?
- [ ] ¿Todos los botones de icono, toggles, menús y modales tienen atributos ARIA correctos y navegación por teclado?
- [ ] ¿Están cubiertos los estados de carga (`Skeleton`), vacío (`EmptyState`) y error (`ErrorState`)?
- [ ] ¿Las fechas se parsean con `parseLocalDate` / `formatDate` / `formatTimestamp`, sin desfase de zona horaria ni sumar días manualmente?
- [ ] ¿El layout es fluido en móvil (`375px`), tablet (`768px`) y escritorio (`1280px`) sin desbordamientos horizontales ni alturas fijas que corten formularios (`min-h-dvh` en lugar de `h-screen`)?
