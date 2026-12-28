// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC
// Ampliado: AI Studio · Gemini · 2026-12-27 · pruebas para workspaceLogic (urgencia, avance honesto, caja, búsqueda RBAC)
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_PROVIDERS,
  allowed,
  buildSyntheticSignatureDirectory,
  profileSyntheticEmails,
  profiles,
  entries,
  payment,
  decide,
  newTask,
  projects,
  milestones,
  quotes,
  invoices,
} from '../src/demo.ts';
import { resolveSection } from '../src/app/admin/projects/lib/projectSheet.ts';
import { quoteOptionAmounts } from '../src/app/admin/finance/lib/quoteOptions.ts';
import { summarizeEntries } from '../src/lib/financeTypes.ts';
import {
  accountBalanceCop,
  buildGlobalSearchResults,
  buildHealthPulseSeries,
  buildNotifications,
  buildPeriodCashSeries,
  calculateGmf,
  computeFinancialHealth,
  computeFunnelSplit,
  computeProjectFinancialSummary,
  computeProjectPortfolioMetrics,
  computeTransferDebit,
  convertWithTrm,
  deriveThreadTitle,
  formatMeetingMarkdown,
  invoicesTotals,
  isDuplicateTransferRef,
  orderSignaturesForMember,
  parseExpenseFromPrompt,
  projectProgress,
  resolveTrmForDate,
  selectOptimalModel,
  sortTasksByIntervention,
  sumTaskMinutes,
  validateAttachmentMeta,
} from '../src/lib/workspaceLogic.ts';

