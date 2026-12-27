// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const origin = 'http://127.0.0.1:48231';
const errors = [];
try {
  for (const width of [320, 375, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4000);
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/*', (r) => {
      const u = new URL(r.request().url());
      if (u.origin !== origin || u.pathname.startsWith('/api/')) {
        errors.push('Unexpected connection');
        return r.abort();
      }
      return r.continue();
    });
    await page.goto(origin, { waitUntil: 'networkidle' });
    if (process.env.SCREENSHOTS)
      await page.screenshot({ path: `${process.env.SCREENSHOTS}/studio${width}.png` });
    const click = (name) => page.getByRole('button', { name, exact: true }).click();
    const route = async (key) => {
      const item = page.locator(`.rail a[href="#${key}"]`).last();
      if (width <= 760) await page.locator('.mobile-nav').selectOption(key);
      else await item.click();
      await page.locator(`nav a[href="#${key}"][aria-current]`).waitFor({ state: 'attached' });
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        errors.push(`${width} overflow ${key}`);
    };
    for (const key of [
      'clients',
      'quotes',
      'projects',
      'calendar',
      'finance',
      'entries',
      'accounts',
      'team',
      'users',
      'home',
    ])
      await route(key);
    await click('Nueva tarea');
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({ state: 'hidden' });
    await click('Nueva tarea');
    await page.locator('[name=title]').fill('Prueba del laboratorio');
    await click('Guardar en demo');
    await page.getByText('Prueba del laboratorio', { exact: false }).first().waitFor();
    await route('colibri');
    await click('Proponer tarea');
    await page.getByLabel('Tarea para mañana').fill('Preparar versión dos');
    await click('Preparar propuesta');
    await click('Confirmar');
    await page.getByText('Ver tareas', { exact: true }).click();
    await page.getByText('Preparar versión dos').first().waitFor();
    await route('invoices');
    await page.getByLabel('COP DEMO-01').fill('500000');
    await page.getByText('Simular abono').first().click();
    await page
      .getByRole('status')
      .getByText(/1\.000\.000/)
      .first()
      .waitFor();
    await route('accounts');
    await page.getByText(/1\.535\.000/).waitFor();
    await route('colibri');
    await click('¿Cuánto falta por cobrar?');
    await page.getByText(/1\.800\.000/).waitFor();
    await click('Proponer tarea');
    await page.getByLabel('Tarea para mañana').fill('Descartar esta propuesta');
    await click('Preparar propuesta');
    await click('Rechazar');
    await route('home');
    await page.getByText(/1\.800\.000/).waitFor();
    assert.equal(await page.getByText('Descartar esta propuesta').count(), 0);
    await click('Cambiar tema');
    await click('EN');
    for (const key of ['entries', 'finance', 'calendar', 'projects', 'quotes', 'colibri', 'home'])
      await route(key);
    for (const role of ['sol', 'mar', 'rio']) {
      await page.locator('.toolbar select').selectOption(role);
      await page.goto(origin + '/#invoices');
      if (role === 'sol') await page.locator('input[aria-label="COP DEMO-01"]').waitFor();
      else {
        await page.locator('h1').filter({ hasText: 'Today' }).waitFor();
        assert.equal(
          await page.locator('a[href="#invoices"],a[href="#colibri"],a[href="#entries"]').count(),
          0,
        );
        await page.goto(origin + '/#projects/atlas/finance');
        await page.getByText('Review tasks').waitFor();
        assert.equal(await page.getByText('DEMO-01', { exact: false }).count(), 0);
      }
    }
    await page.close();
    console.log(`${width}px OK`);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
