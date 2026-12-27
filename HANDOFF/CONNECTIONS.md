<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690 -->
# Conexiones

El único intercambio previsto es GitHub privado ↔ Google AI Studio, iniciado por el dueño. No hay despliegue. En local y en AI Studio la app no consume variables de entorno ni credenciales. `PLAYWRIGHT_MODULE` y `SCREENSHOTS` son rutas opcionales únicamente para el proceso local de pruebas.

La prueba de datos siempre usa `src/demo.ts`. No hay detección automática de credenciales ni conexión de reserva. Nunca colocar un secreto en el código, variables `VITE_*`, prompts, capturas o historial Git. No copiar el entorno del producto.

Si la muestra necesita más realismo: acordar campos mínimos, generar escenarios sintéticos que reproduzcan distribuciones y casos límite, y revisarlos antes de importar. Una conexión futura requiere un entorno segregado de ensayo, autorización específica, API de servidor de solo lectura, datos no identificables, privilegios mínimos, revocación y trazabilidad. No existe en esta versión.
