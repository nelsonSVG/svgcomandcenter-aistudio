<!-- Origen: AI Studio · Gemini · 2026-12-27 · resumen de cambios de esta iteración (C4a + auditoría 28 rutas / 43 recursos) -->
# Cambios de esta iteración (2026-12-27 · Bloque C4a y 28 rutas)

- **Base Git importada:** **base no visible** (no existe carpeta `.git` visible en este entorno de laboratorio).
- **Alcance:** auditoría contra las **28 rutas administrativas** (`COBERTURA-OFICIAL.md`) y los **43 recursos** (`CATALOGO-DATOS.csv`), empezando por el módulo completo de **Firmas de correo (`C4a`)** y cerrando las brechas restantes **conservando intacto todo el trabajo previo**.
- **Nota:** la entrega anterior (`entregas/2026-12-27-auditoria-y-recorridos-completos.md`) **se conserva sin sobrescribir**.

## Cambios por archivo

1. **`src/demo.ts`**:
   - Ruta `signatures` añadida a `routes` y habilitada en `allowed()` para todos los perfiles (`luz`, `sol`, `mar`, `rio`).
   - Exportados `SignatureItem`, `SignatureDirectory`, `buildSyntheticSignatureDirectory(activeEmail)` (firma propia de **Luz** deliberadamente en **2.ª posición**, todos `@example.invalid`), `profileSyntheticEmails` (`luz: 'LUZ.VEGA@example.invalid'` en mayúsculas para prueba case-insensitive).
   - Datos sintéticos para las brechas: `QuotePageRecord` / `initialQuotePages`, `WebServiceRecord` / `initialWebServices`, `TestimonialRecord` / `initialTestimonials`, `TimeEntryRecord` / `initialTimeEntries`, `TaskCommentRecord` / `initialTaskComments`, `ActivityEventRecord` / `initialActivityLog` y `conceptualTelegramStructure`.
   - **Invariantes intactos:** `entry('3')` inicia `amount_cop: null`, `DEMO-01` `2400000/900000`, `C-01` excluyente, `C-02` `null`.
2. **`src/lib/workspaceLogic.ts`**:
   - Añadidas funciones puras `orderSignaturesForMember(me, signatures)` y `sumTaskMinutes(entries, taskId)`.
3. **`src/views/SignaturesDirectoryView.tsx` (nuevo)** y **`src/style.css`**:
   - Módulo completo **C4a** alineado al contrato `SignatureDirectory` de `GET /api/admin/signatures`.
   - Selector de estados de prueba (`Normal`, `Sin sesión propia (me: null)`, `Vacío`, `Cargando`, `Sesión vencida (401)`, `Error de red`).
   - Botones de salto rápido a cada ficha (`Tu firma` en la propia).
   - Vista previa aislada `<iframe sandbox="" srcDoc={sig.preview}>` (sin scripts ni HTML libre del perfil).
   - `Copiar firma` (`ClipboardItem` con `text/html` + `text/plain` en un gesto, fallback honesto), `HTML` (copia texto plano), `Ver código` (`<textarea readOnly>` seleccionable). Confirmación por ficha y acción solo tras éxito.
   - Guías de instalación: Gmail (*General > Firma*), Outlook (*Correo > Redactar y responder*) y Apple Mail (*Ajustes > Firmas*).
   - `@keyframes svg-spin` / `.spin-icon` en `src/style.css`.
4. **`src/views/ClientsView.tsx`**:
   - Panel dedicado de **ficha de cliente** (`/admin/billing/clients/[id]`) desde `Ver ficha`, con proyectos filtrados estrictamente por `client_id`, cotizaciones, documentos de cobro (solo si `canViewFinance`), `Editar cliente`, `Ir a cotizaciones` y `Volver a clientes`.
5. **`src/views/QuotesView.tsx`**:
   - Nueva pestaña **`Páginas / Propuestas`** (`/admin/propuestas` · `pm_quote_pages`) con alta/edición, vista previa aislada `<iframe sandbox="">` y copia de enlace demo.
   - Modal **`Editar`** cotización (`/admin/quotes/[id]/edit`) preservando `id`, opciones excluyentes y precios `null`.
   - Etiqueta explícita **`C4b · Firma de contrato (DocuSeal · distinta de C4a)`** en modal de firma legal.
   - Accesibilidad: añadidos `aria-label` a los botones de cierre `X` de los modales `Editar cotización` y `Firma de contrato`.
