// Origen: AI Studio · Gemini · 2026-12-27 · lógica pura desacoplada para SVG Command Center
import type { PmMilestone, PmProject, PmTask } from '../app/admin/board/pm-types';
import type { FinanceEntry } from './financeTypes';
import type { Profile } from '../demo';

export type InvoiceLike = {
  id: string;
  project: string;
  total: number;
  paid: number;
  due: string;
  issuer?: string;
  client?: string;
  currency?: string;
};

export type QuoteLike = {
  id: string;
  project: string;
  name: string;
  currency: string;
  mode?: 'manual' | 'custom_code' | 'assisted';
  status?: 'borrador' | 'vista_previa' | 'compartida' | 'enviada';
  valid_until?: string;
  options: Array<{ option_name: string; total_price: number | null }>;
};

export type SearchResult = {
  id: string;
  type: 'task' | 'project' | 'client' | 'quote' | 'invoice' | 'entry' | 'route';
  title: string;
  subtitle: string;
  href: string;
  taskId?: string;
};

export function plural(count: number, singular: string, pluralWord: string): string {
  return `${count} ${count === 1 ? singular : pluralWord}`;
}

export function isTaskBlocked(task: Pick<PmTask, 'status'>): boolean {
  return task.status === 'bloqueado';
}

export function isTaskOverdue(task: Pick<PmTask, 'due' | 'status'>, today: string): boolean {
  return Boolean(task.due && task.due < today && task.status !== 'hecho');
}

export function isTaskUnassigned(task: Pick<PmTask, 'assignee_ids' | 'status'>): boolean {
  return task.status !== 'hecho' && (!task.assignee_ids || task.assignee_ids.length === 0);
}

/**
 * Ordena tareas por necesidad de intervención:
 * 0. Bloqueada y vencida
 * 1. Bloqueada
 * 2. Vencida
 * 3. Sin responsable (abierta)
 * 4. Vence hoy
 * 5. En revisión / alta prioridad
 * 6. Próximas por fecha
 * 7. Hechas al final
 */
export function taskUrgencyRank(task: PmTask, today: string): number {
  if (task.status === 'hecho') return 99;
  const overdue = isTaskOverdue(task, today);
  const blocked = isTaskBlocked(task);
  const unassigned = isTaskUnassigned(task);
  if (blocked && overdue) return 0;
  if (blocked) return 1;
  if (overdue) return 2;
  if (unassigned) return 3;
  if (task.due === today) return 4;
  if (task.status === 'revision') return 5;
  if (task.priority === 'alta') return 6;
  return 7;
}

export function sortTasksByIntervention(tasks: PmTask[], today: string): PmTask[] {
  return [...tasks].sort((a, b) => {
    const rankDiff = taskUrgencyRank(a, today) - taskUrgencyRank(b, today);
    if (rankDiff !== 0) return rankDiff;
    const dueA = a.due ?? '9999-12-31';
    const dueB = b.due ?? '9999-12-31';
    if (dueA !== dueB) return dueA.localeCompare(dueB);
    return a.title.localeCompare(b.title);
  });
}

/**
 * Avance honesto de un proyecto: cuando no hay tareas, `pct` es `null`
 * para no confundir "Sin tareas" con "0 % de avance conocido".
 */
export function projectProgress(tasks: PmTask[], projectId: string, today: string) {
  const rows = tasks.filter((t) => t.project_id === projectId && !t.archived_at);
  const total = rows.length;
  const done = rows.filter((t) => t.status === 'hecho').length;
  const open = total - done;
  const blocked = rows.filter((t) => isTaskBlocked(t)).length;
  const overdue = rows.filter((t) => isTaskOverdue(t, today)).length;
  const unassigned = rows.filter((t) => isTaskUnassigned(t)).length;
  const pct = total === 0 ? null : Math.round((done / total) * 100);
  return { total, done, open, blocked, overdue, unassigned, pct };
}

export type InvoiceStatus = 'paid' | 'overdue' | 'pending';

export function invoiceStatus(bill: Pick<InvoiceLike, 'total' | 'paid' | 'due'>, today: string): InvoiceStatus {
  if (bill.paid >= bill.total) return 'paid';
  if (bill.due < today) return 'overdue';
  return 'pending';
}

export function invoiceAgingDays(due: string, today: string): number {
  const d1 = new Date(`${due}T00:00:00Z`).getTime();
  const d2 = new Date(`${today}T00:00:00Z`).getTime();
  if (Number.isNaN(d1) || Number.isNaN(d2)) return 0;
  return Math.max(0, Math.floor((d2 - d1) / 86_400_000));
}

