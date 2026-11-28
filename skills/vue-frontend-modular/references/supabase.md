# Supabase desde el frontend

## Instalación y cliente único

`pnpm add @supabase/supabase-js`. Un solo cliente, tipado, en `shared/infrastructure/supabase.client.ts`:

```ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/shared/types/database.types'
import { env } from './env'

export const supabase = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey)
```

- Solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. La `service_role` nunca entra al frontend: saltaría toda la seguridad.
- La seguridad real está en **Row Level Security (RLS)** en la base de datos, no en el frontend. Ocultar un botón no protege nada.

## Tipos generados

```bash
npx supabase gen types typescript --project-id <ID> > src/shared/types/database.types.ts
```

Regenerar tras cada cambio de esquema y añadir el comando como script (`pnpm types:db`). Los repositorios usan estos tipos y mapean a los tipos del dominio.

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
- [ ] Todos los accesos a datos están en `repositories/`.
- [ ] Errores traducidos a mensajes entendibles.
