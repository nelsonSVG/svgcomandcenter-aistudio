<!-- Origen: AI Studio · Gemini · 2026-12-27 · auditoría real de paridad (T1–T5, C1–C5 con C4a/C4b separados) + matriz completa de 28 rutas oficiales y 43 recursos -->
# Matriz de paridad funcional

**Revisión:** 2026-12-27 (`base no visible` — sin carpeta `.git` accesible en este entorno). Solo datos **100% sintéticos** (`Datos ficticios`). Ningún flujo escribe en Supabase, OAuth, proveedores IA, correo, DocuSeal ni Telegram.

> **Separación explícita de columnas exigida por `COBERTURA-OFICIAL.md`:**
> - **Probado en laboratorio:** evidencia real verificada aquí (`node --test`, `tsc --noEmit && vite build`, `playwright-cli` en `320, 375, 768, 1024, 1440 px`).
> - **Conectado en SVG:** estado real en `nelsonSVG/svgwebsite` (**No** / **Parcial** / **Por verificar por integrador** — este laboratorio no puede certificar el servidor oficial).
> - **Aceptado por el dueño:** pendiente de revisión final del propietario (**No**).

## 1. Corrección de C4: separación estricta en `C4a`, `emailSignature` y `C4b`

| Clave | Qué es | Ruta / Componente en laboratorio | Probado en laboratorio | Conectado en SVG | Aceptado por el dueño |
|---|---|---|---|---|---|
| **C4a** | Directorio oficial de firmas HTML del equipo (`GET /api/admin/signatures`) | `#signatures` · `src/views/SignaturesDirectoryView.tsx` + `orderSignaturesForMember` | **Sí (simulado con props).** Luz en 2da posición sube a 1ra (case-insensitive `LUZ.VEGA@example.invalid`), `Tu firma`, `me: null` no marca ninguna, `<iframe sandbox="" srcDoc={sig.preview}>`, `Copiar firma` (`ClipboardItem` `text/html`+`text/plain` con fallback honesto), `HTML`, `Ver código` (`textarea readOnly`), guías Gmail/Outlook/Apple Mail, estados `Normal`, `me: null`, `Vacío`, `Cargando`, `401`, `Error`. Test unitario 27 + capturas `1440` / `375` / `Sol`. | **Por conectar** (`GET /api/admin/signatures` privado sin caché) | **No** |
| **Perfil** | Borrador personal de texto plano para correos (`emailSignature`) | `#account` · `src/views/AccountView.tsx` | **Sí (simulado en memoria).** Independiente de C4a; incluye enlace directo `#signatures` sin generar ni alterar HTML oficial. | **Por verificar** | **No** |
| **C4b** | Firma legal de contrato (DocuSeal) | `#quotes` · modal en `src/views/QuotesView.tsx` | **Sí (simulado en memoria).** Etiqueta explícita `C4b · Firma de contrato (DocuSeal · distinta de C4a)`, enlace cliente vs. interno, bloqueo contra regeneración tras `firmado`. | **Reutilizar `/api/admin/docuseal/sign`** | **No** |

## 2. Inventario completo de las 28 rutas oficiales (`COBERTURA-OFICIAL.md`)

