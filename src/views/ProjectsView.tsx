// Origen: AI Studio · Gemini · 2026-12-27 · Home de Proyectos estilo Basecamp/Plane/Asana/Trello con Portafolio vivo, Kanban con alta rápida en columna, Lista y Cronograma
import { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowUpRight,
  CalendarRange,
  CheckCircle2,
  Columns3,
  Download,
  FileText,
  Flag,
  FolderKanban,
  History,
  LayoutGrid,
  List,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Send,
  X,
} from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import {
  BRANDS,
  PRIORITIES,
  STATUS_EN,
  STATUS_LABEL,
  type PmMeeting,
  type PmMilestone,
  type PmNote,
  type PmProject,
  type PmTask,
  type PmTaskStatus,
} from '@/app/admin/board/pm-types';
import {
  VIVID_PROJECT_COLORS,
  date,
  members,
  newTask,
  type ActivityEventRecord,
  type ClientRecord,
  type ProjectMemory,
  type ProjectWorkflowStage,
} from '@/demo';
import {
  computeProjectPortfolioMetrics,
  formatMeetingMarkdown,
  isTaskBlocked,
  isTaskOverdue,
  plural,
  sortTasksByIntervention,
} from '@/lib/workspaceLogic';

const STATUS_ORDER: PmTaskStatus[] = ['backlog', 'semana', 'curso', 'revision', 'bloqueado', 'hecho'];

const STATUS_DOT: Record<PmTaskStatus, string> = {
  backlog: '#64748b',
  semana: '#1f6bff',
  curso: '#ff5c00',
  revision: '#6c5ce7',
  bloqueado: '#e11d48',
  hecho: '#00b894',
};

const WORKFLOW_STAGE_LABEL: Record<ProjectWorkflowStage, { es: string; en: string }> = {
  brief_audio: { es: 'Brief / Audio', en: 'Brief / Audio' },
  prototype: { es: 'Prototipo', en: 'Prototype' },
  quoted: { es: 'Cotizado', en: 'Quoted' },
  active: { es: 'En ejecución', en: 'Active' },
  delivered: { es: 'Entregado', en: 'Delivered' },
};

export type ProjectsFilterState = {
  mode: 'cards' | 'board' | 'list' | 'timeline' | 'meetings' | 'notes' | 'activity';
  search: string;
  projectId: string;
  ownerId: string;
  status: string;
  priority: string;
  brand: string;
  onlyOverdue: boolean;
  mineOnly: boolean;
  hideDone: boolean;
};

export const DEFAULT_PROJECTS_FILTER: ProjectsFilterState = {
  mode: 'cards',
  search: '',
  projectId: '',
  ownerId: '',
  status: '',
  priority: '',
  brand: '',
  onlyOverdue: false,
  mineOnly: false,
  hideDone: false,
};

function dayDiff(fromIso: string, toIso: string) {
  const a = new Date(`${fromIso}T00:00:00`).getTime();
  const b = new Date(`${toIso}T00:00:00`).getTime();
  return Math.round((b - a) / 86400000);
}

