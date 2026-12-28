<!-- Origen: AI Studio · Gemini · 2026-12-27 · contratos de datos nuevos y actualizados -->
# Contratos de datos del laboratorio

Tipos definidos en `src/demo.ts`, `src/app/admin/board/pm-types.ts`, `src/lib/financeTypes.ts` y `src/lib/workspaceLogic.ts` que `nelsonSVG/svgwebsite` debe mapear a tablas/columnas reales.

## 1. Proyectos y clientes (`C1`, `T1–T4`)

- **`PmProject` ampliado (`src/demo.ts`)**: añade `client_id?: string | null` para enlazar clientes **únicamente por identificador**, nunca por coincidencia de texto en `client_name`.
- **`PmTask` (`src/app/admin/board/pm-types.ts`)**:
  - `assignee_ids: string[]` (multi-responsable editable desde `TaskModal`).
  - `estimate_hours: number | null` (horas estimadas >= 0).
  - `quote_number: string | null` (referencia comercial, ej. `C-01`).
  - `subtasks: PmSubtask[] | null` donde `PmSubtask = { id: string; text: string; done: boolean }`.
  - `blocked_by: string | null` (obligatorio en UI cuando `status === 'bloqueado'`).
- **`PmMeeting`**: `{ id, external_key, date, title, attendees: string[], recap_md: string | null, source_url: string | null, project_id: string | null }`.
- **`PmNote` (`initialTeamNotes` en `src/demo.ts`)**: nota de equipo con vínculo opcional a tarea, respuestas en hilo y `archived_at` (archivar **no** borra la tarea).

## 2. Cotizaciones, firmas y perfiles bancarios (`C2–C5`)

- **`QuoteItem` (`src/demo.ts`)**:
  - `mode: 'manual' | 'custom_code' | 'assisted'`.
  - `status: 'borrador' | 'vista_previa' | 'compartida' | 'enviada'`.
  - `options: Array<{ option_name: string; total_price: number | null; scope?: string }>`.
  - **Regla invariante:** las alternativas son excluyentes y **nunca se suman**; `total_price: null` significa *por definir* (no `0`).
- **`ContractSignatureState` / `ContractSignatureRecord`**:
  - `state`: estado del sobre de contrato (separado de `emailSignature`). Una vez `firmado`, se bloquea la regeneración del enlace desde la interfaz.
- **`PaymentProfile` (`initialPaymentProfiles`)**:
  - Datos bancarios visibles en facturas/cuentas de cobro, **desacoplados** de las cuentas internas (`BankAccount`). Editar un perfil solo afecta documentos nuevos.

## 3. Finanzas, GMF, transferencias y Funnel (`F1–F6`)

- **`GmfStatus`**: `'taxed' | 'exempt' | 'unknown'`.
- **`BankAccount` ampliado (`src/demo.ts`)**:
  - `gmfStatus?: GmfStatus` (3 estados en UI: `4×1000`, `Exenta`, `GMF sin confirmar`).
  - `last4?: string`
  - `confirmedBalance?: number | null`, `confirmedAt?: string | null`, `confirmedSource?: string | null`.
- **`TransferReviewRecord` (`initialTransfers`)**:
  - `{ id, transferDate, originAccountId, destinationLabel, reference, receivedAmountCop, gmfCop, debitTotalCop, concepts, status }`.
  - **Regla invariante:** `debitTotalCop = receivedAmountCop + gmfCop`; `reference` única por `originAccountId` (validar en BD con `UNIQUE`).
- **`AutomationRule` (`initialAutomations`)**: contrato declarativo de reglas previstas (sin ejecución automática en el laboratorio).
- **`FinanceEntry` (`src/lib/financeTypes.ts`)**: conserva `amount_cop: number | null` (`entry('3')` inicia `null` para probar «sin conversión»). `trm_used` conserva la tasa histórica aplicada.

## 4. Colibrí y preferencias de miembro (`A1–A3`)

- **`MemberSettings` (`src/demo.ts`)**:
  - Añade `emailSignature?: string`, `fontScale?: 'normal' | 'large' | 'xlarge'`, `accessCodeLabel?: string`.
  - **Nunca** incluye campos para API keys en texto plano.
- **`ChatThread` / `ChatMessage` / `ChatAttachment`**:
  - Borradores de compositor aislados por `activeThreadId` en cliente (`draftsByThread: Record<string, string>`).
  - Límite de adjunto: `MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024` (3 MB); se rechazan archivos `0 B` y `> 3 MB`.