| # | Ruta oficial | Destino en laboratorio | Acción real / Estado | Permiso | Probado en laboratorio | Conectado en SVG | Aceptado por el dueño |
|---|---|---|---|---|---|---|---|
| 1 | `/admin` | `#home` (`HomeView.tsx`) | Prioridades, KPIs clicables, pulso financiero, enlaces y retorno | Todos (sin cifras fin. sin `finance`) | Sí (`70/70` combos, `0` overflow) | Por verificar | No |
| 2 | `/admin/login` | `#users` → `Vista previa de acceso` (`StudioView.tsx`) | Estados sintéticos: código, contraseña, recuperación, recordar sesión, volver; **nunca pide claves reales** | `owner` (vista previa) | Sí (`loginPreviewOk: true`) | Por conectar | No |
| 3 | `/admin/signatures` | `#signatures` (`SignaturesDirectoryView.tsx`) | **C4a completo** (orden propio 1ro, `me:null`, iframe sandbox, copiar/HTML/código, guías, 6 estados) | Todos (`allowed: true`) | Sí (test 27 + Playwright + 3 capturas) | Por conectar | No |
| 4 | `/admin/ai` | `#colibri` → botón `Proveedor e IA` / `KeyRound` (`Colibri.tsx`) | Config por persona, 8 proveedores sin Anthropic, **prueba de conexión simulada (fallo/reintento)** y **desconexión** | `finance` | Sí (`colibriAiTestOk`, `colibriDisconnectOk`, captura) | Por conectar (`/api/*` + bóveda) | No |
| 5 | `/admin/users` | `#users` → `Miembros y roles` (`StudioView.tsx`) | Cambio de rol/fin. no propietario, rotación y revocación de etiquetas de acceso, **protección explícita de `owner`** | `role !== 'member'` (códigos solo `owner`) | Sí (Playwright + RBAC `mar`/`rio`) | Por conectar | No |
| 6 | `/admin/colibri` | `#colibri` y dock lateral (`Colibri.tsx`) | **A1/A2:** hilos, borradores aislados, adjuntos `0 B / > 3 MB`, hoja Excel simulada, voz, prompt bloqueado | `finance` | Sí (tests 5, 13–14, 17, 23 + Playwright) | Por conectar | No |
| 7 | `/admin/board` | `#projects` + `#calendar` (`ProjectsView.tsx`, `CalendarView.tsx`) | **T1–T5:** Portafolio, Kanban, Lista, Cronograma, Reuniones (`.md`), Notas, **Actividad (`pm_activity`)**, **Tiempos (`pm_time_entries`)**, **Comentarios (`pm_comments`)**, `.ics` | Todos | Sí (tests 6–7, 20, 26, 28 + Playwright) | Por conectar | No |
| 8 | `/admin/projects` | `#projects` (`ProjectsView.tsx`) | Operaciones internas (`pm_projects`), explícitamente diferenciadas del portafolio público | Todos | Sí | Por verificar | No |
| 9 | `/admin/projects/[id]` | `#projects/:id/:tab` (`ProjectDetailView.tsx`) | Ficha operativa por ID, memoria de proyecto, documentos y secciones financieras restringidas | Todos (sección dinero solo `finance`) | Sí | Por verificar | No |
| 10 | `/admin/projects/new` | `#projects` → `Nuevo proyecto` (`ProjectsView.tsx`) | Alta de proyecto operativo (`pm_projects`), color vivo, validación básica | Todos | Sí | Por conectar | No |
| 11 | `/admin/projects/edit/[id]` | `#projects` → lápiz `Editar` (`ProjectsView.tsx`) | Edición por ID preservando `id`, etiqueta `pm_projects`, cancelar sin mutar otra entidad | Todos | Sí (`editProjectOk: true`) | Por conectar | No |
| 12 | `/admin/leads` | `#clients` → sección oportunidades (`ClientsView.tsx`) | Prospectos, seguimiento y botón `Pasar a cliente` (sin emitir factura ni ítem público) | Todos | Sí | Por conectar | No |
| 13 | `/admin/billing/clients` | `#clients` (`ClientsView.tsx`) | Clientes con proyectos vinculados estrictamente por `client_id` | Todos | Sí | Por verificar | No |
| 14 | `/admin/billing/clients/[id]` | `#clients` → `Ver ficha` (`ClientsView.tsx`) | Ficha dedicada con proyectos por `client_id`, cotizaciones, cobros solo con `canViewFinance`, ir a cotizaciones, volver | Todos (cobros solo `finance`) | Sí (`clientDetailOk: true`, captura) | Por conectar | No |
| 15 | `/admin/propuestas` | `#quotes` → `Páginas / Propuestas` (`QuotesView.tsx`) | Alta/edición (`title`, `slug`, `quote_id`, `status`, `html`, `css`), vista previa `<iframe sandbox="">`, copia de enlace demo | Todos | Sí (`proposalIframeCount: 1`, 2 capturas) | Por conectar (`pm_quote_pages`) | No |
| 16 | `/admin/quotes` | `#quotes` (`QuotesView.tsx`) | Listado, modalidades, `ShareDocModal` (C3), **C4b** separado de C4a, invariantes `C-01` / `C-02` | Todos | Sí (`c4bModalOk: true`) | Por verificar | No |
| 17 | `/admin/quotes/new` | `#quotes` → `+ Nueva cotización` (`QuotesView.tsx`) | Alta manual, proyecto, moneda, modalidad, precio vacío = `null` | Todos | Sí | Por conectar | No |
| 18 | `/admin/quotes/new/ai` | `#quotes` (`mode: 'assisted'`) + vista previa | Creación asistida sin reemplazar el flujo manual (sin llamada LLM real) | Todos | Simulado en selector/modal | Por conectar | No |
| 19 | `/admin/quotes/[id]/edit` | `#quotes` → `Editar` (`QuotesView.tsx`) | Modal edición preservando `id`, opciones excluyentes y precios `null` | Todos | Sí (compilado + UI verificada) | Por conectar | No |
| 20 | `/admin/billing/invoices` | `#invoices` (`Finance.tsx`) | Emisor `SVG Visual`, saldo, abono parcial `DEMO-01`, compartir y vista previa PDF demo | `finance` | Sí (tests 4, 8) | Por verificar | No |
| 21 | `/admin/billing/invoices/new` | `#invoices` (`Finance.tsx`) | Proyecto, cliente, tipo, emisor, moneda, cuenta y próximo consecutivo estimado (`invoice_sequences`) | `finance` | Simulado en formulario | Por conectar | No |
| 22 | `/admin/billing/invoices/[id]/edit` | `#invoices` → `Editar metadatos` (`Finance.tsx`) | Edición inline conservando `id` e histórico de pagos | `finance` | Compilado + revisado | Por conectar | No |
| 23 | `/admin/billing/payment-details` | `#accounts` → `Perfiles bancarios para facturas (C5)` (`Finance.tsx`) | Editable en memoria con aviso explícito: no altera facturas ya emitidas ni sustituye cuentas de caja | `finance` | Compilado + revisado | Por conectar | No |
| 24 | `/admin/finance` | `#finance`, `#entries`, `#accounts`, `#team` (`Finance.tsx`) | **F1–F6:** resumen por proyecto `+N sin TRM`, funnel simulado F2, GMF 3 estados F3, transferencias anti-duplicado F4, TRM por fecha + bitácora F5, reglas previstas F6 | `finance` | Sí (tests 3, 10–11, 16, 18–19, 22, 24–25) | Por conectar | No |
| 25 | `/admin/services` | `#users` → `Sitio público y analíticas` (`StudioView.tsx`) | Catálogo editorial distinto de `SELVA Care`; lista, alta y edición | `role !== 'member'` | Sí (`hasServicesTestimonials: true`, captura) | Por conectar | No |
| 26 | `/admin/services/new` | `#users` → `+ Nuevo servicio` (`StudioView.tsx`) | Alta con aviso explícito de no publicación externa | `role !== 'member'` | Sí (captura) | Por conectar | No |
| 27 | `/admin/services/edit/[id]` | `#users` → `Editar` servicio (`StudioView.tsx`) | Edición de título/categoría/resumen/estado y cancelación sin mutar | `role !== 'member'` | Sí (captura) | Por conectar | No |
| 28 | `/admin/testimonials` | `#users` → `Testimonios` (`StudioView.tsx`) | CRUD en memoria **solo con ejemplos sintéticos** marcados `Ejemplo sintético` | `role !== 'member'` | Sí (`hasServicesTestimonials: true`, captura) | Por conectar | No |

