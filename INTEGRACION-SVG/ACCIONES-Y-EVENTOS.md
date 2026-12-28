<!-- Origen: AI Studio · Gemini · 2026-12-27 · catálogo de acciones, callbacks y eventos del laboratorio -->
# Acciones, callbacks y eventos

Listado de interacciones cableadas en el laboratorio y su equivalencia requerida en `nelsonSVG/svgwebsite`. **Todas las acciones mutables aquí son `simuladas` en memoria React**, salvo las descargas de archivos locales (`.md`, `.ics`, `.csv`).

| Módulo / Vista | Acción / callback | Efecto en laboratorio | Persistencia / contrato servidor en `svgwebsite` |
|---|---|---|---|
| `ProjectsView` | `onSaveMeeting(meeting)` | Crea/edita acta en `meetingsList` (`main.tsx`) | `upsertMeeting()` + RLS por proyecto |
| `ProjectsView` | Descargar `.md` | Genera y descarga Markdown vía `formatMeetingMarkdown()` | Mantener descarga local o servir `/api/meetings/:id/export` |
| `ProjectsView` | `onChangeNotes(notes)` | Publicar nota, vincular/desvincular tarea, responder, archivar sin borrar tarea | Tabla `pm_notes` + `pm_note_replies` + soft-archive |
| `ProjectsView` | `onMoveStatus(taskId, status)` | Mueve tarjeta en Kanban / actualiza `completed_at` | `updateTaskStatus()` transaccional |
| `ProjectsView` | `onQuickCreateTask(task)` | Alta rápida en columna Kanban | `createTask()` validando proyecto y permisos |
| `ProjectsView` | `onCreateProject(project)` | Añade proyecto con color vivo | `createProject()` con `client_id` obligatorio cuando aplique |
| `TaskModal` (`main.tsx`) | `save(task)` | Actualiza título, proyecto, fecha, estado, prioridad, `assignee_ids[]`, `estimate_hours`, `quote_number`, `subtasks[]`, `blocked_by`, `detail` | `saveTask()` + auditoría de cambios |
| `CalendarView` | `onToggleMine` / `onProjectFilter` | Filtra tareas propias manteniendo hitos visibles | Query params / filtro en servidor |
| `CalendarView` | `onSubscribe` | Descarga estática `svg-os-calendario.ics` | Feed `webcal://` con token revocable + OAuth |
| `ClientsView` | `Pasar a cliente` | Convierte oportunidad en cliente sin crear factura ni ítem público | Transacción `convertOpportunityToClient()` |
| `QuotesView` | `+ Nueva cotización` | Crea borrador (`manual` / `custom_code` / `assisted`), precio en blanco = `null` | `createQuote()` con `options` excluyentes |
| `QuotesView` | `ShareDocModal` | Muestra borradores WhatsApp/Correo copiables; cerrar **no** cambia estado; botón manual `Marcar enviada` | Resend / WhatsApp API + auditoría |
| `QuotesView` | `Solicitar firma de contrato` | Simula estado de sobre en cliente; bloquea regeneración si `firmado` | Integración DocuSeal + webhook HMAC |
| `Finance` (`#accounts`) | `Registrar revisión (demo)` | Valida `computeTransferDebit` y `isDuplicateTransferRef`; guarda en historial sin crear gasto duplicado | `createTransferReview()` con `UNIQUE(origin_account_id, reference)` |
| `Finance` (`#invoices`) | Registrar abono parcial | Usa `payment()` sin sobregiro; actualiza saldo en caja `DEMO-01` una sola vez | `recordInvoicePayment()` transaccional |
| `Finance` (`#team`) | `Funnel de distribución` | Recalcula `computeFunnelSplit` en vivo (solo simulación) | Opcional: guardar escenarios sin emitir pagos |
| `Finance` (`#team`) | `Ver historial` | Filtra movimientos por miembro | Filtro SQL por `member_id` / `paid_by` |
| `Finance` (`#entries`) | Guardar gasto / aplicar TRM | Resuelve tasa con `resolveTrmForDate` y registra evento en `auditLog` | Ingesta oficial de TRM + `trm_used` inmutable |
| `Colibri` | Escribir en compositor | Guarda borrador en `draftsByThread[activeThreadId]` | Opcional: persistencia local por hilo |
| `Colibri` | Adjuntar archivo | Valida `validateAttachmentMeta` (`> 0 B` y `<= 3 MB`), ofrece selector hoja Excel simulado | Subida a bucket privado + parser real en servidor |
| `Colibri` | Confirmar propuesta | Solo 1 decisión por propuesta; aprobar gasto lo inserta en `liveEntries` y `auditLog` | Tool execution server-side con confirmación explícita |
| `AccountView` | Cambiar `fontScale` | Aplica `document.documentElement.dataset.fontScale` (`normal`/`large`/`xlarge`) | Preferencia de perfil en BD |
| `AccountView` | Editar `emailSignature` | Actualiza firma de correo en memoria (distinta de contrato) | Guardar en `profiles.email_signature` |
