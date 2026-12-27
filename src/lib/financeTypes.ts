// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · adaptación de SVG OS a113690
/**
 * Origen: ZCode · cheaper-inference/muse-ember-1.1 · razonamiento: no registrado · 2026-12-23 · sesión workflow "Esquema y tipos" · continúa docs/finance-crm-map.md
 *
 * Tipos puros y funciones de finanzas (sección 5 del mapa CRM).
 * Sin imports de Node: este archivo lo importan el cliente y el servidor.
 * Nada de formato de moneda aquí: los montos van como números en COP.
 */
export type FinanceKind = "gasto" | "pago_equipo" | "reembolso";

/** Marcas del estudio, alineadas con pm_projects.brands. */
export type FinanceBrand = "svg" | "selva" | "lotto";

/** Monedas admitidas en entradas y cuentas. */
export type FinanceCurrency = "COP" | "USD" | "EUR";
export type IssuerKeyLike = string;
export interface FinanceEntry {
  id: string;
  kind: FinanceKind;
  concept: string;
  project_id: string | null;
  brand: FinanceBrand;
  /** Beneficiario del pago o del reembolso. */
  member_id: string | null;
  /** Quién adelantó el dinero. */
  paid_by: string | null;
  account_id: string | null;
  amount: number;
  currency: FinanceCurrency;
  /** Monto ya convertido a COP. En COP es igual a amount. Nulo solo cuando falta la tasa en USD o EUR. */
  amount_cop: number | null;
  /** Tasa usada al registrar. Obligatoria en la API si la moneda no es COP y no viene amount_cop. */
  trm_used: number | null;
  /** Fecha real del movimiento en formato YYYY-MM-DD. Nula solo cuando la fecha real no consta. */
  entry_date: string | null;
  dedupe_discriminator: string;
  issuer_key: IssuerKeyLike | null;
  method: string | null;
  /** Referencia del comprobante. Nunca el número de cuenta completo. */
  reference: string | null;
  /** Enlace al soporte. El servidor nunca lo descarga. */
  proof_url: string | null;
  notes: string | null;
  /** Momento en que el gasto adelantado quedó reembolsado. Nulo mientras está pendiente. */
  reimbursed_at: string | null;
  /** Clave de detección de duplicados, calculada en el servidor. */
  dedupe_key: string;
  /** Actor que creó la entrada. Nulo solo en cargas de agente sin miembro resoluble. */
  created_by: string | null;
  /** Nada se borra: se archiva. Las archivadas no suman en los resúmenes. */
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}
export interface FinanceSummary {
  /** Entradas no archivadas consideradas. */
  count: number;
  /** Suma de gastos operativos convertidos. Nunca incluye reembolsos. */
  gastoCop: number;
  /** Suma de pagos al equipo convertidos. */
  pagoEquipoCop: number;
  /** Suma de reembolsos ya registrados convertidos. */
  reembolsoCop: number;
  /** Gasto operativo por proyecto. La clave sin-proyecto agrupa las entradas sin proyecto. */
  gastoPorProyectoCop: Record<string, number>;
  /** Gasto adelantado pendiente de reembolso: gastos sin reimbursed_at. */
  reembolsoPendienteCop: number;
  /** Entradas en USD o EUR sin conversión. No suman en ningún total. */
  sinConvertirCount: number;
}

/** Redondeo a dos decimales para montos. */
function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Resume un conjunto de entradas en COP (sección 5 del mapa).
 * Todo suma desde amount_cop. Las archivadas se ignoran siempre.
 * Las entradas en USD o EUR con amount_cop nulo no suman y cuentan en
 * sinConvertirCount. El tipo reembolso nunca suma en gastoCop.
 * No hay campo de ingreso manual en fase 1.
 *
 * @param entries - Entradas del conjunto filtrado completo, no una página.
 * @returns Totales por clase y gasto operativo por proyecto.
 */
export function summarizeEntries(entries: FinanceEntry[]): FinanceSummary {
  let count = 0;
  let gastoCop = 0;
  let pagoEquipoCop = 0;
  let reembolsoCop = 0;
  let reembolsoPendienteCop = 0;
  let sinConvertirCount = 0;
  const gastoPorProyectoCop: Record<string, number> = {};

  for (const entry of entries) {
    if (entry.archived_at !== null) continue;
    count += 1;
    // Sin conversión no hay monto en COP que sumar: se cuenta aparte.
    if (entry.amount_cop === null) {
      sinConvertirCount += 1;
      continue;
    }
    const amountCop = entry.amount_cop;
    if (entry.kind === "gasto") {
      gastoCop += amountCop;
      const key = entry.project_id ?? "sin-proyecto";
      gastoPorProyectoCop[key] = (gastoPorProyectoCop[key] ?? 0) + amountCop;
      if (entry.paid_by && entry.reimbursed_at === null) {
        reembolsoPendienteCop += amountCop;
      }
    } else if (entry.kind === "pago_equipo") {
      pagoEquipoCop += amountCop;
    } else if (entry.kind === "reembolso") {
      reembolsoCop += amountCop;
    }
  }

  return {
    count,
    gastoCop: round2(gastoCop),
    pagoEquipoCop: round2(pagoEquipoCop),
    reembolsoCop: round2(reembolsoCop),
    gastoPorProyectoCop: Object.fromEntries(
      Object.entries(gastoPorProyectoCop).map(([key, value]) => [key, round2(value)]),
    ),
    reembolsoPendienteCop: round2(reembolsoPendienteCop),
    sinConvertirCount,
  };
}
