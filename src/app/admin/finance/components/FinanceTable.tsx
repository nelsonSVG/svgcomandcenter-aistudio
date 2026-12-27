// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · adaptación de SVG OS a113690
// Origen: ZCode · cheaper-inference/muse-ember-1.1 · razonamiento: no registrado · 2026-12-23 · sesión workflow "UI de finanzas y editores" · continúa docs/finance-crm-map.md
// Evolución: AI Studio · Gemini · 2026-12-27 · tokens semánticos claro/oscuro y lista móvil de dos niveles
'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Inbox, Loader2 } from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import type { FinanceBrand, FinanceEntry, FinanceKind } from '@/lib/financeTypes';
import { plural } from '@/lib/workspaceLogic';
import { formatAmount, formatCop, formatDateShort } from '../lib/financeUi';

export interface ProjectLite {
  id: string;
  name: string;
  external_key: string | null;
}

interface Props {
  entries: FinanceEntry[];
  projects: ProjectLite[];
  membersById: Map<string, string>;
  accountsById: Map<string, string>;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onNew: () => void;
}

const KIND_LABEL: Record<FinanceKind, { es: string; en: string; cls: string }> = {
  gasto: { es: 'Gasto', en: 'Expense', cls: 'state-info' },
  pago_equipo: { es: 'Pago equipo', en: 'Team payment', cls: 'state-violet' },
  reembolso: { es: 'Reembolso', en: 'Reimbursement', cls: 'state-ok' },
};

const BRAND_LABEL: Record<FinanceBrand, string> = { svg: 'SVG', selva: 'Selva', lotto: 'Lotto' };

