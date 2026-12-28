<!-- Origen: AI Studio · Gemini · 2026-12-27 · entrega fechada de auditoría de paridad y recorridos completos -->
# Entrega: 2026-12-27 — Auditoría de paridad y recorridos completos

## AI Studio completa antes de entregar

- **Objetivo y cambio visible:** auditar de forma honesta los 19 recorridos reales (`T1–T5`, `C1–C5`, `F1–F6`, `A1–A3`) y cerrar en el laboratorio las principales brechas de interfaz y flujo (Reuniones/Notas, filtros separados, `TaskModal` multi-responsable y subtareas, `client_id` estricto, `ShareDocModal`, firma de contrato separada de firma de correo, `Funnel` simulado, GMF 3 estados, revisión de transferencias anti-duplicado, perfiles bancarios C5, borradores por hilo en Colibrí, validación de adjuntos, `fontScale`, `Telegram` desconectado y códigos de acceso `owner`-only).
- **Base Git importada, fecha, herramienta:** **base no visible** (sin `.git` accesible en este contenedor). Fecha: **2026-12-27**. Herramienta: AI Studio (Gemini).
- **Rutas afectadas y archivos compartidos:**
  - Rutas: `#projects`, `#calendar`, `#clients`, `#quotes`, `#finance`, `#accounts`, `#team`, `#entries`, `#colibri`, `#users`, `#account`.
  - Archivos editados: `src/demo.ts`, `src/lib/workspaceLogic.ts`, `src/views/{ProjectsView,ClientsView,QuotesView,AccountView,StudioView}.tsx`, `src/{Finance,Colibri,main}.tsx`, `src/style.css`, `test/contract.mjs`.
  - Assets / exclusiones: **NO transferir** `public/sw.js` ni `public/assets/aistudio/` a `nelsonSVG/svgwebsite`. No se agregaron dependencias npm.
- **Qué debe permanecer idéntico al integrarlo:** modo claro por defecto, sidebar colapsada `68px` por defecto, paleta viva (`#1f6bff`, `#ff5c00`, `#00b894`, `#deeb00`), dock no solapante de Colibrí, botón de llave `KeyRound` en cabecera de Colibrí, sin inputs de API keys en navegador, separación `firma de correo` vs. `firma de contrato`, precios `null` distintos de `0`, opciones `C-01` excluyentes y layout móvil `375px` sin columnas apretadas.
- **Qué no funciona todavía (requiere servidor):** persistencia en Supabase, RLS real en servidor, proxy IA `/api/*`, API oficial TRM, DocuSeal real, Resend / WhatsApp API, OCR / transcripción de voz real, cron de automatizaciones, `webcal://` + OAuth Calendar, bot/webhook de Telegram y generación/rotación real de códigos de acceso. Ver `FUNCIONALIDADES-PENDIENTES.md`.

### Matriz de pruebas en navegador y capturas sintéticas

| Ruta y perfil de prueba | Estado inicial y pasos exactos | Resultado esperado y al recargar | Resultado observado y evidencia |
|---|---|---|---|
| `#projects` · Luz (`owner`) | Abrir pestañas `Reuniones` y `Notas`, verificar actas, descarga `.md` y formulario de notas con vínculo a tarea | Renderiza sin overflow; estado se reinicia al recargar (demo en memoria) | Verificado en `entregas/2026-12-27-projects-reuniones-1440.png` y `entregas/2026-12-27-projects-notas-1440.png` |
| `#quotes` · Luz (`owner`) | Abrir pestaña `Tarifario y SELVA Care`, comprobar ausencia de `$$` en totales COP | Valores `$ 3.016.000 COP`, `$ 2.656.000 COP`, sin doble `$$` | Verificado: `hasDoubleDollar: false` y `entregas/2026-12-27-quotes-tarifario-1440.png` |
| `#accounts` · Luz (`owner`) | Revisar chips GMF 3 estados, saldo confirmado, `Revisión de transferencias (COP)` y `Perfiles bancarios (C5)` en `1440` y `375 px` | Sin compresión de cabecera en móvil, `0` overflow | Corregido wrapping móvil (`flex: '1 1 260px'`); verificado en `entregas/2026-12-27-accounts-transfers-1440.png` y `entregas/2026-12-27-accounts-375.png` (`ov375Accounts: 0`) |
| `#team` · Luz (`owner`) | Revisar `Funnel de distribución (F2 · Simulación)` y filtros `Cuenta / Persona / Marca` | Base neta/bruta clara, aviso de simulación visible | Verificado en `entregas/2026-12-27-team-funnel-1440.png` |
| `#colibri` · Luz (`owner`) | Escribir `Borrador hilo general` en hilo 1, cambiar a hilo 2 y volver a hilo 1 | Hilo 2 vacío; hilo 1 conserva su borrador | Verificado en Playwright: `draftIsolationOk: true` |
| `#account` · Luz (`owner`) | Verificar selector `Tamaño de texto`, `Firma de correo` y tarjeta `Telegram` `Desconectado` | Sin toggle falso de Telegram; escala aplicada a `html[data-font-scale]` | Verificado en `entregas/2026-12-27-account-perfil-1440.png` |
| `#users` · Mar (`admin`, sin Finanzas) | Cambiar perfil a `Mar` y abrir `#users` | Sin enlaces de Finanzas/Colibrí en nav y sin sección de códigos `owner` | Verificado en Playwright: `marSeesFinance: false`, `marSeesOwnerCodes: false` |

