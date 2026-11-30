---
name: vue-frontend-modular
description: Crea y arregla páginas web internas de empresa (pantallas, formularios, listados, paneles, login, reportes) con Vue 3 + TypeScript + Vuetify 3, conectadas a Supabase o a una API Laravel, con código ordenado, modular y probado en el navegador con Playwright. Úsala SIEMPRE que la persona pida, con palabras de negocio, algo que se vea o se use en una página o aplicación web, aunque no diga Vue ni frontend. Ejemplos - "hazme una página para registrar clientes", "quiero un panel con las ventas del mes", "necesito una pantalla para que el equipo suba sus reportes", "agrega un botón para exportar", "el botón de guardar no hace nada", "la tabla sale vacía", "no me deja iniciar sesión", "que los datos se guarden en la base de datos", "cámbiale el color o el orden a la pantalla", "revisa que mi página funcione", "empieza un proyecto nuevo". También al conectar, probar o corregir cualquier proyecto web que use Supabase, Laravel o Vue.
---

# Frontend Vue 3 modular (Supabase / Laravel)

Esta skill la usa principalmente una persona **sin conocimientos técnicos** (subgerencia). Por eso tiene dos objetivos a la vez: entregar lo que pide en lenguaje de negocio, y dejar un código que otra persona pueda mantener sin deuda técnica.

## Stack fijo (no se negocia)

| Capa | Elección |
|---|---|
| Framework | Vue 3, Composition API, `<script setup lang="ts">` en todo componente (nunca Options API, nunca JavaScript suelto) |
| Lenguaje | TypeScript estricto (`strict: true`, sin `any`) |
| UI | Vuetify 3 (componentes, tema y grid; evitar CSS a mano si Vuetify ya lo resuelve) |
| Estado | Pinia (setup stores); ya viene instalado |
| Build / tests | Vite, Vitest, Playwright MCP para el navegador |
| Router | Vue Router (rutas por módulo) |
| Backend | Supabase directo (por defecto) o API Laravel (cuando el proyecto lo indique) |

Si existen las skills `vue-best-practices`, `vue-pinia-best-practices`, `vue-debug-guides`, `vitest` o `vite`, úsalas como apoyo para detalles finos; esta skill manda en estructura, backend y forma de trabajar.

## Cómo trabajar con la persona usuaria

- Habla en términos de negocio ("pantalla de clientes", "se guarda en la base de datos"), no de `composables` o `RLS`. Si un término técnico es inevitable, explícalo en una frase.
- Si el pedido es ambiguo en algo que cambia el resultado (¿qué datos tiene un cliente?, ¿quién puede verlo?), haz 1–3 preguntas cortas con opciones concretas antes de construir. Si es un detalle menor, elige el estándar y dilo.
- Al terminar, resume en lenguaje simple: qué se hizo, cómo probarlo y qué falta. No vuelques código en el resumen.
- Nunca pidas ni muestres claves secretas. Solo la clave pública (`VITE_SUPABASE_PUBLISHABLE_KEY`) va al frontend; la `service_role` o secret key jamás.

## Proyectos de Grupo del Norte (flujo con Supabase compartido)

El proyecto lo crea la persona con el comando `proyecto-nuevo`, así que **ya existe** con Vue 3 + TypeScript + Router + Pinia + ESLint + Prettier y el cliente en `src/lib/supabase.ts`. No lo vuelvas a crear con `create vue` ni reorganices lo que ya está; solo añade lo que falte (Vuetify, carpetas de módulos).

- **Asume** TypeScript, `<script setup lang="ts">`, Router y Pinia.
- **Un solo cliente**: importa siempre `supabase` desde `@/lib/supabase` (desde los repositorios). Nunca crees otro `createClient`, otro archivo de cliente ni leas `import.meta.env.VITE_SUPABASE_*` por tu cuenta. El esquema (`VITE_SUPABASE_SCHEMA`) y el bucket (`VITE_SUPABASE_BUCKET`) ya los resuelve ese archivo.
- **La persona no tiene acceso a la base de datos**: no hay túnel SSH ni `.env.db`; solo `.env.local`. No intentes conectarte a la base, ejecutar SQL ni aplicar migraciones.
- Si `VITE_SUPABASE_PUBLISHABLE_KEY` contiene `PENDIENTE`, el proyecto aún no existe en el servidor: se puede construir la interfaz, pero no probar contra datos reales. Dilo con claridad y recuerda que debe enviar el nombre del proyecto al administrador.
- **Tablas nuevas → skill `supabase-grupodelnorte`.** Si una pantalla necesita una tabla, columna, política, bucket o cambio de la base que no existe, **no inventes tablas ni consultas por tu cuenta**: usa esa skill para escribir la migración (las migraciones las escribe Claude en el PC de la persona, ella las sube a GitHub y el administrador las aplica desde el servidor). Mientras no estén aplicadas, deja la pantalla lista contra el contrato acordado (tipos + repositorio) y avisa qué falta; no la declares probada con datos reales.