export function invoicesTotals(bills: InvoiceLike[], today: string) {
  let invoiced = 0;
  let collected = 0;
  let outstanding = 0;
  let overdueAmount = 0;
  let overdueCount = 0;
  let pendingAmount = 0;
  let pendingCount = 0;
  let paidCount = 0;

  for (const bill of bills) {
    const remaining = Math.max(0, bill.total - bill.paid);
    invoiced += bill.total;
    collected += bill.paid;
    outstanding += remaining;
    const status = invoiceStatus(bill, today);
    if (status === 'paid') {
      paidCount += 1;
    } else if (status === 'overdue') {
      overdueCount += 1;
      overdueAmount += remaining;
    } else {
      pendingCount += 1;
      pendingAmount += remaining;
    }
  }

  return {
    invoiced,
    collected,
    outstanding,
    overdueAmount,
    overdueCount,
    pendingAmount,
    pendingCount,
    paidCount,
  };
}

/**
 * Saldo de una cuenta en COP: ingresos desde Cobros menos movimientos asignados
 * a esa cuenta que tengan conversión COP válida. Nunca incluye entradas sin tasa.
 */
export function accountBalanceCop(
  bills: InvoiceLike[],
  entries: FinanceEntry[],
  accountId: string,
): { collected: number; outflows: number; balance: number; assignedEntries: FinanceEntry[] } {
  const collected = bills.reduce((sum, b) => sum + b.paid, 0);
  const assignedEntries = entries.filter((e) => e.archived_at === null && e.account_id === accountId);
  const outflows = assignedEntries.reduce((sum, e) => sum + (e.amount_cop ?? 0), 0);
  return {
    collected,
    outflows,
    balance: collected - outflows,
    assignedEntries,
  };
}

export function unconvertedEntries(entries: FinanceEntry[]): FinanceEntry[] {
  return entries.filter((e) => e.archived_at === null && e.amount_cop === null);
}

export function pendingReimbursementEntries(entries: FinanceEntry[]): FinanceEntry[] {
  return entries.filter(
    (e) => e.archived_at === null && e.kind === 'gasto' && e.paid_by !== null && e.reimbursed_at === null,
  );
}

/**
 * Búsqueda global estrictamente acotada por permisos del perfil actual.
 * Nunca devuelve facturas, movimientos ni cuentas cuando `profile.finance` es false.
 */
export function buildGlobalSearchResults({
  query,
  profile,
  tasks,
  projects,
  milestones,
  quotes,
  invoices,
  entries,
  lang,
}: {
  query: string;
  profile: Profile;
  tasks: PmTask[];
  projects: PmProject[];
  milestones: PmMilestone[];
  quotes: QuoteLike[];
  invoices: InvoiceLike[];
  entries: FinanceEntry[];
  lang: 'es' | 'en';
}): SearchResult[] {
  const q = query.trim().toLowerCase();
  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const results: SearchResult[] = [];

  const match = (text: string | null | undefined) => !q || (text ?? '').toLowerCase().includes(q);

  for (const project of projects) {
    if (match(project.name) || match(project.client_name) || match(project.description)) {
      results.push({
        id: `project:${project.id}`,
        type: 'project',
        title: project.name,
        subtitle: `${project.client_name ?? ''} · ${lang === 'es' ? 'Proyecto' : 'Project'}`,
        href: `#projects/${project.id}`,
      });
    }
  }

  for (const task of tasks) {
    const project = task.project_id ? projectMap.get(task.project_id) : undefined;
    if (match(task.title) || match(task.detail) || match(project?.name)) {
      results.push({
        id: `task:${task.id}`,
        type: 'task',
        title: task.title,
        subtitle: `${project?.name ?? (lang === 'es' ? 'Sin proyecto' : 'No project')} · ${task.due ?? (lang === 'es' ? 'Sin fecha' : 'No date')}`,
        href: task.project_id ? `#projects/${task.project_id}/tasks` : '#projects',
        taskId: task.id,
      });
    }
  }

  for (const milestone of milestones) {
    const project = milestone.project_id ? projectMap.get(milestone.project_id) : undefined;
    if (match(milestone.title) || match(project?.name)) {
      results.push({
        id: `milestone:${milestone.id}`,
        type: 'project',
        title: milestone.title,
        subtitle: `${lang === 'es' ? 'Hito' : 'Milestone'} · ${project?.name ?? ''} · ${milestone.date}`,
        href: milestone.project_id ? `#projects/${milestone.project_id}` : '#calendar',
      });
    }
  }

  const clientNames = Array.from(new Set(projects.map((p) => p.client_name).filter(Boolean) as string[]));
  for (const client of clientNames) {
    if (match(client)) {
      results.push({
        id: `client:${client}`,
        type: 'client',
        title: client,
        subtitle: lang === 'es' ? 'Cliente' : 'Client',
        href: '#clients',
      });
    }
  }

  for (const quote of quotes) {
    const project = projectMap.get(quote.project);
    if (match(quote.id) || match(quote.name) || match(project?.name)) {
      results.push({
        id: `quote:${quote.id}`,
        type: 'quote',
        title: `${quote.id} · ${quote.name}`,
        subtitle: `${project?.name ?? ''} · ${quote.currency}`,
        href: '#quotes',
      });
    }
  }

  if (profile.finance) {
    for (const bill of invoices) {
      const project = projectMap.get(bill.project);
      if (match(bill.id) || match(project?.name) || match(bill.issuer)) {
        results.push({
          id: `invoice:${bill.id}`,
          type: 'invoice',
          title: `${bill.id} · ${project?.name ?? ''}`,
          subtitle: lang === 'es' ? 'Cobro autorizado' : 'Authorized receivable',
          href: '#invoices',
        });
      }
    }
    for (const entry of entries) {
      if (entry.archived_at !== null) continue;
      const project = entry.project_id ? projectMap.get(entry.project_id) : undefined;
      if (match(entry.concept) || match(entry.currency) || match(project?.name)) {
        results.push({
          id: `entry:${entry.id}`,
          type: 'entry',
          title: entry.concept,
          subtitle: `${project?.name ?? ''} · ${entry.currency}`,
          href: '#entries',
        });
      }
    }
  }

  return results.slice(0, q ? 16 : 10);
}

