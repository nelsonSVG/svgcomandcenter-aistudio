// Origen: AI Studio · Gemini · 2026-12-27 · clientes editables, oportunidades y cola de follow-ups automáticos (WhatsApp / correo)
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BellRing,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import type { PmProject } from '@/app/admin/board/pm-types';
import { formatCop } from '@/app/admin/finance/lib/financeUi';
import { date, type ClientRecord, type InvoiceRecord, type Opportunity, type QuoteItem } from '@/demo';
import { projectProgress } from '@/lib/workspaceLogic';

export function ClientsView({
  projects,
  tasks,
  quotes,
  clients,
  onChangeClients,
  opportunities,
  onAddOpportunity,
  bills = [],
  canViewFinance = false,
}: {
  projects: Array<PmProject & { client_id?: string | null }>;
  tasks: import('@/app/admin/board/pm-types').PmTask[];
  quotes: QuoteItem[];
  clients: ClientRecord[];
  onChangeClients: (next: ClientRecord[]) => void;
  opportunities: Opportunity[];
  onAddOpportunity: (opp: Opportunity) => void;
  bills?: InvoiceRecord[];
  canViewFinance?: boolean;
}) {
  const { t } = useAdminI18n();
  const today = date();
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'all' | 'clients' | 'opportunities'>('all');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [creatingOpp, setCreatingOpp] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [followUpNotice, setFollowUpNotice] = useState('');

  // Opp form
  const [clientName, setClientName] = useState('');
  const [oppTitle, setOppTitle] = useState('');
  const [oppNote, setOppNote] = useState('');

  const q = search.trim().toLowerCase();
  const visibleClients = clients.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.contactName.toLowerCase().includes(q),
  );
  const visibleOpps = opportunities.filter(
    (o) => !q || o.client_name.toLowerCase().includes(q) || o.title.toLowerCase().includes(q),
  );

  const selectedClient = selectedClientId ? clients.find((c) => c.id === selectedClientId) ?? null : null;

  if (selectedClient) {
    const cliProjects = projects.filter((p) => (p.client_id ? p.client_id === selectedClient.id : false));
    const cliQuotes = quotes.filter((qt) => cliProjects.some((p) => p.id === qt.project));
    const cliBills = canViewFinance ? bills.filter((b) => cliProjects.some((p) => p.id === b.project)) : [];
    return (
      <div className="stack">
        <div className="actions" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <button type="button" className="btn sm" onClick={() => setSelectedClientId(null)}>
            <ArrowLeft size={14} aria-hidden="true" /> {t('Volver a clientes', 'Back to clients')}
          </button>
          <div className="actions">
            <button type="button" className="btn sm" onClick={() => { setEditingClient(selectedClient); setSelectedClientId(null); }}>
              <Pencil size={13} aria-hidden="true" /> {t('Editar cliente', 'Edit client')}
            </button>
            <a href="#quotes" className="btn sm primary">
              {t('Ir a cotizaciones', 'Go to quotes')} <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        <section className="panel stack-sm">
          <span className="panel-eyebrow">{t('Ficha de cliente', 'Client detail')} · {selectedClient.id}</span>
          <h2>{selectedClient.name}</h2>
          <small>{selectedClient.contactName} · {selectedClient.email || t('Sin correo', 'No email')} · {selectedClient.phone || t('Sin teléfono', 'No phone')}</small>
          <div className="callout">
            <BellRing size={15} aria-hidden="true" />
            <div className="row-main">
              <strong>{t('Próximo seguimiento', 'Next follow-up')}: {selectedClient.nextFollowUp}</strong>
              <small>{selectedClient.followUpNote}</small>
            </div>
          </div>
        </section>

        <section className="panel stack-sm">
          <h3>{t(`Proyectos vinculados por ID (${cliProjects.length})`, `Projects linked by ID (${cliProjects.length})`)}</h3>
          {cliProjects.length === 0 ? (
            <small>{t('Aún no hay proyectos enlazados con client_id.', 'No projects linked by client_id yet.')}</small>
          ) : (
            cliProjects.map((p) => {
              const prog = projectProgress(tasks, p.id, today);
              return (
                <a className="row" href={`#projects/${p.id}`} key={p.id}>
                  <div className="row-main">
                    <span className="row-title">{p.name}</span>
                    <small>{p.description}</small>
                  </div>
                  <div className="end tabular">
                    <span>{prog.pct === null ? t('Sin tareas', 'No tasks') : `${prog.done}/${prog.total}`}</span>
                    <small>{prog.pct === null ? '—' : `${prog.pct}%`}</small>
                  </div>
                </a>
              );
            })
          )}
        </section>

        <section className="panel stack-sm">
          <h3>{t(`Cotizaciones (${cliQuotes.length})`, `Quotes (${cliQuotes.length})`)}</h3>
          {cliQuotes.length === 0 ? (
            <small>{t('Sin cotizaciones asociadas todavía.', 'No quotes associated yet.')}</small>
          ) : (
            cliQuotes.map((qt) => (
              <a className="row" href="#quotes" key={qt.id}>
                <div className="row-main">
                  <span className="row-title">{qt.id} · {qt.name}</span>
                  <small>{qt.status} · {qt.currency} · {t('Vigencia', 'Valid until')} {qt.valid_until}</small>
                </div>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))
          )}
        </section>

        {canViewFinance && (
          <section className="panel stack-sm">
            <h3>{t(`Documentos de cobro (${cliBills.length})`, `Billing documents (${cliBills.length})`)}</h3>
            {cliBills.length === 0 ? (
              <small>{t('Sin cuentas de cobro ni facturas emitidas.', 'No billing notes or invoices issued.')}</small>
            ) : (
              cliBills.map((b) => (
                <a className="row" href="#invoices" key={b.id}>
                  <div className="row-main">
                    <span className="row-title">{b.id} · {b.issuer}</span>
                    <small>{t('Vence', 'Due')} {b.due}</small>
                  </div>
                  <div className="end tabular">
                    <strong>{formatCop(b.total - b.paid)} COP</strong>
                    <small>{t('Pendiente', 'Pending')}</small>
                  </div>
                </a>
              ))
            )}
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="stack">
      {followUpNotice && (
        <div className="callout ok" role="status">
          <BellRing size={16} />
          <span>{followUpNotice}</span>
        </div>
      )}

      <div className="filter-bar">
        <label className="search-field">
          <span className="line" style={{ gap: 6 }}>
            <Search size={14} /> {t('Buscar cliente o prospecto', 'Search client or prospect')}
          </span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Ej. Taller Nimbo, Cauce...', 'E.g. Taller Nimbo, Cauce...')} />
        </label>

        <div className="segmented" role="group">
          <button type="button" aria-pressed={view === 'all'} onClick={() => setView('all')}>{t('Todos', 'All')}</button>
          <button type="button" aria-pressed={view === 'clients'} onClick={() => setView('clients')}>{t(`Clientes (${clients.length})`, `Clients (${clients.length})`)}</button>
          <button type="button" aria-pressed={view === 'opportunities'} onClick={() => setView('opportunities')}>{t(`Oportunidades (${opportunities.length})`, `Opportunities (${opportunities.length})`)}</button>
        </div>

        <button type="button" className="btn primary" onClick={() => setCreatingOpp((v) => !v)}>
          <Plus size={15} /> {t('Registrar oportunidad', 'Add opportunity')}
        </button>
      </div>

      {creatingOpp && (
        <form
          className="panel stack-sm"
          onSubmit={(e) => {
            e.preventDefault();
            if (!clientName.trim() || !oppTitle.trim()) return;
            onAddOpportunity({
              id: `op-${Date.now()}`,
              client_name: clientName.trim(),
              title: oppTitle.trim(),
              stage: 'prospecto',
              note: oppNote.trim() || t('Sin factura emitida.', 'No invoice issued.'),
              created_at: today,
            });
            setClientName('');
            setOppTitle('');
            setOppNote('');
            setCreatingOpp(false);
          }}
        >
          <h3>{t('Nueva oportunidad comercial (sin facturar)', 'New commercial opportunity (uninvoiced)')}</h3>
          <div className="dialog-grid-2">
            <label>
              {t('Empresa / cliente', 'Company / client')}
              <input required value={clientName} onChange={(e) => setClientName(e.target.value)} />
            </label>
            <label>
              {t('Título de la oportunidad', 'Opportunity title')}
              <input required value={oppTitle} onChange={(e) => setOppTitle(e.target.value)} />
            </label>
          </div>
          <label>
            {t('Nota', 'Note')}
            <input value={oppNote} onChange={(e) => setOppNote(e.target.value)} />
          </label>
          <div className="actions">
            <button className="btn primary">{t('Guardar oportunidad', 'Save opportunity')}</button>
            <button type="button" className="btn ghost" onClick={() => setCreatingOpp(false)}>{t('Cancelar', 'Cancel')}</button>
          </div>
        </form>
      )}

      {editingClient && (
        <form
          className="panel stack-sm"
          onSubmit={(e) => {
            e.preventDefault();
            onChangeClients(clients.map((c) => (c.id === editingClient.id ? editingClient : c)));
            setEditingClient(null);
            setFollowUpNotice(t('Datos del cliente actualizados en la demo.', 'Client updated in demo.'));
          }}
        >
          <div className="title">
            <h3>{t('Editar cliente', 'Edit client')} · {editingClient.name}</h3>
            <button type="button" className="btn ghost sm" onClick={() => setEditingClient(null)}><X size={14} /></button>
          </div>
          <div className="dialog-grid-2">
            <label>
              {t('Nombre comercial', 'Company name')}
              <input required value={editingClient.name} onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })} />
            </label>
            <label>
              {t('Contacto principal', 'Main contact')}
              <input value={editingClient.contactName} onChange={(e) => setEditingClient({ ...editingClient, contactName: e.target.value })} />
            </label>
            <label>
              {t('Correo', 'Email')}
              <input type="email" value={editingClient.email} onChange={(e) => setEditingClient({ ...editingClient, email: e.target.value })} />
            </label>
            <label>
              {t('WhatsApp / teléfono', 'WhatsApp / phone')}
              <input value={editingClient.phone} onChange={(e) => setEditingClient({ ...editingClient, phone: e.target.value })} />
            </label>
            <label>
              {t('Canal de follow-up', 'Follow-up channel')}
              <select
                value={editingClient.channel}
                onChange={(e) => setEditingClient({ ...editingClient, channel: e.target.value as 'whatsapp' | 'email' })}
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="email">{t('Correo (Resend)', 'Email (Resend)')}</option>
              </select>
            </label>
            <label>
              {t('Próximo follow-up', 'Next follow-up')}
              <input type="date" value={editingClient.nextFollowUp} onChange={(e) => setEditingClient({ ...editingClient, nextFollowUp: e.target.value })} />
            </label>
          </div>
          <label>
            {t('Nota de seguimiento', 'Follow-up note')}
            <input value={editingClient.followUpNote} onChange={(e) => setEditingClient({ ...editingClient, followUpNote: e.target.value })} />
          </label>
          <div className="actions">
            <button className="btn primary">{t('Guardar cambios', 'Save changes')}</button>
            <button type="button" className="btn ghost" onClick={() => setEditingClient(null)}>{t('Cancelar', 'Cancel')}</button>
          </div>
        </form>
      )}

      {(view === 'all' || view === 'clients') &&
        visibleClients.map((cli) => {
          // C1: Emparejar estrictamente por client_id (nunca por coincidencia de texto si existe ID)
          const cliProjects = projects.filter((p) =>
            p.client_id ? p.client_id === cli.id : false,
          );
          const cliQuotes = quotes.filter((qt) => cliProjects.some((p) => p.id === qt.project));
          const dueNow = cli.nextFollowUp <= today;

          return (
            <section className="panel stack-sm" key={cli.id}>
              <div className="panel-head">
                <div>
                  <span className="panel-eyebrow">{t('Cliente activo', 'Active client')}</span>
                  <h2>{cli.name}</h2>
                  <small>{cli.contactName} · {cli.email} · {cli.phone}</small>
                </div>
                <div className="actions">
                  <button type="button" className="btn sm primary" onClick={() => setSelectedClientId(cli.id)}>
                    {t('Ver ficha', 'View detail')}
                  </button>
                  <button type="button" className="btn sm" onClick={() => setEditingClient(cli)}>
                    <Pencil size={13} /> {t('Editar', 'Edit')}
                  </button>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() =>
                      setFollowUpNotice(
                        t(
                          `Recordatorio de follow-up preparado para ${cli.name} vía ${cli.channel === 'whatsapp' ? 'WhatsApp API' : 'Resend'} (sin envío real).`,
                          `Follow-up reminder queued for ${cli.name} via ${cli.channel === 'whatsapp' ? 'WhatsApp API' : 'Resend'} (no real sending).`,
                        ),
                      )
                    }
                  >
                    {cli.channel === 'whatsapp' ? <MessageCircle size={13} /> : <Mail size={13} />}
                    {t('Simular follow-up', 'Simulate follow-up')}
                  </button>
                  <a className="btn sm" href="#quotes">
                    {t(`Cotizaciones (${cliQuotes.length})`, `Quotes (${cliQuotes.length})`)} <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>

              <div className={`callout ${dueNow ? 'warn' : ''}`}>
                <BellRing size={15} />
                <div className="row-main">
                  <strong>{t('Próximo seguimiento', 'Next follow-up')}: {cli.nextFollowUp} {dueNow ? `· ${t('Hoy / Pendiente', 'Due now')}` : ''}</strong>
                  <small>{cli.followUpNote}</small>
                </div>
              </div>

              {cliProjects.map((p) => {
                const prog = projectProgress(tasks, p.id, today);
                return (
                  <a className="row" href={`#projects/${p.id}`} key={p.id}>
                    <div className="row-main">
                      <span className="row-title">{p.name}</span>
                      <small>{p.description}</small>
                    </div>
                    <div className="end tabular">
                      <span>{prog.pct === null ? t('Sin tareas', 'No tasks') : `${prog.done}/${prog.total}`}</span>
                      <small>{prog.pct === null ? '—' : `${prog.pct}%`}</small>
                    </div>
                  </a>
                );
              })}
            </section>
          );
        })}

      {(view === 'all' || view === 'opportunities') && (
        <section className="panel stack-sm">
          <div className="panel-head">
            <div>
              <h2>{t('Oportunidades en embudo', 'Pipeline opportunities')}</h2>
              <small>{t('Registrar una oportunidad nunca emite factura ni genera ingreso.', 'Adding an opportunity never issues an invoice or revenue.')}</small>
            </div>
          </div>
          {visibleOpps.length === 0 ? (
            <small>{t('No hay oportunidades que coincidan.', 'No matching opportunities.')}</small>
          ) : (
            visibleOpps.map((o) => {
              const alreadyClient = clients.some((c) => c.name.toLowerCase() === o.client_name.toLowerCase());
              return (
                <div key={o.id} className="row">
                  <div className="row-main">
                    <span className="row-title">{o.client_name} · {o.title}</span>
                    <small>{o.note}</small>
                  </div>
                  <div className="actions" style={{ alignItems: 'center' }}>
                    <span className="tag-chip info">{o.stage}</span>
                    {!alreadyClient && (
                      <button
                        type="button"
                        className="btn sm"
                        onClick={() => {
                          const newCli: ClientRecord = {
                            id: `cli-${Date.now()}`,
                            name: o.client_name,
                            contactName: t('Por definir', 'TBD'),
                            email: '',
                            phone: '',
                            channel: 'whatsapp',
                            nextFollowUp: date(2),
                            followUpNote: o.title,
                            status: 'seguimiento',
                          };
                          onChangeClients([newCli, ...clients]);
                          setFollowUpNotice(
                            t(
                              `Prospecto "${o.client_name}" registrado como cliente (sin emitir factura ni proyecto público).`,
                              `Prospect "${o.client_name}" promoted to client (no invoice or public portfolio item created).`,
                            ),
                          );
                        }}
                      >
                        {t('Pasar a cliente', 'Promote to client')}
                      </button>
                    )}
                    <a href="#quotes" className="btn sm ghost">
                      {t('Cotizar', 'Quote')} <ArrowUpRight size={13} />
                    </a>
                    <small className="tabular">{o.created_at}</small>
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}
    </div>
  );
}
