// Origen: subagente implementador · zai-coding-plan/glm-5.4 · razonamiento: high · 2026-12-26 · sesión ses_d4f169794ffdJkv6KpTNiRSQMX · SVG OS, fase 01, tarea 2
// Montos de las opciones de una cotización: uno por opción, nunca sumados.

/** Una opción de cotización con su monto en la moneda de la cotización. */
export interface QuoteOptionAmount {
  /** Nombre de la opción tal como está en quote_options. Null si no tiene. */
  label: string | null;
  /** total_price de la opción. Null si no es un número finito; nunca se reemplaza por cero. */
  amount: number | null;
}

function optionLabel(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

function optionAmount(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * Devuelve una entrada por opción, en el orden recibido.
 * Nunca suma las opciones ni convierte monedas: cada monto va en la moneda de
 * su cotización. Lo desconocido (sin nombre, sin número finito) sale como null.
 * Sin dependencias para que las suites lo importen directo desde Node.
 */
export function quoteOptionAmounts(options: unknown): QuoteOptionAmount[] {
  if (!Array.isArray(options)) return [];
  return options.map((raw: unknown) => {
    const option = (raw !== null && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    return {
      label: optionLabel(option.option_name),
      amount: optionAmount(option.total_price),
    };
  });
}