## 3. Cobertura de los 43 recursos oficiales (`CATALOGO-DATOS.csv`)

| Recurso | Categoría | Estado en laboratorio |
|---|---|---|
| `/api/admin/signatures` | Servicio SVG | **C4a operativo con props sintéticas** (`SignaturesDirectoryView.tsx` + `orderSignaturesForMember`). |
| `agent_db_log`, `audit_log`, `instagram_config`, `pm_ai_keys`, `team_access_codes` | Reservados / solo servidor | **Solo estado simulado**; nunca se piden ni guardan claves reales en el navegador. |
| `clients`, `leads`, `quotes`, `quote_items`, `quote_options`, `quote_signings`, `pm_quote_pages` | Comercial | Simulados en memoria (`ClientsView`, `QuotesView`, `C4b`, `Páginas / Propuestas`). |
| `projects`, `pm_projects`, `pm_tasks`, `pm_milestones`, `pm_meetings`, `pm_notes`, `pm_comments`, `pm_time_entries`, `pm_activity`, `pm_notifications`, `pm_members`, `attachments`, `project_team` | Proyectos y equipo | Simulados en memoria (`ProjectsView`, `ProjectDetailView`, `TaskModal`, `CalendarView`, `StudioView`, `AccountView`, campana). |
| `finance_accounts`, `finance_account_balances`, `finance_entries`, `invoices`, `invoice_balances`, `invoice_events`, `invoice_items`, `invoice_payments`, `invoice_sequences`, `transfer_reviews` | Finanzas | Simulados en memoria (`Finance.tsx`, `src/demo.ts`, `workspaceLogic.ts`). |
| `colibri_messages`, `colibri_proposals` | Colibrí | Simulados en memoria (`Colibri.tsx`). |
| `services`, `testimonials` | Sitio público | Simulados en memoria (`StudioView.tsx`, marcados como no publicados / sintéticos). |
| `telegram_groups`, `telegram_topics`, `telegram_group_members` | Telegram | Estructura conceptual solo lectura dentro de tarjeta **`Desconectado`** (`AccountView.tsx`). |

## 4. Recorridos transversales `T1–T5`, `C1–C5`, `F1–F6`, `A1–A3` (auditoría previa preservada)

Los 19 recorridos históricos de `entregas/2026-12-27-auditoria-y-recorridos-completos.md` siguen intactos y ampliados en esta entrega con `C4a`, ficha de cliente, páginas de propuesta, edición de proyecto/cotización/factura/perfiles C5, tiempos y comentarios en tarea, log de actividad, servicios/testimonios, vista previa de acceso, protección de `owner`, estructura conceptual de Telegram y prueba fallida/desconexión simulada de IA.
