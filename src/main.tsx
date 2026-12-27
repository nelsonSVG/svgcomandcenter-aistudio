// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight,
  Bird,
  BriefcaseBusiness,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  FileText,
  FolderKanban,
  House,
  Landmark,
  Moon,
  Plus,
  Receipt,
  Sun,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Language, useAdminI18n } from './app/admin/adminI18n';
import { BOARD_CSS } from './app/admin/board/boardCss';
import CalendarView from './app/admin/board/CalendarView';
import { ProjectsMatrixView } from './app/admin/board/ProjectsMatrixView';
import { STATUS_LABEL, STATUS_EN, type PmTask, type PmMilestone } from './app/admin/board/pm-types';
import { PROJECT_SECTIONS, resolveSection, SECTION_LABELS } from './app/admin/projects/lib/projectSheet';
import { quoteOptionAmounts } from './app/admin/finance/lib/quoteOptions';
import { formatAmount, formatCop } from './app/admin/finance/lib/financeUi';
import {
  allowed,
  profiles,
  routes,
  projects,
  quotes,
  tasks,
  newTask,
  date,
  milestones,
  members,
  invoices,
  type Route,
  type Profile,
  type Work,
} from './demo';
import { Colibri } from './Colibri';
import { Finance } from './Finance';
import './style.css';

const icons = {
  home: House,
  colibri: Bird,
  clients: BriefcaseBusiness,
  quotes: FileText,
  projects: FolderKanban,
  calendar: CalendarDays,
  finance: CircleDollarSign,
  entries: Receipt,
  invoices: Wallet,
  team: Users,
  accounts: Landmark,
  users: Users,
};
const groups: Route[][] = [
  ['home', 'colibri'],
  ['clients', 'quotes'],
  ['projects', 'calendar'],
  ['finance', 'invoices', 'entries', 'accounts', 'team'],
  ['users'],
];
const byProject = (id: string | null) => projects.find((p) => p.id === id);
type Edit = { task: PmTask } | { milestone: PmMilestone };