export function calculateGmf(amountCop: number, hasGmf: boolean): number {
  if (!hasGmf || amountCop <= 0) return 0;
  return Math.round(amountCop * 0.004);
}

export type FinancialHealth = {
  score: number;
  labelEs: string;
  labelEn: string;
  tone: 'ok' | 'warn' | 'danger';
  collectionRate: number;
  overdueShare: number;
  unconvertedCount: number;
};

export function computeFinancialHealth(
  bills: InvoiceLike[],
  entries: FinanceEntry[],
  today: string,
): FinancialHealth {
  const totals = invoicesTotals(bills, today);
  const collectionRate = totals.invoiced > 0 ? totals.collected / totals.invoiced : 1;
  const overdueShare = totals.invoiced > 0 ? totals.overdueAmount / totals.invoiced : 0;
  const unconvertedCount = unconvertedEntries(entries).length;
  const pendingReimbCount = pendingReimbursementEntries(entries).length;

  let score = 50 + collectionRate * 40 - overdueShare * 45 - unconvertedCount * 6 - pendingReimbCount * 4;
  score = Math.max(0, Math.min(100, Math.round(score)));

  const tone: 'ok' | 'warn' | 'danger' = score >= 75 ? 'ok' : score >= 45 ? 'warn' : 'danger';
  const labelEs = score >= 75 ? 'Saludable' : score >= 45 ? 'En atención' : 'Riesgo de liquidez';
  const labelEn = score >= 75 ? 'Healthy' : score >= 45 ? 'Needs attention' : 'Cash risk';

  return { score, labelEs, labelEn, tone, collectionRate, overdueShare, unconvertedCount };
}

export type NotificationItem = {
  id: string;
  kind: 'invoice' | 'task' | 'fx' | 'reimb' | 'followup' | 'proposal';
  titleEs: string;
  titleEn: string;
  metaEs: string;
  metaEn: string;
  href: string;
  severity: 'danger' | 'warn' | 'info';
};

