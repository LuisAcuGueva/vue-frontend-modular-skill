# Backend Laravel (cuando el proyecto lo indique)

Misma arquitectura que con Supabase: la UI nunca llama a la API directamente; todo pasa por un repositorio que implementa la misma interfaz del módulo (ver `solid-y-codigo-limpio.md`). Así un módulo puede migrar de Supabase a Laravel sin tocar pantallas.

## Cliente HTTP único

`shared/infrastructure/http.client.ts` (axios o `ofetch`), con:

- `baseURL` desde `VITE_API_BASE_URL` (validada en `env.ts`).
- Cabecera `Authorization: Bearer <token>` tomada del store de auth.
- Interceptor de respuesta que traduce errores a `AppError`:
  - `401` → sesión expirada: intentar renovar una sola vez; si falla, cerrar sesión y llevar a login (sin bucles de reintento).
  - `403` → "No tienes permiso para esto".
  - `404` → no encontrado.
  - `422` → errores de validación `{ message, errors: { campo: [msgs] } }`: conservar `fieldErrors` para pintarlos en el formulario.
  - `429` → "Demasiados intentos, espera un momento".
  - `5xx` → "Ocurrió un error inesperado. Intenta de nuevo" (mostrar el `tracking_id` si el backend lo envía, para soporte).

## Tokens

- El access token vive **solo en memoria** (store de Pinia). No usar `localStorage`/`sessionStorage` para tokens: un fallo XSS los expondría.
- Si el backend usa cookie `HttpOnly` para refrescar, enviar `withCredentials: true` y la cabecera CSRF que exija.
- Con Sanctum SPA (cookies): llamar primero a `/sanctum/csrf-cookie` y usar `withCredentials`.

## Repositorio

```ts
export class LaravelClienteRepository implements ClienteRepository {
  async list({ search, page, pageSize }: ClienteFilter): Promise<Page<Cliente>> {
    const { data } = await http.get('/clientes', { params: { search, page, per_page: pageSize } })
    return { items: data.data.map(toCliente), total: data.meta.total }
  }
}
```

- Mapear siempre la respuesta (`toCliente`) al tipo del dominio; no propagar la forma cruda de la API.
- Paginación: `meta.total`, `meta.current_page` de los API Resources de Laravel.
- Los identificadores suelen ser UUID (strings): tiparlos como `string`.

## Formularios y errores 422

El composable del formulario guarda `fieldErrors` y el componente los muestra con `:error-messages="fieldErrors.nombre"` de Vuetify. Limpiar los errores al abrir/cerrar el formulario o al editar el campo.

## Multi-empresa / permisos

Si el backend maneja permisos (Spatie) o varias empresas, el frontend recibe la lista de permisos tras el login y la expone con `useAcl()`. El frontend solo oculta/muestra; el backend siempre vuelve a validar. Una ruta o recurso fuera de alcance responde `404`/`403` y debe mostrarse como "No encontrado/Sin permiso", no como error técnico.

## Revisión rápida

- [ ] Base URL y claves solo por variables de entorno.
- [ ] Token solo en memoria.
- [ ] Errores 401/403/404/422/429/5xx mapeados a mensajes en español.
- [ ] Respuestas mapeadas a tipos del dominio dentro del repositorio.