function Lab() {
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [person, setPerson] = useState<Profile>(profiles[0]);
  const [light, setLight] = useState(false);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
  }, [lang, light]);
  return (
    <Language.Provider value={lang}>
      <App
        key={person.id}
        person={person}
        changePerson={(p) => {
          location.hash = 'home';
          setPerson(p);
        }}
        toggleLang={() => setLang(lang === 'es' ? 'en' : 'es')}
        light={light}
        toggleTheme={() => setLight(!light)}
      />
    </Language.Provider>
  );
}
function App({
  person,
  changePerson,
  toggleLang,
  light,
  toggleTheme,
}: {
  person: Profile;
  changePerson: (p: Profile) => void;
  toggleLang: () => void;
  light: boolean;
  toggleTheme: () => void;
}) {
  const { t, lang } = useAdminI18n();
  const [url, setUrl] = useState(location.hash);
  const [work, update] = useState<Work>({ tasks, proposal: null });
  const [events, setEvents] = useState(milestones);
  const [bills, setBills] = useState(invoices);
  const [drafts, setDrafts] = useState(quotes);
  const [edit, setEdit] = useState<Edit | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    function navigate() {
      dialog.current?.close();
      setUrl(location.hash);
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
    addEventListener('hashchange', navigate);
    return () => removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    if (edit) dialog.current?.showModal();
  }, [edit]);
  const [raw, id, tab] = url.slice(1).split('/');
  const route = (allowed(person, raw) ? raw : 'home') as Route;
  const project = route === 'projects' ? byProject(id) : undefined;
  const section = resolveSection(tab, person.finance);
  const label = (key: Route) => routes[key][lang === 'es' ? 0 : 1];
  const groupLabels = [
    '',
    t('Comercial', 'Sales'),
    t('Proyectos', 'Projects'),
    t('Finanzas', 'Finance'),
    t('Estudio', 'Studio'),
  ];
  const profileLabels = [
    t('Propietaria', 'Owner'),
    t('Admin financiera', 'Finance admin'),
    t('Admin comercial', 'Sales admin'),
    t('Miembro', 'Member'),
  ];
  const balance = formatCop(bills.reduce((sum, b) => sum + b.total - b.paid, 0));
  const mine = work.tasks
    .filter((task) => task.assignee_ids.includes(person.id) && task.status !== 'hecho')
    .sort((a, b) => (a.due ?? '').localeCompare(b.due ?? ''));
  function save(task: PmTask) {
    update((prev) => ({
      ...prev,
      tasks: prev.tasks.some((row) => row.id === task.id)
        ? prev.tasks.map((row) => (row.id === task.id ? task : row))
        : [...prev.tasks, task],
    }));
  }
  const add = (projectId = projects[0].id, day = date()) =>
    setEdit({ task: newTask(projectId, '', person.id, day) });
  function list(rows: PmTask[]) {
    return rows.length ? (
      rows.map((task) => (
        <button key={task.id} className="row" onClick={() => setEdit({ task })}>
          <span>
            <small>
              {byProject(task.project_id)?.name} ·{' '}
              {members.find((m) => task.assignee_ids.includes(m.id))?.name}
            </small>
            {task.title}
          </span>
          <span className="end">
            {lang === 'es' ? STATUS_LABEL[task.status] : STATUS_EN[task.status]}
            <small className={task.due && task.due < date() && task.status !== 'hecho' ? 'late' : ''}>
              {task.due === date() ? t('Hoy', 'Today') : task.due}
            </small>
          </span>
        </button>
      ))
    ) : (
      <p>{t('No hay tareas pendientes.', 'No tasks pending.')}</p>
    );
  }
  const links = projects.map((p) => {
    const rows = work.tasks.filter((row) => row.project_id === p.id);
    const done = rows.filter((row) => row.status === 'hecho').length;
    return (
      <a className="row" key={p.id} href={`#projects/${p.id}`}>
        <span>
          {p.name}
          <small>{p.client_name}</small>
        </span>
        <span className="line">
          {done}/{rows.length}
          <ChevronRight />
        </span>
      </a>
    );
  });
  return (
    <div className="shell">
      <style>{BOARD_CSS}</style>
      <aside className="rail">
        <a className="brand line" href="#home">
          <img width="38" height="38" alt="" src="/brand/svg/icon-on-light.svg" />
          SVG OS
        </a>
        <select
          className="mobile-nav"
          aria-label={t('Ir a', 'Go to')}
          value={project ? 'detail' : route}
          onChange={(e) => {
            location.hash = e.target.value;
          }}
        >
          {project && (
            <option value="detail" disabled>
              {project.name}
            </option>
          )}
          {groups.map(
            (items, i) =>
              items.some((key) => allowed(person, key)) && (
                <optgroup key={i} label={groupLabels[i] || 'SVG OS'}>
                  {items
                    .filter((key) => allowed(person, key))
                    .map((key) => (
                      <option value={key} key={key}>
                        {label(key)}
                      </option>
                    ))}
                </optgroup>
              ),
          )}
        </select>
        <nav aria-label={t('Navegación principal', 'Main navigation')}>
          {groups.map(
            (items, i) =>
              items.some((key) => allowed(person, key)) && (
                <div key={i}>
                  {i !== 0 && <h3>{groupLabels[i]}</h3>}
                  {items
                    .filter((key) => allowed(person, key))
                    .map((key) => {
                      const Icon = icons[key];
                      return (
                        <a href={'#' + key} key={key} aria-current={key === route ? 'page' : undefined}>
                          <Icon />
                          {label(key)}
                        </a>
                      );
                    })}
                </div>
              ),
          )}
        </nav>
      </aside>
      <main>
        <header className="toolbar">
          <div className="demo">{t('Datos ficticios', 'Sample data')}</div>
          <select
            aria-label={t(
              'Perfil de prueba. Cambiar reinicia la demo.',
              'Test profile. Switching resets demo.',
            )}
            value={person.id}
            onChange={(e) => changePerson(profiles.find((p) => p.id === e.target.value)!)}
          >
            {profiles.map((p, i) => (
              <option key={p.id} value={p.id}>
                {p.name} · {profileLabels[i]}
              </option>
            ))}
          </select>
          <button className="btn" onClick={toggleLang}>
            {lang === 'es' ? 'EN' : 'ES'}
          </button>
          <button className="btn" aria-label={t('Cambiar tema', 'Switch theme')} onClick={toggleTheme}>
            {light ? <Moon /> : <Sun />}
          </button>
        </header>
        <div className="content stack">
          <div className="title">
            <div>
              {project && (
                <a className="textlink" href="#projects">
                  {label('projects')} /{' '}
                </a>
              )}
              <h1 ref={heading} tabIndex={-1}>
                {route === 'home'
                  ? t(`Hoy, ${person.name}`, `Today, ${person.name}`)
                  : (project?.name ?? label(route))}
              </h1>
            </div>
            {(route === 'home' || route === 'projects') && (
              <button className="btn primary" onClick={() => add(project?.id)}>
                <Plus />
                {t('Nueva tarea', 'New task')}
              </button>
            )}
          </div>
          {route === 'home' && (
            <div className="split">
              <div className="stack">
                <section className="panel">
                  <h2>
                    {t('Mis tareas', 'My tasks')} · {mine.length}
                  </h2>
                  {list(mine)}
                  <a className="row textlink" href="#calendar">
                    {t('Abrir calendario', 'Open calendar')}
                    <ArrowUpRight />
                  </a>
                </section>
                <section className="panel">
                  <h2>{t('Próximos hitos', 'Next milestones')}</h2>
                  {events.map((m) => (
                    <a key={m.id} className="row" href={`#projects/${m.project_id}`}>
                      {m.title}
                      <small>{m.date}</small>
                    </a>
                  ))}
                </section>
              </div>
              <div className="stack">
                {person.finance && (
                  <a className="panel assistant stack" href="#colibri">
                    <div className="line">
                      <img alt="" src="/colibri-192.png" width="38" height="38" />
                      <h2>Colibrí</h2>
                      <ArrowUpRight />
                    </div>
                    {work.proposal?.state === 'pending'
                      ? t('Tienes una propuesta por revisar.', 'One proposal to review.')
                      : t(
                          'Consulta tu agenda o prepara una tarea.',
                          'Check your agenda or prepare a task.',
                        )}
                  </a>
                )}
                <section className="panel">
                  <h2>{label('projects')}</h2>
                  {links}
                </section>
                {person.finance && (
                  <a className="panel stack" href="#invoices">
                    <small>{t('Pendiente de cobro', 'Outstanding')}</small>
                    <h2>{balance} COP</h2>
                  </a>
                )}
              </div>
            </div>
          )}
          {route === 'projects' && !project && (
            <div className="pm">
              <ProjectsMatrixView
                tasks={work.tasks}
                projects={projects}
                members={members}
                projectHref={(p) => `#projects/${p}`}
                onNewTask={(p) => add(p)}
                onOpenTask={(task) => setEdit({ task })}
              />
            </div>
          )}
          {project && (
            <>
              <nav className="actions">
                {PROJECT_SECTIONS.filter((s) => resolveSection(s, person.finance) === s).map((s) => (
                  <a
                    key={s}
                    className="btn"
                    aria-current={s === section ? 'page' : undefined}
                    href={`#projects/${project.id}/${s}`}
                  >
                    {SECTION_LABELS[s][lang]}
                  </a>
                ))}
              </nav>
              <section className="panel stack">
                {section === 'summary' && (
                  <>
                    <h2>{project.client_name}</h2>
                    <p>{project.description}</p>
                    {events
                      .filter((m) => m.project_id === project.id)
                      .map((m) => (
                        <p key={m.id}>
                          {m.title} · {m.date}
                        </p>
                      ))}
                    <a className="textlink" href={`#projects/${project.id}/tasks`}>
                      {t('Revisar las tareas', 'Review tasks')}
                    </a>
                  </>
                )}
                {section === 'activity' &&
                  work.tasks
                    .filter((row) => row.project_id === id)
                    .map((row) => (
                      <p key={row.id}>
                        {row.updated_at} · {row.title} ·{' '}
                        {lang === 'es' ? STATUS_LABEL[row.status] : STATUS_EN[row.status]}
                      </p>
                    ))}
                {section === 'tasks' && list(work.tasks.filter((row) => row.project_id === id))}
                {section === 'documents' && (
                  <>
                    <p>
                      {t('Acta inicial', 'Kickoff notes')}: {project.description}
                    </p>
                    <a className="textlink" href="#quotes">
                      {label('quotes')}
                    </a>
                  </>
                )}
                {section === 'finance' &&
                  bills
                    .filter((b) => b.project === id)
                    .map((b) => (
                      <a className="row" key={b.id} href="#invoices">
                        {b.id} · {t('Saldo', 'Balance')} {formatCop(b.total - b.paid)} COP
                        <ArrowUpRight />
                      </a>
                    ))}
                {section === 'conversation' && (
                  <>
                    <small>Colibrí · {t('Solo lectura', 'Read only')}</small>
                    <p>
                      {t('Objetivo del equipo', 'Team objective')}: {project.description}
                    </p>
                    <a className="textlink" href="#colibri">
                      {t('Ir al chat personal', 'Go to personal chat')}
                    </a>
                  </>
                )}
              </section>
            </>
          )}
          {route === 'calendar' && (
            <div className="pm">
              <CalendarView
                tasks={work.tasks}
                projects={projects}
                milestones={events}
                members={members}
                onOpenTask={(task) => setEdit({ task })}
                onToggleTask={(task) =>
                  save({
                    ...task,
                    status: task.status === 'hecho' ? 'curso' : 'hecho',
                    completed_at: task.status === 'hecho' ? null : date(),
                    updated_at: date(),
                  })
                }
                onNewTaskOnDate={(day) => add(undefined, day)}
                onOpenMilestone={(m, day) =>
                  setEdit({
                    milestone: m ?? {
                      ...milestones[0],
                      id: crypto.randomUUID(),
                      title: '',
                      date: day ?? date(),
                    },
                  })
                }
              />
            </div>
          )}
          {route === 'clients' &&
            Array.from(new Set(projects.map((p) => p.client_name))).map((name) => (
              <section className="panel" key={name}>
                <h2>{name}</h2>
                {links.filter((_, i) => projects[i].client_name === name)}
                <a className="textlink" href="#quotes">
                  {label('quotes')}
                </a>
              </section>
            ))}
          {route === 'quotes' &&
            drafts.map((quote) => (
              <section key={quote.id} className="panel stack">
                <a href={`#projects/${quote.project}`} className="textlink">
                  {byProject(quote.project)?.name} · {quote.id}
                </a>
                <h2>{quote.name}</h2>
                <small>
                  {t(
                    'Borrador a medida · El cliente elige una alternativa',
                    'Custom draft · Client selects one alternative',
                  )}
                </small>
                {quoteOptionAmounts(quote.options).map((option, i) => (
                  <label key={i} className="row">
                    {option.label} · {quote.currency}
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      aria-label={`${quote.id} ${option.label}`}
                      placeholder={t('Por definir', 'TBD')}
                      value={option.amount ?? ''}
                      onChange={(e) => {
                        const value = e.target.value === '' ? null : e.target.valueAsNumber;
                        if (value !== null && (!Number.isFinite(value) || value < 0)) return;
                        setDrafts(
                          drafts.map((q) =>
                            q === quote
                              ? {
                                  ...q,
                                  options: q.options.map((o, j) =>
                                    i === j ? { ...o, total_price: value } : o,
                                  ),
                                }
                              : q,
                          ),
                        );
                      }}
                    />
                    {option.amount === null
                      ? t('Sin definir', 'TBD')
                      : formatAmount(option.amount, quote.currency)}
                  </label>
                ))}
              </section>
            ))}
          {person.finance && groups[3].includes(route) && (
            <Finance key={route} route={route} bills={bills} change={setBills} />
          )}
          {person.finance && route === 'colibri' && (
            <Colibri work={work} person={person} balance={balance} update={update} />
          )}
          {route === 'users' && (
            <section className="panel stack">
              <p>
                {t(
                  'Perfiles de ejemplo. Solo el propietario concede acceso financiero.',
                  'Sample profiles. Only the owner grants finance access.',
                )}
              </p>
              {profiles.map((p, i) => (
                <div className="row" key={p.id}>
                  {p.name} · {profileLabels[i]}
                  <small>
                    {p.finance
                      ? t('Con Finanzas', 'Finance enabled')
                      : t('Sin Finanzas', 'No finance access')}
                  </small>
                </div>
              ))}
            </section>
          )}
          <small>
            {t(
              'Solo pruebas. Recargar o cambiar de perfil reinicia los cambios.',
              'Test only. Reload or switch profiles to reset.',
            )}
          </small>
        </div>
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="editor"
        {...{ closedby: 'any' }}
        onClose={() => setEdit(null)}
        onClick={(e) => {
          const d = e.currentTarget;
          if (e.target !== d || 'closedBy' in HTMLDialogElement.prototype) return;
          const r = d.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            d.close();
        }}
      >
        {edit && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const title = String(data.get('title')).trim(),
                project_id = String(data.get('project')),
                day = String(data.get('date'));
              if (!title) return;
              if ('task' in edit) {
                const status = data.get('status') as PmTask['status'];
                save({
                  ...edit.task,
                  title,
                  project_id,
                  due: day,
                  status,
                  updated_at: date(),
                  completed_at: status === 'hecho' ? date() : null,
                });
              } else {
                const item = { ...edit.milestone, title, project_id, date: day };
                setEvents(
                  [...events.filter((m) => m.id !== item.id), item].sort((a, b) =>
                    a.date.localeCompare(b.date),
                  ),
                );
              }
              dialog.current?.close();
            }}
          >
            <div className="title">
              <h2 id="editor">{'task' in edit ? t('Tarea', 'Task') : t('Hito', 'Milestone')}</h2>
              <button
                type="button"
                className="btn"
                aria-label={t('Cerrar', 'Close')}
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <label>
              {t('Título', 'Title')}
              <input
                name="title"
                maxLength={120}
                required
                pattern=".*\S.*"
                defaultValue={('task' in edit ? edit.task : edit.milestone).title}
              />
            </label>
            <label>
              {t('Proyecto', 'Project')}
              <select
                name="project"
                defaultValue={('task' in edit ? edit.task : edit.milestone).project_id ?? ''}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('Fecha', 'Date')}
              <input
                name="date"
                required
                type="date"
                defaultValue={'task' in edit ? (edit.task.due ?? date()) : edit.milestone.date}
              />
            </label>
            {'task' in edit && (
              <label>
                {t('Estado', 'Status')}
                <select name="status" defaultValue={edit.task.status}>
                  {Object.entries(lang === 'es' ? STATUS_LABEL : STATUS_EN).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button className="btn primary">{t('Guardar en demo', 'Save in demo')}</button>
          </form>
        )}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<Lab />);
