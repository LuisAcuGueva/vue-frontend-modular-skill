# Pruebas y depuración en el navegador con Playwright MCP

Playwright MCP permite abrir la app en Chrome, interactuar como una persona y ver errores reales. Úsalo para **verificar cada pantalla construida** y para **reproducir bugs** antes de tocar código.

Herramientas habituales (prefijo `mcp__playwright__`): `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_fill_form`, `browser_select_option`, `browser_press_key`, `browser_wait_for`, `browser_take_screenshot`, `browser_console_messages`, `browser_network_requests`, `browser_resize`, `browser_evaluate`, `browser_close`. Si sus esquemas no están cargados, cárgalos primero con ToolSearch (`select:` + nombres).

## Chrome

El servidor MCP debe correr con Chrome. Si la persona usuaria aún no lo configuró, se registra una vez con:

```bash
claude mcp add playwright -- npx @playwright/mcp@latest --browser chrome
```

Si Chrome no está instalado, el servidor lo indica; en ese caso `npx playwright install chrome` y reintentar. No se necesita escribir archivos de test para esta verificación interactiva.

## Rutina de verificación de una pantalla

1. Asegurar que la app corre (`pnpm dev`, en segundo plano) y anotar la URL (normalmente `http://localhost:5173`).
2. `browser_navigate` a la ruta. Si requiere login, iniciar sesión con una **cuenta de pruebas** (nunca credenciales reales de producción); si no hay, pedirla a la persona usuaria.
3. `browser_snapshot` para ver la estructura accesible (más fiable que una captura para localizar elementos).
4. Recorrer el flujo principal: crear → listar → editar → eliminar, usando `browser_fill_form`/`browser_click`.
5. Comprobar los **estados**: cargando, vacío, error (p. ej. enviar el formulario vacío y verificar mensajes de validación), éxito con notificación.
6. `browser_console_messages` (nivel error): no debe haber errores ni advertencias de Vue.
7. `browser_network_requests`: sin llamadas fallidas inesperadas (4xx/5xx), sin peticiones repetidas en bucle, y sin tokens/claves en URLs.
8. `browser_resize` a móvil (390×844) y repetir la comprobación visual; `browser_take_screenshot` para dejar evidencia.
9. Informar en lenguaje simple qué se probó y qué se vio. Si algo no pudo probarse (falta cuenta, backend caído), decirlo.

## Reproducir un bug

1. Reproducirlo en el navegador **antes** de modificar nada; anotar los pasos exactos, el mensaje de consola y la petición de red implicada.
2. Ubicar la capa responsable gracias a la estructura modular: consola con error de Vue → componente/composable del módulo; petición 4xx/5xx o datos erróneos → repositorio/backend; pantalla en blanco al entrar → router/guard o `index.ts` del módulo.
3. Corregir en la capa correcta, no con parches en la vista.
4. Volver a ejecutar los mismos pasos para confirmar, y añadir un test Vitest si la causa está en lógica (composable, utilidad, mapeo).

## Buenas prácticas

- Preferir `browser_snapshot` + referencias a elementos antes que coordenadas.
- Esperar condiciones (`browser_wait_for` texto visible) en vez de pausas fijas.
- Datos de prueba reconocibles ("Cliente Prueba 001") y limpiarlos al terminar si el entorno es compartido.
- No ejecutar pruebas destructivas sobre datos reales; usar proyecto Supabase de desarrollo o base local.
- Cerrar el navegador (`browser_close`) al terminar.

## Pruebas automatizadas repetibles (opcional)

Si un flujo es crítico (login, alta de cliente), convertirlo en un test E2E con `@playwright/test` en `e2e/`, con selectores por rol/texto (`getByRole`, `getByLabel`), y agregar el script `test:e2e`. Los tests unitarios (Vitest) cubren la lógica; E2E solo los recorridos clave, para que la suite siga rápida.
