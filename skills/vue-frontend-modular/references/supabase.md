# Supabase desde el frontend

## Cliente único: `src/lib/supabase.ts`

El comando `proyecto-nuevo` ya instaló `@supabase/supabase-js` y creó `src/lib/supabase.ts`. **Es el único cliente del proyecto**: no crear otro `createClient`, ni `supabase.client.ts`, ni leer `VITE_SUPABASE_*` en otros archivos. Los repositorios lo importan:

```ts
import { supabase } from '@/lib/supabase'
```

- El cliente ya apunta al esquema del proyecto (`VITE_SUPABASE_SCHEMA`), así que `supabase.from('clientes')` consulta `<esquema>.clientes`. El bucket es `VITE_SUPABASE_BUCKET`.
- Variables en `.env.local`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_SCHEMA`, `VITE_SUPABASE_BUCKET`. Si la key contiene `PENDIENTE`, el proyecto aún no existe en el servidor.
- La `service_role`/secret key nunca entra al frontend: saltaría toda la seguridad.
- La seguridad real está en **Row Level Security (RLS)** en la base de datos, no en el frontend. Ocultar un botón no protege nada.

## Base de datos: no tienes acceso, coordina con la skill de Supabase

No hay túnel SSH ni `.env.db`: no se puede ejecutar SQL ni aplicar migraciones desde este PC.

- Cuando una pantalla necesite tablas, columnas, políticas o buckets nuevos, **usa la skill `supabase-grupodelnorte`** para escribir la migración; no crees tablas ni consultas por tu cuenta.
- Flujo: Claude escribe la migración en el PC → la persona la sube a GitHub y avisa → el administrador la aplica desde el servidor. Hasta entonces la tabla no existe.
- Escribe primero los tipos del dominio y el repositorio contra lo que dice la migración; avisa qué migración falta aplicar antes de probar con datos reales.

## Tipos

No hay CLI de Supabase ni `gen types` aquí. Define los tipos de cada tabla a mano en `modules/<modulo>/types/` siguiendo la migración escrita con la skill de Supabase, y mapea las filas a los tipos del dominio en el repositorio.

## Repositorio sobre Supabase

```ts
export class SupabaseClienteRepository implements ClienteRepository {
  async list({ search, page, pageSize }: ClienteFilter): Promise<Page<Cliente>> {
    let q = supabase.from('clientes').select('*', { count: 'exact' })
    if (search) q = q.ilike('nombre', `%${search}%`)
    const from = (page - 1) * pageSize
    const { data, error, count } = await q.range(from, from + pageSize - 1).order('created_at', { ascending: false })
    if (error) throw toAppError(error)
    return { items: (data ?? []).map(toCliente), total: count ?? 0 }
  }
}
```

Reglas:

- Siempre revisar `error` y lanzarlo como `AppError`; no ignorar la respuesta.
- Seleccionar solo columnas necesarias en listados grandes; paginar con `.range()`.
- Filtros con los métodos del cliente (`.eq`, `.ilike`); nunca concatenar texto del usuario en filtros `.or()` sin sanear.
- `toAppError` mapea códigos conocidos: `23505` duplicado → "Ya existe un registro con ese dato"; `42501` o RLS → "No tienes permiso"; `PGRST116` → no encontrado; red caída → "Sin conexión".

## Autenticación

- Módulo `core/auth` con un store de Pinia que guarda `session` y `user`; escucha `supabase.auth.onAuthStateChange` **una sola vez** al arrancar.
- Guard del router: rutas con `meta: { requiresAuth: true }` redirigen a login si no hay sesión; esperar a que la sesión inicial cargue antes de decidir (evita parpadeos y redirecciones falsas).
- Login: `signInWithPassword`; mensajes genéricos ("Correo o contraseña incorrectos") sin revelar si el correo existe.
- Roles/permisos: leer de una tabla propia (`profiles`/`user_roles`) protegida con RLS; el frontend solo adapta la interfaz (`useAcl().can('clientes.crear')`), la base de datos decide de verdad.
- Al cerrar sesión: `signOut()` y `$reset()` de los stores para no dejar datos de otra persona en memoria.

## Storage

- Buckets privados por defecto con políticas; descarga con `createSignedUrl` de corta duración.
- Validar tipo y tamaño del archivo en el cliente (mensaje amable) además de las políticas del bucket.

## Realtime

Usar solo cuando aporta (pantallas compartidas en vivo). Suscribirse en `onMounted` y cancelar en `onUnmounted` (`supabase.removeChannel`) para no dejar conexiones abiertas.

## Cuando una consulta es compleja

Preferir una vista SQL o función RPC (`supabase.rpc('nombre', args)`) antes que encadenar muchas consultas en el cliente; el repositorio la envuelve igual y el resto del código no cambia.

## Lista rápida de revisión

- [ ] Toda tabla expuesta tiene RLS activada y políticas (avisar si se ve una tabla sin ellas).
- [ ] Ninguna clave secreta en el código ni en `.env.example`.
- [ ] No hay otro cliente de Supabase fuera de `src/lib/supabase.ts`.
- [ ] Todos los accesos a datos están en `repositories/` e importan `@/lib/supabase`.
- [ ] Errores traducidos a mensajes entendibles.
