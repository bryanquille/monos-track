# Monos Track - Análisis UI/UX y sistema visual

> Documento técnico de referencia sobre la interfaz, experiencia de usuario, sistema visual e implementación de Monos Track.
>
> - Fecha: 2026-11-30
> - Commit de referencia: `fea6957`
> - Alcance: UI pública, autenticación, dashboard, movimientos, configuración, componentes compartidos, estilos, accesibilidad y responsive.
> - Método: análisis estático del código fuente, revisión de estilos Tailwind, rutas, formularios, hooks, stores y documentación del repositorio.
> - Nota: este documento describe la implementación actual a partir del código. No sustituye una revisión visual en navegador, pruebas con lector de pantalla ni una auditoría formal de contraste.

---

## 1. Resumen ejecutivo

Monos Track es una aplicación de finanzas personales construida como una SPA con React 19, TypeScript, Vite, TanStack Router, TanStack Query, Zustand, Supabase y Tailwind CSS v4.

La interfaz sigue una dirección visual de producto fintech moderno:

- Fondo azul muy claro en tema claro y azul casi negro en tema oscuro.
- Azul intenso como color de marca y acción.
- Superficies blancas, grises azuladas y azul marino.
- Tipografía Geist para la interfaz.
- Geist Mono para cifras y datos financieros.
- Plus Jakarta Sans para la marca y algunos títulos de tarjetas.
- Tarjetas redondeadas, bordes suaves, sombras discretas y transiciones cortas.
- Landing con estética de producto SaaS, bloques tipo bento y mensajes aspiracionales.
- Dashboard con jerarquía clara: filtros, tarjetas de resumen, gráficos y ranking de gastos.
- Settings organizado en tarjetas apiladas, con una zona de peligro visualmente diferenciada.

La experiencia es funcional y coherente en lo esencial, pero hay diferencias importantes entre pantallas:

- Los formularios de autenticación, movimientos y settings no comparten un componente base ni exactamente los mismos estilos.
- Los modales de movimientos no usan la misma solución accesible que el modal de eliminación de cuenta.
- Los estados de carga, error y vacío no están cubiertos de forma uniforme.
- Algunas promesas visuales de la landing y de movimientos no coinciden con el comportamiento real.
- Las categorías personalizadas existen en Settings, pero todavía no se usan en el formulario de movimientos.
- La app no tiene una capa de componentes de diseño formal: gran parte de los estilos vive en clases Tailwind repetidas dentro de cada página.

En conjunto, la UI tiene una identidad reconocible y una base sólida. El principal margen de mejora está en convertir los patrones repetidos en un sistema de componentes, completar los estados de interfaz y cerrar las brechas de accesibilidad y consistencia.

---

## 2. Cómo está construida la aplicación

### 2.1 Stack principal

| Capa | Tecnología | Uso en la interfaz |
|---|---|---|
| UI | React 19 | Componentes funcionales y composición por features |
| Lenguaje | TypeScript estricto | Tipos de formularios, datos, props y rutas |
| Bundler | Vite 8 | Desarrollo y build |
| Estilos | Tailwind CSS v4 con `@tailwindcss/vite` | Utilidades, tema, dark mode y responsive |
| Rutas | TanStack Router | Rutas por archivo, layouts y guards `beforeLoad` |
| Datos remotos | TanStack Query | Lectura de movimientos, mutaciones e invalidación |
| Estado local | Zustand | Sesión, tema y menú hamburguesa |
| Formularios | React Hook Form + Zod | Validación y manejo de errores |
| Backend | Supabase | Auth, Postgres, Storage y Edge Functions |
| Gráficos | Chart.js + `react-chartjs-2` | Barras y doughnut |
| Iconos | `lucide-react` | Iconografía de navegación, acciones y estados |
| Toasts | `sileo` | Confirmaciones y errores |
| Utilidad de clases | `clsx` + `tailwind-merge` mediante `cn()` | Composición condicional de clases |

Configuración relevante:

- `vite.config.ts` activa TanStack Router con `autoCodeSplitting`, el plugin de React, Tailwind y React Compiler.
- `src/index.css` carga las fuentes, importa Tailwind, define el dark mode y declara los tokens del tema.
- `src/main.tsx` crea el `QueryClientProvider` y monta `App`.
- `src/app/App.tsx` crea el router con el árbol generado.
- `src/app/RootComponent.tsx` sincroniza la sesión de Supabase, aplica el tema, monta el `Toaster` y muestra el loader global.
- No hay librería de componentes UI, sistema de iconos propio ni librería de modales.
- No hay CSS modules ni CSS-in-JS. Todo el estilo se expresa con Tailwind y algunos valores inline para colores dinámicos.

### 2.2 Cadena de arranque

```text
index.html
  -> src/main.tsx
     -> QueryClientProvider
        -> App
           -> RouterProvider
              -> RootComponent
                 -> sync de Supabase Auth
                 -> aplicación del tema .dark
                 -> Toaster global
                 -> Outlet
                    -> AppLayout (_app)
                       -> Header
                       -> main
                          -> Home / Dashboard / Movements / Settings
                       -> Footer
```

Las páginas de login y registro no usan `AppLayout`. Son pantallas completas con su propio split visual y sin header ni footer.

### 2.3 Rutas

| Ruta | Layout | Acceso | Componente |
|---|---|---|---|
| `/` | `_app` | Público; si hay sesión redirige a `/dashboard` | `HomePage` |
| `/login` | Sin layout | Público; si hay sesión redirige a `/dashboard` | `LoginPage` |
| `/register` | Sin layout | Público; si hay sesión redirige a `/dashboard` | `RegisterPage` |
| `/dashboard` | `_app` | Protegido | `DashboardPage` |
| `/dashboard/movements` | `_app` | Protegido | `MovementsRegisterPage` |
| `/dashboard/settings` | `_app` | Protegido | `SettingsPage` |

Los guards viven en `beforeLoad`. Si el store de auth todavía está cargando, consultan `supabase.auth.getSession()` antes de decidir. Las rutas protegidas redirigen a `/login` con un parámetro `redirect`, pero el login actual no consume ese parámetro para volver a la ruta original.

### 2.4 Organización por features

```text
src/
├─ app/                  arranque, root component, router
├─ assets/               logo e imágenes
├─ features/
│  ├─ auth/              login, registro, store, schemas
│  ├─ dashboard/         tarjetas, filtros, gráficos, hooks
│  ├─ home/              landing pública
│  ├─ movements/         formulario, listado, detalle, edición, borrado
│  └─ settings/          perfil, preferencias, seguridad, peligro
├─ routes/               rutas por archivo y guards
└─ shared/
   ├─ components/        header, footer, loader, logo, password strength
   ├─ constants/         categorías, meses, métodos de pago
   ├─ hooks/             mostrar contraseña, medir elementos
   ├─ layouts/           AppLayout
   ├─ lib/               Supabase, QueryClient
   ├─ schemas/           passwordSchema compartido
   ├─ stores/            tema, menú hamburguesa
   └─ utils/             cn
```

### 2.5 Modelo de estado

| Estado | Tecnología | Ubicación |
|---|---|---|
| Usuario autenticado | Zustand | `src/features/auth/store/authStore.ts` |
| Tema claro/oscuro | Zustand + `persist` | `src/shared/stores/themeStore.ts` |
| Menú hamburguesa | Zustand | `src/shared/stores/hambMenuStore.ts` |
| Datos financieros | TanStack Query, key `['financial-data']` | Dashboard y movimientos |
| Categorías personalizadas | TanStack Query, key `['user-categories', userId]` | Settings |
| Formularios | React Hook Form | Auth, movimientos y settings |
| Modales y tabs | `useState` local | Movimientos y settings |
| Toasts | `sileo` | Hooks y componentes |

---

## 3. Sistema de diseño

### 3.1 Dirección visual

La interfaz combina dos registros:

1. **Producto financiero sereno y funcional**
   - superficies claras;
   - azul de marca;
   - cifras en mono;
   - tarjetas suaves;
   - densidad baja/ media;
   - foco en lectura rápida de datos.

2. **Landing SaaS aspiracional**
   - mensajes sobre precisión, seguridad e ingeniería;
   - fondos con gradientes;
   - bloques de características;
   - gráficos decorativos hechos con divs;
   - iconos grandes;
   - llamadas a la acción de alto contraste.

El resultado es una identidad consistente en color y forma, pero con una diferencia de tono entre la landing, el área autenticada y settings.

### 3.2 Tokens de color

Los tokens están definidos en `src/index.css` dentro de `@theme`.

```css
@theme {
  --color-primary: #08f;
  --color-secondary-light: #0f172a;
  --color-tertiary-light: #df6402;
  --color-neutral-light: #b4becc;
  --color-primary-dark: #0A0E15;
  --color-secondary-dark: #38bdf8;
  --color-tertiary-dark: #102036;
  --color-neutral-dark: #f5f5f5;
  --color-gray-text: #404754;
  --font-Geist: "Geist", sans-serif;
  --font-Geist-Mono: "Geist Mono", monospace;
  --font-Plus-Jakarta-Sans: "Plus Jakarta Sans", sans-serif;
}
```

Equivalencias y uso:

| Token | Hex | Uso principal |
|---|---|---|
| `primary` | `#0088ff` | CTA, enlaces, foco, tabs activos, iconos de marca |
| `secondary-light` | `#0f172a` | Texto principal en claro, paneles oscuros de auth |
| `tertiary-light` | `#df6402` | Acento naranja en cierres de modales, bordes y detalles |
| `neutral-light` | `#b4becc` | Bordes, fondos de tarjetas, texto atenuado |
| `primary-dark` | `#0A0E15` | Fondo global oscuro, fondo de modales |
| `secondary-dark` | `#38bdf8` | Acento celeste, iconos y gradientes |
| `tertiary-dark` | `#102036` | Superficies elevadas en oscuro: header, footer, cards |
| `neutral-dark` | `#f5f5f5` | Texto claro sobre fondos oscuros |
| `gray-text` | `#404754` | Texto secundario y descripciones |

El token `--color-primary: #08f` se resuelve como `#0088ff`.

Además de los tokens, la interfaz usa colores directos de la paleta Tailwind:

