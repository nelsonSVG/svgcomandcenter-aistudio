// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690
// Evolución: AI Studio · Gemini · 2026-12-27 · dashboard gráfico (Recharts), salud financiera, multicuenta 4×1000, redondeos, exportación Excel y creación de cuentas de cobro
import { useState, type Dispatch, type SetStateAction } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Download,
  Landmark,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAdminI18n } from './app/admin/adminI18n';
import {
  date,
  initialAutomations,
  initialPaymentProfiles,
  initialTransfers,
  members,
  payment,
  type BankAccount,
  type InvoiceRecord,
  type MovementAuditItem,
  type PaymentProfile,
  type TransferReviewRecord,
  type TrmDayRecord,
} from './demo';
import { BRANDS, type PmProject } from './app/admin/board/pm-types';
import type { FinanceEntry, FinanceKind } from './lib/financeTypes';
import { downloadExcelCsv } from './lib/exportUtils';
import { formatCop } from './app/admin/finance/lib/financeUi';
import { summarizeEntries } from './lib/financeTypes';
import {
  accountBalanceCop,
  buildHealthPulseSeries,
  buildPeriodCashSeries,
  calculateGmf,
  computeFinancialHealth,
  computeFunnelSplit,
  computeProjectFinancialSummary,
  computeTransferDebit,
  convertWithTrm,
  invoiceAgingDays,
  invoiceStatus,
  invoicesTotals,
  isDuplicateTransferRef,
  pendingReimbursementEntries,
  plural,
  resolveTrmForDate,
  unconvertedEntries,
  type FinancePeriodMode,
} from './lib/workspaceLogic';
import FinanceTable from './app/admin/finance/components/FinanceTable';
import ExpenseBreakdown from './app/admin/finance/components/ExpenseBreakdown';
import FinanceKpis from './app/admin/finance/components/FinanceKpis';

const names = new Map(members.map((m) => [m.id, m.name]));
// Paleta viva de diseño SVG Visual: azul eléctrico, naranja vivo, agua marina, lima estudio y violeta
const CHART_COLORS = ['#1f6bff', '#ff5c00', '#00b894', '#a8d900', '#6c5ce7'];

