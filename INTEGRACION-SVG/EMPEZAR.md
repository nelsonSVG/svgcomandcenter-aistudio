<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690 -->
# Encargo para AI Studio: continuar SVG OS sin perder funciones

Primero lee [Cobertura oficial](COBERTURA-OFICIAL.md). Reabre C4 como C4a y C4b. Implementa el directorio de firmas de correo antes de cerrar C4a. Contrasta las 28 rutas con la matriz y documenta cada ausencia, incluso si ya existe una opción con nombre parecido.

Trabaja sobre la aplicación abierta, no sobre una plantilla nueva. SVG Visual es la primera empresa usuaria. Separa configuración de empresa y núcleo reutilizable. El diseño aprobado en este laboratorio manda: el integrador de `nelsonSVG/svgwebsite` debe trasladar los componentes, estilos, navegación, estados e interacciones sin reinterpretarlos. El producto oficial conserva identidad, permisos, operaciones, cálculos y persistencia.

## 1. Antes de editar

Consulta [CATALOGO-DATOS.csv](CATALOGO-DATOS.csv) directamente o impórtalo en Google Sheets como UTF-8 separado por comas. Fuente: análisis estático de `svgwebsite` a113690 con cambios locales, 2026-12-27. Solo incluye referencias literales `.from()` y columnas de consultas simples. No es el esquema completo de Supabase: puede incluir vistas, almacenamiento o referencias antiguas. No inferir tipos, permisos, relaciones ni campos ausentes de una consulta `*`. Contrasta con CONTRATOS.md. No hay registros de producción. El directorio de firmas es un servicio independiente.

Si hay cambios locales sin sincronizar, conserva una copia antes de cualquier Pull. No hagas reset, sobrescritura, publicación ni sincronización automática. Registra la revisión que realmente ves o «base no visible». El último commit de documentación no es necesariamente el último cambio de diseño.

Lee [las reglas de integración](README.md), [el mapa](PANTALLAS.md), [los contratos](CONTRATOS.md), [el estado de la transferencia](ESTADO.md), [los recorridos reales](RECORRIDOS-REALES.md), [el encargo maestro](../PROMPT-MAESTRO.md) y [HANDOFF](../HANDOFF/README.md). Contrasta esas fuentes con `src/main.tsx`, `src/style.css`, las vistas, sus componentes, `src/demo.ts`, `src/lib/workspaceLogic.ts` y las pruebas. No necesitas acceso al repositorio oficial ni a Supabase. Si falta una fuente, indica cuál.

## 2. Auditar antes de desarrollar

Completa [PARIDAD-FUNCIONAL.md](PARIDAD-FUNCIONAL.md) con evidencia por ID. Busca botones sin efecto, formularios incompletos, datos que se pierden, rutas sin salida y acciones que cambian la pantalla pero no completan el trabajo. Separa lo que falta aquí de lo que existe aquí y no se trasladó a SVG. No rehagas una función que ya sirve solo porque el integrador aún no la llevó al producto.

Recorre también la cadena completa: prospecto → cliente → oportunidad → brief → prototipo → cotización → aprobación → contrato → proyecto → tareas → facturación → cobro → distribución → entrega → mantenimiento. En cada transición comprueba el ID de la entidad, qué datos se conservan y cómo volver. Revisa Inicio, navegación, búsqueda, notificaciones y Colibrí desde cada módulo. Incluye funcionalidades nuevas del laboratorio que no figuren en los 19 mínimos.

## 3. Implementar por recorridos completos

Resume las brechas y su orden antes de modificar la interfaz. Prioriza pérdida de datos y privacidad, bloqueos para terminar una operación y después fricción de uso. Continúa con el primer recorrido viable. Resuelve las decisiones de interfaz sin pedir aprobación por cada detalle. Si falta una regla de dinero, acceso o negocio, deja esa decisión abierta y avanza con lo independiente.

Mantén JSX, estilos, textos ES/EN, foco y estados separados de los adaptadores. Las vistas reciben datos y callbacks. Usa ejemplos sintéticos centralizados y reproducibles. Nunca introduzcas datos de clientes, credenciales, servicios de producción ni un modo de demostración automático por fallo de red. No presentes una simulación como guardado real. No cambies las reglas financieras para acomodar una gráfica.

## 4. Verificar y entregar

Prueba móvil, tableta y escritorio a 320, 375, 768, 1024 y 1440 px, ambos temas e idiomas, teclado, permisos permitidos y denegados, carga, vacío, error, cancelación, doble clic, recarga y navegación atrás. Ejecuta `npm test` y `npm run build` si el entorno lo permite. Documenta los fallos y lo no probado. No afirmes paridad con el producto real desde el laboratorio.

Actualiza la matriz y el handoff. Copia [ENTREGA.md](ENTREGA.md) en `entregas/AAAA-MM-DD-tema.md` y conserva las entregas anteriores. En esta carpeta crea o actualiza los siguientes archivos con hallazgos reales, no listas vacías:

| Archivo | Contenido esperado |
|---|---|
| `FUNCIONALIDADES-PENDIENTES.md` | ID, bloqueo, prioridad, evidencia y responsable: laboratorio o integrador. |
| `COMPONENTES-TRANSFERIBLES.md` | Archivo, export, props, estilos, iconos, assets y decisiones visuales que conservar. |
| `CONTRATOS-DE-DATOS.md` | Nuevos campos, tipos, nulabilidad, relaciones, permisos y ejemplo sintético. Complementa `CONTRATOS.md`. |
| `ACCIONES-Y-EVENTOS.md` | Entrada, callback, estados, resultado, rechazo, reintento y persistencia esperada. |
| `DEPENDENCIAS.md` | Paquetes y versiones, permisos del navegador, red y diferencias entre Vite y Next.js. |
| `CAMBIOS-DE-ESTA-ITERACION.md` | Base, rutas, archivos, pasos de reproducción, pruebas y enlace a la entrega fechada. |

Termina indicando qué se puede recorrer, qué sigue simulado y qué debe conectar el integrador. No ejecutes un push por tu cuenta.
