// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · adaptación de SVG OS a113690
// Procedencia: SVG OS a113690 · modelo y razonamiento no registrados
'use client';

import { useMemo, useState } from 'react';
import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks,
} from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import { useAdminI18n } from '@/app/admin/adminI18n';
import {
  taskAccent,
} from './pm-types';
import {
  CalendarPlus,
  Check,
  Users,
  ChevronLeft,
  ChevronRight,
  Flag,
  Loader2,
  Plus,
  X,
} from 'lucide-react';
import {
  MILESTONE_STATUS_LABEL,
  PmMember,
  PmMilestone,
  PmMilestoneStatus,
  PmProject,
  PmTask,
  PmTaskStatus,
  STATUS_LABEL,
} from './pm-types';

type Props = {
  tasks: PmTask[];
  milestones: PmMilestone[];
  projects: PmProject[];
  members: PmMember[];
  onOpenTask: (task: PmTask) => void;
  onToggleTask: (task: PmTask) => void;
  onNewTaskOnDate: (ymd: string) => void;
  onOpenMilestone: (milestone: PmMilestone | null, date?: string) => void;
  onSubscribe?: () => void;
  subscribing?: boolean;
  mineOnly?: boolean;
  onToggleMine?: () => void;
  projectFilter?: string;
  onProjectFilter?: (projectId: string) => void;
};

const WEEKDAYS: Array<{ es: string; en: string }> = [
  { es: 'Lun', en: 'Mon' },
  { es: 'Mar', en: 'Tue' },
  { es: 'Mié', en: 'Wed' },
  { es: 'Jue', en: 'Thu' },
  { es: 'Vie', en: 'Fri' },
  { es: 'Sáb', en: 'Sat' },
  { es: 'Dom', en: 'Sun' },
];

const STATUS_EN: Record<PmTaskStatus, string> = {
  backlog: 'Backlog',
  semana: 'This week',
  curso: 'In progress',
  revision: 'In review',
  bloqueado: 'Blocked',
  hecho: 'Done',
};

const MILESTONE_EN: Record<PmMilestoneStatus, string> = {
  planeado: 'Planned',
  en_riesgo: 'At risk',
  cumplido: 'Met',
};

