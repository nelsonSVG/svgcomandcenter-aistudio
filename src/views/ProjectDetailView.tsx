// Origen: AI Studio · Gemini · 2026-12-27 · ficha unificada de proyecto con resumen ejecutivo, memoria persistente y flujo real de SVG Visual
import { ArrowUpRight, Check, Lock, Plus, Wrench } from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import {
  STATUS_EN,
  STATUS_LABEL,
  type PmMeeting,
  type PmMilestone,
  type PmProject,
  type PmTask,
} from '@/app/admin/board/pm-types';
import { formatCop } from '@/app/admin/finance/lib/financeUi';
import {
  PROJECT_SECTIONS,
  SECTION_LABELS,
  resolveSection,
  type ProjectSection,
} from '@/app/admin/projects/lib/projectSheet';
import {
  date,
  entries,
  members,
  type Profile,
  type ProjectMemory,
  type ProjectWorkflowStage,
  type QuoteItem,
} from '@/demo';
import {
  invoiceStatus,
  isTaskBlocked,
  isTaskOverdue,
  projectProgress,
  sortTasksByIntervention,
  type InvoiceLike,
} from '@/lib/workspaceLogic';

const WORKFLOW_STEPS: Array<{ id: ProjectWorkflowStage; es: string; en: string }> = [
  { id: 'brief_audio', es: 'Audio / WhatsApp', en: 'Audio / WhatsApp' },
  { id: 'prototype', es: 'Prototipo AI Studio', en: 'AI Studio prototype' },
  { id: 'quoted', es: 'Cotización', en: 'Quote' },
  { id: 'active', es: 'En ejecución', en: 'In delivery' },
  { id: 'delivered', es: 'Entregado', en: 'Delivered' },
];

