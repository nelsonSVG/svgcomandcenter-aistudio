// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: no registrado · 2026-12-25 · sesión ses_d59fc60a8ffdYuwxDUkidBUCbs
// Evolución: AI Studio · Gemini · 2026-12-27 · barras accesibles y tokens semánticos
'use client';

import { useState } from 'react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import type { FinanceEntry } from '@/lib/financeTypes';
import { formatCop, formatDateShort } from '../lib/financeUi';

type Tags = { category?: string; vendor?: string };
type Dimension = keyof Tags | 'payer';

export default function ExpenseBreakdown({
  entries,
  members,
}: {
  entries: FinanceEntry[];
  members: Map<string, string>;
}) {
  const { t } = useAdminI18n();
  const [tags, setTags] = useState<Record<string, Tags>>({});
  const [dimension, setDimension] = useState<Dimension>('payer');
  const labels = {
    payer: t('Pagador', 'Payer'),
    category: t('Categoría', 'Category'),
    vendor: t('Proveedor', 'Vendor'),
  };
  const expenses = entries.filter((e) => e.kind === 'gasto' && !e.archived_at);
  const groups = new Map<string, { rows: FinanceEntry[]; total: number; missing: number }>();
  let totalCop = 0;

  for (const e of expenses) {
    const key = dimension === 'payer' ? e.paid_by ?? '' : tags[e.id]?.[dimension]?.trim().toLowerCase() ?? '';
    const group = groups.get(key) ?? { rows: [], total: 0, missing: 0 };
    group.rows.push(e);
    if (e.amount_cop == null) group.missing++;
    else {
      const val = Math.round(Number(e.amount_cop) * 100);
      group.total += val;
      totalCop += val;
    }
    groups.set(key, group);
  }
  if (!expenses.length) return null;

  return (
    <details className="panel" open>
      <summary style={{ cursor: 'pointer', fontFamily: 'var(--font-syne), sans-serif', fontWeight: 700, fontSize: 16 }}>
        {t('Distribución de gastos visibles', 'Visible expense breakdown')} ({expenses.length})
      </summary>
      <small style={{ marginTop: 6 }}>
        {t(
          'Solo gastos operativos, sin pagos al equipo ni reembolsos. Las etiquetas de categoría y proveedor son temporales.',
          'Operating expenses only, excluding team payments and reimbursements. Category and vendor labels are temporary.',
        )}
      </small>

      <div className="segmented" role="group" aria-label={t('Agrupar gastos por', 'Group expenses by')} style={{ margin: '14px 0' }}>
        {(Object.keys(labels) as Dimension[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={dimension === key}
            onClick={() => setDimension(key)}
          >
            {labels[key]}
          </button>
        ))}
      </div>

      <div>
        {[...groups]
          .sort((a, b) => b[1].total - a[1].total)
          .map(([key, group]) => {
            const name =
              dimension === 'payer'
                ? key
                  ? members.get(key) ?? t('Miembro no disponible', 'Member unavailable')
                  : t('Pago directo / sin pagador', 'Direct payment / no payer')
                : tags[group.rows[0].id]?.[dimension]?.trim() || t('Sin clasificar', 'Unclassified');
            const pct = totalCop > 0 ? Math.round((group.total / totalCop) * 100) : 0;
            return (
              <details key={`${dimension}:${key}`} style={{ borderTop: '1px solid var(--line)', padding: '12px 0' }}>
                <summary style={{ cursor: 'pointer', listStyle: 'none' }}>
                  <div className="title" style={{ marginBottom: 6 }}>
                    <span>
                      <strong>{name}</strong> · <small style={{ display: 'inline' }}>{group.rows.length}</small>
                    </span>
                    <span className="tabular">
                      <strong>{formatCop(group.total / 100)} COP</strong>
                      {totalCop > 0 && <small style={{ display: 'inline' }}> ({pct}%)</small>}
                      {group.missing > 0 && (
                        <small className="late" style={{ display: 'inline' }}>
                          {' '}· {group.missing} {t('sin conversión', 'unconverted')}
                        </small>
                      )}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </summary>
                <div style={{ marginTop: 8, paddingLeft: 6 }}>
                  {group.rows.map((e) => (
                    <div key={e.id} className="row" style={{ minHeight: 40, padding: '8px 0' }}>
                      <span className="row-meta">
                        {formatDateShort(e.entry_date)} · {e.concept}
                      </span>
                      <span className="tabular">
                        {e.amount_cop == null
                          ? `${e.amount} ${e.currency} (${t('sin conversión', 'unconverted')})`
                          : formatCop(Number(e.amount_cop))}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            );
          })}
      </div>

      <details style={{ borderTop: '1px solid var(--line)', paddingTop: 12, marginTop: 6 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>
          {t('Asignar etiquetas temporales (categoría / proveedor)', 'Assign temporary labels (category / vendor)')}
        </summary>
        <div className="stack-sm" style={{ marginTop: 12 }}>
          {expenses.map((e) => (
            <fieldset
              key={e.id}
              style={{
                border: '1px solid var(--line)',
                borderRadius: 10,
                padding: 12,
                display: 'grid',
                gap: 10,
              }}
            >
              <legend style={{ fontSize: 12.5, fontWeight: 600, padding: '0 6px' }}>
                {formatDateShort(e.entry_date)} · {e.concept} · {e.amount} {e.currency}
              </legend>
              <div className="dialog-grid-2">
                {(['category', 'vendor'] as const).map((key) => (
                  <label key={key}>
                    {labels[key]}
                    <input
                      maxLength={100}
                      value={tags[e.id]?.[key] ?? ''}
                      onChange={(event) => {
                        const value = event.target.value;
                        setTags((prev) => ({
                          ...prev,
                          [e.id]: { ...prev[e.id], [key]: value },
                        }));
                      }}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </details>
    </details>
  );
}
