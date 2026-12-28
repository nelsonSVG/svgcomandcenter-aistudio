<!-- Origen: AI Studio · Gemini · 2026-12-27 · resumen de cambios de esta iteración -->
# Cambios de esta iteración (2026-12-27)

- **Base Git importada:** **base no visible** (no existe carpeta `.git` visible en este entorno de laboratorio).
- **Alcance:** auditoría de paridad completa contra los 19 recorridos reales (`T1–T5`, `C1–C5`, `F1–F6`, `A1–A3`) y cierre visual/simulado de las brechas principales **sin reiniciar el proyecto** y preservando todo el trabajo previo (incluyendo el bloque 8).

## Cambios principales por archivo

1. **`src/demo.ts`**:
   - Enlace estricto `client_id` en `projects` (`cli-nimbo`, `cli-orilla`).
   - `GmfStatus` (`'taxed' | 'exempt' | 'unknown'`), `last4`, `confirmedBalance`, `confirmedAt`, `confirmedSource` en cuentas.
   - Exportados `PaymentProfile` / `initialPaymentProfiles`, `TransferReviewRecord` / `initialTransfers`, `AutomationRule` / `initialAutomations`, `ContractSignatureState` / `ContractSignatureRecord` / `initialContracts`, `initialTeamNotes`.
   - `emailSignature`, `fontScale` y `accessCodeLabel` en `MemberSettings`.
   - **Invariantes intactos:** `entry('3')` inicia `amount_cop: null`, `DEMO-01` `2400000/900000`, `C-01` excluyente, `C-02` `null`.
2. **`src/lib/workspaceLogic.ts`**:
   - Nuevas funciones puras: `computeTransferDebit`, `isDuplicateTransferRef`, `MAX_ATTACHMENT_BYTES`, `validateAttachmentMeta`, `computeFunnelSplit`, `computeProjectFinancialSummary`, `formatMeetingMarkdown`.
3. **`src/views/ProjectsView.tsx`**:
   - **T2:** filtros separados `Mis tareas` (`mineOnly`), `Ocultar hechas` (`hideDone`), `Prioridad` y `Marca`.
   - **T3:** pestaña `Reuniones` (crear/editar actas por proyecto o equipo, asistentes checkbox, descarga `.md`).
   - **T4:** pestaña `Notas` (publicar nota, vincular/desvincular tarea, responder en hilo, archivar con confirmación inline sin borrar la tarea).
4. **`src/views/ClientsView.tsx`**:
   - **C1:** enlace proyecto-cliente corregido a `client_id` estricto (elimina coincidencia frágil por nombre).
   - Botón `Pasar a cliente` en oportunidades y enlace `Cotizar` hacia `#quotes`.
5. **`src/views/QuotesView.tsx`**:
   - **Bug corregido:** eliminado doble `$$` en el simulador `SELVA Care` (`simMrrUsd`, `simAiBudgetUsd`, `simNetBeforeHoursUsd`). Verificado en Playwright (`hasDoubleDollar: false`).
   - **C2:** alta `+ Nueva cotización` (`manual`, `custom_code`, `assisted`; precio vacío = `null`).
   - **C3:** `ShareDocModal` con borradores WhatsApp/Correo separados (cerrar no altera estado; marcado manual).
   - **C4:** modal `Solicitar firma de contrato` (distinto de firma de correo; bloquea regeneración si `firmado`).
6. **`src/Finance.tsx`**:
   - **F1:** tabla resumen por proyecto con `+N sin TRM`.
   - **F2:** `Funnel de distribución (F2 · Simulación)` en `#team` (`baseMode`, reserva %, porcentajes editables, aviso de simulación y `Ver historial`).
   - **F3:** chips GMF 3 estados, `last4`, saldo confirmado con diferencia/fecha/fuente (`diff !== null` narrowed para TS), y `Perfiles bancarios para facturas (C5)`.
   - **F4:** `Revisión de transferencias (COP)` con débito `recibido + GMF` y detección anti-duplicado por cuenta origen.
   - **F5:** filtros `Cuenta`, `Persona`, `Marca` en `#entries`/`#team`.
   - **F6:** panel informativo `Automatizaciones y reglas previstas` en `#finance`.
   - **Fix móvil 375 px:** corregido wrapping de la cabecera `Multicuenta con control de 4×1000 (GMF)` (`flex: '1 1 260px'`, `flexWrap: 'wrap'`), re-verificado visualmente en `entregas/2026-12-27-accounts-375.png`.
7. **`src/Colibri.tsx`**:
   - **A1:** borradores aislados por hilo (`draftsByThread`) + aviso explícito `Contexto solo lectura: <contexto>`.
   - **A2:** validación `validateAttachmentMeta` (`0 B` y `> 3 MB`), selector simulado de hoja Excel (`Hoja 1` / `Hoja 2`).
8. **`src/views/AccountView.tsx`**:
   - **A3:** selector `fontScale` (`normal`, `large`, `xlarge`), textarea `emailSignature` (distinta de contrato) y tarjeta `Telegram` marcada `Desconectado`.
9. **`src/views/StudioView.tsx`**:
   - **A3:** tabla conceptual `Códigos de acceso personales` visible solo para `owner` (sin secretos reales).
10. **`src/main.tsx` y `src/style.css`**:
    - Promovidos `meetingsList` y `teamNotes` a estado y pasados a `ProjectsView` / `HomeView` / `ProjectDetailView` / exportación `.ics`.
    - Cableado `CalendarView` con `mineOnly`, `onToggleMine`, `projectFilter`, `onProjectFilter`, `onSubscribe` (**T5**).
    - **T1:** `TaskModal` ampliado con múltiples responsables (chips), `estimate_hours`, `quote_number` y subtareas (crear/marcar/quitar).
    - `data-font-scale` aplicado en `document.documentElement` con reglas CSS en `src/style.css`.
11. **`test/contract.mjs`**:
    - 5 nuevas pruebas unitarias (total **26/26 pasando**).

## Verificación real ejecutada

- `npm test` → **26/26 aprobadas**.
- `npm run build` (`tsc --noEmit && vite build`) → **exit code 0**, sin errores.
- `playwright-cli` en `5` viewports (`320`, `375`, `768`, `1024`, `1440 px`) × `11` rutas (`55` combinaciones): **`overflows: []`**, **`errors: []`**, **`external: []`**, **`hasDoubleDollar: false`**, **`draftIsolationOk: true`**, **`marSeesFinance: false`**, **`marSeesOwnerCodes: false`**, dark mode y EN confirmados.
- 7 capturas sintéticas revisadas visualmente en `INTEGRACION-SVG/entregas/`.