function nowStamp() {
  const d = new Date();
  return `${date()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function Finance({
  route,
  bills,
  change,
  liveEntries,
  setLiveEntries,
  accounts,
  setAccounts,
  projects,
  trmUsd = 4000,
  trmEur = 4350,
  trmHistory = {},
  onChangeTrmUsd,
  onChangeTrmEur,
  onSaveTrmDay,
  auditLog = [],
  onAddAudit,
}: {
  route: string;
  bills: InvoiceRecord[];
  change: (b: InvoiceRecord[]) => void;
  liveEntries: FinanceEntry[];
  setLiveEntries: Dispatch<SetStateAction<FinanceEntry[]>>;
  accounts: BankAccount[];
  setAccounts: Dispatch<SetStateAction<BankAccount[]>>;
  projects: PmProject[];
  trmUsd?: number;
  trmEur?: number;
  trmHistory?: Record<string, TrmDayRecord>;
  onChangeTrmUsd?: (val: number) => void;
  onChangeTrmEur?: (val: number) => void;
  onSaveTrmDay?: (dateStr: string, usd: number, eur: number, note?: string) => void;
  auditLog?: MovementAuditItem[];
  onAddAudit?: (item: Omit<MovementAuditItem, 'id' | 'recordedAt'>) => void;
}) {
  const { t, lang } = useAdminI18n();
  const today = date();
  const [message, setMessage] = useState('');
  const [draftAmounts, setDraftAmounts] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [kindFilter, setKindFilter] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState('');
  const [conversionFilter, setConversionFilter] = useState('');
  const [accountFilter, setAccountFilter] = useState('');
  const [personFilter, setPersonFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [showTrmHistory, setShowTrmHistory] = useState(false);

  // F4: Transfer review state (anti-duplicate ref)
  const [transfers, setTransfers] = useState<TransferReviewRecord[]>(initialTransfers);
  const [trOrigin, setTrOrigin] = useState(accounts[0]?.id ?? 'main');
  const [trDest, setTrDest] = useState('Cuenta Sebas (Nu)');
  const [trRef, setTrRef] = useState('');
  const [trReceived, setTrReceived] = useState('');
  const [trGmf, setTrGmf] = useState('0');
  const [trConcepts, setTrConcepts] = useState('');
  const [trNotice, setTrNotice] = useState('');

  // Editable billing payment profiles (/admin/billing/payment-details)
  const [paymentProfiles, setPaymentProfiles] = useState<PaymentProfile[]>(initialPaymentProfiles);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [ppDraft, setPpDraft] = useState<PaymentProfile | null>(null);

  // Edit existing invoice (/admin/billing/invoices/[id]/edit)
  const [editingBillId, setEditingBillId] = useState<string | null>(null);
  const [billEditDraft, setBillEditDraft] = useState<{ due: string; issuer: string } | null>(null);

  // F2: Funnel distribution simulator state (read-only simulation)
  const [funnelBaseMode, setFunnelBaseMode] = useState<'gross' | 'net'>('net');
  const [funnelReservePct, setFunnelReservePct] = useState(15);
  const [funnelLuzPct, setFunnelLuzPct] = useState(60);
  const [funnelSolPct, setFunnelSolPct] = useState(40);

  // New account form
  const [showNewAccount, setShowNewAccount] = useState(false);
  const [accName, setAccName] = useState('');
  const [accInst, setAccInst] = useState('');
  const [accCurrency, setAccCurrency] = useState<'COP' | 'USD' | 'EUR'>('COP');
  const [accKind, setAccKind] = useState<'personal' | 'company'>('company');
  const [accGmf, setAccGmf] = useState(false);

  // New entry / rounding form
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [entConcept, setEntConcept] = useState('');
  const [entAmount, setEntAmount] = useState('');
  const [entCurrency, setEntCurrency] = useState<'COP' | 'USD' | 'EUR'>('COP');
  const [entKind, setEntKind] = useState<FinanceKind>('gasto');
  const [entDate, setEntDate] = useState(today);
  const [entCustomTrm, setEntCustomTrm] = useState('');
  const [entProject, setEntProject] = useState(projects[0]?.id ?? 'atlas');
  const [entAccount, setEntAccount] = useState(accounts[0]?.id ?? 'main');
  const [entPaidBy, setEntPaidBy] = useState('');

  // New invoice / cuenta de cobro form
  const [showNewInvoice, setShowNewInvoice] = useState(false);
  const [invProject, setInvProject] = useState(projects[0]?.id ?? 'atlas');
  const [invTotal, setInvTotal] = useState('');
  const [invDue, setInvDue] = useState(date(15));
  const [invIssuerType, setInvIssuerType] = useState<'personal_bill' | 'company_invoice'>('personal_bill');
  const [invIssuerName, setInvIssuerName] = useState('Luz · Cuenta de cobro personal');

  // Manual TRM input map
  const [trmInputs, setTrmInputs] = useState<Record<string, string>>({});

  // Period / date-range filter state for #finance dashboard
  const [periodMode, setPeriodMode] = useState<FinancePeriodMode>('quarter');
  const [rangeFrom, setRangeFrom] = useState(date(-30));
  const [rangeTo, setRangeTo] = useState(date(0));

  const accountName = accounts.find((a) => a.id === 'main')?.name ?? t('Caja de prueba', 'Test account');
  const acct = accountBalanceCop(bills, liveEntries, 'main');
  const inv = invoicesTotals(bills, today);
  const summary = summarizeEntries(liveEntries);
  const missingFx = unconvertedEntries(liveEntries);
  const pendingReimb = pendingReimbursementEntries(liveEntries);
  const health = computeFinancialHealth(bills, liveEntries, today);
  const reviewCount = inv.overdueCount + missingFx.length + pendingReimb.length;
  const accountsMap = new Map(accounts.map((a) => [a.id, a.name]));

  const handleExportEntries = (rows: FinanceEntry[]) => {
    downloadExcelCsv(
      `svg-os-movimientos-${today}`,
      ['Fecha', 'Concepto', 'Tipo', 'Proyecto', 'Cuenta', 'Moneda', 'Monto', 'Monto COP', 'TRM', 'Pagado por', 'Notas'],
      rows.map((e) => [
        e.entry_date,
        e.concept,
        e.kind,
        projects.find((p) => p.id === e.project_id)?.name ?? '',
        e.account_id ? accountsMap.get(e.account_id) ?? e.account_id : 'Sin asignar',
        e.currency,
        e.amount,
        e.amount_cop ?? 'Sin TRM',
        e.trm_used ?? '',
        e.paid_by ? names.get(e.paid_by) ?? e.paid_by : '',
        e.notes ?? '',
      ]),
    );
  };

  const handleExportInvoices = () => {
    downloadExcelCsv(
      `svg-os-cobros-${today}`,
      ['Documento', 'Tipo', 'Emisor', 'Proyecto', 'Vence', 'Total COP', 'Cobrado COP', 'Pendiente COP', 'Estado'],
      bills.map((b) => [
        b.id,
        b.issuerType === 'company_invoice' ? 'Factura empresarial' : 'Cuenta de cobro personal',
        b.issuer,
        projects.find((p) => p.id === b.project)?.name ?? b.project,
        b.due,
        b.total,
        b.paid,
        b.total - b.paid,
        invoiceStatus(b, today),
      ]),
    );
  };

  if (route === 'accounts') {
    const unassignedEntries = liveEntries.filter((e) => e.archived_at === null && !e.account_id);
    const mainAccObj = accounts.find((a) => a.id === 'main');
    const gmfEstimate = mainAccObj?.hasGmf ? calculateGmf(acct.outflows, true) : 0;

    return (
      <div className="stack">
        <div className="title" style={{ flexWrap: 'wrap' }}>
          <div className="callout" style={{ flex: '1 1 260px', minWidth: 0 }}>
            <div className="row-main">
              <strong>{t('Multicuenta con control de 4×1000 (GMF)', 'Multi-account with 4×1000 tax tracking')}</strong>
              <small>
                {t(
                  'Cada cuenta define su moneda y si aplica 4×1000 (por ejemplo, Bancolombia sí; Nu exenta no). Puedes agregar cuentas empresariales futuras.',
                  'Each account defines its currency and whether 4×1000 applies. Add future company accounts anytime.',
                )}
              </small>
            </div>
          </div>
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => setShowNewAccount((v) => !v)}>
              <Plus size={15} /> {t('Nueva cuenta', 'New account')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() =>
                downloadExcelCsv(
                  `svg-os-cuentas-${today}`,
                  ['Cuenta', 'Institución', 'Tipo', 'Moneda', 'Aplica 4x1000'],
                  accounts.map((a) => [a.name, a.institution, a.kind, a.currency, a.hasGmf ? 'Sí' : 'No']),
                )
              }
            >
              <Download size={15} /> Excel
            </button>
          </div>
        </div>

        {showNewAccount && (
          <form
            className="panel stack-sm"
            onSubmit={(e) => {
              e.preventDefault();
              if (!accName.trim()) return;
              const next: BankAccount = {
                id: `acc-${Date.now()}`,
                name: accName.trim(),
                ownerId: 'luz',
                currency: accCurrency,
                kind: accKind,
                hasGmf: accCurrency === 'COP' ? accGmf : false,
                institution: accInst.trim() || t('Entidad financiera', 'Bank / Wallet'),
                openingBalance: 0,
              };
              setAccounts((prev) => [...prev, next]);
              setAccName('');
              setAccInst('');
              setShowNewAccount(false);
            }}
          >
            <h3>{t('Agregar cuenta bancaria o billetera', 'Add bank account or wallet')}</h3>
            <div className="dialog-grid-2">
              <label>
                {t('Nombre de la cuenta', 'Account name')}
                <input required placeholder="Ej. Cuenta empresa SVG" value={accName} onChange={(e) => setAccName(e.target.value)} />
              </label>
              <label>
                {t('Institución', 'Institution')}
                <input placeholder="Ej. Bancolombia / Nu / Wise" value={accInst} onChange={(e) => setAccInst(e.target.value)} />
              </label>
              <label>
                {t('Moneda', 'Currency')}
                <select value={accCurrency} onChange={(e) => setAccCurrency(e.target.value as 'COP' | 'USD' | 'EUR')}>
                  <option value="COP">COP</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </label>
              <label>
                {t('Tipo', 'Type')}
                <select value={accKind} onChange={(e) => setAccKind(e.target.value as 'personal' | 'company')}>
                  <option value="company">{t('Empresarial', 'Company')}</option>
                  <option value="personal">{t('Personal', 'Personal')}</option>
                </select>
              </label>
            </div>
            {accCurrency === 'COP' && (
              <label className="line" style={{ display: 'flex', fontWeight: 600, gap: 8 }}>
                <input type="checkbox" style={{ minHeight: 18, width: 18 }} checked={accGmf} onChange={(e) => setAccGmf(e.target.checked)} />
                {t('Aplica 4×1000 (GMF · 0,4% sobre egresos)', '4×1000 tax applies (0.4% on outflows)')}
              </label>
            )}
            <div className="actions">
              <button className="btn primary">{t('Guardar cuenta', 'Save account')}</button>
              <button type="button" className="btn ghost" onClick={() => setShowNewAccount(false)}>{t('Cancelar', 'Cancel')}</button>
            </div>
          </form>
        )}

        <section className="kpi-grid-3">
          {accounts.map((a) => {
            const isMain = a.id === 'main';
            const otherEntries = liveEntries.filter((e) => e.archived_at === null && e.account_id === a.id);
            const otherOut = otherEntries.reduce((s, e) => s + (a.currency === 'COP' ? (e.amount_cop ?? 0) : e.amount), 0);
            const bal = isMain ? acct.balance : a.openingBalance - otherOut;
            const gmfState = a.gmfStatus ?? (a.hasGmf ? 'taxed' : 'exempt');
            const gmfLabel =
              gmfState === 'taxed'
                ? '4×1000'
                : gmfState === 'unknown'
                  ? t('GMF sin confirmar', 'GMF unconfirmed')
                  : t('Exenta', 'Exempt');
            const hasConfirmed = a.confirmedBalance !== null && a.confirmedBalance !== undefined;
            const diff = hasConfirmed ? Math.round((a.confirmedBalance ?? 0) - bal) : null;
            return (
              <div key={a.id} className="kpi-card">
                <div className="title">
                  <span className="line panel-eyebrow" style={{ gap: 5 }}>
                    <Landmark size={13} /> {a.kind === 'company' ? t('Empresarial', 'Company') : t('Personal', 'Personal')}
                    {a.last4 && <span>· ••{a.last4}</span>}
                  </span>
                  <span className={`tag-chip ${gmfState === 'taxed' ? 'warn' : gmfState === 'unknown' ? 'info' : 'ok'}`}>
                    {gmfLabel}
                  </span>
                </div>
                <strong style={{ fontSize: 15 }}>{a.name}</strong>
                <p className="kpi-value tabular">
                  {a.currency === 'COP' ? `${formatCop(bal)} COP` : `${bal} ${a.currency}`}
                </p>
                <span className="kpi-meta">{a.institution}</span>
                {hasConfirmed && diff !== null && (
                  <small className="tabular" style={{ marginTop: 4, color: diff === 0 ? 'var(--ok)' : 'var(--svg-orange)' }}>
                    {t('Confirmado', 'Confirmed')}: {a.currency === 'COP' ? formatCop(a.confirmedBalance ?? 0) : a.confirmedBalance} ({a.confirmedAt}) ·{' '}
                    {diff === 0 ? t('Sin diferencia', 'No diff') : `${t('Dif.', 'Diff')}: ${diff > 0 ? '+' : ''}${formatCop(diff)}`}
                  </small>
                )}
                {a.confirmedSource && <small style={{ fontSize: 10.5 }}>{a.confirmedSource}</small>}
              </div>
            );
          })}
        </section>

        <section className="kpi-grid-3">
          <div className="kpi-card">
            <span className="panel-eyebrow">{t('Saldo actual · COP', 'Current balance · COP')}</span>
            <p className="kpi-value tabular">{formatCop(acct.balance)} COP</p>
            <span className="kpi-meta">
              {gmfEstimate > 0
                ? t(`4×1000 est. sobre egresos: ${formatCop(gmfEstimate)} COP`, `Est. 4×1000 on outflows: ${formatCop(gmfEstimate)} COP`)
                : t('Saldo inicial: $0 · Solo movimientos asignados', 'Opening balance: $0 · Assigned entries only')}
            </span>
          </div>
          <a href="#invoices" className="kpi-card">
            <span className="panel-eyebrow">{t('Cobrado (entradas)', 'Collected (inflows)')}</span>
            <p className="kpi-value tabular state-ok">+ {formatCop(acct.collected)}</p>
            <span className="kpi-meta">{t('Fuente: Cobros · Ver facturas', 'Source: Receivables · View invoices')}</span>
          </a>
          <a href="#entries" className="kpi-card">
            <span className="panel-eyebrow">{t('Egresos asignados', 'Assigned outflows')}</span>
            <p className="kpi-value tabular">- {formatCop(acct.outflows)}</p>
            <span className="kpi-meta">
              {t(
                plural(acct.assignedEntries.length, 'movimiento asignado', 'movimientos asignados'),
                plural(acct.assignedEntries.length, 'assigned entry', 'assigned entries'),
              )}
            </span>
          </a>
        </section>

        <section className="panel stack-sm">
          <div className="panel-head">
            <div>
              <h2>{accountName} · COP</h2>
              <small>{t('Conciliación de movimientos de la simulación.', 'Reconciled movements in this simulation.')}</small>
            </div>
          </div>
          <a className="row" href="#invoices">
            <div className="row-main">
              <span className="row-title">{t('Cobros de clientes', 'Client collections')}</span>
              <small>{t('Nacen únicamente en Cobros. No se duplican en Movimientos.', 'Created solely in Receivables. Never duplicated in Entries.')}</small>
            </div>
            <strong className="tabular state-ok">+ {formatCop(acct.collected)} COP</strong>
          </a>
          {acct.assignedEntries.map((e) => (
            <a key={e.id} href="#entries" className="row">
              <div className="row-main">
                <span className="row-title">{e.concept}</span>
                <small>{e.entry_date} · {e.kind}</small>
              </div>
              <span className="tabular">- {formatCop(e.amount)} COP</span>
            </a>
          ))}
          <div className="row" style={{ borderTopWidth: 2 }}>
            <strong>{t('Saldo calculado', 'Calculated balance')}</strong>
            <strong className="tabular">{formatCop(acct.balance)} COP</strong>
          </div>
        </section>

        {unassignedEntries.length > 0 && (
          <section className="panel stack-sm">
            <h3>{t('Fuera de esta cuenta (no restan del saldo)', 'Outside this account (not deducted from balance)')}</h3>
            {unassignedEntries.map((e) => (
              <div key={e.id} className="row">
                <div className="row-main">
                  <span className="row-title">{e.concept}</span>
                  <small>
                    {e.paid_by
                      ? t(`Adelantado por ${names.get(e.paid_by) ?? e.paid_by}`, `Advanced by ${names.get(e.paid_by) ?? e.paid_by}`)
                      : t('Sin conversión COP / sin cuenta asignada', 'Unconverted FX / no account assigned')}
                  </small>
                </div>
                <span className="tabular">{e.amount} {e.currency}</span>
              </div>
            ))}
          </section>
        )}

        {/* F4: Transfer review & reconciliation COP */}
        <section className="panel stack-sm" aria-label={t('Revisión de transferencias COP', 'COP transfer review')}>
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <h2>{t('Revisión de transferencias (COP)', 'Transfer review (COP)')}</h2>
              <small>
                {t(
                  'Recibido + GMF informado = Débito total. Verifica referencia única anti-duplicado. Una revisión no crea otro gasto.',
                  'Received + reported GMF = Total debit. Checks duplicate reference per account without adding a duplicate expense.',
                )}
              </small>
            </div>
          </div>
          {trNotice && <div className="callout warn" role="status"><small>{trNotice}</small></div>}
          <form
            className="stack-sm"
            onSubmit={(e) => {
              e.preventDefault();
              const rec = Number(trReceived);
              const gmf = Number(trGmf || '0');
              const res = computeTransferDebit(rec, gmf);
              if (!res.valid || !trRef.trim()) {
                setTrNotice(t('Ingresa referencia válida, recibido > 0 y GMF >= 0.', 'Enter valid reference, received > 0 and GMF >= 0.'));
                return;
              }
              if (isDuplicateTransferRef(trRef, trOrigin, transfers)) {
                setTrNotice(
                  t(
                    `La referencia "${trRef.trim()}" ya existe en esta cuenta. Revisa el historial inferior; no se duplicó.`,
                    `Reference "${trRef.trim()}" already exists on this account. Not duplicated.`,
                  ),
                );
                return;
              }
              const item: TransferReviewRecord = {
                id: `tr-${Date.now()}`,
                transferDate: today,
                originAccountId: trOrigin,
                destinationLabel: trDest.trim() || 'Destino demo',
                reference: trRef.trim(),
                receivedAmountCop: Math.round(rec),
                gmfCop: Math.round(gmf),
                debitTotalCop: res.debitTotalCop,
                conceptsCovered: trConcepts.trim() || 'Sin detalle adicional',
                status: 'simulada',
                actor: 'Luz',
              };
              setTransfers((prev) => [item, ...prev]);
              setTrRef('');
              setTrReceived('');
              setTrGmf('0');
              setTrConcepts('');
              setTrNotice(t(`Revisión guardada: débito total ${formatCop(res.debitTotalCop)} COP (sin crear gasto).`, `Review logged: total debit ${formatCop(res.debitTotalCop)} COP (no extra expense).`));
            }}
          >
            <div className="dialog-grid-2">
              <label>
                {t('Cuenta origen', 'Origin account')}
                <select value={trOrigin} onChange={(e) => setTrOrigin(e.target.value)}>
                  {accounts.filter((a) => a.currency === 'COP').map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </label>
              <label>
                {t('Destino', 'Destination')}
                <input value={trDest} onChange={(e) => setTrDest(e.target.value)} />
              </label>
              <label>
                {t('Referencia bancaria', 'Bank reference')}
                <input required placeholder="TRF-DEMO-1002" value={trRef} onChange={(e) => setTrRef(e.target.value)} />
              </label>
              <label>
                {t('Monto recibido COP', 'Received amount COP')}
                <input required type="number" min="1" step="1" placeholder="100000" value={trReceived} onChange={(e) => setTrReceived(e.target.value)} />
              </label>
              <label>
                {t('GMF informado COP', 'Reported GMF COP')}
                <input type="number" min="0" step="1" value={trGmf} onChange={(e) => setTrGmf(e.target.value)} />
              </label>
              <label>
                {t('Conceptos cubiertos', 'Covered concepts')}
                <input placeholder={t('Ej. Reposición caja chica', 'E.g. Petty cash refill')} value={trConcepts} onChange={(e) => setTrConcepts(e.target.value)} />
              </label>
            </div>
            <div className="actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <small className="tabular">
                {t('Débito calculado', 'Calculated debit')}:{' '}
                <strong>{formatCop((Number(trReceived) || 0) + (Number(trGmf) || 0))} COP</strong>
              </small>
              <button className="btn sm primary">{t('Registrar revisión (demo)', 'Log review (demo)')}</button>
            </div>
          </form>
          {transfers.map((tr) => (
            <div key={tr.id} className="row">
              <div className="row-main">
                <span className="row-title">{tr.reference} · {tr.destinationLabel}</span>
                <small className="tabular">
                  {tr.transferDate} · {tr.conceptsCovered} · {t('Recibido', 'Received')}: {formatCop(tr.receivedAmountCop)} + GMF {formatCop(tr.gmfCop)}
                </small>
              </div>
              <div className="end tabular">
                <strong>{t('Débito', 'Debit')} {formatCop(tr.debitTotalCop)} COP</strong>
                <small>{tr.status}</small>
              </div>
            </div>
          ))}
        </section>

        {/* F3: Payment profiles separate from internal cash accounts (/admin/billing/payment-details) */}
        <section className="panel stack-sm">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <h2>{t('Perfiles bancarios para facturas (C5)', 'Billing payment profiles (C5)')}</h2>
              <small>
                {t(
                  'Separados de la caja interna. Editar estos datos en demo nunca modifica facturas ya emitidas ni persiste en servidor.',
                  'Separate from internal cash. Editing these in demo never alters issued invoices or persists to server.',
                )}
              </small>
            </div>
          </div>
          {paymentProfiles.map((pp) =>
            editingProfileId === pp.id && ppDraft ? (
              <form
                key={pp.id}
                className="callout stack-sm"
                onSubmit={(e) => {
                  e.preventDefault();
                  setPaymentProfiles((prev) => prev.map((x) => (x.id === pp.id ? ppDraft : x)));
                  setEditingProfileId(null);
                  setPpDraft(null);
                }}
              >
                <div className="dialog-grid-2" style={{ width: '100%' }}>
                  <label>
                    {t('Etiqueta', 'Label')}
                    <input value={ppDraft.label} onChange={(e) => setPpDraft({ ...ppDraft, label: e.target.value })} />
                  </label>
                  <label>
                    {t('Banco', 'Bank')}
                    <input value={ppDraft.bank} onChange={(e) => setPpDraft({ ...ppDraft, bank: e.target.value })} />
                  </label>
                  <label>
                    {t('Últimos 4 dígitos', 'Last 4 digits')}
                    <input maxLength={4} value={ppDraft.last4} onChange={(e) => setPpDraft({ ...ppDraft, last4: e.target.value })} />
                  </label>
                  <label>
                    {t('Nota', 'Note')}
                    <input value={ppDraft.note} onChange={(e) => setPpDraft({ ...ppDraft, note: e.target.value })} />
                  </label>
                </div>
                <div className="actions">
                  <button className="btn sm primary">{t('Guardar en demo', 'Save in demo')}</button>
                  <button type="button" className="btn sm ghost" onClick={() => { setEditingProfileId(null); setPpDraft(null); }}>{t('Cancelar', 'Cancel')}</button>
                </div>
              </form>
            ) : (
              <div key={pp.id} className="row">
                <div className="row-main">
                  <span className="row-title">{pp.label}</span>
                  <small>{pp.issuer} · {pp.bank} · {pp.accountType} · ••{pp.last4}</small>
                  <small>{pp.note}</small>
                </div>
                <button
                  type="button"
                  className="btn sm ghost"
                  onClick={() => { setEditingProfileId(pp.id); setPpDraft({ ...pp }); }}
                >
                  <Pencil size={13} aria-hidden="true" /> {t('Editar', 'Edit')}
                </button>
              </div>
            ),
          )}
        </section>
      </div>
    );
  }

  if (route === 'invoices') {
    return (
      <div className="stack">
        <div className="title">
          <small>
            {t(
              'Estandarización: cuentas de cobro personales hoy, listas para migrar a factura empresarial.',
              'Standardized personal billing notes today, ready for company invoicing later.',
            )}
          </small>
          <div className="actions">
            <button type="button" className="btn primary sm" onClick={() => setShowNewInvoice((v) => !v)}>
              <Plus size={14} /> {t('Nueva cuenta de cobro', 'New billing note')}
            </button>
            <button type="button" className="btn sm" onClick={handleExportInvoices}>
              <Download size={14} /> Excel
            </button>
          </div>
        </div>

        {showNewInvoice && (
          <form
            className="panel stack-sm"
            onSubmit={(e) => {
              e.preventDefault();
              const num = Math.round(Number(invTotal));
              if (!Number.isSafeInteger(num) || num <= 0) return;
              const nextId = `DEMO-0${bills.length + 1}`;
              change([
                ...bills,
                {
                  id: nextId,
                  project: invProject,
                  total: num,
                  paid: 0,
                  due: invDue,
                  issuer: invIssuerName.trim() || 'SVG Visual',
                  issuerType: invIssuerType,
                  currency: 'COP',
                },
              ]);
              setInvTotal('');
              setShowNewInvoice(false);
              onAddAudit?.({
                movementDate: today,
                action: 'factura',
                title: `Emisión ${nextId} (${invIssuerName.trim() || 'SVG Visual'})`,
                projectId: invProject,
                actor: 'Luz',
                amount: num,
                currency: 'COP',
                amountCop: num,
                note: `Vencimiento: ${invDue}`,
              });
              setMessage(`${nextId} · ${t('Cuenta de cobro creada en la simulación.', 'Billing note created in demo.')}`);
            }}
          >
            <h3>{t('Emitir cuenta de cobro / factura (demo)', 'Create billing note / invoice (demo)')}</h3>
            <div className="dialog-grid-2">
              <label>
                {t('Proyecto', 'Project')}
                <select value={invProject} onChange={(e) => setInvProject(e.target.value)}>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>
              <label>
                {t('Modalidad de emisor', 'Issuer mode')}
                <select
                  value={invIssuerType}
                  onChange={(e) => {
                    const val = e.target.value as 'personal_bill' | 'company_invoice';
                    setInvIssuerType(val);
                    setInvIssuerName(val === 'personal_bill' ? 'Luz · Cuenta de cobro personal' : 'SVG Visual S.A.S. (futura)');
                  }}
                >
                  <option value="personal_bill">{t('Cuenta de cobro personal', 'Personal billing note')}</option>
                  <option value="company_invoice">{t('Factura empresarial (futura)', 'Company invoice (future)')}</option>
                </select>
              </label>
              <label>
                {t('Valor total COP', 'Total amount COP')}
                <input type="number" min="1" step="1" required value={invTotal} onChange={(e) => setInvTotal(e.target.value)} placeholder="1200000" />
              </label>
              <label>
                {t('Fecha de vencimiento', 'Due date')}
                <input type="date" required value={invDue} onChange={(e) => setInvDue(e.target.value)} />
              </label>
            </div>
            <label>
              {t('Nombre del emisor', 'Issuer name')}
              <input value={invIssuerName} onChange={(e) => setInvIssuerName(e.target.value)} />
            </label>
            <div className="actions">
              <button className="btn primary">{t('Guardar documento', 'Save document')}</button>
              <button type="button" className="btn ghost" onClick={() => setShowNewInvoice(false)}>{t('Cancelar', 'Cancel')}</button>
            </div>
          </form>
        )}

        <div className="kpi-grid-3">
          <div className="kpi-card">
            <span className="panel-eyebrow">{t('Pendiente de cobro · COP', 'Outstanding · COP')}</span>
            <p className="kpi-value tabular">{formatCop(inv.outstanding)}</p>
            <span className="kpi-meta">{t('Facturado menos abonos confirmados', 'Invoiced minus confirmed payments')}</span>
          </div>
          <div className="kpi-card">
            <span className="panel-eyebrow">{t('Cobrado · COP', 'Collected · COP')}</span>
            <p className="kpi-value tabular state-ok">{formatCop(inv.collected)}</p>
            <span className="kpi-meta">{t(`De ${formatCop(inv.invoiced)} facturados`, `Out of ${formatCop(inv.invoiced)} invoiced`)}</span>
          </div>
          <div className="kpi-card">
            <span className="panel-eyebrow">{t('Cartera vencida', 'Overdue receivables')}</span>
            <p className={`kpi-value tabular ${inv.overdueCount > 0 ? 'state-danger' : ''}`}>
              {formatCop(inv.overdueAmount)}
            </p>
            <span className="kpi-meta">
              {t(plural(inv.overdueCount, 'documento vencido', 'documentos vencidos'), plural(inv.overdueCount, 'overdue invoice', 'overdue invoices'))}
            </span>
          </div>
        </div>

        <section className="panel stack-sm">
          <p role="status" className="callout ok" style={{ fontWeight: 500 }}>
            {message ||
              t(
                'Los abonos de prueba entran en Caja de prueba (COP). Se actualizan al instante en Inicio, Cuentas y Colibrí.',
                'Test payments enter Test account (COP) and immediately update Home, Accounts, and Colibrí.',
              )}
          </p>

          {bills.map((b) => {
            const st = invoiceStatus(b, today);
            const remaining = b.total - b.paid;
            const pct = b.total > 0 ? Math.round((b.paid / b.total) * 100) : 0;
            const age = st === 'overdue' ? invoiceAgingDays(b.due, today) : 0;
            const rawDraft = draftAmounts[b.id] ?? '';
            const numDraft = Number(rawDraft);
            const previewValid =
              rawDraft !== '' && Number.isSafeInteger(numDraft) && numDraft > 0 && numDraft <= remaining;
            const project = projects.find((p) => p.id === b.project);

            return (
              <div key={b.id} className="stack-sm" style={{ borderTop: '1px solid var(--line)', padding: '16px 0' }}>
                <div className="title" style={{ alignItems: 'flex-start' }}>
                  <div className="row-main">
                    <a href={`#projects/${b.project}/finance`} className="row-title textlink">
                      {project?.name} · {b.id}
                    </a>
                    <span className="row-meta">
                      <span>{b.issuerType === 'company_invoice' ? t('Factura empresarial', 'Company invoice') : t('Cuenta de cobro personal', 'Personal billing note')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{b.issuer}</span>
                      <span aria-hidden="true">·</span>
                      <span className={st === 'paid' ? 'state-ok' : st === 'overdue' ? 'state-danger' : 'state-info'}>
                        {st === 'paid'
                          ? t('Pagada', 'Paid')
                          : st === 'overdue'
                            ? t(`Vencida (${plural(age, 'día', 'días')})`, `Overdue (${plural(age, 'day', 'days')})`)
                            : t('Pendiente', 'Pending')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular">{t('Vence', 'Due')} {b.due}</span>
                    </span>
                  </div>
                  <div className="end tabular">
                    <strong style={{ fontSize: 16 }}>
                      {remaining === 0 ? t('Saldo $0', 'Balance $0') : `${t('Saldo', 'Balance')} ${formatCop(remaining)} COP`}
                    </strong>
                    <small>{formatCop(b.paid)} / {formatCop(b.total)} ({pct}%)</small>
                    <button
                      type="button"
                      className="btn sm ghost"
                      style={{ marginTop: 4 }}
                      onClick={() => { setEditingBillId(b.id); setBillEditDraft({ due: b.due, issuer: b.issuer }); }}
                    >
                      <Pencil size={12} aria-hidden="true" /> {t('Editar metadatos', 'Edit details')}
                    </button>
                  </div>
                </div>

                {editingBillId === b.id && billEditDraft && (
                  <form
                    className="callout stack-sm"
                    onSubmit={(e) => {
                      e.preventDefault();
                      change(bills.map((old) => (old.id === b.id ? { ...old, due: billEditDraft.due, issuer: billEditDraft.issuer.trim() || old.issuer } : old)));
                      setEditingBillId(null);
                      setBillEditDraft(null);
                      setMessage(t(`Documento ${b.id} actualizado conservando su ID e historial de pagos.`, `Document ${b.id} updated preserving ID and payment history.`));
                    }}
                  >
                    <div className="dialog-grid-2" style={{ width: '100%' }}>
                      <label>
                        {t('Vencimiento', 'Due date')}
                        <input type="date" value={billEditDraft.due} onChange={(e) => setBillEditDraft({ ...billEditDraft, due: e.target.value })} />
                      </label>
                      <label>
                        {t('Emisor', 'Issuer')}
                        <input value={billEditDraft.issuer} onChange={(e) => setBillEditDraft({ ...billEditDraft, issuer: e.target.value })} />
                      </label>
                    </div>
                    <small>{t('Siguiente secuencia estimada del servidor (invoice_sequences): DEMO-0', 'Next estimated server sequence (invoice_sequences): DEMO-0')}{bills.length + 1}</small>
                    <div className="actions">
                      <button className="btn sm primary">{t('Guardar', 'Save')}</button>
                      <button type="button" className="btn sm ghost" onClick={() => { setEditingBillId(null); setBillEditDraft(null); }}>{t('Cancelar', 'Cancel')}</button>
                    </div>
                  </form>
                )}

                <div className="progress-track" aria-hidden="true">
                  <div className={`progress-fill ${st === 'paid' ? 'ok' : st === 'overdue' ? 'danger' : ''}`} style={{ width: `${pct}%` }} />
                </div>

                {remaining > 0 && (
                  <form
                    className="stack-sm"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const value = Number(new FormData(e.currentTarget).get('amount'));
                      const next = payment(b, value);
                      if (!next) {
                        setMessage(t('Verifica el importe: entero positivo COP sin superar saldo.', 'Verify amount: positive COP integer within balance.'));
                        return;
                      }
                      change(bills.map((old) => (old.id === b.id ? next : old)));
                      onAddAudit?.({
                        movementDate: today,
                        action: 'abono',
                        title: `Abono a ${b.id}`,
                        projectId: b.project,
                        actor: 'Luz',
                        amount: value,
                        currency: 'COP',
                        amountCop: value,
                        accountLabel: accountName,
                        note: `Saldo restante: ${formatCop(next.total - next.paid)} COP`,
                      });
                      setDraftAmounts((prev) => ({ ...prev, [b.id]: '' }));
                      e.currentTarget.reset();
                      setMessage(`${b.id} · ${t('Abono simulado. Saldo:', 'Simulated payment. Balance:')} ${formatCop(next.total - next.paid)} COP`);
                    }}
                  >
                    <div className="actions" style={{ alignItems: 'flex-end' }}>
                      <label>
                        {t('Abono COP', 'Payment COP')}
                        <input
                          aria-label={`COP ${b.id}`}
                          name="amount"
                          type="number"
                          min="1"
                          max={remaining}
                          step="1"
                          required
                          placeholder={String(remaining)}
                          value={rawDraft}
                          onChange={(e) => setDraftAmounts((prev) => ({ ...prev, [b.id]: e.target.value }))}
                        />
                      </label>
                      <button type="button" className="btn sm" onClick={() => setDraftAmounts((prev) => ({ ...prev, [b.id]: String(Math.round(remaining / 2)) }))}>50%</button>
                      <button type="button" className="btn sm" onClick={() => setDraftAmounts((prev) => ({ ...prev, [b.id]: String(remaining) }))}>{t('Saldo total', 'Full balance')}</button>
                      <button className="btn primary">{t('Simular abono', 'Simulate payment')}</button>
                    </div>
                    {previewValid && (
                      <small className="tabular">
                        {t('Efecto antes de confirmar:', 'Effect before confirming:')} <strong>+{formatCop(numDraft)} COP</strong> → {accountName}. {t('Nuevo saldo:', 'New balance:')} <strong>{formatCop(remaining - numDraft)} COP</strong>.
                      </small>
                    )}
                  </form>
                )}
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  if (route === 'finance') {
    const projectExpenses = Object.entries(summary.gastoPorProyectoCop).sort((a, b) => b[1] - a[1]);
    const pieData = projectExpenses.map(([projId, value]) => ({
      name: projects.find((p) => p.id === projId)?.name ?? projId,
      value,
    }));

    const periodData = buildPeriodCashSeries(bills, liveEntries, periodMode, rangeFrom, rangeTo, today);
    const pulseData = buildHealthPulseSeries(health.score);
    const pulseColor = health.tone === 'ok' ? '#1f6bff' : '#ff5c00';
    const handleExportPeriod = () => {
      downloadExcelCsv(
        `svg-os-informe-${periodMode}-${today}`,
        ['Etiqueta', 'Cobros COP', 'Egresos COP', 'Neto COP'],
        periodData.points.map((pt) => [pt.label, pt.cobros, pt.egresos, pt.cobros - pt.egresos]),
      );
    };

    return (
      <div className="stack">
        <section className="period-bar" aria-label={t('Filtrar informe por periodo', 'Filter report by period')}>
          <div className="segmented" role="group" aria-label={t('Periodo de análisis', 'Analysis period')}>
            {(
              [
                ['month', t('Mes', 'Month')],
                ['quarter', t('Cuatrimestre (4M)', '4M')],
                ['semester', t('Semestre (6M)', '6M')],
                ['year', t('Año', 'Year')],
                ['custom', t('Rango', 'Range')],
              ] as const
            ).map(([key, lbl]) => (
              <button
                key={key}
                type="button"
                aria-pressed={periodMode === key}
                onClick={() => setPeriodMode(key)}
              >
                {lbl}
              </button>
            ))}
          </div>
          {periodMode === 'custom' && (
            <div className="line" style={{ flexWrap: 'wrap', gap: 8 }}>
              <label className="trm-field">
                {t('Desde', 'From')}
                <input
                  type="date"
                  style={{ width: 138 }}
                  value={rangeFrom}
                  onChange={(e) => setRangeFrom(e.target.value)}
                />
              </label>
              <label className="trm-field">
                {t('Hasta', 'To')}
                <input
                  type="date"
                  style={{ width: 138 }}
                  value={rangeTo}
                  onChange={(e) => setRangeTo(e.target.value)}
                />
              </label>
            </div>
          )}
          <button type="button" className="btn sm" onClick={handleExportPeriod}>
            <Download size={14} /> {t('Exportar informe', 'Export report')}
          </button>
        </section>

        <section className="trm-bar" aria-label={t('TRM del día e historial', 'Daily FX rate & history')}>
          <div className="line" style={{ flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <strong style={{ fontSize: 12.5 }}>{t('TRM del día (COP)', 'Daily FX (COP)')}:</strong>
            <label className="trm-field">
              USD
              <input
                type="number"
                min="1"
                step="1"
                value={trmUsd}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v > 0) {
                    const rounded = Math.round(v);
                    onChangeTrmUsd?.(rounded);
                    onSaveTrmDay?.(today, rounded, trmEur, 'TRM manual del día');
                  }
                }}
              />
            </label>
            <label className="trm-field">
              EUR
              <input
                type="number"
                min="1"
                step="1"
                value={trmEur}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v > 0) {
                    const rounded = Math.round(v);
                    onChangeTrmEur?.(rounded);
                    onSaveTrmDay?.(today, trmUsd, rounded, 'TRM manual del día');
                  }
                }}
              />
            </label>
            <small style={{ flex: '1 1 200px' }}>
              {t(
                'Cada gasto/pago usa la TRM de su fecha exacta. Referencia manual/local hasta conectar API oficial en servidor.',
                'Each entry/payment uses the FX rate from its exact date. Local reference until official server API.',
              )}
            </small>
            <button type="button" className="btn sm" onClick={() => setShowTrmHistory((v) => !v)}>
              {showTrmHistory
                ? t('Ocultar historial TRM', 'Hide FX history')
                : t(`Historial TRM (${Object.keys(trmHistory).length} días)`, `FX history (${Object.keys(trmHistory).length}d)`)}
            </button>
          </div>
          {showTrmHistory && (
            <div className="trm-history-grid">
              {Object.entries(trmHistory)
                .sort((a, b) => b[0].localeCompare(a[0]))
                .map(([dKey, rec]) => (
                  <div key={dKey} className={`trm-day-chip${dKey === today ? ' is-today' : ''}`}>
                    <strong className="tabular">{dKey === today ? `${dKey} · Hoy` : dKey}</strong>
                    <span className="tabular">USD: {formatCop(rec.usd)}</span>
                    <span className="tabular">EUR: {formatCop(rec.eur)}</span>
                    <small style={{ fontSize: 9.5, color: 'var(--mute)' }}>
                      {rec.source === 'manual' ? t('Manual', 'Manual') : t('Ref. local', 'Local ref.')}
                    </small>
                  </div>
                ))}
            </div>
          )}
        </section>

        <div className="health-bar">
          <div className={`health-score ${health.tone === 'ok' ? 'state-ok' : health.tone === 'warn' ? 'state-warn' : 'state-danger'}`}>
            {health.score}/100
          </div>
          <div style={{ width: 140, height: 52, flexShrink: 0 }} aria-hidden="true">
            <ResponsiveContainer>
              <AreaChart data={pulseData} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                <defs>
                  <linearGradient id="finPulseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={pulseColor} stopOpacity={0.32} />
                    <stop offset="95%" stopColor={pulseColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="value"
                  stroke={pulseColor}
                  strokeWidth={2.5}
                  fill="url(#finPulseGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="row-main" style={{ gap: 6 }}>
            <div className="title">
              <strong>
                {t('Salud económica del estudio', 'Studio financial health')} ·{' '}
                <span className={health.tone === 'ok' ? 'state-ok' : health.tone === 'warn' ? 'state-warn' : 'state-danger'}>
                  {t(health.labelEs, health.labelEn)}
                </span>
              </strong>
              <button type="button" className="btn sm" onClick={handleExportInvoices}>
                <Download size={14} /> {t('Exportar cartera', 'Export Excel')}
              </button>
            </div>
            <div className="progress-track">
              <div className={`progress-fill ${health.tone}`} style={{ width: `${health.score}%` }} />
            </div>
            <small className="tabular">
              {t(
                `Recaudo: ${Math.round(health.collectionRate * 100)}% · Cartera vencida: ${Math.round(health.overdueShare * 100)}% · Sin TRM: ${health.unconvertedCount}`,
                `Collection: ${Math.round(health.collectionRate * 100)}% · Overdue: ${Math.round(health.overdueShare * 100)}% · Missing FX: ${health.unconvertedCount}`,
              )}
            </small>
          </div>
        </div>

        <section className="kpi-grid-3" aria-label={t('Resumen en diez segundos', 'Ten-second overview')}>
          <a className="kpi-card" href="#accounts">
            <span className="panel-eyebrow">{t('Disponible en caja · COP', 'Available cash · COP')}</span>
            <p className="kpi-value tabular">{formatCop(acct.balance)} COP</p>
            <span className="kpi-meta">{t('Caja de prueba · Cobrado menos egresos asignados', 'Test account · Collected minus assigned outflows')}</span>
          </a>
          <a className="kpi-card" href="#invoices">
            <span className="panel-eyebrow">{t('Pendiente de cobro · COP', 'Outstanding · COP')}</span>
            <p className="kpi-value tabular">{formatCop(inv.outstanding)} COP</p>
            <span className="kpi-meta">
              {inv.overdueCount > 0
                ? t(`${plural(inv.overdueCount, 'factura vencida', 'facturas vencidas')} (${formatCop(inv.overdueAmount)})`, `${plural(inv.overdueCount, 'overdue invoice', 'overdue invoices')} (${formatCop(inv.overdueAmount)})`)
                : t('Sin facturas vencidas', 'No overdue invoices')}
            </span>
          </a>
          <div className="kpi-card">
            <span className="panel-eyebrow">{t('Resultado neto del periodo', 'Period net result')}</span>
            <p className={`kpi-value tabular ${periodData.netPeriod >= 0 ? 'state-ok' : 'state-warn'}`}>
              {formatCop(periodData.netPeriod)} COP
            </p>
            <span className="kpi-meta">
              {lang === 'es' ? periodData.rangeLabelEs : periodData.rangeLabelEn} · {reviewCount} {t('por revisar', 'to review')}
            </span>
          </div>
        </section>

        <div className="split">
          <section className="panel stack-sm">
            <div className="panel-head">
              <div>
                <h2>{t('Flujo de caja · Cobros vs. Egresos (COP)', 'Cash flow · Collections vs. Outflows (COP)')}</h2>
                <small>
                  {lang === 'es' ? periodData.rangeLabelEs : periodData.rangeLabelEn} ·{' '}
                  {t('Meses anteriores son referencia ficticia; Actual refleja tus datos en vivo.', 'Prior months are sample history; Current reflects live data.')}
                </small>
              </div>
              <div className="line" style={{ gap: 12, fontSize: 12 }}>
                <span className="line" style={{ gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 99, background: '#1f6bff', display: 'inline-block' }} />
                  {t('Cobros', 'Collections')}
                </span>
                <span className="line" style={{ gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 99, background: '#ff5c00', display: 'inline-block' }} />
                  {t('Egresos', 'Outflows')}
                </span>
              </div>
            </div>
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <AreaChart data={periodData.points} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cobrosGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1f6bff" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#1f6bff" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="egresosGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff5c00" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#ff5c00" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--mute)" fontSize={12} axisLine={false} tickLine={false} />
                  <YAxis stroke="var(--mute)" fontSize={11} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <Tooltip
                    formatter={(value: unknown) => `${formatCop(Number(value ?? 0))} COP`}
                    contentStyle={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, color: 'var(--txt)' }}
                  />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    dataKey="cobros"
                    name={t('Cobros', 'Collections')}
                    stroke="#1f6bff"
                    strokeWidth={3}
                    fill="url(#cobrosGrad)"
                    activeDot={{ r: 5 }}
                  />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    dataKey="egresos"
                    name={t('Egresos', 'Outflows')}
                    stroke="#ff5c00"
                    strokeWidth={3}
                    fill="url(#egresosGrad)"
                    activeDot={{ r: 5, fill: '#ff5c00' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="panel stack-sm">
            <div className="panel-head">
              <div>
                <h2>{t('Gasto operativo por proyecto', 'Operating expense by project')}</h2>
                <small>{t('En COP. Excluye divisas sin TRM.', 'In COP. Excludes unconverted FX.')}</small>
              </div>
            </div>
            <div style={{ width: '100%', height: 195 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie isAnimationActive={false} data={pieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: unknown) => `${formatCop(Number(value ?? 0))} COP`}
                    contentStyle={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, color: 'var(--txt)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="stack-sm" style={{ gap: 4 }}>
              {pieData.map((d, i) => (
                <div key={d.name} className="line" style={{ justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span className="line" style={{ gap: 7 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 99, background: CHART_COLORS[i % CHART_COLORS.length], display: 'inline-block' }} />
                    {d.name}
                  </span>
                  <strong className="tabular">{formatCop(d.value)} COP</strong>
                </div>
              ))}
            </div>
            {missingFx.length > 0 && (
              <small className="late">
                <AlertTriangle size={13} style={{ display: 'inline', marginRight: 4 }} />
                {t(`Excluido: ${plural(missingFx.length, 'gasto en otra moneda sin tasa', 'gastos sin tasa')}.`, `Excluded: ${plural(missingFx.length, 'foreign expense without FX', 'foreign expenses without FX')}.`)}
              </small>
            )}
          </section>
        </div>

        <FinanceKpis summary={summary} netReceivedLabel={`${formatCop(acct.collected)} COP`} />

        {/* F1: Per-project profitability & summary */}
        <section className="panel stack-sm table-wrap" aria-label={t('Resumen financiero por proyecto', 'Project financial summary')}>
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <h2>{t('Resumen por proyecto (Facturado · Cobrado · Gasto)', 'Project summary (Invoiced · Collected · Expense)')}</h2>
              <small>{t('Los proyectos con divisas sin TRM muestran la limitación, nunca un cero.', 'Projects with unconverted FX flag the limitation instead of showing zero.')}</small>
            </div>
          </div>
          <table className="fin-table">
            <thead>
              <tr>
                <th>{t('Proyecto', 'Project')}</th>
                <th>{t('Facturado', 'Invoiced')}</th>
                <th>{t('Cobrado', 'Collected')}</th>
                <th>{t('Pendiente', 'Pending')}</th>
                <th>{t('Gasto COP', 'Expense COP')}</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => {
                const pf = computeProjectFinancialSummary(p.id, bills, liveEntries);
                return (
                  <tr key={p.id}>
                    <td><a href={`#projects/${p.id}/finance`} className="textlink"><strong>{p.name}</strong></a></td>
                    <td className="tabular">{formatCop(pf.invoicedCop)}</td>
                    <td className="tabular state-ok">{formatCop(pf.collectedCop)}</td>
                    <td className={`tabular ${pf.pendingCop > 0 ? 'state-warn' : ''}`}>{formatCop(pf.pendingCop)}</td>
                    <td className="tabular">
                      {formatCop(pf.expenseCop)}
                      {pf.unconvertedCount > 0 && (
                        <small className="late" style={{ display: 'block' }}>
                          {t(`+${pf.unconvertedCount} sin TRM`, `+${pf.unconvertedCount} no FX`)}
                        </small>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* F6: Automations transparency panel */}
        <section className="panel stack-sm" aria-label={t('Automatizaciones financieras', 'Financial automations')}>
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <h2>{t('Automatizaciones y reglas previstas (F6)', 'Automations & planned rules (F6)')}</h2>
              <small>{t('Solo las reglas marcadas como locales se ejecutan en este laboratorio.', 'Only rules marked local run inside this lab.')}</small>
            </div>
          </div>
          {initialAutomations.map((rule) => (
            <div key={rule.id} className="row">
              <div className="row-main">
                <span className="row-title">{rule.title}</span>
                <small>{t('Disparador', 'Trigger')}: {rule.trigger} · {rule.action}</small>
                <small>{rule.note}</small>
              </div>
              <span className={`tag-chip ${rule.availability === 'activa_local' ? 'ok' : rule.availability === 'prevista' ? 'info' : 'warn'}`}>
                {rule.availability === 'activa_local'
                  ? t('Activa (local)', 'Active (local)')
                  : rule.availability === 'prevista'
                    ? t('Prevista', 'Planned')
                    : t('Desconectada', 'Offline')}
              </span>
            </div>
          ))}
        </section>

        <div className="callout">
          <div className="row-main">
            <strong>{t('Cobrado ≠ Facturado ≠ Esperado', 'Collected ≠ Invoiced ≠ Expected')}</strong>
            <small>
              {t('Las cotizaciones representan valor esperado y nunca entran en caja ni en ingresos hasta facturarse y cobrarse.', 'Quotes represent expected values and never enter cash until invoiced and collected.')}
            </small>
          </div>
          <a className="textlink" href="#quotes">{t('Ver cotizaciones', 'View quotes')} <ArrowUpRight size={14} /></a>
        </div>
      </div>
    );
  }

  // Shared logic for #entries and #team
  const baseEntries = liveEntries.filter((e) => {
    if (route === 'team' && e.kind === 'gasto' && !(e.paid_by && !e.reimbursed_at)) return false;
    if (projectFilter && e.project_id !== projectFilter) return false;
    if (kindFilter && e.kind !== kindFilter) return false;
    if (currencyFilter && e.currency !== currencyFilter) return false;
    if (accountFilter && e.account_id !== accountFilter) return false;
    if (personFilter && e.paid_by !== personFilter && e.member_id !== personFilter) return false;
    if (brandFilter && e.brand !== brandFilter) return false;
    if (conversionFilter === 'missing' && e.amount_cop !== null) return false;
    if (conversionFilter === 'converted' && e.amount_cop === null) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const proj = projects.find((p) => p.id === e.project_id)?.name ?? '';
      if (!e.concept.toLowerCase().includes(q) && !(e.notes ?? '').toLowerCase().includes(q) && !proj.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const hasFilters = Boolean(search || projectFilter || kindFilter || currencyFilter || conversionFilter || accountFilter || personFilter || brandFilter);
  const clearFilters = () => {
    setSearch('');
    setProjectFilter('');
    setKindFilter('');
    setCurrencyFilter('');
    setConversionFilter('');
    setAccountFilter('');
    setPersonFilter('');
    setBrandFilter('');
  };

  const selectedEntryAccount = accounts.find((a) => a.id === entAccount);
  const entryGmfPreview =
    entCurrency === 'COP' && selectedEntryAccount?.hasGmf && Number(entAmount) > 0
      ? calculateGmf(Math.round(Number(entAmount)), true)
      : 0;

  return (
    <div className="stack">
      {route === 'team' && (
        <>
          <section className="kpi-grid-3">
            <div className="kpi-card">
              <span className="panel-eyebrow">{t('Pagos al equipo', 'Team payments')}</span>
              <p className="kpi-value tabular">{formatCop(summary.pagoEquipoCop)} COP</p>
              <span className="kpi-meta">{t('Anticipos y honorarios registrados', 'Recorded advances and fees')}</span>
            </div>
            <div className="kpi-card">
              <span className="panel-eyebrow">{t('Reembolsos pendientes', 'Pending reimbursements')}</span>
              <p className="kpi-value tabular state-warn">{formatCop(summary.reembolsoPendienteCop)} COP</p>
              <span className="kpi-meta">{t('Adelantado por el equipo sin reintegro', 'Advanced by team, not yet reimbursed')}</span>
            </div>
            <div className="kpi-card">
              <span className="panel-eyebrow">{t('Reembolsos registrados', 'Recorded reimbursements')}</span>
              <p className="kpi-value tabular state-ok">{formatCop(summary.reembolsoCop)} COP</p>
              <span className="kpi-meta">{t('No duplican el gasto operativo', 'Do not double-count operating expense')}</span>
            </div>
          </section>

          <section className="panel stack-sm">
            <h2>{t('Balance por miembro · ¿A quién se le debe?', 'Per-member balance · Who is owed?')}</h2>
            {members.map((m) => {
              const owed = liveEntries
                .filter((e) => e.archived_at === null && e.kind === 'gasto' && e.paid_by === m.id && !e.reimbursed_at)
                .reduce((s, e) => s + (e.amount_cop ?? 0), 0);
              const paid = liveEntries
                .filter((e) => e.archived_at === null && (e.kind === 'pago_equipo' || e.kind === 'reembolso') && e.member_id === m.id)
                .reduce((s, e) => s + (e.amount_cop ?? 0), 0);
              return (
                <div key={m.id} className="row">
                  <div className="row-main">
                    <span className="row-title">{m.name}</span>
                    <small>{t(`Pagos recibidos: ${formatCop(paid)} COP`, `Paid to date: ${formatCop(paid)} COP`)}</small>
                  </div>
                  <div className="actions">
                    <strong className={`tabular ${owed > 0 ? 'state-warn' : ''}`}>
                      {owed > 0 ? t(`Se le debe ${formatCop(owed)} COP`, `Owed ${formatCop(owed)} COP`) : t('Al día ($0)', 'Settled ($0)')}
                    </strong>
                    <button
                      type="button"
                      className="btn sm ghost"
                      onClick={() => setPersonFilter(personFilter === m.id ? '' : m.id)}
                    >
                      {personFilter === m.id ? t('Quitar filtro', 'Clear filter') : t('Ver historial', 'View history')}
                    </button>
                  </div>
                </div>
              );
            })}
          </section>

          {/* F2: Distribution Funnel simulator (read-only hypothesis, never writes payments) */}
          {(() => {
            const funnel = computeFunnelSplit({
              grossCop: inv.collected,
              expensesCop: summary.gastoCop,
              reservePct: funnelReservePct,
              baseMode: funnelBaseMode,
              shares: [
                { memberId: 'luz', pct: funnelLuzPct },
                { memberId: 'sol', pct: funnelSolPct },
              ],
            });
            return (
              <section className="panel stack-sm" aria-label={t('Funnel de distribución (simulación)', 'Distribution Funnel (simulation)')}>
                <div className="panel-head" style={{ marginBottom: 0 }}>
                  <div>
                    <h2>{t('Funnel de distribución (F2 · Simulación)', 'Distribution Funnel (F2 · Simulation)')}</h2>
                    <small>
                      {t(
                        'Cambiar porcentajes aquí es solo una hipótesis visual y nunca registra un pago oficial.',
                        'Adjusting percentages here is a visual simulation and never writes official payouts.',
                      )}
                    </small>
                  </div>
                  <div className="segmented" role="group">
                    <button type="button" aria-pressed={funnelBaseMode === 'net'} onClick={() => setFunnelBaseMode('net')}>{t('Base neta', 'Net base')}</button>
                    <button type="button" aria-pressed={funnelBaseMode === 'gross'} onClick={() => setFunnelBaseMode('gross')}>{t('Base bruta', 'Gross base')}</button>
                  </div>
                </div>
                <div className="dialog-grid-2">
                  <label>
                    {t('Reserva estudio (%)', 'Studio reserve (%)')}
                    <input type="number" min="0" max="100" value={funnelReservePct} onChange={(e) => setFunnelReservePct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
                  </label>
                  <label>
                    {t('Participación Luz (%)', 'Luz share (%)')}
                    <input type="number" min="0" max="100" value={funnelLuzPct} onChange={(e) => setFunnelLuzPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
                  </label>
                  <label>
                    {t('Participación Sol (%)', 'Sol share (%)')}
                    <input type="number" min="0" max="100" value={funnelSolPct} onChange={(e) => setFunnelSolPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} />
                  </label>
                  <div className="callout" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
                    <small>{t('A repartir tras reserva', 'Distributable after reserve')}</small>
                    <strong className="tabular">{formatCop(funnel.afterReserveCop)} COP</strong>
                  </div>
                </div>
                {funnel.totalSharePct !== 100 && (
                  <small className="state-warn">
                    {t(`Suma actual de participaciones: ${funnel.totalSharePct}% (ajusta a 100% para cuadrar).`, `Current share sum: ${funnel.totalSharePct}% (adjust to 100%).`)}
                  </small>
                )}
                <div className="actions" style={{ justifyContent: 'space-between', fontSize: 13 }}>
                  <span className="tabular">{t('Base', 'Base')}: <strong>{formatCop(funnel.distributableCop)} COP</strong></span>
                  <span className="tabular">{t('Reserva', 'Reserve')}: <strong>{formatCop(funnel.reserveCop)} COP</strong></span>
                  {funnel.allocations.map((al) => (
                    <span key={al.memberId} className="tabular">
                      {names.get(al.memberId) ?? al.memberId} ({al.pct}%): <strong>{formatCop(al.amountCop)} COP</strong>
                    </span>
                  ))}
                </div>
              </section>
            );
          })()}
        </>
      )}

      <div className="title">
        <span className="tabular" style={{ fontSize: 13, color: 'var(--mute)' }}>
          {t(`Mostrando ${plural(baseEntries.length, 'movimiento', 'movimientos')}`, `Showing ${plural(baseEntries.length, 'entry', 'entries')}`)}
        </span>
        <div className="actions">
          <button type="button" className="btn primary sm" onClick={() => setShowNewEntry((v) => !v)}>
            <Plus size={14} /> {t('Registrar movimiento', 'Log entry')}
          </button>
          <button type="button" className="btn sm" onClick={() => handleExportEntries(baseEntries)}>
            <Download size={14} /> Excel
          </button>
        </div>
      </div>

      {/* F5: Extended filters by account, person, and brand */}
      <div className="filter-bar">
        <label>
          {t('Cuenta', 'Account')}
          <select value={accountFilter} onChange={(e) => setAccountFilter(e.target.value)}>
            <option value="">{t('Todas', 'All')}</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </label>
        <label>
          {t('Persona (pagador / benef.)', 'Person (payer / payee)')}
          <select value={personFilter} onChange={(e) => setPersonFilter(e.target.value)}>
            <option value="">{t('Cualquiera', 'Anyone')}</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </label>
        <label>
          {t('Marca', 'Brand')}
          <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)}>
            <option value="">{t('Todas', 'All')}</option>
            {BRANDS.map((br) => (
              <option key={br.id} value={br.id}>{br.label}</option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button type="button" className="btn sm ghost" onClick={clearFilters}>
            <X size={13} /> {t('Limpiar filtros', 'Clear filters')}
          </button>
        )}
      </div>

      {showNewEntry && (() => {
        const resolvedDateTrm = resolveTrmForDate(entDate, trmHistory, trmUsd, trmEur);
        const manualRate = Number(entCustomTrm);
        const effectiveUsd =
          entCurrency === 'USD' && Number.isFinite(manualRate) && manualRate > 0
            ? Math.round(manualRate)
            : resolvedDateTrm.usd;
        const effectiveEur =
          entCurrency === 'EUR' && Number.isFinite(manualRate) && manualRate > 0
            ? Math.round(manualRate)
            : resolvedDateTrm.eur;
        const activeRateForCur = entCurrency === 'EUR' ? effectiveEur : effectiveUsd;
        const previewFx =
          entCurrency !== 'COP' && Number(entAmount) > 0
            ? convertWithTrm(Math.round(Number(entAmount)), entCurrency, effectiveUsd, effectiveEur)
            : null;
        return (
        <form
          className="panel stack-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const num = Math.round(Number(entAmount));
            if (!entConcept.trim() || !Number.isFinite(num) || num <= 0) return;
            if (entCurrency !== 'COP' && Number.isFinite(manualRate) && manualRate > 0) {
              onSaveTrmDay?.(entDate, effectiveUsd, effectiveEur, `Ajuste en movimiento ${entConcept.trim()}`);
            }
            const fx = convertWithTrm(num, entCurrency, effectiveUsd, effectiveEur);
            const accLabel = entPaidBy
              ? `Adelanto (${names.get(entPaidBy) ?? entPaidBy})`
              : accountsMap.get(entAccount) ?? 'Caja';
            const next: FinanceEntry = {
              id: `e-${Date.now()}`,
              project_id: entProject,
              kind: entKind,
              concept: entConcept.trim(),
              amount: num,
              currency: entCurrency,
              amount_cop: entCurrency === 'COP' ? num : fx.amountCop,
              trm_used: entCurrency === 'COP' ? null : fx.trmUsed,
              paid_by: entPaidBy || null,
              member_id: entKind === 'gasto' ? null : entPaidBy || 'sol',
              account_id: entPaidBy || entCurrency !== 'COP' ? null : entAccount,
              entry_date: entDate || today,
              brand: 'svg',
              archived_at: null,
              created_at: today,
              updated_at: today,
              created_by: 'luz',
              issuer_key: 'svg',
              dedupe_key: String(Date.now()),
              dedupe_discriminator: String(Date.now()),
              reference: 'MANUAL',
              method: entPaidBy ? 'Adelanto personal' : 'Transferencia',
              notes:
                entCurrency !== 'COP'
                  ? `TRM del ${entDate} (${resolvedDateTrm.isExact ? 'fecha exacta' : `ref. ${resolvedDateTrm.matchedDate}`}): ${formatCop(fx.trmUsed ?? 0)} COP/${entCurrency}.`
                  : entryGmfPreview > 0
                    ? `Incluye referencia 4×1000 estimada: ${formatCop(entryGmfPreview)} COP.`
                    : `Registrado el ${nowStamp()}.`,
              proof_url: null,
              reimbursed_at: null,
            };
            setLiveEntries((prev) => [next, ...prev]);
            onAddAudit?.({
              movementDate: entDate || today,
              action: entKind,
              title: entConcept.trim(),
              projectId: entProject,
              actor: 'Luz',
              amount: num,
              currency: entCurrency,
              trmUsed: entCurrency === 'COP' ? null : fx.trmUsed,
              amountCop: entCurrency === 'COP' ? num : fx.amountCop,
              accountLabel: accLabel,
              note:
                entCurrency !== 'COP'
                  ? `TRM aplicada del ${entDate}: ${formatCop(fx.trmUsed ?? 0)} COP/${entCurrency}`
                  : entryGmfPreview > 0
                    ? `4×1000 est.: ${formatCop(entryGmfPreview)} COP`
                    : undefined,
            });
            setEntConcept('');
            setEntAmount('');
            setEntCustomTrm('');
            setEntDate(today);
            setShowNewEntry(false);
          }}
        >
          <h3>{t('Nuevo gasto, pago o ajuste de redondeo', 'New expense, payment, or rounding adjustment')}</h3>
          <div className="dialog-grid-2">
            <label>
              {t('Concepto', 'Concept')}
              <input required placeholder="Ej. Ajuste de redondeo / Dominio" value={entConcept} onChange={(e) => setEntConcept(e.target.value)} />
            </label>
            <label>
              {t('Fecha del movimiento (define la TRM)', 'Movement date (sets FX rate)')}
              <input type="date" required value={entDate} onChange={(e) => { setEntDate(e.target.value); setEntCustomTrm(''); }} />
            </label>
            <label>
              {t('Tipo', 'Type')}
              <select value={entKind} onChange={(e) => setEntKind(e.target.value as FinanceKind)}>
                <option value="gasto">{t('Gasto operativo', 'Operating expense')}</option>
                <option value="pago_equipo">{t('Pago equipo', 'Team payment')}</option>
                <option value="reembolso">{t('Reembolso', 'Reimbursement')}</option>
              </select>
            </label>
            <label>
              {t('Monto', 'Amount')}
              <input type="number" min="1" step="1" required value={entAmount} onChange={(e) => setEntAmount(e.target.value)} />
            </label>
            <label>
              {t('Moneda', 'Currency')}
              <select value={entCurrency} onChange={(e) => { setEntCurrency(e.target.value as 'COP' | 'USD' | 'EUR'); setEntCustomTrm(''); }}>
                <option value="COP">COP</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </label>
            {entCurrency !== 'COP' && (
              <label>
                {t(`TRM del ${entDate} (${resolvedDateTrm.isExact ? 'exacta' : `ref. ${resolvedDateTrm.matchedDate}`})`, `FX for ${entDate}`)}
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder={String(activeRateForCur)}
                  value={entCustomTrm}
                  onChange={(e) => setEntCustomTrm(e.target.value)}
                />
              </label>
            )}
            <label>
              {t('Proyecto', 'Project')}
              <select value={entProject} onChange={(e) => setEntProject(e.target.value)}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <label>
              {t('Cuenta de origen', 'Source account')}
              <select value={entAccount} onChange={(e) => setEntAccount(e.target.value)}>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.currency}) {a.hasGmf ? '· 4×1000' : '· Exenta'}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('¿Lo adelantó un miembro?', 'Advanced by member?')}
              <select value={entPaidBy} onChange={(e) => setEntPaidBy(e.target.value)}>
                <option value="">{t('No (salió de caja)', 'No (paid from account)')}</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </label>
          </div>
          {previewFx && (
            <small className="state-warn tabular">
              {t(
                `Equivalente automático con TRM del ${entDate} (${formatCop(activeRateForCur)} COP/${entCurrency} · ${resolvedDateTrm.isExact ? 'fecha exacta' : `última ref. ${resolvedDateTrm.matchedDate}`}): ${formatCop(previewFx.amountCop)} COP.`,
                `Auto-converted using FX for ${entDate} (${formatCop(activeRateForCur)} COP/${entCurrency}): ${formatCop(previewFx.amountCop)} COP.`,
              )}
            </small>
          )}
          {entryGmfPreview > 0 && (
            <small className="state-warn tabular">
              {t(`Esta cuenta aplica 4×1000 (GMF): +${formatCop(entryGmfPreview)} COP adicionales estimados.`, `This account applies 4×1000 tax: +${formatCop(entryGmfPreview)} COP est.`)}
            </small>
          )}
          <div className="actions">
            <button className="btn primary">{t('Guardar movimiento y registrar en bitácora', 'Save entry & log')}</button>
            <button type="button" className="btn ghost" onClick={() => setShowNewEntry(false)}>{t('Cancelar', 'Cancel')}</button>
          </div>
        </form>
        );
      })()}

      {missingFx.length > 0 && route === 'entries' && (
        <section className="callout warn" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <strong>{t('Conversión TRM según fecha exacta para pendientes', 'FX rate by exact date for pending entries')}</strong>
          {missingFx.map((e) => {
            const entryDate = e.entry_date ?? today;
            const resolved = resolveTrmForDate(entryDate, trmHistory, trmUsd, trmEur);
            const activeRate = e.currency === 'EUR' ? resolved.eur : resolved.usd;
            return (
              <div key={e.id} className="title">
                <span>
                  {e.concept} · <strong>{e.amount} {e.currency}</strong>{' '}
                  <small className="tabular">({entryDate})</small>
                </span>
                <div className="actions">
                  <input
                    type="number"
                    min="1"
                    placeholder={`TRM ${entryDate} (${activeRate})`}
                    style={{ width: 165 }}
                    value={trmInputs[e.id] ?? ''}
                    onChange={(ev) => setTrmInputs((prev) => ({ ...prev, [e.id]: ev.target.value }))}
                  />
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => {
                      const cop = Math.round(e.amount * activeRate);
                      setLiveEntries((prev) =>
                        prev.map((row) =>
                          row.id === e.id
                            ? {
                                ...row,
                                trm_used: activeRate,
                                amount_cop: cop,
                                notes: `TRM del ${entryDate} (${resolved.isExact ? 'fecha exacta' : `ref. ${resolved.matchedDate}`}): ${formatCop(activeRate)} COP/${e.currency}.`,
                              }
                            : row,
                        ),
                      );
                      onAddAudit?.({
                        movementDate: entryDate,
                        action: 'trm_aplicada',
                        title: `TRM aplicada a ${e.concept}`,
                        projectId: e.project_id ?? undefined,
                        actor: 'Luz',
                        amount: e.amount,
                        currency: e.currency as 'USD' | 'EUR',
                        trmUsed: activeRate,
                        amountCop: cop,
                        note: `Fecha del gasto: ${entryDate} (${resolved.isExact ? 'TRM exacta' : `ref. ${resolved.matchedDate}`})`,
                      });
                    }}
                  >
                    {t(`Usar TRM del ${entryDate} (${formatCop(activeRate)})`, `Use ${entryDate} FX (${formatCop(activeRate)})`)}
                  </button>
                  <button
                    type="button"
                    className="btn sm primary"
                    onClick={() => {
                      const rate = Number(trmInputs[e.id]);
                      if (!Number.isFinite(rate) || rate <= 0) return;
                      const rounded = Math.round(rate);
                      const cop = Math.round(e.amount * rounded);
                      setLiveEntries((prev) =>
                        prev.map((row) =>
                          row.id === e.id ? { ...row, trm_used: rounded, amount_cop: cop } : row,
                        ),
                      );
                      onSaveTrmDay?.(
                        entryDate,
                        e.currency === 'USD' ? rounded : resolved.usd,
                        e.currency === 'EUR' ? rounded : resolved.eur,
                        `Aplicada manualmente a ${e.concept}`,
                      );
                      onAddAudit?.({
                        movementDate: entryDate,
                        action: 'trm_aplicada',
                        title: `TRM manual a ${e.concept}`,
                        projectId: e.project_id ?? undefined,
                        actor: 'Luz',
                        amount: e.amount,
                        currency: e.currency as 'USD' | 'EUR',
                        trmUsed: rounded,
                        amountCop: cop,
                      });
                    }}
                  >
                    {t('Aplicar TRM', 'Apply FX')}
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <div className="filter-bar" role="search" aria-label={t('Filtrar movimientos', 'Filter entries')}>
        <label className="search-field">
          <span className="line" style={{ gap: 6 }}>
            <Search size={14} /> {t('Buscar concepto', 'Search concept')}
          </span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Ej. licencia, impresión...', 'E.g. license, printing...')} />
        </label>
        <label>
          {t('Proyecto', 'Project')}
          <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
            <option value="">{t('Todos', 'All')}</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>
        {route === 'entries' && (
          <>
            <label>
              {t('Tipo', 'Type')}
              <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value)}>
                <option value="">{t('Todos', 'All')}</option>
                <option value="gasto">{t('Gasto', 'Expense')}</option>
                <option value="pago_equipo">{t('Pago equipo', 'Team payment')}</option>
                <option value="reembolso">{t('Reembolso', 'Reimbursement')}</option>
              </select>
            </label>
            <label>
              {t('Moneda', 'Currency')}
              <select value={currencyFilter} onChange={(e) => setCurrencyFilter(e.target.value)}>
                <option value="">{t('Todas', 'All')}</option>
                <option value="COP">COP</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </label>
            <label>
              {t('Conversión', 'Conversion')}
              <select value={conversionFilter} onChange={(e) => setConversionFilter(e.target.value)}>
                <option value="">{t('Todas', 'All')}</option>
                <option value="missing">{t('Sin conversión', 'Unconverted')}</option>
                <option value="converted">{t('En COP', 'In COP')}</option>
              </select>
            </label>
          </>
        )}
        {hasFilters && (
          <button type="button" className="btn sm ghost" onClick={clearFilters}>
            <X size={14} /> {t('Limpiar', 'Clear')}
          </button>
        )}
      </div>

      <FinanceTable
        entries={baseEntries}
        projects={projects}
        membersById={names}
        accountsById={accountsMap}
        loading={false}
        error={null}
        onNew={clearFilters}
        onRetry={clearFilters}
      />

      {route === 'entries' && <ExpenseBreakdown entries={baseEntries} members={names} />}

      {route === 'entries' && auditLog.length > 0 && (
        <section className="panel stack-sm" aria-label={t('Bitácora de pagos y movimientos', 'Payments & movement audit log')}>
          <div className="panel-head" style={{ marginBottom: 4 }}>
            <div>
              <h2>{t('Bitácora de pagos y movimientos', 'Payments & movement audit log')}</h2>
              <small>
                {t(
                  'Trazabilidad cronológica: fecha exacta del movimiento, TRM aplicada ese día, cuenta, responsable y hora de registro.',
                  'Chronological audit trail: exact movement date, FX rate used that day, account, actor, and timestamp.',
                )}
              </small>
            </div>
            <button
              type="button"
              className="btn sm"
              onClick={() =>
                downloadExcelCsv(
                  `svg-os-bitacora-${today}`,
                  ['Registrado', 'Fecha movimiento', 'Acción', 'Concepto', 'Proyecto', 'Responsable', 'Monto', 'Moneda', 'TRM usada', 'COP', 'Cuenta', 'Nota'],
                  auditLog.map((a) => [
                    a.recordedAt,
                    a.movementDate,
                    a.action,
                    a.title,
                    projects.find((p) => p.id === a.projectId)?.name ?? '',
                    a.actor,
                    a.amount,
                    a.currency,
                    a.trmUsed ?? '',
                    a.amountCop ?? 'Sin TRM',
                    a.accountLabel ?? '',
                    a.note ?? '',
                  ]),
                )
              }
            >
              <Download size={14} /> {t('Exportar bitácora', 'Export log')}
            </button>
          </div>
          <div className="audit-list">
            {auditLog.slice(0, 12).map((a) => {
              const projName = a.projectId ? projects.find((p) => p.id === a.projectId)?.name : undefined;
              const badgeCls =
                a.action === 'abono' || a.action === 'reembolso'
                  ? 'is-mint'
                  : a.action === 'trm_aplicada' || a.action === 'trm_actualizada'
                    ? 'is-orange'
                    : '';
              const actionLabel =
                a.action === 'gasto'
                  ? t('Gasto', 'Expense')
                  : a.action === 'abono'
                    ? t('Abono', 'Payment')
                    : a.action === 'factura'
                      ? t('Factura', 'Invoice')
                      : a.action === 'pago_equipo'
                        ? t('Pago equipo', 'Team pay')
                        : a.action === 'reembolso'
                          ? t('Reembolso', 'Reimb.')
                          : a.action === 'trm_aplicada'
                            ? t('TRM aplicada', 'FX applied')
                            : t('TRM actualizada', 'FX updated');
              return (
                <article key={a.id} className="audit-item">
                  <div className="audit-item-main">
                    <div className="line" style={{ flexWrap: 'wrap', gap: 6 }}>
                      <span className={`audit-badge ${badgeCls}`}>{actionLabel}</span>
                      <strong style={{ fontSize: 13 }}>{a.title}</strong>
                      {projName && <small>· {projName}</small>}
                    </div>
                    <small className="tabular">
                      {t(`Fecha mov.: ${a.movementDate}`, `Move date: ${a.movementDate}`)} · {t(`Reg.: ${a.recordedAt}`, `Logged: ${a.recordedAt}`)} · {a.actor}
                      {a.accountLabel ? ` · ${a.accountLabel}` : ''}
                    </small>
                    {a.note && <small style={{ color: 'var(--soft)' }}>{a.note}</small>}
                  </div>
                  <div className="end tabular">
                    <strong style={{ fontSize: 13 }}>
                      {a.amountCop != null
                        ? `${formatCop(a.amountCop)} COP`
                        : `${a.amount} ${a.currency}`}
                    </strong>
                    {a.currency !== 'COP' && (
                      <small className={a.trmUsed ? 'state-ok' : 'late'}>
                        {a.trmUsed
                          ? `${a.amount} ${a.currency} @ ${formatCop(a.trmUsed)}`
                          : t('TRM pendiente', 'FX pending')}
                      </small>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
