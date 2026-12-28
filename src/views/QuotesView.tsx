// Origen: AI Studio · Gemini · 2026-12-27 · listado único de cotizaciones + pestaña Tarifario y SELVA Care (base reutilizable SaaS)
import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Check,
  Eye,
  FileText,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import { formatAmount, formatCop } from '@/app/admin/finance/lib/financeUi';
import { quoteOptionAmounts } from '@/app/admin/finance/lib/quoteOptions';
import type { PmProject } from '@/app/admin/board/pm-types';
import {
  AI_MANAGED_STANDALONE,
  CLIENT_REFERENCE_PROPOSALS,
  SELVA_CARE_PLANS,
  TARIFARIO_CONFIG,
  date,
  initialContracts,
  quotes as initialQuotes,
  type ContractSignatureRecord,
  type QuoteItem,
  type QuoteMode,
  type QuoteStatus,
} from '@/demo';

type QuotesTab = 'list' | 'tarifario';

export function QuotesView({
  drafts,
  projects,
  onChangeDrafts,
  trmUsd = TARIFARIO_CONFIG.defaultTrmUsd,
}: {
  drafts: QuoteItem[];
  projects: PmProject[];
  onChangeDrafts: (next: QuoteItem[]) => void;
  trmUsd?: number;
}) {
  const { t } = useAdminI18n();
  const [activeTab, setActiveTab] = useState<QuotesTab>('list');
  const [search, setSearch] = useState('');
  const [currency, setCurrency] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [preview, setPreview] = useState<QuoteItem | null>(null);
  const [notice, setNotice] = useState('');

  // C2: Create new quote
  const [showNewQuote, setShowNewQuote] = useState(false);
  const [nqName, setNqName] = useState('');
  const [nqProject, setNqProject] = useState(projects[0]?.id ?? 'atlas');
  const [nqCurrency, setNqCurrency] = useState<'COP' | 'USD'>('COP');
  const [nqMode, setNqMode] = useState<QuoteMode>('manual');
  const [nqSummary, setNqSummary] = useState('');
  const [nqOptA, setNqOptA] = useState('');

  // C3: ShareDocModal state
  const [sharingQuote, setSharingQuote] = useState<QuoteItem | null>(null);
  const [shareWhatsapp, setShareWhatsapp] = useState('');
  const [shareEmail, setShareEmail] = useState('');

  // C4: Contract Signature modal state (separate from email signatures)
  const [contracts, setContracts] = useState<Record<string, ContractSignatureRecord>>(initialContracts);
  const [signingQuote, setSigningQuote] = useState<QuoteItem | null>(null);
  const [signName, setSignName] = useState('');
  const [signEmail, setSignEmail] = useState('');

  // Simulador interactivo MRR SELVA Care
  const [simHosting, setSimHosting] = useState(1);
  const [simEssential, setSimEssential] = useState(2);
  const [simBusiness, setSimBusiness] = useState(2);
  const [simPremium, setSimPremium] = useState(1);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreview(null);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [preview]);

  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const q = search.trim().toLowerCase();

  const visible = drafts.filter((quote) => {
    if (currency && quote.currency !== currency) return false;
    if (modeFilter && quote.mode !== modeFilter) return false;
    if (q) {
      const projName = projectMap.get(quote.project)?.name ?? '';
      if (
        !quote.id.toLowerCase().includes(q) &&
        !quote.name.toLowerCase().includes(q) &&
        !projName.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const modeLabel = (m: QuoteMode) =>
    m === 'custom_code'
      ? t('Personalizada en código', 'Custom code')
      : m === 'assisted'
        ? t('Asistida', 'Assisted')
        : t('Manual', 'Manual');

  const statusLabel = (s: QuoteStatus) =>
    s === 'borrador'
      ? t('Borrador', 'Draft')
      : s === 'vista_previa'
        ? t('Vista previa', 'Previewed')
        : s === 'compartida'
          ? t('Compartida (demo)', 'Shared (demo)')
          : t('Enviada (demo)', 'Sent (demo)');

  const revertQuote = (quoteId: string) => {
    const orig = initialQuotes.find((item) => item.id === quoteId);
    if (!orig) return;
    onChangeDrafts(drafts.map((item) => (item.id === quoteId ? orig : item)));
    setNotice(t(`${quoteId} restaurada al borrador inicial.`, `${quoteId} restored to initial draft.`));
  };

  const setStatus = (quoteId: string, status: QuoteStatus) => {
    onChangeDrafts(drafts.map((item) => (item.id === quoteId ? { ...item, status } : item)));
    setNotice(
      t(
        `${quoteId} marcada como "${statusLabel(status)}". No se envió correo ni se generó factura.`,
        `${quoteId} marked as "${statusLabel(status)}". No email sent and no invoice created.`,
      ),
    );
  };

  const simCounts = [simHosting, simEssential, simBusiness, simPremium];
  const simMrrUsd = SELVA_CARE_PLANS.reduce((acc, plan, idx) => acc + plan.priceUsd * simCounts[idx], 0);
  const simAiBudgetUsd = SELVA_CARE_PLANS.reduce((acc, plan, idx) => acc + plan.aiBudgetUsd * simCounts[idx], 0);
  const simVercelProUsd = 20;
  const simNetBeforeHoursUsd = simMrrUsd - simAiBudgetUsd - simVercelProUsd;
  const simHoursTotal = SELVA_CARE_PLANS.reduce((acc, plan, idx) => acc + plan.supportHours * simCounts[idx], 0);

  return (
    <div className="stack">
      <div className="tab-strip" role="tablist" aria-label={t('Secciones de cotizaciones', 'Quote sections')}>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'list'}
          className={`tab-btn${activeTab === 'list' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          <FileText size={15} aria-hidden="true" />
          {t('Cotizaciones', 'Quotes')} ({drafts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'tarifario'}
          className={`tab-btn${activeTab === 'tarifario' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('tarifario')}
        >
          <Calculator size={15} aria-hidden="true" />
          {t('Tarifario y SELVA Care', 'Rate card & SELVA Care')}
        </button>
      </div>

      {activeTab === 'list' ? (
        <>
          <div className="callout">
            <div className="row-main">
              <strong>{t('Cotización ≠ Factura ≠ Dinero recibido', 'Quote ≠ Invoice ≠ Cash received')}</strong>
              <small>
                {t(
                  'Las alternativas de cada cotización son excluyentes y nunca se suman entre sí. Un precio vacío es "Sin definir", distinto de $0.',
                  'Quote alternatives are mutually exclusive and never summed. A blank price means "TBD", distinct from $0.',
                )}
              </small>
            </div>
          </div>

          {notice && (
            <div className="callout ok" role="status">
              <div className="row-main">{notice}</div>
              <button type="button" className="btn sm ghost" aria-label={t('Cerrar aviso', 'Dismiss notice')} onClick={() => setNotice('')}>
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="filter-bar">
            <label className="search-field">
              <span className="line" style={{ gap: 6 }}>
                <Search size={14} aria-hidden="true" />
                {t('Buscar cotización', 'Search quote')}
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('Ej. C-01, catálogo...', 'E.g. C-01, catalog...')}
              />
            </label>
            <label>
              {t('Moneda', 'Currency')}
              <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="">{t('Todas', 'All')}</option>
                <option value="COP">COP</option>
                <option value="USD">USD</option>
              </select>
            </label>
            <label>
              {t('Modalidad', 'Mode')}
              <select value={modeFilter} onChange={(e) => setModeFilter(e.target.value)}>
                <option value="">{t('Todas', 'All')}</option>
                <option value="manual">{t('Manual', 'Manual')}</option>
                <option value="custom_code">{t('Personalizada en código', 'Custom code')}</option>
                <option value="assisted">{t('Asistida', 'Assisted')}</option>
              </select>
            </label>
            <button type="button" className="btn primary sm" onClick={() => setShowNewQuote((v) => !v)}>
              {t('+ Nueva cotización', '+ New quote')}
            </button>
          </div>

          {showNewQuote && (
            <form
              className="panel stack-sm"
              onSubmit={(e) => {
                e.preventDefault();
                if (!nqName.trim()) return;
                const nextId = `C-0${drafts.length + 1}`;
                const parsedAmt = nqOptA.trim() === '' ? null : Number(nqOptA);
                const created: QuoteItem = {
                  id: nextId,
                  project: nqProject,
                  name: nqName.trim(),
                  currency: nqCurrency,
                  mode: nqMode,
                  status: 'borrador',
                  valid_until: date(15),
                  summary: nqSummary.trim() || t('Borrador sin factura ni ingreso generado.', 'Draft with no invoice or revenue created.'),
                  options: [
                    {
                      option_name: t('Propuesta base', 'Base option'),
                      total_price: parsedAmt !== null && Number.isFinite(parsedAmt) && parsedAmt >= 0 ? parsedAmt : null,
                      scope: nqMode === 'custom_code' ? t('Página personalizada por código', 'Custom coded page') : t('Alcance base', 'Base scope'),
                    },
                  ],
                };
                onChangeDrafts([created, ...drafts]);
                setNqName('');
                setNqSummary('');
                setNqOptA('');
                setShowNewQuote(false);
                setNotice(t(`Cotización ${nextId} creada en borrador (sin emitir factura).`, `Quote ${nextId} created as draft (no invoice issued).`));
              }}
            >
              <h3>{t('Nueva cotización (borrador)', 'New quote (draft)')}</h3>
              <div className="dialog-grid-2">
                <label>
                  {t('Nombre comercial', 'Title')}
                  <input required value={nqName} onChange={(e) => setNqName(e.target.value)} placeholder={t('Ej. Rediseño landing', 'E.g. Landing redesign')} />
                </label>
                <label>
                  {t('Proyecto', 'Project')}
                  <select value={nqProject} onChange={(e) => setNqProject(e.target.value)}>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  {t('Modalidad', 'Mode')}
                  <select value={nqMode} onChange={(e) => setNqMode(e.target.value as QuoteMode)}>
                    <option value="manual">{t('Manual', 'Manual')}</option>
                    <option value="custom_code">{t('Personalizada en código', 'Custom code')}</option>
                    <option value="assisted">{t('Asistida por Colibrí', 'Assisted by Colibrí')}</option>
                  </select>
                </label>
                <label>
                  {t('Moneda', 'Currency')}
                  <select value={nqCurrency} onChange={(e) => setNqCurrency(e.target.value as 'COP' | 'USD')}>
                    <option value="COP">COP</option>
                    <option value="USD">USD</option>
                  </select>
                </label>
                <label>
                  {t('Precio inicial (vacío = Sin definir)', 'Initial price (blank = TBD)')}
                  <input type="number" min="0" step="0.01" value={nqOptA} onChange={(e) => setNqOptA(e.target.value)} placeholder={t('Por definir', 'TBD')} />
                </label>
                <label>
                  {t('Resumen', 'Summary')}
                  <input value={nqSummary} onChange={(e) => setNqSummary(e.target.value)} placeholder={t('Alcance breve...', 'Brief scope...')} />
                </label>
              </div>
              <div className="actions">
                <button className="btn primary">{t('Guardar borrador', 'Save draft')}</button>
                <button type="button" className="btn ghost" onClick={() => setShowNewQuote(false)}>{t('Cancelar', 'Cancel')}</button>
              </div>
            </form>
          )}

          {visible.length === 0 ? (
            <div className="empty-state">
              <h3>{t('Sin cotizaciones que coincidan', 'No matching quotes')}</h3>
            </div>
          ) : (
            visible.map((quote) => (
              <section key={quote.id} className="panel stack-sm">
                <div className="panel-head">
                  <div>
                    <div className="row-meta" style={{ marginBottom: 4 }}>
                      <a href={`#projects/${quote.project}`} className="textlink">
                        {projectMap.get(quote.project)?.name} · {quote.id}
                      </a>
                      <span aria-hidden="true">·</span>
                      <span>{modeLabel(quote.mode)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="state-info">{statusLabel(quote.status)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular">{t('Vigencia', 'Valid until')} {quote.valid_until}</span>
                    </div>
                    <h2>{quote.name}</h2>
                    <small>{quote.summary}</small>
                  </div>
                  <div className="actions">
                    <button type="button" className="btn sm" onClick={() => setPreview(quote)}>
                      <Eye size={14} aria-hidden="true" />
                      {t('Previsualizar', 'Preview')}
                    </button>
                    <button type="button" className="btn sm ghost" onClick={() => revertQuote(quote.id)}>
                      <RotateCcw size={14} aria-hidden="true" />
                      {t('Revertir', 'Revert')}
                    </button>
                  </div>
                </div>

                {quoteOptionAmounts(quote.options).map((option, i) => {
                  const rawOpt = quote.options[i];
                  return (
                    <div key={i} className="row">
                      <div className="row-main">
                        <span className="row-title">
                          {option.label} · {quote.currency}
                        </span>
                        <small>{rawOpt?.scope || t('Alternativa excluyente', 'Mutually exclusive option')}</small>
                      </div>
                      <div className="actions" style={{ alignItems: 'center' }}>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          aria-label={`${quote.id} ${option.label}`}
                          placeholder={t('Por definir', 'TBD')}
                          value={option.amount ?? ''}
                          style={{ maxWidth: 160 }}
                          onChange={(e) => {
                            const value = e.target.value === '' ? null : e.target.valueAsNumber;
                            if (value !== null && (!Number.isFinite(value) || value < 0)) return;
                            onChangeDrafts(
                              drafts.map((qItem) =>
                                qItem === quote
                                  ? {
                                      ...qItem,
                                      options: qItem.options.map((o, j) =>
                                        i === j ? { ...o, total_price: value } : o,
                                      ),
                                    }
                                  : qItem,
                              ),
                            );
                          }}
                        />
                        <span className="tabular" style={{ minWidth: 110, textAlign: 'right', fontWeight: 600 }}>
                          {option.amount === null
                            ? t('Sin definir', 'TBD')
                            : option.amount === 0
                              ? t('$0 (Precio cero)', '$0 (Zero price)')
                              : formatAmount(option.amount, quote.currency)}
                        </span>
                      </div>
                    </div>
                  );
                })}

                <div className="actions" style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => {
                      const proj = projectMap.get(quote.project)?.name ?? quote.project;
                      setShareWhatsapp(
                        `Hola, te comparto la cotización ${quote.id} (${quote.name}) para ${proj}. Vigencia: ${quote.valid_until}. Enlace demo: https://cotizacion.ejemplo.local/${quote.id}`,
                      );
                      setShareEmail(
                        `Asunto: Cotización ${quote.id} · ${quote.name}\n\nAdjunto el enlace para revisar las alternativas excluyentes del proyecto ${proj}. Vigencia hasta ${quote.valid_until}.`,
                      );
                      setSharingQuote(quote);
                    }}
                  >
                    {t('Compartir (WA / Correo)', 'Share (WA / Email)')}
                  </button>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => {
                      const existing = contracts[quote.id];
                      setSignName(existing?.recipientName ?? '');
                      setSignEmail(existing?.recipientEmail ?? '');
                      setSigningQuote(quote);
                    }}
                  >
                    {contracts[quote.id]?.state === 'firmado'
                      ? t('Contrato firmado', 'Contract signed')
                      : contracts[quote.id]?.state === 'pendiente_firma'
                        ? t('Firma pendiente', 'Signature pending')
                        : t('Solicitar firma', 'Request signature')}
                  </button>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => setStatus(quote.id, 'compartida')}
                  >
                    {t('Marcar compartida', 'Mark shared')}
                  </button>
                  <button
                    type="button"
                    className="btn sm primary"
                    onClick={() => setStatus(quote.id, 'enviada')}
                  >
                    <Send size={13} aria-hidden="true" />
                    {t('Marcar enviada (demo)', 'Mark sent (demo)')}
                  </button>
                  <small>
                    {t(
                      'Sin envíos reales. Ninguna acción crea factura ni ingreso.',
                      'No real sending. No action creates an invoice or revenue.',
                    )}
                  </small>
                </div>
              </section>
            ))
          )}
        </>
      ) : (
        <div className="stack">
          <div className="callout warn">
            <AlertTriangle size={17} style={{ marginTop: 2 }} />
            <div className="row-main">
              <strong>{t('Base de referencia editable · No son contratos activos', 'Editable reference playbook · Not active contracts')}</strong>
              <small>
                {t(
                  `Criterios de cotización y mantenimiento extraídos de tus notas (SELVA Care + AI Managed) como base reutilizable para agencias de diseño, marketing e IA. Equivalencia en COP calculada con la TRM del día actual: ${formatCop(trmUsd)} COP/USD.`,
                  `Quote and maintenance rules extracted from your notes (SELVA Care + AI Managed) as a reusable agency SaaS base. COP equivalents use current daily FX: ${formatCop(trmUsd)} COP/USD.`,
                )}
              </small>
            </div>
          </div>

          <section className="kpi-grid-3">
            <div className="kpi-card">
              <span className="panel-eyebrow">{t('Tarifa hora histórica (ref.)', 'Historical hourly rate')}</span>
              <p className="kpi-value tabular">${TARIFARIO_CONFIG.hourlyHistoricalUsd} USD/h</p>
              <span className="kpi-meta tabular">
                ≈ {formatCop(TARIFARIO_CONFIG.hourlyHistoricalUsd * trmUsd)} COP/h
              </span>
            </div>
            <div className="kpi-card" style={{ borderColor: 'var(--svg-orange)' }}>
              <span className="panel-eyebrow state-warn">{t('Desarrollo adicional recomendado', 'Recommended extra dev rate')}</span>
              <p className="kpi-value tabular">{TARIFARIO_CONFIG.hourlyTargetRange}</p>
              <span className="kpi-meta tabular">
                ≈ {formatCop(TARIFARIO_CONFIG.hourlyRecommendedMidUsd * trmUsd)} COP/h (media $40)
              </span>
            </div>
            <div className="kpi-card">
              <span className="panel-eyebrow">{t('Garantía post-entrega', 'Post-delivery warranty')}</span>
              <p className="kpi-value tabular">{TARIFARIO_CONFIG.warrantyDays} {t('días', 'days')}</p>
              <span className="kpi-meta">
                {t('Solo bugs del alcance original; separada del mantenimiento mensual.', 'Original-scope bugs only; separate from monthly Care.')}
              </span>
            </div>
          </section>

          <section className="panel stack-sm">
            <div className="panel-head">
              <div>
                <h2>{t('Planes mensuales SELVA Care (Modalidad B · Infra + IA gestionada)', 'SELVA Care monthly plans (Mode B · Managed infra + AI)')}</h2>
                <small>{t('Un solo valor mensual con topes duros de IA para proteger el margen de la agencia.', 'Single monthly fee with hard AI caps to protect agency margin.')}</small>
              </div>
              <span className="tag-chip warn">{t('Alertas 50% / 80% / 100%', 'Alerts 50% / 80% / 100%')}</span>
            </div>
            <div className="care-grid">
              {SELVA_CARE_PLANS.map((plan) => (
                <article key={plan.id} className={`care-card${plan.featured ? ' is-featured' : ''}`}>
                  <div className="line" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                    <strong style={{ fontSize: 15 }}>{plan.name}</strong>
                    {plan.featured && <span className="tag-chip warn">{t('Recomendado', 'Recommended')}</span>}
                  </div>
                  <div className="care-price tabular">
                    ${plan.priceUsd} <span>USD/mes</span>
                  </div>
                  <small className="tabular">≈ {formatCop(plan.priceUsd * trmUsd)} COP/mes</small>
                  <small style={{ color: 'var(--txt)', fontWeight: 500 }}>{plan.idealFor}</small>
                  <ul className="care-list">
                    {plan.highlights.map((h) => (
                      <li key={h}>
                        <Check size={14} style={{ color: plan.featured ? 'var(--svg-orange)' : 'var(--ok)' }} />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <div className="split-even">
            <section className="panel stack-sm">
              <div className="panel-head" style={{ marginBottom: 0 }}>
                <div>
                  <h2>{t('Modalidad A vs. Modalidad B', 'Mode A vs. Mode B')}</h2>
                  <small>{t('Cómo presentar la infraestructura y APIs de IA al cliente.', 'How to frame infra and AI API billing to clients.')}</small>
                </div>
              </div>
              <div className="callout">
                <div className="row-main">
                  <strong>{t('Modalidad A · Pago directo del cliente', 'Mode A · Client pays directly')}</strong>
                  <small>{t('El cliente registra su tarjeta en Vercel/OpenAI/Google. Cero riesgo financiero ni adelantos para la agencia.', 'Client attaches card directly to providers. Zero cash advance risk for the agency.')}</small>
                </div>
              </div>
              <div className="callout warn">
                <div className="row-main">
                  <strong>{t('Modalidad B · SELVA Care / AI Managed', 'Mode B · SELVA Care / AI Managed')}</strong>
                  <small>{t('La agencia gestiona infra + IA bajo cuota mensual fija con tope duro al 100% del presupuesto.', 'Agency manages infra + AI under a fixed monthly fee with hard caps at 100% usage.')}</small>
                </div>
              </div>
              <div className="stack-sm" style={{ paddingTop: 4 }}>
                <strong style={{ fontSize: 12.5 }}>{t('Capas AI Managed (solo IA sobre infra del cliente):', 'Standalone AI Managed tiers:')}</strong>
                {AI_MANAGED_STANDALONE.map((tier) => (
                  <div key={tier.name} className="row" style={{ minHeight: 42, padding: '8px 2px' }}>
                    <div className="row-main">
                      <span className="row-title">{tier.name}</span>
                      <small>{tier.note} · ${tier.aiBudgetUsd} USD IA incl.</small>
                    </div>
                    <strong className="tabular">${tier.priceUsd}/mes</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel stack-sm">
              <div className="panel-head" style={{ marginBottom: 0 }}>
                <div>
                  <h2>{t('Simulador MRR y margen IA', 'MRR & AI margin simulator')}</h2>
                  <small>{t('Estima ingresos recurrentes restando tope de IA y Vercel Pro ($20/mes).', 'Estimate recurring revenue minus AI budget caps and Vercel Pro ($20/mo).')}</small>
                </div>
              </div>
              <div className="dialog-grid-2">
                <label>
                  Care Hosting ($49)
                  <input type="number" min="0" max="100" value={simHosting} onChange={(e) => setSimHosting(Math.max(0, Number(e.target.value) || 0))} />
                </label>
                <label>
                  Care Essential ($79)
                  <input type="number" min="0" max="100" value={simEssential} onChange={(e) => setSimEssential(Math.max(0, Number(e.target.value) || 0))} />
                </label>
                <label>
                  Care Business ($149)
                  <input type="number" min="0" max="100" value={simBusiness} onChange={(e) => setSimBusiness(Math.max(0, Number(e.target.value) || 0))} />
                </label>
                <label>
                  Care Premium ($249)
                  <input type="number" min="0" max="100" value={simPremium} onChange={(e) => setSimPremium(Math.max(0, Number(e.target.value) || 0))} />
                </label>
              </div>
              <div className="row">
                <span>{t('MRR bruto estimado', 'Estimated gross MRR')}</span>
                <strong className="tabular">{formatCop(simMrrUsd)} USD ({formatCop(simMrrUsd * trmUsd)} COP)</strong>
              </div>
              <div className="row">
                <span>{t('Tope IA reservado + Vercel Pro', 'Reserved AI caps + Vercel Pro')}</span>
                <span className="tabular state-warn">- {formatCop(simAiBudgetUsd + simVercelProUsd)} USD</span>
              </div>
              <div className="row">
                <span>{t('Bolsa total de soporte mensual', 'Total monthly support pool')}</span>
                <span className="tabular">{simHoursTotal} h/mes</span>
              </div>
              <div className="callout ok" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{t('Margen antes de horas', 'Margin before labor')}</strong>
                <strong className="tabular" style={{ fontSize: 16 }}>
                  {formatCop(simNetBeforeHoursUsd)} USD ({formatCop(simNetBeforeHoursUsd * trmUsd)} COP)
                </strong>
              </div>
            </section>
          </div>

          <div className="split-even">
            <section className="panel stack-sm">
              <h3>{t('Incluido en mantenimiento mensual', 'Included in monthly maintenance')}</h3>
              <ul className="care-list">
                {TARIFARIO_CONFIG.includedMaintenance.map((item) => (
                  <li key={item}>
                    <ShieldCheck size={14} style={{ color: 'var(--ok)' }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="panel stack-sm">
              <h3>{t('Extras facturables aparte ($35–$50 USD/h)', 'Billable extras ($35–$50 USD/h)')}</h3>
              <ul className="care-list">
                {TARIFARIO_CONFIG.extraBillable.map((item) => (
                  <li key={item}>
                    <AlertTriangle size={14} style={{ color: 'var(--svg-orange)' }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="split-even">
            <section className="panel stack-sm">
              <h3>{t('Propuestas de referencia por cliente (notas previas)', 'Client reference proposals (prior notes)')}</h3>
              <small>{t('Valores orientativos registrados en tus notas; no representan facturas emitidas.', 'Reference figures from your notes; not issued invoices.')}</small>
              {CLIENT_REFERENCE_PROPOSALS.map((ref) => (
                <div key={ref.client} className="row" style={{ minHeight: 44, padding: '8px 2px' }}>
                  <div className="row-main">
                    <span className="row-title">{ref.client}</span>
                    <small>{ref.scope} · {ref.detail}</small>
                  </div>
                  <strong className="tabular">{ref.monthlyRef}</strong>
                </div>
              ))}
            </section>

            <section className="panel stack-sm">
              <h3>{t('Límites técnicos base · Vercel Pro y Blob', 'Baseline technical limits · Vercel Pro & Blob')}</h3>
              <small>{t('Regla operativa para evitar cobros sorpresa en infraestructura compartida.', 'Operational guardrails against surprise shared-infra overages.')}</small>
              <ul className="care-list" style={{ marginTop: 4 }}>
                {TARIFARIO_CONFIG.vercelLimits.map((item) => (
                  <li key={item}>
                    <Check size={14} style={{ color: 'var(--svg-orange)' }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {preview && (
        <div
          className="colibri-backdrop"
          style={{ alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setPreview(null)}
        >
          <div
            className="panel stack"
            role="dialog"
            aria-modal="true"
            aria-label={preview.name}
            style={{ width: 'min(580px, 100%)', maxHeight: '88dvh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="title">
              <div>
                <span className="panel-eyebrow">{t('Vista previa para cliente · Solo lectura', 'Client preview · Read only')}</span>
                <h2>{preview.id} · {preview.name}</h2>
              </div>
              <button type="button" className="btn sm" aria-label={t('Cerrar', 'Close')} onClick={() => setPreview(null)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <p style={{ color: 'var(--soft)' }}>{preview.summary}</p>
            <small className="tabular">{t('Vigencia', 'Valid until')}: {preview.valid_until} · {t('Moneda', 'Currency')}: {preview.currency}</small>
            <div className="stack-sm">
              {preview.options.map((opt, idx) => (
                <div key={idx} className="callout" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <strong>{opt.option_name}</strong>
                    <small>{opt.scope}</small>
                  </div>
                  <strong className="tabular">
                    {opt.total_price === null
                      ? t('Por definir', 'TBD')
                      : formatAmount(opt.total_price, preview.currency)}
                  </strong>
                </div>
              ))}
            </div>
            <small>
              {t(
                'El cliente elige una sola alternativa. Los valores no se suman entre sí.',
                'The client chooses a single option. Values are never summed together.',
              )}
            </small>
          </div>
        </div>
      )}

      {/* C3: ShareDocModal (WhatsApp and Email separate; closing never changes status) */}
      {sharingQuote && (
        <div
          className="colibri-backdrop"
          style={{ alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setSharingQuote(null)}
        >
          <div
            className="panel stack-sm"
            role="dialog"
            aria-modal="true"
            aria-label={t('Compartir documento', 'Share document')}
            style={{ width: 'min(620px, 100%)', maxHeight: '90dvh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="title">
              <div>
                <span className="panel-eyebrow">{t('C3 · Sin envío externo real', 'C3 · No real external sending')}</span>
                <h2>{t('Compartir', 'Share')} · {sharingQuote.id}</h2>
              </div>
              <button type="button" className="btn sm" onClick={() => setSharingQuote(null)}><X size={15} /></button>
            </div>
            <label>
              {t('Mensaje para WhatsApp (independiente)', 'WhatsApp message (separate)')}
              <textarea rows={3} value={shareWhatsapp} onChange={(e) => setShareWhatsapp(e.target.value)} />
            </label>
            <label>
              {t('Mensaje para Correo / Resend (independiente)', 'Email message / Resend (separate)')}
              <textarea rows={4} value={shareEmail} onChange={(e) => setShareEmail(e.target.value)} />
            </label>
            <small>
              {t(
                'Cerrar sin confirmar conserva el estado actual. Copiar o abrir app externa nunca marca como enviada automáticamente.',
                'Closing without confirming keeps current status. Copying never auto-marks as sent.',
              )}
            </small>
            <div className="actions">
              <button
                type="button"
                className="btn sm"
                onClick={() => {
                  navigator.clipboard?.writeText(shareWhatsapp).catch(() => {});
                  setNotice(t(`Texto WhatsApp copiado para ${sharingQuote.id} (estado sin cambios).`, `WhatsApp text copied for ${sharingQuote.id} (status unchanged).`));
                }}
              >
                {t('Copiar WhatsApp', 'Copy WhatsApp')}
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={() => {
                  navigator.clipboard?.writeText(shareEmail).catch(() => {});
                  setNotice(t(`Texto correo copiado para ${sharingQuote.id} (estado sin cambios).`, `Email text copied for ${sharingQuote.id} (status unchanged).`));
                }}
              >
                {t('Copiar correo', 'Copy email')}
              </button>
              <button
                type="button"
                className="btn sm primary"
                onClick={() => {
                  setStatus(sharingQuote.id, 'enviada');
                  setSharingQuote(null);
                }}
              >
                {t('Marcar como enviada manualmente', 'Manually mark sent')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* C4: Contract Signature Modal (DocuSeal contract simulation; separate from email signatures) */}
      {signingQuote && (
        <div
          className="colibri-backdrop"
          style={{ alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setSigningQuote(null)}
        >
          <div
            className="panel stack-sm"
            role="dialog"
            aria-modal="true"
            aria-label={t('Firma de contrato', 'Contract signature')}
            style={{ width: 'min(580px, 100%)', maxHeight: '90dvh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="title">
              <div>
                <span className="panel-eyebrow">{t('C4 · Firma de contrato (distinta a firma de correo)', 'C4 · Contract signature (distinct from email signature)')}</span>
                <h2>{signingQuote.id} · {signingQuote.name}</h2>
              </div>
              <button type="button" className="btn sm" onClick={() => setSigningQuote(null)}><X size={15} /></button>
            </div>
            {contracts[signingQuote.id]?.state === 'firmado' ? (
              <div className="callout ok">
                <div className="row-main">
                  <strong>{t('Contrato firmado (bloqueado contra regeneración)', 'Contract signed (locked from regeneration)')}</strong>
                  <small>{t(`Firmado el ${contracts[signingQuote.id].signedAt ?? date()}. Solo lectura.`, `Signed on ${contracts[signingQuote.id].signedAt ?? date()}. Read only.`)}</small>
                </div>
              </div>
            ) : (
              <>
                <div className="dialog-grid-2">
                  <label>
                    {t('Destinatario', 'Recipient')}
                    <input value={signName} onChange={(e) => setSignName(e.target.value)} placeholder="Camila R." />
                  </label>
                  <label>
                    {t('Correo destinatario', 'Recipient email')}
                    <input type="email" value={signEmail} onChange={(e) => setSignEmail(e.target.value)} placeholder="cliente@ejemplo.local" />
                  </label>
                </div>
                <div className="callout">
                  <div className="row-main">
                    <strong>{t('Enlace del cliente (simulado)', 'Client link (simulated)')}</strong>
                    <small>{contracts[signingQuote.id]?.clientLinkPreview ?? `https://firma.ejemplo.local/cliente/${signingQuote.id} (simulado)`}</small>
                  </div>
                </div>
                <div className="callout warn">
                  <div className="row-main">
                    <strong>{t('Enlace interno (NO incluir en el mensaje al cliente)', 'Internal link (DO NOT include in client message)')}</strong>
                    <small>{contracts[signingQuote.id]?.internalLinkPreview ?? `https://admin.ejemplo.local/signatures/${signingQuote.id} (solo interno)`}</small>
                  </div>
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="btn sm primary"
                    onClick={() => {
                      setContracts((prev) => ({
                        ...prev,
                        [signingQuote.id]: {
                          quoteId: signingQuote.id,
                          state: 'pendiente_firma',
                          recipientName: signName.trim() || 'Cliente',
                          recipientEmail: signEmail.trim(),
                          clientLinkPreview: `https://firma.ejemplo.local/cliente/${signingQuote.id} (simulado)`,
                          internalLinkPreview: `https://admin.ejemplo.local/signatures/${signingQuote.id} (solo interno)`,
                          requestedAt: date(),
                        },
                      }));
                      setNotice(t(`Solicitud de firma simulada para ${signingQuote.id} (sin llamar proveedor externo).`, `Signature request simulated for ${signingQuote.id} (no external provider called).`));
                      setSigningQuote(null);
                    }}
                  >
                    {t('Simular envío a firma', 'Simulate signature request')}
                  </button>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => {
                      setContracts((prev) => ({
                        ...prev,
                        [signingQuote.id]: {
                          quoteId: signingQuote.id,
                          state: 'firmado',
                          recipientName: signName.trim() || 'Cliente',
                          recipientEmail: signEmail.trim(),
                          clientLinkPreview: `https://firma.ejemplo.local/cliente/${signingQuote.id} (simulado)`,
                          internalLinkPreview: `https://admin.ejemplo.local/signatures/${signingQuote.id} (solo interno)`,
                          signedAt: date(),
                        },
                      }));
                      setSigningQuote(null);
                    }}
                  >
                    {t('Simular como firmado', 'Simulate signed')}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