6. **`src/Finance.tsx`**:
   - **Perfiles bancarios para facturas (C5)** (`/admin/billing/payment-details`) editables en memoria con aviso explícito de que no alteran facturas emitidas.
   - **`Editar metadatos`** inline en facturas (`/admin/billing/invoices/[id]/edit`) conservando `id` e histórico de pagos, mostrando consecutivo estimado (`invoice_sequences`).
7. **`src/views/ProjectsView.tsx`**:
   - Botón lápiz **`Editar`** por proyecto (`/admin/projects/edit/[id]`) conservando `id`, cancelando sin mutar otra entidad y diferenciando `pm_projects` del portafolio público.
   - Nueva pestaña **`Actividad`** mostrando `pm_activity`.
8. **`src/main.tsx`**:
   - Ruta `#signatures` conectada en `icons` (`Mail`), `groups` (`['users', 'signatures', 'account']`), `subtitleByRoute` y render con `buildSyntheticSignatureDirectory(profileSyntheticEmails[person.id] ?? null)`.
   - `bills` y `canViewFinance={person.finance}` pasados a `ClientsView`.
   - `timeEntries`, `taskComments` y `activityLog` promovidos a estado con helper `appendActivity`.
   - `TaskModal` ampliado con **Registro de tiempo (`pm_time_entries`)** (total en min/h vs. `estimate_hours`) y **Comentarios de tarea (`pm_comments`)** distintos de Notas de equipo y memoria de Colibrí.
9. **`src/views/StudioView.tsx`**:
   - Simulación de cambio de rol/finanzas no propietario + rotación/revocación de etiquetas de acceso con **protección explícita de `owner`**.
   - Panel **`Vista previa de acceso (/admin/login)`** (código, contraseña, recuperación, recordar sesión, volver; sin pedir claves reales).
   - CRUD en memoria para **Servicios del sitio (`/admin/services`)** (distinto de `SELVA Care`) y **Testimonios (`/admin/testimonials`)** marcados `Ejemplo sintético`.
   - Enlace directo a `#signatures` en `Integraciones y firmas`.
10. **`src/views/AccountView.tsx`**:
    - Enlace directo `#signatures` bajo `emailSignature` aclarando independencia frente a `C4a` y `C4b`.
    - Estructura conceptual de solo lectura de `telegram_groups`, `telegram_topics` y `telegram_group_members` dentro de la tarjeta **`Telegram` (`Desconectado`)**.
11. **`src/Colibri.tsx`**:
    - Botones **`Simular prueba de conexión`** (fallo/reintento honesto, cero red) y **`Desconectar proveedor`** en el panel `Proveedor e IA` (`/admin/ai`).
12. **`test/contract.mjs`**:
    - 2 nuevas pruebas unitarias (total **28/28 aprobadas**).

## Verificación real ejecutada

- `npm test` → **28/28 aprobadas**.
- `npm run build` (`tsc --noEmit && vite build`) → **exit code 0**.
- `playwright-cli` en `5` viewports (`320`, `375`, `768`, `1024`, `1440 px`) × `14` rutas (`70` combinaciones): **`overflows: []`**, **`errors: []`**, **`external: []`**, **`hasDoubleDollar: false`**.
- Comprobaciones específicas: `luzFirst: true`, `iframeCount: 3`, `hasCodeTextarea: true`, `meNullHasBadge: 0`, `solFrameText` renderizado al hacer scroll, `clientDetailOk: true`, `c4bModalOk: true`, `proposalIframeCount: 1`, `editProjectOk: true`, `activityOk: true`, `hasTimeAndComments: true`, `loginPreviewOk: true`, `hasServicesTestimonials: true`, `accountOk: true`, `colibriAiTestOk: true`, `colibriDisconnectOk: true`, RBAC `mar` (`fin=0, colibri=0, signatures=1, users=1`) y `rio` (`signatures=1, users=0`).
- **Advertencia de despliegue:** **NO transferir** `public/sw.js` ni `public/assets/aistudio/` a `nelsonSVG/svgwebsite`.
