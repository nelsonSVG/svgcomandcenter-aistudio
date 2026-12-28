// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690
// Ampliado: AI Studio · Gemini · 2026-12-27 · metadatos sintéticos adicionales manteniendo invariantes
import type { PmTask, PmMember, PmProject, PmMilestone, PmMeeting } from './app/admin/board/pm-types';
import type { FinanceEntry, FinanceKind } from './lib/financeTypes';

// Synthetic data only. These switches demonstrate visibility, not server authorization.
export const profiles = [
  { id: 'luz', role: 'owner', finance: true, name: 'Luz', color: '#1f6bff' },
  { id: 'sol', role: 'admin', finance: true, name: 'Sol', color: '#a8d900' },
  { id: 'mar', role: 'admin', finance: false, name: 'Mar', color: '#ff5c00' },
  { id: 'rio', role: 'member', finance: false, name: 'Río', color: '#00b894' },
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
  signatures: ['Firmas de correo', 'Email signatures'],
  account: ['Mi perfil', 'My profile'],
} as const;
export type Route = keyof typeof routes;
export function allowed(p: Profile, route: string) {
  switch (route) {
    case 'home':
    case 'projects':
    case 'calendar':
    case 'clients':
    case 'quotes':
    case 'signatures':
    case 'account':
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
export const VIVID_PROJECT_COLORS = [
  { hex: '#1f6bff', labelEs: 'Azul eléctrico', labelEn: 'Electric blue' },
  { hex: '#ff5c00', labelEs: 'Naranja vivo', labelEn: 'Vivid orange' },
  { hex: '#00b894', labelEs: 'Verde agua marina', labelEn: 'Aquamarine' },
  { hex: '#9ed900', labelEs: 'Lima estudio', labelEn: 'Studio lime' },
  { hex: '#6c5ce7', labelEs: 'Violeta', labelEn: 'Violet' },
  { hex: '#ff2d78', labelEs: 'Magenta coral', labelEn: 'Coral magenta' },
] as const;

export const projects: Array<PmProject & { client_id?: string | null }> = [
  ['atlas', 'Tienda Atlas', 'Taller Nimbo', 'cli-nimbo', 'Probar el pago y entregar el catálogo.', '#1f6bff'],
  ['brisa', 'Identidad Brisa', 'Estudio Orilla', 'cli-orilla', 'Preparar aplicaciones y manual de marca.', '#ff5c00'],
  ['tinta', 'Portal Tinta', 'Taller Nimbo', 'cli-nimbo', 'Validar la navegación con el equipo editorial.', '#00b894'],
].map(([id, name, client_name, client_id, description, color], sort_order) => ({
  id,
  name,
  client_name,
  client_id,
  description,
  color,
  sort_order,
  archived_at: null,
  stage: 'activo',
  brands: ['svg'],
  external_key: null,
}));

export type Opportunity = {
  id: string;
  client_name: string;
  title: string;
  stage: 'prospecto' | 'diagnostico' | 'propuesta';
  note: string;
  created_at: string;
};

export const initialOpportunities: Opportunity[] = [
  {
    id: 'op-1',
    client_name: 'Editorial Cauce',
    title: 'Rediseño de tienda editorial',
    stage: 'diagnostico',
    note: 'Interés en catálogo y suscripciones. Sin factura emitida.',
    created_at: date(-3),
  },
];

export const meetings: PmMeeting[] = [
  {
    id: 'mt-1',
    external_key: null,
    date: date(1),
    title: 'Revisión de entrega Atlas',
    attendees: ['luz', 'mar'],
    recap_md: 'Validar pasarela de prueba, imágenes del catálogo y checklist de lanzamiento.',
    source_url: null,
    project_id: 'atlas',
  },
  {
    id: 'mt-2',
    external_key: null,
    date: date(3),
    title: 'Aprobación de manual Brisa',
    attendees: ['luz', 'rio'],
    recap_md: 'Revisar aplicaciones de marca y definir calendario para redes sociales.',
    source_url: null,
    project_id: 'brisa',
  },
];

export function newTask(project_id: string, title: string, owner: string, due: string): PmTask {
  return {
    id: crypto.randomUUID(),
    project_id,
    title,
    due,
    assignee_ids: owner ? [owner] : [],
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
    blocked_by: 'Esperando confirmación de entorno de pruebas del cliente',
    detail: 'Verificar respuesta del sandbox en tarjeta y transferencia antes de liberar el catálogo.',
  },
  {
    ...newTask('atlas', 'Ajustar imágenes de catálogo', 'mar', date()),
    status: 'curso',
    detail: 'Unificar proporciones 4:5 y revisar peso de archivos finales.',
  },
  {
    ...newTask('brisa', 'Revisar manual de marca', 'luz', date()),
    status: 'revision',
    priority: 'alta',
    detail: 'Confirmar retículas, usos incorrectos y ejemplos tipográficos.',
  },
  {
    ...newTask('brisa', 'Entregar paleta', 'rio', date(-2)),
    status: 'hecho',
    completed_at: date(-2),
    detail: 'Archivos de color enviados al cliente.',
  },
  {
    ...newTask('tinta', 'Preparar prueba de navegación', 'sol', date(1)),
    detail: 'Definir 4 tareas breves para validar el menú editorial.',
  },
  {
    ...newTask('atlas', 'Enviar guía de compra', 'rio', date(3)),
    detail: 'Redactar pasos claros para devoluciones y tiempos de envío.',
  },
];
export const milestones: PmMilestone[] = [
  {
    id: 'm1',
    title: 'Entrega del catálogo',
    project_id: 'atlas',
    date: date(4),
    status: 'planeado',
    assignee_ids: ['luz', 'mar'],
    note: 'Cierre de fase 1 con catálogo revisado y checkout de prueba validado.',
    archived_at: null,
    external_key: null,
  },
  {
    id: 'm2',
    title: 'Cierre manual de marca',
    project_id: 'brisa',
    date: date(7),
    status: 'planeado',
    assignee_ids: ['luz'],
    note: 'Entrega final en PDF y guía digital.',
    archived_at: null,
    external_key: null,
  },
];
export const invoices = [
  { id: 'DEMO-01', project: 'atlas', total: 2400000, paid: 900000, due: date(-2), issuer: 'SVG Visual' },
  { id: 'DEMO-02', project: 'brisa', total: 800000, paid: 0, due: date(5), issuer: 'SVG Visual' },
  { id: 'DEMO-03', project: 'tinta', total: 600000, paid: 600000, due: date(-4), issuer: 'SVG Visual' },
];
export function payment<T extends { total: number; paid: number }>(bill: T, value: number) {
  if (!Number.isSafeInteger(value) || value <= 0 || value > bill.total - bill.paid) return null;
  return { ...bill, paid: bill.paid + value };
}

export type QuoteMode = 'manual' | 'custom_code' | 'assisted';
export type QuoteStatus = 'borrador' | 'vista_previa' | 'compartida' | 'enviada';
export type QuoteItem = {
  id: string;
  project: string;
  name: string;
  currency: string;
  mode: QuoteMode;
  status: QuoteStatus;
  valid_until: string;
  summary: string;
  options: Array<{ option_name: string; total_price: number | null; scope?: string }>;
};

export const quotes: QuoteItem[] = [
  {
    id: 'C-01',
    project: 'atlas',
    name: 'Ampliación del catálogo',
    currency: 'COP',
    mode: 'custom_code',
    status: 'borrador',
    valid_until: date(14),
    summary: 'Dos alternativas excluyentes para sumar nuevas líneas de producto.',
    options: [
      { option_name: 'Esencial', total_price: 950000, scope: 'Carga de 40 referencias y filtros básicos' },
      { option_name: 'Completa', total_price: 1800000, scope: 'Carga de 120 referencias, colecciones y guía' },
    ],
  },
  {
    id: 'C-02',
    project: 'brisa',
    name: 'Aplicaciones para redes',
    currency: 'USD',
    mode: 'manual',
    status: 'borrador',
    valid_until: date(20),
    summary: 'Acompañamiento mensual de piezas. Valor aún pendiente de definir con el cliente.',
    options: [
      { option_name: 'Mensual', total_price: null as number | null, scope: 'Por definir alcance de formatos' },
    ],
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
  notes: string | null = null,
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
    created_by: 'luz',
    issuer_key: 'svg',
    dedupe_key: id,
    dedupe_discriminator: id,
    reference: `REF-DEMO-0${id}`,
    method: usd ? 'Tarjeta' : paid_by ? 'Adelanto personal' : 'Transferencia',
    notes,
    proof_url: null,
    reimbursed_at: null,
  };
}
export const entries = [
  entry('1', 'atlas', 'gasto', 'Alojamiento', 240000, null, false, 'Renovación mensual del entorno de pruebas.'),
  entry('2', 'brisa', 'gasto', 'Impresión de muestras', 80000, 'luz', false, 'Adelantado por Luz; pendiente registrar reembolso.'),
  entry('3', 'tinta', 'gasto', 'Licencia editorial', 26, null, true, 'En USD sin TRM registrada; excluida de totales en COP.'),
  entry('4', 'brisa', 'pago_equipo', 'Anticipo de diseño', 180000, null, false, 'Pago parcial por desarrollo de aplicaciones.'),
  entry('5', 'atlas', 'reembolso', 'Reintegro de transporte', 45000, null, false, 'Reembolso registrado; no suma como gasto operativo.'),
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

// ---------- Extended Models (Accounts, GMF 4×1000, Clients, AI Providers, Multi-Chat) ----------
export type GmfStatus = 'taxed' | 'exempt' | 'unknown';

export type BankAccount = {
  id: string;
  name: string;
  ownerId: string;
  currency: 'COP' | 'USD' | 'EUR';
  kind: 'personal' | 'company';
  hasGmf: boolean; // 4×1000 en Colombia (respaldo de compatibilidad)
  gmfStatus?: GmfStatus;
  last4?: string;
  institution: string;
  openingBalance: number;
  confirmedBalance?: number | null;
  confirmedAt?: string | null;
  confirmedSource?: string | null;
};

export const initialAccounts: BankAccount[] = [
  {
    id: 'main',
    name: 'Caja de prueba · Luz',
    ownerId: 'luz',
    currency: 'COP',
    kind: 'personal',
    hasGmf: true,
    gmfStatus: 'taxed',
    last4: '4821',
    institution: 'Bancolombia (demo)',
    openingBalance: 0,
    confirmedBalance: 1035000,
    confirmedAt: date(-1),
    confirmedSource: 'Extracto manual (demo)',
  },
  {
    id: 'sebas',
    name: 'Cuenta Sebas',
    ownerId: 'sol',
    currency: 'COP',
    kind: 'personal',
    hasGmf: false,
    gmfStatus: 'exempt',
    last4: '9042',
    institution: 'Nu Colombia (exenta 4×1000)',
    openingBalance: 0,
    confirmedBalance: 0,
    confirmedAt: date(-2),
    confirmedSource: 'App Nu (demo)',
  },
  {
    id: 'usd_wallet',
    name: 'Billetera USD',
    ownerId: 'luz',
    currency: 'USD',
    kind: 'personal',
    hasGmf: false,
    gmfStatus: 'unknown',
    last4: '7710',
    institution: 'Cuenta internacional (demo)',
    openingBalance: 0,
    confirmedBalance: null,
    confirmedAt: null,
    confirmedSource: null,
  },
];

export type PaymentProfile = {
  id: string;
  issuer: string;
  label: string;
  bank: string;
  accountType: string;
  last4: string;
  holder: string;
  note: string;
};

export const initialPaymentProfiles: PaymentProfile[] = [
  {
    id: 'pp-svg-personal',
    issuer: 'SVG Visual',
    label: 'Perfil de cobro personal · Luz',
    bank: 'Bancolombia (demo)',
    accountType: 'Ahorros',
    last4: '4821',
    holder: 'Luz (Cuenta de cobro personal)',
    note: 'Editar este perfil solo afecta documentos nuevos; los ya emitidos conservan sus datos históricos.',
  },
  {
    id: 'pp-svg-sas',
    issuer: 'SVG Visual S.A.S. (futura)',
    label: 'Perfil empresarial (preparado)',
    bank: 'Por definir',
    accountType: 'Corriente / Ahorros',
    last4: '0000',
    holder: 'SVG Visual S.A.S.',
    note: 'Reservado para migración a facturación electrónica empresarial.',
  },
];

export type TransferReviewRecord = {
  id: string;
  transferDate: string;
  originAccountId: string;
  destinationLabel: string;
  reference: string;
  receivedAmountCop: number;
  gmfCop: number;
  debitTotalCop: number;
  conceptsCovered: string;
  status: 'revisada' | 'simulada';
  actor: string;
};

export const initialTransfers: TransferReviewRecord[] = [
  {
    id: 'tr-1',
    transferDate: date(-2),
    originAccountId: 'main',
    destinationLabel: 'Cuenta Sebas (Nu)',
    reference: 'TRF-DEMO-1001',
    receivedAmountCop: 100000,
    gmfCop: 400,
    debitTotalCop: 100400,
    conceptsCovered: 'Reposición de caja chica y ajuste de prueba',
    status: 'revisada',
    actor: 'Luz',
  },
];

export type AutomationRule = {
  id: string;
  title: string;
  trigger: string;
  action: string;
  availability: 'activa_local' | 'prevista' | 'desconectada';
  channel: string;
  note: string;
};

export const initialAutomations: AutomationRule[] = [
  {
    id: 'auto-trm',
    title: 'Resolución de TRM por fecha exacta',
    trigger: 'Al crear gasto/pago en USD o EUR',
    action: 'Sugiere y aplica la tasa del historial correspondiente a esa fecha',
    availability: 'activa_local',
    channel: 'Movimientos · Historial TRM',
    note: 'Usa referencia local editable; pendiente feed oficial en servidor.',
  },
  {
    id: 'auto-overdue',
    title: 'Recordatorio de cartera vencida',
    trigger: 'Factura con saldo > 0 y fecha vencida',
    action: 'Envía aviso por WhatsApp / correo (Resend) con borrador editable',
    availability: 'desconectada',
    channel: 'WhatsApp / Resend',
    note: 'Requiere conectores y aprobación en servidor. Nunca envía sin autorización.',
  },
  {
    id: 'auto-ai-cap',
    title: 'Alertas de cuota IA (50% / 80% / 100%)',
    trigger: 'Consumo mensual de cliente en SELVA Care',
    action: 'Notifica al estudio y aplica hard cap solo al copiloto al 100%',
    availability: 'prevista',
    channel: 'Colibrí / Servidor',
    note: 'Regla prevista en arquitectura; sin medidor de tokens real en este laboratorio.',
  },
  {
    id: 'auto-cal-sync',
    title: 'Suscripción de calendario en vivo',
    trigger: 'Cambio en hitos o tareas con fecha',
    action: 'Actualiza feed iCal autenticado por token personal',
    availability: 'desconectada',
    channel: 'Google / Apple Calendar',
    note: 'Hoy está disponible la descarga manual `.ics`, distinta de una suscripción viva.',
  },
];

export type ContractSignatureState = 'sin_enviar' | 'pendiente_firma' | 'firmado';

export type ContractSignatureRecord = {
  quoteId: string;
  state: ContractSignatureState;
  recipientName: string;
  recipientEmail: string;
  clientLinkPreview: string;
  internalLinkPreview: string;
  requestedAt?: string;
  signedAt?: string;
};

export const initialContracts: Record<string, ContractSignatureRecord> = {
  'C-01': {
    quoteId: 'C-01',
    state: 'sin_enviar',
    recipientName: 'Camila R.',
    recipientEmail: 'contacto@tallernimbo.example',
    clientLinkPreview: 'https://firma.ejemplo.local/cliente/C-01 (simulado)',
    internalLinkPreview: 'https://admin.ejemplo.local/signatures/C-01 (solo interno)',
  },
};

export const initialTeamNotes: import('./app/admin/board/pm-types').PmNote[] = [
  {
    id: 'note-1',
    author_id: 'luz',
    body: 'Recordar validar el entorno sandbox con Taller Nimbo antes de publicar la guía de compra.',
    task_ids: [],
    replies: [
      {
        id: 'rep-1',
        author_id: 'mar',
        author_name: 'Mar',
        body: 'Listo, confirmé que Camila responde mañana en la revisión de Atlas.',
        created_at: date(-1),
      },
    ],
    archived_at: null,
    created_at: date(-2),
  },
];

export type ClientRecord = {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  channel: 'whatsapp' | 'email';
  nextFollowUp: string;
  followUpNote: string;
  status: 'activo' | 'seguimiento';
};

export const initialClients: ClientRecord[] = [
  {
    id: 'cli-nimbo',
    name: 'Taller Nimbo',
    contactName: 'Camila R.',
    email: 'contacto@tallernimbo.example',
    phone: '+57 300 000 0101',
    channel: 'whatsapp',
    nextFollowUp: date(0),
    followUpNote: 'Confirmar pago DEMO-01 y fecha de entrega del catálogo.',
    status: 'seguimiento',
  },
  {
    id: 'cli-orilla',
    name: 'Estudio Orilla',
    contactName: 'Mateo P.',
    email: 'hola@estudioorilla.example',
    phone: '+57 300 000 0202',
    channel: 'email',
    nextFollowUp: date(3),
    followUpNote: 'Enviar avance del manual de marca para aprobación.',
    status: 'activo',
  },
];

export type InvoiceRecord = {
  id: string;
  project: string;
  total: number;
  paid: number;
  due: string;
  issuer: string;
  issuerType?: 'personal_bill' | 'company_invoice';
  currency?: 'COP' | 'USD' | 'EUR';
  roundingAdjustment?: number;
};

export type AIModelTier = 'fast' | 'reasoning' | 'multimodal' | 'voice';

export type AIProviderId =
  | 'google-ai-studio'
  | 'deepseek-platform'
  | 'alibaba-cloud'
  | 'groq'
  | 'openrouter'
  | 'poe'
  | 'abacus-routellm'
  | 'oauth-google'
  | 'oauth-openai';

export type AIModelSpec = {
  id: string;
  label: string;
  tier: AIModelTier;
  costNote: string;
  capabilities: string[];
};

export type AIProviderSpec = {
  id: AIProviderId;
  name: string;
  badge: string;
  descriptionEs: string;
  descriptionEn: string;
  envVarHint: string;
  dataPolicyEs: string;
  dataPolicyEn: string;
  models: AIModelSpec[];
  isOAuth?: boolean;
};

export const AI_PROVIDERS: AIProviderSpec[] = [
  {
    id: 'google-ai-studio',
    name: 'Google AI Studio (API Gemini)',
    badge: 'Prioridad #1',
    descriptionEs: 'Proveedor principal recomendado. Capa gratuita ideal para demos con datos sintéticos; API de pago para clientes reales.',
    descriptionEn: 'Primary recommended provider. Free tier for synthetic demos; paid API for real client data.',
    envVarHint: 'GEMINI_API_KEY (servidor / vault)',
    dataPolicyEs: 'Capa gratuita: solo datos ficticios. Datos confidenciales requieren capa de pago.',
    dataPolicyEn: 'Free tier: synthetic data only. Confidential data requires paid tier.',
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', tier: 'fast', costNote: 'Capa gratuita / muy bajo costo', capabilities: ['Rápido', 'Tool calling', 'Documentos'] },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', tier: 'reasoning', costNote: 'Pago por uso (créditos $10/mes en Pro)', capabilities: ['Razonamiento', 'Finanzas', 'Cotizaciones'] },
      { id: 'gemini-2.5-flash-vision', label: 'Gemini Flash Multimodal', tier: 'multimodal', costNote: 'Óptimo OCR + PDF + imagen', capabilities: ['Visión', 'OCR', 'PDF'] },
    ],
  },
  {
    id: 'deepseek-platform',
    name: 'DeepSeek Platform',
    badge: 'Costo-eficiente',
    descriptionEs: 'Pago por uso con tarifas muy competitivas en texto, OCR de documentos y ASR. Permite consultar saldo por API.',
    descriptionEn: 'Pay-as-you-go with ultra-competitive text, OCR, and ASR pricing plus balance API.',
    envVarHint: 'DEEPSEEK_API_KEY (servidor)',
    dataPolicyEs: 'Sin recarga automática documentada; monitorear saldo y alertas.',
    dataPolicyEn: 'Monitor prepaid balance and alerts.',
    models: [
      { id: 'deepseek-v4.1-flash', label: 'DeepSeek V4.1 Flash', tier: 'fast', costNote: '~$0.15/$0.60 off-peak · caché $0.003', capabilities: ['Económico', 'OCR', 'Rápido'] },
      { id: 'deepseek-v4-pro', label: 'DeepSeek V4 Pro', tier: 'reasoning', costNote: '~$0.66/$1.98 por 1M tokens', capabilities: ['Razonamiento', 'Análisis', 'Código'] },
      { id: 'deepseek-ocr-asr', label: 'DeepSeek OCR / ASR', tier: 'multimodal', costNote: 'OCR ~$0.225/1k págs · ASR ~$0.116/h', capabilities: ['OCR', 'PDF', 'Audio'] },
    ],
  },
  {
    id: 'alibaba-cloud',
    name: 'Alibaba Cloud Model Studio',
    badge: 'Free quota',
    descriptionEs: '1M de tokens gratis por modelo elegible (~90 días en Free Quota Only) y API comercial para copilotos.',
    descriptionEn: '1M free tokens per eligible model (~90 days) plus commercial pay-as-you-go API.',
    envVarHint: 'DASHSCOPE_API_KEY (servidor)',
    dataPolicyEs: 'Distinto a Qwen Token Plan (uso personal de coding, no backend).',
    dataPolicyEn: 'Distinct from personal Qwen Token Plan.',
    models: [
      { id: 'qwen-3.8-flash', label: 'Qwen 3.8 Flash', tier: 'fast', costNote: 'Free quota inicial / bajo costo', capabilities: ['Rápido', 'Resumen', 'Económico'] },
      { id: 'qwen-vl-max', label: 'Qwen VL Max', tier: 'multimodal', costNote: 'Óptimo visión y facturas', capabilities: ['Visión', 'OCR', 'MarkItDown'] },
    ],
  },
  {
    id: 'groq',
    name: 'Groq',
    badge: 'Voz y velocidad',
    descriptionEs: 'Inferencia ultrarrápida y transcripción de notas de voz con Whisper Large v3 Turbo.',
    descriptionEn: 'Ultra-low-latency inference and Whisper Large v3 Turbo audio transcription.',
    envVarHint: 'GROQ_API_KEY (servidor)',
    dataPolicyEs: 'Soporta política Zero Data Retention para mayor privacidad.',
    dataPolicyEn: 'Supports Zero Data Retention policy.',
    models: [
      { id: 'whisper-large-v3-turbo', label: 'Whisper Large v3 Turbo', tier: 'voice', costNote: 'Audio ultrarrápido', capabilities: ['Audio', 'Transcripción'] },
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B Versatile', tier: 'fast', costNote: 'Muy baja latencia', capabilities: ['Rápido', 'Tool calling'] },
    ],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    badge: 'Fallback',
    descriptionEs: 'Enrutador multi-modelo de respaldo. Con $10+ acumulados mantiene hasta 1.000 req/día en variantes gratuitas.',
    descriptionEn: 'Multi-model fallback router ($10+ lifetime keeps 1,000 req/day on free variants).',
    envVarHint: 'OPENROUTER_API_KEY (servidor)',
    dataPolicyEs: 'Reservar para respaldos; evitar datos confidenciales en proveedores free.',
    dataPolicyEn: 'Use for fallbacks; avoid confidential data on free endpoints.',
    models: [
      { id: 'deepseek/deepseek-v4.1-flash', label: 'DeepSeek V4.1 Flash (OpenRouter)', tier: 'fast', costNote: 'Fallback económico', capabilities: ['Económico', 'OCR'] },
      { id: 'google/gemini-2.5-flash', label: 'Gemini 2.5 Flash (OpenRouter)', tier: 'multimodal', costNote: 'Respaldo multimodal', capabilities: ['Visión', 'Documentos'] },
    ],
  },
  {
    id: 'poe',
    name: 'Poe API',
    badge: 'Suscripción',
    descriptionEs: 'API compatible con OpenAI que consume puntos de suscripción ($5/mes diario o $20/mes 660k pts).',
    descriptionEn: 'OpenAI-compatible API powered by subscription points ($5/mo or $20/mo).',
    envVarHint: 'POE_API_KEY (servidor)',
    dataPolicyEs: 'Útil para probar modelos multimedia e imagen/video.',
    dataPolicyEn: 'Great for testing multimodal, image, and video models.',
    models: [
      { id: 'poe-multi-router', label: 'Poe Multi-Model', tier: 'multimodal', costNote: 'Consumo por puntos', capabilities: ['Texto', 'Imagen', 'Video'] },
    ],
  },
  {
    id: 'abacus-routellm',
    name: 'Abacus RouteLLM',
    badge: 'Auto-routing',
    descriptionEs: 'Enrutamiento automático entre 170+ modelos (Basic $10/mes 20k créditos · Pro $20/mes 30k créditos).',
    descriptionEn: 'Auto-routing across 170+ models (Basic $10/mo · Pro $20/mo).',
    envVarHint: 'ABACUS_API_KEY (servidor)',
    dataPolicyEs: 'Endpoint compatible: routellm.abacus.ai/v1',
    dataPolicyEn: 'Compatible endpoint: routellm.abacus.ai/v1',
    models: [
      { id: 'route-llm', label: 'RouteLLM Auto', tier: 'reasoning', costNote: 'Elige modelo óptimo por crédito', capabilities: ['Auto-routing', 'Razonamiento', 'Multimedia'] },
    ],
  },
  {
    id: 'oauth-google',
    name: 'Suscripción Google (OAuth)',
    badge: 'Servidor OAuth',
    descriptionEs: 'Vinculación planificada vía OAuth oficial en servidor. Google AI Pro incluye créditos API reclamables ($10/mes).',
    descriptionEn: 'Planned server-side OAuth link. Google AI Pro includes claimable API credits ($10/mo).',
    envVarHint: 'GOOGLE_OAUTH_CLIENT_ID (servidor)',
    dataPolicyEs: 'Nunca almacena tokens ni credenciales en el navegador.',
    dataPolicyEn: 'Never stores tokens or credentials in the browser.',
    models: [{ id: 'google-oauth-gemini', label: 'Gemini vía cuenta vinculada', tier: 'reasoning', costNote: 'Pendiente OAuth servidor', capabilities: ['OAuth', 'Pendiente servidor'] }],
    isOAuth: true,
  },
  {
    id: 'oauth-openai',
    name: 'Suscripción OpenAI / ChatGPT (OAuth)',
    badge: 'Servidor OAuth',
    descriptionEs: 'ChatGPT Pro ($100) y Business Standard ($25/seat) contemplan créditos API. Requiere conector oficial en servidor.',
    descriptionEn: 'ChatGPT Pro and Business Standard include API credit paths via server connector.',
    envVarHint: 'OPENAI_OAUTH_CLIENT_ID (servidor)',
    dataPolicyEs: 'Pendiente implementación segura en servidor.',
    dataPolicyEn: 'Pending secure server-side setup.',
    models: [{ id: 'openai-oauth-gpt', label: 'GPT vía cuenta vinculada', tier: 'reasoning', costNote: 'Pendiente OAuth servidor', capabilities: ['OAuth', 'Pendiente servidor'] }],
    isOAuth: true,
  },
];

export const DEFAULT_ECONOMIC_SYSTEM_PROMPT = `Eres Colibrí, agente operativo, financiero y comercial de SVG Visual.

1. INTEGRIDAD FINANCIERA Y CAJA
- Regla de oro: Cobrado ≠ Facturado ≠ Esperado. Una cotización jamás suma a caja ni a ingresos hasta facturarse y cobrarse efectivamente.
- Solo el abono confirmado entra a la cuenta receptora y reduce el saldo de la cuenta de cobro/factura. Nunca dupliques cobros en Movimientos.
- Registra explícitamente cualquier ajuste de redondeo bancario para evitar desfases de conciliación.

2. MULTIMONEDA, TRM POR FECHA Y BITÁCORA
- Nunca sumes COP, USD y EUR sin conversión explícita.
- Toda compra, gasto, pago o movimiento en divisa extranjera DEBE usar la TRM correspondiente a la FECHA EXACTA del movimiento (no la de hoy si el gasto ocurrió otro día).
- Documenta siempre la fecha del movimiento, el monto original, la divisa, la TRM aplicada, el equivalente en COP y la fuente de la tasa.
- Cada cambio financiero relevante (gasto, abono, reembolso, aplicación de TRM, redondeo) queda trazado en la bitácora de movimientos con fecha, hora y responsable.

3. CUENTAS, 4×1000 (GMF) Y FACTURACIÓN
- Pregunta o verifica siempre de qué cuenta sale o a qué cuenta entra el dinero.
- Las cuentas marcadas con 4×1000 (ej. Bancolombia / Luz) generan automáticamente un impacto estimado de 0,4 % sobre egresos; las cuentas exentas (ej. Nu / Sebas) no aplican 4×1000.
- Hoy el estudio emite principalmente cuentas de cobro personales, manteniendo la estructura lista para futuras facturas empresariales.
- Un reembolso reintegra un adelanto del equipo y NO duplica el gasto operativo del proyecto.

4. TARIFARIO, COTIZACIONES Y SELVA CARE
- Tarifa hora histórica de referencia: $25 USD/h.
- Desarrollo adicional recomendado: $35–$50 USD/h (media sugerida $40 USD/h).
- Garantía post-entrega: 30 días (únicamente bugs del alcance original), separada del mantenimiento mensual.
- Planes mensuales SELVA Care (Modalidad B, infra + IA gestionada con topes duros y alertas 50% / 80% / 100%):
  • Care Hosting: $49 USD/mes (0.5 h soporte · sin IA).
  • Care Essential: $79 USD/mes (1 h soporte · $5 USD IA incl. · 10 GB).
  • Care Business (Recomendado): $149 USD/mes (3 h soporte · $15 USD IA incl. · 50 GB).
  • Care Premium: $249 USD/mes (5 h soporte · $30 USD IA incl. · 100 GB).
- Las alternativas de una cotización son excluyentes y nunca se suman entre sí. Un precio sin definir se reporta como pendiente, nunca como $0.

5. FLUJO REAL DE PROYECTOS
- Etapas del estudio: Audio / WhatsApp → Prototipo AI Studio → Cotización → En ejecución → Entregado.
- Prioriza siempre tareas bloqueadas y vencidas antes que el backlog. Sin tareas no equivale a 0% de avance conocido.

6. PRIVACIDAD, PERMISOS Y SEGURIDAD
- Respeta estrictamente el rol del usuario activo. Jamás reveles facturas, saldos, gastos, TRM ni pagos a perfiles sin permiso de Finanzas.
- Nunca solicites, imprimas ni almacenes claves API o tokens en el navegador.

7. PROTOCOLO DE ACCIÓN HUMANA
- Ante cualquier tarea, gasto, abono, cambio de TRM o follow-up, presenta siempre una propuesta estructurada y editable, y espera confirmación explícita antes de guardar cambios.
- Responde siempre en español claro (o en el idioma activo del usuario), directo al punto, con cifras exactas y citando la fuente (Cobros, Movimientos, Proyectos, Tarifario o Bitácora).`;

export type TrmDayRecord = {
  usd: number;
  eur: number;
  source: 'manual' | 'referencia_local';
  note?: string;
};

export const initialTrmHistory: Record<string, TrmDayRecord> = {
  [date(-7)]: { usd: 3965, eur: 4310, source: 'referencia_local', note: 'Ref. sintética local' },
  [date(-5)]: { usd: 3980, eur: 4325, source: 'referencia_local', note: 'Ref. sintética local' },
  [date(-3)]: { usd: 4015, eur: 4368, source: 'referencia_local', note: 'Ref. sintética local' },
  [date(-2)]: { usd: 4008, eur: 4355, source: 'referencia_local', note: 'Ref. sintética local' },
  [date(-1)]: { usd: 3992, eur: 4342, source: 'referencia_local', note: 'Ref. sintética local' },
  [date(0)]: { usd: 4000, eur: 4350, source: 'manual', note: 'TRM manual del día' },
};

export type MovementAuditAction =
  | 'gasto'
  | 'abono'
  | 'factura'
  | 'pago_equipo'
  | 'reembolso'
  | 'trm_aplicada'
  | 'trm_actualizada';

export type MovementAuditItem = {
  id: string;
  recordedAt: string; // YYYY-MM-DD HH:mm
  movementDate: string; // YYYY-MM-DD
  action: MovementAuditAction;
  title: string;
  projectId?: string;
  actor: string;
  amount: number;
  currency: 'COP' | 'USD' | 'EUR';
  trmUsed?: number | null;
  amountCop?: number | null;
  accountLabel?: string;
  note?: string;
};

function seedStamp(offsetDays: number, hhmm: string) {
  return `${date(offsetDays)} ${hhmm}`;
}

export const initialAuditLog: MovementAuditItem[] = [
  {
    id: 'aud-1',
    recordedAt: seedStamp(-1, '10:14'),
    movementDate: date(-1),
    action: 'gasto',
    title: 'Alojamiento',
    projectId: 'atlas',
    actor: 'Luz',
    amount: 240000,
    currency: 'COP',
    trmUsed: null,
    amountCop: 240000,
    accountLabel: 'Caja de prueba · Luz',
    note: 'Renovación mensual del entorno de pruebas.',
  },
  {
    id: 'aud-2',
    recordedAt: seedStamp(-2, '15:40'),
    movementDate: date(-2),
    action: 'gasto',
    title: 'Impresión de muestras',
    projectId: 'brisa',
    actor: 'Luz',
    amount: 80000,
    currency: 'COP',
    trmUsed: null,
    amountCop: 80000,
    accountLabel: 'Adelanto personal (Luz)',
    note: 'Pendiente registrar reembolso.',
  },
  {
    id: 'aud-3',
    recordedAt: seedStamp(-3, '09:22'),
    movementDate: date(-3),
    action: 'gasto',
    title: 'Licencia editorial',
    projectId: 'tinta',
    actor: 'Luz',
    amount: 26,
    currency: 'USD',
    trmUsed: null,
    amountCop: null,
    accountLabel: 'Sin asignar',
    note: 'Pendiente aplicar TRM del ' + date(-3) + '.',
  },
  {
    id: 'aud-4',
    recordedAt: seedStamp(-4, '16:05'),
    movementDate: date(-4),
    action: 'pago_equipo',
    title: 'Anticipo de diseño',
    projectId: 'brisa',
    actor: 'Sol',
    amount: 180000,
    currency: 'COP',
    trmUsed: null,
    amountCop: 180000,
    accountLabel: 'Caja de prueba · Luz',
  },
  {
    id: 'aud-5',
    recordedAt: seedStamp(-5, '11:30'),
    movementDate: date(-5),
    action: 'abono',
    title: 'Abono inicial DEMO-01',
    projectId: 'atlas',
    actor: 'Luz',
    amount: 900000,
    currency: 'COP',
    trmUsed: null,
    amountCop: 900000,
    accountLabel: 'Caja de prueba · Luz',
    note: 'Saldo restante DEMO-01: $ 1.500.000 COP.',
  },
];

export type MemberSettings = {
  displayName: string;
  title: string;
  avatarDataUrl: string | null;
  providerId: AIProviderId;
  modelId: string;
  autoOptimalModel?: boolean;
  systemPrompt: string;
  enableVoice: boolean;
  enableOcr: boolean;
  enableProactive: boolean;
  showOnPublicSite?: boolean;
  emailSignature?: string;
  fontScale?: 'normal' | 'large' | 'xlarge';
  accessCodeLabel?: string;
};

// ---------- Base reutilizable de Tarifario y SELVA Care (SaaS para agencias) ----------
export type CarePlan = {
  id: string;
  name: string;
  priceUsd: number;
  featured?: boolean;
  idealFor: string;
  storageGb: number;
  aiBudgetUsd: number;
  supportHours: number;
  highlights: string[];
};

export const SELVA_CARE_PLANS: CarePlan[] = [
  {
    id: 'care-hosting',
    name: 'Care Hosting',
    priceUsd: 49,
    idealFor: 'Sitios web simples o informativos sin IA',
    storageGb: 5,
    aiBudgetUsd: 0,
    supportHours: 0.5,
    highlights: ['Hosting y monitoreo básico', '30 min de soporte mensual', 'Sin presupuesto de IA', 'Respaldo de configuración'],
  },
  {
    id: 'care-essential',
    name: 'Care Essential',
    priceUsd: 79,
    idealFor: 'Apps pequeñas con copiloto ligero',
    storageGb: 10,
    aiBudgetUsd: 5,
    supportHours: 1,
    highlights: ['10 GB en almacenamiento de archivos', '$5 USD/mes de IA incluidos (tope duro)', '1 h de soporte / ajustes menores', 'Alertas de consumo 50% / 80% / 100%'],
  },
  {
    id: 'care-business',
    name: 'Care Business',
    priceUsd: 149,
    featured: true,
    idealFor: 'Plataformas empresariales activas con IA',
    storageGb: 50,
    aiBudgetUsd: 15,
    supportHours: 3,
    highlights: ['50 GB en almacenamiento de archivos', '$15 USD/mes de IA incluidos', '3 h de soporte prioritario (horario hábil)', 'Backups periódicos y monitoreo activo'],
  },
  {
    id: 'care-premium',
    name: 'Care Premium',
    priceUsd: 249,
    idealFor: 'Operaciones críticas y múltiples integraciones',
    storageGb: 100,
    aiBudgetUsd: 30,
    supportHours: 5,
    highlights: ['100 GB en almacenamiento de archivos', '$30 USD/mes de IA incluidos', '5 h de soporte mensual', 'Gestión de integraciones y APIs'],
  },
];

export const AI_MANAGED_STANDALONE = [
  { name: 'AI Managed Essential', priceUsd: 29, aiBudgetUsd: 5, note: 'Solo capa IA sobre infra del cliente' },
  { name: 'AI Managed Business', priceUsd: 59, aiBudgetUsd: 15, note: 'Gestión de modelos, fallbacks y cuotas' },
  { name: 'AI Managed Advanced', priceUsd: 99, aiBudgetUsd: 30, note: 'Múltiples agentes, OCR/audio y alertas' },
];

export const CLIENT_REFERENCE_PROPOSALS = [
  { client: 'Maribel (referencia)', scope: 'Asistente financiero + soporte', monthlyRef: '$99 USD/mes', detail: '2 h soporte · $10 USD IA incl.' },
  { client: 'RAP Inventarios (referencia)', scope: 'Plataforma operativa', monthlyRef: '$149 USD/mes', detail: 'Plan Care Business sugerido' },
  { client: 'RAP Activaciones (referencia)', scope: 'Plataforma de activaciones', monthlyRef: '$149 USD/mes', detail: 'Plan Care Business sugerido' },
  { client: 'RAP Combinado (referencia)', scope: 'Inventarios + Activaciones', monthlyRef: '$249 USD/mes', detail: 'Paquete unificado Care Premium' },
  { client: 'BestCare Ohio (referencia)', scope: 'Operación crítica salud', monthlyRef: '$150–$250 USD/mes', detail: 'Según alcance de soporte e IA' },
];

export const TARIFARIO_CONFIG = {
  hourlyHistoricalUsd: 25,
  hourlyTargetRange: '$35–$50 USD/h',
  hourlyRecommendedMidUsd: 40,
  warrantyDays: 30,
  defaultTrmUsd: 4000,
  defaultTrmEur: 4350,
  budgetAlertThresholds: [50, 80, 100],
  vercelLimits: [
    'Vercel Pro: $20 USD/mes con $20 crédito de infraestructura compartido en equipo.',
    'Tráfico Flat Rate CDN: 1 TB incluido y 1M solicitudes CDN (compartido entre proyectos).',
    'Vercel Blob: $0.023/GB·mes almacenamiento · $0.40/1M ops simples · $5/1M ops avanzadas.',
    'Hard cap obligatorio al 100% de IA: pausa únicamente el copiloto, nunca tumba la app principal.',
  ],
  includedMaintenance: [
    'Diagnóstico y corrección de bugs operativos del alcance contratado.',
    'Actualizaciones de seguridad, dependencias críticas y reinicios.',
    'Gestión de variables, APIs y rotación básica de credenciales.',
    'Ajustes menores dentro de la bolsa de horas mensual.',
    'Monitoreo de consumo de IA y alertas preventivas (50% / 80% / 100%).',
  ],
  extraBillable: [
    'Nuevos módulos, flujos o funcionalidades fuera del alcance original.',
    'Rediseños visuales mayores o nuevas vistas completas.',
    'Nuevas integraciones de terceros, ERPs o pasarelas.',
    'Migraciones complejas de bases de datos o arquitecturas.',
    'Agentes adicionales u horas por encima del plan ($35–$50 USD/h).',
  ],
};

export type ProjectWorkflowStage =
  | 'brief_audio'
  | 'prototype'
  | 'quoted'
  | 'active'
  | 'delivered';

export type ProjectMemory = {
  projectId: string;
  workflowStage: ProjectWorkflowStage;
  clientNotes: string;
  prototypeUrl: string;
  assetsLocation: string;
  keyDates: string;
  openQuestions: string;
  maintenance: boolean;
  maintenanceNote: string;
};

export const initialProjectMemories: Record<string, ProjectMemory> = {
  atlas: {
    projectId: 'atlas',
    workflowStage: 'active',
    clientNotes:
      'Resumen de audio y WhatsApp: el cliente quiere una tienda rápida para 120 referencias, pago en sandbox validado antes de salir a producción y guía clara de devoluciones.',
    prototypeUrl: 'https://aistudio.google.com/ (enlace demo de prototipo)',
    assetsLocation: 'Carpeta compartida / Drive · Fotos catálogo 4:5 + guía de tono',
    keyDates: 'Revisión entrega: +1 día · Entrega catálogo: +4 días',
    openQuestions: 'Confirmar credenciales de entorno sandbox del cliente y políticas finales de envío.',
    maintenance: true,
    maintenanceNote: 'Propuesta de soporte mensual y ajustes de catálogo posterior al lanzamiento.',
  },
  brisa: {
    projectId: 'brisa',
    workflowStage: 'quoted',
    clientNotes:
      'Reunión de descubrimiento: renovar identidad visual con aplicaciones para redes sociales y manual en PDF listo para imprenta.',
    prototypeUrl: 'Prototipo visual en revisión (versión borrador)',
    assetsLocation: 'Figma / Drive · Logotipos vectoriales y paleta aprobada',
    keyDates: 'Aprobación manual: +3 días · Cierre final: +7 días',
    openQuestions: 'Definir alcance exacto de piezas mensuales en USD (cotización C-02 sin precio definido).',
    maintenance: false,
    maintenanceNote: 'Sin mantenimiento recurrente acordado aún.',
  },
  tinta: {
    projectId: 'tinta',
    workflowStage: 'prototype',
    clientNotes:
      'Brief recibido por reunión: mejorar la navegación editorial para lectores recurrentes con prueba breve de usabilidad antes de cotizar fase 2.',
    prototypeUrl: 'Pendiente publicar prototipo interactivo en AI Studio',
    assetsLocation: 'Repositorio editorial · Arquitectura de secciones en Markdown',
    keyDates: 'Prueba de navegación: +1 día',
    openQuestions: 'Validar si requieren integración con suscripciones o solo portal informativo.',
    maintenance: false,
    maintenanceNote: 'Por definir al cerrar la prueba de navegación.',
  },
};

export type ChatAttachment = {
  id: string;
  name: string;
  kind: 'image' | 'excel' | 'pdf' | 'markdown' | 'audio' | 'other';
  sizeLabel: string;
  pipelineNote: string;
  previewText?: string;
};

export type ChatActionProposal = {
  id: string;
  kind: 'task' | 'expense';
  title: string;
  projectId: string;
  amount?: number;
  currency?: 'COP' | 'USD' | 'EUR';
  accountId?: string;
  due?: string;
  ownerId?: string;
  state: 'pending' | 'approved' | 'rejected';
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  sourceLabel?: string;
  attachments?: ChatAttachment[];
  proposal?: ChatActionProposal;
};

export type ChatThread = {
  id: string;
  title: string;
  contextTag: string;
  updatedAt: string;
  messages: ChatMessage[];
};

export type MemoryItem = {
  id: string;
  text: string;
  scope: 'personal' | 'empresa';
  createdAt: string;
};

export const initialMemories: MemoryItem[] = [
  {
    id: 'mem-1',
    text: 'La cuenta Nu de Sebas está exenta del 4×1000; la cuenta personal de Luz sí aplica 4×1000.',
    scope: 'empresa',
    createdAt: date(-5),
  },
  {
    id: 'mem-2',
    text: 'Actualmente emitimos cuentas de cobro personales; dejar listo el cambio a factura empresarial.',
    scope: 'empresa',
    createdAt: date(-2),
  },
];

export const initialThreads: ChatThread[] = [
  {
    id: 'th-general',
    title: 'General & Seguimientos',
    contextTag: 'Operación',
    updatedAt: '09:15',
    messages: [
      {
        id: 'm-welcome',
        role: 'assistant',
        text: 'Hola. Estoy conectado al contexto local de SVG OS (modo demostración). Puedes pedirme tu agenda, consultar facturas vencidas, revisar el 4×1000 de tus cuentas, adjuntar archivos (Excel, PDF, MD, imágenes), grabar notas de voz o decirme por ejemplo: "gasto 45000 en papelería".',
        timestamp: '09:15',
        sourceLabel: 'Memoria activa · 2 reglas',
      },
    ],
  },
  {
    id: 'th-finance',
    title: 'Finanzas & Cobros',
    contextTag: 'Finanzas',
    updatedAt: 'Ayer',
    messages: [
      {
        id: 'm-fin-1',
        role: 'assistant',
        text: 'Tienes DEMO-01 vencida (saldo pendiente $ 1.500.000 COP) y 1 gasto en USD (Licencia editorial, 26 USD) sin TRM asignada. Escríbeme "¿cuánto falta por cobrar?" o adjunta un comprobante bancario para simular su análisis.',
        timestamp: 'Ayer',
        sourceLabel: 'Fuente: Cobros & Movimientos',
      },
    ],
  },
];

// ===== C4a: Directorio de firmas de correo (servicio independiente GET /api/admin/signatures) =====
export type SignatureItem = {
  key: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  whatsappUrl: string;
  html: string;
  preview: string;
  plain: string;
};

export type SignatureDirectory = {
  me: string | null;
  signatures: SignatureItem[];
};

// NOTA DE PRUEBA (COBERTURA-OFICIAL.md):
// La firma propia de Luz está deliberadamente en SEGUNDO lugar para demostrar el ordenamiento
// case-insensitive y el marcador «Tu firma» sin mutar el orden relativo del resto.
export function buildSyntheticSignatureDirectory(activeEmail: string | null): SignatureDirectory {
  const mkHtml = (name: string, role: string, email: string, phone: string) =>
    `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,sans-serif;font-size:13px;color:#141418;line-height:1.45;"><tr><td style="padding-right:14px;border-right:3px solid #1f6bff;"><strong style="font-size:15px;color:#141418;">${name}</strong><br/><span style="color:#525866;">${role} · SVG Visual</span></td><td style="padding-left:14px;"><a href="mailto:${email}" style="color:#1f6bff;text-decoration:none;">${email}</a><br/><span style="color:#525866;">${phone}</span><br/><span style="font-size:11px;color:#ff5c00;font-weight:bold;">Datos sintéticos · example.invalid</span></td></tr></table>`;

  const mkPreview = (name: string, role: string, email: string, phone: string) =>
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>body{margin:0;padding:14px;background:#ffffff;font-family:Arial,sans-serif;}</style></head><body>${mkHtml(name, role, email, phone)}</body></html>`;

  const items: SignatureItem[] = [
    {
      key: 'mar-admin-comercial',
      name: 'Mar Ríos — Coordinación Comercial y Alianzas Estratégicas',
      role: 'Admin comercial',
      email: 'mar.rios@example.invalid',
      phone: '+57 300 000 0102',
      whatsappUrl: 'https://wa.me/573000000102',
      html: mkHtml('Mar Ríos', 'Admin comercial', 'mar.rios@example.invalid', '+57 300 000 0102'),
      preview: mkPreview('Mar Ríos — Coordinación Comercial y Alianzas Estratégicas', 'Admin comercial', 'mar.rios@example.invalid', '+57 300 000 0102'),
      plain: 'Mar Ríos\nAdmin comercial · SVG Visual\nmar.rios@example.invalid\n+57 300 000 0102\n(Datos sintéticos · example.invalid)',
    },
    {
      key: 'luz-direccion',
      name: 'Luz Vega',
      role: 'Propietaria · Dirección',
      email: 'luz.vega@example.invalid',
      phone: '+57 300 000 0101',
      whatsappUrl: 'https://wa.me/573000000101',
      html: mkHtml('Luz Vega', 'Propietaria · Dirección', 'luz.vega@example.invalid', '+57 300 000 0101'),
      preview: mkPreview('Luz Vega', 'Propietaria · Dirección', 'luz.vega@example.invalid', '+57 300 000 0101'),
      plain: 'Luz Vega\nPropietaria · Dirección · SVG Visual\nluz.vega@example.invalid\n+57 300 000 0101\n(Datos sintéticos · example.invalid)',
    },
    {
      key: 'sol-finanzas',
      name: 'Sol Pardo',
      role: 'Admin financiera',
      email: 'sol.pardo@example.invalid',
      phone: '+57 300 000 0103',
      whatsappUrl: 'https://wa.me/573000000103',
      html: mkHtml('Sol Pardo', 'Admin financiera', 'sol.pardo@example.invalid', '+57 300 000 0103'),
      preview: mkPreview('Sol Pardo', 'Admin financiera', 'sol.pardo@example.invalid', '+57 300 000 0103'),
      plain: 'Sol Pardo\nAdmin financiera · SVG Visual\nsol.pardo@example.invalid\n+57 300 000 0103\n(Datos sintéticos · example.invalid)',
    },
  ];

  return { me: activeEmail, signatures: items };
}

export const profileSyntheticEmails: Record<string, string> = {
  luz: 'LUZ.VEGA@example.invalid', // Mayúsculas intencionales para probar comparación case-insensitive
  sol: 'sol.pardo@example.invalid',
  mar: 'mar.rios@example.invalid',
  rio: 'rio.diseno@example.invalid',
};

// ===== Páginas de propuesta (/admin/propuestas · pm_quote_pages) =====
export type QuotePageStatus = 'borrador' | 'publicada' | 'archivada';
export type QuotePageRecord = {
  id: string;
  quote_id: string | null;
  slug: string;
  title: string;
  status: QuotePageStatus;
  html: string;
  css: string;
  updated_at: string;
};

export const initialQuotePages: QuotePageRecord[] = [
  {
    id: 'qp-1',
    quote_id: 'C-01',
    slug: 'ampliacion-catalogo-atlas',
    title: 'Propuesta web · Tienda Atlas (Fase 2)',
    status: 'publicada',
    css: 'body{font-family:Arial,sans-serif;margin:0;padding:24px;background:#f8fafc;color:#141418;} .card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:18px;} h1{font-size:20px;margin:0 0 8px;}',
    html: '<div class="card"><h1>Propuesta web · Tienda Atlas</h1><p>Resumen comercial interactivo vinculado a la cotización <strong>C-01</strong>. Las opciones A y B son excluyentes y se aprueban por separado.</p><p style="color:#ff5c00;font-weight:bold;">Vista previa sintética · no publicada externamente.</p></div>',
    updated_at: date(-2),
  },
  {
    id: 'qp-2',
    quote_id: 'C-02',
    slug: 'identidad-brisa-borrador',
    title: 'Borrador narrativo · Identidad Brisa',
    status: 'borrador',
    css: 'body{font-family:Arial,sans-serif;margin:0;padding:24px;background:#fff;color:#141418;} h1{font-size:19px;margin:0 0 6px;color:#ff5c00;}',
    html: '<h1>Identidad Brisa</h1><p>Alcance narrativo en preparación. Precio pendiente de definir en <strong>C-02</strong>.</p>',
    updated_at: date(-1),
  },
];

// ===== Catálogo de servicios del sitio (/admin/services · distinto de Tarifario SELVA Care) =====
export type WebServiceRecord = {
  id: string;
  title: string;
  category: string;
  summary: string;
  status: 'borrador' | 'visible_en_sitio' | 'oculto';
  sortOrder: number;
};

export const initialWebServices: WebServiceRecord[] = [
  {
    id: 'svc-1',
    title: 'Identidad Visual y Sistemas de Marca',
    category: 'Branding',
    summary: 'Logotipos, paletas, tipografías y manuales vivos listos para digital e impreso.',
    status: 'visible_en_sitio',
    sortOrder: 1,
  },
  {
    id: 'svc-2',
    title: 'Plataformas Web y Productos SaaS',
    category: 'Desarrollo',
    summary: 'Aplicaciones rápidas en Next.js, paneles administrativos y flujos operativos a medida.',
    status: 'visible_en_sitio',
    sortOrder: 2,
  },
  {
    id: 'svc-3',
    title: 'Automatización e IA Aplicada',
    category: 'IA',
    summary: 'Agentes contextuales, OCR de documentos y asistentes internos con cuotas seguras.',
    status: 'borrador',
    sortOrder: 3,
  },
];

// ===== Testimonios (/admin/testimonials · solo ejemplos sintéticos) =====
export type TestimonialRecord = {
  id: string;
  author: string;
  company: string;
  quote: string;
  status: 'borrador' | 'aprobado' | 'oculto';
  synthetic: true;
};

export const initialTestimonials: TestimonialRecord[] = [
  {
    id: 'tst-1',
    author: 'Camila Soto (ejemplo)',
    company: 'Taller Nimbo (ficticio)',
    quote: 'Ejemplo sintético de testimonio para validar el diseño del panel antes de cargar opiniones reales autorizadas.',
    status: 'borrador',
    synthetic: true,
  },
  {
    id: 'tst-2',
    author: 'Nicolás Mora (ejemplo)',
    company: 'Estudio Orilla (ficticio)',
    quote: 'Texto ficticio reservado para probar la edición, aprobación y ocultamiento sin publicar en el sitio.',
    status: 'oculto',
    synthetic: true,
  },
];

// ===== Registro de tiempo por tarea (pm_time_entries) =====
export type TimeEntryRecord = {
  id: string;
  task_id: string;
  project_id: string | null;
  entry_date: string;
  minutes: number;
  note: string;
  source: 'manual' | 'cronometro';
  member_id: string;
};

export const initialTimeEntries: TimeEntryRecord[] = [
  {
    id: 'te-1',
    task_id: tasks[0]?.id ?? 't-1',
    project_id: 'atlas',
    entry_date: date(-1),
    minutes: 90,
    note: 'Revisión de respuesta de pasarela sandbox.',
    source: 'manual',
    member_id: 'luz',
  },
  {
    id: 'te-2',
    task_id: tasks[1]?.id ?? 't-2',
    project_id: 'atlas',
    entry_date: date(),
    minutes: 45,
    note: 'Ajuste de proporciones 4:5 en imágenes.',
    source: 'manual',
    member_id: 'mar',
  },
];

// ===== Comentarios de tarea (pm_comments · distintos de Notas de equipo y memoria de Colibrí) =====
export type TaskCommentRecord = {
  id: string;
  task_id: string;
  author_id: string;
  author_name: string;
  body: string;
  created_at: string;
};

export const initialTaskComments: TaskCommentRecord[] = [
  {
    id: 'cm-1',
    task_id: tasks[0]?.id ?? 't-1',
    author_id: 'mar',
    author_name: 'Mar',
    body: 'El cliente confirmó envío del acceso sandbox para mañana en la mañana.',
    created_at: date(-1),
  },
];

// ===== Actividad operativa (pm_activity) =====
export type ActivityEventRecord = {
  id: string;
  entity: 'task' | 'project' | 'meeting' | 'note' | 'quote' | 'service' | 'testimonial' | 'time';
  action: string;
  detail: string;
  actor_name: string;
  created_at: string;
};

export const initialActivityLog: ActivityEventRecord[] = [
  {
    id: 'act-1',
    entity: 'task',
    action: 'bloqueada',
    detail: 'Validar pago de prueba quedó bloqueada esperando entorno sandbox.',
    actor_name: 'Luz',
    created_at: date(-1),
  },
  {
    id: 'act-2',
    entity: 'meeting',
    action: 'programada',
    detail: 'Revisión de entrega Atlas registrada con Luz y Mar.',
    actor_name: 'Luz',
    created_at: date(-1),
  },
  {
    id: 'act-3',
    entity: 'note',
    action: 'publicada',
    detail: 'Nota de equipo vinculada a la tarea de sandbox de Tienda Atlas.',
    actor_name: 'Luz',
    created_at: date(),
  },
];

// ===== Estructura conceptual Telegram (telegram_groups, telegram_topics, telegram_group_members) =====
export const conceptualTelegramStructure = {
  groups: [
    { id: 'tg-1', label: 'Equipo interno SVG (demo)', kind: 'internal', brand: 'svg', active: false },
    { id: 'tg-2', label: 'Canal cliente · Taller Nimbo (demo)', kind: 'client', brand: 'svg', active: false },
  ],
  topics: [
    { id: 'tt-1', group_id: 'tg-1', project_id: 'atlas', skill: 'Seguimientos', thread_ref: 'tema-101' },
    { id: 'tt-2', group_id: 'tg-1', project_id: 'brisa', skill: 'Entregas', thread_ref: 'tema-102' },
  ],
  approvers: [
    { id: 'tm-1', group_id: 'tg-1', member: 'Luz', can_approve: true },
    { id: 'tm-2', group_id: 'tg-1', member: 'Sol', can_approve: true },
    { id: 'tm-3', group_id: 'tg-1', member: 'Río', can_approve: false },
  ],
};
