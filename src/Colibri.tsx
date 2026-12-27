// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690
import { useState, type Dispatch, type SetStateAction } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { useAdminI18n } from './app/admin/adminI18n';
import { date, decide, newTask, projects, type Work, type Profile } from './demo';

export function Colibri({
  work,
  update,
  person,
  balance,
}: {
  work: Work;
  update: Dispatch<SetStateAction<Work>>;
  person: Profile;
  balance: string;
}) {
  const { t } = useAdminI18n();
  const [mode, setMode] = useState('agenda');
  const [draft, setDraft] = useState('');
  const [project, setProject] = useState(projects[0].id);
  const pending = work.proposal?.state === 'pending';
  const mine = work.tasks.filter(
    (task) => task.assignee_ids.includes(person.id) && task.status !== 'hecho',
  );
  return (
    <div className="split">
      <section className="panel stack">
        <div className="line">
          <img src="/colibri-192.png" alt="" width="50" height="50" />
          <div>
            <h2>{t('Conversación personal', 'Personal chat')}</h2>
            <small>
              {t(
                'Simulación local. No hay un modelo conectado.',
                'Local simulation. No model connected.',
              )}
            </small>
          </div>
        </div>
        <div className="actions">
          {Object.entries({
            agenda: t('Mi agenda', 'My agenda'),
            balance: t('¿Cuánto falta por cobrar?', 'What is outstanding?'),
            task: t('Proponer tarea', 'Suggest task'),
          }).map(([id, label]) => (
            <button key={id} aria-pressed={id === mode} className="btn" onClick={() => setMode(id)}>
              {label}
            </button>
          ))}
        </div>
        {mode === 'agenda' && (
          <>
            <h3>
              {t('Tareas abiertas', 'Open tasks')} · {mine.length}
            </h3>
            {mine.map((task) => (
              <a className="row" key={task.id} href={`#projects/${task.project_id}/tasks`}>
                {task.title}
                <small>{task.due}</small>
              </a>
            ))}
            <a className="textlink" href="#calendar">
              {t('Ver calendario', 'View calendar')}
            </a>
          </>
        )}
        {mode === 'balance' && (
          <>
            <p>
              {t('Queda por cobrar', 'Outstanding balance')}: <strong>{balance} COP</strong>.
            </p>
            <a className="textlink" href="#invoices">
              {t('Fuente: Cobros, todos los proyectos', 'Source: Receivables, all projects')}
            </a>
          </>
        )}
        {mode === 'task' && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim() || pending) return;
              const task = newTask(project, draft.trim(), person.id, date(1));
              update((prev) => ({ ...prev, proposal: { task, state: 'pending' } }));
              setDraft('');
            }}
          >
            <label>
              {t('Proyecto', 'Project')}
              <select value={project} onChange={(e) => setProject(e.target.value)}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('Tarea para mañana', 'Task for tomorrow')}
              <input
                required
                maxLength={120}
                placeholder={t('Ej. Validar el catálogo', 'E.g. Check the catalog')}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
            </label>
            <button className="btn lime" disabled={pending || !draft.trim()}>
              {t('Preparar propuesta', 'Prepare proposal')}
            </button>
          </form>
        )}
        <div aria-live="polite">
          {work.proposal && (
            <div className="proposal stack">
              <h3>
                {pending
                  ? t('Revisa antes de crear', 'Review before creating')
                  : work.proposal.state === 'approved'
                    ? t('Tarea creada en la demo', 'Task created in demo')
                    : t('Descartada. No se creó la tarea.', 'Discarded. No task created.')}
              </h3>
              <p>{work.proposal.task.title}</p>
              <small>
                {projects.find((p) => p.id === work.proposal?.task.project_id)?.name} · {person.name} ·{' '}
                {work.proposal.task.due}
              </small>
              {pending ? (
                <div className="actions">
                  {[true, false].map((ok) => (
                    <button
                      key={String(ok)}
                      className={ok ? 'btn lime' : 'btn'}
                      onClick={() => update((prev) => decide(prev, ok))}
                    >
                      {ok ? <Check /> : <X />}
                      {ok ? t('Confirmar', 'Confirm') : t('Rechazar', 'Reject')}
                    </button>
                  ))}
                </div>
              ) : (
                work.proposal.state === 'approved' && (
                  <a className="textlink" href={`#projects/${work.proposal.task.project_id}/tasks`}>
                    {t('Ver tareas', 'View tasks')}
                  </a>
                )
              )}
            </div>
          )}
        </div>
      </section>
      <aside className="panel stack">
        <h2>{t('Por proyecto', 'By project')}</h2>
        <small>{t('Historial de solo lectura', 'Read-only history')}</small>
        {projects.map((p) => (
          <a className="row" key={p.id} href={`#projects/${p.id}/conversation`}>
            {p.name}
            <ArrowUpRight />
          </a>
        ))}
        <a className="textlink" href="#quotes">
          {t('Abrir cotizaciones', 'Open quotes')}
        </a>
      </aside>
    </div>
  );
}