export function buildNotifications({
  profile,
  tasks,
  bills,
  entries,
  followUps,
  hasPendingProposal,
  today,
}: {
  profile: Profile;
  tasks: PmTask[];
  bills: InvoiceLike[];
  entries: FinanceEntry[];
  followUps: Array<{ id: string; name: string; nextFollowUp: string; note: string }>;
  hasPendingProposal: boolean;
  today: string;
}): NotificationItem[] {
  const items: NotificationItem[] = [];

  if (profile.finance && hasPendingProposal) {
    items.push({
      id: 'notif-proposal',
      kind: 'proposal',
      titleEs: 'Propuesta de Colibrí pendiente',
      titleEn: 'Pending Colibrí proposal',
      metaEs: 'Requiere tu confirmación antes de modificar datos.',
      metaEn: 'Requires confirmation before changing data.',
      href: '#colibri',
      severity: 'info',
    });
  }

  if (profile.finance) {
    for (const bill of bills) {
      if (invoiceStatus(bill, today) === 'overdue') {
        const age = invoiceAgingDays(bill.due, today);
        items.push({
          id: `notif-inv-${bill.id}`,
          kind: 'invoice',
          titleEs: `Factura vencida: ${bill.id}`,
          titleEn: `Overdue invoice: ${bill.id}`,
          metaEs: `Vencida hace ${plural(age, 'día', 'días')} · Revisar cobro`,
          metaEn: `Overdue by ${plural(age, 'day', 'days')} · Follow up`,
          href: '#invoices',
          severity: 'danger',
        });
      }
    }
    const missing = unconvertedEntries(entries);
    if (missing.length > 0) {
      items.push({
        id: 'notif-fx',
        kind: 'fx',
        titleEs: `${plural(missing.length, 'gasto sin TRM', 'gastos sin TRM')}`,
        titleEn: `${plural(missing.length, 'expense missing FX', 'expenses missing FX')}`,
        metaEs: 'Excluidos de totales en COP hasta definir tasa.',
        metaEn: 'Excluded from COP totals until rate is set.',
        href: '#entries',
        severity: 'warn',
      });
    }
    const reimb = pendingReimbursementEntries(entries);
    if (reimb.length > 0) {
      items.push({
        id: 'notif-reimb',
        kind: 'reimb',
        titleEs: `${plural(reimb.length, 'reembolso pendiente', 'reembolsos pendientes')}`,
        titleEn: `${plural(reimb.length, 'pending reimbursement', 'pending reimbursements')}`,
        metaEs: 'Adelantos del equipo por reintegrar.',
        metaEn: 'Team advances awaiting payout.',
        href: '#team',
        severity: 'warn',
      });
    }
  }

  for (const task of tasks) {
    if (isTaskBlocked(task)) {
      items.push({
        id: `notif-blk-${task.id}`,
        kind: 'task',
        titleEs: `Tarea bloqueada: ${task.title}`,
        titleEn: `Blocked task: ${task.title}`,
        metaEs: task.blocked_by ?? 'Requiere desbloqueo del equipo',
        metaEn: task.blocked_by ?? 'Needs team unblocking',
        href: task.project_id ? `#projects/${task.project_id}` : '#projects',
        severity: 'danger',
      });
    } else if (isTaskOverdue(task, today)) {
      items.push({
        id: `notif-ov-${task.id}`,
        kind: 'task',
        titleEs: `Tarea vencida: ${task.title}`,
        titleEn: `Overdue task: ${task.title}`,
        metaEs: `Fecha objetivo: ${task.due}`,
        metaEn: `Target date: ${task.due}`,
        href: task.project_id ? `#projects/${task.project_id}` : '#projects',
        severity: 'warn',
      });
    }
  }

  for (const f of followUps) {
    if (f.nextFollowUp <= today) {
      items.push({
        id: `notif-fu-${f.id}`,
        kind: 'followup',
        titleEs: `Follow-up pendiente: ${f.name}`,
        titleEn: `Follow-up due: ${f.name}`,
        metaEs: f.note,
        metaEn: f.note,
        href: '#clients',
        severity: 'info',
      });
    }
  }

  return items;
}

export function parseExpenseFromPrompt(text: string): {
  concept: string;
  amount: number;
  currency: 'COP' | 'USD' | 'EUR';
} | null {
  const lower = text.toLowerCase();
  if (!/(gasto|gasté|gaste|pague|pagué|compra|egreso|expense)/.test(lower)) return null;
  const numMatch = text.match(/(\d[\d.,]*)/);
  if (!numMatch) return null;
  const rawNum = numMatch[1].replace(/\./g, '').replace(/,/g, '.');
  const amount = Math.round(Number(rawNum));
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const currency: 'COP' | 'USD' | 'EUR' = /\busd\b|\bd[oó]lar/i.test(text)
    ? 'USD'
    : /\beur\b|\beuro/i.test(text)
      ? 'EUR'
      : 'COP';

  const cleaned = text
    .replace(/(gasto|gasté|gaste|pague|pagué|compra|egreso|expense|de|en|por|cop|usd|eur|d[oó]lares|pesos|euros)/gi, ' ')
    .replace(numMatch[0], ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    concept: cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : 'Gasto registrado desde Colibrí',
    amount,
    currency,
  };
}

/**
 * Deriva un título breve y limpio para nombrar automáticamente un hilo de chat
 * de Colibrí a partir del primer mensaje del usuario.
 */