test('un administrador comercial no hereda finanzas', () => {
  for (const route of ['finance', 'entries', 'accounts', 'invoices', 'team', 'colibri']) {
    assert.equal(allowed(profiles[2], route), false);
    assert.equal(allowed(profiles[1], route), true);
  }
  assert.equal(allowed(profiles[2], 'quotes'), true);
  assert.equal(allowed(profiles[2], 'account'), true);
  assert.equal(allowed(profiles[3], 'account'), true);
  assert.equal(allowed(profiles[3], 'users'), false);
  assert.equal(allowed(profiles[0], 'unknown'), false);
  assert.equal(resolveSection('conversation', false), 'summary');
});
test('las opciones no son acumulables y un precio sin definir no es cero', () => {
  assert.deepEqual(
    quoteOptionAmounts([{ total_price: 100 }, {}, { total_price: 0 }]).map((o) => o.amount),
    [100, null, 0],
  );
});
test('gastos no suman reembolsos ni divisas pendientes ni archivos', () => {
  const totals = summarizeEntries([...entries, { ...entries[0], archived_at: '2026-01-01' }]);
  assert.equal(totals.gastoCop, 320000);
  assert.equal(totals.sinConvertirCount, 1);
});
test('abono parcial sin sobregiro ni montos inválidos', () => {
  const invoice = { total: 100, paid: 10 };
  for (const value of [0, -1, 91, NaN, 0.1]) assert.equal(payment(invoice, value), null);
  assert.equal(payment(invoice, 40)?.paid, 50);
  assert.equal(invoice.paid, 10);
});
test('Colibrí: una decisión por propuesta; rechazar no crea la tarea', () => {
  const proposal = { state: 'pending', task: newTask('demo', 'Revisar alcance', 'luz', '2026-12-28') };
  const state = { tasks: [], proposal };
  const accepted = decide(state, true);
  assert.equal(accepted.tasks.length, 1);
  assert.equal(decide(accepted, true).tasks.length, 1);
  assert.equal(decide(decide(state, false), true).tasks.length, 0);
  assert.equal(state.tasks.length, 0);
});
test('sin tareas no equivale a 0% de avance conocido', () => {
  const empty = projectProgress([], 'atlas', '2026-12-27');
  assert.equal(empty.pct, null);
  assert.equal(empty.total, 0);
  const half = projectProgress(
    [
      { ...newTask('atlas', 'A', 'luz', '2026-12-27'), status: 'hecho' },
      { ...newTask('atlas', 'B', 'luz', '2026-12-27'), status: 'curso' },
    ],
    'atlas',
    '2026-12-27',
  );
  assert.equal(half.pct, 50);
});
test('orden por intervención: bloqueada y vencida primero, hecha al final', () => {
  const today = '2026-12-27';
  const sorted = sortTasksByIntervention(
    [
      { ...newTask('atlas', 'Hecha', 'luz', '2026-12-20'), status: 'hecho' },
      { ...newTask('atlas', 'Futura', 'luz', '2026-12-30'), status: 'semana' },
      { ...newTask('atlas', 'Sin resp', '', '2026-12-29'), status: 'semana' },
      { ...newTask('atlas', 'Bloqueada vencida', 'luz', '2026-12-25'), status: 'bloqueado' },
    ],
    today,
  );
  assert.deepEqual(
    sorted.map((t) => t.title),
    ['Bloqueada vencida', 'Sin resp', 'Futura', 'Hecha'],
  );
});
test('saldo de caja refleja abono de 500.000 COP en DEMO-01 una sola vez', () => {
  const nextBills = invoices.map((b) => (b.id === 'DEMO-01' ? (payment(b, 500000) ?? b) : b));
  const totals = invoicesTotals(nextBills, '2026-12-27');
  assert.equal(nextBills[0].total - nextBills[0].paid, 1000000);
  assert.equal(totals.outstanding, 1800000);
  const acct = accountBalanceCop(nextBills, entries, 'main');
  assert.equal(acct.balance, 1535000);
});
test('búsqueda global excluye facturas y movimientos para perfiles sin Finanzas', () => {
  const finHits = buildGlobalSearchResults({
    query: 'DEMO-01',
    profile: profiles[0],
    tasks: [],
    projects,
    milestones,
    quotes,
    invoices,
    entries,
    lang: 'es',
  });
  const salesHits = buildGlobalSearchResults({
    query: 'DEMO-01',
    profile: profiles[2],
    tasks: [],
    projects,
    milestones,
    quotes,
    invoices,
    entries,
    lang: 'es',
  });
  assert.equal(finHits.some((r) => r.type === 'invoice'), true);
  assert.equal(salesHits.some((r) => r.type === 'invoice' || r.type === 'entry'), false);
});
test('cálculo 4x1000 (GMF): aplica solo en cuentas marcadas', () => {
  assert.equal(calculateGmf(1000000, true), 4000);
  assert.equal(calculateGmf(1000000, false), 0);
  assert.equal(calculateGmf(0, true), 0);
});
test('salud financiera se mantiene entre 0 y 100 y penaliza vencidas y sin TRM', () => {
  const current = computeFinancialHealth(invoices, entries, '2026-12-27');
  assert.ok(current.score >= 0 && current.score <= 100);
  assert.equal(current.unconvertedCount, 1);
  const clean = computeFinancialHealth(
    [{ id: 'OK-1', project: 'atlas', total: 100000, paid: 100000, due: '2026-12-27', issuer: 'SVG' }],
    [],
    '2026-12-27',
  );
  assert.ok(clean.score > current.score);
  assert.equal(clean.tone, 'ok');
});
test('notificaciones ocultan alertas financieras a perfiles sin Finanzas', () => {
  const baseArgs = {
    tasks: [],
    bills: invoices,
    entries,
    followUps: [{ id: 'f1', name: 'Taller Nimbo', nextFollowUp: '2026-12-26', note: 'Llamar' }],
    hasPendingProposal: true,
    today: '2026-12-27',
  };
  const ownerNotifs = buildNotifications({ ...baseArgs, profile: profiles[0] });
  const salesNotifs = buildNotifications({ ...baseArgs, profile: profiles[2] });
  assert.equal(ownerNotifs.some((n) => n.kind === 'invoice'), true);
  assert.equal(ownerNotifs.some((n) => n.kind === 'proposal'), true);
  assert.equal(salesNotifs.some((n) => n.kind === 'invoice' || n.kind === 'fx' || n.kind === 'reimb' || n.kind === 'proposal'), false);
  assert.equal(salesNotifs.some((n) => n.kind === 'followup'), true);
});
test('parser de gastos de Colibrí detecta monto, moneda y concepto', () => {
  const cop = parseExpenseFromPrompt('gasto 50000 almuerzo equipo');
  assert.ok(cop);
  assert.equal(cop.amount, 50000);
  assert.equal(cop.currency, 'COP');
  assert.match(cop.concept, /Almuerzo/i);
  const usd = parseExpenseFromPrompt('gasté 25 usd licencia figma');
  assert.ok(usd);
  assert.equal(usd.amount, 25);
  assert.equal(usd.currency, 'USD');
  assert.equal(parseExpenseFromPrompt('¿cómo vamos con las facturas?'), null);
});
test('auto-nombrado de hilos limpia saludos y limita longitud', () => {
  assert.equal(deriveThreadTitle('Hola, ¿cuánto falta por cobrar?'), '¿Cuánto falta por cobrar?');
  assert.equal(deriveThreadTitle('colibrí: revisar gastos de alojamiento mensual para Atlas'), 'Revisar gastos de alojamiento mensual');
  assert.equal(deriveThreadTitle('   '), 'Conversación');
  assert.ok(deriveThreadTitle('palabra '.repeat(20)).length <= 42);
});
test('curva de pulso financiero devuelve 7 puntos acotados 0-100 y termina en Hoy', () => {
  const pulse = buildHealthPulseSeries(64);
  assert.equal(pulse.length, 7);
  assert.equal(pulse[pulse.length - 1].step, 'Hoy');
  assert.equal(pulse[pulse.length - 1].value, 64);
  assert.ok(pulse.every((p) => p.value >= 0 && p.value <= 100));
  const clamped = buildHealthPulseSeries(150);
  assert.equal(clamped[clamped.length - 1].value, 100);
});
test('conversión automática con TRM del día calcula COP y conserva la tasa usada', () => {
  assert.deepEqual(convertWithTrm(50000, 'COP', 4000, 4350), { amountCop: 50000, trmUsed: null });
  assert.deepEqual(convertWithTrm(25, 'USD', 4100, 4350), { amountCop: 102500, trmUsed: 4100 });
  assert.deepEqual(convertWithTrm(10, 'EUR', 4100, 4400), { amountCop: 44000, trmUsed: 4400 });
  assert.deepEqual(convertWithTrm(0, 'USD', 4100, 4400), { amountCop: 0, trmUsed: null });
});
test('catálogo IA excluye Anthropic, prioriza Google AI Studio y enruta por tarea', () => {
  assert.equal(AI_PROVIDERS[0].id, 'google-ai-studio');
  assert.equal(
    AI_PROVIDERS.some((p) => /anthropic|claude/i.test(`${p.id} ${p.name} ${p.models.map((m) => m.id).join(' ')}`)),
    false,
  );
  const google = AI_PROVIDERS[0];
  assert.equal(selectOptimalModel(google.models, 'fast')?.tier, 'fast');
  assert.equal(selectOptimalModel(google.models, 'reasoning')?.tier, 'reasoning');
  assert.equal(selectOptimalModel(google.models, 'multimodal')?.tier, 'multimodal');
  const groq = AI_PROVIDERS.find((p) => p.id === 'groq');
  assert.equal(selectOptimalModel(groq.models, 'voice')?.id, 'whisper-large-v3-turbo');
});
test('series de flujo de caja por periodo devuelven 4 puntos (mes/4M), 6 (semestre) y 12 (año)', () => {
  const m = buildPeriodCashSeries(invoices, entries, 'month', '', '', '2026-12-27');
  const q = buildPeriodCashSeries(invoices, entries, 'quarter', '', '', '2026-12-27');
  const s = buildPeriodCashSeries(invoices, entries, 'semester', '', '', '2026-12-27');
  const y = buildPeriodCashSeries(invoices, entries, 'year', '', '', '2026-12-27');
  assert.equal(m.points.length, 4);
  assert.equal(q.points.length, 4);
  assert.equal(s.points.length, 6);
  assert.equal(y.points.length, 12);
});
test('resolución de TRM por fecha exacta usa coincidencia exacta, fecha previa más cercana o respaldo', () => {
  const hist = {
    '2026-12-20': { usd: 3960, eur: 4300, source: 'referencia_local' },
    '2026-12-24': { usd: 4015, eur: 4368, source: 'referencia_local' },
    '2026-12-27': { usd: 4000, eur: 4350, source: 'manual' },
  };
  const exact = resolveTrmForDate('2026-12-24', hist, 4000, 4350);
  assert.equal(exact.isExact, true);
  assert.equal(exact.usd, 4015);
  assert.equal(exact.matchedDate, '2026-12-24');

  const prior = resolveTrmForDate('2026-12-26', hist, 4000, 4350);
  assert.equal(prior.isExact, false);
  assert.equal(prior.usd, 4015);
  assert.equal(prior.matchedDate, '2026-12-24');

  const empty = resolveTrmForDate('2026-12-27', {}, 4050, 4400);
  assert.equal(empty.source, 'respaldo');
  assert.equal(empty.usd, 4050);
});
test('métricas del portafolio de proyectos separan abiertas, hechas, bloqueadas y vencidas', () => {
  const sampleTasks = [
    { ...newTask('atlas', 'A', 'luz', '2026-12-25'), status: 'bloqueado' },
    { ...newTask('atlas', 'B', 'sol', '2026-12-28'), status: 'hecho' },
    { ...newTask('atlas', 'C', 'mar', '2026-12-29'), status: 'curso' },
  ];
  const m = computeProjectPortfolioMetrics('atlas', sampleTasks, milestones, '2026-12-27');
  assert.equal(m.total, 3);
  assert.equal(m.done, 1);
  assert.equal(m.open, 2);
  assert.equal(m.blocked, 1);
  assert.equal(m.overdue, 1);
  assert.equal(m.pct, 33);
  assert.equal(m.healthTone, 'danger');
});
test('paleta de proyectos usa colores vivos (sin naranja ni verde pálido)', () => {
  const brisa = projects.find((p) => p.id === 'brisa');
  const tinta = projects.find((p) => p.id === 'tinta');
  assert.equal(brisa?.color, '#ff5c00');
  assert.equal(tinta?.color, '#00b894');
  assert.ok(projects.every((p) => p.color !== '#e4a578' && p.color !== '#6dc1aa'));
});
test('revisión de transferencias COP calcula débito total y detecta referencia duplicada por cuenta', () => {
  assert.deepEqual(computeTransferDebit(100000, 400), { valid: true, debitTotalCop: 100400 });
  assert.deepEqual(computeTransferDebit(100000, 0), { valid: true, debitTotalCop: 100000 });
  assert.equal(computeTransferDebit(0, 0).valid, false);
  assert.equal(computeTransferDebit(50000, -10).valid, false);

  const history = [{ reference: 'TRF-001', originAccountId: 'acc-main' }];
  assert.equal(isDuplicateTransferRef(' trf-001 ', 'acc-main', history), true);
  assert.equal(isDuplicateTransferRef('TRF-001', 'acc-nu', history), false);
  assert.equal(isDuplicateTransferRef('TRF-002', 'acc-main', history), false);
});
test('validación de adjuntos en Colibrí rechaza 0 B y > 3 MB y marca hojas de cálculo', () => {
  assert.deepEqual(validateAttachmentMeta('vacio.pdf', 0), { ok: false, reason: 'empty' });
  assert.deepEqual(validateAttachmentMeta('pesado.pdf', 4 * 1024 * 1024), { ok: false, reason: 'too_large' });
  assert.deepEqual(validateAttachmentMeta('flujo.xlsx', 12000), { ok: true, isSpreadsheet: true });
  assert.deepEqual(validateAttachmentMeta('comprobante.png', 12000), { ok: true, isSpreadsheet: false });
});
test('funnel de distribución respeta base neta/bruta y porcentaje de reserva', () => {
  const net = computeFunnelSplit({
    grossCop: 1000000,
    expensesCop: 200000,
    reservePct: 10,
    baseMode: 'net',
    shares: [
      { memberId: 'luz', pct: 60 },
      { memberId: 'sol', pct: 40 },
    ],
  });
  assert.equal(net.distributableCop, 800000);
  assert.equal(net.reserveCop, 80000);
  assert.equal(net.afterReserveCop, 720000);
  assert.equal(net.allocations[0].amountCop, 432000);
  assert.equal(net.allocations[1].amountCop, 288000);
  assert.equal(net.totalSharePct, 100);

  const gross = computeFunnelSplit({
    grossCop: 1000000,
    expensesCop: 200000,
    reservePct: 0,
    baseMode: 'gross',
    shares: [{ memberId: 'luz', pct: 100 }],
  });
  assert.equal(gross.distributableCop, 1000000);
  assert.equal(gross.allocations[0].amountCop, 1000000);
});
test('resumen financiero por proyecto separa cobrado, pendiente, gasto COP y entradas sin TRM', () => {
  const atlas = computeProjectFinancialSummary('atlas', invoices, entries);
  assert.equal(atlas.invoicedCop, 2400000);
  assert.equal(atlas.collectedCop, 900000);
  assert.equal(atlas.pendingCop, 1500000);
  assert.equal(atlas.unconvertedCount >= 0, true);
  assert.equal(typeof atlas.expenseCop, 'number');
});
test('acta de reunión en Markdown conserva título, fecha, proyecto y asistentes', () => {
  const md = formatMeetingMarkdown(
    {
      id: 'mt-1',
      title: 'Revisión Atlas',
      date: '2026-12-28',
      attendees: ['luz', 'mar'],
      recap_md: 'Validar checkout.',
      project_id: 'atlas',
    },
    'Tienda Atlas',
    ['Luz', 'Mar'],
  );
  assert.match(md, /# Revisión Atlas/);
  assert.match(md, /mt-1/);
  assert.match(md, /2026-12-28/);
  assert.match(md, /Tienda Atlas/);
  assert.match(md, /Luz, Mar/);
  assert.match(md, /Validar checkout\./);
});
test('C4a firmas: ruta accesible para todos, firma propia 2da sube a 1ra (case-insensitive) y me:null no marca ninguna', () => {
  for (const p of profiles) {
    assert.equal(allowed(p, 'signatures'), true);
  }
  const dir = buildSyntheticSignatureDirectory(profileSyntheticEmails.luz);
  assert.equal(dir.signatures[1].email, 'luz.vega@example.invalid');
  assert.equal(dir.me, 'LUZ.VEGA@example.invalid');

  const ordered = orderSignaturesForMember(dir.me, dir.signatures);
  assert.deepEqual(
    ordered.map((x) => [x.key, x.isMine]),
    [
      ['luz-direccion', true],
      ['mar-admin-comercial', false],
      ['sol-finanzas', false],
    ],
  );

  const noSession = orderSignaturesForMember(null, dir.signatures);
  assert.deepEqual(
    noSession.map((x) => [x.key, x.isMine]),
    [
      ['mar-admin-comercial', false],
      ['luz-direccion', false],
      ['sol-finanzas', false],
    ],
  );
});
test('registro de tiempo por tarea suma únicamente minutos válidos de la tarea indicada', () => {
  const sample = [
    { task_id: 't1', minutes: 45 },
    { task_id: 't2', minutes: 90 },
    { task_id: 't1', minutes: 30 },
    { task_id: 't1', minutes: -10 },
  ];
  assert.deepEqual(sumTaskMinutes(sample, 't1'), { totalMinutes: 75, totalHours: 1.3 });
  assert.deepEqual(sumTaskMinutes(sample, 't2'), { totalMinutes: 90, totalHours: 1.5 });
  assert.deepEqual(sumTaskMinutes(sample, 't-none'), { totalMinutes: 0, totalHours: 0 });
});
