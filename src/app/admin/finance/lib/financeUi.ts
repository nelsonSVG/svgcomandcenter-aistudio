// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · adaptación de SVG OS a113690
// Origen: ZCode · cheaper-inference/muse-ember-1.1 · razonamiento: no registrado · 2026-12-23 · sesión workflow "UI de finanzas y editores" · continúa docs/finance-crm-map.md
/** Formato COP es-CO sin decimales cuando el monto es entero. */
export function formatCop(value: number): string {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
}

/** Formato de monto en su moneda original. */
export function formatAmount(value: number, currency: string): string {
  if (currency === 'COP') return formatCop(value);
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
}

/** Fecha ISO YYYY-MM-DD a texto corto es-CO. */
export function formatDateShort(iso: string | null): string {
  if (!iso) return '-';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}
