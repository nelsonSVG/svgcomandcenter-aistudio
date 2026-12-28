<!-- Origen: AI Studio · Gemini · 2026-12-27 · catálogo de acciones y eventos del laboratorio -->
# Acciones y eventos (simulados en memoria vs. servidor)

| Acción / Evento | Origen | Efecto en laboratorio | Equivalente en `nelsonSVG/svgwebsite` |
|---|---|---|---|
| `orderSignaturesForMember(me, signatures)` | `SignaturesDirectoryView.tsx` (`#signatures`) | Ordena la firma propia primero (case-insensitive) sin alterar el orden del resto; `me: null` no marca ninguna. | Adaptador leyendo `GET /api/admin/signatures` (`401` sin sesión, `no-store`). |
| `Copiar firma` / `HTML` / `Ver código` | `SignaturesDirectoryView.tsx` | `ClipboardItem` (`text/html` + `text/plain`) con fallback honesto; copia texto plano; `<textarea readOnly>`. Confirmación por ficha solo tras éxito. | Igual en cliente; sin envío de correos. |
| Cambiar estado simulado C4a (`ready`/`no_me`/`empty`/`loading`/`unauthorized`/`error`) | `SignaturesDirectoryView.tsx` | Exclusivo del laboratorio para probar UX de errores y carga. | Retirar selector en producción y enlazar estados reales de red/sesión. |
| `Ver ficha` cliente | `ClientsView.tsx` (`#clients`) | Abre detalle por `client_id` con proyectos, cotizaciones y cobros (solo con `canViewFinance`). | Ruta `/admin/billing/clients/[id]`. |
| Crear/editar página de propuesta (`pm_quote_pages`) + `Previsualizar` | `QuotesView.tsx` (`#quotes`) | CRUD en memoria y vista previa aislada `<iframe sandbox="">`; no publica externamente. | `/admin/propuestas` en servidor. |
| `Editar` cotización | `QuotesView.tsx` (`#quotes`) | Actualiza metadatos y opciones excluyentes preservando `id` y precios `null`. | `/admin/quotes/[id]/edit`. |
| `Solicitar firma` (**C4b**) | `QuotesView.tsx` (`#quotes`) | Simula estados `pendiente_firma`/`firmado` con aviso enlace cliente vs. interno; bloquea regeneración si `firmado`. | Reutilizar `/api/admin/docuseal/sign`. |
| `Editar` proyecto | `ProjectsView.tsx` (`#projects`) | Actualiza `pm_projects` preservando `id`; cancelar no muta; añade evento a `pm_activity`. | `/admin/projects/edit/[id]`. |
| `Agregar tiempo` / `Comentar` en tarea | `src/main.tsx` (`TaskModal`) | Suma `pm_time_entries` (`sumTaskMinutes`) y agrega `pm_comments` (distinto de Notas y Colibrí) registrando en `pm_activity`. | Server Actions `pm_time_entries`, `pm_comments`, `pm_activity`. |
| `Editar metadatos` factura / `Perfiles bancarios C5` | `src/Finance.tsx` | Edita en memoria conservando `id` e histórico de pagos; aviso explícito de no alterar emitidas. | `/admin/billing/invoices/[id]/edit` y `/admin/billing/payment-details`. |
| `Rotar` / `Revocar` etiqueta · cambiar rol no propietario | `StudioView.tsx` (`#users`) | Simulación en memoria con **protección explícita de `owner`**. Nunca genera secretos. | `/admin/users` + `team_access_codes` hasheados en servidor. |
| `Vista previa de acceso` | `StudioView.tsx` (`#users`) | Muestra estados sintéticos de código, contraseña, recuperación y recordar sesión. | `/admin/login`. |
| CRUD Servicios del sitio y Testimonios | `StudioView.tsx` (`#users`) | Gestión en memoria; testimonios marcados `Ejemplo sintético`, sin publicación externa. | `/admin/services`, `/admin/services/new`, `/admin/services/edit/[id]`, `/admin/testimonials`. |
| `Simular prueba de conexión` / `Desconectar proveedor` | `Colibri.tsx` (`#colibri`) | Simula fallo/reintento sin consultar red ni pedir claves; desconexión reversible en sesión. | `/admin/ai` vía proxy servidor `/api/*`. |
| Exportar `.md` (actas) / `.ics` (calendario) / `.csv` (informes/bitácora) | `ProjectsView.tsx`, `main.tsx`, `Finance.tsx` | Descargas locales reales en el navegador. | Mantener o respaldar desde servidor. |
