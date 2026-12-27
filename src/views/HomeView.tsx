// Origen: AI Studio · Gemini · 2026-12-27 · vista Inicio priorizada con barra de salud financiera y mini gráfica Recharts
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Clock,
  FolderKanban,
  Lock,
  Plus,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { useAdminI18n } from '@/app/admin/adminI18n';
import { STATUS_EN, STATUS_LABEL, type PmMeeting, type PmMilestone, type PmProject, type PmTask } from '@/app/admin/board/pm-types';
import { formatCop } from '@/app/admin/finance/lib/financeUi';
import type { FinanceEntry } from '@/lib/financeTypes';
import { date, members, type Profile, type Work } from '@/demo';
import {
  accountBalanceCop,
  buildHealthPulseSeries,
  computeFinancialHealth,
  invoicesTotals,
  isTaskBlocked,
  isTaskOverdue,
  isTaskUnassigned,
  pendingReimbursementEntries,
  plural,
  projectProgress,
  sortTasksByIntervention,
  unconvertedEntries,
  type InvoiceLike,
} from '@/lib/workspaceLogic';

type HomeFilter = 'mine' | 'team' | 'blocked' | 'overdue' | 'unassigned';

export function HomeView({
  person,
  work,
  projects,
  milestones,
  meetings,
  bills,
  liveEntries,
  onOpenTask,
  onNewTask,
  onOpenColibri,
}: {
  person: Profile;
  work: Work;
  projects: PmProject[];
  milestones: PmMilestone[];
  meetings: PmMeeting[];
  bills: InvoiceLike[];
  liveEntries: FinanceEntry[];
  onOpenTask: (task: PmTask) => void;
  onNewTask: (projectId?: string) => void;
  onOpenColibri: () => void;
}) {
  const { t, lang } = useAdminI18n();
  const [filter, setFilter] = useState<HomeFilter>('mine');
  const today = date();
  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const memberMap = new Map(members.map((m) => [m.id, m]));

  const openTasks = work.tasks.filter((task) => task.status !== 'hecho');
  const mine = sortTasksByIntervention(openTasks.filter((task) => task.assignee_ids.includes(person.id)), today);
  const blocked = sortTasksByIntervention(openTasks.filter(isTaskBlocked), today);
  const overdue = sortTasksByIntervention(openTasks.filter((task) => isTaskOverdue(task, today)), today);
  const unassigned = sortTasksByIntervention(openTasks.filter(isTaskUnassigned), today);
  const team = sortTasksByIntervention(openTasks, today);

  const visibleTasks =
    filter === 'mine' ? mine : filter === 'blocked' ? blocked : filter === 'overdue' ? overdue : filter === 'unassigned' ? unassigned : team;

  const invTotals = invoicesTotals(bills, today);
  const acct = accountBalanceCop(bills, liveEntries, 'main');
  const missingFx = unconvertedEntries(liveEntries);
  const pendingReimb = pendingReimbursementEntries(liveEntries);
  const health = computeFinancialHealth(bills, liveEntries, today);

  const pulseData = buildHealthPulseSeries(health.score);
  const pulseColor = health.tone === 'ok' ? '#1f6bff' : '#ff5c00';
  const cashCurve = [
    { name: t('Cobrado', 'Paid'), val: invTotals.collected },
    { name: t('Pend.', 'Due'), val: invTotals.outstanding },
    { name: t('Egresos', 'Out'), val: acct.outflows },
  ];

  const upcomingMeetings = [...meetings].filter((m) => m.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const sortedMilestones = [...milestones].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="stack">
      <section className="attention-strip" aria-label={t('Resumen de atención', 'Attention summary')}>
        <button type="button" className={`attention-item ${blocked.length > 0 ? 'has-danger' : ''}`} onClick={() => setFilter('blocked')}>
          <span className="panel-eyebrow line"><Lock size={14} /> {t('Bloqueadas', 'Blocked')}</span>
          <strong className="tabular">{blocked.length}</strong>
          <small>{blocked.length > 0 ? t('Requieren desbloqueo', 'Need unblocking') : t('Sin bloqueos activos', 'No active blockers')}</small>
        </button>

        <button type="button" className={`attention-item ${overdue.length > 0 ? 'has-alert' : ''}`} onClick={() => setFilter('overdue')}>
          <span className="panel-eyebrow line"><Clock size={14} /> {t('Vencidas', 'Overdue')}</span>
          <strong className="tabular">{overdue.length}</strong>
          <small>{overdue.length > 0 ? t('Fecha superada', 'Past due date') : t('Todo al día', 'All on schedule')}</small>
        </button>

        <button type="button" className={`attention-item ${unassigned.length > 0 ? 'has-alert' : ''}`} onClick={() => setFilter('unassigned')}>
          <span className="panel-eyebrow">{t('Sin responsable', 'Unassigned')}</span>
          <strong className="tabular">{unassigned.length}</strong>
          <small>{unassigned.length > 0 ? t('Asignar responsable', 'Assign an owner') : t('Todo asignado', 'All assigned')}</small>
        </button>

        {person.finance && (
          <a href="#invoices" className={`attention-item ${invTotals.overdueCount > 0 ? 'has-alert' : ''}`}>
            <span className="panel-eyebrow">{t('Por cobrar · COP', 'Receivables · COP')}</span>
            <strong className="tabular">{formatCop(invTotals.outstanding)}</strong>
            <small>{invTotals.overdueCount > 0 ? t(plural(invTotals.overdueCount, 'factura vencida', 'facturas vencidas'), plural(invTotals.overdueCount, 'overdue invoice', 'overdue invoices')) : t('Al día en cartera', 'Current')}</small>
          </a>
        )}
      </section>

      {person.finance && (
        <div className="health-bar">
          <div className={`health-score ${health.tone === 'ok' ? 'state-ok' : health.tone === 'warn' ? 'state-warn' : 'state-danger'}`}>
            {health.score}/100
          </div>
          <div style={{ width: 120, height: 42, flexShrink: 0 }} aria-hidden="true">
            <ResponsiveContainer>
              <AreaChart data={pulseData} margin={{ top: 3, right: 3, left: 3, bottom: 3 }}>
                <defs>
                  <linearGradient id="homePulseGrad" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#homePulseGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="row-main" style={{ gap: 5 }}>
            <div className="title">
              <strong>
                {t('Salud económica', 'Financial health')} ·{' '}
                <span className={health.tone === 'ok' ? 'state-ok' : health.tone === 'warn' ? 'state-warn' : 'state-danger'}>
                  {t(health.labelEs, health.labelEn)}
                </span>
              </strong>
              <a href="#finance" className="textlink">{t('Abrir gráficas', 'Open charts')} <ArrowUpRight size={13} /></a>
            </div>
            <div className="progress-track">
              <div className={`progress-fill ${health.tone}`} style={{ width: `${health.score}%` }} />
            </div>
          </div>
        </div>
      )}

      {person.finance && (missingFx.length > 0 || pendingReimb.length > 0 || work.proposal?.state === 'pending') && (
        <div className="callout warn" role="note">
          <AlertTriangle size={17} style={{ marginTop: 2 }} />
          <div className="row-main">
            <strong>{t('Revisión financiera pendiente', 'Pending finance review')}</strong>
            <div className="row-meta" style={{ gap: '8px 12px', marginTop: 4 }}>
              {missingFx.length > 0 && (
                <a className="textlink" href="#entries">{t(plural(missingFx.length, 'movimiento sin conversión', 'movimientos sin conversión'), plural(missingFx.length, 'unconverted entry', 'unconverted entries'))}</a>
              )}
              {missingFx.length > 0 && pendingReimb.length > 0 && <span aria-hidden="true">·</span>}
              {pendingReimb.length > 0 && (
                <a className="textlink" href="#team">{t(plural(pendingReimb.length, 'reembolso por revisar', 'reembolsos por revisar'), plural(pendingReimb.length, 'reimbursement to review', 'reimbursements to review'))}</a>
              )}
              {work.proposal?.state === 'pending' && (
                <button type="button" className="btn sm lime" onClick={onOpenColibri}>{t('Revisar propuesta de Colibrí', 'Review Colibrí proposal')}</button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="split">
        <div className="stack">
          <section className="panel stack-sm">
            <div className="panel-head">
              <div>
                <h2 className="tabular">
                  {filter === 'mine' ? t(`Mis tareas · ${mine.length}`, `My tasks · ${mine.length}`)
                    : filter === 'team' ? t(`Equipo · ${team.length}`, `Team · ${team.length}`)
                    : filter === 'blocked' ? t(`Bloqueadas · ${blocked.length}`, `Blocked · ${blocked.length}`)
                    : filter === 'overdue' ? t(`Vencidas · ${overdue.length}`, `Overdue · ${overdue.length}`)
                    : t(`Sin responsable · ${unassigned.length}`, `Unassigned · ${unassigned.length}`)}
                </h2>
                <small>{t('Ordenadas por necesidad de intervención y fecha.', 'Sorted by urgency and due date.')}</small>
              </div>
              <a className="btn sm" href="#calendar"><CalendarDays size={15} /> {t('Calendario', 'Calendar')}</a>
            </div>

            <div className="segmented" role="group" aria-label={t('Filtrar tareas', 'Filter tasks')}>
              {([['mine', t('Mías', 'Mine'), mine.length], ['team', t('Equipo', 'Team'), team.length], ['blocked', t('Bloqueadas', 'Blocked'), blocked.length], ['overdue', t('Vencidas', 'Overdue'), overdue.length], ['unassigned', t('Sin resp.', 'Unassigned'), unassigned.length]] as const).map(([key, lbl, count]) => (
                <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{lbl} ({count})</button>
              ))}
            </div>

            {visibleTasks.length > 0 ? (
              <div>
                {visibleTasks.map((task) => {
                  const proj = task.project_id ? projectMap.get(task.project_id) : undefined;
                  const ownerNames = task.assignee_ids.map((id) => memberMap.get(id)?.name).filter(Boolean).join(', ');
                  const late = isTaskOverdue(task, today);
                  const isBlk = isTaskBlocked(task);
                  return (
                    <button key={task.id} type="button" className="row" onClick={() => onOpenTask(task)}>
                      <div className="row-main">
                        <span className="row-title">{task.title}</span>
                        <span className="row-meta">
                          <span>{proj?.name ?? t('Sin proyecto', 'No project')}</span>
                          <span aria-hidden="true">·</span>
                          <span>{ownerNames || t('Sin responsable', 'Unassigned')}</span>
                          {task.blocked_by && (<><span aria-hidden="true">·</span><span className="state-danger">{task.blocked_by}</span></>)}
                        </span>
                      </div>
                      <div className="end">
                        <span className={isBlk ? 'state-danger' : late ? 'state-warn' : ''}>{lang === 'es' ? STATUS_LABEL[task.status] : STATUS_EN[task.status]}</span>
                        <small className={late ? 'late tabular' : 'tabular'}>{task.due === today ? t('Hoy', 'Today') : task.due ?? t('Sin fecha', 'No date')}{late ? ` · ${t('Vencida', 'Overdue')}` : ''}</small>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <h3>{t('Nada pendiente en esta vista', 'Nothing pending here')}</h3>
                <button type="button" className="btn sm primary" onClick={() => onNewTask()}><Plus size={15} /> {t('Nueva tarea', 'New task')}</button>
              </div>
            )}
          </section>

          <div className="split-even">
            <section className="panel stack-sm">
              <div className="panel-head" style={{ alignItems: 'baseline', flexWrap: 'nowrap' }}>
                <h2>{t('Próximos hitos', 'Next milestones')}</h2>
                <a className="textlink" href="#calendar" style={{ whiteSpace: 'nowrap' }}>{t('Agenda', 'Agenda')}</a>
              </div>
              {sortedMilestones.map((m) => (
                <a key={m.id} className="row" href={`#projects/${m.project_id}`}>
                  <div className="row-main">
                    <span className="row-title">{m.title}</span>
                    <span className="row-meta">{projectMap.get(m.project_id ?? '')?.name}</span>
                  </div>
                  <small className="tabular">{m.date}</small>
                </a>
              ))}
            </section>
            <section className="panel stack-sm">
              <div className="panel-head" style={{ alignItems: 'baseline', flexWrap: 'nowrap' }}>
                <h2>{t('Próximas reuniones', 'Upcoming meetings')}</h2>
                <a className="textlink" href="#projects" style={{ whiteSpace: 'nowrap' }}>{t('Proyectos', 'Projects')}</a>
              </div>
              {upcomingMeetings.map((mt) => (
                <a key={mt.id} className="row" href={`#projects/${mt.project_id}`}>
                  <div className="row-main">
                    <span className="row-title">{mt.title}</span>
                    <span className="row-meta">{projectMap.get(mt.project_id ?? '')?.name}</span>
                  </div>
                  <small className="tabular">{mt.date}</small>
                </a>
              ))}
            </section>
          </div>
        </div>

        <div className="stack">
          {person.finance && (
            <section className="panel stack-sm">
              <div className="panel-head">
                <div>
                  <span className="panel-eyebrow">{t('Caja y cartera · COP', 'Cash & receivables · COP')}</span>
                  <h2>{t('Pulso financiero', 'Financial pulse')}</h2>
                </div>
                <a className="textlink" href="#finance">{t('Ver todo', 'See all')} <ArrowUpRight size={13} /></a>
              </div>
              <div style={{ width: '100%', height: 132 }}>
                <ResponsiveContainer>
                  <AreaChart data={cashCurve} margin={{ top: 8, right: 16, left: 16, bottom: 2 }}>
                    <defs>
                      <linearGradient id="homeCurveGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1f6bff" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#ff5c00" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="name"
                      interval={0}
                      padding={{ left: 16, right: 16 }}
                      stroke="var(--mute)"
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(v: unknown) => `${formatCop(Number(v ?? 0))} COP`}
                      contentStyle={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--txt)' }}
                    />
                    <Area
                      isAnimationActive={false}
                      type="monotone"
                      dataKey="val"
                      stroke="#1f6bff"
                      strokeWidth={3}
                      fill="url(#homeCurveGrad)"
                      dot={{ r: 4, fill: '#1f6bff', strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: '#ff5c00' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <a className="row" href="#accounts">
                <div className="row-main"><span className="row-title">{t('Disponible en caja', 'Available cash')}</span><small>{t('Caja de prueba · COP', 'Test account · COP')}</small></div>
                <strong className="tabular">{formatCop(acct.balance)} COP</strong>
              </a>
              <a className="row" href="#invoices">
                <div className="row-main"><span className="row-title">{t('Pendiente de cobro', 'Outstanding')}</span><small>{t('Facturas emitidas menos abonos', 'Issued minus payments')}</small></div>
                <strong className="tabular">{formatCop(invTotals.outstanding)} COP</strong>
              </a>
            </section>
          )}

          <section className="panel stack-sm">
            <div className="panel-head">
              <h2>{t('Proyectos activos', 'Active projects')}</h2>
              <a className="textlink" href="#projects"><FolderKanban size={14} /> {t('Todos', 'All')}</a>
            </div>
            {projects.map((p) => {
              const prog = projectProgress(work.tasks, p.id, today);
              return (
                <a className="row" key={p.id} href={`#projects/${p.id}`}>
                  <div className="row-main">
                    <span className="row-title">{p.name}</span>
                    <span className="row-meta">
                      <span>{p.client_name}</span>
                      {prog.blocked > 0 && (<><span aria-hidden="true">·</span><span className="state-danger">{t(plural(prog.blocked, 'bloqueada', 'bloqueadas'), `${prog.blocked} blocked`)}</span></>)}
                    </span>
                  </div>
                  <div className="end tabular">
                    <span className="line" style={{ gap: 4 }}>{prog.pct === null ? t('Sin tareas', 'No tasks') : `${prog.done}/${prog.total}`}<ChevronRight size={15} /></span>
                    <small>{prog.pct === null ? '—' : `${prog.pct}%`}</small>
                  </div>
                </a>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}
