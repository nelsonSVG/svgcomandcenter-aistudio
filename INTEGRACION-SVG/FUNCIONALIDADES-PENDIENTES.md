<!-- Origen: AI Studio · Gemini · 2026-12-27 · funcionalidades pendientes tras auditoría de paridad -->
# Funcionalidades pendientes para producción (`nelsonSVG/svgwebsite`)

Este documento separa lo que ya quedó resuelto visual/funcionalmente en el laboratorio (`src/`) de lo que **requiere backend, seguridad, integraciones externas o rediseño de siguiente fase**.

## 1. Bloqueantes de backend y seguridad (prioridad alta)

1. **Autenticación, sesiones y RBAC real en servidor**: el laboratorio usa `allowed()` y selector de perfil (`luz`/`sol`/`mar`/`rio`) solo como demostración visual. Producción debe validar cada consulta/mutación en Supabase RLS + Server Actions.
2. **Persistencia real y transacciones**: tareas, subtareas, actas, notas, clientes, cotizaciones, contratos, cuentas, transferencias, movimientos, TRM por fecha, hilos y memoria de Colibrí deben persistir en PostgreSQL con restricciones de integridad (ej. `UNIQUE(origin_account_id, reference)` en transferencias).
3. **Proxy de IA `/api/*` y bóveda cifrada por usuario**: no existen inputs de API keys en el navegador. El integrador debe implementar `/api/*`, cuotas duras (`50% / 80% / 100%`) y enrutamiento por capacidad (`fast`, `reasoning`, `multimodal`, `voice`).
4. **API oficial de TRM diaria**: hoy `trmHistory` es una tabla local editable. Producción debe ingerir la TRM oficial (y fijar `trm_used` de forma inmutable al registrar cada movimiento en USD/EUR).
5. **Códigos de acceso personales (`owner`)**: `StudioView` muestra únicamente etiquetas conceptuales sin generar secretos reales. Producción requiere hash seguro (`argon2`/`scrypt`), expiración, rotación y revocación auditada.

## 2. Integraciones externas pendientes

- **DocuSeal / firma electrónica legal (C4)**: hoy el modal `Solicitar firma de contrato` simula estados en memoria. Falta emisión de sobres reales, enlaces firmados de un solo uso y webhook de confirmación.
- **Resend / correo electrónico (C3)** y **WhatsApp API**: hoy `ShareDocModal` genera borradores copiables. Falta envío real con registro de entrega, reintento y manejo de errores.
- **Transcripción de voz y OCR / parsers reales (A2)**: falta Groq Whisper / DeepSeek ASR para notas de voz y extracción estructurada real de Excel (selección de hoja real) y PDF (MarkItDown + OCR).
- **Telegram bot + webhook seguro (A3)**: en `AccountView` figura explícitamente como `Desconectado`.
- **Suscripción viva de calendario (T5)**: hoy existe exportación `.ics` estática (`svg-os-calendario.ics`). Falta feed autenticado `webcal://` con token revocable y OAuth bidireccional con Google/Apple Calendar.
- **Facturación electrónica DIAN y PDF server-side (C5)**: los perfiles `personal_bill` / empresa futura están separados de la caja interna, pero falta motor PDF y consecutivo fiscal real.

## 3. Automatizaciones y reglas de negocio (F6)

- El panel `Automatizaciones y reglas previstas` en `#finance` es únicamente informativo. Faltan workers/cron jobs reales para recordatorios de cobro, captura de TRM diaria, alertas de vencimiento y hard-cap de presupuesto IA.

## 4. Módulo estratégico fuera del alcance de esta iteración

- Rediseño vendedor del front-end público de **SVG Visual** (home, portafolio, casos de éxito, blog comercial y retratos creativos del equipo).
- **Studio Creator agéntico** para carruseles y publicaciones de redes sociales.
- **Ecosistema Selva / LMS** (SVG Visual pertenece a la marca madre Selva).
- Analíticas reales (GA4, Meta Pixel, Search Console).

*(Ver también `HANDOFF/PENDING.md`.)*
