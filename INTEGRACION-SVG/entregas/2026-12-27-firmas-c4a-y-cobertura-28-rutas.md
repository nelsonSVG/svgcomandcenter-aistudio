<!-- Origen: AI Studio · Gemini · 2026-12-27 · nueva entrega fechada: módulo C4a y cobertura de las 28 rutas y 43 recursos -->
# Entrega fechada · 2026-12-27 · Firmas C4a y cobertura de 28 rutas / 43 recursos

- **Base Git:** **base no visible** (sin `.git` accesible en este entorno).
- **Entrega previa preservada intacta:** `INTEGRACION-SVG/entregas/2026-12-27-auditoria-y-recorridos-completos.md`.
- **Datos:** 100% sintéticos (`Datos ficticios`, correos `@example.invalid`). Cero llamadas externas, cero claves reales en el navegador.

## 1. Qué quedó operativo en laboratorio (simulado en memoria salvo descargas y copia)

1. **Módulo completo de firmas de correo (`C4a` · `#signatures` · `src/views/SignaturesDirectoryView.tsx`):**
   - Contrato exacto `SignatureDirectory` (`me`, `signatures[]` para conectar a `GET /api/admin/signatures`).
   - Firma propia de **Luz** colocada en 2.ª posición en los datos base (`src/demo.ts`) y promovida a 1.ª posición sin distinguir mayúsculas (`LUZ.VEGA@example.invalid` ↔ `luz.vega@example.invalid`) mediante `orderSignaturesForMember` con marcador `Tu firma`.
   - Con `me: null` no se marca ni promueve ninguna firma.
   - Vista previa estrictamente aislada `<iframe sandbox="" srcDoc={sig.preview}>` (cero scripts, cero HTML libre del perfil).
   - `Copiar firma` (`ClipboardItem` `text/html` + `text/plain` con fallback honesto), `HTML` (copia código como texto) y `Ver código` (`<textarea readOnly>` seleccionable). Confirmación por ficha y acción únicamente tras éxito.
   - Guías de instalación para Gmail (*General > Firma*), Outlook (*Correo > Redactar y responder*) y Apple Mail (*Ajustes > Firmas*).
   - 6 estados simulables (`Normal`, `me: null`, `Vacío`, `Cargando`, `Sesión vencida (401)`, `Error de red`).
   - Accesible para todos los perfiles (`luz`, `sol`, `mar`, `rio`) y enlazado desde `Mi perfil` (`#account`) y `Estudio → Integraciones y firmas` (`#users`), **manteniendo separados `C4a`, `emailSignature` y `C4b` (DocuSeal)**.
2. **Brechas restantes cubiertas (28 rutas oficiales en `PARIDAD-FUNCIONAL.md`):**
   - **Clientes:** ficha dedicada (`/admin/billing/clients/[id]`) filtrando proyectos estrictamente por `client_id` y ocultando cobros si `!canViewFinance`.
   - **Cotizaciones:** pestaña `Páginas / Propuestas` (`/admin/propuestas` · `pm_quote_pages`) con vista previa `<iframe sandbox="">`, modal `Editar` cotización preservando `id` y precios `null`, y etiqueta explícita `C4b · Firma de contrato (DocuSeal · distinta de C4a)`.
   - **Finanzas:** `Perfiles bancarios C5` editables en memoria (con aviso de no alterar emitidas) y `Editar metadatos` de factura conservando `id` e histórico de pagos + consecutivo estimado (`invoice_sequences`).
   - **Proyectos y Tareas:** botón `Editar` proyecto por ID (`/admin/projects/edit/[id]`), pestaña `Actividad` (`pm_activity`), `TaskModal` con **registro de tiempo (`pm_time_entries`)** y **comentarios de tarea (`pm_comments`)**.
   - **Estudio (`/admin/users`, `/admin/login`, `/admin/services`, `/admin/testimonials`):** cambio de rol no propietario y rotación/revocación simulada con **protección explícita de `owner`**, panel `Vista previa de acceso`, CRUD en memoria de servicios del sitio (distinto de `SELVA Care`) y testimonios marcados `Ejemplo sintético`.
   - **Cuenta y Telegram:** enlace directo a `#signatures` bajo `emailSignature` y estructura conceptual de solo lectura de `telegram_groups`, `telegram_topics` y `telegram_group_members` dentro de `Desconectado`.
   - **Colibrí IA (`/admin/ai`):** botones `Simular prueba de conexión` (fallo/reintento honesto, cero red) y `Desconectar proveedor`.

## 2. Verificación ejecutada

- **`npm test`** → **28/28 aprobadas** (incluye nuevos tests `C4a` y `sumTaskMinutes`).
- **`npm run build`** (`tsc --noEmit && vite build`) → **exit code 0**.
- **`playwright-cli`** (`320, 375, 768, 1024, 1440 px` × `14` rutas = **70 combinaciones**):
  - `overflows: []`, `errors: []`, `external: []`, `hasDoubleDollar: false`.
  - `luzFirst: true`, `iframeCount: 3`, `hasCodeTextarea: true`, `meNullHasBadge: 0`, `solFrameText` renderizado al hacer scroll.
  - `clientDetailOk: true`, `c4bModalOk: true`, `proposalIframeCount: 1`, `editProjectOk: true`, `activityOk: true`, `hasTimeAndComments: true`, `loginPreviewOk: true`, `hasServicesTestimonials: true`, `accountOk: true`, `colibriAiTestOk: true`, `colibriDisconnectOk: true`.
  - RBAC: `mar` (`fin=0`, `colibri=0`, `signatures=1`, `users=1`), `rio` (`signatures=1`, `users=0`).

## 3. Capturas sintéticas adjuntas (revisadas visualmente)

- `INTEGRACION-SVG/entregas/2026-12-27-firmas-c4a-1440.png`
- `INTEGRACION-SVG/entregas/2026-12-27-firmas-c4a-375.png`
- `INTEGRACION-SVG/entregas/2026-12-27-firmas-c4a-sol-1440.png`
- `INTEGRACION-SVG/entregas/2026-12-27-clientes-ficha-1440.png`
- `INTEGRACION-SVG/entregas/2026-12-27-cotizaciones-propuestas-1440.png`
- `INTEGRACION-SVG/entregas/2026-12-27-propuesta-preview-1440.png`
- `INTEGRACION-SVG/entregas/2026-12-27-tarea-tiempos-comentarios-1440.png`
- `INTEGRACION-SVG/entregas/2026-12-27-estudio-servicios-testimonios-1440.png`
- `INTEGRACION-SVG/entregas/2026-12-27-colibri-ia-prueba-1440.png`

## 4. Advertencias obligatorias para el integrador

- **NO transferir** `public/sw.js` ni `public/assets/aistudio/` a `nelsonSVG/svgwebsite`.
- Los permisos y estados en laboratorio son simulación en cliente; la autorización, persistencia y claves deben residir en el servidor oficial.
- Columnas `Conectado en SVG` y `Aceptado por el dueño` permanecen sin marcar en `PARIDAD-FUNCIONAL.md` hasta integración real y validación del propietario.