| Familia | Uso |
|---|---|
| `blue-50` | Fondo de página en tema claro |
| `white` | Superficies principales en claro |
| `red-500`, `red-600`, `red-700` | Errores, gastos, peligro |
| `green-500`, `green-600`, `emerald-500` | Ingresos, éxito, archivo cargado |
| `yellow-500`, `yellow-600` | Advertencia, edición, tendencia |
| `orange-500` | Contraseña débil |
| `sky-500` | Balance y acentos |
| `cyan-100`, `cyan-500` | Ingresos, loader |
| `indigo-500` | Información neutra |
| `purple-500` | Loader |
| `gray-500`, `gray-900` | Bordes de selects y centro del loader |
| `zinc-300`, `zinc-600`, `zinc-700`, `zinc-800` | Estados vacíos de contraseña y texto del loader |
| `slate-100` | Borde decorativo en landing |

Mapa semántico actual:

| Intención | Color actual | Consistencia |
|---|---|---|
| Acción principal | `primary` | Alta |
| Texto principal claro | `secondary-light` | Alta |
| Texto secundario | `gray-text` + `opacity` | Media |
| Superficie clara | `white` / `neutral-light/50` | Media |
| Superficie oscura | `tertiary-dark` / `primary-dark` | Alta |
| Éxito | `green-*` / `emerald-*` | Media |
| Error | `red-*` | Alta |
| Advertencia | `yellow-*` / `orange-*` | Media |
| Información | `indigo-*` / `primary` | Media |
| Ingreso | `green-*` / `cyan-*` | Media |
| Gasto | `red-*` | Alta |
| Peligro | `red-*` | Alta |

Observaciones:

- `primary` sobre blanco ronda un contraste de 3.5:1, suficiente para texto grande en negrita, pero ajustado o insuficiente para texto normal de 16 px. Los enlaces y botones pequeños con texto blanco sobre `primary` deben revisarse con una herramienta de contraste.
- Muchos textos secundarios usan `opacity-60`, `opacity-70` o `text-*/60`. El contraste efectivo baja y puede fallar en tamaños pequeños.
- El tema oscuro no define tokens semánticos de éxito, error, advertencia o información. Usa variantes directas de Tailwind.
- El fondo claro de página es `blue-50`, que no es un token del tema; el fondo oscuro sí es `primary-dark`.

### 3.3 Tipografía

Fuentes cargadas desde Google Fonts en `src/index.css:1`:

```css
@import url("https://fonts.googleapis.com/css2?family=Geist+Mono:wght@100..900&family=Geist:wght@100..900&family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&display=swap");
```

| Fuente | Token | Uso |
|---|---|---|
| Geist | `font-Geist` | Cuerpo, navegación, formularios, títulos generales |
| Geist Mono | `font-Geist-Mono` | Montos, porcentajes, frase de confirmación, valores financieros |
| Plus Jakarta Sans | `font-Plus-Jakarta-Sans` | Marca "Monos Track" y títulos de tarjetas financieras |

Rasgos:

- `body` aplica `font-Geist`.
- Geist cubre pesos 100 a 900.
- Plus Jakarta Sans cubre 200 a 800, también itálica.
- Los encabezados usan `font-semibold`, `font-bold` o `font-medium` según la pantalla.
- Los montos usan `font-Geist-Mono` con `font-semibold` o `font-bold`.
- La landing usa el mismo Geist para títulos grandes; no usa Plus Jakarta de forma general.
- El logo escrito "Monos Track" usa Plus Jakarta con `font-bold`.
- El título de `FinancialCard` usa Plus Jakarta a `18px` y `opacity-65`.

Escala observada:

| Nivel | Clases / tamaño | Dónde |
|---|---|---|
| Hero | `text-4xl md:text-6xl` | Home |
| Título de sección | `text-4xl` | Home |
| Título de página | `text-3xl font-bold` | Settings |
| Título de panel | `text-xl font-semibold` | Dashboard |
| Título de lista | `text-4xl` | Movimientos |
| Título de tarjeta | `text-xl font-semibold` / `text-2xl font-semibold` | Charts / Home |
| Monto principal | `text-2xl font-semibold font-Geist-Mono` | FinancialCard |
| Monto de detalle | `text-3xl font-bold font-Geist-Mono` | Modal de detalle |
| Cuerpo | `text-base` por defecto | General |
| Secundario | `text-sm` | Formularios, ayudas |
| Microcopy | `text-xs` | Ayudas, tablas, requisitos |

La mezcla de Plus Jakarta Sans solo en marca y tarjetas financieras no forma una escala tipográfica formal; se percibe como un acento puntual.

### 3.4 Radios, bordes, sombras y espaciado

| Recurso | Valores usados | Uso |
|---|---|---|
| Radio | `rounded-md` | Inputs, botones pequeños, selects |
| Radio | `rounded-lg` | Botones, campos de settings, listas |
| Radio | `rounded-xl` | Shell principal, header de settings, tarjetas |
| Radio | `rounded-2xl` | FinancialCard, charts, modales de movimiento |
| Radio | `rounded-3xl` | Tarjetas de la landing |
| Radio | `rounded-full` | Avatares, badges, toggle, iconos circulares |
| Borde | `border` | Tarjetas y separadores |
| Borde | `border-2` | Inputs de auth, movimientos y settings |
| Borde | `border-dashed` | Dropzone de comprobante |
| Sombra | `shadow-sm` | Tarjetas, listas |
| Sombra | `shadow-md` | Top 5 de gastos |
| Sombra | `shadow-lg` | Modales |
| Sombra | `shadow-neutral-light/...` | Sombras teñidas en claro |
| Sombra | `dark:shadow-neutral-dark/...` | Sombras teñidas en oscuro |

Patrones de espaciado:

- Contenedor de página: `w-[95%] max-w-7xl mx-auto`.
- Home: `w-[90%] max-w-7xl`.
- Padding de página: `p-4`, `md:p-8`.
- Padding de tarjeta: `p-4`, `p-6`, `p-8`.
- Formularios: `px-5 py-3`.
- Botones: `px-4 py-2.5` o `px-6 py-4`.
- Separación entre secciones: `gap-4`, `gap-6`, `mb-6`, `mt-8`, `mt-14`.
- No hay una escala de spacing propia; se usan utilidades estándar de Tailwind y bastantes valores arbitrarios.

### 3.5 Breakpoints y layout responsive

Tailwind v4 mantiene los breakpoints estándar:

| Breakpoint | Ancho | Uso en la app |
|---|---|---|
| `sm` | 40rem / 640px | Botones y grids internos |
| `md` | 48rem / 768px | Navegación de escritorio, tablas, columnas |
| `lg` | 64rem / 1024px | Split de auth, layout amplio |
| `xl` | 80rem / 1280px | Ajustes de formularios de registro |
| `2xl` | 96rem / 1536px | No se usa de forma explícita |

Contenedores y medidas frecuentes:

- `max-w-7xl`: 80rem / 1280px.
- `max-w-140`: 35rem / 560px.
- `max-w-120`: 30rem / 480px.
- `max-w-107.5`: 26.875rem / 430px.
- `max-w-100`: 25rem / 400px.
- `max-w-125`: 31.25rem / 500px.
- `max-w-150`: 37.5rem / 600px.
- `h-114`: 28.5rem / 456px.
- `h-80`: 20rem / 320px.
- `h-96`: 24rem / 384px.
- `h-30`: 7.5rem / 120px.
- `max-w-80`: 20rem / 320px.
- `max-w-70`: 17.5rem / 280px.
- `max-w-50`: 12.5rem / 200px.

### 3.6 Iconografía e imágenes

- Iconografía: `lucide-react`, trazo lineal, tamaños `14`, `16`, `18`, `20`, `22`, `26`, `28`, `30`, `36`, `38`, `40`, `96`, `100`, `130`, `150`.
- Logo: `src/assets/images/monos-track-logo-circle.webp` con fallback a `.png`; se usa en header, footer, login, registro y loader de marca.
- Favicons: conjunto completo en `favicons/` con tamaños para navegador, Apple y Windows.
- No hay imágenes de producto ni fotografías en la app.
- La landing usa un gráfico de barras decorativo hecho con divs y un conjunto de iconos de dispositivos (`Smartphone`, `Tablet`, `Laptop`).
- El avatar de perfil es un icono `UserCircle`, no una imagen real; el código conserva un `TODO` para cambiarlo por una foto de perfil.

### 3.7 Animación y movimiento

| Elemento | Movimiento |
|---|---|
| Header / nav móvil | `transform` con `duration-300` |
| Botón de tema | Desplazamiento del indicador con `duration-300` |
| Hamburguesa | Rotación y desplazamiento de barras con `duration-300` |
| Botones | `transition-colors` / `transition-all` con `duration-200` |
| Toggle ingreso/gasto | Indicador absoluto con `transition-all duration-200` |
| Loader | Anillo degradado con `animate-spin`, barras con `bounce` y puntos con `ping` |
| Fuerza de contraseña | Barras con `transition-all duration-300` |
| Backscreen | `translate-x` con `duration-300` |

No hay una estrategia de `prefers-reduced-motion`; las animaciones se aplican siempre.

### 3.8 Componentes base reales

No existe una carpeta de primitives UI. Los patrones se repiten:

- Botón primario.
- Botón secundario.
- Botón de peligro.
- Botón icono.
- Input de texto.
- Select.
- Textarea.
- Card.
- Badge.
- Toggle.
- Tabs.
- Modal.
- Toast.
- Empty state.
- Loader.
- Tabla.
- Lista de tarjetas.

La única abstracción compartida relevante para settings son las clases de `src/features/settings/utils/settingsStyles.ts`:

```ts
settingsLabelClassName
settingsInputClassName
settingsErrorClassName
settingsHelperClassName
settingsPrimaryButtonClassName
settingsSecondaryButtonClassName
```

Estas clases no se reutilizan en auth ni en movimientos, por lo que los formularios tienen tres estilos de input distintos.

---

## 4. Shell de la aplicación

### 4.1 Fondo y estructura global

`body`:

```css
@apply h-full min-h-screen overflow-x-hidden flex justify-center items-center font-Geist bg-blue-50 dark:bg-primary-dark;
```

`#root`:

```css
@apply w-full h-full min-h-screen overflow-x-hidden relative flex flex-col justify-between items-center gap-4;
```

