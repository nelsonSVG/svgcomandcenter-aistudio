<!-- Procedencia: Google AI Studio · Ilium · razonamiento: máximo · 2026-12-27 · revisión 7df5bd6 según el dueño -->
<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde svgwebsite a113690 -->
# Lee esto antes de iterar en SVG OS

Nuevo encargo: [Empezar](EMPEZAR.md). Lee [los 19 recorridos del producto](RECORRIDOS-REALES.md) y completa la [matriz de paridad](PARIDAD-FUNCIONAL.md) antes de elegir qué implementar.

**El diseño que aprueba el dueño en Google AI Studio es la especificación visual y de interacción.** El integrador conserva los componentes, estilos, orden de la información, nombres, acciones, atajos y estados. No los sustituye por una aproximación del panel anterior. Si una función necesita un servicio que no existe, se registra como pendiente, no como integrada.

| Responsabilidad | Fuente |
|---|---|
| Diseño y recorrido | `nelsonSVG/svgcomandcenter-aistudio`, React y Vite. Aquí trabaja AI Studio. |
| Identidad, permisos, cálculos, datos y operaciones | `nelsonSVG/svgwebsite`, Next.js. Aquí trabaja el integrador. |
| Revisión con datos reales | Solo en la aplicación oficial, con la sesión del dueño. Localhost puede escribir en producción. No guardar para probar. |

## Para AI Studio

1. Lee [mapa de pantallas](PANTALLAS.md), [contratos](CONTRATOS.md), [última revisión](ESTADO.md) y `HANDOFF/`. Si hay contradicción, esta carpeta gobierna la transferencia. Conserva el resto del encargo de diseño de `PROMPT-MAESTRO.md`.
2. Comprueba el último commit importado antes de editar. Si no ves Git, indica «base no visible» y pide al integrador que la verifique. Nunca sustituyas el proyecto por una plantilla. Antes de un Pull con cambios locales, exporta una copia y concilia ambas versiones.
3. Implementa aquí la experiencia completa. Mantén la vista separada de `demo.ts`: recibe datos y callbacks por props. No agregues llamadas a Supabase, llaves, selectores de perfiles reales, envío a modelos, registros personales ni copias de documentos. Los perfiles ficticios solo prueban estados.
4. Si agregas una ruta, actualiza `src/demo.ts` y el mapa. Si agregas un campo o acción, documenta nombre, tipo, nulabilidad, quién puede usarlo, resultado, error y si persiste. Escribe un caso sintético para reproducirlo. No cambies una regla financiera para que una gráfica se vea mejor.
5. Duplica [ENTREGA.md](ENTREGA.md) en `INTEGRACION-SVG/entregas/AAAA-MM-DD-tema.md`. Registra pruebas reales y lo no probado. Incluye las capturas **sintéticas** en esa carpeta, nunca en `public/`. No inventes evidencia. La entrega viaja junto al cambio, no mediante un resumen de chat. No publiques ni sincronices automáticamente.

## Para el integrador de SVG

1. Verifica en Git la base de la última integración **aceptada**, el nuevo SHA del laboratorio y el HEAD oficial. Si hay entregas parciales, incluye el trabajo pendiente anterior. No avances la base por recibir un push. Si el historial diverge, detente y revisa el ancestro común. Protege el trabajo local de ambos repositorios.
2. Compara todos los archivos, no solo los mencionados en la entrega. Revisa dependencias, red, permisos del navegador, borrados y activos antes de ejecutar código. La herramienta del repo oficial `scripts/comparar-studio.py` lee Git localmente, sin ejecutar el laboratorio.
3. Usa una rama del producto. Traslada el JSX y CSS originales, incluidos fuentes, tokens, iconos, tamaños, puntos de quiebre y reglas compartidas. Limita los estilos al panel para no cambiar el sitio público. Cambia los adaptadores de navegación, sesión, datos y acciones, no el diseño. No copies el arranque de Vite, datos de prueba o service worker.
4. Compara ambas vistas con el **mismo escenario sintético** antes de probar en localhost autenticado. Aplica los criterios de `ENTREGA.md`. Una captura parecida no basta si un botón no funciona. Si una regla de seguridad o negocio impide la equivalencia, registra la diferencia y deja esa fila abierta.
5. Tras la revisión del dueño, registra los SHA aceptados por pantalla, pruebas, diferencias pendientes y decisiones en ambos handoffs. Devuelve al laboratorio solo componentes portables, tipos y casos sintéticos revisados. Nunca fusionar los repositorios completos. Push, PR, despliegue y migraciones requieren autorización independiente.

## Instrucción corta para la siguiente sesión

```text
Lee INTEGRACION-SVG/README.md y los documentos enlazados antes de cambiar SVG OS. Trabaja sobre la versión importada, no la reinicies. Tu diseño es la referencia que se trasladará a la aplicación real. Conserva lo que no te pida cambiar. Separa las vistas de los datos de prueba, prueba todos los recorridos afectados y deja la ficha de entrega actualizada con las acciones simuladas, los contratos nuevos y lo que no hayas podido verificar.
```
