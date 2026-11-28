---
name: vue-frontend-modular
description: Crea y arregla páginas web internas de empresa (pantallas, formularios, listados, paneles, login, reportes) con Vue 3 + TypeScript + Vuetify 3, conectadas a Supabase o a una API Laravel, con código ordenado, modular y probado en el navegador con Playwright. Úsala SIEMPRE que la persona pida, con palabras de negocio, algo que se vea o se use en una página o aplicación web, aunque no diga Vue ni frontend. Ejemplos - "hazme una página para registrar clientes", "quiero un panel con las ventas del mes", "necesito una pantalla para que el equipo suba sus reportes", "agrega un botón para exportar", "el botón de guardar no hace nada", "la tabla sale vacía", "no me deja iniciar sesión", "que los datos se guarden en la base de datos", "cámbiale el color o el orden a la pantalla", "revisa que mi página funcione", "empieza un proyecto nuevo". También al conectar, probar o corregir cualquier proyecto web que use Supabase, Laravel o Vue.
---

# Frontend Vue 3 modular (Supabase / Laravel)

Esta skill la usa principalmente una persona **sin conocimientos técnicos** (subgerencia). Por eso tiene dos objetivos a la vez: entregar lo que pide en lenguaje de negocio, y dejar un código que otra persona pueda mantener sin deuda técnica.

## Stack fijo (no se negocia)

| Capa | Elección |
|---|---|
| Framework | Vue 3, Composition API, `<script setup lang="ts">` (nunca Options API) |
| Lenguaje | TypeScript estricto (`strict: true`, sin `any`) |
| UI | Vuetify 3 (componentes, tema y grid; evitar CSS a mano si Vuetify ya lo resuelve) |
| Estado | Pinia (setup stores) |
| Build / tests | Vite, Vitest, Playwright MCP para el navegador |
| Backend | Supabase directo (por defecto) o API Laravel (cuando el proyecto lo indique) |

Si existen las skills `vue-best-practices`, `vue-pinia-best-practices`, `vue-debug-guides`, `vitest` o `vite`, úsalas como apoyo para detalles finos; esta skill manda en estructura, backend y forma de trabajar.

## Cómo trabajar con la persona usuaria

- Habla en términos de negocio ("pantalla de clientes", "se guarda en la base de datos"), no de `composables` o `RLS`. Si un término técnico es inevitable, explícalo en una frase.
- Si el pedido es ambiguo en algo que cambia el resultado (¿qué datos tiene un cliente?, ¿quién puede verlo?), haz 1–3 preguntas cortas con opciones concretas antes de construir. Si es un detalle menor, elige el estándar y dilo.
- Al terminar, resume en lenguaje simple: qué se hizo, cómo probarlo y qué falta. No vuelques código en el resumen.
- Nunca pidas ni muestres claves secretas. Solo la `anon key` de Supabase va al frontend (variables `VITE_*`); la `service_role` jamás.

## Flujo de trabajo

1. **Entender** el pedido y ubicarlo: ¿proyecto nuevo o módulo en uno existente? Mira primero `src/modules/` y `package.json`.
2. **Proyecto nuevo** → crear la estructura modular de `references/estructura-modular.md` antes de escribir pantallas. Esto es obligatorio: una estructura predecible permite ubicar cualquier bug en minutos.
3. **Elegir backend**: Supabase → `references/supabase.md`; Laravel → `references/laravel-api.md`. En ambos casos el acceso a datos pasa por un *repositorio* (ver `references/solid-y-codigo-limpio.md`), nunca por llamadas sueltas dentro de componentes.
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
- [ ] Ningún componente accede directo a `supabase` ni a `fetch`/`axios`.
- [ ] Ningún archivo supera ~200 líneas ni mezcla más de una responsabilidad.
- [ ] Sin `any`, sin claves secretas, sin `.env` versionado (existe `.env.example`).
- [ ] Flujo principal probado en navegador, con captura o descripción de lo visto.
- [ ] La carpeta del módulo sigue la estructura estándar.

## Referencias (léelas según la tarea)

- `references/estructura-modular.md` — árbol de carpetas, pasos de arranque de un proyecto y convenciones de nombres. **Leer siempre al iniciar un proyecto.**
- `references/solid-y-codigo-limpio.md` — SOLID aplicado a Vue, patrón repositorio, ejemplos antes/después.
- `references/supabase.md` — cliente, tipos generados, auth, RLS, storage, realtime.
- `references/laravel-api.md` — cliente HTTP, tokens, errores 422, paginación.
- `references/vuetify.md` — convenciones de UI, formularios, tablas, tema.
- `references/playwright-testing.md` — pruebas y depuración con el navegador vía Playwright MCP.