export function ProjectDetailView({
  project,
  section,
  person,
  tasks,
  milestones,
  meetings,
  quotes,
  bills,
  memory,
  onUpdateMemory,
  onOpenTask,
  onNewTask,
  onOpenColibri,
}: {
  project: PmProject;
  section: ProjectSection;
  person: Profile;
  tasks: PmTask[];
  milestones: PmMilestone[];
  meetings: PmMeeting[];
  quotes: QuoteItem[];
  bills: InvoiceLike[];
  memory: ProjectMemory;
  onUpdateMemory: (next: ProjectMemory) => void;
  onOpenTask: (task: PmTask) => void;
  onNewTask: (projectId: string) => void;
  onOpenColibri: () => void;
}) {
  const { t, lang } = useAdminI18n();
  const today = date();
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const projectTasks = sortTasksByIntervention(
    tasks.filter((row) => row.project_id === project.id),
    today,
  );
  const prog = projectProgress(tasks, project.id, today);
  const projectMilestones = milestones
    .filter((m) => m.project_id === project.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  const projectMeetings = meetings
    .filter((m) => m.project_id === project.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  const projectQuotes = quotes.filter((q) => q.project === project.id);
  const projectBills = bills.filter((b) => b.project === project.id);
  const projectEntries = entries.filter((e) => e.archived_at === null && e.project_id === project.id);
  const pendingBalance = projectBills.reduce((sum, b) => sum + Math.max(0, b.total - b.paid), 0);

  const nextTask = projectTasks.find((task) => task.status !== 'hecho');
  const blockedTasks = projectTasks.filter(isTaskBlocked);
  const primaryOwners = Array.from(
    new Set(projectTasks.flatMap((task) => task.assignee_ids)),
  )
    .map((id) => memberMap.get(id)?.name)
    .filter(Boolean);

  const currentStageIndex = Math.max(
    0,
    WORKFLOW_STEPS.findIndex((step) => step.id === memory.workflowStage),
  );

  const accent = project.color || '#1f6bff';

  return (
    <div className="stack">
      <div className="line" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <a href="#projects" className="textlink" style={{ fontSize: 13 }}>
          ← {t('Todos los proyectos', 'All projects')}
        </a>
        <span className="tag-chip" style={{ background: `${accent}1a`, color: accent, border: `1px solid ${accent}44` }}>
          {project.client_name} · {project.stage.toUpperCase()}
        </span>
      </div>
      <section className="panel stack-sm" style={{ borderTop: `5px solid ${accent}` }}>
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div className="stack-sm" style={{ gap: 4 }}>
            <span className="panel-eyebrow line" style={{ gap: 7, color: accent }}>
              <span className="proj-card-dot" style={{ width: 9, height: 9, background: accent }} />
              {project.client_name} · {project.stage.toUpperCase()}
            </span>
            <p style={{ fontSize: 14.5, color: 'var(--soft)' }}>{project.description}</p>
          </div>
          <div className="actions">
            {person.finance && (
              <button type="button" className="btn sm lime" onClick={onOpenColibri}>
                {t('Consultar Colibrí', 'Ask Colibrí')}
              </button>
            )}
            <button
              type="button"
              className="btn sm primary"
              style={{ background: accent, borderColor: accent }}
              onClick={() => onNewTask(project.id)}
            >
              <Plus size={14} aria-hidden="true" />
              {t('Nueva tarea', 'New task')}
            </button>
          </div>
        </div>

        <div className="workflow-stepper" role="group" aria-label={t('Flujo real del proyecto', 'Project real workflow')}>
          {WORKFLOW_STEPS.map((step, idx) => {
            const isDone = idx < currentStageIndex;
            const isActive = idx === currentStageIndex;
            return (
              <button
                key={step.id}
                type="button"
                className={`workflow-step${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                aria-pressed={isActive}
                onClick={() => onUpdateMemory({ ...memory, workflowStage: step.id })}
              >
                <span className="workflow-step-dot" aria-hidden="true">
                  {isDone ? <Check size={12} /> : idx + 1}
                </span>
                <span>{lang === 'es' ? step.es : step.en}</span>
              </button>
            );
          })}
        </div>

        <div className="kpi-grid-4" style={{ marginTop: 6 }}>
          <div>
            <small>{t('Avance real', 'Real progress')}</small>
            <strong className="tabular" style={{ fontSize: 18, color: accent }}>
              {prog.pct === null ? t('Sin tareas', 'No tasks') : `${prog.pct}% (${prog.done}/${prog.total})`}
            </strong>
            {prog.pct !== null && (
              <div className="progress-track" style={{ marginTop: 6 }}>
                <div className="progress-fill" style={{ width: `${prog.pct}%`, background: accent }} />
              </div>
            )}
          </div>
          <div>
            <small>{t('Obstáculo actual', 'Current blocker')}</small>
            <strong className={blockedTasks.length > 0 ? 'state-danger' : ''} style={{ fontSize: 14 }}>
              {blockedTasks.length > 0
                ? blockedTasks[0].blocked_by || blockedTasks[0].title
                : t('Sin bloqueos', 'No blockers')}
            </strong>
          </div>
          <div>
            <small>{t('Equipo asignado', 'Assigned team')}</small>
            <strong style={{ fontSize: 14 }}>
              {primaryOwners.length > 0 ? primaryOwners.join(', ') : t('Sin asignar', 'Unassigned')}
            </strong>
          </div>
          <div>
            <small>{t('Próxima entrega / hito', 'Next delivery / milestone')}</small>
            <strong className="tabular" style={{ fontSize: 14 }}>
              {projectMilestones[0]
                ? `${projectMilestones[0].title} · ${projectMilestones[0].date}`
                : t('Sin hitos', 'No milestones')}
            </strong>
          </div>
        </div>

        {nextTask && (
          <div className="callout" style={{ marginTop: 4 }}>
            <div className="row-main">
              <small>{t('Siguiente paso recomendado', 'Recommended next step')}</small>
              <strong>{nextTask.title}</strong>
            </div>
            <button type="button" className="btn sm" onClick={() => onOpenTask(nextTask)}>
              {t('Abrir tarea', 'Open task')}
            </button>
          </div>
        )}
      </section>

      <nav className="tab-strip" aria-label={t('Secciones del proyecto', 'Project sections')}>
        {PROJECT_SECTIONS.filter((s) => resolveSection(s, person.finance) === s).map((s) => (
          <a
            key={s}
            className="tab-btn"
            aria-current={s === section ? 'page' : undefined}
            href={`#projects/${project.id}/${s}`}
          >
            {SECTION_LABELS[s][lang]}
          </a>
        ))}
      </nav>

      <section className="panel stack-sm">
        {section === 'summary' && (
          <>
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h2>{t('Brief y memoria del proyecto', 'Project brief & memory')}</h2>
                <small>
                  {t(
                    'Contexto vivo de reuniones, audio, WhatsApp, prototipo en AI Studio y acuerdos de mantenimiento.',
                    'Living context from meetings, audio, WhatsApp, AI Studio prototype, and maintenance terms.',
                  )}
                </small>
              </div>
              <span className={`tag-chip ${memory.maintenance ? 'info' : ''}`}>
                <Wrench size={12} aria-hidden="true" />
                {memory.maintenance
                  ? t('Con mantenimiento', 'Maintenance active')
                  : t('Sin mantenimiento', 'No maintenance')}
              </span>
            </div>

            <div className="dialog-grid-2">
              <label>
                {t('Lo que pidió el cliente (reunión / audio / WhatsApp)', 'What the client asked (meeting / audio / WhatsApp)')}
                <textarea
                  rows={3}
                  value={memory.clientNotes}
                  onChange={(e) => onUpdateMemory({ ...memory, clientNotes: e.target.value })}
                />
              </label>
              <label>
                {t('Preguntas abiertas o riesgos', 'Open questions or risks')}
                <textarea
                  rows={3}
                  value={memory.openQuestions}
                  onChange={(e) => onUpdateMemory({ ...memory, openQuestions: e.target.value })}
                />
              </label>
              <label>
                {t('Prototipo / enlace de AI Studio', 'Prototype / AI Studio link')}
                <input
                  value={memory.prototypeUrl}
                  onChange={(e) => onUpdateMemory({ ...memory, prototypeUrl: e.target.value })}
                />
              </label>
              <label>
                {t('Dónde están los archivos y assets', 'Assets & files location')}
                <input
                  value={memory.assetsLocation}
                  onChange={(e) => onUpdateMemory({ ...memory, assetsLocation: e.target.value })}
                />
              </label>
              <label>
                {t('Fechas clave del proyecto', 'Key project dates')}
                <input
                  value={memory.keyDates}
                  onChange={(e) => onUpdateMemory({ ...memory, keyDates: e.target.value })}
                />
              </label>
              <label>
                {t('Nota de mantenimiento', 'Maintenance note')}
                <input
                  value={memory.maintenanceNote}
                  onChange={(e) => onUpdateMemory({ ...memory, maintenanceNote: e.target.value })}
                />
              </label>
            </div>

            <div className="actions" style={{ justifyContent: 'space-between', paddingTop: 4 }}>
              <label className="line" style={{ gap: 8, cursor: 'pointer', fontWeight: 500 }}>
                <input
                  type="checkbox"
                  style={{ minHeight: 'auto', width: 16, height: 16 }}
                  checked={memory.maintenance}
                  onChange={(e) => onUpdateMemory({ ...memory, maintenance: e.target.checked })}
                />
                <span>{t('Proyecto con mantenimiento recurrente', 'Recurring maintenance project')}</span>
              </label>
              {person.finance && (
                <a className="textlink" href="#invoices">
                  {pendingBalance > 0
                    ? t(`Cobros pendientes: ${formatCop(pendingBalance)} COP`, `Pending receivables: ${formatCop(pendingBalance)} COP`)
                    : t('Sin cobros pendientes', 'No pending receivables')}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>

            {projectMilestones.length > 0 && (
              <div className="stack-sm" style={{ marginTop: 8 }}>
                <h3>{t('Hitos del proyecto', 'Project milestones')}</h3>
                {projectMilestones.map((m) => (
                  <div className="row" key={m.id}>
                    <div className="row-main">
                      <span className="row-title">{m.title}</span>
                      {m.note && <small>{m.note}</small>}
                    </div>
                    <small className="tabular">{m.date}</small>
                  </div>
                ))}
              </div>
            )}
            {projectMeetings.length > 0 && (
              <div className="stack-sm" style={{ marginTop: 6 }}>
                <h3>{t('Reuniones', 'Meetings')}</h3>
                {projectMeetings.map((mt) => (
                  <div className="row" key={mt.id}>
                    <div className="row-main">
                      <span className="row-title">{mt.title}</span>
                      <small>{mt.recap_md}</small>
                    </div>
                    <small className="tabular">{mt.date}</small>
                  </div>
                ))}
              </div>
            )}
            <a className="textlink" href={`#projects/${project.id}/tasks`}>
              {t('Revisar las tareas', 'Review tasks')}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </>
        )}

        {section === 'activity' && (
          <>
            <h2>{t('Actividad operativa', 'Operational activity')}</h2>
            <small>
              {t(
                'Solo hitos, tareas y reuniones. Los importes privados nunca aparecen aquí.',
                'Milestones, tasks, and meetings only. Private amounts never appear here.',
              )}
            </small>
            {projectTasks.length === 0 ? (
              <p>{t('Sin actividad registrada aún.', 'No activity recorded yet.')}</p>
            ) : (
              projectTasks.map((row) => (
                <div className="row" key={row.id}>
                  <div className="row-main">
                    <span className="row-title">{row.title}</span>
                    <span className="row-meta">
                      <span>{lang === 'es' ? STATUS_LABEL[row.status] : STATUS_EN[row.status]}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {row.assignee_ids.map((id) => memberMap.get(id)?.name).filter(Boolean).join(', ') ||
                          t('Sin responsable', 'Unassigned')}
                      </span>
                    </span>
                  </div>
                  <small className="tabular">{row.updated_at}</small>
                </div>
              ))
            )}
          </>
        )}

        {section === 'tasks' && (
          <>
            <div className="panel-head">
              <h2>{t('Tareas del proyecto', 'Project tasks')}</h2>
              <button type="button" className="btn sm primary" onClick={() => onNewTask(project.id)}>
                <Plus size={14} aria-hidden="true" />
                {t('Añadir tarea', 'Add task')}
              </button>
            </div>
            {projectTasks.length === 0 ? (
              <div className="empty-state">
                <h3>{t('Este proyecto aún no tiene tareas', 'This project has no tasks yet')}</h3>
                <button type="button" className="btn sm primary" onClick={() => onNewTask(project.id)}>
                  {t('Crear primera tarea', 'Create first task')}
                </button>
              </div>
            ) : (
              projectTasks.map((task) => {
                const late = isTaskOverdue(task, today);
                const ownerNames = task.assignee_ids
                  .map((id) => memberMap.get(id)?.name)
                  .filter(Boolean)
                  .join(', ');
                return (
                  <button key={task.id} type="button" className="row" onClick={() => onOpenTask(task)}>
                    <div className="row-main">
                      <span className="row-title">{task.title}</span>
                      <span className="row-meta">
                        <span>{ownerNames || t('Sin responsable', 'Unassigned')}</span>
                        {task.blocked_by && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="state-danger">{task.blocked_by}</span>
                          </>
                        )}
                      </span>
                    </div>
                    <div className="end">
                      <span className={isTaskBlocked(task) ? 'state-danger' : ''}>
                        {lang === 'es' ? STATUS_LABEL[task.status] : STATUS_EN[task.status]}
                      </span>
                      <small className={late ? 'late tabular' : 'tabular'}>
                        {task.due ?? t('Sin fecha', 'No date')}
                      </small>
                    </div>
                  </button>
                );
              })
            )}
          </>
        )}

        {section === 'documents' && (
          <>
            <h2>{t('Documentos y cotizaciones', 'Documents & quotes')}</h2>
            <div className="row">
              <div className="row-main">
                <span className="row-title">{t('Acta inicial del proyecto', 'Project kickoff notes')}</span>
                <small>{project.description}</small>
              </div>
              <small>{t('Documento interno', 'Internal doc')}</small>
            </div>
            {projectQuotes.map((q) => (
              <a className="row" key={q.id} href="#quotes">
                <div className="row-main">
                  <span className="row-title">{q.id} · {q.name}</span>
                  <small>
                    {t('Cotización comercial · No es factura ni dinero recibido', 'Commercial quote · Not an invoice or received cash')}
                  </small>
                </div>
                <span className="textlink">
                  {t('Ver en Cotizaciones', 'View in Quotes')}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </a>
            ))}
          </>
        )}

        {section === 'finance' && person.finance && (
          <>
            <h2>{t('Finanzas del proyecto', 'Project finance')}</h2>
            <h3>{t('Cobros asociados', 'Linked receivables')}</h3>
            {projectBills.length === 0 ? (
              <small>{t('Sin facturas emitidas para este proyecto.', 'No invoices issued for this project.')}</small>
            ) : (
              projectBills.map((b) => {
                const st = invoiceStatus(b, today);
                const balance = b.total - b.paid;
                return (
                  <a className="row" key={b.id} href="#invoices">
                    <div className="row-main">
                      <span className="row-title">{b.id} · {b.issuer ?? 'SVG Visual'}</span>
                      <small className={st === 'overdue' ? 'late' : ''}>
                        {st === 'paid'
                          ? t('Pagada', 'Paid')
                          : st === 'overdue'
                            ? t('Vencida', 'Overdue')
                            : t('Pendiente', 'Pending')}{' '}
                        · {b.due}
                      </small>
                    </div>
                    <div className="end tabular">
                      <strong>{t('Saldo', 'Balance')} {formatCop(balance)} COP</strong>
                      <small>{formatCop(b.paid)} / {formatCop(b.total)}</small>
                    </div>
                  </a>
                );
              })
            )}

            <h3 style={{ marginTop: 12 }}>{t('Movimientos asignados', 'Assigned entries')}</h3>
            {projectEntries.length === 0 ? (
              <small>{t('Sin movimientos registrados.', 'No entries recorded.')}</small>
            ) : (
              projectEntries.map((e) => (
                <a className="row" key={e.id} href="#entries">
                  <div className="row-main">
                    <span className="row-title">{e.concept}</span>
                    <small>{e.entry_date} · {e.kind}</small>
                  </div>
                  <div className="end tabular">
                    <span>
                      {e.amount_cop == null
                        ? `${e.amount} ${e.currency}`
                        : `${formatCop(e.amount_cop)} COP`}
                    </span>
                    {e.amount_cop == null && (
                      <small className="late">{t('Sin conversión', 'Unconverted')}</small>
                    )}
                  </div>
                </a>
              ))
            )}
          </>
        )}

        {section === 'conversation' && person.finance && (
          <>
            <div className="callout lime">
              <Lock size={16} aria-hidden="true" style={{ marginTop: 2 }} />
              <div className="row-main">
                <strong>Colibrí · {t('Historial del proyecto (solo lectura)', 'Project history (read only)')}</strong>
                <small>
                  {t(
                    'Para proteger la privacidad, la memoria personal y las propuestas se mantienen fuera del hilo compartido.',
                    'To protect privacy, personal memory and task proposals stay separate from the shared project thread.',
                  )}
                </small>
              </div>
            </div>
            <p style={{ color: 'var(--soft)' }}>
              {t('Objetivo del equipo', 'Team objective')}: {project.description}
            </p>
            <div className="actions">
              <button type="button" className="btn sm lime" onClick={onOpenColibri}>
                {t('Abrir chat personal aquí', 'Open personal chat here')}
              </button>
              <a className="textlink" href="#colibri">
                {t('Ir al chat personal', 'Go to personal chat')}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
