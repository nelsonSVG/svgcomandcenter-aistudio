<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde svgwebsite a113690 -->
# Funciones del producto que el diseño debe conservar

Complemento de PANTALLAS.md y CONTRATOS.md. Referencia: código oficial `a113690`, laboratorio `264a2a0`. Describe funciones encontradas en código, no certifica su funcionamiento en producción ni evalúa iteraciones posteriores. No sustituir la estética de AI Studio por el aspecto del panel antiguo.

Antes de diseñar, comprueba estos recorridos contra la revisión abierta en el editor. Una tarjeta que menciona una integración no equivale a poder usarla. Por cada recorrido afectado registra en ENTREGA.md: punto de entrada, pasos, pantalla de destino, cómo volver, qué persiste, qué se simula y evidencia. Si ya existe, no dupliques la pantalla. Si falta un servicio, diseña sus estados sin fingir que guardó.

## Trabajo del equipo

| ID y fuente en SVG | Recorrido que debe poder completar la persona | Prueba de aceptación sintética |
|---|---|---|
| T1 · `board/TaskModal.tsx` | Desde proyecto o calendario, abrir tarea con fecha y proyecto precargados. Editar título, detalle, prioridad, estado, horas estimadas, cotización, responsables, bloqueo y subtareas. | Crear con dos responsables, bloquear con motivo, marcar una subtarea y volver a abrir. Cambiar de vista no pierde responsables. Cancelar una edición no altera la tarea. |
| T2 · `board/page.tsx` | Lista agrupable, Kanban, matriz de proyectos, búsqueda y filtros por persona, estado, prioridad, marca y proyecto. Mis tareas y ocultar hechas son filtros distintos. | Una tarea bloqueada y vencida debe aparecer en ambos filtros, sin contarse dos veces en el total. Conservar la selección al abrir y cerrar el detalle. |
| T3 · `board/MeetingsView.tsx` | Abrir Reuniones, crear o editar acta, elegir proyecto o equipo completo, fecha, título y asistentes. Leer y descargar en Markdown. | Crear dos actas con igual título en distintos proyectos. Abrir y descargar la correcta. Un listado de reuniones sin editor ni descarga es parcial. |
| T4 · `board/NotesView.tsx` | Publicar nota de equipo, vincular o quitar tarea, responder en el hilo y archivar con confirmación. | Cancelar archivo conserva nota y respuestas. Archivar la nota no borra la tarea. Diferenciar nota de equipo, comentario de tarea y memoria privada. |
| T5 · `board/CalendarView.tsx` y `board/page.tsx` | Calendario compartido y personal, hitos del proyecto, tareas sin fecha, suscripción, avisos y actividad. | En Mis tareas se filtran tareas, no se pierden hitos del proyecto. Un archivo ICS descargado no es una suscripción. No compartir enlaces de suscripción reales. |

## Comercial y documentos

| ID y fuente en SVG | Recorrido | Prueba sintética |
|---|---|---|
| C1 · `billing/clients/`, `leads/`, `projects/` | Distinguir prospecto, cliente, proyecto operativo y pieza pública de portafolio. Abrir la ficha y sus relaciones por ID. | Dos clientes con nombres parecidos y un proyecto con documentos de ambos. No asociar por coincidencia de texto ni publicar en el sitio al crear el proyecto. Ocultar información financiera sin permiso. |
| C2 · `quotes/`, `QuotePageStudio.tsx`, `propuestas/` | Distinguir propuesta, registro de cotización, página a medida por código y página generada por el asistente. Conservar editor, alternativas y enlaces ya emitidos. | Abrir cada modalidad y volver a la lista. Una página personalizada no sustituye el registro con opciones e ítems. No sumar alternativas. |
| C3 · `ShareDocModal.tsx` | Compartir cotización o factura: editar WhatsApp y correo por separado, reescribir, copiar, abrir la aplicación externa y marcar el envío manualmente. | Cerrar sin enviar mantiene el estado. Si falla la IA, no perder texto, enlace ni firma. En el laboratorio simular apertura, sin enviar mensajes. |
| C4 · `api/admin/docuseal/sign`, `admin/signatures` | Distinguir firma de correo del equipo y firma de contrato. Revisar documento y destinatario antes de solicitar firma. Separar enlace del cliente y enlace interno. | Nunca regenerar contrato firmado. No incluir enlace interno en el mensaje al cliente. No llamar al proveedor desde la demo. |
| C5 · `billing/invoices/`, `billing/payment-details/` | Distinguir factura, cuenta de cobro, perfil de pago y cobro recibido. Conservar emisor, proyecto, moneda, PDF y enlace público. | Dos emisores pueden tener el mismo consecutivo anual. El PDF debe corresponder al emisor correcto. Editar el perfil de pago no cambia el documento ya emitido. No inventar numeración en cliente. |

