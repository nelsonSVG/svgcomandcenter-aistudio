<!-- Origen: AI Studio · Gemini · 2026-12-27 · funcionalidades pendientes tras auditoría de 28 rutas y 43 recursos -->
# Funcionalidades pendientes para producción (`nelsonSVG/svgwebsite`)

Este documento separa lo que ya quedó resuelto/simulado visualmente en el laboratorio de lo que **requiere backend, seguridad, integraciones externas o aprobación del propietario**.

## 1. Bloqueantes de backend y seguridad (prioridad alta)

1. **Autenticación, sesiones y RBAC real en servidor (`/admin/login`, `/admin/users`)**: el laboratorio solo muestra vista previa sintética de acceso y conmutador de perfil (`allowed()`). Producción debe validar cada ruta, acción y vista en Supabase RLS + Server Actions.
2. **Servicio real de firmas de correo C4a (`GET /api/admin/signatures`)**: `SignaturesDirectoryView.tsx` recibe props estáticas sintéticas (`@example.invalid`). El integrador debe conectarlo al endpoint autenticado, devolver `401` sin sesión, cabecera privada sin caché y las plantillas HTML oficiales.
3. **Proxy de IA `/api/*` y bóveda cifrada por usuario (`/admin/ai`, `pm_ai_keys`)**: en el laboratorio `Simular prueba de conexión` devuelve fallo simulado y no existen inputs de API keys. Producción requiere bóveda cifrada por usuario, prueba real server-side y cuotas duras (`50% / 80% / 100%`).
4. **Persistencia transaccional en PostgreSQL** de las tablas operativas y comerciales (`pm_projects`, `pm_tasks`, `pm_time_entries`, `pm_comments`, `pm_activity`, `pm_notes`, `pm_meetings`, `pm_quote_pages`, `clients`, `leads`, `quotes`, `quote_options`, `invoices`, `invoice_payments`, `invoice_sequences`, `finance_entries`, `transfer_reviews`, `services`, `testimonials`).
5. **API oficial de TRM diaria**: `trmHistory` sigue siendo tabla local editable.
6. **Códigos de acceso personales (`team_access_codes`)**: hoy solo se simulan etiquetas, rotación y revocación sin generar secretos.

## 2. Integraciones externas pendientes

- **DocuSeal (C4b)**: reutilizar `src/app/api/admin/docuseal/sign/route.ts` en `svgwebsite`; no contratar proveedor paralelo.
- **Resend / correo (C3)** y **WhatsApp API**.
- **Transcripción de voz (Groq Whisper / DeepSeek ASR)** y **parsers OCR / Excel / PDF (A2)**.
- **Telegram (`telegram_groups`, `telegram_topics`, `telegram_group_members`)**: solo estructura conceptual de solo lectura; el bot y webhook viven en servidor (`Desconectado`).
- **Feed vivo `webcal://` y OAuth Google/Apple Calendar (T5)**.
- **PDF server-side y facturación electrónica DIAN (C5)**.

## 3. Tablas reservadas / solo servidor

`agent_db_log`, `audit_log`, `instagram_config`, `pm_ai_keys` y `team_access_codes` nunca exponen credenciales ni registros crudos al navegador del laboratorio.

## 4. Hoja de ruta estratégica fuera de esta iteración

- Rediseño del front-end público de **SVG Visual** (home, portafolio, casos de éxito, blog comercial y retratos del equipo).
- **Studio Creator agéntico** y **Ecosistema Selva / LMS**.
- Analíticas reales (GA4, Meta Pixel, Search Console).

## 5. Artefactos excluidos

- **NO transferir** `public/sw.js` ni `public/assets/aistudio/` a `nelsonSVG/svgwebsite`.