export function deriveThreadTitle(text: string): string {
  const clean = text
    .replace(/^(hola|buenas|hey|colibr[ií]|por favor|oye)[,:\s]*/i, '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return 'Conversación';
  const words = clean.split(' ').slice(0, 5);
  let joined = words.join(' ');
  if (joined.length > 42) {
    joined = `${joined.slice(0, 41).trim()}…`;
  }
  if (joined.startsWith('¿') || joined.startsWith('¡')) {
    return joined.length > 1
      ? `${joined[0]}${joined[1].toUpperCase()}${joined.slice(2)}`
      : joined;
  }
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

/**
 * Genera una serie suave estilo electrocardiograma / pulso para visualizar
 * la salud financiera actual (0–100) sin depender de barras rectas.
 */
export function buildHealthPulseSeries(score: number): Array<{ step: string; value: number }> {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const baseline = Math.max(18, clamped - 14);
  const peak = Math.min(100, clamped + 18);
  const dip = Math.max(6, clamped - 22);
  return [
    { step: 'S1', value: baseline },
    { step: 'S2', value: Math.min(100, baseline + 9) },
    { step: 'S3', value: dip },
    { step: 'S4', value: peak },
    { step: 'S5', value: Math.max(10, baseline - 4) },
    { step: 'S6', value: Math.min(100, clamped + 6) },
    { step: 'Hoy', value: clamped },
  ];
}

/**
 * Convierte un monto en COP, USD o EUR usando la TRM del día indicada.
 * Nunca inventa tasas ocultas: devuelve el monto redondeado en COP y la tasa usada.
 */
export function convertWithTrm(
  amount: number,
  currency: 'COP' | 'USD' | 'EUR',
  trmUsd: number,
  trmEur: number,
): { amountCop: number; trmUsed: number | null } {
  if (!Number.isFinite(amount) || amount <= 0) return { amountCop: 0, trmUsed: null };
  if (currency === 'COP') return { amountCop: Math.round(amount), trmUsed: null };
  const rate = currency === 'USD' ? trmUsd : trmEur;
  if (!Number.isFinite(rate) || rate <= 0) return { amountCop: 0, trmUsed: null };
  return { amountCop: Math.round(amount * rate), trmUsed: rate };
}

/**
 * Recomienda el modelo más costo-eficiente del proveedor activo según la tarea
 * (rápido, razonamiento, multimodal u audio/voz).
 */
export function selectOptimalModel<
  T extends { id: string; label: string; tier: 'fast' | 'reasoning' | 'multimodal' | 'voice' },
>(
  models: T[],
  taskKind: 'fast' | 'reasoning' | 'multimodal' | 'voice',
): T | undefined {
  if (!models || models.length === 0) return undefined;
  const exact = models.find((m) => m.tier === taskKind);
  if (exact) return exact;
  if (taskKind === 'voice') return models.find((m) => m.tier === 'multimodal') ?? models.find((m) => m.tier === 'fast') ?? models[0];
  if (taskKind === 'multimodal') return models.find((m) => m.tier === 'fast') ?? models[0];
  if (taskKind === 'reasoning') return models.find((m) => m.tier === 'fast') ?? models[0];
  return models[0];
}

export type FinancePeriodMode = 'month' | 'quarter' | 'semester' | 'year' | 'custom';

export function buildPeriodCashSeries(
  bills: InvoiceLike[],
  entries: FinanceEntry[],
  mode: FinancePeriodMode,
  fromDate: string,
  toDate: string,
  today: string,
): {
  rangeLabelEs: string;
  rangeLabelEn: string;
  collectedPeriod: number;
  outflowsPeriod: number;
  netPeriod: number;
  points: Array<{ label: string; cobros: number; egresos: number }>;
  filteredEntries: FinanceEntry[];
} {
  const activeEntries = entries.filter((e) => e.archived_at === null);
  const currentCollected = bills.reduce((sum, b) => sum + b.paid, 0);
  const currentOutflows = activeEntries
    .filter((e) => e.account_id === 'main')
    .reduce((sum, e) => sum + (e.amount_cop ?? 0), 0);

  // Referencia histórica sintética (12 meses) para visualizar tendencias en el laboratorio
  const historicalMonths: Array<{ key: string; es: string; en: string; cobros: number; egresos: number }> = [
    { key: 'M-11', es: 'Ene', en: 'Jan', cobros: 1200000, egresos: 580000 },
    { key: 'M-10', es: 'Feb', en: 'Feb', cobros: 1450000, egresos: 620000 },
    { key: 'M-9', es: 'Mar', en: 'Mar', cobros: 1620000, egresos: 710000 },
    { key: 'M-8', es: 'Abr', en: 'Apr', cobros: 1380000, egresos: 660000 },
    { key: 'M-7', es: 'May', en: 'May', cobros: 1740000, egresos: 790000 },
    { key: 'M-6', es: 'Jun', en: 'Jun', cobros: 1920000, egresos: 840000 },
    { key: 'M-5', es: 'Jul', en: 'Jul', cobros: 1680000, egresos: 730000 },
    { key: 'M-4', es: 'Ago', en: 'Aug', cobros: 1810000, egresos: 780000 },
    { key: 'M-3', es: 'Sep', en: 'Sep', cobros: 1520000, egresos: 640000 },
    { key: 'M-2', es: 'Oct', en: 'Oct', cobros: 1850000, egresos: 720000 },
    { key: 'M-1', es: 'Nov', en: 'Nov', cobros: 2100000, egresos: 910000 },
    { key: 'NOW', es: 'Actual', en: 'Current', cobros: currentCollected, egresos: currentOutflows },
  ];

  let slice = historicalMonths.slice(-4);
  let rangeLabelEs = 'Cuatrimestre (4 meses)';
  let rangeLabelEn = '4-Month period';
  let filteredEntries = activeEntries;

  if (mode === 'month') {
    const sem1Cob = Math.round(currentCollected * 0.22);
    const sem2Cob = Math.round(currentCollected * 0.34);
    const sem3Cob = Math.round(currentCollected * 0.24);
    const sem4Cob = currentCollected - sem1Cob - sem2Cob - sem3Cob;
    const sem1Egr = Math.round(currentOutflows * 0.25);
    const sem2Egr = Math.round(currentOutflows * 0.30);
    const sem3Egr = Math.round(currentOutflows * 0.20);
    const sem4Egr = currentOutflows - sem1Egr - sem2Egr - sem3Egr;
    const monthPoints = [
      { label: 'Sem 1', cobros: sem1Cob, egresos: sem1Egr },
      { label: 'Sem 2', cobros: sem2Cob, egresos: sem2Egr },
      { label: 'Sem 3', cobros: sem3Cob, egresos: sem3Egr },
      { label: 'Hoy', cobros: Math.max(0, sem4Cob), egresos: Math.max(0, sem4Egr) },
    ];
    return {
      rangeLabelEs: `Mes actual (${today.slice(0, 7)})`,
      rangeLabelEn: `Current month (${today.slice(0, 7)})`,
      collectedPeriod: currentCollected,
      outflowsPeriod: currentOutflows,
      netPeriod: currentCollected - currentOutflows,
      points: monthPoints,
      filteredEntries: activeEntries,
    };
  }

  if (mode === 'quarter') {
    slice = historicalMonths.slice(-4);
    rangeLabelEs = 'Cuatrimestre (últimos 4 meses)';
    rangeLabelEn = 'Quarter / 4M (last 4 months)';
  } else if (mode === 'semester') {
    slice = historicalMonths.slice(-6);
    rangeLabelEs = 'Semestre (últimos 6 meses)';
    rangeLabelEn = 'Semester (last 6 months)';
  } else if (mode === 'year') {
    slice = historicalMonths;
    rangeLabelEs = 'Año móvil (12 meses)';
    rangeLabelEn = 'Rolling year (12 months)';
  } else {
    const start = fromDate || today;
    const end = toDate || today;
    const validFrom = start <= end ? start : end;
    const validTo = start <= end ? end : start;
    filteredEntries = activeEntries.filter(
      (e) => Boolean(e.entry_date) && e.entry_date! >= validFrom && e.entry_date! <= validTo,
    );
    const entriesOut = filteredEntries
      .filter((e) => e.account_id === 'main')
      .reduce((sum, e) => sum + (e.amount_cop ?? 0), 0);
    const billsInRange = bills.filter((b) => b.due >= validFrom && b.due <= validTo);
    const billsCollected = billsInRange.reduce((sum, b) => sum + b.paid, 0);
    return {
      rangeLabelEs: `Rango ${validFrom} → ${validTo}`,
      rangeLabelEn: `Range ${validFrom} → ${validTo}`,
      collectedPeriod: billsCollected,
      outflowsPeriod: entriesOut,
      netPeriod: billsCollected - entriesOut,
      points: [
        { label: validFrom.slice(5), cobros: Math.round(billsCollected * 0.4), egresos: Math.round(entriesOut * 0.45) },
        { label: 'Mitad', cobros: Math.round(billsCollected * 0.65), egresos: Math.round(entriesOut * 0.6) },
        { label: validTo.slice(5), cobros: billsCollected, egresos: entriesOut },
      ],
      filteredEntries,
    };
  }

  const collectedPeriod = slice.reduce((sum, m) => sum + m.cobros, 0);
  const outflowsPeriod = slice.reduce((sum, m) => sum + m.egresos, 0);

  return {
    rangeLabelEs,
    rangeLabelEn,
    collectedPeriod,
    outflowsPeriod,
    netPeriod: collectedPeriod - outflowsPeriod,
    points: slice.map((m) => ({ label: m.es, cobros: m.cobros, egresos: m.egresos })),
    filteredEntries,
  };
}

/**
 * Resuelve la TRM correspondiente a la fecha exacta de un movimiento financiero.
 * Si no existe registro exacto para esa fecha, toma la fecha registrada inmediatamente anterior
 * o, en último caso, la tasa vigente de respaldo.
 */
export function resolveTrmForDate(
  dateStr: string,
  history: Record<string, { usd: number; eur: number; source: 'manual' | 'referencia_local' }>,
  fallbackUsd: number,
  fallbackEur: number,
): {
  usd: number;
  eur: number;
  matchedDate: string;
  isExact: boolean;
  source: 'manual' | 'referencia_local' | 'respaldo';
} {
  const target = (dateStr || '').trim();
  if (target && history[target]) {
    const rec = history[target];
    return { usd: rec.usd, eur: rec.eur, matchedDate: target, isExact: true, source: rec.source };
  }
  const dates = Object.keys(history).sort();
  if (target) {
    const prior = dates.filter((d) => d <= target);
    if (prior.length > 0) {
      const matched = prior[prior.length - 1];
      const rec = history[matched];
      return { usd: rec.usd, eur: rec.eur, matchedDate: matched, isExact: false, source: rec.source };
    }
  }
  if (dates.length > 0) {
    const latest = dates[dates.length - 1];
    const rec = history[latest];
    return { usd: rec.usd, eur: rec.eur, matchedDate: latest, isExact: false, source: rec.source };
  }
  return {
    usd: fallbackUsd,
    eur: fallbackEur,
    matchedDate: target || 'hoy',
    isExact: false,
    source: 'respaldo',
  };
}

export function computeProjectPortfolioMetrics(
  projectId: string,
  allTasks: PmTask[],
  allMilestones: PmMilestone[],
  today: string,
): {
  total: number;
  done: number;
  open: number;
  blocked: number;
  overdue: number;
  pct: number | null;
  healthTone: 'ok' | 'warn' | 'danger';
  nextMilestone: PmMilestone | null;
  topTasks: PmTask[];
} {
  const pTasks = sortTasksByIntervention(
    allTasks.filter((t) => t.project_id === projectId && !t.archived_at),
    today,
  );
  const done = pTasks.filter((t) => t.status === 'hecho').length;
  const open = pTasks.length - done;
  const blocked = pTasks.filter(isTaskBlocked).length;
  const overdue = pTasks.filter((t) => isTaskOverdue(t, today)).length;
  const pct = pTasks.length > 0 ? Math.round((done / pTasks.length) * 100) : null;
  const healthTone: 'ok' | 'warn' | 'danger' =
    blocked > 0 || overdue > 0 ? (blocked > 0 && overdue > 0 ? 'danger' : 'warn') : 'ok';
  const nextMilestone =
    allMilestones
      .filter((m) => m.project_id === projectId && !m.archived_at && m.status !== 'cumplido')
      .sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;

  return {
    total: pTasks.length,
    done,
    open,
    blocked,
    overdue,
    pct,
    healthTone,
    nextMilestone,
    topTasks: pTasks.slice(0, 3),
  };
}

/** Calcula débito total de una transferencia COP: recibido + GMF informado. */
export function computeTransferDebit(receivedAmountCop: number, gmfCop: number): {
  valid: boolean;
  debitTotalCop: number;
} {
  if (
    !Number.isFinite(receivedAmountCop) ||
    receivedAmountCop <= 0 ||
    !Number.isFinite(gmfCop) ||
    gmfCop < 0
  ) {
    return { valid: false, debitTotalCop: 0 };
  }
  return {
    valid: true,
    debitTotalCop: Math.round(receivedAmountCop) + Math.round(gmfCop),
  };
}

/** Detecta si una referencia ya existe en el historial de transferencias de la misma cuenta. */
export function isDuplicateTransferRef(
  reference: string,
  originAccountId: string,
  existing: Array<{ reference: string; originAccountId: string }>,
): boolean {
  const norm = reference.trim().toLowerCase();
  if (!norm) return false;
  return existing.some(
    (t) =>
      t.originAccountId === originAccountId &&
      t.reference.trim().toLowerCase() === norm,
  );
}

export const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024; // 3 MB

/** Valida tamaño de adjunto en Colibrí (rechaza archivo vacío o > 3 MB). */
export function validateAttachmentMeta(
  fileName: string,
  sizeBytes: number,
): { ok: true; isSpreadsheet: boolean } | { ok: false; reason: 'empty' | 'too_large' } {
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, reason: 'empty' };
  }
  if (sizeBytes > MAX_ATTACHMENT_BYTES) {
    return { ok: false, reason: 'too_large' };
  }
  const lower = fileName.toLowerCase();
  const isSpreadsheet = /\.(xlsx|xls|csv|ods)$/.test(lower);
  return { ok: true, isSpreadsheet };
}