Efecto:

- El contenido se centra horizontalmente.
- La app ocupa el alto de la ventana.
- El footer queda al final gracias a `justify-between` y `mt-auto`.
- El overflow horizontal está bloqueado globalmente.
- El fondo cambia entre azul muy claro y azul casi negro.

### 4.2 Header

`src/shared/components/header/Header.tsx`

- Header `w-[95%] max-w-7xl`, `mt-2.5`, `px-4 py-2`, `rounded-xl`.
- Fondo `bg-white` en claro y `bg-tertiary-dark` en oscuro.
- `z-40` para quedar por encima del contenido.
- Contiene marca, navegación, tema, avatar, logout y hamburguesa.
- En escritorio (`md`), la nav es relativa y se alinea a la derecha.
- En móvil, la nav es fija y se posiciona con variables CSS calculadas a partir del tamaño y la posición del header.

Elementos visibles:

- `BrandLogo`: logo + "Monos Track", enlace a `/`.
- `Navbar`: enlaces si hay sesión; login/registro si no.
- `DarkThemeButton`: visible en escritorio si hay sesión; en móvil se mueve dentro de la nav.
- `UserCircle`: avatar genérico cuando hay sesión.
- Botón de logout: icono en escritorio; texto + icono dentro de la nav móvil.
- `HamburguerMenuButton`: solo móvil.

Navegación autenticada:

- "Panel principal" -> `/dashboard`.
- "Registrar Movimientos" -> `/dashboard/movements`.
- "Perfil" -> `/dashboard/settings`.
- "Cerrar sesión" en móvil.

Navegación pública:

- "Iniciar Sesión" -> `/login`.
- "Registrarse" -> `/register`.

Detalles de UX:

- No hay estado activo visible para las rutas autenticadas. El enlace de login tiene una clase `[&.active]` que solo aplica a la variante pública.
- La hamburguesa no tiene `aria-label`, `aria-expanded` ni `aria-controls`.
- El botón de tema no tiene nombre accesible ni estado `aria-pressed`.
- El avatar no es un enlace ni un menú; es decorativo.
- La medición del header se hace una sola vez al montar (`useElementHeight`), sin `ResizeObserver`; tras rotar o redimensionar, la nav móvil puede quedar desalineada.
- El menú móvil se cierra al navegar y bloquea el scroll del body con la clase `no-scroll`.

### 4.3 Mobile nav y backscreen

- `Navbar` móvil: `fixed`, ancho `3/5`, fondo blanco/azul marino, `rounded-xl`.
- Posición: `top` = altura del header + 28 px; `left` = ancho del header + posición izquierda del header.
- Estado cerrado: `translate-x-[300%]`; estado abierto: `-translate-x-full`.
- `BackScreen`: capa fija con `bg-secondary-light/70`, `backdrop-blur-sm`, también con transición de `translate-x`.
- El body se bloquea con `.no-scroll` cuando el menú está abierto.

### 4.4 Footer

`src/shared/components/Footer.tsx`

- `w-full max-w-7xl`, `px-8 py-6`, fondo blanco/azul marino.
- Logo + "Monos Track" en Plus Jakarta.
- Texto: "© 2026 Monos Track. Finanzas Técnicamente Empáticas."
- No incluye enlaces legales, de privacidad ni de contacto.
- Solo aparece en rutas dentro de `_app`; login y registro no tienen footer.

---

## 5. Análisis por pantalla

## 5.1 Home

Archivo: `src/features/home/pages/HomePage.tsx`

### Estructura

1. **Hero**
   - Badge con icono de verificación y texto "Finanzas Técnicamente Empáticas".
   - `h1` visualmente oculto con "Monos Track".
   - Titular grande: "Seguimiento de datos de alta frecuencia diseñado para la precisión."
   - Párrafo descriptivo.
   - CTA "Comienza Gratis" a `/register`.

2. **Sección "Diseño para la claridad"**
   - Introducción y grid tipo bento.
   - Tarjeta grande "Análisis en Tiempo Real" con gráfico decorativo de barras.
   - Tarjeta "Seguridad de Precisión".
   - Tarjeta "Flujo Inteligente".
   - Tarjeta ancha "Ingeniería Sin Fronteras" con iconos de dispositivos.

3. **CTA final**
   - Fondo `primary` en claro y `tertiary-dark` en oscuro.
   - "¿Listo para la Precisión Técnica?"
   - CTA "Comienza Gratis".

### Lenguaje visual

- Mucho aire vertical, titulares grandes, bordes redondeados y tarjetas.
- Los gráficos son decorativos, no datos reales.
- El bloque de dispositivos comunica multiplataforma.
- La landing usa tarjetas `rounded-3xl` y sombras suaves, un lenguaje distinto al `rounded-xl` del área autenticada.
- En oscuro, las tarjetas pasan a `tertiary-dark`.

### Responsive

- Grid de features: 1 columna en móvil, 3 en `md`.
- La primera y la última tarjeta ocupan 2 columnas en `md`.
- En `lg`, algunas tarjetas cambian a fila.
- Los visuales decorativos se ocultan en móvil.
- El CTA final aumenta padding en `md` y `lg`.

### Problemas de UX / copy

- Hay errores ortográficos y de acentuación en la landing:
  - "comprete" por "compromete".
  - "Unete" por "Únete".
  - "estan" por "están".
  - "arquitectonica" por "arquitectónica".
  - "finaciera" por "financiera".
  - "analístas" por "analistas".
- La landing promete "tiempo real", pero la app no usa suscripciones Realtime; actualiza por invalidación de queries.
- "Seguridad de Precisión" dice "Cifrado de grado militar". Es una afirmación de marketing que no se verifica en el código.
- El CTA final repite exactamente el mismo texto que el CTA del hero.
- La sección usa `h2` y `h3`, pero el `h1` real está oculto; la jerarquía semántica es correcta, aunque el título visible más importante es un `h2`.

---

## 5.2 Login

Archivos:

- `src/features/auth/pages/LoginPage.tsx`
- `src/features/auth/components/LoginForm.tsx`
- `src/features/auth/components/LoginButton.tsx`

### Layout

- Pantalla completa, sin header ni footer.
- `DarkThemeButton` absoluto arriba a la derecha.
- Split en `lg`:
  - Mitad izquierda: formulario.
  - Mitad derecha: panel visual con gradiente radial.
- En móvil solo se ve el formulario; el logo y nombre aparecen encima del formulario.

### Panel izquierdo

- Fondo blanco en claro y `primary-dark` en oscuro.
- Título "Bienvenido de nuevo".
- Subtítulo "Ingresa a tu cuenta para continuar".
- Logo y marca en móvil.
- Formulario:
  - Email.
  - Contraseña con ojo para mostrar/ocultar.
  - Botón "Iniciar sesión" con flecha.
- Footer: "¿No tienes una cuenta? Registrate aquí".
- El enlace "Registrate aquí" es el CTA secundario.

### Panel derecho

- Solo visible en `lg`.
- Gradiente radial `from-secondary-dark from-5% to-primary`; en oscuro `from-secondary-light from-30% to-primary-dark`.
- Logo, marca, claim: "El centro de mando para tus activos financieros. Seguro, rápido y diseñado para la precisión."
- Gráfico de barras decorativo con seis barras de distintas alturas y opacidades.

### Estados y comportamiento

- Mientras `isPending`, el formulario se reemplaza por `Loader` con texto "Iniciando sesión".
- Error de credenciales mediante `sileo.error` con título "Error al iniciar sesión." y el mensaje de Supabase.
- Validación:
  - Email requerido y con formato.
  - Contraseña mínimo 8 caracteres, máximo 100.
- El formulario llama `reset()` inmediatamente después de `mutate`, no en `onSuccess`; si falla, el usuario pierde lo escrito.
- El campo de contraseña no tiene `aria-invalid` ni `aria-describedby`; los errores no están enlazados formalmente al input.
- El botón de ojo no tiene `aria-label`.

### Observaciones de diseño

- Es la pantalla más "de producto" de la app: split, gradiente, claim y visual decorativo.
- El fondo radial y el gráfico de barras no tienen equivalente en el dashboard real.
- El botón de tema absoluto puede solaparse con contenido en pantallas muy estrechas.
- `h-screen` en la sección izquierda puede provocar recorte si el formulario crece.

---

## 5.3 Register

Archivos:

- `src/features/auth/pages/RegisterPage.tsx`
- `src/features/auth/components/RegisterForm.tsx`
- `src/features/auth/components/RegisterButton.tsx`

### Layout

- Pantalla completa, sin header ni footer.
- `DarkThemeButton` absoluto arriba a la derecha.
- Split en `lg`:
  - Mitad izquierda: formulario.
  - Mitad derecha: panel de beneficios.
- En móvil se muestra solo el formulario; logo y marca en la cabecera.

### Panel izquierdo

- Fondo blanco/oscuro, padding amplio.
- Cabecera:
  - `h1` oculto "Registro".
  - Texto "Comienza ahora".
  - Descripción "Registrate para gestionar tus movimientos con precisión técnica."
- Formulario en grid de 2 columnas:
  - Nombre(s).
  - Apellido(s).
  - Email.
  - Contraseña.
  - Confirmar contraseña.
  - Checkbox de términos.
  - Botón "Registrarse".
- Separador y footer: "¿Ya tienes una cuenta? Inicia Sesión".

### Panel derecho

- Solo en `lg`.
- Gradiente diagonal en claro y oscuro.
- Logo y marca.
- Claim: "Gestión finaciera de alto nivel."
- Descripción sobre analistas y flujos de capital.
- Dos tarjetas:
  - "Seguridad bancaria" con icono de escudo.
  - "Análisis inteligente" con icono de gráfico.

### Validación y estados

- `mode: 'onChange'`.
- Nombre y apellido: requeridos, máximo 50.
- Email: requerido y válido.
- Contraseña: mínimo 8, mayúscula, número y carácter especial.
- Confirmación debe coincidir.
- Términos obligatorios.
- `PasswordStrength` aparece al enfocar la contraseña y se oculta al perder el foco.
- Mientras `isPending`, se muestra un `Loader` con "Creando cuenta".
- Al registrarse con éxito se usa `alert()` nativo; en error también se usa `alert()`. Es el único flujo principal que no usa `sileo`.
- El formulario se resetea inmediatamente después de `mutate`, antes de confirmar el resultado.
- El checkbox de términos está escalado con `transform scale-150`, lo que puede romper la alineación y el área de toque.
- No hay enlaces reales a términos o privacidad; el texto los menciona pero no son clicables.

