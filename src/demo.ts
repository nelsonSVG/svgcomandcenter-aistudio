// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690
import type { PmTask, PmMember, PmProject, PmMilestone } from './app/admin/board/pm-types';
import type { FinanceEntry, FinanceKind } from './lib/financeTypes';

// Synthetic data only. These switches demonstrate visibility, not server authorization.
export const profiles = [
  { id: 'luz', role: 'owner', finance: true, name: 'Luz', color: '#70a4ff' },
  { id: 'sol', role: 'admin', finance: true, name: 'Sol', color: '#d6e766' },
  { id: 'mar', role: 'admin', finance: false, name: 'Mar', color: '#f2aa75' },
  { id: 'rio', role: 'member', finance: false, name: 'Río', color: '#9ce1cf' },
] as const;
export type Profile = (typeof profiles)[number];
export const members: PmMember[] = profiles.map((p) => ({
  ...p,
  user_id: null,
  email: '',
  initials: p.name[0],
  active: true,
}));
export const routes = {
  home: ['Inicio', 'Home'],
  colibri: ['Colibrí', 'Colibrí'],
  clients: ['Clientes', 'Clients'],
  quotes: ['Cotizaciones', 'Quotes'],
  projects: ['Proyectos', 'Projects'],
  calendar: ['Calendario', 'Calendar'],
  finance: ['Finanzas', 'Finance'],
  invoices: ['Cobros', 'Receivables'],
  entries: ['Movimientos', 'Entries'],
  accounts: ['Cuentas', 'Accounts'],
  team: ['Pagos al equipo', 'Team payments'],
  users: ['Equipo y permisos', 'Team & access'],
} as const;
export type Route = keyof typeof routes;
export function allowed(p: Profile, route: string) {
  switch (route) {
    case 'home':
    case 'projects':
    case 'calendar':
    case 'clients':
    case 'quotes':
      return true;
    case 'users':
      return p.role !== 'member';
    case 'finance':
    case 'entries':
    case 'accounts':
    case 'team':
    case 'colibri':
    case 'invoices':
      return p.finance;
    default:
      return false;
  }
}
export function date(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
export const projects: PmProject[] = [
  ['atlas', 'Tienda Atlas', 'Taller Nimbo', 'Probar el pago y entregar el catálogo.', '#1f6bff'],
  ['brisa', 'Identidad Brisa', 'Estudio Orilla', 'Preparar aplicaciones y manual de marca.', '#e4a578'],
  ['tinta', 'Portal Tinta', 'Taller Nimbo', 'Validar la navegación con el equipo editorial.', '#6dc1aa'],
].map(([id, name, client_name, description, color], sort_order) => ({
  id,
  name,
  client_name,
  description,
  color,
  sort_order,
  archived_at: null,
  stage: 'activo',
  brands: ['svg'],
  external_key: null,
}));
export function newTask(project_id: string, title: string, owner: string, due: string): PmTask {
  return {
    id: crypto.randomUUID(),
    project_id,
    title,
    due,
    assignee_ids: [owner],
    priority: 'media',
    status: 'semana',
    completed_at: null,
    created_at: date(),
    updated_at: date(),
    external_key: null,
    detail: null,
    estimate_hours: null,
    blocked_by: null,
    source: null,
    quote_number: null,
    tags: [],
    subtasks: [],
    order_index: 0,
    archived_at: null,
  };
}
export const tasks: PmTask[] = [
  {
    ...newTask('atlas', 'Validar pago de prueba', 'luz', date(-1)),
    status: 'bloqueado',
    priority: 'alta',
  },
  { ...newTask('atlas', 'Ajustar imágenes de catálogo', 'mar', date()), status: 'curso' },
  { ...newTask('brisa', 'Revisar manual de marca', 'luz', date()), status: 'revision' },
  { ...newTask('brisa', 'Entregar paleta', 'rio', date(-2)), status: 'hecho', completed_at: date(-2) },
  newTask('tinta', 'Preparar prueba de navegación', 'sol', date(1)),
  newTask('atlas', 'Enviar guía de compra', 'rio', date(3)),
];
export const milestones: PmMilestone[] = [
  {
    id: 'm1',
    title: 'Entrega del catálogo',
    project_id: 'atlas',
    date: date(4),
    status: 'planeado',
    assignee_ids: [],
    note: null,
    archived_at: null,
    external_key: null,
  },
];
export const invoices = [
  { id: 'DEMO-01', project: 'atlas', total: 2400000, paid: 900000, due: date(-2) },
  { id: 'DEMO-02', project: 'brisa', total: 800000, paid: 0, due: date(5) },
  { id: 'DEMO-03', project: 'tinta', total: 600000, paid: 600000, due: date(-4) },
];
export function payment<T extends { total: number; paid: number }>(bill: T, value: number) {
  if (!Number.isSafeInteger(value) || value <= 0 || value > bill.total - bill.paid) return null;
  return { ...bill, paid: bill.paid + value };
}
export const quotes = [
  {
    id: 'C-01',
    project: 'atlas',
    name: 'Ampliación del catálogo',
    currency: 'COP',
    options: [
      { option_name: 'Esencial', total_price: 950000 },
      { option_name: 'Completa', total_price: 1800000 },
    ],
  },
  {
    id: 'C-02',
    project: 'brisa',
    name: 'Aplicaciones para redes',
    currency: 'USD',
    options: [{ option_name: 'Mensual', total_price: null as number | null }],
  },
];
function entry(
  id: string,
  project_id: string,
  kind: FinanceKind,
  concept: string,
  amount: number,
  paid_by: string | null,
  usd = false,
): FinanceEntry {
  return {
    id,
    project_id,
    kind,
    concept,
    amount,
    paid_by,
    entry_date: date(-Number(id)),
    currency: usd ? 'USD' : 'COP',
    brand: 'svg',
    amount_cop: usd ? null : amount,
    trm_used: null,
    member_id: kind === 'gasto' ? null : 'sol',
    account_id: paid_by || usd ? null : 'main',
    archived_at: null,
    created_at: date(),
    updated_at: date(),
    created_by: null,
    issuer_key: null,
    dedupe_key: id,
    dedupe_discriminator: id,
    reference: null,
    method: null,
    notes: null,
    proof_url: null,
    reimbursed_at: null,
  };
}
export const entries = [
  entry('1', 'atlas', 'gasto', 'Alojamiento', 240000, null),
  entry('2', 'brisa', 'gasto', 'Impresión de muestras', 80000, 'luz'),
  entry('3', 'tinta', 'gasto', 'Licencia editorial', 26, null, true),
  entry('4', 'brisa', 'pago_equipo', 'Anticipo de diseño', 180000, null),
  entry('5', 'atlas', 'reembolso', 'Reintegro de transporte', 45000, null),
];
export type Proposal = { task: PmTask; state: 'pending' | 'approved' | 'rejected' };
export type Work = { tasks: PmTask[]; proposal: Proposal | null };
export function decide(work: Work, approve: boolean): Work {
  if (work.proposal?.state !== 'pending') return work;
  return {
    tasks: approve ? [...work.tasks, work.proposal.task] : work.tasks,
    proposal: { ...work.proposal, state: approve ? 'approved' : 'rejected' },
  };
}