export function ProjectsView({
  projects,
  tasks,
  milestones = [],
  meetings = [],
  onSaveMeeting,
  notes = [],
  onChangeNotes,
  activeMemberId = 'luz',
  activeMemberName = 'Luz',
  projectMemories = {},
  filter,
  onChangeFilter,
  onOpenTask,
  onNewTask,
  onQuickCreateTask,
  onMoveStatus,
  onCreateProject,
  onUpdateProject,
  clients = [],
  activityLog = [],
}: {
  projects: PmProject[];
  tasks: PmTask[];
  milestones?: PmMilestone[];
  meetings?: PmMeeting[];
  onSaveMeeting?: (meeting: PmMeeting) => void;
  notes?: PmNote[];
  onChangeNotes?: (next: PmNote[]) => void;
  activeMemberId?: string;
  activeMemberName?: string;
  projectMemories?: Record<string, ProjectMemory>;
  filter: ProjectsFilterState;
  onChangeFilter: (next: ProjectsFilterState) => void;
  onOpenTask: (task: PmTask) => void;
  onNewTask: (projectId?: string) => void;
  onQuickCreateTask?: (task: PmTask) => void;
  onMoveStatus: (taskId: string, status: PmTaskStatus) => void;
  onCreateProject: (project: PmProject) => void;
  onUpdateProject?: (project: PmProject) => void;
  clients?: ClientRecord[];
  activityLog?: ActivityEventRecord[];
}) {
  const { t, lang } = useAdminI18n();
  const today = date();
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dropCol, setDropCol] = useState<PmTaskStatus | null>(null);
  const [showNewProj, setShowNewProj] = useState(false);
  const [projName, setProjName] = useState('');
  const [projClient, setProjClient] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projColor, setProjColor] = useState<string>(VIVID_PROJECT_COLORS[1].hex);
  const [editingProject, setEditingProject] = useState<PmProject | null>(null);
  const [quickDrafts, setQuickDrafts] = useState<Partial<Record<PmTaskStatus, string>>>({});

  // T3: Meetings state
  const [editingMeeting, setEditingMeeting] = useState<PmMeeting | null>(null);

  // T4: Notes state
  const [newNoteBody, setNewNoteBody] = useState('');
  const [newNoteTaskIds, setNewNoteTaskIds] = useState<string[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [archiveConfirmNoteId, setArchiveConfirmNoteId] = useState<string | null>(null);

  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const memberMap = new Map(members.map((m) => [m.id, m]));

  const filteredTasks = sortTasksByIntervention(
    tasks.filter((task) => {
      if (filter.projectId && task.project_id !== filter.projectId) return false;
      if (filter.ownerId && !task.assignee_ids.includes(filter.ownerId)) return false;
      if (filter.mineOnly && !task.assignee_ids.includes(activeMemberId)) return false;
      if (filter.hideDone && task.status === 'hecho') return false;
      if (filter.status && task.status !== filter.status) return false;
      if (filter.priority && task.priority !== filter.priority) return false;
      if (filter.brand) {
        const proj = task.project_id ? projectMap.get(task.project_id) : undefined;
        if (!proj?.brands.includes(filter.brand)) return false;
      }
      if (filter.onlyOverdue && !isTaskOverdue(task, today)) return false;
      if (filter.search.trim()) {
        const q = filter.search.trim().toLowerCase();
        const proj = task.project_id ? projectMap.get(task.project_id) : undefined;
        if (
          !task.title.toLowerCase().includes(q) &&
          !(task.detail ?? '').toLowerCase().includes(q) &&
          !(proj?.name ?? '').toLowerCase().includes(q) &&
          !(proj?.client_name ?? '').toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    }),
    today,
  );

  const visibleProjects = filter.projectId ? projects.filter((p) => p.id === filter.projectId) : projects;
  const hasFilters = Boolean(
    filter.search ||
      filter.projectId ||
      filter.ownerId ||
      filter.status ||
      filter.priority ||
      filter.brand ||
      filter.onlyOverdue ||
      filter.mineOnly ||
      filter.hideDone,
  );
  const clearFilters = () => onChangeFilter({ ...DEFAULT_PROJECTS_FILTER, mode: filter.mode });

  const downloadMeetingMd = (mt: PmMeeting) => {
    const pName = mt.project_id ? (projectMap.get(mt.project_id)?.name ?? mt.project_id) : t('Equipo completo', 'Whole team');
    const attNames = mt.attendees.map((id) => memberMap.get(id)?.name ?? id);
    const md = formatMeetingMarkdown(mt, pName, attNames);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `acta-${mt.date}-${mt.id}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Portfolio summary KPIs
  const openTasksCount = tasks.filter((tk) => tk.status !== 'hecho').length;
  const doneTasksCount = tasks.filter((tk) => tk.status === 'hecho').length;
  const riskTasksCount = tasks.filter((tk) => isTaskBlocked(tk) || isTaskOverdue(tk, today)).length;
  const nextMilestone = [...milestones]
    .filter((m) => !m.archived_at && m.status !== 'cumplido')
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  const handleQuickAdd = (status: PmTaskStatus) => {
    const title = (quickDrafts[status] ?? '').trim();
    if (!title) return;
    const targetProject = filter.projectId || projects[0]?.id || 'atlas';
    const created: PmTask = {
      ...newTask(targetProject, title, filter.ownerId || 'luz', date(2)),
      status,
    };
    if (onQuickCreateTask) {
      onQuickCreateTask(created);
    } else {
      onNewTask(targetProject);
    }
    setQuickDrafts((prev) => ({ ...prev, [status]: '' }));
  };

  return (
    <div className="stack">
      {/* Portfolio Home KPIs */}
      <section className="kpi-grid-4" aria-label={t('Resumen del portafolio de proyectos', 'Project portfolio summary')}>
        <button
          type="button"
          className="kpi-card"
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => onChangeFilter({ ...DEFAULT_PROJECTS_FILTER, mode: 'cards' })}
        >
          <span className="kpi-label">
            <FolderKanban size={13} style={{ color: 'var(--svg-blue)' }} /> {t('Proyectos activos', 'Active projects')}
          </span>
          <strong className="kpi-value tabular">{projects.length}</strong>
          <small className="kpi-meta">{t('Todos en un solo home', 'All in one workspace')}</small>
        </button>
        <button
          type="button"
          className="kpi-card"
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => onChangeFilter({ ...filter, mode: 'board', status: '', onlyOverdue: false })}
        >
          <span className="kpi-label">
            <Columns3 size={13} style={{ color: 'var(--svg-orange)' }} /> {t('Tareas abiertas', 'Open tasks')}
          </span>
          <strong className="kpi-value tabular">{openTasksCount}</strong>
          <small className="kpi-meta">{t(`${doneTasksCount} completadas`, `${doneTasksCount} completed`)}</small>
        </button>
        <button
          type="button"
          className={`kpi-card${riskTasksCount > 0 ? ' is-alert' : ''}`}
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => onChangeFilter({ ...filter, mode: 'list', onlyOverdue: true })}
        >
          <span className="kpi-label">
            <AlertTriangle size={13} style={{ color: 'var(--svg-orange)' }} /> {t('Bloqueadas / vencidas', 'Blocked / overdue')}
          </span>
          <strong className={`kpi-value tabular ${riskTasksCount > 0 ? 'state-warn' : ''}`}>{riskTasksCount}</strong>
          <small className="kpi-meta">{t('Clic para revisar primero', 'Click to review first')}</small>
        </button>
        <button
          type="button"
          className="kpi-card"
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => onChangeFilter({ ...filter, mode: 'timeline' })}
        >
          <span className="kpi-label">
            <Flag size={13} style={{ color: '#00b894' }} /> {t('Próxima entrega', 'Next milestone')}
          </span>
          <strong className="kpi-value" style={{ fontSize: 16 }}>
            {nextMilestone ? nextMilestone.date.slice(5) : t('Sin hitos', 'None')}
          </strong>
          <small className="kpi-meta" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {nextMilestone ? nextMilestone.title : t('Agregar en calendario', 'Add in calendar')}
          </small>
        </button>
      </section>

      <div className="title" style={{ gap: 10 }}>
        <small>
          {t(
            'Alterna entre Portafolio (home por proyecto), Tablero Kanban, Lista y Cronograma.',
            'Switch between Portfolio home, Kanban Board, List, and Timeline.',
          )}
        </small>
        <div className="actions">
          <button type="button" className="btn sm primary" onClick={() => setShowNewProj((v) => !v)}>
            <Plus size={14} /> {t('Nuevo proyecto', 'New project')}
          </button>
        </div>
      </div>

      {showNewProj && (
        <form
          className="panel stack-sm"
          onSubmit={(e) => {
            e.preventDefault();
            if (!projName.trim()) return;
            const id =
              projName
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .slice(0, 20) +
              '-' +
              Date.now().toString().slice(-3);
            onCreateProject({
              id,
              name: projName.trim(),
              client_name: projClient.trim() || t('Cliente interno', 'Internal client'),
              description: projDesc.trim() || t('Proyecto creado en la demo.', 'Project created in demo.'),
              color: projColor,
              sort_order: projects.length,
              archived_at: null,
              stage: 'activo',
              brands: ['svg'],
              external_key: null,
            });
            setProjName('');
            setProjClient('');
            setProjDesc('');
            setShowNewProj(false);
          }}
        >
          <h3>{t('Crear proyecto', 'Create project')}</h3>
          <div className="dialog-grid-2">
            <label>
              {t('Nombre del proyecto', 'Project name')}
              <input
                required
                value={projName}
                onChange={(e) => setProjName(e.target.value)}
                placeholder="Ej. Web Estudio Sol"
              />
            </label>
            <label>
              {t('Cliente', 'Client')}
              <input
                value={projClient}
                onChange={(e) => setProjClient(e.target.value)}
                placeholder="Ej. Taller Nimbo"
              />
            </label>
          </div>
          <label>
            {t('Objetivo / descripción', 'Goal / description')}
            <input value={projDesc} onChange={(e) => setProjDesc(e.target.value)} />
          </label>
          <div className="stack-sm" style={{ gap: 6 }}>
            <small style={{ fontWeight: 600, color: 'var(--soft)' }}>
              {t('Color vivo del proyecto', 'Vivid project color')}
            </small>
            <div className="proj-color-swatches" role="radiogroup" aria-label={t('Color del proyecto', 'Project color')}>
              {VIVID_PROJECT_COLORS.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  role="radio"
                  aria-checked={projColor === sw.hex}
                  aria-label={lang === 'es' ? sw.labelEs : sw.labelEn}
                  title={lang === 'es' ? sw.labelEs : sw.labelEn}
                  className={`proj-color-swatch${projColor === sw.hex ? ' is-selected' : ''}`}
                  style={{ background: sw.hex }}
                  onClick={() => setProjColor(sw.hex)}
                />
              ))}
            </div>
          </div>
          <div className="actions">
            <button className="btn primary">{t('Guardar proyecto', 'Save project')}</button>
            <button type="button" className="btn ghost" onClick={() => setShowNewProj(false)}>
              {t('Cancelar', 'Cancel')}
            </button>
          </div>
        </form>
      )}

      {editingProject && (
        <form
          className="panel stack-sm"
          aria-label={t('Editar proyecto', 'Edit project')}
          onSubmit={(e) => {
            e.preventDefault();
            if (!editingProject.name.trim()) return;
            onUpdateProject?.({
              ...editingProject,
              name: editingProject.name.trim(),
              client_name: editingProject.client_name?.trim() || t('Cliente interno', 'Internal client'),
              description: editingProject.description?.trim() || '',
            });
            setEditingProject(null);
          }}
        >
          <div className="title">
            <div>
              <h3>{t(`Editar proyecto · ${editingProject.id}`, `Edit project · ${editingProject.id}`)}</h3>
              <small>
                {t(
                  'Operaciones internas (pm_projects). Distinto del portafolio público del sitio web (/admin/projects).',
                  'Internal operations (pm_projects). Distinct from the public website portfolio (/admin/projects).',
                )}
              </small>
            </div>
            <button type="button" className="btn sm ghost icon" aria-label={t('Cerrar edición', 'Close edit')} onClick={() => setEditingProject(null)}>
              <X size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="dialog-grid-2">
            <label>
              {t('Nombre del proyecto', 'Project name')}
              <input
                required
                value={editingProject.name}
                onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
              />
            </label>
            <label>
              {t('Cliente', 'Client')}
              <input
                list="proj-clients-datalist"
                value={editingProject.client_name ?? ''}
                onChange={(e) => setEditingProject({ ...editingProject, client_name: e.target.value })}
              />
              <datalist id="proj-clients-datalist">
                {clients.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </label>
          </div>
          <div className="dialog-grid-2">
            <label>
              {t('Etapa operativa', 'Operational stage')}
              <select
                value={editingProject.stage ?? 'activo'}
                onChange={(e) => setEditingProject({ ...editingProject, stage: e.target.value as PmProject['stage'] })}
              >
                <option value="cotizacion">{t('Cotización', 'Quote')}</option>
                <option value="activo">{t('Activo', 'Active')}</option>
                <option value="pausa">{t('En pausa', 'Paused')}</option>
                <option value="entregado">{t('Entregado', 'Delivered')}</option>
              </select>
            </label>
            <label>
              {t('Descripción', 'Description')}
              <input
                value={editingProject.description ?? ''}
                onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
              />
            </label>
          </div>
          <div className="proj-color-swatches" role="radiogroup" aria-label={t('Color del proyecto', 'Project color')}>
            {VIVID_PROJECT_COLORS.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                role="radio"
                aria-checked={editingProject.color === sw.hex}
                aria-label={lang === 'es' ? sw.labelEs : sw.labelEn}
                className={`proj-color-swatch${editingProject.color === sw.hex ? ' is-selected' : ''}`}
                style={{ background: sw.hex }}
                onClick={() => setEditingProject({ ...editingProject, color: sw.hex })}
              />
            ))}
          </div>
          <div className="actions">
            <button type="submit" className="btn primary">{t('Guardar cambios', 'Save changes')}</button>
            <button type="button" className="btn ghost" onClick={() => setEditingProject(null)}>
              {t('Cancelar', 'Cancel')}
            </button>
          </div>
        </form>
      )}

      <div className="filter-bar" role="search" aria-label={t('Filtros de proyectos y tareas', 'Project and task filters')}>
        <label className="search-field">
          <span className="line" style={{ gap: 6 }}>
            <Search size={14} /> {t('Buscar', 'Search')}
          </span>
          <input
            type="search"
            value={filter.search}
            placeholder={t('Ej. catálogo, pago...', 'E.g. catalog, payment...')}
            onChange={(e) => onChangeFilter({ ...filter, search: e.target.value })}
          />
        </label>
        <label>
          {t('Proyecto', 'Project')}
          <select value={filter.projectId} onChange={(e) => onChangeFilter({ ...filter, projectId: e.target.value })}>
            <option value="">{t('Todos', 'All')}</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Responsable', 'Owner')}
          <select value={filter.ownerId} onChange={(e) => onChangeFilter({ ...filter, ownerId: e.target.value })}>
            <option value="">{t('Cualquiera', 'Anyone')}</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Estado', 'Status')}
          <select value={filter.status} onChange={(e) => onChangeFilter({ ...filter, status: e.target.value })}>
            <option value="">{t('Todos', 'All')}</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {lang === 'es' ? STATUS_LABEL[s] : STATUS_EN[s]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Prioridad', 'Priority')}
          <select value={filter.priority} onChange={(e) => onChangeFilter({ ...filter, priority: e.target.value })}>
            <option value="">{t('Todas', 'All')}</option>
            {PRIORITIES.map((pr) => (
              <option key={pr.id} value={pr.id}>{pr.label}</option>
            ))}
          </select>
        </label>
        <label>
          {t('Marca', 'Brand')}
          <select value={filter.brand} onChange={(e) => onChangeFilter({ ...filter, brand: e.target.value })}>
            <option value="">{t('Todas', 'All')}</option>
            {BRANDS.map((br) => (
              <option key={br.id} value={br.id}>{br.label}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn sm"
          aria-pressed={filter.mineOnly}
          onClick={() => onChangeFilter({ ...filter, mineOnly: !filter.mineOnly })}
        >
          {t('Mis tareas', 'My tasks')}
        </button>
        <button
          type="button"
          className="btn sm"
          aria-pressed={filter.hideDone}
          onClick={() => onChangeFilter({ ...filter, hideDone: !filter.hideDone })}
        >
          {t('Ocultar hechas', 'Hide done')}
        </button>
        <button
          type="button"
          className="btn sm"
          aria-pressed={filter.onlyOverdue}
          onClick={() => onChangeFilter({ ...filter, onlyOverdue: !filter.onlyOverdue })}
        >
          {t('Solo vencidas', 'Overdue only')}
        </button>
        <div className="segmented" role="group" aria-label={t('Modo de vista', 'View mode')}>
          <button type="button" aria-pressed={filter.mode === 'cards'} onClick={() => onChangeFilter({ ...filter, mode: 'cards' })}>
            <span className="line" style={{ gap: 5 }}><LayoutGrid size={14} /> {t('Portafolio', 'Portfolio')}</span>
          </button>
          <button type="button" aria-pressed={filter.mode === 'board'} onClick={() => onChangeFilter({ ...filter, mode: 'board' })}>
            <span className="line" style={{ gap: 5 }}><Columns3 size={14} /> {t('Tablero', 'Board')}</span>
          </button>
          <button type="button" aria-pressed={filter.mode === 'list'} onClick={() => onChangeFilter({ ...filter, mode: 'list' })}>
            <span className="line" style={{ gap: 5 }}><List size={14} /> {t('Lista', 'List')}</span>
          </button>
          <button type="button" aria-pressed={filter.mode === 'timeline'} onClick={() => onChangeFilter({ ...filter, mode: 'timeline' })}>
            <span className="line" style={{ gap: 5 }}><CalendarRange size={14} /> {t('Cronograma', 'Timeline')}</span>
          </button>
          <button type="button" aria-pressed={filter.mode === 'meetings'} onClick={() => onChangeFilter({ ...filter, mode: 'meetings' })}>
            <span className="line" style={{ gap: 5 }}><FileText size={14} /> {t('Reuniones', 'Meetings')}</span>
          </button>
          <button type="button" aria-pressed={filter.mode === 'notes'} onClick={() => onChangeFilter({ ...filter, mode: 'notes' })}>
            <span className="line" style={{ gap: 5 }}><MessageSquare size={14} /> {t('Notas', 'Notes')}</span>
          </button>
          <button type="button" aria-pressed={filter.mode === 'activity'} onClick={() => onChangeFilter({ ...filter, mode: 'activity' })}>
            <span className="line" style={{ gap: 5 }}><History size={14} /> {t('Actividad', 'Activity')}</span>
          </button>
        </div>
      </div>

      <div className="filter-summary">
        <span className="tabular">
          {t(
            `Mostrando ${filteredTasks.length} de ${tasks.length} tareas en ${plural(visibleProjects.length, 'proyecto', 'proyectos')}`,
            `Showing ${filteredTasks.length} of ${tasks.length} tasks across ${plural(visibleProjects.length, 'project', 'projects')}`,
          )}
        </span>
        {hasFilters && (
          <button type="button" className="btn sm ghost" onClick={clearFilters}>
            <X size={14} /> {t('Limpiar filtros', 'Clear filters')}
          </button>
        )}
      </div>

      {/* 1. PORTFOLIO / PROJECTS HOME */}
      {filter.mode === 'cards' && (
        <div className="proj-home-grid">
          {visibleProjects.map((project) => {
            const pTasksForMetrics = filteredTasks.filter((tk) => tk.project_id === project.id);
            const metrics = computeProjectPortfolioMetrics(
              project.id,
              hasFilters ? pTasksForMetrics : tasks,
              milestones,
              today,
            );
            const mem = projectMemories[project.id];
            const stageLbl = mem ? WORKFLOW_STAGE_LABEL[mem.workflowStage] : { es: 'Activo', en: 'Active' };
            const teamIds = Array.from(
              new Set(
                tasks
                  .filter((tk) => tk.project_id === project.id)
                  .flatMap((tk) => tk.assignee_ids),
              ),
            );
            const accent = project.color || '#1f6bff';

            return (
              <article key={project.id} className="proj-card">
                <div className="proj-card-stripe" style={{ background: accent }} />
                <div className="proj-card-body">
                  <div className="proj-card-head">
                    <div style={{ minWidth: 0 }}>
                      <small style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--mute)', fontWeight: 600 }}>
                        {project.client_name}
                      </small>
                      <h2 className="proj-card-title" style={{ fontSize: 18, marginTop: 2 }}>
                        <span className="proj-card-dot" style={{ background: accent }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{project.name}</span>
                      </h2>
                    </div>
                    <span
                      className="tag-chip"
                      style={{
                        background: `${accent}1a`,
                        color: accent,
                        border: `1px solid ${accent}44`,
                      }}
                    >
                      {lang === 'es' ? stageLbl.es : stageLbl.en}
                    </span>
                  </div>

                  <p style={{ fontSize: 12.8, color: 'var(--soft)', lineHeight: 1.45 }}>
                    {project.description}
                  </p>

                  {/* Vivid progress bar */}
                  <div className="stack-sm" style={{ gap: 5 }}>
                    <div className="line" style={{ justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ color: 'var(--mute)' }}>{t('Avance real', 'Progress')}</span>
                      <strong className="tabular" style={{ color: accent }}>
                        {metrics.pct === null ? t('Sin tareas', 'No tasks') : `${metrics.pct}%`}
                      </strong>
                    </div>
                    <div className="progress-track" style={{ height: 8 }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${metrics.pct ?? 0}%`, background: accent }}
                      />
                    </div>
                  </div>

                  {/* 4 compact portfolio metrics */}
                  <div className="proj-metrics-row">
                    <div className="proj-metric">
                      <small>{t('Abiertas', 'Open')}</small>
                      <strong className="tabular">{metrics.open}</strong>
                    </div>
                    <div className="proj-metric">
                      <small>{t('Hechas', 'Done')}</small>
                      <strong className="tabular" style={{ color: '#00a382' }}>{metrics.done}</strong>
                    </div>
                    <div className="proj-metric">
                      <small>{t('Bloq.', 'Blocked')}</small>
                      <strong className={`tabular ${metrics.blocked > 0 ? 'state-danger' : ''}`}>
                        {metrics.blocked}
                      </strong>
                    </div>
                    <div className="proj-metric">
                      <small>{t('Venc.', 'Overdue')}</small>
                      <strong className={`tabular ${metrics.overdue > 0 ? 'state-warn' : ''}`}>
                        {metrics.overdue}
                      </strong>
                    </div>
                  </div>

                  {metrics.nextMilestone && (
                    <div
                      className="line"
                      style={{
                        gap: 6,
                        padding: '6px 9px',
                        borderRadius: 9,
                        background: `${accent}12`,
                        fontSize: 11.5,
                      }}
                    >
                      <Flag size={13} style={{ color: accent, flexShrink: 0 }} />
                      <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <strong>{metrics.nextMilestone.title}</strong>
                      </span>
                      <span className="tabular" style={{ color: 'var(--mute)' }}>
                        {metrics.nextMilestone.date.slice(5)}
                      </span>
                    </div>
                  )}

                  {/* Top 3 priority tasks */}
                  <div className="proj-mini-tasks">
                    {metrics.topTasks.length === 0 ? (
                      <small style={{ color: 'var(--mute)', padding: '4px 0' }}>
                        {t('Aún no hay tareas para este filtro.', 'No tasks match this filter.')}
                      </small>
                    ) : (
                      metrics.topTasks.map((tk) => {
                        const blocked = isTaskBlocked(tk);
                        const done = tk.status === 'hecho';
                        return (
                          <button
                            key={tk.id}
                            type="button"
                            className="proj-mini-task"
                            onClick={() => onOpenTask(tk)}
                          >
                            <span className="line" style={{ gap: 7, minWidth: 0, flex: 1 }}>
                              {done ? (
                                <CheckCircle2 size={14} style={{ color: '#00b894', flexShrink: 0 }} />
                              ) : (
                                <span
                                  style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: 99,
                                    background: blocked ? '#e11d48' : accent,
                                    flexShrink: 0,
                                  }}
                                />
                              )}
                              <span
                                style={{
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  textDecoration: done ? 'line-through' : undefined,
                                  opacity: done ? 0.65 : 1,
                                }}
                              >
                                {tk.title}
                              </span>
                            </span>
                            <small className="tabular" style={{ flexShrink: 0, color: blocked ? 'var(--danger)' : 'var(--mute)' }}>
                              {tk.due ? tk.due.slice(5) : ''}
                            </small>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {/* Team avatars + Actions */}
                  <div className="proj-card-foot">
                    <div className="proj-avatar-row" aria-label={t('Equipo asignado', 'Assigned team')}>
                      {teamIds.length === 0 ? (
                        <small>{t('Sin equipo', 'Unassigned')}</small>
                      ) : (
                        teamIds.map((id) => {
                          const m = memberMap.get(id);
                          if (!m) return null;
                          return (
                            <span
                              key={id}
                              className="proj-avatar-chip"
                              title={m.name}
                              style={{ background: m.color || accent }}
                            >
                              {m.initials}
                            </span>
                          );
                        })
                      )}
                    </div>
                    <div className="actions" style={{ gap: 6 }}>
                      {onUpdateProject && (
                        <button
                          type="button"
                          className="btn sm ghost icon"
                          aria-label={`${t('Editar', 'Edit')} ${project.name}`}
                          title={t('Editar proyecto', 'Edit project')}
                          onClick={() => setEditingProject(project)}
                        >
                          <Pencil size={13} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn sm"
                        onClick={() => onNewTask(project.id)}
                      >
                        <Plus size={13} /> {t('Tarea', 'Task')}
                      </button>
                      <a
                        className="btn sm primary"
                        href={`#projects/${project.id}`}
                        style={{ background: accent, borderColor: accent }}
                      >
                        {t('Abrir', 'Open')} <ArrowUpRight size={13} />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 2. KANBAN BOARD (Trello / Plane inspired) */}
      {filter.mode === 'board' && (
        <div className="kanban-scroll">
          {STATUS_ORDER.map((colStatus) => {
            const colTasks = filteredTasks.filter((tk) => tk.status === colStatus);
            const isTarget = dropCol === colStatus;
            const dotColor = STATUS_DOT[colStatus];
            return (
              <section
                key={colStatus}
                className={`kanban-col ${isTarget ? 'is-drop-target' : ''}`}
                aria-label={lang === 'es' ? STATUS_LABEL[colStatus] : STATUS_EN[colStatus]}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropCol(colStatus);
                }}
                onDragLeave={() => setDropCol(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  const taskId = e.dataTransfer.getData('text/plain') || draggingTaskId;
                  if (taskId) onMoveStatus(taskId, colStatus);
                  setDraggingTaskId(null);
                  setDropCol(null);
                }}
              >
                <div className="kanban-col-head">
                  <div className="line" style={{ gap: 7 }}>
                    <span className="kanban-col-dot" style={{ background: dotColor }} />
                    <h3 style={{ fontSize: 13 }}>
                      {lang === 'es' ? STATUS_LABEL[colStatus] : STATUS_EN[colStatus]}
                    </h3>
                  </div>
                  <span
                    className="tag-chip tabular"
                    style={{
                      padding: '1px 7px',
                      fontSize: 11,
                      background: `${dotColor}18`,
                      color: dotColor,
                    }}
                  >
                    {colTasks.length}
                  </span>
                </div>

                {colTasks.length === 0 ? (
                  <small style={{ padding: '6px 4px', color: 'var(--mute)' }}>
                    {t('Arrastra una tarjeta aquí', 'Drop a card here')}
                  </small>
                ) : (
                  colTasks.map((task) => {
                    const proj = task.project_id ? projectMap.get(task.project_id) : undefined;
                    const late = isTaskOverdue(task, today);
                    const blocked = isTaskBlocked(task);
                    const accent = proj?.color || '#1f6bff';
                    const owners = task.assignee_ids
                      .map((id) => memberMap.get(id))
                      .filter(Boolean);
                    return (
                      <div
                        key={task.id}
                        className="kanban-card kanban-card-rich"
                        draggable
                        onDragStart={(e) => {
                          setDraggingTaskId(task.id);
                          e.dataTransfer.setData('text/plain', task.id);
                        }}
                        onDragEnd={() => {
                          setDraggingTaskId(null);
                          setDropCol(null);
                        }}
                      >
                        <span className="kanban-card-stripe" style={{ background: accent }} />
                        <div className="line" style={{ justifyContent: 'space-between', gap: 5 }}>
                          <small style={{ fontSize: 10.5, fontWeight: 700, color: accent }}>
                            {proj?.name ?? t('General', 'General')}
                          </small>
                          <span className={`prio-pill ${task.priority}`}>{task.priority}</span>
                        </div>
                        <button
                          type="button"
                          style={{
                            background: 'transparent',
                            border: 0,
                            textAlign: 'left',
                            padding: 0,
                            cursor: 'pointer',
                            color: 'var(--txt)',
                          }}
                          onClick={() => onOpenTask(task)}
                        >
                          <strong style={{ fontSize: 13, lineHeight: 1.35, display: 'block' }}>
                            {task.title}
                          </strong>
                          {task.blocked_by && (
                            <small className="state-danger" style={{ display: 'block', marginTop: 2 }}>
                              {task.blocked_by}
                            </small>
                          )}
                        </button>
                        <div className="line" style={{ justifyContent: 'space-between', gap: 6, marginTop: 2 }}>
                          <div className="proj-avatar-row">
                            {owners.map((m) =>
                              m ? (
                                <span
                                  key={m.id}
                                  className="proj-avatar-chip"
                                  style={{ width: 22, height: 22, fontSize: 10, background: m.color || accent }}
                                  title={m.name}
                                >
                                  {m.initials}
                                </span>
                              ) : null,
                            )}
                          </div>
                          <small className={`tabular ${late || blocked ? 'late' : ''}`} style={{ fontSize: 11 }}>
                            {task.due ?? t('Sin fecha', 'No date')}
                          </small>
                        </div>
                        <select
                          aria-label={`${t('Mover', 'Move')} ${task.title}`}
                          value={task.status}
                          style={{ minHeight: 30, fontSize: 11.5 }}
                          onChange={(e) => onMoveStatus(task.id, e.target.value as PmTaskStatus)}
                        >
                          {STATUS_ORDER.map((s) => (
                            <option key={s} value={s}>
                              {lang === 'es' ? STATUS_LABEL[s] : STATUS_EN[s]}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })
                )}

                {onQuickCreateTask && (
                  <form
                    className="kanban-quick-add"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleQuickAdd(colStatus);
                    }}
                  >
                    <input
                      type="text"
                      placeholder={t('+ Tarjeta rápida...', '+ Quick card...')}
                      aria-label={t(`Añadir en ${STATUS_LABEL[colStatus]}`, `Add in ${STATUS_EN[colStatus]}`)}
                      value={quickDrafts[colStatus] ?? ''}
                      onChange={(e) =>
                        setQuickDrafts((prev) => ({ ...prev, [colStatus]: e.target.value }))
                      }
                    />
                    <button
                      type="submit"
                      className="btn sm"
                      style={{ minHeight: 32, padding: '0 8px' }}
                      aria-label={t('Agregar tarjeta', 'Add card')}
                    >
                      <Plus size={14} />
                    </button>
                  </form>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* 3. LIST VIEW (Asana / Plane style) */}
      {filter.mode === 'list' && (
        <section className="panel stack-sm">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <h3>{t('Sin resultados', 'No matching tasks')}</h3>
              <button type="button" className="btn sm" onClick={clearFilters}>
                {t('Limpiar filtros', 'Clear filters')}
              </button>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const proj = task.project_id ? projectMap.get(task.project_id) : undefined;
              const accent = proj?.color || '#1f6bff';
              const owners = task.assignee_ids
                .map((id) => memberMap.get(id)?.name)
                .filter(Boolean)
                .join(', ');
              const late = isTaskOverdue(task, today);
              return (
                <div key={task.id} className="row" style={{ alignItems: 'center' }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 3,
                      background: accent,
                      flexShrink: 0,
                    }}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    className="row-main"
                    style={{
                      background: 'transparent',
                      border: 0,
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                    onClick={() => onOpenTask(task)}
                  >
                    <span className="line" style={{ gap: 7, flexWrap: 'wrap' }}>
                      <span className="row-title">{task.title}</span>
                      <span className={`prio-pill ${task.priority}`}>{task.priority}</span>
                    </span>
                    <span className="row-meta">
                      <span style={{ color: accent, fontWeight: 600 }}>{proj?.name ?? t('Sin proyecto', 'No project')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{owners || t('Sin responsable', 'Unassigned')}</span>
                      <span aria-hidden="true">·</span>
                      <span className={late ? 'late tabular' : 'tabular'}>{task.due ?? t('Sin fecha', 'No date')}</span>
                    </span>
                  </button>
                  <select
                    aria-label={`${t('Estado de', 'Status of')} ${task.title}`}
                    value={task.status}
                    style={{ minHeight: 34, fontSize: 12 }}
                    onChange={(e) => onMoveStatus(task.id, e.target.value as PmTaskStatus)}
                  >
                    {STATUS_ORDER.map((s) => (
                      <option key={s} value={s}>
                        {lang === 'es' ? STATUS_LABEL[s] : STATUS_EN[s]}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* 4. TIMELINE / CRONOGRAMA (OpenProject / Asana style) */}
      {filter.mode === 'timeline' && (() => {
        const startIso = date(-3);
        const totalDays = 18;
        const todayPct = (3 / totalDays) * 100;
        const scaleLabels = [0, 3, 6, 9, 12, 15, 18].map((off) => date(off - 3).slice(5));
        const items: Array<{
          id: string;
          label: string;
          due: string;
          color: string;
          isMilestone: boolean;
          onClick?: () => void;
        }> = [
          ...milestones
            .filter((m) => !filter.projectId || m.project_id === filter.projectId)
            .map((m) => ({
              id: `ms-${m.id}`,
              label: `◆ ${m.title}`,
              due: m.date,
              color: projectMap.get(m.project_id ?? '')?.color || '#00b894',
              isMilestone: true,
            })),
          ...filteredTasks
            .filter((tk) => Boolean(tk.due))
            .map((tk) => ({
              id: tk.id,
              label: tk.title,
              due: tk.due!,
              color: projectMap.get(tk.project_id ?? '')?.color || '#1f6bff',
              isMilestone: false,
              onClick: () => onOpenTask(tk),
            })),
        ].sort((a, b) => a.due.localeCompare(b.due));

        return (
          <section className="timeline-wrap" aria-label={t('Cronograma de entregas y tareas', 'Timeline of milestones and tasks')}>
            <div className="timeline-inner">
              <div className="timeline-header">
                <strong style={{ fontSize: 12 }}>{t('Elemento / Proyecto', 'Item / Project')}</strong>
                <div className="timeline-scale tabular">
                  {scaleLabels.map((lbl, idx) => (
                    <span key={idx}>{idx === 1 ? `${lbl} (Hoy)` : lbl}</span>
                  ))}
                </div>
              </div>
              {items.map((item) => {
                const offsetEnd = Math.max(0, Math.min(totalDays, dayDiff(startIso, item.due)));
                const spanDays = item.isMilestone ? 1 : 3;
                const startOffset = Math.max(0, offsetEnd - spanDays);
                const leftPct = (startOffset / totalDays) * 100;
                const widthPct = Math.max(8, ((offsetEnd - startOffset) / totalDays) * 100);
                return (
                  <div key={item.id} className="timeline-row">
                    <button
                      type="button"
                      className="timeline-label"
                      onClick={item.onClick}
                    >
                      <span
                        className="proj-card-dot"
                        style={{
                          width: 9,
                          height: 9,
                          background: item.color,
                          borderRadius: item.isMilestone ? 99 : 3,
                        }}
                      />
                      <span style={{ fontWeight: item.isMilestone ? 700 : 500 }}>{item.label}</span>
                    </button>
                    <div className="timeline-track">
                      <span className="timeline-today-line" style={{ left: `${todayPct}%` }} title={t('Hoy', 'Today')} />
                      <button
                        type="button"
                        className="timeline-bar"
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          background: item.color,
                        }}
                        title={`${item.label} · ${item.due}`}
                        onClick={item.onClick}
                      >
                        {item.due.slice(5)}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* 5. MEETINGS & MINUTES (T3) */}
      {filter.mode === 'meetings' && (
        <section className="panel stack-sm" aria-label={t('Actas de reuniones', 'Meeting minutes')}>
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <h2>{t('Reuniones y actas', 'Meetings & minutes')}</h2>
              <small>
                {t(
                  'Crea o edita actas por proyecto o equipo completo y descárgalas en Markdown (.md).',
                  'Create or edit project or team-wide minutes and download them as Markdown (.md).',
                )}
              </small>
            </div>
            <button
              type="button"
              className="btn sm primary"
              onClick={() =>
                setEditingMeeting({
                  id: `mt-${Date.now()}`,
                  external_key: null,
                  date: today,
                  title: '',
                  attendees: [activeMemberId],
                  recap_md: '',
                  source_url: null,
                  project_id: filter.projectId || null,
                })
              }
            >
              <Plus size={14} /> {t('Nueva acta', 'New minute')}
            </button>
          </div>

          {editingMeeting && (
            <form
              className="panel stack-sm"
              onSubmit={(e) => {
                e.preventDefault();
                if (!editingMeeting.title.trim()) return;
                onSaveMeeting?.({ ...editingMeeting, title: editingMeeting.title.trim() });
                setEditingMeeting(null);
              }}
            >
              <div className="title">
                <h3>{meetings.some((m) => m.id === editingMeeting.id) ? t('Editar acta', 'Edit minute') : t('Nueva acta de reunión', 'New meeting minute')}</h3>
                <button type="button" className="btn sm ghost" onClick={() => setEditingMeeting(null)}><X size={14} /></button>
              </div>
              <div className="dialog-grid-2">
                <label>
                  {t('Título', 'Title')}
                  <input
                    required
                    value={editingMeeting.title}
                    onChange={(e) => setEditingMeeting({ ...editingMeeting, title: e.target.value })}
                    placeholder={t('Ej. Revisión semanal', 'E.g. Weekly sync')}
                  />
                </label>
                <label>
                  {t('Fecha', 'Date')}
                  <input
                    type="date"
                    required
                    value={editingMeeting.date}
                    onChange={(e) => setEditingMeeting({ ...editingMeeting, date: e.target.value })}
                  />
                </label>
                <label>
                  {t('Proyecto o equipo', 'Project or team')}
                  <select
                    value={editingMeeting.project_id ?? ''}
                    onChange={(e) => setEditingMeeting({ ...editingMeeting, project_id: e.target.value || null })}
                  >
                    <option value="">{t('Equipo completo', 'Whole team')}</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="stack-sm" style={{ gap: 6 }}>
                <small style={{ fontWeight: 600 }}>{t('Asistentes', 'Attendees')}</small>
                <div className="actions">
                  {members.map((m) => {
                    const checked = editingMeeting.attendees.includes(m.id);
                    return (
                      <label key={m.id} className="tag-chip" style={{ cursor: 'pointer', gap: 5 }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          style={{ minHeight: 'auto', width: 14, height: 14 }}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...editingMeeting.attendees, m.id]
                              : editingMeeting.attendees.filter((id) => id !== m.id);
                            setEditingMeeting({ ...editingMeeting, attendees: next });
                          }}
                        />
                        {m.name}
                      </label>
                    );
                  })}
                </div>
              </div>
              <label>
                {t('Acta y acuerdos (Markdown)', 'Minutes & action items (Markdown)')}
                <textarea
                  rows={4}
                  value={editingMeeting.recap_md ?? ''}
                  onChange={(e) => setEditingMeeting({ ...editingMeeting, recap_md: e.target.value })}
                  placeholder={t('Acuerdos, responsables y próximos pasos...', 'Agreements, owners, next steps...')}
                />
              </label>
              <div className="actions">
                <button className="btn primary">{t('Guardar acta', 'Save minute')}</button>
                <button type="button" className="btn ghost" onClick={() => setEditingMeeting(null)}>{t('Cancelar', 'Cancel')}</button>
              </div>
            </form>
          )}

          {meetings
            .filter((mt) => !filter.projectId || mt.project_id === filter.projectId)
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((mt) => {
              const pName = mt.project_id ? (projectMap.get(mt.project_id)?.name ?? mt.project_id) : t('Equipo completo', 'Whole team');
              const attNames = mt.attendees.map((id) => memberMap.get(id)?.name ?? id).join(', ');
              return (
                <article key={mt.id} className="panel stack-sm" style={{ background: 'var(--surface)' }}>
                  <div className="title">
                    <div className="row-main">
                      <span className="row-title">{mt.title}</span>
                      <small className="tabular">{mt.date} · {pName} · {attNames || t('Sin asistentes', 'No attendees')}</small>
                    </div>
                    <div className="actions">
                      <button type="button" className="btn sm" onClick={() => setEditingMeeting(mt)}>
                        <Pencil size={13} /> {t('Editar', 'Edit')}
                      </button>
                      <button type="button" className="btn sm" onClick={() => downloadMeetingMd(mt)}>
                        <Download size={13} /> .md
                      </button>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--soft)', whiteSpace: 'pre-wrap' }}>
                    {mt.recap_md || t('Sin notas registradas.', 'No notes recorded.')}
                  </p>
                </article>
              );
            })}
        </section>
      )}

      {/* 6. TEAM NOTES & THREADS (T4) */}
      {filter.mode === 'notes' && (
        <section className="panel stack-sm" aria-label={t('Notas de equipo', 'Team notes')}>
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <h2>{t('Notas de equipo', 'Team notes')}</h2>
              <small>
                {t(
                  'Distintas de los comentarios de tarea y de la memoria privada de Colibrí. Archivar una nota nunca borra la tarea vinculada.',
                  'Separate from task comments and private Colibrí memory. Archiving a note never deletes linked tasks.',
                )}
              </small>
            </div>
          </div>

          <form
            className="panel stack-sm"
            style={{ background: 'var(--surface)' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newNoteBody.trim()) return;
              const created: PmNote = {
                id: `note-${Date.now()}`,
                author_id: activeMemberId,
                body: newNoteBody.trim(),
                task_ids: newNoteTaskIds,
                replies: [],
                archived_at: null,
                created_at: today,
              };
              onChangeNotes?.([created, ...notes]);
              setNewNoteBody('');
              setNewNoteTaskIds([]);
            }}
          >
            <label>
              {t('Nueva nota para el equipo', 'New team note')}
              <textarea
                rows={2}
                required
                value={newNoteBody}
                onChange={(e) => setNewNoteBody(e.target.value)}
                placeholder={t('Comparte una decisión, contexto o aviso interno...', 'Share a decision, context, or update...')}
              />
            </label>
            <div className="actions" style={{ justifyContent: 'space-between' }}>
              <select
                value=""
                onChange={(e) => {
                  const id = e.target.value;
                  if (id && !newNoteTaskIds.includes(id)) {
                    setNewNoteTaskIds([...newNoteTaskIds, id]);
                  }
                }}
              >
                <option value="">{t('+ Vincular tarea (opcional)', '+ Link task (optional)')}</option>
                {tasks.map((tk) => (
                  <option key={tk.id} value={tk.id}>{tk.title}</option>
                ))}
              </select>
              <button className="btn sm primary">{t('Publicar nota', 'Post note')}</button>
            </div>
            {newNoteTaskIds.length > 0 && (
              <div className="actions">
                {newNoteTaskIds.map((tid) => (
                  <span key={tid} className="tag-chip info">
                    {tasks.find((tk) => tk.id === tid)?.title ?? tid}
                    <button
                      type="button"
                      style={{ border: 0, background: 'transparent', cursor: 'pointer', padding: 0, marginLeft: 4 }}
                      aria-label={t('Quitar vínculo', 'Unlink task')}
                      onClick={() => setNewNoteTaskIds(newNoteTaskIds.filter((x) => x !== tid))}
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </form>

          {notes.filter((n) => !n.archived_at).length === 0 ? (
            <div className="empty-state">
              <h3>{t('No hay notas activas', 'No active notes')}</h3>
            </div>
          ) : (
            notes
              .filter((n) => !n.archived_at)
              .map((note) => (
                <article key={note.id} className="panel stack-sm">
                  <div className="title">
                    <small className="tabular">
                      <strong>{memberMap.get(note.author_id ?? '')?.name ?? t('Equipo', 'Team')}</strong> · {note.created_at}
                    </small>
                    {archiveConfirmNoteId === note.id ? (
                      <div className="actions">
                        <small className="state-warn">{t('¿Archivar nota?', 'Archive note?')}</small>
                        <button
                          type="button"
                          className="btn sm danger"
                          onClick={() => {
                            onChangeNotes?.(
                              notes.map((n) => (n.id === note.id ? { ...n, archived_at: today } : n)),
                            );
                            setArchiveConfirmNoteId(null);
                          }}
                        >
                          {t('Confirmar archivo', 'Confirm archive')}
                        </button>
                        <button type="button" className="btn sm ghost" onClick={() => setArchiveConfirmNoteId(null)}>
                          {t('Cancelar', 'Cancel')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn sm ghost"
                        onClick={() => setArchiveConfirmNoteId(note.id)}
                      >
                        <Archive size={13} /> {t('Archivar', 'Archive')}
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.5 }}>{note.body}</p>
                  {note.task_ids.length > 0 && (
                    <div className="actions">
                      {note.task_ids.map((tid) => {
                        const tk = tasks.find((x) => x.id === tid);
                        return (
                          <button
                            key={tid}
                            type="button"
                            className="tag-chip info"
                            style={{ cursor: 'pointer' }}
                            onClick={() => tk && onOpenTask(tk)}
                          >
                            {tk?.title ?? tid}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {(note.replies ?? []).length > 0 && (
                    <div className="stack-sm" style={{ paddingLeft: 14, borderLeft: '2px solid var(--line)' }}>
                      {(note.replies ?? []).map((rep) => (
                        <div key={rep.id} style={{ fontSize: 12.5 }}>
                          <strong>{rep.author_name}</strong> <small className="tabular">· {rep.created_at}</small>
                          <p style={{ color: 'var(--soft)' }}>{rep.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <form
                    className="line"
                    style={{ gap: 8 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const body = (replyDrafts[note.id] ?? '').trim();
                      if (!body) return;
                      onChangeNotes?.(
                        notes.map((n) =>
                          n.id === note.id
                            ? {
                                ...n,
                                replies: [
                                  ...(n.replies ?? []),
                                  {
                                    id: `rep-${Date.now()}`,
                                    author_id: activeMemberId,
                                    author_name: activeMemberName,
                                    body,
                                    created_at: today,
                                  },
                                ],
                              }
                            : n,
                        ),
                      );
                      setReplyDrafts((prev) => ({ ...prev, [note.id]: '' }));
                    }}
                  >
                    <input
                      style={{ flex: 1 }}
                      placeholder={t('Responder en el hilo...', 'Reply in thread...')}
                      value={replyDrafts[note.id] ?? ''}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [note.id]: e.target.value }))}
                    />
                    <button type="submit" className="btn sm">
                      <Send size={13} /> {t('Responder', 'Reply')}
                    </button>
                  </form>
                </article>
              ))
          )}
        </section>
      )}

      {/* 7. ACTIVITY LOG (pm_activity) */}
      {filter.mode === 'activity' && (
        <section className="panel stack-sm" aria-label={t('Actividad operativa', 'Operational activity')}>
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <h2>{t('Actividad operativa (pm_activity)', 'Operational activity (pm_activity)')}</h2>
              <small>
                {t(
                  'Bitácora de cambios en proyectos, tareas, comentarios, tiempos y reuniones en esta sesión.',
                  'Log of changes across projects, tasks, comments, time entries, and meetings in this session.',
                )}
              </small>
            </div>
            <span className="tag-chip info tabular">{activityLog.length}</span>
          </div>
          {activityLog.length === 0 ? (
            <div className="empty-state">
              <h3>{t('Sin actividad registrada', 'No activity logged yet')}</h3>
            </div>
          ) : (
            <div className="stack-sm">
              {activityLog.map((ev) => (
                <div key={ev.id} className="row">
                  <div className="row-main">
                    <span className="line" style={{ gap: 6, flexWrap: 'wrap' }}>
                      <span className="tag-chip">{ev.entity}</span>
                      <strong>{ev.action}</strong>
                      <span style={{ color: 'var(--soft)' }}>{ev.detail}</span>
                    </span>
                    <small className="tabular">{ev.actor_name} · {ev.created_at}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