export default function FinanceTable({
  entries,
  projects,
  membersById,
  accountsById,
  loading,
  error,
  onRetry,
  onNew,
}: Props) {
  const { t } = useAdminI18n();
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const projectName = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of projects) map.set(p.id, p.name);
    return map;
  }, [projects]);

  const groups = useMemo(() => {
    const map = new Map<string, FinanceEntry[]>();
    for (const entry of entries) {
      const key = entry.project_id ?? 'sin-proyecto';
      const list = map.get(key) ?? [];
      list.push(entry);
      map.set(key, list);
    }
    return Array.from(map.entries()).map(([key, list]) => {
      const gastoCop = list
        .filter((e) => e.kind === 'gasto' && e.amount_cop !== null)
        .reduce((sum, e) => sum + Number(e.amount_cop), 0);
      const sinConvertir = list.filter((e) => e.amount_cop === null).length;
      return {
        key,
        title:
          key === 'sin-proyecto'
            ? t('Sin proyecto', 'No project')
            : projectName.get(key) ?? t('Proyecto', 'Project'),
        entries: list,
        gastoCop,
        sinConvertir,
      };
    });
  }, [entries, projectName, t]);

  const toggle = (key: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  if (loading) {
    return (
      <div className="panel line" style={{ justifyContent: 'center', padding: 48 }}>
        <Loader2 size={16} strokeWidth={2} className="animate-spin" aria-hidden="true" />
        <span>{t('Cargando movimientos…', 'Loading entries…')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="callout danger stack-sm" style={{ alignItems: 'center', padding: 32 }}>
        <strong>{t('No pudimos cargar los movimientos.', 'We could not load the entries.')}</strong>
        <small>{error}</small>
        <button type="button" onClick={onRetry} className="btn sm primary">
          {t('Reintentar', 'Retry')}
        </button>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="empty-state">
        <Inbox size={26} strokeWidth={2} aria-hidden="true" />
        <h3>{t('Sin resultados con estos filtros', 'No entries match these filters')}</h3>
        <p>
          {t(
            'Limpia los filtros para ver todos los movimientos registrados en la muestra.',
            'Clear the filters to see all sample entries.',
          )}
        </p>
        <button type="button" onClick={onNew} className="btn sm primary">
          {t('Limpiar filtros', 'Clear filters')}
        </button>
      </div>
    );
  }

  const renderDetails = (entry: FinanceEntry, groupTitle: string) => {
    const person = entry.member_id ? membersById.get(entry.member_id) : undefined;
    const account = entry.account_id ? accountsById.get(entry.account_id) : undefined;
    return (
      <details>
        <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--txt)' }}>
          {entry.concept}
        </summary>
        <div
          style={{
            marginTop: 8,
            padding: 12,
            borderRadius: 10,
            border: '1px solid var(--line)',
            background: 'var(--surface)',
            fontSize: 12.5,
            display: 'grid',
            gap: 6,
          }}
        >
          {[
            [t('Proyecto', 'Project'), groupTitle],
            [t('Pagó / adelantó', 'Paid / advanced by'), entry.paid_by && membersById.get(entry.paid_by)],
            [t('Beneficiario', 'Recipient'), person],
            [t('Cuenta de origen', 'Source account'), account],
            [
              t('Importe original', 'Original amount'),
              `${formatAmount(entry.amount, entry.currency)} ${entry.currency}`,
            ],
            [t('Método', 'Method'), entry.method],
            [t('Referencia', 'Reference'), entry.reference],
            [t('Registrado por', 'Recorded by'), entry.created_by && membersById.get(entry.created_by)],
          ].map(([label, value]) => (
            <div key={String(label)} className="line" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--mute)' }}>{label}</span>
              <span style={{ color: 'var(--txt)' }}>{value || t('Sin registrar', 'Not recorded')}</span>
            </div>
          ))}
          {entry.trm_used != null && (
            <div className="line" style={{ justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--mute)' }}>TRM</span>
              <span className="tabular">{entry.trm_used}</span>
            </div>
          )}
          {entry.notes && (
            <p style={{ marginTop: 4, color: 'var(--soft)', borderTop: '1px solid var(--line)', paddingTop: 6 }}>
              {entry.notes}
            </p>
          )}
        </div>
      </details>
    );
  };

  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      {groups.map((group) => {
        const isCollapsed = collapsed.has(group.key);
        return (
          <section key={group.key} className="fin-group">
            <button
              type="button"
              onClick={() => toggle(group.key)}
              aria-expanded={!isCollapsed}
              className="fin-group-head"
            >
              {isCollapsed ? (
                <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
              ) : (
                <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
              )}
              <span className="font-syne" style={{ fontSize: 15 }}>
                {group.title}
              </span>
              <small style={{ display: 'inline' }}>
                {t(
                  plural(group.entries.length, 'movimiento', 'movimientos'),
                  plural(group.entries.length, 'entry', 'entries'),
                )}
              </small>
              <span style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <strong className="tabular" style={{ display: 'block', fontSize: 14 }}>
                  {formatCop(group.gastoCop)} COP
                </strong>
                <small style={{ fontSize: 11.5 }}>
                  {t('Gasto en COP', 'Expense in COP')}
                  {group.sinConvertir > 0
                    ? ` · ${group.sinConvertir} ${t('sin convertir', 'unconverted')}`
                    : ''}
                </small>
              </span>
            </button>

            {!isCollapsed && (
              <>
                <div className="fin-table-desktop">
                  <table className="fin-table">
                    <thead>
                      <tr>
                        <th>{t('Fecha', 'Date')}</th>
                        <th>{t('Concepto', 'Concept')}</th>
                        <th>{t('Tipo', 'Type')}</th>
                        <th>{t('Marca', 'Brand')}</th>
                        <th>{t('Persona / cuenta', 'Person / account')}</th>
                        <th className="num">{t('Original', 'Original')}</th>
                        <th className="num">COP</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.entries.map((entry) => {
                        const kind = KIND_LABEL[entry.kind];
                        const person = entry.member_id ? membersById.get(entry.member_id) : undefined;
                        const payer = entry.paid_by ? membersById.get(entry.paid_by) : undefined;
                        const account = entry.account_id ? accountsById.get(entry.account_id) : undefined;
                        const archived = entry.archived_at !== null;
                        return (
                          <tr key={entry.id} style={archived ? { opacity: 0.55 } : undefined}>
                            <td className="tabular" style={{ whiteSpace: 'nowrap', color: 'var(--mute)' }}>
                              {formatDateShort(entry.entry_date)}
                            </td>
                            <td>
                              {renderDetails(entry, group.title)}
                              {archived && (
                                <small>{t('Archivado', 'Archived')}</small>
                              )}
                            </td>
                            <td>
                              <span className={kind.cls} style={{ fontSize: 12.5 }}>
                                {t(kind.es, kind.en)}
                              </span>
                              {entry.kind === 'gasto' && (
                                <small style={{ fontSize: 11.5 }}>
                                  {entry.reimbursed_at
                                    ? t('Reembolsado', 'Reimbursed')
                                    : entry.paid_by
                                      ? t(`Adelantó ${payer ?? 'equipo'}`, `Advanced by ${payer ?? 'team'}`)
                                      : t('Pago directo', 'Direct payment')}
                                </small>
                              )}
                            </td>
                            <td style={{ color: 'var(--mute)' }}>{BRAND_LABEL[entry.brand]}</td>
                            <td style={{ color: 'var(--soft)' }}>
                              {[person, account].filter(Boolean).join(' · ') || '—'}
                            </td>
                            <td className="num">
                              {formatAmount(Number(entry.amount), entry.currency)} {entry.currency}
                            </td>
                            <td className="num">
                              {entry.amount_cop === null ? (
                                <span className="state-warn">{t('Sin conversión', 'Unconverted')}</span>
                              ) : (
                                formatCop(Number(entry.amount_cop))
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="fin-mobile-list">
                  {group.entries.map((entry) => {
                    const kind = KIND_LABEL[entry.kind];
                    const person = entry.member_id ? membersById.get(entry.member_id) : undefined;
                    const account = entry.account_id ? accountsById.get(entry.account_id) : undefined;
                    return (
                      <article key={entry.id} className="fin-mobile-item">
                        <div className="title" style={{ alignItems: 'flex-start' }}>
                          <div className="row-main">{renderDetails(entry, group.title)}</div>
                          <div className="end tabular">
                            <strong>
                              {entry.amount_cop === null
                                ? `${formatAmount(entry.amount, entry.currency)} ${entry.currency}`
                                : `${formatCop(Number(entry.amount_cop))} COP`}
                            </strong>
                            {entry.amount_cop === null && (
                              <small className="late">{t('Sin conversión', 'Unconverted')}</small>
                            )}
                          </div>
                        </div>
                        <div className="row-meta">
                          <span className={kind.cls}>{t(kind.es, kind.en)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular">{formatDateShort(entry.entry_date)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{[person, account].filter(Boolean).join(' · ') || BRAND_LABEL[entry.brand]}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