### Componentes y acciones clave

| Componente y acción | Prop/callback, entrada y salida de ejemplo | Permiso, error y reintento | Estado y contrato faltante |
|---|---|---|---|
| `ProjectsView` · Reuniones / Notas | `onSaveMeeting(mt)`, `onChangeNotes(notes)`; export `.md` con `formatMeetingMarkdown` | Por proyecto/equipo; confirmación inline al archivar nota | Simulada (+ descarga `.md`); falta persistencia DB |
| `TaskModal` (`main.tsx`) | `save(task)` con `assignee_ids[]`, `estimate_hours`, `quote_number`, `subtasks[]` | Validación HTML `required`/`min={0}` | Simulada; falta historial y BD |
| `ClientsView` | Enlace estricto `p.client_id === cli.id`; `Pasar a cliente` | No crea factura ni ítem público | Simulada; falta CRUD transaccional |
| `QuotesView` | `+ Nueva cotización`, `ShareDocModal`, `Solicitar firma de contrato` | Precio vacío = `null`; cerrar no altera estado; bloquea tras `firmado` | Simulada; falta Resend/WhatsApp/DocuSeal |
| `Finance` (`#accounts`/`#team`) | `computeTransferDebit(100000, 400) => 100400`, `isDuplicateTransferRef`, `computeFunnelSplit` | Rechaza referencia duplicada por cuenta; Funnel solo simulación | Simulada; falta `UNIQUE` en PostgreSQL y TRM oficial |
| `Colibri` | `draftsByThread`, `validateAttachmentMeta` (`> 0 B`, `<= 3 MB`), hoja Excel simulada | Muestra alerta inline para archivo vacío o `> 3 MB` | Simulada; falta proxy `/api/*`, OCR y Whisper |

### Pruebas

- **`npm test`:** `26/26` aprobadas (`0` fallidas, `389 ms`).
- **`npm run build` (`tsc --noEmit && vite build`):** éxito (`exit code 0`), única advertencia habitual de tamaño de chunk (`recharts`) y directivas `"use client"` de Vite.
- **Playwright CLI (`5` viewports × `11` rutas = `55` combinaciones):** `320`, `375`, `768`, `1024`, `1440 px` → **`overflows: []`**, **`errors: []`**, **`external: []`**, tema oscuro (`darkAttr: "dark"`) y cambio de idioma (`langAttr: "en"`) verificados.
- **No probado en esta sesión:** instalación PWA en dispositivo móvil físico, micrófono físico real, ni recarga contra servidor persistente (inexistente en este laboratorio).

## Integrador completa en SVG, sin subir datos del panel

- SHA recibido, base oficial, rama de trabajo, cambios locales ajenos y resultado de comparación: _Pendiente de completar por integrador._
- Estado por ruta (`pendiente` / `parcial` / `verificada` / `aceptada`): _Pendiente._
- Comparación visual, pruebas con adaptadores aislados y validación del dueño en localhost: _Pendiente._
