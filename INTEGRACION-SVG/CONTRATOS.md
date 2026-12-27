<!-- Procedencia: Google AI Studio · Ilium · razonamiento: máximo · 2026-12-27 · revisión 7df5bd6 según el dueño -->
<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde svgwebsite a113690 -->
# Cómo preparar vistas que se puedan trasladar sin rediseñarlas

Los nombres del producto sirven al integrador para ubicar contratos. No son instrucciones para conectar el laboratorio. Los tipos del proyecto importado se consultan en `src/app/admin/board/pm-types.ts`, `src/lib/financeTypes.ts` y `src/demo.ts`. El último archivo es de ensayo, no un esquema de base de datos.

## Separación de responsabilidades

- Vista: JSX, CSS, texto ES/EN con `t(es,en)`, iconos, filtros, selección, teclado y foco. Consume props y emite intenciones. No conoce credenciales, base, URL de red ni si el adaptador es de prueba.
- Adaptador de prueba: usa `demo.ts` y simula respuestas, latencia, rechazo y error. Nunca se habilita por fallo del servicio real. No incrustar importes, cuentas ni IDs en los componentes.
- Adaptador oficial: resuelve la sesión y permisos, carga datos permitidos y traduce acciones al servicio existente. La respuesta del servidor, no el estado visual, determina el resultado. No copiar `setLiveEntries`, `setBills`, `setAccounts` o `setThreads` como mecanismo de persistencia.
- Para cada acción: documenta estado inicial, evento, datos mínimos, espera, éxito, rechazo, cancelación, reintento y resultado tras recargar. Una acción disponible en maqueta pero sin contrato oficial queda pendiente. No simular éxito en producción.

## Ejemplo: abrir y guardar una tarea

`CalendarView` ya usa `tasks`, `milestones`, `projects`, `members`, `onOpenTask`, `onToggleTask`, `onNewTaskOnDate` y `onOpenMilestone`. Conserva la misma vista. `onNewTaskOnDate('2028-02-29')` abre un borrador con el proyecto filtrado. No guarda. Al confirmar, el adaptador devuelve el registro o un error recuperable. Si falla, conserva el borrador. Cancelar no modifica el calendario.

```json
{"id":"t-demo","project_id":"p-demo","title":"Preparar muestra","due":"2028-02-29","status":"curso","priority":"media","assignee_ids":[]}
```

Es una proyección sintética, no un registro para insertar. `due` admite `null`; fechas civiles `YYYY-MM-DD` sin desplazarlas al convertirlas a UTC. `status`: `backlog`, `semana`, `curso`, `revision`, `bloqueado`, `hecho`. `priority`: `alta`, `media`, `baja`. Sin responsables no equivale a “yo”. No deducir progreso de cero tareas.

## Mapa de datos y límites

| Área | Contrato oficial que debe conservarse | Caso límite obligatorio |
|---|---|---|
| Sesión y navegación | `AdminShell` y `/api/admin/profile`. Una identidad activa. Rol `owner/admin/member` distinto de acceso financiero. El selector `profiles` nunca sale del laboratorio. | Sin permiso no consultar ni mostrar importes, sugerencias, resultados de búsqueda, exportaciones ni notificaciones financieras. Visibilidad de UI no prueba seguridad del servidor. |
| Tablero | `pm_projects`, `pm_tasks`, `pm_milestones`, `pm_members`. Los proyectos del sitio público son otra entidad. Los hitos siguen siendo del proyecto. | Dos responsables, vencida y bloqueada a la vez, tarea sin fecha, completada, archivada. Conservar filtros después de volver de una ficha. |
| Ficha | `projectSheet.ts`: `summary`, `activity`, `tasks`, `documents`, `finance`, `conversation`. Las últimas dos requieren autorización. | `ProjectMemory.workflowStage` no equivale a `pm_projects.stage`. No sobreescribir una etapa real con `brief_audio`, `prototype`, `quoted`, `active` o `delivered`. Documentar persistencia requerida para brief, enlaces y mantenimiento. |
| Clientes y comercial | `clients`, `quotes`, opciones, ítems y relación con proyectos. Conservar cotización manual, por código y asistida. | Dos opciones de 100 y 150 son alternativas, no 250. Precio pendiente no es cero. Compartir no marca automáticamente como enviada. |
| Dinero | `/api/admin/finance`: movimientos, `summary=1`, `overview=1`, `accounts=1`. Filtros `project_id`, `account_id`, `person_id`, `brand`, `kind`, `from`, `to`, `q`. Cálculos oficiales en `financeTypes.ts` y `financeServer.ts`. | No presentar una ventana de hasta 500 movimientos como histórico completo. Mostrar periodo, moneda y cobertura. No generar curvas, saldos ni puntuaciones con datos inventados en SVG. |
| Gastos | `kind`: `gasto`, `pago_equipo`, `reembolso`. `amount`, `currency`, `amount_cop`, `trm_used`, `paid_by`, `reimbursed_at`, `archived_at`. | 100 COP de gasto + 25 COP de reembolso + 5 USD sin TRM: gasto convertido 100 COP, reembolso 25 COP, uno sin convertir. `amount_cop:null` no es 0. Sin pagador no demuestra pago directo. Excluir archivados. |
| Cobros | Factura vinculada al proyecto. Mantener emisor, consecutivo, moneda, cuenta histórica, enlaces compartidos y PDF del servidor. | Abono de 30 sobre 100 deja 70. No registrar el mismo abono como otro ingreso. Reintentar no duplica. Nunca cambiar el saldo desde la gráfica. |
| Colibrí | `/api/admin/colibri`: consulta de mensajes por `group_ref`, agenda con `agenda=1`; chat `{action:"chat",skill,content,groupRef}`; decisión `{action:"confirm" o "reject",proposalId}`. | Separar general, hilo y `project:<id>`. Conservar contexto de solo lectura del proyecto. Solo una decisión por propuesta. No confundir renombre temporal con guardado permanente. Verificar cambio de miembro y borrador pendiente. |
| Equipo y perfil | `/api/admin/users`, `/api/admin/profile`, `/api/admin/ai-key`. Respetar verificaciones de servidor y configuración por persona. | Probar admin sin finanzas y miembro sin administración. No convertir un preset visual en proveedor activo, cargo público o autorización. |

No trasladar `public/sw.js` sin revisión: no cachear APIs, respuestas autenticadas ni documentos privados. En el laboratorio no hay variables de entorno de aplicación. En el producto, `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` son configuración del cliente oficial; `SUPABASE_SERVICE_ROLE_KEY` solo del servidor. Jamás introducir valores en el laboratorio, el handoff ni un prompt.
