// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC
import test from 'node:test';
import assert from 'node:assert/strict';
import { allowed, profiles, entries, payment, decide, newTask } from '../src/demo.ts';
import { resolveSection } from '../src/app/admin/projects/lib/projectSheet.ts';
import { quoteOptionAmounts } from '../src/app/admin/finance/lib/quoteOptions.ts';
import { summarizeEntries } from '../src/lib/financeTypes.ts';

test('un administrador comercial no hereda finanzas', () => {
  for (const route of ['finance', 'entries', 'accounts', 'invoices', 'team', 'colibri']) {
    assert.equal(allowed(profiles[2], route), false);
    assert.equal(allowed(profiles[1], route), true);
  }
  assert.equal(allowed(profiles[2], 'quotes'), true);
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