/** Simulación pura del Funnel de distribución de un proyecto (no escribe pagos reales). */
export function computeFunnelSplit(params: {
  grossCop: number;
  expensesCop: number;
  reservePct: number;
  shares: Array<{ memberId: string; pct: number }>;
  baseMode: 'gross' | 'net';
}): {
  distributableCop: number;
  reserveCop: number;
  afterReserveCop: number;
  totalSharePct: number;
  allocations: Array<{ memberId: string; pct: number; amountCop: number }>;
} {
  const gross = Math.max(0, params.grossCop);
  const exp = Math.max(0, params.expensesCop);
  const distributableCop = params.baseMode === 'gross' ? gross : Math.max(0, gross - exp);
  const safeReservePct = Math.min(100, Math.max(0, params.reservePct));
  const reserveCop = Math.round((distributableCop * safeReservePct) / 100);
  const afterReserveCop = Math.max(0, distributableCop - reserveCop);
  const totalSharePct = params.shares.reduce((acc, s) => acc + Math.max(0, s.pct), 0);
  const allocations = params.shares.map((s) => {
    const pct = Math.max(0, s.pct);
    return {
      memberId: s.memberId,
      pct,
      amountCop: Math.round((afterReserveCop * pct) / 100),
    };
  });
  return { distributableCop, reserveCop, afterReserveCop, totalSharePct, allocations };
}