## Finanzas

La aplicación tiene siete secciones: Tablero, Resumen, Funnel, Equipo, Movimientos, Cuentas y Automatizaciones. La navegación nueva puede agruparlas de otra manera, pero la entrega debe indicar dónde quedó cada función.

| ID y fuente en SVG | Recorrido | Prueba sintética |
|---|---|---|
| F1 · `FinanceFlorViews.tsx`, `ProjectFinancePanel.tsx` | Seleccionar indicador, ver desglose por proyecto, abrir ficha y consultar alertas. Desde Equipo, pasar al historial filtrado de la persona o al registro de pago. | Volver conserva el contexto. Diferenciar contrato, facturado, cobrado y pendiente. Un proyecto sin conversión completa muestra la limitación, no un cero. |
| F2 · `ProjectFunnel.tsx`, `ProjectTeamPanel.tsx` | Explorar distribución, base bruta o neta, participaciones, topes y pagos efectivos. Distinguir simulación del registro oficial. | Cambiar una hipótesis no escribe un pago. No sustituir el cálculo oficial por un porcentaje dibujado en pantalla. |
| F3 · `AccountsPanel.tsx` | Cuentas y bolsillos: distinguir pertenencia, titular, últimos cuatro, GMF exento, gravado o sin confirmar. Registrar saldo confirmado con fecha y fuente. Abrir movimientos de esa cuenta. | Saldo confirmado distinto del calculado: mostrar diferencia y procedencia. No asumir exención si se desconoce. No confundir caja interna con datos bancarios impresos en facturas. |
| F4 · `TransferReview.tsx` | Revisar transferencia en COP, origen, referencia, recibido, GMF, saldos opcionales y conceptos cubiertos. Consultar historial. Varios orígenes son una simulación. | Recibido 100 000 y GMF informado 400: débito 100 400. Si la referencia ya existe en la cuenta, mostrar historial, no duplicar. Una revisión no crea otro gasto. |
| F5 · `FinanceEntryDrawer.tsx`, `FinanceTable.tsx` | Registrar y revisar movimientos por proyecto, persona, cuenta, marca, tipo, fecha y búsqueda. Diferenciar pagador de beneficiario y tasa histórica de tasa del día. | Una moneda sin tasa no suma en COP. Un grupo sin conversiones no representa el 0 %. Reembolso no es gasto nuevo. Si el servidor solo devuelve una ventana, indicarlo también al exportar. |
| F6 · `FinanceFlorViews.tsx` | Automatizaciones: indicar disparador, acción y disponibilidad efectiva. | Una regla prevista no figura activa. No simular un envío real ni crear temporizadores externos. |

## Colibrí, perfil y permisos

| ID y fuente en SVG | Recorrido | Prueba sintética |
|---|---|---|
| A1 · `ColibriPanel.tsx` | Chat general, hilos privados y conversación por proyecto. Panel lateral y vista completa. Agenda de próximos 14 días y actas. Propuesta pendiente, confirmar o rechazar. | Un borrador no se pierde al cambiar de conversación. Proyecto en modo consulta no ofrece ejecución. Doble confirmación no duplica el efecto. Un nombre temporal no se presenta como persistente. |
| A2 · `ColibriInputFiles.tsx`, `colibriWorkbook.ts` | Adjuntos, vista previa, selección de hoja, dictado según proveedor, cancelación y error. | Probar archivo vacío, mayor de 3 MB y libro con dos hojas. No ejecutar fórmulas. No enviar adjuntos privados al laboratorio. |
| A3 · `AdminShell.tsx`, `admin/ai`, `admin/users`, `api/admin/telegram/link` | Perfil personal, idioma, tema, tamaño de letra, avatar, configuración de IA, prueba de conexión, vinculación de Telegram y gestión de códigos de acceso. | Cambiar perfil no concede permisos. No representar una vinculación real con un interruptor ficticio. Probar acceso denegado, configuración ausente y credencial revocada sin usar secretos. |

## Entrega de vuelta

Para cada ID indica `conservado`, `nuevo`, `parcial`, `ausente` o `no aplica`, y añade cómo llegar desde la navegación nueva. Distingue un defecto de integración de una función que ya falta en el laboratorio. No rediseñar una función existente solo porque la aplicación oficial aún no la ha incorporado. Mantener los bloqueos visibles hasta que exista prueba del recorrido completo.