### Observaciones de diseño

- El formulario es más denso que el de login y usa dos columnas desde `md`/`xl`.
- El panel derecho comunica confianza y análisis, pero no muestra una previsualización real del producto.
- Hay una errata visible: "finaciera".
- La expresión "analístas" también tiene acentuación incorrecta.

---

## 5.4 Dashboard

Archivos:

- `src/features/dashboard/pages/DashboardPage.tsx`
- `src/features/dashboard/components/*`
- `src/features/dashboard/hooks/*`

### Estructura

- Sección principal `w-[95%] max-w-7xl`, borde, `rounded-xl`, fondo blanco/azul marino.
- Header interno.
- Filtros.
- Grid de 3 tarjetas.
- Gráfico de barras.
- Grid de 2 columnas: doughnut + Top 5.

### Header

- Fondo `neutral-light/50` en claro y `secondary-light` en oscuro.
- `UserName`: "Bienvenido, Nombre Apellido" en `text-3xl font-semibold`.
- Título "Panel principal".
- Subtítulo "Resumen de Finanzas".
- Fecha actual con `MONTH_NAMES` en formato "Noviembre, 2026".
- El `<time dateTime="...">` recibe el texto visible, no una fecha ISO; es semánticamente inválido.

### Filtros

- Título "Filtrar".
- Selects nativos "Año" y "Mes".
- El formulario no tiene botón de envío: el cambio se refleja en vivo mediante `useWatch`.
- Años disponibles: años presentes en datos + año actual + opción "Escoger un año".
- Meses disponibles: todos si el año no es el actual; hasta el mes actual si es el año actual.
- Valores de mes en minúsculas; etiquetas capitalizadas.
- Estilos:
  - `border-2 border-gray-500 rounded-md`;
  - `py-1 px-2`;
  - opciones con `dark:text-secondary-light`.
- No hay opción "Todos los meses" ni "Todo el año" como etiqueta explícita; se usa "Escoge un mes" / "Escoger un año" para el estado vacío.
- El orden de los años depende del orden de inserción del `Set`; no se ordena explícitamente.

### Tarjetas financieras

Componente: `FinancialCard.tsx`

- Artículo `rounded-2xl`, fondo `neutral-light/60` en claro y `neutral-light/20` en oscuro.
- Icono en caja `rounded-md`:
  - Ingresos: fondo `cyan-100`, icono `primary`, `BanknoteArrowUp`.
  - Gastos: fondo `red-100`, icono `red-500`, `BanknoteArrowDown`.
  - Balance: fondo `sky-100`, icono `sky-500`, `Info`.
- Título en Plus Jakarta, 18 px, opacidad 65.
- Monto en Geist Mono, 2xl, semibold.
- Si no hay año seleccionado:
  - Monto `--,--`.
  - Pie: "Selecciona un año para ver la información" en índigo.
- Balance:
  - Pie: "Última actualización hace ...".
- Ingresos:
  - Tendencia positiva: verde + `TrendingUp`.
  - Tendencia negativa: rojo + `TrendingDown`.
- Gastos:
  - Aumento: rojo + `TrendingUp`.
  - Disminución: verde + `TrendingDown`.
- Sin cambio: índigo + `CircleEqual`.
- Los porcentajes se calculan contra el mes o año anterior.
- No hay separador de miles ni formato local; se usa `toFixed(2)` y prefijo `$`.

### Gráfico de barras

Componente: `BarsChart.tsx`

- Contenedor `w-full`, `h-80`, `md:h-96`, `lg:h-114`, `rounded-2xl`, fondo `neutral-light/20`.
- Título "Ingresos vs. Gastos".
- Series:
  - Ingresos: `rgb(53, 162, 235)`.
  - Gastos: `rgb(255, 99, 132)`.
- Opciones:
  - `responsive: true`.
  - `maintainAspectRatio: false`.
  - Título 20 px bold.
  - Leyenda 14 px arriba.
  - Ticks 12 px.
- Colores del tema:
  - Título/leyenda/ticks: `#f5f5f5` en oscuro, `#0f172a` en claro.
  - Grid: `#81878faa` en oscuro, `#565b6166` en claro.
- Modos de datos:
  - Año actual: meses disponibles hasta el mes actual.
  - Año pasado: todos los meses.
  - Mes seleccionado: últimos 6 meses, incluyendo meses del año anterior.
- Cuando no hay año seleccionado, la etiqueta es "Sin datos para mostrar" y las series van vacías.
- El canvas no tiene tabla alternativa ni descripción textual accesible.

### Gráfico doughnut

Componente: `DoughnutChart.tsx`

- Fondo `neutral-light/20`, `rounded-2xl`.
- Título "Gastos por categoría" dentro del canvas.
- Sin leyenda de Chart.js; se construye una lista propia.
- Cada fila:
  - muestra color/borde de categoría;
  - etiqueta;
  - monto en Geist Mono;
  - porcentaje en Geist Mono.
- En `lg`, cada fila pasa a dos columnas.
- Estado sin año: icono de alerta, título y mensaje "Selecciona un año para ver los gastos por categoría".
- Si hay año pero no hay gastos, no existe un estado vacío explícito; se muestra un doughnut sin datos y una lista vacía.

### Top 5 de gastos

Componente: `HigherExpenses.tsx`

- Fondo `neutral-light/20`, `rounded-2xl`.
- Título "Top 5 - Mayores Gastos".
- Cada categoría:
  - emoji;
  - etiqueta;
  - monto actual;
  - comparación con periodo anterior;
  - icono de advertencia o aprobación;
  - texto "Gasto año/mes anterior";
  - porcentaje de aumento/disminución.
- Estado sin año: icono de alerta y mensaje.
- Si no hay datos, el contenedor se renderiza vacío. El hook interno usa una comprobación con capitalización distinta (`NoYearSelected`) y no devuelve el estado vacío esperado en todos los casos.
- Asume que la categoría existe en `EXPENSE_CATEGORIES`; una categoría desconocida puede romper el render.
- No hay enlace para ver el movimiento asociado.

### Estados de la pantalla

- `FullScreenLoader` solo si el store de auth está cargando.
- No hay skeleton para la carga de movimientos.
- No hay estado de error de la query de datos.
- Mientras no hay datos, las tarjetas muestran valores por defecto o vacíos.
- No hay estado vacío global del dashboard.

### Observaciones de UX

- La jerarquía es clara y el dashboard es la pantalla más orientada a datos.
- La combinación de tarjetas + barras + doughnut + Top 5 funciona bien para un MVP.
- La selección de filtros en vivo es cómoda, pero no hay feedback de "cargando".
- La ausencia de formato local en moneda y fechas resta precisión percibida.
- La comparación "desde el mes/año pasado" se muestra como texto pequeño; podría ser más explícita.
- No hay acciones rápidas para crear un movimiento desde el dashboard.

---

## 5.5 Movimientos

Archivos:

- `src/features/movements/pages/MovementsRegisterPage.tsx`
- `src/features/movements/components/MovementsRegisterForm.tsx`
- `src/features/movements/components/MovementsList.tsx`
- `src/features/movements/components/MovementDetailsModal.tsx`
- `src/features/movements/components/MovementEditModal.tsx`
- `src/features/movements/components/MovementDeleteModal.tsx`

### Estructura de la página

1. Sección de registro.
2. Header con bienvenida, título y toggle ingreso/gasto.
3. Formulario.
4. Footer con dos tarjetas de confianza.
5. Sección de lista de registros.
6. Modales de detalle, edición y eliminación.

### Header de registro

- Fondo `neutral-light/50` en claro y `secondary-light` en oscuro.
- `UserName`.
- Título "Registrar Movimiento".
- Descripción "Ingresa los detalles de tu nueva operación financiera."
- Toggle:
  - Dos columnas: "Ingreso" y "Gasto".
  - Indicador absoluto azul que se desplaza.
  - Fondo `neutral-light` en claro y `primary-dark` con borde en oscuro.
  - Estado inicial: ingreso.

### Formulario

- Grid 1 columna en móvil y 2 en `md`.
- Campos:
  - Monto: `number`, `step="0.01"`, placeholder `100.00`.
  - Fecha: `date`, con `dark:scheme-dark`.
  - Categoría: select con categorías de ingreso/gasto.
  - Método de pago: select de `MONEY_METHOD_CATEGORIES`.
  - Descripción: textarea de altura fija `h-30`, sin resize.
  - Comprobante: input file oculto + dropzone.
- Botón "Confirmar Movimiento" a ancho completo en `md`.
- Errores inline en rojo con `role="alert"`.
- Error de mutación al final del formulario.
- Mientras se envía, el botón cambia a "Guardando movimiento..." y se deshabilita.
- No hay spinner dentro del botón.
- No usa categorías personalizadas; solo constantes integradas.
- El toggle de tipo resetea la categoría al cambiar.

### Carga de comprobante

- Acepta `image/jpeg`, `image/png`, `image/webp`.
- Máximo 5 MB.
- Previsualización con `URL.createObjectURL` y limpieza con `revokeObjectURL`.
- Dropzone visual:
  - icono de nube;
  - texto "Haz clic para subir o arrastra un archivo";
  - texto "PNG, JPG O WEBP (Máx. 5MB)";
  - borde dashed, fondo neutro.
- Aunque el texto dice "arrastra", no hay handlers `onDragOver`, `onDragEnter` ni `onDrop`; solo funciona el clic en el label.
- Con archivo seleccionado:
  - borde verde;
  - fondo verde translúcido;
  - miniatura;
  - nombre truncado;
  - botón X para quitar.
- La previsualización asume que el archivo es una imagen; los tipos aceptados lo son, pero no hay fallback visual para nombres muy largos o imágenes corruptas.

### Tarjetas de confianza