/** Resumen financiero por proyecto (contrato, facturado, cobrado, gasto, pendiente y sin conversión). */
export function computeProjectFinancialSummary(
  projectId: string,
  bills: InvoiceLike[],
  allEntries: FinanceEntry[],
): {
  invoicedCop: number;
  collectedCop: number;
  pendingCop: number;
  expenseCop: number;
  teamPaidCop: number;
  unconvertedCount: number;
} {
  const pBills = bills.filter((b) => b.project === projectId);
  const invoicedCop = pBills.reduce((s, b) => s + b.total, 0);
  const collectedCop = pBills.reduce((s, b) => s + b.paid, 0);
  const pendingCop = Math.max(0, invoicedCop - collectedCop);

  const pEntries = allEntries.filter((e) => e.archived_at === null && e.project_id === projectId);
  let expenseCop = 0;
  let teamPaidCop = 0;
  let unconvertedCount = 0;
  for (const e of pEntries) {
    if (e.amount_cop === null) {
      unconvertedCount += 1;
      continue;
    }
    if (e.kind === 'gasto') expenseCop += e.amount_cop;
    if (e.kind === 'pago_equipo') teamPaidCop += e.amount_cop;
  }
  return { invoicedCop, collectedCop, pendingCop, expenseCop, teamPaidCop, unconvertedCount };
}