## Flujo de trabajo

1. **Entender** el pedido y ubicarlo: ¿proyecto nuevo o módulo en uno existente? Mira primero `src/modules/` y `package.json`.
2. **Proyecto nuevo** → completar la estructura modular de `references/estructura-modular.md` sobre el proyecto que dejó `proyecto-nuevo` antes de escribir pantallas. Esto es obligatorio: una estructura predecible permite ubicar cualquier bug en minutos.
3. **Elegir backend**: Supabase → `references/supabase.md` (y la skill `supabase-grupodelnorte` para todo lo de base de datos); Laravel → `references/laravel-api.md`. En ambos casos el acceso a datos pasa por un *repositorio* (ver `references/solid-y-codigo-limpio.md`), nunca por llamadas sueltas dentro de componentes.
4. **Construir por módulo** (una carpeta por funcionalidad de negocio), con componentes pequeños y lógica en composables/servicios.
5. **Verificar en el navegador** con Playwright MCP (`references/playwright-testing.md`) y con tests unitarios de la lógica. No declares "listo" sin haber visto la pantalla funcionando o decir explícitamente que no pudo probarse.
6. **Revisar** contra la lista de calidad de abajo, refactorizar lo que la incumpla y recién entonces resumir.

## Reglas de código limpio (resumen)

Detalle y ejemplos en `references/solid-y-codigo-limpio.md`.

- **Una responsabilidad por archivo.** Componente = mostrar; composable = lógica reactiva; servicio/repositorio = hablar con el backend; store = estado compartido.
- Los componentes de página (`views/`) solo componen; no contienen consultas ni reglas de negocio.
- Props hacia abajo, eventos hacia arriba (`defineProps`/`defineEmits`/`defineModel` tipados).
- Nombres que se leen como negocio (`useClienteForm`, `ClienteRepository`), funciones cortas, sin números ni textos mágicos (constantes con nombre).
- Sin duplicación: si algo se repite dos veces, extraerlo a un componente o composable compartido en `src/shared/`.
- Todo error del backend se traduce a un mensaje entendible para la persona usuaria (snackbar/alerta de Vuetify), nunca `console.error` como única salida ni mensajes técnicos crudos.
- Estados de carga, vacío y error siempre contemplados en listados y formularios.
- Comentarios solo para el *porqué*; el código debe explicarse solo.

## Lista de verificación antes de entregar

- [ ] `pnpm lint`, `pnpm type-check` (o `vue-tsc --noEmit`) y `pnpm test` sin errores (usa el gestor que ya tenga el proyecto).
- [ ] Ningún componente accede directo a `supabase` ni a `fetch`/`axios`; el único cliente es `src/lib/supabase.ts`.
- [ ] Todo componente usa `<script setup lang="ts">`.
- [ ] Si hay tablas nuevas, existe su migración escrita con la skill `supabase-grupodelnorte` (no consultas a tablas inexistentes).
- [ ] Ningún archivo supera ~200 líneas ni mezcla más de una responsabilidad.
- [ ] Sin `any`, sin claves secretas, sin `.env` versionado (existe `.env.example`).
- [ ] Flujo principal probado en navegador, con captura o descripción de lo visto.
- [ ] La carpeta del módulo sigue la estructura estándar.

## Referencias (léelas según la tarea)

- `references/estructura-modular.md` — árbol de carpetas, pasos de arranque de un proyecto y convenciones de nombres. **Leer siempre al iniciar un proyecto.**
- `references/solid-y-codigo-limpio.md` — SOLID aplicado a Vue, patrón repositorio, ejemplos antes/después.
- `references/supabase.md` — cliente único `src/lib/supabase.ts`, tipos, auth, RLS, storage, coordinación con la skill de Supabase.
- `references/laravel-api.md` — cliente HTTP, tokens, errores 422, paginación.
- `references/vuetify.md` — convenciones de UI, formularios, tablas, tema.
- `references/playwright-testing.md` — pruebas y depuración con el navegador vía Playwright MCP.
