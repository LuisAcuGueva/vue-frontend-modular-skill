# vue-frontend-modular-skill

Skill de Claude Code para crear y arreglar pantallas web con **Vue 3 + TypeScript + Vuetify 3**, conectadas a **Supabase** (o a una API **Laravel**), con estructura modular, código limpio (SOLID) y pruebas en el navegador con **Playwright MCP**.

Pensada para personas sin perfil técnico: se le pide lo que se necesita con palabras de negocio ("hazme una página para registrar clientes") y la skill se activa sola.

## Instalar (requiere Node 18+ y Claude Code)

```bash
npx github:LuisAcuGueva/vue-frontend-modular-skill
```

Se instala en `~/.claude/skills/` y queda disponible en todos tus proyectos. Para instalarla solo en el proyecto actual:

```bash
npx github:LuisAcuGueva/vue-frontend-modular-skill --project
```

Alternativa con el instalador genérico de skills:

```bash
npx skills add LuisAcuGueva/vue-frontend-modular-skill
```

Cierra y vuelve a abrir Claude Code después de instalar.

## Para devs

Flujo definitivo de trabajo. El dev **no tiene acceso a la base de datos** (sin túnel SSH ni `.env.db`): Claude escribe las migraciones en su PC y el administrador las aplica en el servidor.

1. **Instalar las skills** (una sola vez, en PowerShell): ejecutar `herramientas/instalar.ps1`. Deja las skills (`vue-frontend-modular` y `supabase-grupodelnorte`) en `%USERPROFILE%\.claude\`. Cerrar y volver a abrir Claude Code.
2. **Crear el proyecto** con el comando `proyecto-nuevo` (`herramientas/proyecto-nuevo.ps1`). Genera Vue 3 + TypeScript + Router + Pinia + ESLint + Prettier, el cliente en `src/lib/supabase.ts`, la carpeta en `kebab-case` (`mi-proyecto`) y el esquema y el bucket con el mismo nombre en `snake_case` (`mi_proyecto`).
3. **Enviar el nombre del proyecto al administrador.** Mientras tanto, `.env.local` trae `VITE_SUPABASE_PUBLISHABLE_KEY` con el texto `PENDIENTE`: el proyecto aún no existe en el servidor.
4. **Reemplazar `.env.local`** con el archivo que devuelve el administrador. Debe contener solo `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_SCHEMA` y `VITE_SUPABASE_BUCKET`. No se sube a git.
5. **Trabajar con Claude** pidiendo pantallas en palabras de negocio. Claude usa siempre `src/lib/supabase.ts` y, si una pantalla necesita tablas nuevas, escribe una migración con la skill `supabase-grupodelnorte`.
6. **Migraciones**: Claude las escribe en `supabase/migrations/` → el dev hace `git push` a GitHub → **avisa al administrador** (con el nombre del proyecto y la rama) → el administrador las aplica. Hasta ese aviso confirmado, las tablas nuevas no existen y la pantalla no se puede probar con datos reales.

## Para el administrador

- Recibe del dev el nombre del proyecto (kebab-case), crea el proyecto en el servidor (esquema y bucket en `snake_case`) y devuelve el `.env.local` con las cuatro variables `VITE_SUPABASE_*` y la key real.
- Al recibir el aviso de un push, revisa las migraciones nuevas del repositorio del dev (RLS en toda tabla, todo dentro del esquema del proyecto, sin credenciales) y las **aplica desde el VPS**. Confirma al dev cuando estén aplicadas.
- El dev nunca recibe credenciales de base de datos ni la `service_role`.
- Para publicar nuevas versiones de las skills: actualizar este repositorio (y su `CHANGELOG.md`); los devs vuelven a ejecutar `herramientas/instalar.ps1`.

## Actualizar

Vuelve a ejecutar el mismo comando (o `herramientas/instalar.ps1` en el flujo de devs); reemplaza la versión anterior. Cambios por versión en [CHANGELOG.md](CHANGELOG.md).

## Opcional: pruebas en el navegador

Para que Claude pruebe la página en Chrome, registra Playwright MCP una vez:

```bash
claude mcp add playwright -- npx @playwright/mcp@latest --browser chrome
```

## Contenido

`skills/vue-frontend-modular/` — `SKILL.md` y `references/` (estructura modular, SOLID, Supabase, Laravel, Vuetify, Playwright).

## Licencia

MIT