- "Seguridad": "Transacción encriptada de extremo a extremo".
- "Sincronización": "Actualización en tiempo real".
- Ambas usan iconos y fondos suaves.
- El texto de seguridad no describe la implementación real; Supabase cifra en tránsito y en reposo, pero no es cifrado extremo a extremo en el sentido criptográfico.
- El texto de tiempo real no coincide con el flujo actual: las mutaciones invalidan la query y vuelven a consultar, no hay suscripción Realtime.

### Lista de movimientos

- Título "Historial de Movimientos".
- Datos ordenados por `movement_date` descendente.
- Muestra 10 elementos y botón "Cargar más movimientos (10 de N)".
- No hay paginación server-side; se pagina en cliente.
- Estado vacío: "No hay movimientos registrados todavía."
- No hay estado de carga ni error de query.

Vista móvil (`md:hidden`):

- Tarjetas apiladas.
- Categoría + monto con signo y color.
- Descripción truncada a dos líneas.
- Fecha en ISO.
- Acciones con iconos: ver, editar, eliminar.
- Colores de acción: azul, amarillo y rojo.

Vista tablet/escritorio (`hidden md:block`):

- Tabla con scroll horizontal.
- Columnas: Fecha, Categoría, Descripción, Método, Monto, Acciones.
- Cabecera con fondo neutro, texto pequeño en mayúsculas.
- Filas con hover.
- Montos con signo + y color.
- Acciones con iconos y tooltips nativos (`title`).

### Modal de detalle

- Sección `fixed` centrada, `z-50`, `max-w-140`.
- En móvil ocupa ancho completo y alto completo con scroll.
- En `md` tiene altura máxima y esquinas redondeadas.
- Fondo blanco/azul oscuro; sombra teñida.
- Header:
  - "Detalle del movimiento".
  - Botón X circular.
  - Badge Ingreso/Gasto.
  - Categoría.
  - Monto en Geist Mono 3xl.
- Datos:
  - fecha;
  - método de pago;
  - descripción;
  - comprobante.
- Comprobante:
  - se solicita URL firmada de 60 segundos;
  - estado "Cargando archivo...";
  - imagen con `object-contain`;
  - error "No se pudo cargar el recibo.";
  - si no hay recibo, mensaje "No hay recibo adjunto para este movimiento."
- Footer:
  - icono de reloj;
  - "Registrado el DD de Mes del AAAA".
- Bloquea el scroll del body mientras está abierto.
- No usa `<dialog>`, no tiene `role="dialog"`, `aria-modal`, focus trap ni cierre con Escape.
- El botón de cierre no tiene `aria-label`.
- El backdrop es un div independiente en la página, no parte del modal.

### Modal de edición

- Mismo patrón visual que el detalle.
- Campos:
  - monto;
  - tipo de movimiento;
  - categoría;
  - fecha;
  - método de pago;
  - descripción;
  - nuevo comprobante.
- Si ya hay recibo, indica que se reemplazará.
- Botones "Cancelar" y "Guardar cambios".
- El botón de guardar se deshabilita mientras actualiza.
- Si no hay cambios ni archivo nuevo, muestra un toast de advertencia.
- Hay un bug conocido: la mutación solo llama a Supabase si existe `oldReceiptPath`; editar un movimiento sin recibo no persiste aunque muestre éxito.
- Si se cambia el tipo de movimiento, la categoría no se resetea automáticamente; puede quedar una categoría inválida que el schema rechaza.
- No usa `<dialog>` ni manejo de foco.

### Modal de eliminación

- Sección `fixed` centrada, ancho `4/5`, `max-w-80`, `rounded-2xl`.
- Icono de advertencia rojo.
- Pregunta "¿Estás seguro de que deseas eliminar este registro?".
- Resumen del movimiento:
  - monto;
  - tipo;
  - categoría;
  - fecha.
- Advertencia de que la acción no se puede deshacer y borra el comprobante.
- Botones "Cancelar" y "Si, eliminar".
- La fecha se calcula con `new Date(movement_date)` y se le suma 1 al día, lo que provoca un desplazamiento visible en algunos husos horarios.
- No usa `<dialog>` ni focus trap.

---

## 5.6 Settings

Archivos:

- `src/features/settings/pages/SettingsPage.tsx`
- `src/features/settings/components/*`
- `src/features/settings/utils/settingsStyles.ts`
- `src/features/settings/schemas/settingsSchemas.ts`

### Estructura

- Header de página:
  - `w-[95%] max-w-7xl`, `rounded-xl`;
  - fondo `neutral-light/50` / `secondary-light`;
  - sombra suave;
  - título "Configuración";
  - subtítulo "Gestiona tu perfil, preferencias, seguridad y cuenta."
- Main con cuatro tarjetas apiladas:
  1. Información personal.
  2. Preferencias.
  3. Seguridad.
  4. Zona de peligro.

### `SettingsCard`

- Contenedor `rounded-xl`, borde, `p-4`, `flex-col gap-6`.
- Tono `default`:
  - borde `neutral-light/50`;
  - fondo `neutral-light/50`;
  - oscuro `tertiary-dark`.
- Tono `danger`:
  - borde rojo translúcido;
  - fondo rojo muy suave;
  - oscuro rojo profundo translúcido.
- Icono en caja `rounded-lg` con fondo `primary/10` o `red-500/10`.
- Título `text-xl font-medium`.
- Descripción `text-sm opacity-70`.

### Perfil

- Icono de usuario grande en un círculo.
- Formulario:
  - Nombre.
  - Apellido.
  - Email de solo lectura con icono de correo.
- Email acompañado de ayuda: "El email se usa para iniciar sesión y no se puede cambiar aquí."
- Botón "Guardar cambios" con icono `Save` o spinner.
- Validación:
  - requerido;
  - trim;
  - máximo 50.
- Al guardar:
  - actualiza `user_metadata`;
  - actualiza el auth store;
  - toast de éxito.
- En error, toast de error y conserva los valores.
- Los campos usan `settingsInputClassName`:
  - `rounded-lg`;
  - borde 2;
  - fondo blanco translúcido;
  - foco azul.
- No hay edición de avatar.

### Preferencias

Contiene tres bloques separados por líneas:

1. Tema.
2. Arrastre automático de balance.
3. Categorías personalizadas.

#### Tema

- Título "Tema".
- Descripción "Elige cómo se ve Monos Track en este dispositivo."
- Control segmentado `role="group"`:
  - "Claro" con sol.
  - "Oscuro" con luna.
- Estado activo: fondo `primary`, texto blanco.
- Estado inactivo: texto atenuado, hover azul suave.
- Persistencia en localStorage mediante Zustand.
- No ofrece opción "Sistema" después de la primera carga.
- No usa `aria-pressed` en el contenedor; cada botón sí lo tiene.
- El control no tiene nombre accesible más allá del `aria-label="Tema de la aplicación"` del grupo.

#### Arrastre automático de balance

- Título + badge "Próximamente".
- Switch `role="switch"` con `aria-checked`.
- Descripción: agrega automáticamente el balance del mes anterior al actual.
- Guarda la preferencia en `user_metadata.preferences.auto_balance_carry_over`.
- Valor optimista mientras guarda.
- Spinner dentro del switch.
- Toast de éxito o error.
- No crea movimientos todavía.

#### Categorías personalizadas

- Título y descripción.
- Tabs `role="tablist"`:
  - "Gastos".
  - "Ingresos".
- Formulario:
  - input de nombre;
  - botón "Añadir".
  - placeholders distintos según tipo.
  - validación 2–40 caracteres.
  - slug automático.
  - rechazo de duplicados contra categorías integradas y personalizadas.
  - color automático para gastos desde una paleta de 8 colores.
- Lista:
  - color;
  - label;
  - value;
  - icono de etiqueta.
- Estados:
  - cargando con spinner y texto;
  - error con caja roja;
  - vacío con borde dashed;
  - listado.
- No hay edición ni eliminación de categorías.
- No se usan todavía en el formulario de movimientos, aunque existe el helper `getAvailableCategories`.

### Seguridad

- Formulario de cambio de contraseña:
  - contraseña actual;
  - nueva contraseña;
  - confirmar nueva contraseña.
- Cada campo tiene botón de ojo con `aria-label` dinámico.
- `PasswordStrength` aparece al enfocar la nueva contraseña.
- Reglas:
  - mínimo 8;
  - mayúscula;
  - número;
  - carácter especial;
  - distinta a la actual;
  - confirmación coincidente.
- Flujo:
  - reautentica con la contraseña actual;
  - actualiza;
  - cierra otras sesiones;
  - toast de éxito.
- Error de contraseña actual se asigna al campo.
- Botón con spinner y texto "Actualizando...".
- No hay medidor de fortaleza permanente; solo al enfocar.

### Zona de peligro

- Tarjeta roja.
- Texto: eliminar la cuenta borra movimientos, recibos, categorías y preferencias.
- Botón "Eliminar cuenta" deshabilitado si no hay email.
- Modal nativo `<dialog>`:
  - `showModal()`;
  - backdrop oscuro;
  - cierre con X, Cancelar, Escape o clic en backdrop;
  - `aria-labelledby` y `aria-describedby`;
  - lista de datos que se eliminarán;
  - frase exacta `ELIMINAR MI CUENTA <email>`;
  - input de confirmación;
  - botón de eliminar deshabilitado hasta que la frase coincida;
  - spinner y texto "Eliminando...".
- Es el modal mejor resuelto de la app en semántica y foco.
- La Edge Function de eliminación puede no estar desplegada; el cliente muestra error controlado si no está disponible.

---

## 6. Patrones de interacción

### 6.1 Formularios

Patrón general:

- React Hook Form + `zodResolver`.
- Labels asociados por `htmlFor`.
- Errores inline.
- `aria-invalid` y `aria-describedby` en las pantallas más recientes.
- Botón deshabilitado durante mutaciones.
- Toasts para éxito/error.

Diferencias por pantalla:

| Pantalla | Validación | Errores | Loading | Reset | Feedback |
|---|---|---|---|---|---|
| Login | Zod | Texto rojo sin ARIA completa | Loader reemplaza formulario | Inmediato | `sileo` |
| Registro | Zod, `onChange` | Texto rojo | Loader reemplaza formulario | Inmediato | `alert` |
| Movimientos | Zod | Texto rojo con `role="alert"` | Texto en botón | En `onSuccess` | `sileo` + error inline |
| Perfil | Zod | Texto rojo con `role="alert"` | Spinner en botón | En éxito | `sileo` |
| Seguridad | Zod, `onChange` | Texto rojo con `role="alert"` | Spinner en botón | En éxito | `sileo` |
| Categorías | Zod | Texto rojo con `role="alert"` | Spinner en botón | En éxito | `sileo` |
| Eliminar cuenta | Zod dinámico | Texto rojo con `role="alert"` | Spinner en botón | No aplica | `sileo` |

