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

## Actualizar

Vuelve a ejecutar el mismo comando; reemplaza la versión anterior.

## Opcional: pruebas en el navegador

Para que Claude pruebe la página en Chrome, registra Playwright MCP una vez:

```bash
claude mcp add playwright -- npx @playwright/mcp@latest --browser chrome
```

## Contenido

`skills/vue-frontend-modular/` — `SKILL.md` y `references/` (estructura modular, SOLID, Supabase, Laravel, Vuetify, Playwright).

## Licencia

MIT
