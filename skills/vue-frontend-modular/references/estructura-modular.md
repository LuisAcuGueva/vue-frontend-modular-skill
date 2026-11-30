# Estructura modular

Objetivo: que cualquier bug se ubique por *dónde vive* la funcionalidad, sin buscar. Si algo falla en "clientes", el problema está en `src/modules/clientes/`, y dentro, la capa (vista, composable, repositorio) indica la causa.

## Árbol estándar

```
src/
├── app/                      # arranque de la aplicación
│   ├── main.ts
│   ├── App.vue
│   ├── router/index.ts       # junta las rutas de cada módulo
│   ├── plugins/              # vuetify.ts, pinia.ts
│   └── layouts/              # AuthLayout.vue, DashboardLayout.vue
├── modules/                  # UNA carpeta por funcionalidad de negocio
│   └── clientes/
│       ├── views/            # pantallas (ClientesListView.vue) — solo componen
│       ├── components/       # piezas de UI del módulo (ClienteForm.vue, ClienteTable.vue)
│       ├── composables/      # lógica reactiva (useClientes.ts, useClienteForm.ts)
│       ├── stores/           # estado compartido (clientes.store.ts) — solo si hace falta
│       ├── repositories/     # acceso a datos (cliente.repository.ts + implementaciones)
│       ├── types/            # tipos del dominio (cliente.types.ts)
│       ├── routes.ts         # rutas del módulo
│       ├── index.ts          # API pública del módulo (lo único que otros módulos importan)
│       └── __tests__/
├── shared/                   # código usado por 2+ módulos
│   ├── components/           # AppDataTable.vue, ConfirmDialog.vue, EmptyState.vue
│   ├── composables/          # useNotify.ts, useConfirm.ts, usePagination.ts
│   ├── infrastructure/       # http.client.ts (solo Laravel), env.ts
│   ├── types/                # api.types.ts
│   └── utils/                # formatDate.ts, formatMoney.ts
├── lib/
│   └── supabase.ts           # ÚNICO cliente de Supabase (lo crea proyecto-nuevo; no duplicar)
└── core/                     # transversal de plataforma
    ├── auth/                 # login, sesión, guards (también es un módulo normal)
    └── errors/               # AppError, mapeo de errores a mensajes
```

Reglas de dependencia (evitan el "código espagueti"):

1. `views → components / composables → repositories → infrastructure`. Nunca al revés.
2. Un módulo **no importa archivos internos de otro módulo**; solo su `index.ts`.
3. `shared/` no importa de `modules/`.
4. Los tipos del dominio no dependen de Vuetify ni de Supabase.

## Arrancar un proyecto nuevo

1. En proyectos de Grupo del Norte el proyecto ya lo creó `proyecto-nuevo` (Vue 3 + TypeScript + Router + Pinia + ESLint + Prettier, con `src/lib/supabase.ts`): **no** ejecutar `create vue`. Solo añadir lo que falte (Vuetify 3: `vuetify`, `vite-plugin-vuetify`, `@mdi/font`; Vitest). Fuera de ese flujo: `pnpm create vue@latest` con TypeScript, Router, Pinia, Vitest, ESLint y Prettier.
2. Crear el árbol anterior (carpetas vacías con `.gitkeep` donde aún no hay archivos).
3. Alias `@` → `src` en `vite.config.ts` y `tsconfig`; `strict: true`.
4. Configurar `app/plugins/vuetify.ts` con el tema de la empresa (colores primarios en un solo lugar) y `app/router/index.ts` que concatena `routes` de cada módulo.
5. Variables `VITE_*`: en Supabase ya están en `.env.local` y las lee `src/lib/supabase.ts`; no duplicar su lectura. `env.ts` solo para variables propias (p. ej. Laravel). Mantener `.env.example` sin valores reales y `.env*` (menos el example) en `.gitignore`.
6. Cliente de backend: Supabase usa el `src/lib/supabase.ts` existente (no crear otro); Laravel, `http.client.ts` según `laravel-api.md`. Ver `supabase.md`.
7. Módulo `core/auth` mínimo (login + guard de rutas) si el proyecto tiene usuarios.
8. `shared/composables/useNotify.ts` (snackbar global) y `core/errors` para mensajes de error amigables.
9. Scripts en `package.json`: `dev`, `build`, `lint`, `type-check`, `test`.
10. `README.md` corto en español: qué hace, cómo arrancar, mapa de carpetas (copiar el árbol).
11. Verificar que `pnpm dev` abre y probar con Playwright MCP la pantalla inicial.

## Crear un módulo nuevo

Copiar la estructura de `modules/clientes/` y completar en este orden: `types` → `repositories` → `composables` → `components` → `views` → `routes.ts` → registrar en el router → tests. Ese orden hace que cada capa dependa solo de las anteriores.

## Nombres

- Carpetas y archivos de utilidades: `kebab-case` o `camelCase` consistente con el resto del proyecto.
- Componentes: `PascalCase` de varias palabras (`ClienteForm.vue`).
- Composables: `useXxx.ts`. Stores: `xxx.store.ts` con `defineStore('xxx', …)`.
- Idioma: nombres de dominio en español si así los usa el negocio (`cliente`, `factura`), y tecnicismos en inglés (`repository`, `composable`). Mantener una sola convención por proyecto.
