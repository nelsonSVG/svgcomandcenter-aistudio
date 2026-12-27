// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · adaptación de SVG OS a113690
// Origen: ZCode · cheaper-inference/muse-ember-1.1 · razonamiento: no registrado · 2026-12-23 · sesión workflow "UI de finanzas y editores" · continúa docs/finance-crm-map.md
'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Inbox, Loader2 } from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import type { FinanceBrand, FinanceEntry, FinanceKind } from '@/lib/financeTypes';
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

const KIND_LABEL: Record<FinanceKind, { es: string; en: string; chip: string }> = {
  gasto: { es: 'Gasto', en: 'Expense', chip: 'border-sky-400/40 text-sky-300 bg-sky-400/10' },
  pago_equipo: { es: 'Pago equipo', en: 'Team payment', chip: 'border-violet-400/40 text-violet-300 bg-violet-400/10' },
  reembolso: { es: 'Reembolso', en: 'Reimbursement', chip: 'border-emerald-400/40 text-emerald-300 bg-emerald-400/10' },
};

const BRAND_LABEL: Record<FinanceBrand, string> = { svg: 'SVG', selva: 'Selva', lotto: 'Lotto' };

/**
 * Tabla filtrable de movimientos. Los filtros viven en la página; aquí solo se agrupa por
 * proyecto con totales en COP. Las entradas sin convertir se reportan aparte, nunca se suman.
 */
