# Convenciones de Vuetify 3

## Configuración

- Un solo `plugins/vuetify.ts` con `createVuetify({ theme, defaults })`. Colores de marca (`primary`, `secondary`, `error`…) definidos allí, nunca como hex suelto en componentes. Soportar tema claro y oscuro.
- Usar `defaults` globales para homogeneizar (p. ej. `VTextField: { variant: 'outlined', density: 'comfortable' }`, `VBtn: { variant: 'elevated' }`), así los componentes no repiten props.
- Iconos `@mdi/font` (`mdi-*`).

## Componentes compartidos (en `shared/components/`)

Crear una vez y reutilizar en todos los módulos; evita pantallas distintas para lo mismo:

- `PageHeader` (título + descripción + acciones de la página).
- `AppDataTable` (envuelve `VDataTableServer`: paginación, búsqueda con debounce, estado de carga, vacío y error).
- `ConfirmDialog` + `useConfirm()` para toda acción destructiva ("¿Eliminar este cliente?").
- `useNotify()` sobre `VSnackbar` para éxito/error/aviso.
- `EmptyState` (icono + texto + acción) y `FormDialog` o `FormDrawer` para crear/editar.

## Pantalla de listado (patrón)

Una tarjeta con encabezado, barra de búsqueda/filtros y tabla; botón principal "Nuevo …" junto a la tabla. Acciones por fila con icono + tooltip (ver, editar, eliminar). Siempre: cargando (skeleton o `loading`), vacío ("Aún no hay clientes. Crea el primero") y error con opción de reintentar.

## Formularios

- `VForm` con reglas de validación centralizadas (`shared/utils/validators.ts`: `required`, `email`, `minLength`, `ruc`/`dni` según el negocio); mensajes en español.
- Botón de guardar deshabilitado/`loading` mientras se envía (evita doble envío).
- Éxito → `notify.success` y cerrar; error de campo → bajo el campo; error general → `notify.error`.
- Reiniciar el formulario al cerrar.

## Accesibilidad y responsive

- Todo campo con `label`; botones solo-icono con `aria-label`; contraste suficiente; navegable con teclado.
- Layout con `VContainer`/`VRow`/`VCol` y breakpoints (`cols="12" md="6"`); probar en ancho móvil (390 px) y escritorio con Playwright.

## Qué evitar

- CSS global o `!important` para pelear con Vuetify; usar props, clases utilitarias (`pa-4`, `d-flex`) o variables del tema.
- `v-html` con datos de usuarios (riesgo XSS); si es imprescindible, sanear antes.
- Mezclar otra librería de UI (Tailwind, Element, etc.) en el mismo proyecto.
- Diálogos de confirmación hechos a mano en cada pantalla.
