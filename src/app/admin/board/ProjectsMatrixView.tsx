// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · adaptación de SVG OS a113690
// Origen: subagente implementador · zai-coding-plan/glm-5.4 · razonamiento: high · 2026-12-26 · sesión ses_d4f169794ffdJkv6KpTNiRSQMX · SVG OS, fase 01, tarea 4
'use client';

import type { HTMLAttributes } from 'react';
import { FileText, Plus } from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import {
  PmMember,
  PmProject,
  PmTask,
  STAGE_EN,
  STATUS_EN,
  STATUS_LABEL,
  avatarForMember,
  initialsOf,
} from './pm-types';

/**
 * Vista "proyectos" del tablero: una tarjeta por proyecto con sus primeras seis tareas.
 * Sin `onOpenTask` las filas se pintan sin interacción; sin `onNewTask` no aparece el botón "Tarea".
 * Con `projectHref` cada tarjeta enlaza a su ficha de proyecto.
 */
export function ProjectsMatrixView({
  tasks,
  projects,
  members,
  onOpenTask,
  onNewTask,
  projectHref,
}: {
  tasks: PmTask[];
  projects: Array<Pick<PmProject, 'id' | 'name' | 'brands' | 'stage' | 'color'>>;
  members: PmMember[];
  onOpenTask?: (task: PmTask) => void;
  onNewTask?: (projectId: string) => void;
  projectHref?: (projectId: string) => string;
}) {
  const { t } = useAdminI18n();
  return (
    <div className="pm-summary-grid">
      {projects.map((project) => {
        const pTasks = tasks.filter((item) => item.project_id === project.id);
        const done = pTasks.filter((item) => item.status === 'hecho').length;
        const open = pTasks.length - done;
        const pct = pTasks.length ? Math.round((done / pTasks.length) * 100) : null;

        return (
          <section key={project.id} className="pm-panel">
            <header className="pm-panel-head">
              <div>
                <p className="pm-eyebrow">
                  {project.brands.map((b) => b.toUpperCase()).join(' · ')} ·{' '}
                  {t(project.stage, STAGE_EN[project.stage])}
                </p>
                <h2 className="flex items-center gap-2">
                  <span className="pm-dot" style={{ background: project.color }} />
                  {project.name}
                </h2>
              </div>
              {projectHref && (
                <a
                  href={projectHref(project.id)}
                  className="pm-ghost-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f6bff]"
                >
                  <FileText size={13} strokeWidth={2} aria-hidden="true" /> {t('Ficha', 'Sheet')}
                </a>
              )}
              {onNewTask && (
                <button
                  type="button"
                  className="pm-ghost-btn"
                  onClick={() => onNewTask(project.id)}
                >
                  <Plus size={13} /> {t('Tarea', 'Task')}
                </button>
              )}
            </header>

            <div className="pm-load-bar" style={{ marginBottom: '10px' }}>
              <span style={{ width: `${pct ?? 0}%`, background: project.color || 'var(--acc)' }} />
            </div>
            <p className="pm-muted" style={{ marginBottom: '8px' }}>
              {pct === null
                ? t('Sin tareas registradas', 'No tasks yet')
                : `${t(`${open} ${open === 1 ? 'abierta' : 'abiertas'}`, `${open} open`)} · ${t(`${done} ${done === 1 ? 'hecha' : 'hechas'}`, `${done} done`)} (${pct}%)`}
            </p>

            <div className="pm-mytasks">
              {pTasks.slice(0, 6).map((task) => {
                const owners = task.assignee_ids
                  .map((id) => members.find((m) => m.id === id))
                  .filter(Boolean) as PmMember[];
                // Solo con `onOpenTask` la fila es un botón accesible y responde al clic y al teclado.
                const row: HTMLAttributes<HTMLDivElement> = onOpenTask
                  ? {
                      role: 'button',
                      tabIndex: 0,
                      onClick: () => { if ((window.getSelection()?.toString() || '').trim()) return; onOpenTask(task); },
                      onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpenTask(task); } },
                    }
                  : { style: { cursor: 'default' } };
                return (
                  <div key={task.id} className="pm-mytask" {...row}>
                    <span className="pm-dot" style={{ background: project.color }} />
                    <span className="pm-mytask-title">{task.title}</span>
                    <span className="pm-mytask-project">
                      {t(STATUS_LABEL[task.status], STATUS_EN[task.status])}
                    </span>
                    <span className="pm-avatar-stack">
                      {owners.map((o) => (
                        <span key={o.id} className="pm-avatar" title={o.name}>
                          {avatarForMember(o) ? (
                            <img src={avatarForMember(o)!} alt={o.name} />
                          ) : (
                            o.initials || initialsOf(o.name)
                          )}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
            {pTasks.length > 6 && (
              <p className="pm-muted">
                {t(`Mostrando 6 de ${pTasks.length} tareas.`, `Showing 6 of ${pTasks.length} tasks.`)}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
