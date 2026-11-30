# Registro de cambios

## 1.1.0 — 2026-11-30

### Cambiado
- Skill `vue-frontend-modular`: asume el proyecto creado por `proyecto-nuevo` (Vue 3 + TypeScript + Router + Pinia + ESLint + Prettier) y exige `<script setup lang="ts">`.
- Usa siempre el cliente de `src/lib/supabase.ts` y nunca crea otro (se elimina `shared/infrastructure/supabase.client.ts` de la estructura).
- Variables de entorno: `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_SCHEMA` y `VITE_SUPABASE_BUCKET` en lugar de `VITE_SUPABASE_ANON_KEY`; avisa cuando la key contiene `PENDIENTE`.
- Sin acceso a la base de datos del dev: cuando una pantalla depende de tablas nuevas, coordina con la skill `supabase-grupodelnorte` en vez de crear tablas o consultas por su cuenta.
- Se elimina la generación de tipos con la CLI de Supabase (no aplica); los tipos se definen según la migración.

### Documentación
- README: secciones «Para devs» y «Para el administrador» (instalación, creación de proyecto, `.env.local`, flujo de migraciones con push + aviso).
- Se añade este `CHANGELOG.md`.

## 1.0.0
- Primera versión: skill `vue-frontend-modular` con instalador `npx`.