Problemas:

- No hay un componente `TextField` compartido.
- Los estilos de input cambian según la pantalla.
- Los formularios de auth no enlazan errores con `aria-describedby`.
- El registro usa `alert`, lo que rompe la consistencia y no es accesible de forma moderna.
- Algunos formularios se resetean antes de que la mutación termine.

### 6.2 Feedback y estados

| Estado | Implementación actual |
|---|---|
| Carga global inicial | `FullScreenLoader` con "Sincronizando Monos Track..." |
| Carga de auth | `Loader` con "Iniciando sesión" / "Creando cuenta" |
| Carga de mutación | Spinner o texto en botón |
| Carga de query | Sin skeleton ni spinner en dashboard/movimientos |
| Error de query | Sin UI de error en dashboard/movimientos |
| Error de mutación | Toast y/o texto inline |
| Éxito | Toast `sileo` |
| Vacío de movimientos | Texto centrado |
| Vacío de dashboard | Tarjetas con placeholders; sin estado global |
| Vacío de Top 5 | Contenedor sin mensaje en algunos casos |
| Vacío de categorías | Caja dashed con mensaje |
| Error de comprobante | Mensaje dentro del modal |
| Error de sesión | No hay manejo de fallo de `getSession`; puede quedar cargando |

### 6.3 Toasts

- `sileo` con posición `top-center`.
- Títulos cortos, descripciones opcionales.
- Se usan para:
  - error de login;
  - alta/edición/borrado de movimientos;
  - perfil actualizado;
  - preferencia guardada;
  - categoría creada;
  - contraseña actualizada;
  - cuenta eliminada;
  - errores de settings.
- No se personaliza duración, iconos ni estilo.
- Algunos textos tienen errores de acentuación: "con exito", "Ocurrio".

### 6.4 Modales

Hay dos enfoques:

1. **Modales de movimientos**
   - Secciones `fixed` con `z-50`.
   - Backdrop separado con blur.
   - Bloqueo de scroll.
   - No usan `<dialog>`.
   - No tienen `role="dialog"`, `aria-modal`, focus trap ni Escape.
   - Botones de cierre sin nombre accesible.

2. **Modal de eliminación de cuenta**
   - `<dialog>` nativo.
   - `showModal()`.
   - `aria-labelledby` y `aria-describedby`.
   - Cierre con Escape, X, Cancelar y backdrop.
   - Foco gestionado por el navegador.
   - Confirmación destructiva escrita.

La inconsistencia es uno de los puntos de mayor deuda UX.

### 6.5 Navegación y guards

- Los guards están duplicados en cada ruta.
- El parámetro `redirect` no se usa al volver del login.
- La nav móvil no tiene estado activo ni `aria-current`.
- La nav de escritorio autenticada tampoco marca la ruta actual.
- El logout limpia el QueryClient y navega a `/`.
- El header cambia según sesión.
- No hay breadcrumbs ni subnavegación en settings.

### 6.6 Datos y actualización

- Dashboard y movimientos comparten la key `['financial-data']` con selects distintos.
- Las mutaciones de movimientos invalidan esa key.
- No hay Realtime.
- Las queries tienen `staleTime` de 5 minutos, `retry: 1` y `refetchOnWindowFocus: false`.
- El logout limpia el QueryClient; las keys no incluyen `user.id`.
- La caché compartida puede mostrar formas de datos distintas entre dashboard y movimientos.

### 6.7 Formatos de moneda y fecha

- Moneda: `$` + `toFixed(2)`.
- No hay separador de miles.
- No hay configuración de moneda.
- No hay `Intl.NumberFormat`.
- Fecha en listas: valor ISO `YYYY-MM-DD`.
- Fecha en detalle: día, mes en español y año.
- Fecha en dashboard: mes y año en español.
- Fecha en modal de borrado: cálculo con suma de un día y posible desfase.
- Hora relativa: "hace un momento", "hace N min", "hace N horas", "hace N días", "hace N meses".

---

## 7. Responsive

| Área | Móvil | Tablet (`md`) | Escritorio (`lg`/`xl`) |
|---|---|---|---|
| Header | Marca + avatar + hamburguesa | Nav visible, tema y logout | Nav amplia, tema, avatar, logout |
| Menú | Panel fijo deslizante con backdrop | Se oculta la hamburguesa | Nav integrada |
| Home hero | 1 columna, texto grande | Más ancho | Titular 6xl |
| Home features | 1 columna | 3 columnas, tarjetas span 2 | Tarjetas en fila |
| Login | Solo formulario | Solo formulario | Split 50/50 con visual |
| Registro | Solo formulario, 1 columna | Formulario 2 columnas | Split 50/50 con beneficios |
| Dashboard | 1 columna | Tarjetas 2 columnas | Tarjetas 3 columnas |
| Gráfico de barras | Altura 320px | Altura 384px | Altura 456px |
| Charts inferiores | 1 columna | 2 columnas | 2 columnas |
| Movimientos | Formulario 1 columna, lista en cards | Formulario 2 columnas, tabla | Tabla |
| Settings | 1 columna | Avatar + formulario en fila | Formulario 3/4 del ancho |
| Modales de movimiento | Pantalla completa o ancho 4/5 | Centrados con max-height | Centrados |
| Modal de cuenta | Nativo, 95% ancho | 95% ancho | max-w-lg |

Fortalezas:

- La app es usable en móvil.
- La tabla de movimientos tiene una alternativa de tarjetas específica para móvil.
- Los gráficos y grids se apilan correctamente.
- El menú móvil tiene un patrón claro de apertura/cierre.

Riesgos:

- La nav móvil depende de medidas tomadas una sola vez; puede desalinearse al rotar o redimensionar.
- El login usa `h-screen`; en móviles pequeños con teclado abierto puede recortar contenido.
- El modal de detalle/edición ocupa toda la pantalla en móvil y no tiene un header fijo.
- El `PasswordStrength` del registro es absoluto y puede quedar fuera del viewport en pantallas pequeñas.
- Hay muchos valores arbitrarios de ancho/alto que complican el mantenimiento responsive.

---

## 8. Accesibilidad

### Lo que está bien

- `index.html` usa `lang="es"`.
- Hay `h1` en las pantallas principales; en home y registro es `sr-only`.
- Los formularios de settings y movimientos usan labels, `aria-invalid`, `aria-describedby` y `role="alert"`.
- El modal de eliminación de cuenta usa `<dialog>` nativo con `aria-labelledby` y `aria-describedby`.
- El switch de auto-balance tiene `role="switch"`, `aria-checked`, `aria-describedby` y `aria-label`.
- Las tabs de categorías usan `role="tablist"`, `role="tab"` y `aria-selected`.
- El selector de tema usa `role="group"`, `aria-label` y `aria-pressed` por botón.
- Varios iconos decorativos tienen `aria-hidden="true"`.
- El input de archivo tiene un label asociado y textos de ayuda.
- La tabla de movimientos usa `thead`, `th` y `tbody`.
- El foco de inputs de settings se indica con borde azul.
- El botón de eliminar cuenta se deshabilita hasta que la frase coincide.
- El modal de cuenta se puede cerrar con Escape y clic en backdrop.

### Brechas y riesgos

| Brecha | Impacto | Evidencia |
|---|---|---|
| Botones de icono sin `aria-label` | Lectores de pantalla dependen del `title` o no anuncian la acción | Lista de movimientos, cierre de modales |
| Hamburguesa sin `aria-expanded`/`aria-controls` | No se anuncia el estado del menú | `HamburguerMenuButton.tsx` |
| Botón de tema sin nombre accesible | El control no se entiende | `DarkThemeButton.tsx` |
| Modales de movimientos sin `role="dialog"` ni `aria-modal` | El foco y la semántica no son correctos | `MovementDetailsModal.tsx`, `MovementEditModal.tsx`, `MovementDeleteModal.tsx` |
| Sin focus trap ni Escape en modales de movimientos | El usuario puede salir del modal con teclado | Componentes de movimientos |
| Sin foco inicial ni restauración de foco | Pérdida de contexto al abrir/cerrar | Modales de movimientos |
| Backdrop separado del modal | El fondo puede seguir siendo interactivo | `MovementsRegisterPage.tsx` |
| Gráficos sin alternativa textual | La información no es accesible | `BarsChart.tsx`, `DoughnutChart.tsx` |
| Errores de login/registro sin ARIA | El error no se asocia al campo | `LoginForm.tsx`, `RegisterForm.tsx` |
| `time dateTime` inválido | Semántica incorrecta | `DashboardHeader.tsx` |
| Texto atenuado con opacidad | Contraste potencialmente bajo | Múltiples pantallas |
| Sin `prefers-reduced-motion` | Animaciones no adaptadas | Global |
| Sin skip link | Navegación por teclado menos eficiente | AppLayout |
| Sin `aria-current` en nav | No se indica la página actual | Navbar |
| Checkbox de términos escalado | Área de toque y alineación inconsistentes | `RegisterForm.tsx` |
| Toast no anunciado necesariamente | El éxito/error puede no oírse | `sileo` |
| Contraste de `primary` con texto blanco | Puede fallar AA en texto normal | Botones/enlaces |
| Sin estados de error de query | El usuario no sabe si la carga falló | Dashboard/movimientos |

### Recomendaciones de accesibilidad

1. Usar `<dialog>` o un componente modal con focus trap, Escape, `aria-modal`, foco inicial y restauración.
2. Añadir `aria-label` a todos los botones de icono.
3. Añadir `aria-expanded`, `aria-controls` y `aria-label` a la hamburguesa.
4. Añadir `aria-label` y estado al botón de tema.
5. Enlazar errores de auth con `aria-describedby` y `aria-invalid`.
6. Añadir un resumen textual o tabla oculta para los gráficos.
7. Corregir el `<time dateTime>` del dashboard.
8. Respetar `prefers-reduced-motion`.
9. Añadir `aria-current="page"` a la navegación.
10. Revisar contraste de textos con opacidad y del azul principal.
11. Añadir skip link al inicio del layout.
12. Revisar el tamaño y la alineación del checkbox de términos.

