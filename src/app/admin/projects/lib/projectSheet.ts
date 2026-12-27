// Origen: subagente implementador · zai-coding-plan/glm-5.4 · razonamiento: high · 2026-12-26 · sesión ses_d4f169794ffdJkv6KpTNiRSQMX · SVG OS, fase 01, tarea 4

/**
 * Lógica pura de la ficha de proyecto (/admin/projects/[id]).
 * Este archivo no tiene importaciones a propósito: la prueba
 * scripts/test-project-sheet.mjs lo carga directo con Node.
 */

/** Secciones de la ficha, en el orden de la navegación. */
export const PROJECT_SECTIONS = ['summary', 'activity', 'tasks', 'documents', 'finance', 'conversation'] as const;

/** Secciones que solo abre el trío financiero. El permiso lo decide la página. */
export const RESTRICTED_SECTIONS = ['finance', 'conversation'] as const;

export type ProjectSection = (typeof PROJECT_SECTIONS)[number];

export const SECTION_LABELS: Record<ProjectSection, { es: string; en: string }> = {
  summary: { es: 'Resumen', en: 'Summary' },
  activity: { es: 'Actividad', en: 'Activity' },
  tasks: { es: 'Tareas', en: 'Tasks' },
  documents: { es: 'Documentos', en: 'Documents' },
  finance: { es: 'Finanzas', en: 'Finance' },
  conversation: { es: 'Conversación', en: 'Conversation' },
};

/**
 * Sección que debe pintarse. Solo vale una clave exacta (distingue mayúsculas) y,
 * si es restringida, solo cuando el permiso financiero es exactamente true.
 * Cualquier otra cosa cae a Resumen.
 */
export function resolveSection(raw: string | null | undefined, financeAllowed: boolean): ProjectSection {
  if (!raw) return 'summary';
  if (!(PROJECT_SECTIONS as readonly string[]).includes(raw)) return 'summary';
  if ((RESTRICTED_SECTIONS as readonly string[]).includes(raw) && financeAllowed !== true) return 'summary';
  return raw as ProjectSection;
}

/**
 * Columnas de pm_projects que lee la ficha. A propósito no incluyen el monto ni
 * la moneda del contrato: el Resumen se abre a todo el equipo con sesión.
 */
export const PROJECT_SHEET_COLUMNS =
  'id,external_key,name,brands,client_name,client_id,stage,color,description,archived_at';

/**
 * Entidades operativas de la bitácora. El resto de la bitácora incluye filas
 * financieras con importes que cualquier persona con sesión puede leer, así que
 * la actividad del proyecto se consulta filtrando por estas cuatro.
 */
export const ACTIVITY_ENTITIES = ['project', 'task', 'meeting', 'milestone'] as const;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACTIVITY_IDS_LIMIT = 60;

type ActivityIds = {
  tasks?: readonly string[];
  meetings?: readonly string[];
  milestones?: readonly string[];
};

/** True solo si `value` es un texto con formato uuid (la misma expresión que filtra los ids de la bitácora). */
export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value);
}

/** Ids que valen: formato uuid, sin repetir, en el orden recibido y hasta el tope. */
function validIds(ids: readonly string[] | undefined): string[] {
  if (!ids) return [];
  const valid: string[] = [];
  for (const id of ids) {
    if (valid.length >= ACTIVITY_IDS_LIMIT) break;
    if (!isUuid(id) || valid.includes(id)) continue;
    valid.push(id);
  }
  return valid;
}

/** Un grupo `and(...)` del filtro, o null si la entidad no aporta ningún id. */
function group(entity: string, ids: string[]): string | null {
  return ids.length > 0 ? `and(entity.eq.${entity},entity_id.in.(${ids.join(',')}))` : null;
}

/**
 * Filtro `or` de la bitácora de un proyecto (sin el envoltorio `or=(...)`).
 * Una fila vale si es del proyecto, o de una de sus tareas, reuniones o hitos.
 * Los grupos van en este orden: project, task, meeting, milestone. Cada entidad
 * admite hasta 60 ids. Si nada vale, devuelve null y la página no consulta.
 */
export function activityFilter(projectId: string, ids: ActivityIds): string | null {
  const groups = [
    group('project', validIds([projectId])),
    group('task', validIds(ids.tasks)),
    group('meeting', validIds(ids.meetings)),
    group('milestone', validIds(ids.milestones)),
  ].filter((part): part is string => part !== null);
  return groups.length > 0 ? groups.join(',') : null;
}