export default function CalendarView({
  tasks,
  milestones,
  projects,
  members,
  onOpenTask,
  onToggleTask,
  onNewTaskOnDate,
  onOpenMilestone,
  onSubscribe,
  subscribing,
  mineOnly,
  onToggleMine,
  projectFilter,
  onProjectFilter,
}: Props) {
  const { t, lang } = useAdminI18n();
  const dateLocale = lang === 'en' ? enUS : es;
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [view, setView] = useState<'mes' | 'semana' | 'agenda'>('mes');
  const [filter, setFilter] = useState<'todo' | 'tareas' | 'hitos'>('todo');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const days = useMemo(() => {
    if (view === 'semana') {
      const start = startOfWeek(cursor, { weekStartsOn: 1 });
      const end = endOfWeek(cursor, { weekStartsOn: 1 });
      return eachDayOfInterval({ start, end });
    }
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [cursor, view]);

  const withDue = tasks.filter((task) => task.due);
  const undated = tasks.filter((task) => !task.due && task.status !== 'hecho');

  const tasksByDay = useMemo(() => {
    const map = new Map<string, PmTask[]>();
    for (const task of withDue) {
      const key = task.due as string;
      const list = map.get(key) || [];
      list.push(task);
      map.set(key, list);
    }
    return map;
  }, [withDue]);

  const milestonesByDay = useMemo(() => {
    const map = new Map<string, PmMilestone[]>();
    for (const milestone of milestones) {
      const list = map.get(milestone.date) || [];
      list.push(milestone);
      map.set(milestone.date, list);
    }
    return map;
  }, [milestones]);

  const agendaDays = useMemo(() => {
    const keys = new Set<string>();
    if (filter !== 'hitos') {
      for (const key of tasksByDay.keys()) keys.add(key);
    }
    if (filter !== 'tareas') {
      for (const key of milestonesByDay.keys()) keys.add(key);
    }
    return Array.from(keys).sort();
  }, [filter, tasksByDay, milestonesByDay]);

  const prev = () => {
    setCursor((current) => (view === 'semana' ? subWeeks(current, 1) : subMonths(current, 1)));
  };

  const next = () => {
    setCursor((current) => (view === 'semana' ? addWeeks(current, 1) : addMonths(current, 1)));
  };

  const title =
    view === 'semana'
      ? `${format(days[0]!, 'd MMM', { locale: dateLocale })} - ${format(days[6]!, 'd MMM yyyy', {
          locale: dateLocale,
        })}`
      : format(cursor, lang === 'en' ? 'MMMM yyyy' : "MMMM 'de' yyyy", {
          locale: dateLocale,
        }).replace(/^./, (letter) => letter.toUpperCase());

  return (
    <section className="pm-calendar-wrap">
      <header className="pm-calendar-head">
        <div>
          <p className="pm-eyebrow">{t('Calendario', 'Calendar')}</p>
          <h2>{title}</h2>
          <p className="pm-muted">
            {mineOnly
              ? t(
                  'Mi calendario: solo las tareas asignadas a mí. Los hitos siguen siendo del proyecto.',
                  'My calendar: only tasks assigned to me. Milestones stay project-level.'
                )
              : t(
                  'Calendario compartido del equipo. Activa Mis tareas para ver solo lo tuyo.',
                  'Shared team calendar. Turn on My tasks to see only yours.'
                )}
          </p>
          {onToggleMine && (
            <button
              className={`pm-toggle ${mineOnly ? 'is-active' : ''}`}
              onClick={onToggleMine}
              type="button"
            >
              <Users size={14} /> {t('Mis tareas', 'My tasks')}
            </button>
          )}
          {onProjectFilter && (
            <select
              value={projectFilter || ''}
              onChange={(event) => onProjectFilter(event.target.value)}
              aria-label={t('Filtrar por proyecto', 'Filter by project')}
              className="pm-calendar-project"
            >
              <option value="">{t('Todos los proyectos', 'All projects')}</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="pm-calendar-nav">
          <div className="pm-segmented" role="group" aria-label={t('Vista', 'View')}>
            <button
              className={view === 'mes' ? 'is-active' : ''}
              onClick={() => setView('mes')}
              type="button"
            >
              {t('Mes', 'Month')}
            </button>
            <button
              className={view === 'semana' ? 'is-active' : ''}
              onClick={() => setView('semana')}
              type="button"
            >
              {t('Semana', 'Week')}
            </button>
            <button
              className={view === 'agenda' ? 'is-active' : ''}
              onClick={() => setView('agenda')}
              type="button"
            >
              {t('Agenda', 'Agenda')}
            </button>
          </div>

          <div className="pm-segmented" role="group" aria-label={t('Tipo', 'Type')}>
            <button
              className={filter === 'todo' ? 'is-active' : ''}
              onClick={() => setFilter('todo')}
              type="button"
            >
              {t('Todo', 'All')}
            </button>
            <button
              className={filter === 'tareas' ? 'is-active' : ''}
              onClick={() => setFilter('tareas')}
              type="button"
            >
              {t('Tareas', 'Tasks')}
            </button>
            <button
              className={filter === 'hitos' ? 'is-active' : ''}
              onClick={() => setFilter('hitos')}
              type="button"
            >
              {t('Hitos', 'Milestones')}
            </button>
          </div>

          <button className="pm-ghost-btn" onClick={() => onOpenMilestone(null)} type="button">
            <Flag size={14} /> {t('Hito', 'Milestone')}
          </button>

          {onSubscribe && (
            <button
              className="pm-ghost-btn"
              onClick={onSubscribe}
              disabled={subscribing}
              type="button"
            >
              {subscribing ? <Loader2 size={15} className="pm-spin" /> : <CalendarPlus size={15} />}
              {subscribing
                ? t('Generando…', 'Generating…')
                : t('Suscribir mi calendario', 'Subscribe to my calendar')}
            </button>
          )}

          <button
            className="pm-icon-btn"
            onClick={prev}
            aria-label={t('Anterior', 'Previous')}
            type="button"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="pm-ghost-btn"
            onClick={() => setCursor(new Date())}
            type="button"
          >
            {t('Hoy', 'Today')}
          </button>
          <button
            className="pm-icon-btn"
            onClick={next}
            aria-label={t('Siguiente', 'Next')}
            type="button"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </header>

      {view === 'agenda' ? (
        <div className="stack-sm">
          {agendaDays.length === 0 ? (
            <div className="empty-state">
              <h3>{t('Agenda vacía', 'Empty agenda')}</h3>
              <p>{t('No hay tareas ni hitos con fecha bajo este filtro.', 'No dated tasks or milestones match this filter.')}</p>
            </div>
          ) : (
            agendaDays.map((dayKey) => {
              const dayTasks = filter === 'hitos' ? [] : tasksByDay.get(dayKey) || [];
              const dayMilestones = filter === 'tareas' ? [] : milestonesByDay.get(dayKey) || [];
              const formattedDay = format(
                parseISO(dayKey),
                lang === 'en' ? 'EEEE, MMM d' : "EEEE d 'de' MMM",
                { locale: dateLocale },
              ).replace(/^./, (l) => l.toUpperCase());
              return (
                <section key={dayKey} className="panel stack-sm" style={{ padding: 16 }}>
                  <div className="title">
                    <h3>{formattedDay} · <span className="tabular">{dayKey}</span></h3>
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => onNewTaskOnDate(dayKey)}
                    >
                      <Plus size={14} aria-hidden="true" />
                      {t('Tarea', 'Task')}
                    </button>
                  </div>
                  {dayMilestones.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="row"
                      onClick={() => onOpenMilestone(m)}
                    >
                      <div className="row-main">
                        <span className="row-title line" style={{ gap: 6 }}>
                          <Flag size={13} aria-hidden="true" />
                          {m.title}
                        </span>
                        <small>{t('Hito', 'Milestone')} · {t(MILESTONE_STATUS_LABEL[m.status], MILESTONE_EN[m.status])}</small>
                      </div>
                    </button>
                  ))}
                  {dayTasks.map((task) => {
                    const project = projects.find((item) => item.id === task.project_id);
                    const done = task.status === 'hecho';
                    return (
                      <div key={task.id} className="row">
                        <button
                          type="button"
                          className={`pm-check ${done ? 'is-done' : ''}`}
                          onClick={() => onToggleTask(task)}
                          aria-label={done ? t('Reabrir', 'Reopen') : t('Marcar hecha', 'Mark as done')}
                        >
                          {done && <Check size={12} />}
                        </button>
                        <button
                          type="button"
                          className="row-main"
                          style={{ background: 'transparent', border: 0, textAlign: 'left', cursor: 'pointer', padding: 0 }}
                          onClick={() => onOpenTask(task)}
                        >
                          <span className="row-title" style={done ? { textDecoration: 'line-through', opacity: 0.6 } : undefined}>
                            {task.title}
                          </span>
                          <small>
                            {project?.name || t('Sin proyecto', 'No project')} · {memberNames(members, task) || t('Sin responsable', 'Unassigned')}
                          </small>
                        </button>
                        <small>{t(STATUS_LABEL[task.status], STATUS_EN[task.status])}</small>
                      </div>
                    );
                  })}
                </section>
              );
            })
          )}
        </div>
      ) : (
      <div className="pm-calendar-grid">
        {WEEKDAYS.map((day) => (
          <div key={day.es} className="pm-calendar-weekday">
            {t(day.es, day.en)}
          </div>
        ))}

        {days.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const dayTasks = filter === 'hitos' ? [] : tasksByDay.get(key) || [];
          const dayMilestones = filter === 'tareas' ? [] : milestonesByDay.get(key) || [];
          const open = dayTasks.filter((task) => task.status !== 'hecho');
          const total = open.length + dayMilestones.length;
          return (
            <div
              key={key}
              className={`pm-calendar-day ${
                view === 'mes' && !isSameMonth(day, cursor) ? 'is-outside' : ''
              } ${isToday(day) ? 'is-today' : ''}`}
              onClick={() => setSelectedDay(key)}
            >
              <div className="pm-calendar-dayhead">
                <span className="pm-calendar-daynum">{format(day, 'd')}</span>
                <span className="pm-calendar-add">+</span>
              </div>

              <div className="pm-calendar-items" onClick={(event) => event.stopPropagation()}>
                {dayMilestones.slice(0, 2).map((milestone) => (
                  <button
                    key={milestone.id}
                    className={`pm-calendar-item is-milestone status-${milestone.status}`}
                    onClick={() => onOpenMilestone(milestone)}
                    title={t(
                      `Hito · ${MILESTONE_STATUS_LABEL[milestone.status]}`,
                      `Milestone · ${MILESTONE_EN[milestone.status]}`
                    )}
                    type="button"
                  >
                    <Flag size={10} />
                    {milestone.title}
                  </button>
                ))}

                {open.slice(0, Math.max(0, 3 - dayMilestones.length)).map((task) => {
                  const project = projects.find((item) => item.id === task.project_id);
                  return (
                    <div
                      key={task.id}
                      className={`pm-calendar-item prio-${task.priority}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if ((window.getSelection()?.toString() || '').trim()) return;
                        onOpenTask(task);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onOpenTask(task);
                        }
                      }}
                      title={t(
                        `${project?.name || 'Sin proyecto'} · ${STATUS_LABEL[task.status]}`,
                        `${project?.name || 'No project'} · ${STATUS_EN[task.status]}`
                      )}
                    >
                      <span
                        className="pm-dot"
                        style={{ background: taskAccent(task, members, project?.color || 'var(--acc)') }}
                      />
                      {task.title}
                    </div>
                  );
                })}

                {total > 3 && (
                  <button
                    className="pm-calendar-more"
                    onClick={() => setSelectedDay(key)}
                    type="button"
                  >
                    +{total - 3} {t('más', 'more')}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {milestones.length > 0 && (
        <div className="pm-undated">
          <p className="pm-eyebrow">
            {t('Hitos', 'Milestones')} · {milestones.length}
          </p>
          <div className="pm-undated-list">
            {milestones.map((milestone) => (
              <button
                key={milestone.id}
                className="pm-undated-item is-milestone"
                onClick={() => onOpenMilestone(milestone)}
                type="button"
              >
                <Flag size={12} />
                {milestone.title}
                <small>
                  {format(parseISO(milestone.date), 'd MMM', { locale: dateLocale })} ·{' '}
                  {t(MILESTONE_STATUS_LABEL[milestone.status], MILESTONE_EN[milestone.status])}
                </small>
              </button>
            ))}
          </div>
        </div>
      )}

      {undated.length > 0 && (
        <div className="pm-undated">
          <p className="pm-eyebrow">
            {t('Sin fecha', 'No date')} · {undated.length}
          </p>
          <div className="pm-undated-list">
            {undated.slice(0, 14).map((task) => (
              <button
                key={task.id}
                className="pm-undated-item"
                onClick={() => onOpenTask(task)}
                type="button"
              >
                <span className="pm-dot" style={{ background: projectColor(projects, task) }} />
                {task.title}
                <small>{memberNames(members, task)}</small>
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedDay && (
        <DayModal
          ymd={selectedDay}
          tasks={tasksByDay.get(selectedDay) || []}
          milestones={milestonesByDay.get(selectedDay) || []}
          projects={projects}
          members={members}
          onClose={() => setSelectedDay(null)}
          onOpenTask={(task) => {
            setSelectedDay(null);
            onOpenTask(task);
          }}
          onToggleTask={onToggleTask}
          onNewTask={() => {
            const ymd = selectedDay;
            setSelectedDay(null);
            onNewTaskOnDate(ymd);
          }}
          onNewMilestone={() => {
            const ymd = selectedDay;
            setSelectedDay(null);
            onOpenMilestone(null, ymd);
          }}
          onOpenMilestone={(milestone) => {
            setSelectedDay(null);
            onOpenMilestone(milestone);
          }}
        />
      )}
    </section>
  );
}

function DayModal({
  ymd,
  tasks,
  milestones,
  projects,
  members,
  onClose,
  onOpenTask,
  onToggleTask,
  onNewTask,
  onNewMilestone,
  onOpenMilestone,
}: {
  ymd: string;
  tasks: PmTask[];
  milestones: PmMilestone[];
  projects: PmProject[];
  members: PmMember[];
  onClose: () => void;
  onOpenTask: (task: PmTask) => void;
  onToggleTask: (task: PmTask) => void;
  onNewTask: () => void;
  onNewMilestone: () => void;
  onOpenMilestone: (milestone: PmMilestone) => void;
}) {
  const { t, lang } = useAdminI18n();
  const dateLocale = lang === 'en' ? enUS : es;
  const formatted = format(
    parseISO(ymd),
    lang === 'en' ? 'EEEE, MMMM d' : "EEEE d 'de' MMMM",
    { locale: dateLocale }
  ).replace(/^./, (letter) => letter.toUpperCase());

  return (
    <div className="pm-modal-backdrop" onMouseDown={onClose} role="presentation">
      <div
        className="pm-modal"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={formatted}
      >
        <header className="pm-modal-head">
          <div>
            <p className="pm-eyebrow">{ymd}</p>
            <h2>{formatted}</h2>
          </div>
          <button className="pm-icon-btn" onClick={onClose} aria-label={t('Cerrar', 'Close')}>
            <X size={18} />
          </button>
        </header>

        <div className="pm-modal-body">
          {milestones.length > 0 && (
            <div className="pm-field">
              <span>{t('Hitos', 'Milestones')}</span>
              <div className="pm-day-list">
                {milestones.map((milestone) => (
                  <button
                    key={milestone.id}
                    className="pm-day-row"
                    onClick={() => onOpenMilestone(milestone)}
                    type="button"
                  >
                    <Flag size={13} />
                    <span>{milestone.title}</span>
                    <small>
                      {t(
                        MILESTONE_STATUS_LABEL[milestone.status],
                        MILESTONE_EN[milestone.status]
                      )}
                    </small>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pm-field">
            <span>
              {t('Tareas', 'Tasks')} · {tasks.length}
            </span>
            {tasks.length === 0 && (
              <p className="pm-muted">
                {t('No hay tareas programadas este día.', 'No tasks scheduled for this day.')}
              </p>
            )}
            <div className="pm-day-list">
              {tasks.map((task) => {
                const project = projects.find((item) => item.id === task.project_id);
                const done = task.status === 'hecho';
                return (
                  <div key={task.id} className="pm-day-row">
                    <button
                      type="button"
                      className={`pm-check ${done ? 'is-done' : ''}`}
                      onClick={() => onToggleTask(task)}
                      aria-label={done ? t('Reabrir', 'Reopen') : t('Marcar hecha', 'Mark as done')}
                    >
                      {done && <Check size={12} />}
                    </button>
                    <span className="pm-dot" style={{ background: taskAccent(task, members, project?.color || 'var(--acc)') }} />
                    <div
                      role="button"
                      tabIndex={0}
                      className={`pm-day-title ${done ? 'is-done' : ''}`}
                      onClick={() => {
                        if ((window.getSelection()?.toString() || '').trim()) return;
                        onOpenTask(task);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onOpenTask(task);
                        }
                      }}
                    >
                      {task.title}
                    </div>
                    <small>{project?.name || t('Sin proyecto', 'No project')}</small>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <footer className="pm-modal-foot">
          <div className="pm-modal-actions">
            <button className="pm-ghost-btn" onClick={onNewMilestone} type="button">
              <Flag size={14} /> {t('Nuevo hito', 'New milestone')}
            </button>
            <button className="pm-primary-btn" onClick={onNewTask} type="button">
              <Plus size={14} /> {t('Nueva tarea', 'New task')}
            </button>
          </div>
          <button className="pm-ghost-btn" onClick={onClose} type="button">
            {t('Cerrar', 'Close')}
          </button>
        </footer>
      </div>
    </div>
  );
}

function projectColor(projects: PmProject[], task: PmTask) {
  return projects.find((project) => project.id === task.project_id)?.color || 'var(--acc)';
}

function memberNames(members: PmMember[], task: PmTask) {
  return task.assignee_ids
    .map((id) => members.find((member) => member.id === id)?.name.split(' ')[0] || '')
    .filter(Boolean)
    .join(' · ');
}