---

## 9. Hallazgos UX y prioridades

### P0 - Afectan la confianza o bloquean tareas

| Hallazgo | Impacto UX |
|---|---|
| Editar un movimiento sin recibo muestra éxito pero no guarda | El usuario cree que actualizó datos y no es así |
| La caché `financial-data` se comparte entre vistas y usuarios | Datos incompletos o de otra sesión en la UI |
| El modal de eliminación muestra una fecha desplazada | El usuario confirma una fecha distinta |
| Las categorías personalizadas no aparecen en movimientos | La función creada en Settings no se puede usar donde se espera |
| Los modales de movimientos no son accesibles | Usuarios de teclado/lector de pantalla no pueden operar con seguridad |

### P1 - Afectan claridad, consistencia o confianza

| Hallazgo | Impacto UX |
|---|---|
| "Actualización en tiempo real" no es real | Expectativa incumplida |
| "Transacción encriptada de extremo a extremo" es una promesa imprecisa | Riesgo de confianza |
| "Arrastra un archivo" no funciona | El usuario intenta una acción que no responde |
| No hay estados de carga/error en dashboard y movimientos | La app parece vacía o congelada |
| No hay estado vacío para Top 5/doughnut con año sin gastos | La pantalla queda incompleta |
| El login no vuelve a la ruta original | Flujo protegido interrumpido |
| El registro usa `alert` | Experiencia inconsistente y bloqueante |
| El reset temprano borra datos si falla el login/registro | Pérdida de trabajo |
| La nav no marca la ruta activa | Desorientación |
| No hay formato local de moneda/fecha | Menor precisión percibida |
| Errores ortográficos en landing y microcopy | Percepción de calidad |
| El menú móvil puede desalinearse al redimensionar | Navegación rota en algunos tamaños |
| Los formularios tienen tres estilos de input | Falta de cohesión visual |
| Los modales tienen dos implementaciones | Comportamiento inconsistente |

### P2 - Mejoras de pulido

| Hallazgo | Impacto UX |
|---|---|
| Mezcla de Plus Jakarta solo en marca/tarjetas | Sistema tipográfico poco definido |
| Sombras y radios cambian entre landing y app | Menor cohesión |
| No hay transición entre rutas | Cambios bruscos |
| No hay skeletons | Carga menos elegante |
| No hay 404 ni error boundary | Pantallas de error pobres |
| El footer no tiene enlaces legales | Menor confianza |
| El avatar es un icono genérico | Menor personalización |
| No hay feedback de guardado en algunos botones | Incertidumbre |
| El texto de los toasts tiene erratas | Percepción de calidad |

---

## 10. Inconsistencias y deuda de diseño

### 10.1 Estilos de formulario

Existen al menos tres variantes:

1. **Auth**
   - `px-5 py-3`
   - `border-2 border-secondary-light/70`
   - `dark:border-neutral-light/70`
   - `rounded-md`

2. **Movimientos**
   - `px-5 py-3`
   - `border-2 border-secondary-light/70`
   - `rounded-md`
   - selects con `appearance-none` y chevron propio

3. **Settings**
   - `px-4 py-3`
   - `border-2 border-secondary-light/40`
   - `bg-white/70`
   - `rounded-lg`
   - foco `focus:border-primary`

No hay un `Input` compartido ni tokens de campo.

### 10.2 Tarjetas

- `rounded-xl` para shell y settings.
- `rounded-2xl` para finanzas/charts.
- `rounded-3xl` para landing.
- `rounded-lg` para listas.
- No hay una escala documentada de elevación.

### 10.3 Botones

- Primario: `bg-primary text-white`, hover `/80`.
- Secundario de settings: borde 2, hover azul.
- Peligro: `bg-red-600`, hover `red-700`.
- Acciones de lista: solo icono con color.
- Auth: botones grandes, algunos con texto `text-2xl`.
- No hay estados `focus-visible`, `active`, `loading` unificados.

### 10.4 Modales

- Movimientos: `section` fija, backdrop aparte, sin semántica.
- Cuenta: `<dialog>` nativo, accesible.
- No hay un `Modal` compartido.

### 10.5 Navegación

- Header de dashboard y movimientos usan `UserName`.
- Settings usa un header centrado sin usuario.
- Home no tiene header propio; usa el shell.
- Login/registro tienen headers propios sin shell.
- No hay una convención única de "page header".

### 10.6 Tipografía

- `font-Plus-Jakarta-Sans` aparece en marca y `FinancialCard`.
- `font-Geist-Mono` aparece en montos, pero no en todos los importes.
- No hay tokens de tamaño/line-height.
- Se usan tamaños arbitrarios (`text-[18px]`).

### 10.7 Color

- No hay tokens para success/warning/danger/info.
- Se mezclan `green` y `emerald`.
- Se mezclan `primary`, `sky`, `cyan`, `indigo` para información.
- Los fondos de iconos usan colores pastel claros también en oscuro.
- El fondo de página claro es `blue-50`, no un token.

### 10.8 Contenido

- La app es monolingüe en español.
- Hay errores de acentuación y typos.
- El tono alterna entre técnico, aspiracional y directo.
- Algunas promesas de marketing no se corresponden con la implementación.

---

## 11. Recomendaciones

### 11.1 Corto plazo

1. **Unificar modales**
   - Crear un componente `Modal` basado en `<dialog>`.
   - Migrar detalle, edición y borrado de movimientos.
   - Añadir focus trap, Escape, foco inicial, restauración y `aria-modal`.

2. **Corregir accesibilidad básica**
   - `aria-label` en botones de icono.
   - `aria-expanded`/`aria-controls` en hamburguesa.
   - `aria-label` y estado en tema.
   - Errores de auth con `aria-describedby`.
   - `<time dateTime>` válido.

3. **Completar estados**
   - Skeletons o loaders en dashboard y movimientos.
   - Estado de error de query.
   - Estado vacío para Top 5 y doughnut.
   - 404 y error boundary.

4. **Integrar categorías personalizadas**
   - Usar `getAvailableCategories` en el formulario de movimientos.
   - Mostrar color/emoji si existen.
   - Invalidar categorías tras crear.

5. **Corregir copy y datos**
   - Quitar "tiempo real" o implementar Realtime.
   - Ajustar la afirmación de cifrado.
   - Corregir "arrastra" si no hay drag and drop.
   - Revisar typos.
   - Formatear moneda y fechas con `Intl`.

### 11.2 Medio plazo

1. **Crear primitives UI**
   - `Button`, `IconButton`, `Input`, `Select`, `Textarea`, `Card`, `Badge`, `Tabs`, `Switch`, `Modal`, `EmptyState`, `Skeleton`.
   - Tokens de color semánticos.
   - Variantes de tamaño y estado.
   - Un solo estilo de foco.

2. **Sistema tipográfico**
   - Definir escala y line-height.
   - Decidir si Plus Jakarta se usa en títulos o solo en marca.
   - Estandarizar Geist Mono solo para datos numéricos.

3. **Navegación**
   - Estado activo en todas las rutas.
   - Breadcrumbs o subnav en settings.
   - `aria-current`.
   - Consumir `redirect` en login.

4. **Feedback**
   - Sustituir `alert` por `sileo`.
   - Reset en `onSuccess`.
   - Mostrar errores de mutación junto al botón.
   - Spinner consistente.

5. **Performance**
   - Self-host de fuentes.
   - Revisar tamaño de Chart.js.
   - Paginación server-side si la lista crece.
   - `ResizeObserver` para la nav móvil.

### 11.3 Largo plazo

- Auditoría de contraste con herramientas.
- Pruebas con lector de pantalla.
- Pruebas visuales de regresión.
- Internacionalización y moneda configurable.
- Sistema de diseño documentado con Storybook o similar.
- Realtime real si se promete.
- Cifrado/seguridad alineados con el copy.

---

## 12. Inventario de archivos UI

### App y rutas

| Archivo | Rol |
|---|---|
| `src/main.tsx` | Entrada, QueryClientProvider |
| `src/app/App.tsx` | Router |
| `src/app/RootComponent.tsx` | Tema, auth, toaster, loader |
| `src/shared/layouts/AppLayout.tsx` | Header + main + footer |
| `src/routes/__root.tsx` | Root route |
| `src/routes/_app.tsx` | Layout de la app |
| `src/routes/_app/index.tsx` | Home |
| `src/routes/login.tsx` | Login |
| `src/routes/register.tsx` | Registro |
| `src/routes/_app/dashboard/index.tsx` | Dashboard |
| `src/routes/_app/dashboard/movements.tsx` | Movimientos |
| `src/routes/_app/dashboard/settings.tsx` | Settings |

### Shared

| Archivo | Rol |
|---|---|
| `src/shared/components/header/Header.tsx` | Header |
| `src/shared/components/header/Navbar.tsx` | Nav |
| `src/shared/components/header/HamburguerMenuButton.tsx` | Hamburguesa |
| `src/shared/components/header/BrandLogo.tsx` | Marca |
| `src/shared/components/header/BackScreen.tsx` | Backdrop móvil |
| `src/shared/components/Footer.tsx` | Footer |
| `src/shared/components/Logo.tsx` | Logo con fallback |
| `src/shared/components/Loader.tsx` | Loader animado |
| `src/shared/components/FullScreenLoader.tsx` | Loader de pantalla |
| `src/shared/components/PasswordStrength.tsx` | Medidor de contraseña |
| `src/shared/components/DarkThemeButton.tsx` | Toggle de tema |
| `src/shared/components/UserName.tsx` | Bienvenida |
| `src/shared/stores/themeStore.ts` | Tema persistido |
| `src/shared/stores/hambMenuStore.ts` | Menú móvil |
| `src/shared/hooks/useShowPassword.ts` | Mostrar/ocultar |
| `src/shared/hooks/useElementWidthHeight.ts` | Medición del header |
| `src/shared/utils/cn.ts` | `clsx` + `tailwind-merge` |
| `src/shared/constants/constants.ts` | Categorías, meses, métodos |
| `src/shared/schemas/passwordSchema.ts` | Política de contraseña |

