<!-- Origen: AI Studio · Gemini · 2026-12-27 · mapa de componentes transferibles y exclusiones -->
# Componentes transferibles a `nelsonSVG/svgwebsite`

| Archivo en laboratorio | Rol | Transferible | Notas de adaptación a Next.js + Supabase |
|---|---|---|---|
| `src/views/SignaturesDirectoryView.tsx` | **C4a** Directorio oficial de firmas de correo | **Sí (prioritario)** | Sustituir props sintéticas por fetch autenticado a `GET /api/admin/signatures` (`401` sin sesión, `no-store`); retirar el selector de estados de prueba del laboratorio. |
| `src/lib/workspaceLogic.ts` | Lógica pura (`orderSignaturesForMember`, `sumTaskMinutes`, `computeTransferDebit`, `isDuplicateTransferRef`, `computeFunnelSplit`, `computeProjectFinancialSummary`, `formatMeetingMarkdown`, `validateAttachmentMeta`, `resolveTrmForDate`) | **Sí** | Portar tal cual junto con pruebas unitarias (`test/contract.mjs`). |
| `src/views/ClientsView.tsx` | Clientes, prospectos y **ficha dedicada por `client_id`** | **Sí** | Conectar props `clients`, `projects`, `quotes`, `bills`, `canViewFinance` desde Server Components / Supabase. |
| `src/views/QuotesView.tsx` | Cotizaciones, **Páginas / Propuestas (`pm_quote_pages`)**, edición por ID, `ShareDocModal` (C3), **C4b (DocuSeal)** y `SELVA Care` | **Sí** | Reutilizar `/api/admin/docuseal/sign` para C4b; conectar `pm_quote_pages` y `quotes` reales. |
| `src/views/ProjectsView.tsx` | Home de Portafolio, Kanban, Lista, Cronograma, Reuniones, Notas, **Actividad (`pm_activity`)** y **Edición por ID** | **Sí** | Conectar mutaciones y consultas reales por `project_id`. |
| `src/views/ProjectDetailView.tsx` | Ficha operativa de proyecto por ID y memoria | **Sí** | Proteger pestaña financiera desde servidor según capacidad `finance`. |
| `src/views/StudioView.tsx` | Miembros/roles/protección de `owner`, vista previa `/admin/login`, **Servicios del sitio** y **Testimonios** | **Sí** | Conectar `/admin/services`, `/admin/testimonials` y rotación real de códigos (`team_access_codes`) en servidor. |
| `src/views/AccountView.tsx` | Perfil personal (`fontScale`, `emailSignature` separada de C4a/C4b, PWA, Telegram desconectado) | **Sí** | Conectar tabla `pm_members` y estado real del bot de Telegram. |
| `src/Colibri.tsx` | Multi-chat, dock lateral no solapante, adjuntos, voz, prompt bloqueado, **prueba fallida/desconexión IA** | **Sí** | Conectar proxy servidor `/api/*`, OCR/ASR real y persistencia `colibri_messages`/`colibri_proposals`. |
| `src/Finance.tsx` | **F1–F6**, edición de metadatos de factura, **Perfiles bancarios C5** editables, transferencias y bitácora | **Sí** | Sustituir estado local por SQL/RPC reales y `invoice_sequences` del servidor. |
| `src/demo.ts` | Escenarios sintéticos (`Datos ficticios`) | **No** | Exclusivo del laboratorio; nunca llevar datos falsos a producción. |
| `public/sw.js` y `public/assets/aistudio/` | Artefactos del laboratorio | **NO TRANSFERIR** | Advertencia explícita heredada de `ESTADO.md`. |
