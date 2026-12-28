<!-- Origen: AI Studio · Gemini · 2026-12-27 · contratos de datos alineados con CATALOGO-DATOS.csv (43 recursos) -->
# Contratos de datos (43 recursos oficiales)

Fuente oficial: `INTEGRACION-SVG/CATALOGO-DATOS.csv` (42 recursos Supabase + 1 servicio `/api/admin/signatures`). Todos los datos del laboratorio son **sintéticos**.

## 1. Servicio HTTP: C4a Directorio de firmas de correo

- **Endpoint oficial:** `GET /api/admin/signatures` (con sesión, `401` sin sesión, respuesta privada sin caché).
- **Contrato TS usado en `src/views/SignaturesDirectoryView.tsx`:**

```ts
type SignatureItem = {
  key: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  whatsappUrl: string;
  html: string;    // fragmento para pegar / Ver código
  preview: string; // documento aislado para <iframe sandbox="">
  plain: string;   // respaldo text/plain en ClipboardItem
};
type SignatureDirectory = {
  me: string | null;
  signatures: SignatureItem[];
};
```

## 2. Nuevos contratos agregados en esta iteración (`src/demo.ts`)

- **`QuotePageRecord` (`pm_quote_pages`):** `{ id, quote_id, slug, title, status: 'borrador'|'publicada'|'archivada', html, css, updated_at }`.
- **`WebServiceRecord` (`services`):** `{ id, title, category, summary, status: 'borrador'|'visible_en_sitio'|'oculto', sortOrder }`.
- **`TestimonialRecord` (`testimonials`):** `{ id, author, company, quote, status: 'borrador'|'aprobado'|'oculto', synthetic: true }`.
- **`TimeEntryRecord` (`pm_time_entries`):** `{ id, task_id, project_id, entry_date, minutes, note, source: 'manual'|'cronometro', member_id }`.
- **`TaskCommentRecord` (`pm_comments`):** `{ id, task_id, author_id, author_name, body, created_at }`.
- **`ActivityEventRecord` (`pm_activity`):** `{ id, entity, action, detail, actor_name, created_at }`.
- **`conceptualTelegramStructure` (`telegram_groups`, `telegram_topics`, `telegram_group_members`):** solo lectura conceptual en estado `Desconectado`.

## 3. Contratos previos conservados

- `clients`, `leads`, `quotes`, `quote_options`, `quote_signings` (C4b), `invoices`, `invoice_payments`, `invoice_sequences`, `finance_accounts`, `finance_account_balances`, `finance_entries` (`entry('3').amount_cop === null`), `transfer_reviews`, `pm_projects` (`client_id` estricto), `pm_tasks`, `pm_milestones`, `pm_meetings`, `pm_notes`, `pm_members`, `colibri_messages`, `colibri_proposals`, `PaymentProfile` (C5).
- **Reservados / solo servidor (sin secretos en navegador):** `agent_db_log`, `audit_log`, `instagram_config`, `pm_ai_keys`, `team_access_codes`.
