// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · adaptación de SVG OS a113690
// Procedencia: SVG OS a113690 · modelo y razonamiento no registrados
export type PmRole = 'owner' | 'admin' | 'member';

export type PmMember = {
  id: string;
  user_id: string | null;
  email: string;
  name: string;
  full_name?: string | null;
  initials: string | null;
  color: string | null;
  avatar_url?: string | null;
  notify_email?: string | null;
  whatsapp?: string | null;
  locale?: 'es' | 'en' | null;
  calendar_token?: string | null;
  role: PmRole;
  active: boolean;
};

export type PmProject = {
  id: string;
  external_key: string | null;
  name: string;
  brands: string[];
  client_name: string | null;
  stage: 'pipeline' | 'activo' | 'pausa' | 'cerrado' | 'interno';
  color: string;
  description: string | null;
  sort_order: number;
  archived_at: string | null;
  /** Monto del contrato, para calcular el porcentaje facturado. */
  contract_amount?: number | null;
  contract_currency?: string | null;
};

export type PmSubtask = {
  id: string;
  text: string;
  done: boolean;
};

export type PmTaskStatus = 'backlog' | 'semana' | 'curso' | 'revision' | 'bloqueado' | 'hecho';
export type PmPriority = 'alta' | 'media' | 'baja';

export type PmTask = {
  id: string;
  external_key: string | null;
  project_id: string | null;
  title: string;
  detail: string | null;
  status: PmTaskStatus;
  priority: PmPriority;
  assignee_ids: string[];
  due: string | null;
  estimate_hours: number | null;
  blocked_by: string | null;
  source: string | null;
  quote_number: string | null;
  tags: string[];
  subtasks: PmSubtask[] | null;
  order_index: number;
  archived_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PmMeeting = {
  id: string;
  external_key: string | null;
  date: string;
  title: string;
  attendees: string[];
  recap_md: string | null;
  source_url: string | null;
  project_id: string | null;
};

export type PmActivity = {
  id: string;
  entity: 'task' | 'project' | 'meeting' | 'member' | 'comment' | 'milestone' | 'note';
  entity_id: string | null;
  action: string;
  detail: string | null;
  actor_id: string | null;
  created_at: string;
};

export type PmMilestoneStatus = 'planeado' | 'en_riesgo' | 'cumplido';

export type PmMilestone = {
  id: string;
  external_key: string | null;
  project_id: string | null;
  date: string;
  title: string;
  note: string | null;
  status: PmMilestoneStatus;
  assignee_ids: string[];
  archived_at: string | null;
};

export type PmNoteReply = {
  id: string;
  author_id: string | null;
  author_name: string;
  body: string;
  created_at: string;
};

export type PmNote = {
  id: string;
  author_id: string | null;
  body: string;
  task_ids: string[];
  replies: PmNoteReply[] | null;
  archived_at: string | null;
  created_at: string;
};

export type PmNotification = {
  id: string;
  member_id: string;
  actor_id: string | null;
  task_id: string | null;
  text: string;
  read: boolean;
  created_at: string;
};

export const MILESTONE_STATUSES: Array<{ id: PmMilestoneStatus; label: string }> = [
  { id: 'planeado', label: 'Planeado' },
  { id: 'en_riesgo', label: 'En riesgo' },
  { id: 'cumplido', label: 'Cumplido' },
];

export const MILESTONE_STATUS_LABEL: Record<PmMilestoneStatus, string> = {
  planeado: 'Planeado',
  en_riesgo: 'En riesgo',
  cumplido: 'Cumplido',
};

export type PmComment = {
  id: string;
  task_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
};

export const STATUS_COLUMNS: Array<{ id: PmTaskStatus; label: string; hint: string }> = [
  { id: 'backlog', label: 'Backlog', hint: 'Ideas y pendientes sin fecha' },
  { id: 'semana', label: 'Esta semana', hint: 'Comprometido para los próximos días' },
  { id: 'curso', label: 'En curso', hint: 'Se está trabajando ahora' },
  { id: 'revision', label: 'En revisión', hint: 'Esperando visto bueno' },
  { id: 'bloqueado', label: 'Bloqueado', hint: 'Depende de alguien más' },
  { id: 'hecho', label: 'Hecho', hint: 'Terminado y entregado' },
];

export const PRIORITIES: Array<{ id: PmPriority; label: string }> = [
  { id: 'alta', label: 'Alta' },
  { id: 'media', label: 'Media' },
  { id: 'baja', label: 'Baja' },
];

export const BRANDS: Array<{ id: string; label: string }> = [
  { id: 'svg', label: 'SVG' },
  { id: 'selva', label: 'Selva' },
  { id: 'lotto', label: 'Lotto' },
];

export const STAGES: Array<{ id: PmProject['stage']; label: string }> = [
  { id: 'activo', label: 'Activo' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'pausa', label: 'En pausa' },
  { id: 'interno', label: 'Interno' },
  { id: 'cerrado', label: 'Cerrado' },
];

export const STAGE_EN: Record<PmProject['stage'], string> = {
  pipeline: 'Pipeline',
  activo: 'Active',
  pausa: 'On hold',
  cerrado: 'Closed',
  interno: 'Internal',
};

export const STATUS_LABEL: Record<PmTaskStatus, string> = STATUS_COLUMNS.reduce(
  (acc, column) => ({ ...acc, [column.id]: column.label }),
  {} as Record<PmTaskStatus, string>
);

export const STATUS_EN: Record<PmTaskStatus, string> = {
  backlog: 'Backlog',
  semana: 'This week',
  curso: 'In progress',
  revision: 'In review',
  bloqueado: 'Blocked',
  hecho: 'Done',
};

export const PRIORITY_LABEL: Record<PmPriority, string> = {
  alta: 'Alta',
  media: 'Media',
  baja: 'Baja',
};

export function memberName(members: PmMember[], id: string | null | undefined): string {
  if (!id) return '';
  return members.find((member) => member.id === id)?.name || '';
}

export function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || '??'
  );
}

export function avatarForMember(member?: Partial<PmMember> | null, _name?: string) { return member?.avatar_url ?? null; }

/**
 * Color de acento de una tarea: el de las personas asignadas.
 * Con varias personas se reparte el círculo en segmentos iguales; si nadie
 * está asignado, se usa el color del proyecto como respaldo.
 */
export function taskAccent(
  task: Pick<PmTask, 'assignee_ids'>,
  members: PmMember[],
  fallback = 'var(--acc)'
): string {
  const colors = (task.assignee_ids || [])
    .map((id) => members.find((member) => member.id === id)?.color)
    .filter(Boolean) as string[];
  const unique = Array.from(new Set(colors));

  if (unique.length === 0) return fallback;
  if (unique.length === 1) return unique[0];

  const step = 100 / unique.length;
  return `conic-gradient(${unique
    .map((color, index) => `${color} ${index * step}% ${(index + 1) * step}%`)
    .join(', ')})`;
}
