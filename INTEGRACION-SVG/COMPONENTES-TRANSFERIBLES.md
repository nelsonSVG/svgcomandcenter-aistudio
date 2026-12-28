<!-- Origen: AI Studio · Gemini · 2026-12-27 · inventario de componentes y módulos transferibles -->
# Componentes transferibles a `nelsonSVG/svgwebsite`

Referencia exacta de qué trasladar fielmente, qué adaptar a Next.js App Router + Supabase y qué **no** debe subirse al repositorio oficial.

## 1. Transferir fielmente (núcleo visual y lógica pura)

| Archivo en laboratorio | Tipo | Notas de transferencia |
|---|---|---|
| `src/lib/workspaceLogic.ts` | Lógica pura TS | Reutilizable tal cual (sin dependencias React/browser): `computeTransferDebit`, `isDuplicateTransferRef`, `validateAttachmentMeta`, `MAX_ATTACHMENT_BYTES`, `computeFunnelSplit`, `computeProjectFinancialSummary`, `formatMeetingMarkdown`, `resolveTrmForDate`, `convertWithTrm`, `calculateGmf`, `projectProgress`, `sortTasksByIntervention`, `buildGlobalSearchResults`, `buildNotifications`, `deriveThreadTitle`, `parseExpenseFromPrompt`, `selectOptimalModel`. |
| `src/style.css` | Tokens y estilos | Transferir variables CSS de modo claro/oscuro, paleta viva (`#1f6bff`, `#ff5c00`, `#00b894`, `#deeb00`), tipografías locales (`Syne` + `Poppins`), dock lateral no solapante, `html[data-font-scale]`, chips `.assignee-chips`, `.subtask-list`, y regla `flex: '1 1 260px'` para cabeceras responsive. |
| `public/brand/svg/*`, `public/fonts/*`, `public/colibri-192.png` | Assets locales | Verificar que no existan ya en `svgwebsite` antes de sobrescribir. |

## 2. Adaptar a Next.js + Supabase (UI y contratos de estado)

| Archivo en laboratorio | Destino sugerido en `svgwebsite` | Cambios requeridos al integrar |
|---|---|---|
| `src/views/ProjectsView.tsx` | Ruta `/admin/projects` / tablero | Reemplazar estado en memoria por hooks/Server Actions (`onSaveMeeting`, `onChangeNotes`, `onMoveStatus`, `onQuickCreateTask`, `onCreateProject`). Conservar vistas Portafolio, Tablero, Lista, Cronograma, Reuniones y Notas. |
| `src/views/ProjectDetailView.tsx` | `/admin/projects/[id]` | Conectar memoria de proyecto y relación estricta por `client_id` / `project_id`. |
| `src/views/ClientsView.tsx` | `/admin/clients` | Conectar CRUD real y conversión transaccional de oportunidad → cliente. Mantener enlace estricto por `client_id`. |
| `src/views/QuotesView.tsx` | `/admin/quotes` | Conectar `ShareDocModal` a Resend/WhatsApp API y modal de contrato a DocuSeal. Mantener `C-01` excluyente, `C-02` `null` y simulador `SELVA Care` sin `$$`. |
| `src/Finance.tsx` | `/admin/finance/*` | Separar en subrutas si Next.js lo prefiere (`finance`, `invoices`, `entries`, `accounts`, `team`). Conectar `Funnel` (F2) como simulación pura, GMF 3 estados (F3), `Revisión de transferencias` con restricción única (F4), `Perfiles bancarios` separados (C5) y `TRM` real (F5). |
| `src/Colibri.tsx` | Dock global + `/admin/colibri` | Sustituir `buildReply` local por `fetch('/api/colibri/chat')`, parsers reales de adjuntos y transcripción de voz. Conservar `draftsByThread`, icono `KeyRound` y prompt económico bloqueado por defecto. |
| `src/views/AccountView.tsx` | `/admin/account` | Persistir `displayName`, `title`, `fontScale`, `emailSignature`, `avatar` y `showOnPublicSite`. Mantener tarjeta `Telegram` honesta hasta conectar webhook real. |
| `src/views/StudioView.tsx` | `/admin/studio` / `/admin/users` | Conectar rotación real de códigos de acceso solo para `owner` en servidor. |
| `src/app/admin/board/CalendarView.tsx` | `/admin/calendar` | Conectar `mineOnly`, `projectFilter` y `onSubscribe` a endpoint real `webcal://` + OAuth. |

## 3. NO transferir a `nelsonSVG/svgwebsite`

- **`src/demo.ts`** (solo datos sintéticos y contratos de ejemplo; no mezclar con producción).
- **`src/main.tsx`** (shell Vite por hash; conservar solo como referencia de composición del dock no solapante y `TaskModal`).
- **Selector de perfil (`luz`/`sol`/`mar`/`rio`) y banner `Datos ficticios`**.
- **`public/sw.js` y `public/assets/aistudio/`** (artefactos del laboratorio local; advertencia explícita heredada de `INTEGRACION-SVG/ESTADO.md`).
- **`INTEGRACION-SVG/entregas/*.png`** (mantenerlas en documentación; no copiar a `public/`).
- **`test/contract.mjs`** (referencia útil para portar tests a Vitest/Node test en `svgwebsite`, no copiar datos ficticios a rutas runtime).
