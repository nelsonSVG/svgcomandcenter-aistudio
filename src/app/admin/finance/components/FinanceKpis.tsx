// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · adaptación de SVG OS a113690
// Origen: ZCode · cheaper-inference/muse-ember-1.1 · razonamiento: no registrado · 2026-12-23 · sesión workflow "UI de finanzas y editores" · continúa docs/finance-crm-map.md
// Evolución: AI Studio · Gemini · 2026-12-27 · tokens semánticos claro/oscuro y singular/plural correcto
'use client';

import { AlertTriangle, HandCoins, ReceiptText, Scale, Wallet } from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import type { FinanceSummary } from '@/lib/financeTypes';
import { plural } from '@/lib/workspaceLogic';
import { formatCop } from '../lib/financeUi';

interface Props {
  summary: FinanceSummary | null;
  /** Monto ya recibido en el ledger de facturas del periodo filtrado (solo lectura). */
  netReceivedLabel?: string;
}

/**
 * KPIs de finanzas: todo sale del resumen calculado, nunca de cifras escritas a mano.
 * Los ingresos de cliente no son una entrada manual: se muestran solo como referencia del ledger.
 */
export default function FinanceKpis({ summary, netReceivedLabel }: Props) {
  const { t } = useAdminI18n();

  const cards = [
    {
      icon: ReceiptText,
      label: t('Gasto operativo', 'Operating expense'),
      value: summary ? formatCop(summary.gastoCop) : '-',
      hint: summary
        ? t(
            plural(summary.count, 'movimiento activo', 'movimientos activos'),
            plural(summary.count, 'active entry', 'active entries'),
          )
        : '',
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
      hint: t('No suman como gasto operativo', 'Do not count as operating expense'),
    },
  ];

  return (
    <section aria-label={t('Indicadores de finanzas', 'Finance indicators')} className="stack-sm">
      <div className="kpi-grid-4">
        {cards.map((card) => (
          <div key={card.label} className="kpi-card">
            <div className="panel-eyebrow line" style={{ gap: 7 }}>
              <card.icon size={14} strokeWidth={2} aria-hidden="true" style={{ color: 'var(--acc)' }} />
              {card.label}
            </div>
            <p className="kpi-value tabular">{card.value}</p>
            {card.hint ? <p className="kpi-meta">{card.hint}</p> : null}
          </div>
        ))}
      </div>
      {summary && summary.sinConvertirCount > 0 ? (
        <div className="callout warn" role="note">
          <AlertTriangle size={15} strokeWidth={2} aria-hidden="true" style={{ marginTop: 2 }} />
          <span>
            {summary.sinConvertirCount === 1
              ? t(
                  '1 movimiento en otra moneda está sin convertir y no suma en los totales. Revisa su tasa (TRM) en Movimientos.',
                  '1 entry in another currency is unconverted and excluded from totals. Check its rate (TRM) in Entries.',
                )
              : t(
                  `${summary.sinConvertirCount} movimientos en otra moneda están sin convertir y no suman en los totales. Revisa la tasa (TRM) de cada uno.`,
                  `${summary.sinConvertirCount} entries in another currency are unconverted and excluded from totals. Check each rate (TRM).`,
                )}
          </span>
        </div>
      ) : null}
      {netReceivedLabel ? (
        <p className="kpi-meta">
          {t(
            'Recibido de clientes (ledger de cobros, solo lectura):',
            'Received from clients (receivables ledger, read only):',
          )}{' '}
          <strong className="tabular" style={{ color: 'var(--txt)' }}>
            {netReceivedLabel}
          </strong>
        </p>
      ) : null}
    </section>
  );
}
