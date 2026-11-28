# SOLID y código limpio en Vue 3

La idea: el código debe poder cambiar (otro backend, otra regla, otra pantalla) sin romper lo demás. SOLID es el medio para eso.

## S — Responsabilidad única

Cada pieza hace una cosa:

| Pieza | Responsabilidad | No debe |
|---|---|---|
| Vista (`views/`) | Componer componentes de la ruta | Consultar datos, validar reglas |
| Componente | Pintar UI y emitir eventos | Llamar al backend |
| Composable | Estado reactivo + orquestar casos de uso | Conocer Supabase/axios |
| Repositorio | Leer/escribir datos y mapearlos al tipo del dominio | Tocar la UI |
| Store | Estado compartido entre pantallas | Contener lógica de red |

**Antes (mal):** un componente de 300 líneas que hace `supabase.from('clientes').select()`, valida, formatea y pinta.
**Después:** `ClientesListView` → `useClientes()` → `ClienteRepository` → `supabase`.

## O — Abierto/cerrado

Agregar un comportamiento nuevo sin editar lo existente. Ejemplo: un tipo de validación o de exportación nuevo = un archivo nuevo registrado en un mapa, no un `if` más en una función gigante.

```ts
// Mal: crece con cada formato
function exportar(tipo: string) { if (tipo === 'csv') {…} else if (tipo === 'xlsx') {…} }

// Bien: se agrega un exportador nuevo sin tocar el resto
const exportadores: Record<Formato, Exportador> = { csv: csvExportador, xlsx: xlsxExportador }
```

## L — Sustitución de Liskov

Cualquier implementación de una interfaz debe poder usarse en lugar de otra sin sorpresas. `SupabaseClienteRepository` y `LaravelClienteRepository` devuelven los mismos tipos y lanzan los mismos errores de dominio (`NotFoundError`, `ValidationError`), de modo que el composable no distingue cuál usa.

## I — Segregación de interfaces

Interfaces pequeñas por necesidad, no una "interfaz Dios":

```ts
export interface ClienteReader { list(f: ClienteFilter): Promise<Page<Cliente>>; get(id: string): Promise<Cliente> }
export interface ClienteWriter { create(d: NuevoCliente): Promise<Cliente>; update(id: string, d: CambiosCliente): Promise<Cliente>; remove(id: string): Promise<void> }
```

Una pantalla de solo lectura depende solo de `ClienteReader`.

## D — Inversión de dependencias (el patrón repositorio)

Los composables dependen de la **interfaz**, y la implementación concreta se elige en un único punto (la fábrica del módulo). Así cambiar Supabase por Laravel es cambiar una línea, no reescribir pantallas.

```ts
// modules/clientes/repositories/cliente.repository.ts  (contrato)
export interface ClienteRepository extends ClienteReader, ClienteWriter {}

// modules/clientes/repositories/cliente.supabase.repository.ts
export class SupabaseClienteRepository implements ClienteRepository { /* usa shared/infrastructure/supabase.client */ }

// modules/clientes/repositories/index.ts  (único lugar que decide)
export const clienteRepository: ClienteRepository = new SupabaseClienteRepository()
```

```ts
// modules/clientes/composables/useClientes.ts
export function useClientes(repo: ClienteRepository = clienteRepository) {
  const clientes = ref<Cliente[]>([])
  const loading = ref(false)
  const { notifyError } = useNotify()

  async function cargar(filtro: ClienteFilter) {
    loading.value = true
    try { clientes.value = (await repo.list(filtro)).items }
    catch (e) { notifyError(e) }
    finally { loading.value = false }
  }
  return { clientes, loading, cargar }
}
```

Recibir `repo` como parámetro con valor por defecto permite probar el composable con un repositorio falso, sin red.

## Límites de pragmatismo

- No crear interfaz + implementación para algo que nunca tendrá una segunda opción y es trivial. La capa repositorio **sí** es obligatoria para datos remotos (el backend es justo lo que cambia entre proyectos).
- No abstraer por adelantado: abstraer cuando aparece la segunda repetición o el segundo backend.
- Una función que necesita más de ~20 líneas o más de 3 parámetros pide dividirse o recibir un objeto.

## Errores y mapeo

- El repositorio traduce errores del backend a errores propios (`AppError` con `code` y `userMessage` en español). Los composables y componentes solo ven `AppError`.
- Un único módulo (`core/errors`) convierte `AppError` → texto para la persona usuaria.

## Tipado

- Tipos del dominio en `types/` (lo que el negocio entiende: `Cliente`), distintos de la fila de la base (`Database['public']['Tables']['clientes']['Row']`). El repositorio mapea entre ambos para que el frontend no dependa del esquema físico.
- Prohibido `any`; usar `unknown` + validación cuando el dato viene de fuera.

## Pruebas (Vitest)

- Probar composables y utilidades con un repositorio falso. Probar componentes solo en comportamiento visible (emite evento, muestra estado vacío).
- Cada bug corregido deja un test que lo reproduce.