### Auth

| Archivo | Rol |
|---|---|
| `src/features/auth/pages/LoginPage.tsx` | Split de login |
| `src/features/auth/pages/RegisterPage.tsx` | Split de registro |
| `src/features/auth/components/LoginForm.tsx` | Formulario |
| `src/features/auth/components/RegisterForm.tsx` | Formulario |
| `src/features/auth/components/LoginButton.tsx` | Enlace |
| `src/features/auth/components/RegisterButton.tsx` | Enlace/CTA |
| `src/features/auth/hooks/useLoginForm.ts` | Mutación |
| `src/features/auth/hooks/useRegisterForm.ts` | Mutación |
| `src/features/auth/store/authStore.ts` | Sesión |

### Dashboard

| Archivo | Rol |
|---|---|
| `src/features/dashboard/pages/DashboardPage.tsx` | Página |
| `src/features/dashboard/components/DashboardHeader.tsx` | Header |
| `src/features/dashboard/components/DashboardFilters.tsx` | Filtros |
| `src/features/dashboard/components/FinancialCard.tsx` | Tarjeta |
| `src/features/dashboard/components/BarsChart.tsx` | Barras |
| `src/features/dashboard/components/DoughnutChart.tsx` | Doughnut |
| `src/features/dashboard/components/HigherExpenses.tsx` | Top 5 |
| `src/features/dashboard/hooks/useDashboardFilters.tsx` | Filtros |
| `src/features/dashboard/hooks/useFinancialCardsData.ts` | Cálculos |
| `src/features/dashboard/hooks/useIncomesVsExpenses.ts` | Barras |
| `src/features/dashboard/hooks/useExpensesByCategory.ts` | Doughnut |
| `src/features/dashboard/hooks/useHigherExpenses.ts` | Top 5 |
| `src/features/dashboard/hooks/useTimeAgo.ts` | Tiempo relativo |
| `src/features/dashboard/utils/*` | Filtros, tiempo, agregación |

### Movimientos

| Archivo | Rol |
|---|---|
| `src/features/movements/pages/MovementsRegisterPage.tsx` | Página |
| `src/features/movements/components/MovementsRegisterForm.tsx` | Formulario |
| `src/features/movements/components/MovementsList.tsx` | Lista/tabla |
| `src/features/movements/components/MovementDetailsModal.tsx` | Detalle |
| `src/features/movements/components/MovementEditModal.tsx` | Edición |
| `src/features/movements/components/MovementDeleteModal.tsx` | Borrado |
| `src/features/movements/hooks/*` | Queries y mutaciones |
| `src/features/movements/api/movements.api.ts` | Supabase |
| `src/features/movements/schemas/movementsSchema.ts` | Zod |

### Settings

| Archivo | Rol |
|---|---|
| `src/features/settings/pages/SettingsPage.tsx` | Página |
| `src/features/settings/components/SettingsCard.tsx` | Card |
| `src/features/settings/components/ProfileSection.tsx` | Perfil |
| `src/features/settings/components/PreferencesSection.tsx` | Preferencias |
| `src/features/settings/components/ThemePreference.tsx` | Tema |
| `src/features/settings/components/AutoBalancePreference.tsx` | Switch |
| `src/features/settings/components/CustomCategoriesSection.tsx` | Categorías |
| `src/features/settings/components/CategoryForm.tsx` | Alta |
| `src/features/settings/components/SecuritySection.tsx` | Contraseña |
| `src/features/settings/components/DangerZoneSection.tsx` | Peligro |
| `src/features/settings/components/DeleteAccountModal.tsx` | Modal |
| `src/features/settings/utils/settingsStyles.ts` | Clases |
| `src/features/settings/utils/categoryColors.ts` | Paleta |
| `src/features/settings/schemas/settingsSchemas.ts` | Zod |
| `src/features/settings/api/settings.api.ts` | Supabase |

---

## 13. Apéndice

### 13.1 Tokens CSS exactos

```css
--color-primary: #08f;
--color-secondary-light: #0f172a;
--color-tertiary-light: #df6402;
--color-neutral-light: #b4becc;
--color-primary-dark: #0A0E15;
--color-secondary-dark: #38bdf8;
--color-tertiary-dark: #102036;
--color-neutral-dark: #f5f5f5;
--color-gray-text: #404754;

--font-Geist: "Geist", sans-serif;
--font-Geist-Mono: "Geist Mono", monospace;
--font-Plus-Jakarta-Sans: "Plus Jakarta Sans", sans-serif;
```

### 13.2 Categorías de gasto

| Value | Label | Color | Borde |
|---|---|---|---|
| `food` | Alimentación | `#EF4444` | `#B91C1C` |
| `housing` | Vivienda | `#0EA5E9` | `#0284C7` |
| `transport` | Transporte | `#FF6B6B` | `#DC2626` |
| `utilities` | Servicios | `#F97316` | `#EA580C` |
| `health` | Salud y Cuidado | `#2563EB` | `#1D4ED8` |
| `entertainment` | Entretenimiento y Ocio | `#EC4899` | `#BE185D` |
| `shopping` | Compras Personales | `#10B981` | `#059669` |
| `education` | Educación | `#14B8A6` | `#0D9488` |
| `debt` | Pago de Deudas | `#D946EF` | `#A21CAF` |
| `pets` | Mascotas | `#968569` | `#3b3224` |
| `other_expense` | Otros Gastos | `#EAB308` | `#CA8A04` |

Cada categoría incluye además un emoji temático usado en el Top 5.

### 13.3 Categorías de ingreso

| Value | Label |
|---|---|
| `salary` | Salario / Nómina |
| `freelance` | Honorarios / Freelance |
| `sales` | Ventas |
| `investments` | Inversiones y Rendimientos |
| `gifts` | Regalos / Donaciones |
| `refunds` | Reembolsos |
| `carry_over` | Arrastre de mes |
| `other_income` | Otros Ingresos |

### 13.4 Métodos de pago

| Value | Label |
|---|---|
| `cash` | Efectivo |
| `transfer` | Transferencia |
| `deposit` | Deposito |
| `credit_card` | Tarjeta de Crédito |

### 13.5 Paleta de categorías personalizadas

| Color | Borde |
|---|---|
| `#EF4444` | `#B91C1C` |
| `#0EA5E9` | `#0284C7` |
| `#F97316` | `#EA580C` |
| `#10B981` | `#059669` |
| `#8B5CF6` | `#6D28D9` |
| `#EC4899` | `#BE185D` |
| `#14B8A6` | `#0D9488` |
| `#EAB308` | `#CA8A04` |

Se asigna de forma cíclica según la cantidad de categorías de gasto del usuario. Las categorías de ingreso personalizadas no reciben color automático.

### 13.6 Colores de gráficos

| Gráfico | Serie/Elemento | Color |
|---|---|---|
| Barras | Ingresos | `rgb(53, 162, 235)` |
| Barras | Gastos | `rgb(255, 99, 132)` |
| Barras | Texto claro | `#0f172a` |
| Barras | Texto oscuro | `#f5f5f5` |
| Barras | Grid claro | `#565b6166` |
| Barras | Grid oscuro | `#81878faa` |
| Doughnut | Categorías | Colores de `EXPENSE_CATEGORIES` |
| Doughnut | Bordes | Bordes de `EXPENSE_CATEGORIES` |

### 13.7 Mensajes y microcopy destacado

- "Finanzas Técnicamente Empáticas".
- "Seguimiento de datos de alta frecuencia diseñado para la precisión."
- "El centro de mando para tus activos financieros. Seguro, rápido y diseñado para la precisión."
- "Bienvenido de nuevo".
- "Ingresa a tu cuenta para continuar".
- "Comienza ahora".
- "Registrate para gestionar tus movimientos con precisión técnica."
- "Transacción encriptada de extremo a extremo".
- "Actualización en tiempo real".
- "Selecciona un año para ver la información".
- "Última actualización ...".
- "No hay movimientos registrados todavía."
- "¿Estás seguro de que deseas eliminar este registro?"
- "Esta acción no se puede deshacer y borrará cualquier comprobante asociado."
- "Eliminar tu cuenta borrará todos tus movimientos, recibos, categorías y preferencias. No podrás recuperar esta información."
- "Para confirmar, escribe exactamente la siguiente frase:"
- "ELIMINAR MI CUENTA <email>".
- "¿Listo para la Precisión Técnica?"

### 13.8 Resumen de decisiones visuales

| Decisión | Implementación |
|---|---|
| Color de marca | Azul `#0088ff` |
| Fondo claro | `blue-50` |
| Fondo oscuro | `#0A0E15` |
| Superficie oscura | `#102036` |
| Texto claro principal | `#0f172a` |
| Texto oscuro principal | `#f5f5f5` |
| Acento cálido | Naranja `#df6402` |
| Fuente base | Geist |
| Fuente de datos | Geist Mono |
| Fuente de marca | Plus Jakarta Sans |
| Dark mode | Clase `.dark` + tokens |
| Persistencia de tema | localStorage `theme` |
| Iconos | Lucide |
| Toasts | Sileo, top-center |
| Gráficos | Chart.js |
| Formularios | RHF + Zod |
| Layout | Header + main + footer |
| Contenedor | `95%` / `max-w-7xl` |
| Navegación móvil | Panel deslizante + backdrop |
| Estilo general | Fintech minimalista con superficies suaves |

---

## 14. Conclusión

Monos Track tiene una identidad visual clara y una arquitectura de UI comprensible. La combinación de azul, superficies suaves, Geist/Geist Mono y tarjetas redondeadas funciona bien para una app financiera personal. El dashboard y settings son las pantallas más coherentes; la landing y auth aportan el tono de producto; movimientos concentra la mayor complejidad de interacción.

El siguiente salto de calidad no requiere un rediseño completo. Requiere:

1. Convertir los patrones repetidos en componentes y tokens.
2. Unificar formularios, botones y modales.
3. Completar estados de carga, error y vacío.
4. Cerrar las brechas de accesibilidad.
5. Alinear el copy con lo que la app realmente hace.
6. Integrar las categorías personalizadas en el flujo de movimientos.

Con esos cambios, la interfaz mantendría su personalidad y ganaría consistencia, confianza y mantenibilidad.
