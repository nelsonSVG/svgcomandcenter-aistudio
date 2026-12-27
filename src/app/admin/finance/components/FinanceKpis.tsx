// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · adaptación de SVG OS a113690
// Origen: ZCode · cheaper-inference/muse-ember-1.1 · razonamiento: no registrado · 2026-12-23 · sesión workflow "UI de finanzas y editores" · continúa docs/finance-crm-map.md
'use client';

import { AlertTriangle, HandCoins, ReceiptText, Scale, Wallet } from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import type { FinanceSummary } from '@/lib/financeTypes';
import { formatCop } from '../lib/financeUi';

interface Props {
  summary: FinanceSummary | null;
  /** Monto ya recibido en el ledger de facturas del periodo filtrado (solo lectura). */
  netReceivedLabel?: string;
}

/**
 * KPIs de finanzas: todo sale del resumen de la API, nunca de cifras escritas a mano.
 * Los ingresos de cliente no son una entrada manual: se muestran solo como referencia del ledger.
 */
export default function FinanceKpis({ summary, netReceivedLabel }: Props) {
  const { t } = useAdminI18n();

  const cards = [
    {
      icon: ReceiptText,
      label: t('Gasto operativo', 'Operating expense'),
      value: summary ? formatCop(summary.gastoCop) : '-',
      hint: summary ? t(`${summary.count} movimientos`, `${summary.count} entries`) : '',
    },
    {
      icon: HandCoins,
      label: t('Pagos al equipo', 'Team payments'),
      value: summary ? formatCop(summary.pagoEquipoCop) : '-',
      hint: t('Anticipos y pagos ya hechos', 'Advances and payments already made'),
    },
    {
      icon: Scale,
      label: t('Reembolsos por revisar', 'Reimbursements to review'),
      value: summary ? formatCop(summary.reembolsoPendienteCop) : '-',
      hint: t('Con pagador y sin reembolso registrado', 'Payer known, no reimbursement recorded'),
    },
    {
      icon: Wallet,
      label: t('Reembolsos registrados', 'Reimbursements recorded'),
      value: summary ? formatCop(summary.reembolsoCop) : '-',
      hint: t('No suman como gasto operativo', 'They do not count as operating expense'),
    },
  ];

  return (
    <section aria-label={t('Indicadores de finanzas', 'Finance indicators')} className="mb-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-white/10 bg-[#0e0e10] p-4">
            <div className="flex items-center gap-2 text-[11px] font-syne font-bold uppercase tracking-[0.14em] text-zinc-400">
              <card.icon size={14} strokeWidth={2} className="text-[#1f6bff]" />
              {card.label}
            </div>
            <p className="mt-2 font-syne text-xl font-bold text-white">{card.value}</p>
            {card.hint ? <p className="mt-1 text-xs text-zinc-500">{card.hint}</p> : null}
          </div>
        ))}
      </div>
      {summary && summary.sinConvertirCount > 0 ? (
        <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
          <AlertTriangle size={14} strokeWidth={2} className="mt-0.5 shrink-0" />
          <span>
            {t(
              `${summary.sinConvertirCount} movimientos en otra moneda están sin convertir y no suman en los totales. Revisa la tasa (TRM) de cada uno.`,
              `${summary.sinConvertirCount} entries in another currency are not converted and do not add to the totals. Check each one's rate (TRM).`,
            )}
          </span>
        </p>
      ) : null}
      {netReceivedLabel ? (
        <p className="mt-2 text-xs text-zinc-500">
          {t('Recibido de clientes (ledger de facturas, solo lectura):', 'Received from clients (invoice ledger, read only):')}{' '}
          <span className="font-semibold text-zinc-300">{netReceivedLabel}</span>
        </p>
      ) : null}
    </section>
  );
}
