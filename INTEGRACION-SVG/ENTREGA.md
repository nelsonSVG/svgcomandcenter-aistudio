<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS -->
# Plantilla de entrega por iteración

Duplica esta ficha en `entregas/AAAA-MM-DD-tema.md`. No sobrescribas fichas anteriores ni marques un paso sin evidencia. El integrador registra el SHA final después del commit, no dentro del mismo commit.

## AI Studio completa antes de entregar

- Objetivo y cambio visible:
- Base Git importada, fecha, herramienta, modelo exacto y razonamiento si se muestran:
- Rutas afectadas y archivos compartidos, incluidos CSS, assets y dependencias:
- Qué debe permanecer idéntico al integrarlo (incluye gestos, foco, textos y conducta móvil):
- Qué no funciona todavía y cómo reproducirlo:

| Ruta y perfil de prueba | Estado inicial y pasos exactos | Resultado esperado y al recargar | Resultado observado, evidencia |
|---|---|---|---|
| Sustituir esta fila | | | No probado |

| Componente y acción | Prop/callback, entrada y salida de ejemplo | Permiso, error y reintento | Solo visual, simulada o persistente; contrato faltante |
|---|---|---|---|
| Sustituir esta fila | | | |

### Pruebas

- `npm test` y `npm run build`: resultado, errores y advertencias. Si no se ejecutó, indicarlo.
- Móvil 320 y 375, tableta 768, escritorio 1024 y 1440 px. Anotar altura, idioma, tema y estado de barra y chat. Probar zoom, teclado, Escape, nombres largos, menú y desplazamiento. Capturar al menos móvil y escritorio por pantalla modificada con datos sintéticos.
- Probar ES/EN, claro/oscuro, acceso permitido y denegado, cargando, vacío, error, cancelar, doble clic, recargar y volver. Adjuntar pasos y resultado; justificar lo no aplicable.

## Integrador completa en SVG, sin subir datos del panel

- SHA recibido, base oficial, rama de trabajo, cambios locales ajenos y resultado de comparación:
- Por ruta: `pendiente`, `parcial`, `verificada` o `aceptada`. Si no hay prueba, no está verificada.
- Comparar con la misma entrada, fecha, idioma, viewport, fuente y tema. Revisar estructura, medidas, color, iconos, orden, transiciones, contenidos y estados. Explicar cada diferencia visible. No aceptar una pantalla solo porque compila.
- Probar callbacks con adaptadores aislados y comprobar permisos y persistencia sin escribir en producción. Adjuntar resultado de TypeScript y pruebas. El dueño revisa en localhost con su cuenta, sin enviar capturas reales al laboratorio.
- Bloqueos, responsable, decisión del dueño y SHA oficial aceptado por pantalla. No cerrar toda la iteración si alguna fila está pendiente.