/** Genera acta descargable en Markdown conservando proyecto, fecha y asistentes. */
export function formatMeetingMarkdown(
  meeting: {
    id: string;
    date: string;
    title: string;
    attendees: string[];
    recap_md: string | null;
    project_id: string | null;
  },
  projectName: string,
  attendeeNames: string[],
): string {
  return [
    `# ${meeting.title}`,
    '',
    `- **ID:** ${meeting.id}`,
    `- **Fecha:** ${meeting.date}`,
    `- **Ámbito / Proyecto:** ${projectName || 'Equipo completo'}`,
    `- **Asistentes:** ${attendeeNames.length ? attendeeNames.join(', ') : 'Sin asignar'}`,
    '',
    '## Acta y acuerdos',
    meeting.recap_md?.trim() || '_Sin notas registradas._',
    '',
  ].join('\n');
}

/**
 * Ordena las firmas del directorio C4a colocando primero la del usuario activo
 * comparando correo sin distinguir mayúsculas. Con `me: null` no marca ni promueve ninguna.
 * Preserva el orden relativo de las demás firmas.
 */
export function orderSignaturesForMember<T extends { key: string; email: string }>(
  me: string | null,
  signatures: T[],
): Array<T & { isMine: boolean }> {
  const normMe = me ? me.trim().toLowerCase() : '';
  const mine: Array<T & { isMine: boolean }> = [];
  const others: Array<T & { isMine: boolean }> = [];
  for (const sig of signatures) {
    const isMine = Boolean(normMe) && sig.email.trim().toLowerCase() === normMe;
    if (isMine) mine.push({ ...sig, isMine: true });
    else others.push({ ...sig, isMine: false });
  }
  return [...mine, ...others];
}

/** Suma minutos registrados de una tarea y devuelve horas con 1 decimal. */
export function sumTaskMinutes(
  entries: Array<{ task_id: string; minutes: number }>,
  taskId: string,
): { totalMinutes: number; totalHours: number } {
  const totalMinutes = entries
    .filter((e) => e.task_id === taskId && Number.isFinite(e.minutes) && e.minutes > 0)
    .reduce((acc, e) => acc + Math.round(e.minutes), 0);
  return { totalMinutes, totalHours: Math.round((totalMinutes / 60) * 10) / 10 };
}