export default function FinanceTable({ entries, projects, membersById, accountsById, loading, error, onRetry, onNew }: Props) {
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
        title: key === 'sin-proyecto' ? t('Sin proyecto', 'No project') : projectName.get(key) ?? t('Proyecto', 'Project'),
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
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0e0e10] px-4 py-16 text-sm text-zinc-400">
        <Loader2 size={16} strokeWidth={2} className="animate-spin" />
        {t('Cargando movimientos…', 'Loading entries…')}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-10 text-center">
        <p className="text-sm font-semibold text-red-200">{t('No pudimos cargar los movimientos.', 'We could not load the entries.')}</p>
        <p className="mt-1 text-xs text-red-300/80">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-full bg-[#1f6bff] px-4 py-2 font-syne text-xs font-bold text-white transition hover:bg-[#0d4fd1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f6bff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
        >
          {t('Reintentar', 'Retry')}
        </button>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-[#0e0e10] px-4 py-16 text-center">
        <Inbox size={28} strokeWidth={2} className="mx-auto text-zinc-500" />
        <p className="mt-3 font-syne font-bold text-white">{t('Todavía no hay movimientos con estos filtros.', 'No entries yet with these filters.')}</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-400">
          {t('Registra el primer gasto, pago al equipo o reembolso para empezar.', 'Record the first expense, team payment or reimbursement to get started.')}
        </p>
        <button
          type="button"
          onClick={onNew}
          className="mt-4 rounded-full bg-[#1f6bff] px-4 py-2 font-syne text-xs font-bold text-white transition hover:bg-[#0d4fd1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f6bff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
        >
          {t('Registrar movimiento', 'Record entry')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const isCollapsed = collapsed.has(group.key);
        return (
          <section key={group.key} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e10]">
            <button
              type="button"
              onClick={() => toggle(group.key)}
              aria-expanded={!isCollapsed}
              className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left transition hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1f6bff]"
            >
              {isCollapsed ? <ChevronRight size={16} strokeWidth={2} /> : <ChevronDown size={16} strokeWidth={2} />}
              <span className="font-syne text-sm font-bold text-white">{group.title}</span>
              <span className="text-xs text-zinc-500">
                {group.entries.length} {group.entries.length === 1 ? t('movimiento', 'entry') : t('movimientos', 'entries')}
              </span>
              <span className="ml-auto text-right">
                <span className="block font-mono text-sm font-bold text-white">{formatCop(group.gastoCop)}</span>
                <span className="block text-[10px] uppercase tracking-wide text-zinc-500">
                  {t('Gasto en COP', 'Expense in COP')}
                  {group.sinConvertir > 0 ? ` · ${group.sinConvertir} ${t('sin convertir', 'not converted')}` : ''}
                </span>
              </span>
            </button>
            {!isCollapsed ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-t border-white/10 text-left text-[11px] uppercase tracking-wide text-zinc-500">
                      <th className="px-4 py-2 font-semibold">{t('Fecha', 'Date')}</th>
                      <th className="px-4 py-2 font-semibold">{t('Concepto', 'Concept')}</th>
                      <th className="px-4 py-2 font-semibold">{t('Tipo', 'Type')}</th>
                      <th className="px-4 py-2 font-semibold">{t('Marca', 'Brand')}</th>
                      <th className="px-4 py-2 font-semibold">{t('Persona / cuenta', 'Person / account')}</th>
                      <th className="px-4 py-2 text-right font-semibold">{t('Monto', 'Amount')}</th>
                      <th className="px-4 py-2 text-right font-semibold">COP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.entries.map((entry) => {
                      const kind = KIND_LABEL[entry.kind];
                      const person = entry.member_id ? membersById.get(entry.member_id) : undefined;
                      const account = entry.account_id ? accountsById.get(entry.account_id) : undefined;
                      const archived = entry.archived_at !== null;
                      return (
                        <tr key={entry.id} className={`border-t border-white/5 ${archived ? 'opacity-50' : ''}`}>
                          <td className="whitespace-nowrap px-4 py-3 text-zinc-400">{formatDateShort(entry.entry_date)}</td>
                          <td className="px-4 py-3">
                            <details className="min-w-44 max-w-sm">
                              <summary className="min-h-11 cursor-pointer py-3 text-white underline underline-offset-4">{entry.concept}</summary>
                              <dl className="space-y-2 break-words rounded-xl border border-white/15 p-3 text-xs text-zinc-200">
                                {[
                                  [t('Proyecto','Project'),group.title],
                                  [t('Pagó','Paid by'),entry.paid_by && membersById.get(entry.paid_by)],
                                  [t('Beneficiario','Recipient'),person],
                                  [t('Cuenta de origen','Source account'),account],
                                  [t('Importe original','Original amount'),`${formatAmount(entry.amount,entry.currency)} ${entry.currency}`],
                                  [t('Método','Method'),entry.method],
                                  [t('Referencia','Reference'),entry.reference],
                                  [t('Registrado por','Recorded by'),entry.created_by && membersById.get(entry.created_by)],
                                ].map(([label,value])=><div key={label}>
                                  <dt className="text-zinc-400">{label}</dt>
                                  <dd className="[overflow-wrap:anywhere]">{value || t('Sin registrar','Not recorded')}</dd>
                                </div>)}
                                {entry.trm_used != null && <div><dt>TRM</dt><dd>{entry.trm_used}</dd></div>}
                                {entry.notes && <div><dt className="text-zinc-400">{t('Notas','Notes')}</dt><dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{entry.notes}</dd></div>}
                                {entry.proof_url && /^https:\/\//i.test(entry.proof_url) && <div>
                                  <dt>{t('Soporte','Receipt')}</dt>
                                  <dd><a className="inline-block py-3 underline" target="_blank" rel="noopener noreferrer" href={entry.proof_url}>{t('Abrir comprobante','Open receipt')}</a></dd>
                                </div>}
                              </dl>
                            </details>
                            {archived ? (
                              <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-wide text-zinc-500">
                                {t('Archivado', 'Archived')}
                              </span>
                            ) : null}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${kind.chip}`}>
                              {t(kind.es, kind.en)}
                            </span>
                            {entry.kind === 'gasto' ? (
                              <span className="mt-1 block text-[11px] text-zinc-500">
                                {entry.reimbursed_at
                                  ? t('Reembolsado', 'Reimbursed')
                                  : t('Sin reembolso registrado', 'No reimbursement recorded')}
                              </span>
                            ) : null}
                          </td>
                          <td className="px-4 py-3 text-zinc-400">{BRAND_LABEL[entry.brand]}</td>
                          <td className="px-4 py-3 text-zinc-400">
                            {[person, account].filter(Boolean).join(' · ') || '-'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-white">
                            {formatAmount(Number(entry.amount), entry.currency)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-zinc-400">
                            {entry.amount_cop === null ? (
                              <span className="text-amber-300">{t('Sin convertir', 'Not converted')}</span>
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
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
