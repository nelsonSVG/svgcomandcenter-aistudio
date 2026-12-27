// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690
import { useState } from 'react';
import { useAdminI18n } from './app/admin/adminI18n';
import { entries, date, invoices, members, payment, projects } from './demo';
import { formatCop } from './app/admin/finance/lib/financeUi';
import { summarizeEntries } from './lib/financeTypes';
import FinanceTable from './app/admin/finance/components/FinanceTable';
import ExpenseBreakdown from './app/admin/finance/components/ExpenseBreakdown';
import FinanceKpis from './app/admin/finance/components/FinanceKpis';

const names = new Map(members.map((m) => [m.id, m.name]));
export function Finance({
  route,
  bills,
  change,
}: {
  route: string;
  bills: typeof invoices;
  change: (b: typeof invoices) => void;
}) {
  const { t } = useAdminI18n();
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('');
  const account = t('Caja de prueba', 'Test account');
  const paid = bills.reduce((a, b) => a + b.paid, 0);
  const out = entries
    .filter((e) => e.account_id === 'main')
    .reduce((a, e) => a + (e.amount_cop ?? 0), 0);
  const visible = entries.filter(
    (e) => (!filter || e.project_id === filter) && (route !== 'team' || e.kind === 'pago_equipo'),
  );
  if (route === 'accounts')
    return (
      <section className="panel stack">
        <h2>{account} · COP</h2>
        <small>
          {t(
            'Saldo inicial de la simulación: $0. Solo movimientos asignados a esta cuenta.',
            'Initial balance: $0. Only assigned entries are included.',
          )}
        </small>
        <a className="row" href="#invoices">
          {t('Cobrado', 'Collected')}
          <strong>{formatCop(paid)}</strong>
        </a>
        {entries
          .filter((e) => e.account_id === 'main')
          .map((e) => (
            <div key={e.id} className="row">
              {e.concept}
              <span>- {formatCop(e.amount)}</span>
            </div>
          ))}
        <div className="row">
          {t('Saldo', 'Balance')}
          <strong>{formatCop(paid - out)}</strong>
        </div>
      </section>
    );
  if (route === 'invoices')
    return (
      <section className="panel stack">
        <p role="status">
          {message ||
            t(
              'Los abonos de prueba entran en Caja de prueba, en pesos colombianos.',
              'Test payments go into Test account, in Colombian pesos.',
            )}
        </p>
        {bills.map((b) => (
          <div key={b.id} className="row">
            <div>
              <a href={`#projects/${b.project}/finance`}>
                {projects.find((p) => p.id === b.project)?.name} · {b.id}
              </a>
              <small>
                {b.total === b.paid
                  ? t('Pagada', 'Paid')
                  : b.due < date()
                    ? t('Vencida', 'Overdue')
                    : t('Pendiente', 'Pending')}{' '}
                · {b.due}
              </small>
              <small>
                {formatCop(b.paid)} / {formatCop(b.total)} COP
              </small>
            </div>
            {b.total > b.paid && (
              <form
                className="actions"
                onSubmit={(e) => {
                  e.preventDefault();
                  const next = payment(b, Number(new FormData(e.currentTarget).get('amount')));
                  if (!next) {
                    setMessage(t('Verifica el importe.', 'Check amount.'));
                    return;
                  }
                  change(bills.map((old) => (old.id === b.id ? next : old)));
                  e.currentTarget.reset();
                  setMessage(
                    `${b.id} · ${t('Abono simulado. Saldo:', 'Simulated payment. Balance:')} ${formatCop(next.total - next.paid)} COP`,
                  );
                }}
              >
                <label>
                  {t('Abono COP', 'Payment COP')}
                  <input
                    aria-label={`COP ${b.id}`}
                    name="amount"
                    type="number"
                    min="1"
                    max={b.total - b.paid}
                    step="1"
                    required
                    placeholder={String(b.total - b.paid)}
                  />
                </label>
                <button className="btn primary">{t('Simular abono', 'Simulate payment')}</button>
              </form>
            )}
          </div>
        ))}
      </section>
    );
  if (route === 'finance')
    return (
      <div className="stack">
        <a className="panel stack" href="#invoices">
          <h2>{t('Cobrado por documento', 'Collected by invoice')} · COP</h2>
          {bills.map((b) => (
            <div key={b.id} className="bar">
              <span>{b.id}</span>
              <progress value={b.paid} max={b.total} aria-label={b.id} />
              <span>
                {formatCop(b.paid)} / {formatCop(b.total)}
              </span>
            </div>
          ))}
        </a>
        <FinanceKpis summary={summarizeEntries(entries)} netReceivedLabel={`${formatCop(paid)} COP`} />
        <a className="textlink" href="#entries">
          {t('Revisar movimientos', 'Review entries')}
        </a>
      </div>
    );
  return (
    <div className="stack">
      {route === 'entries' && (
        <label>
          {t('Filtrar por proyecto', 'Filter by project')}
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">{t('Todos', 'All')}</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <FinanceTable
        entries={visible}
        projects={projects}
        membersById={names}
        accountsById={new Map([['main', account]])}
        loading={false}
        error={null}
        onNew={() => setFilter('')}
        onRetry={() => setFilter('')}
      />
      <ExpenseBreakdown entries={visible} members={names} />
    </div>
  );
}
