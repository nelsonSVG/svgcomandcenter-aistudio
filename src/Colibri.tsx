// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690
// Evolución: AI Studio · Gemini · 2026-12-27 · dock y composer unificado sin scroll horizontal, icono de llave IA integrado (sin Anthropic, Google AI Studio #1, auto-óptimo), TRM del día y consulta Tarifario SELVA Care
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bird,
  Brain,
  Check,
  ClipboardList,
  Cpu,
  FileSpreadsheet,
  FileText,
  History,
  Image as ImageIcon,
  KeyRound,
  Lock,
  MessageSquareText,
  Mic,
  Paperclip,
  Pencil,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import { useAdminI18n } from './app/admin/adminI18n';
import { formatCop } from './app/admin/finance/lib/financeUi';
import type { FinanceEntry } from './lib/financeTypes';
import {
  AI_PROVIDERS,
  DEFAULT_ECONOMIC_SYSTEM_PROMPT,
  SELVA_CARE_PLANS,
  TARIFARIO_CONFIG,
  date,
  decide,
  members,
  newTask,
  type AIProviderId,
  type BankAccount,
  type ChatActionProposal,
  type ChatAttachment,
  type ChatMessage,
  type ChatThread,
  type MemberSettings,
  type MemoryItem,
  type MovementAuditItem,
  type Profile,
  type TrmDayRecord,
  type Work,
} from './demo';
import type { PmProject } from './app/admin/board/pm-types';
import {
  calculateGmf,
  convertWithTrm,
  deriveThreadTitle,
  isTaskBlocked,
  isTaskOverdue,
  parseExpenseFromPrompt,
  plural,
  resolveTrmForDate,
  selectOptimalModel,
  sortTasksByIntervention,
  unconvertedEntries,
  validateAttachmentMeta,
  type InvoiceLike,
} from './lib/workspaceLogic';

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function classifyFile(file: File): ChatAttachment['kind'] {
  const name = file.name.toLowerCase();
  if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/.test(name)) return 'image';
  if (/\.(xlsx|xls|csv)$/.test(name)) return 'excel';
  if (name.endsWith('.pdf') || file.type === 'application/pdf') return 'pdf';
  if (/\.(md|markdown|txt)$/.test(name)) return 'markdown';
  if (file.type.startsWith('audio/')) return 'audio';
  return 'other';
}

function pipelineNoteFor(kind: ChatAttachment['kind'], es: boolean): string {
  switch (kind) {
    case 'image':
      return es
        ? 'Ruta real: modelo multimodal (Gemini Flash / DeepSeek V4.1 Flash / Qwen VL) para OCR de comprobante.'
        : 'Production route: multimodal model (Gemini Flash / DeepSeek V4.1 Flash / Qwen VL) for receipt OCR.';
    case 'excel':
      return es
        ? 'Ruta real: conversión estructurada a Markdown / tabla para lectura exacta.'
        : 'Production route: structured conversion to Markdown / table.';
    case 'pdf':
      return es
        ? 'Ruta real: extracción MarkItDown + OCR si el PDF está escaneado.'
        : 'Production route: MarkItDown extraction + OCR for scanned PDFs.';
    case 'markdown':
      return es ? 'Lectura local directa del archivo de texto.' : 'Direct local text read.';
    case 'audio':
      return es
        ? 'Ruta real: transcripción con Groq Whisper o DeepSeek ASR en servidor.'
        : 'Production route: Groq Whisper or DeepSeek ASR transcription on server.';
    default:
      return es ? 'Pendiente de conector de lectura en servidor.' : 'Awaiting server parser connector.';
  }
}

export function Colibri({
  work,
  update,
  person,
  balance,
  bills,
  entries,
  accounts,
  projects,
  threads,
  setThreads,
  activeThreadId,
  setActiveThreadId,
  memories,
  setMemories,
  memberSettings,
  onSaveMemberSettings,
  onAddExpense,
  trmUsd = TARIFARIO_CONFIG.defaultTrmUsd,
  trmEur = TARIFARIO_CONFIG.defaultTrmEur,
  trmHistory = {},
  auditLog = [],
  aiConfigOpen,
  setAiConfigOpen,
  compact = false,
  contextLabel,
  onNavigate,
}: {
  work: Work;
  update: Dispatch<SetStateAction<Work>>;
  person: Profile;
  balance: string;
  bills?: InvoiceLike[];
  entries: FinanceEntry[];
  accounts: BankAccount[];
  projects: PmProject[];
  threads: ChatThread[];
  setThreads: Dispatch<SetStateAction<ChatThread[]>>;
  activeThreadId: string;
  setActiveThreadId: Dispatch<SetStateAction<string>>;
  memories: MemoryItem[];
  setMemories: Dispatch<SetStateAction<MemoryItem[]>>;
  memberSettings: MemberSettings;
  onSaveMemberSettings: (next: MemberSettings) => void;
  onAddExpense: (exp: {
    concept: string;
    amount: number;
    currency: 'COP' | 'USD' | 'EUR';
    projectId: string;
    accountId: string;
  }) => void;
  trmUsd?: number;
  trmEur?: number;
  trmHistory?: Record<string, TrmDayRecord>;
  auditLog?: MovementAuditItem[];
  aiConfigOpen?: boolean;
  setAiConfigOpen?: (next: boolean) => void;
  compact?: boolean;
  contextLabel?: string;
  onNavigate?: () => void;
}) {
  const { t, lang } = useAdminI18n();
  const today = date();
  const es = lang === 'es';
  const [draftsByThread, setDraftsByThread] = useState<Record<string, string>>({});
  const [attachmentError, setAttachmentError] = useState('');
  const [excelSheets, setExcelSheets] = useState<Record<string, string>>({});
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [promptSectionOpen, setPromptSectionOpen] = useState(false);
  const [promptUnlocked, setPromptUnlocked] = useState(false);
  const [localAiOpen, setLocalAiOpen] = useState(false);
  const [newMemoryText, setNewMemoryText] = useState('');
  const [editingThreadId, setEditingThreadId] = useState<string | null>(null);
  const [editingTitleDraft, setEditingTitleDraft] = useState('');
  const [aiConnState, setAiConnState] = useState<'idle' | 'failed' | 'disconnected'>('idle');
  const [aiTestAttempts, setAiTestAttempts] = useState(0);

  const showAiConfig = aiConfigOpen ?? localAiOpen;
  const setShowAiConfig = (next: boolean) => {
    if (setAiConfigOpen) setAiConfigOpen(next);
    else setLocalAiOpen(next);
  };

  // Task proposal fields (preserved exact labels for contract compatibility)
  const [draftTaskTitle, setDraftTaskTitle] = useState('');
  const [taskProject, setTaskProject] = useState(projects[0]?.id ?? 'atlas');
  const [taskOwner, setTaskOwner] = useState<string>(person.id);
  const [taskDue, setTaskDue] = useState(date(1));

  // Voice recording state
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const recTimerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeThread = threads.find((th) => th.id === activeThreadId) ?? threads[0];
  const composer = activeThread ? (draftsByThread[activeThread.id] ?? '') : '';
  const setComposer = (next: string) => {
    if (!activeThread) return;
    setDraftsByThread((prev) => ({ ...prev, [activeThread.id]: next }));
  };
  const providerSpec = AI_PROVIDERS.find((p) => p.id === memberSettings.providerId) ?? AI_PROVIDERS[0];
  const autoOptimal = memberSettings.autoOptimalModel ?? true;
  const activeModelObj = providerSpec.models.find((m) => m.id === memberSettings.modelId) ?? providerSpec.models[0];
  const activeModelLabel = autoOptimal
    ? `${activeModelObj.label} (Auto)`
    : activeModelObj.label;

  const optFast = selectOptimalModel(providerSpec.models, 'fast');
  const optReasoning = selectOptimalModel(providerSpec.models, 'reasoning');
  const optMultimodal = selectOptimalModel(providerSpec.models, 'multimodal');
  const optVoice = selectOptimalModel(providerSpec.models, 'voice');

  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const pending = work.proposal?.state === 'pending';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread?.messages.length]);

  useEffect(() => {
    return () => {
      if (recTimerRef.current) window.clearInterval(recTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const selectProvider = (providerId: AIProviderId) => {
    const spec = AI_PROVIDERS.find((p) => p.id === providerId) ?? AI_PROVIDERS[0];
    onSaveMemberSettings({
      ...memberSettings,
      providerId,
      modelId: spec.models[0].id,
    });
  };

  const appendMessage = (threadId: string, msg: ChatMessage) => {
    setThreads((prev) =>
      prev.map((th) =>
        th.id === threadId
          ? { ...th, updatedAt: msg.timestamp, messages: [...th.messages, msg] }
          : th,
      ),
    );
  };

  const createNewThread = () => {
    const id = `th-${Date.now()}`;
    const next: ChatThread = {
      id,
      title: t(`Chat ${threads.length + 1}`, `Chat ${threads.length + 1}`),
      contextTag: contextLabel || t('General', 'General'),
      updatedAt: nowTime(),
      messages: [
        {
          id: `m-${Date.now()}`,
          role: 'assistant',
          text: t(
            `Nuevo hilo listo. Recuerdo tu rol (${person.name}), la TRM del día (${formatCop(trmUsd)} COP/USD) y ${plural(memories.length, 'regla activa', 'reglas activas')}. ¿En qué te ayudo hoy?`,
            `New thread ready. I know your role (${person.name}), daily FX (${formatCop(trmUsd)} COP/USD), and ${plural(memories.length, 'active rule', 'active rules')}. How can I help?`,
          ),
          timestamp: nowTime(),
          sourceLabel: activeModelLabel,
        },
      ],
    };
    setThreads((prev) => [next, ...prev]);
    setActiveThreadId(id);
  };

  const deleteThread = (id: string) => {
    if (threads.length <= 1) return;
    const remaining = threads.filter((th) => th.id !== id);
    setThreads(remaining);
    if (activeThreadId === id) setActiveThreadId(remaining[0].id);
    if (editingThreadId === id) setEditingThreadId(null);
  };

  const startRenameThread = (thread: ChatThread) => {
    setEditingThreadId(thread.id);
    setEditingTitleDraft(thread.title);
  };

  const commitRenameThread = () => {
    if (!editingThreadId) return;
    const trimmed = editingTitleDraft.trim();
    if (trimmed) {
      setThreads((prev) =>
        prev.map((th) => (th.id === editingThreadId ? { ...th, title: trimmed } : th)),
      );
    }
    setEditingThreadId(null);
    setEditingTitleDraft('');
  };

  const buildReply = (text: string, atts: ChatAttachment[]): ChatMessage => {
    const lower = text.toLowerCase();
    const ts = nowTime();

    // Remember command
    if (/^recordar[:\s]/i.test(text.trim())) {
      const rule = text.trim().replace(/^recordar[:\s]+/i, '').trim();
      if (rule) {
        setMemories((prev) => [
          { id: `mem-${Date.now()}`, text: rule, scope: 'personal', createdAt: today },
          ...prev,
        ]);
        return {
          id: `m-${Date.now() + 1}`,
          role: 'assistant',
          timestamp: ts,
          text: t(
            `Guardado en mi memoria local: "${rule}". Lo tendré en cuenta en próximas conversaciones.`,
            `Saved to my local memory: "${rule}". I will keep this in mind in future conversations.`,
          ),
          sourceLabel: t('Memoria actualizada', 'Memory updated'),
        };
      }
    }

    // Expense parsing
    const parsedExp = parseExpenseFromPrompt(text);
    if (parsedExp) {
      const defaultAcc =
        parsedExp.currency === 'USD'
          ? accounts.find((a) => a.currency === 'USD')?.id ?? accounts[0].id
          : accounts.find((a) => a.currency === 'COP')?.id ?? accounts[0].id;
      const fx = convertWithTrm(parsedExp.amount, parsedExp.currency, trmUsd, trmEur);
      const fxNote =
        parsedExp.currency !== 'COP'
          ? t(
              ` Se estimó ≈ ${formatCop(fx.amountCop)} COP usando la TRM del día (${formatCop(fx.trmUsed ?? 0)} COP/${parsedExp.currency}).`,
              ` Estimated ≈ ${formatCop(fx.amountCop)} COP using daily FX (${formatCop(fx.trmUsed ?? 0)} COP/${parsedExp.currency}).`,
            )
          : '';
      const proposal: ChatActionProposal = {
        id: `prop-${Date.now()}`,
        kind: 'expense',
        title: parsedExp.concept,
        projectId: projects[0]?.id ?? 'atlas',
        amount: parsedExp.amount,
        currency: parsedExp.currency,
        accountId: defaultAcc,
        state: 'pending',
      };
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: t(
          `Detecté un gasto por ${parsedExp.amount.toLocaleString('es-CO')} ${parsedExp.currency}.${fxNote} Revisa la cuenta antes de confirmar para aplicar correctamente la regla del 4×1000:`,
          `I detected an expense of ${parsedExp.amount.toLocaleString('en-US')} ${parsedExp.currency}.${fxNote} Review the account before confirming so 4×1000 rules apply accurately:`,
        ),
        sourceLabel: t('Propuesta editable · Sin guardar aún', 'Editable proposal · Not saved yet'),
        proposal,
      };
    }

    // Tarifario / SELVA Care / Cotizar query
    if (/(tarifario|selva care|mantenimiento|cotizar|hora|planes|care business)/.test(lower)) {
      const planLines = SELVA_CARE_PLANS.map(
        (p) =>
          `• ${p.name}: $${p.priceUsd} USD/mes (≈ ${formatCop(p.priceUsd * trmUsd)} COP) — ${p.supportHours} h soporte · $${p.aiBudgetUsd} USD IA incl.`,
      ).join('\n');
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: t(
          `Base de Tarifario y SELVA Care (TRM ref. ${formatCop(trmUsd)} COP/USD):\n• Tarifa hora histórica ref.: $${TARIFARIO_CONFIG.hourlyHistoricalUsd} USD/h\n• Desarrollo adicional recomendado: ${TARIFARIO_CONFIG.hourlyTargetRange}\n• Garantía post-entrega: ${TARIFARIO_CONFIG.warrantyDays} días (bugs del alcance original)\n\nPlanes mensuales:\n${planLines}\n\nConsulta el simulador completo y la lista "Incluido vs. Extra" en Cotizaciones → Tarifario y SELVA Care.`,
          `Rate card & SELVA Care playbook (FX ref. ${formatCop(trmUsd)} COP/USD):\n• Historical hourly ref.: $${TARIFARIO_CONFIG.hourlyHistoricalUsd} USD/h\n• Recommended extra dev rate: ${TARIFARIO_CONFIG.hourlyTargetRange}\n• Warranty: ${TARIFARIO_CONFIG.warrantyDays} days (original scope)\n\nMonthly plans:\n${planLines}\n\nOpen the full simulator under Quotes → Rate card & SELVA Care.`,
        ),
        sourceLabel: t('Fuente: Tarifario SELVA Care (referencia)', 'Source: SELVA Care rate card'),
      };
    }

    // Attachment response
    if (atts.length > 0 && !text.trim()) {
      const summary = atts.map((a) => `• ${a.name} (${a.sizeLabel}): ${a.pipelineNote}`).join('\n');
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: t(
          `Recibí ${plural(atts.length, 'adjunto', 'adjuntos')} en modo demostración:\n${summary}\nEn producción se enviaría al proxy de servidor (${providerSpec.name}) para análisis OCR/MarkItDown o transcripción.`,
          `Received ${plural(atts.length, 'attachment', 'attachments')} in demo mode:\n${summary}\nIn production it routes through the server proxy (${providerSpec.name}) for OCR/MarkItDown or transcription.`,
        ),
        sourceLabel: activeModelLabel,
      };
    }

    // Balance / receivables query
    if (/(cobrar|cartera|pendiente|saldo|factura|outstanding|receivable)/.test(lower)) {
      const openBills = (bills ?? []).filter((b) => b.total > b.paid);
      const list = openBills
        .map((b) => `• ${b.id} (${projectMap.get(b.project)?.name ?? b.project}): ${formatCop(b.total - b.paid)} COP — ${b.due < today ? t('Vencida', 'Overdue') : t('Pendiente', 'Pending')} (${b.due})`)
        .join('\n');
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: `${t('Queda por cobrar', 'Outstanding balance')}: ${balance} COP.${list ? `\n${list}` : ''}`,
        sourceLabel: t(`Fuente: Cobros · Fecha: ${today}`, `Source: Receivables · Date: ${today}`),
      };
    }

    // 4x1000 / GMF / accounts query
    if (/(4x1000|4×1000|gmf|sebas|cuenta|banco|account)/.test(lower)) {
      const lines = accounts
        .map((a) => `• ${a.name} (${a.currency}) — ${a.hasGmf ? t('Aplica 4×1000 (0,4%)', '4×1000 applies (0.4%)') : t('Exenta de 4×1000', 'Exempt from 4×1000')}`)
        .join('\n');
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: `${t('Según las cuentas registradas y mi memoria:', 'Based on registered accounts and memory:')}\n${lines}`,
        sourceLabel: t('Fuente: Cuentas y memoria', 'Source: Accounts & memory'),
      };
    }

    // Daily Standup / Briefing
    if (/(standup|resumen del d[ií]a|briefing|prioridades)/.test(lower)) {
      const blocked = work.tasks.filter(isTaskBlocked);
      const overdue = work.tasks.filter((tk) => isTaskOverdue(tk, today));
      const openBills = (bills ?? []).filter((b) => b.total > b.paid);
      const missingFx = unconvertedEntries(entries);
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: t(
          `Resumen del día (${today}):\n• Tareas bloqueadas: ${blocked.length}${blocked[0] ? ` (ej. ${blocked[0].title})` : ''}\n• Tareas vencidas: ${overdue.length}${overdue[0] ? ` (ej. ${overdue[0].title})` : ''}\n• Cartera pendiente: ${balance} COP (${openBills.length} factura(s))\n• Movimientos sin TRM: ${missingFx.length}\n• Siguiente foco sugerido: ${blocked[0]?.title ?? overdue[0]?.title ?? 'Avanzar tareas de la semana'}.`,
          `Daily briefing (${today}):\n• Blocked tasks: ${blocked.length}\n• Overdue tasks: ${overdue.length}\n• Outstanding receivables: ${balance} COP\n• Entries missing FX: ${missingFx.length}`,
        ),
        sourceLabel: t('Herramienta · Standup del día', 'Tool · Daily briefing'),
      };
    }

    // Risks & blockers audit
    if (/(riesgo|bloqueo|alerta|auditar proyectos)/.test(lower)) {
      const blocked = work.tasks.filter(isTaskBlocked);
      const overdue = work.tasks.filter((tk) => isTaskOverdue(tk, today));
      const unassigned = work.tasks.filter((tk) => tk.status !== 'hecho' && tk.assignee_ids.length === 0);
      const missingFx = unconvertedEntries(entries);
      const overdueBills = (bills ?? []).filter((b) => b.total > b.paid && b.due < today);
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: t(
          `Auditoría de riesgos activos:\n• Bloqueos: ${blocked.length}${blocked.map((b) => `\n  – ${b.title} (${projectMap.get(b.project_id ?? '')?.name ?? 'Proyecto'}): ${b.blocked_by ?? 'Sin motivo'}`).join('')}\n• Vencidas: ${overdue.length}\n• Sin responsable: ${unassigned.length}\n• Facturas vencidas: ${overdueBills.length}\n• Divisas sin TRM exacta: ${missingFx.length}`,
          `Active risk scan:\n• Blockers: ${blocked.length}\n• Overdue: ${overdue.length}\n• Unassigned: ${unassigned.length}\n• Overdue invoices: ${overdueBills.length}\n• Missing FX: ${missingFx.length}`,
        ),
        sourceLabel: t('Herramienta · Detector de riesgos', 'Tool · Risk detector'),
      };
    }

    // Audit log query
    if (/(bit[aá]cora|historial de pagos|auditor[ií]a)/.test(lower)) {
      const recent = auditLog.slice(0, 5);
      const lines = recent
        .map((a) => `• ${a.movementDate} · [${a.action}] ${a.title}: ${a.amountCop != null ? `${formatCop(a.amountCop)} COP` : `${a.amount} ${a.currency}`}${a.trmUsed ? ` (TRM ${formatCop(a.trmUsed)})` : ''}`)
        .join('\n');
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: recent.length
          ? `${t('Últimos movimientos en bitácora:', 'Latest audit log entries:')}\n${lines}\n\n${t('Puedes ver y exportar la bitácora completa en Movimientos.', 'View and export the full log under Entries.')}`
          : t('La bitácora aún no tiene registros.', 'Audit log is empty.'),
        sourceLabel: t('Herramienta · Bitácora financiera', 'Tool · Financial audit log'),
      };
    }

    // Client follow-up draft
    if (/(follow|seguimiento|whatsapp|mensaje cliente)/.test(lower)) {
      const urgent = (bills ?? []).filter((b) => b.total > b.paid).sort((a, b) => a.due.localeCompare(b.due))[0];
      const projName = urgent ? projectMap.get(urgent.project)?.name ?? urgent.project : projects[0]?.name ?? 'el proyecto';
      const amt = urgent ? `${formatCop(urgent.total - urgent.paid)} COP` : '';
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: t(
          `Borrador listo para copiar (WhatsApp / Correo):\n\n"Hola, ¿cómo vas? Te escribo para confirmar cómo vamos con ${projName}${urgent ? ` y validar el saldo pendiente de ${urgent.id} por ${amt} (vence ${urgent.due})` : ''}. Cuéntame si necesitas que te comparta nuevamente la cuenta de cobro o el enlace de avance. ¡Quedo atento!"`,
          `Ready-to-copy draft:\n\n"Hi! Checking in on ${projName}${urgent ? ` and confirming balance for ${urgent.id} (${amt}, due ${urgent.due})` : ''}. Let me know if you need the billing note resent!"`,
        ),
        sourceLabel: t('Herramienta · Borrador de seguimiento', 'Tool · Follow-up draft'),
      };
    }

    // FX / unconverted USD using exact movement date
    if (/(usd|trm|d[oó]lar|conversi[oó]n|divisa|fx|unconverted)/.test(lower)) {
      const missing = unconvertedEntries(entries);
      if (missing.length === 0) {
        return {
          id: `m-${Date.now() + 1}`,
          role: 'assistant',
          timestamp: ts,
          text: t(
            `Todos los movimientos activos tienen conversión en COP. TRM de hoy: ${formatCop(trmUsd)} COP/USD · ${formatCop(trmEur)} COP/EUR.`,
            `All active entries have COP conversion. Today's FX: ${formatCop(trmUsd)} COP/USD · ${formatCop(trmEur)} COP/EUR.`,
          ),
          sourceLabel: t('Fuente: Movimientos + Historial TRM', 'Source: Entries + FX History'),
        };
      }
      const lines = missing
        .map((e) => {
          const d = e.entry_date ?? today;
          const r = resolveTrmForDate(d, trmHistory, trmUsd, trmEur);
          const rate = e.currency === 'EUR' ? r.eur : r.usd;
          return `• ${e.concept}: ${e.amount} ${e.currency} (fecha ${d}) → TRM sugerida del ${r.matchedDate}: ${formatCop(rate)} COP/${e.currency} (≈ ${formatCop(Math.round(e.amount * rate))} COP)`;
        })
        .join('\n');
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: `${t('Movimientos en divisa pendientes de TRM (por fecha exacta del gasto):', 'Pending foreign-currency entries (by exact movement date):')}\n${lines}`,
        sourceLabel: t('Fuente: Movimientos + TRM por fecha', 'Source: Entries + FX by date'),
      };
    }

    // Overdue / blocked / follow-ups
    if (/(vencid|bloquead|overdue|follow|agenda|hoy|tarea|task)/.test(lower)) {
      const relevant = sortTasksByIntervention(
        work.tasks.filter((tk) => tk.status !== 'hecho' && (/(vencid|bloquead|overdue)/.test(lower) ? isTaskOverdue(tk, today) || isTaskBlocked(tk) : tk.assignee_ids.includes(person.id))),
        today,
      );
      if (relevant.length === 0) {
        return {
          id: `m-${Date.now() + 1}`,
          role: 'assistant',
          timestamp: ts,
          text: t('No hay tareas que coincidan con esta consulta.', 'No tasks match this query.'),
          sourceLabel: t('Fuente: Tareas', 'Source: Tasks'),
        };
      }
      const lines = relevant
        .map((tk) => `• ${tk.title} (${projectMap.get(tk.project_id ?? '')?.name ?? ''}) — ${tk.due ?? today}${isTaskBlocked(tk) ? ` [${t('Bloqueada', 'Blocked')}]` : isTaskOverdue(tk, today) ? ` [${t('Vencida', 'Overdue')}]` : ''}`)
        .join('\n');
      return {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        timestamp: ts,
        text: `${t(`Encontré ${plural(relevant.length, 'tarea', 'tareas')}:`, `Found ${plural(relevant.length, 'task', 'tasks')}:`)}\n${lines}`,
        sourceLabel: t(`Fuente: Tareas · Fecha: ${today}`, `Source: Tasks · Date: ${today}`),
      };
    }

    return {
      id: `m-${Date.now() + 1}`,
      role: 'assistant',
      timestamp: ts,
      text: t(
        `Entendido (${activeModelLabel}, modo demo local). Puedo ayudarte con:\n• "¿Cuánto falta por cobrar?"\n• "Tarifario / SELVA Care"\n• "¿Qué tengo vencido?"\n• "Gastos sin conversión"\n• "Revisar 4×1000 en cuentas"\n• "gasto 25 usd licencia"\n• "recordar: Tu regla personal"`,
        `Got it (${activeModelLabel}, local demo mode). Try asking:\n• "What is outstanding?"\n• "Tarifario / SELVA Care"\n• "What is overdue?"\n• "Unconverted expenses"\n• "Check 4x1000 accounts"\n• "expense 25 usd license"\n• "recordar: Your custom rule"`,
      ),
      sourceLabel: t('Simulación local · Sin API externa', 'Local simulation · No external API'),
    };
  };

  const sendMessage = (overrideText?: string) => {
    const content = (overrideText ?? composer).trim();
    if (!content && pendingAttachments.length === 0) return;
    if (!activeThread) return;

    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      text: content || t('Archivo(s) adjunto(s)', 'Attached file(s)'),
      timestamp: nowTime(),
      attachments: pendingAttachments.length > 0 ? pendingAttachments : undefined,
    };
    appendMessage(activeThread.id, userMsg);

    // Auto-nombrar hilo cuando aún conserva un título genérico
    if (
      content &&
      /^(Nuevo chat|Chat \d+|Conversación|New chat)$/i.test(activeThread.title.trim())
    ) {
      const derived = deriveThreadTitle(content);
      setThreads((prev) =>
        prev.map((th) => (th.id === activeThread.id ? { ...th, title: derived } : th)),
      );
    }

    const reply = buildReply(content, pendingAttachments);
    setTimeout(() => appendMessage(activeThread.id, reply), 120);

    if (!overrideText) setComposer('');
    setPendingAttachments([]);
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setAttachmentError('');
    const added: ChatAttachment[] = [];
    const errors: string[] = [];
    for (const file of Array.from(files).slice(0, 4)) {
      const check = validateAttachmentMeta(file.name, file.size);
      if (!check.ok) {
        errors.push(
          check.reason === 'empty'
            ? t(`${file.name}: archivo vacío (0 B).`, `${file.name}: empty file (0 B).`)
            : t(`${file.name}: supera el límite de 3 MB.`, `${file.name}: exceeds 3 MB limit.`),
        );
        continue;
      }
      const kind = classifyFile(file);
      let previewText: string | undefined;
      if (kind === 'markdown' || (kind === 'excel' && file.name.toLowerCase().endsWith('.csv'))) {
        try {
          const raw = await file.text();
          previewText = raw.slice(0, 220);
        } catch {
          previewText = undefined;
        }
      }
      const attId = `att-${Date.now()}-${Math.random()}`;
      if (kind === 'excel') {
        setExcelSheets((prev) => ({ ...prev, [attId]: 'Hoja 1' }));
      }
      added.push({
        id: attId,
        name: file.name,
        kind,
        sizeLabel: file.size > 1024 * 1024 ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`,
        pipelineNote: pipelineNoteFor(kind, es),
        previewText,
      });
    }
    if (errors.length > 0) setAttachmentError(errors.join(' '));
    if (added.length > 0) setPendingAttachments((prev) => [...prev, ...added]);
  };

  const toggleRecording = async () => {
    if (recording) {
      setRecording(false);
      if (recTimerRef.current) {
        window.clearInterval(recTimerRef.current);
        recTimerRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      const secs = Math.max(1, recSeconds);
      setRecSeconds(0);
      setPendingAttachments((prev) => [
        ...prev,
        {
          id: `aud-${Date.now()}`,
          name: `nota-de-voz-${secs}s.webm`,
          kind: 'audio',
          sizeLabel: `${secs}s`,
          pipelineNote: t(
            'Audio capturado en sesión. Transcripción real requiere Groq Whisper / DeepSeek ASR en servidor.',
            'Audio captured in session. Real transcription requires Groq Whisper / DeepSeek ASR on server.',
          ),
        },
      ]);
      return;
    }

    setRecSeconds(0);
    setRecording(true);
    recTimerRef.current = window.setInterval(() => setRecSeconds((s) => s + 1), 1000);
    try {
      if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream);
        mr.onstop = () => stream.getTracks().forEach((tr) => tr.stop());
        mr.start();
        mediaRecorderRef.current = mr;
      }
    } catch {
      // Fallback simulation when mic permission unavailable in headless/demo browsers
    }
  };

  const decideChatProposal = (msgId: string, approve: boolean) => {
    if (!activeThread) return;
    setThreads((prev) =>
      prev.map((th) => {
        if (th.id !== activeThread.id) return th;
        return {
          ...th,
          messages: th.messages.map((m) => {
            if (m.id !== msgId || !m.proposal || m.proposal.state !== 'pending') return m;
            if (approve && m.proposal.kind === 'expense') {
              onAddExpense({
                concept: m.proposal.title,
                amount: m.proposal.amount ?? 0,
                currency: m.proposal.currency ?? 'COP',
                projectId: m.proposal.projectId,
                accountId: m.proposal.accountId ?? accounts[0].id,
              });
            }
            return { ...m, proposal: { ...m.proposal, state: approve ? 'approved' : 'rejected' } };
          }),
        };
      }),
    );
  };

  const updateProposalAccount = (msgId: string, accountId: string) => {
    if (!activeThread) return;
    setThreads((prev) =>
      prev.map((th) =>
        th.id === activeThread.id
          ? {
              ...th,
              messages: th.messages.map((m) =>
                m.id === msgId && m.proposal ? { ...m, proposal: { ...m.proposal, accountId } } : m,
              ),
            }
          : th,
      ),
    );
  };

  const aiConfigPanel = showAiConfig && (
    <section className="ai-config-panel" aria-label={t('Configuración de IA y proveedores', 'AI & provider settings')}>
      <div className="title" style={{ flexWrap: 'nowrap' }}>
        <div className="line" style={{ gap: 7, minWidth: 0 }}>
          <KeyRound size={15} style={{ color: 'var(--svg-orange)' }} aria-hidden="true" />
          <strong style={{ fontSize: 13 }}>{t('IA y proveedores de Colibrí', 'Colibrí AI & providers')}</strong>
        </div>
        <button
          type="button"
          className="btn ghost sm icon"
          aria-label={t('Cerrar configuración IA', 'Close AI settings')}
          onClick={() => setShowAiConfig(false)}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <div className="callout warn" style={{ padding: '8px 10px', fontSize: 11.5 }}>
        <Lock size={14} style={{ marginTop: 2 }} />
        <div className="row-main">
          <strong>{t('Sin claves API en el navegador', 'No API keys in browser')}</strong>
          <small style={{ fontSize: 11 }}>
            {t(
              'Por seguridad, las claves nunca se escriben aquí. En producción se conectan vía proxy de servidor (/api/*) y bóveda cifrada por usuario.',
              'For security, keys are never entered here. Production connects via server proxy (/api/*) and encrypted vault.',
            )}
          </small>
        </div>
      </div>

      <label className="line" style={{ display: 'flex', fontWeight: 600, fontSize: 12, gap: 7 }}>
        <input
          type="checkbox"
          style={{ minHeight: 16, width: 16 }}
          checked={autoOptimal}
          onChange={(e) =>
            onSaveMemberSettings({ ...memberSettings, autoOptimalModel: e.target.checked })
          }
        />
        <span className="line" style={{ gap: 4 }}>
          <Sparkles size={13} style={{ color: 'var(--svg-orange)' }} />
          {t('Auto-óptimo costo-eficiente por tarea', 'Auto-optimal cost-efficient routing')}
        </span>
      </label>

      {autoOptimal && (
        <div className="ai-route-table">
          <div className="ai-route-cell">
            <span>{t('Rápido / Chat', 'Fast / Chat')}</span>
            <strong>{optFast?.label ?? activeModelObj.label}</strong>
          </div>
          <div className="ai-route-cell">
            <span>{t('Razonamiento', 'Reasoning')}</span>
            <strong>{optReasoning?.label ?? activeModelObj.label}</strong>
          </div>
          <div className="ai-route-cell">
            <span>{t('OCR / PDF / Img', 'OCR / PDF / Img')}</span>
            <strong>{optMultimodal?.label ?? activeModelObj.label}</strong>
          </div>
          <div className="ai-route-cell">
            <span>{t('Audio / Voz', 'Audio / Voice')}</span>
            <strong>{optVoice?.label ?? activeModelObj.label}</strong>
          </div>
        </div>
      )}

      <div className={`ai-provider-grid${compact ? ' is-compact' : ''}`}>
        {AI_PROVIDERS.map((prov) => {
          const active = prov.id === memberSettings.providerId;
          return (
            <button
              key={prov.id}
              type="button"
              className={`ai-provider-card${active ? ' is-active' : ''}`}
              onClick={() => selectProvider(prov.id)}
            >
              <div className="line" style={{ justifyContent: 'space-between', width: '100%', gap: 6 }}>
                <span className="line" style={{ gap: 5, minWidth: 0 }}>
                  <Cpu size={13} style={{ color: active ? 'var(--svg-orange)' : 'var(--mute)' }} />
                  <strong style={{ fontSize: 12.2 }}>{prov.name}</strong>
                </span>
                <span className={`tag-chip ${prov.isOAuth ? 'warn' : active ? 'warn' : 'info'}`} style={{ fontSize: 10 }}>
                  {prov.badge}
                </span>
              </div>
              <small>{es ? prov.descriptionEs : prov.descriptionEn}</small>
              <small style={{ fontFamily: 'ui-monospace, monospace', fontSize: 10, color: 'var(--faint)' }}>
                {prov.envVarHint}
              </small>
            </button>
          );
        })}
      </div>

      <label style={{ fontSize: 11.5 }}>
        {t('Modelo base seleccionado', 'Base model selected')}
        <select
          value={memberSettings.modelId}
          onChange={(e) => onSaveMemberSettings({ ...memberSettings, modelId: e.target.value })}
          style={{ minHeight: 36, fontSize: 12 }}
        >
          {providerSpec.models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label} · {m.costNote}
            </option>
          ))}
        </select>
      </label>

      <div className="stack-sm" style={{ gap: 5 }}>
        <label className="line" style={{ display: 'flex', fontWeight: 600, fontSize: 11.5, gap: 7 }}>
          <input
            type="checkbox"
            style={{ minHeight: 15, width: 15 }}
            checked={memberSettings.enableVoice}
            onChange={(e) => onSaveMemberSettings({ ...memberSettings, enableVoice: e.target.checked })}
          />
          {t('Notas de voz (Groq Whisper / DeepSeek ASR)', 'Voice notes (Groq Whisper / DeepSeek ASR)')}
        </label>
        <label className="line" style={{ display: 'flex', fontWeight: 600, fontSize: 11.5, gap: 7 }}>
          <input
            type="checkbox"
            style={{ minHeight: 15, width: 15 }}
            checked={memberSettings.enableOcr}
            onChange={(e) => onSaveMemberSettings({ ...memberSettings, enableOcr: e.target.checked })}
          />
          {t('OCR de comprobantes y MarkItDown (Excel/PDF)', 'Receipt OCR & MarkItDown (Excel/PDF)')}
        </label>
      </div>

      {/* Simulated connection test (failure/retry) & disconnect provider (/admin/ai) */}
      <div className="stack-sm" style={{ gap: 6, paddingTop: 6, borderTop: '1px solid var(--line)' }}>
        <div className="actions" style={{ flexWrap: 'wrap', gap: 6 }}>
          <button
            type="button"
            className="btn sm"
            onClick={() => {
              setAiTestAttempts((n) => n + 1);
              setAiConnState('failed');
            }}
          >
            <RotateCcw size={12} aria-hidden="true" />
            {aiConnState === 'failed'
              ? t('Reintentar prueba (simulada)', 'Retry test (simulated)')
              : t('Simular prueba de conexión', 'Simulate connection test')}
          </button>
          <button
            type="button"
            className="btn sm ghost"
            onClick={() => setAiConnState((prev) => (prev === 'disconnected' ? 'idle' : 'disconnected'))}
          >
            {aiConnState === 'disconnected'
              ? t('Reconectar (simulado)', 'Reconnect (simulated)')
              : t('Desconectar proveedor', 'Disconnect provider')}
          </button>
        </div>
        {aiConnState === 'failed' && (
          <div className="callout warn" role="status" style={{ padding: '7px 10px', fontSize: 11.2 }}>
            <AlertTriangle size={14} style={{ marginTop: 1, flexShrink: 0 }} aria-hidden="true" />
            <span>
              {t(
                `Prueba simulada (intento ${aiTestAttempts}): sin clave ni proxy activo en este laboratorio. Ninguna red fue consultada. Puedes reintentar o configurar el proveedor en nelsonSVG/svgwebsite.`,
                `Simulated test (attempt ${aiTestAttempts}): no key or active proxy in this lab. No network call was made. Retry or configure the provider in nelsonSVG/svgwebsite.`,
              )}
            </span>
          </div>
        )}
        {aiConnState === 'disconnected' && (
          <div className="callout" role="status" style={{ padding: '7px 10px', fontSize: 11.2 }}>
            <Lock size={14} style={{ marginTop: 1, flexShrink: 0 }} aria-hidden="true" />
            <span>
              {t(
                'Proveedor marcado como desconectado en esta sesión de laboratorio. Las conversaciones locales siguen intactas y no se envió nada a servidores externos.',
                'Provider marked as disconnected for this lab session. Local threads remain intact and nothing was sent to external servers.',
              )}
            </span>
          </div>
        )}
      </div>

      {/* Locked & collapsible Economic System Prompt */}
      <div className="prompt-lock-box">
        <div className="line" style={{ justifyContent: 'space-between', gap: 6 }}>
          <button
            type="button"
            className="line"
            style={{ background: 'transparent', border: 0, padding: 0, cursor: 'pointer', color: 'var(--txt)', gap: 6, minWidth: 0 }}
            onClick={() => setPromptSectionOpen((v) => !v)}
          >
            <ShieldCheck size={14} style={{ color: 'var(--svg-orange)', flexShrink: 0 }} />
            <strong style={{ fontSize: 11.5 }}>{t('System prompt económico', 'Economic system prompt')}</strong>
            <span className="tag-chip warn" style={{ fontSize: 9.5, padding: '1px 6px' }}>
              {promptUnlocked ? t('Editando', 'Unlocked') : t('Bloqueado', 'Locked')}
            </span>
          </button>
          <button
            type="button"
            className="btn ghost sm"
            style={{ minHeight: 26, padding: '2px 7px', fontSize: 11 }}
            onClick={() => setPromptSectionOpen((v) => !v)}
          >
            {promptSectionOpen ? t('Ocultar', 'Hide') : t('Ver', 'View')}
          </button>
        </div>

        <small style={{ fontSize: 10.5, color: 'var(--mute)', lineHeight: 1.35 }}>
          {person.role === 'owner'
            ? t(
                'Recomendación: en producción las reglas críticas de seguridad y permisos viven en el código servidor; el propietario solo ajusta tono y tarifas.',
                'Best practice: core security/RBAC rules stay in server code; owners adjust tone and tariffs only.',
              )
            : t(
                'Solo el propietario o quienes tienen acceso al código pueden desbloquear y editar estas reglas.',
                'Only the owner or code maintainers can unlock and edit these rules.',
              )}
        </small>

        {promptSectionOpen && (
          <>
            <textarea
              readOnly={!promptUnlocked}
              style={{
                minHeight: 165,
                fontFamily: 'ui-monospace, monospace',
                fontSize: 10.8,
                lineHeight: 1.45,
                opacity: promptUnlocked ? 1 : 0.85,
                background: promptUnlocked ? 'var(--card)' : 'var(--bg)',
              }}
              value={memberSettings.systemPrompt}
              onChange={(e) => onSaveMemberSettings({ ...memberSettings, systemPrompt: e.target.value })}
            />
            <div className="actions" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              {person.role === 'owner' ? (
                <button
                  type="button"
                  className={`btn sm${promptUnlocked ? ' primary' : ''}`}
                  style={{ minHeight: 28, fontSize: 11 }}
                  onClick={() => setPromptUnlocked((v) => !v)}
                >
                  {promptUnlocked ? <Lock size={12} /> : <Unlock size={12} />}
                  {promptUnlocked ? t('Bloquear y guardar', 'Lock & save') : t('Desbloquear para editar', 'Unlock to edit')}
                </button>
              ) : (
                <span className="line" style={{ gap: 4, fontSize: 11, color: 'var(--mute)' }}>
                  <Lock size={12} /> {t('Protegido por rol', 'Role-protected')}
                </span>
              )}
              {person.role === 'owner' && promptUnlocked && (
                <button
                  type="button"
                  className="btn ghost sm"
                  style={{ minHeight: 28, fontSize: 11 }}
                  onClick={() =>
                    onSaveMemberSettings({ ...memberSettings, systemPrompt: DEFAULT_ECONOMIC_SYSTEM_PROMPT })
                  }
                >
                  <RotateCcw size={12} /> {t('Restaurar base', 'Reset default')}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );

  const agentToolsPanel = showTools && (
    <div
      className="panel stack-sm"
      style={{ margin: compact ? '0 10px 6px' : undefined, padding: 10, background: 'var(--surface)' }}
    >
      <div className="line" style={{ justifyContent: 'space-between' }}>
        <strong style={{ fontSize: 11.5 }}>{t('Herramientas rápidas de Colibrí', 'Colibrí quick tools')}</strong>
        <button type="button" className="btn ghost sm icon" style={{ minHeight: 24, minWidth: 24 }} onClick={() => setShowTools(false)}>
          <X size={13} />
        </button>
      </div>
      <div className="colibri-tools-grid">
        <button type="button" className="colibri-tool-btn" onClick={() => { sendMessage(t('Resumen del día', 'Daily briefing')); setShowTools(false); }}>
          <ClipboardList size={13} style={{ color: 'var(--svg-blue)', flexShrink: 0 }} />
          <span>{t('Standup del día', 'Daily briefing')}</span>
        </button>
        <button type="button" className="colibri-tool-btn" onClick={() => { sendMessage(t('Detectar riesgos y bloqueos', 'Scan risks & blockers')); setShowTools(false); }}>
          <AlertTriangle size={13} style={{ color: 'var(--svg-orange)', flexShrink: 0 }} />
          <span>{t('Riesgos y bloqueos', 'Risks & blockers')}</span>
        </button>
        <button type="button" className="colibri-tool-btn" onClick={() => { sendMessage(t('Tarifario / SELVA Care', 'Rate card / SELVA Care')); setShowTools(false); }}>
          <FileText size={13} style={{ color: '#00b894', flexShrink: 0 }} />
          <span>{t('Cotización rápida', 'Quick quote')}</span>
        </button>
        <button type="button" className="colibri-tool-btn" onClick={() => { sendMessage(t('Gastos sin conversión TRM', 'Entries missing FX')); setShowTools(false); }}>
          <History size={13} style={{ color: 'var(--svg-orange)', flexShrink: 0 }} />
          <span>{t('TRM por fecha', 'FX by date')}</span>
        </button>
        <button type="button" className="colibri-tool-btn" onClick={() => { sendMessage(t('Ver bitácora de movimientos', 'Show audit log')); setShowTools(false); }}>
          <ShieldCheck size={13} style={{ color: 'var(--svg-blue)', flexShrink: 0 }} />
          <span>{t('Bitácora reciente', 'Recent audit log')}</span>
        </button>
        <button type="button" className="colibri-tool-btn" onClick={() => { sendMessage(t('Borrador de follow-up cliente', 'Client follow-up draft')); setShowTools(false); }}>
          <MessageSquareText size={13} style={{ color: '#00b894', flexShrink: 0 }} />
          <span>{t('Follow-up cliente', 'Client follow-up')}</span>
        </button>
      </div>
    </div>
  );

  const quickButtons = (
    <div className="chat-quick-row">
      <button
        type="button"
        className="chat-quick-pill"
        aria-pressed={showTools}
        onClick={() => setShowTools((v) => !v)}
        style={showTools ? { borderColor: 'var(--svg-orange)', background: 'var(--svg-orange-soft)', color: 'var(--warning)' } : undefined}
      >
        <Wrench size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: '-1px' }} />
        {t('Herramientas', 'Tools')}
      </button>
      <button type="button" className="chat-quick-pill" onClick={() => sendMessage(t('Mi agenda', 'My agenda'))}>
        {t('Mi agenda', 'My agenda')}
      </button>
      <button type="button" className="chat-quick-pill" onClick={() => sendMessage(t('¿Cuánto falta por cobrar?', 'What is outstanding?'))}>
        {t('Por cobrar', 'Outstanding')}
      </button>
      <button type="button" className="chat-quick-pill" onClick={() => sendMessage(t('Tarifario / SELVA Care', 'Rate card / SELVA Care'))}>
        {t('Tarifario / Care', 'Rate card')}
      </button>
      <button type="button" className="chat-quick-pill" onClick={() => sendMessage(t('Revisar 4×1000', 'Check 4x1000'))}>
        4×1000
      </button>
      <button
        type="button"
        className="chat-quick-pill is-accent"
        onClick={() => setShowTaskForm((v) => !v)}
      >
        {t('+ Proponer tarea', '+ Suggest task')}
      </button>
    </div>
  );

  const taskProposalPanel = (
    <>
      {showTaskForm && (
        <form
          className="panel stack-sm"
          style={{ margin: compact ? '0 10px 6px' : undefined, background: 'var(--surface)' }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!draftTaskTitle.trim() || pending) return;
            const task = newTask(taskProject, draftTaskTitle.trim(), taskOwner, taskDue);
            update((prev) => ({ ...prev, proposal: { task, state: 'pending' } }));
            setDraftTaskTitle('');
            setShowTaskForm(false);
          }}
        >
          <div className="dialog-grid-2">
            <label>
              {t('Proyecto', 'Project')}
              <select value={taskProject} onChange={(e) => setTaskProject(e.target.value)}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <label>
              {t('Fecha', 'Date')}
              <input type="date" value={taskDue} required onChange={(e) => setTaskDue(e.target.value)} />
            </label>
          </div>
          <label>
            {t('Responsable', 'Owner')}
            <select value={taskOwner} onChange={(e) => setTaskOwner(e.target.value)}>
              <option value="">{t('Sin responsable', 'Unassigned')}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </label>
          <label>
            {t('Tarea para mañana', 'Task for tomorrow')}
            <input
              required
              maxLength={120}
              placeholder={t('Ej. Validar el catálogo', 'E.g. Check the catalog')}
              value={draftTaskTitle}
              onChange={(e) => setDraftTaskTitle(e.target.value)}
            />
          </label>
          <div className="actions">
            <button className="btn lime sm" disabled={pending || !draftTaskTitle.trim()}>
              {t('Preparar propuesta', 'Prepare proposal')}
            </button>
            <button type="button" className="btn ghost sm" onClick={() => setShowTaskForm(false)}>
              {t('Cerrar', 'Close')}
            </button>
          </div>
        </form>
      )}

      {work.proposal && (
        <div className="proposal stack-sm" aria-live="polite" style={{ margin: compact ? '0 10px 6px' : undefined }}>
          <strong style={{ fontSize: 13 }}>
            {pending
              ? t('Revisa antes de crear', 'Review before creating')
              : work.proposal.state === 'approved'
                ? t('Tarea creada en la demo', 'Task created in demo')
                : t('Descartada. No se creó la tarea.', 'Discarded. No task created.')}
          </strong>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{work.proposal.task.title}</div>
          <small className="tabular">
            {projectMap.get(work.proposal.task.project_id ?? '')?.name} ·{' '}
            {work.proposal.task.assignee_ids.map((id) => memberMap.get(id)?.name).join(', ') || t('Sin responsable', 'Unassigned')}{' '}
            · {work.proposal.task.due}
          </small>
          {pending ? (
            <div className="actions">
              <button type="button" className="btn lime sm" onClick={() => update((prev) => decide(prev, true))}>
                <Check size={14} aria-hidden="true" />
                {t('Confirmar', 'Confirm')}
              </button>
              <button type="button" className="btn sm" onClick={() => update((prev) => decide(prev, false))}>
                <X size={14} aria-hidden="true" />
                {t('Rechazar', 'Reject')}
              </button>
            </div>
          ) : (
            work.proposal.state === 'approved' && (
              <a className="textlink" href={`#projects/${work.proposal.task.project_id}/tasks`} onClick={onNavigate}>
                {t('Ver tareas', 'View tasks')}
              </a>
            )
          )}
        </div>
      )}
    </>
  );

  const memoryPanel = showMemory && (
    <div className="panel stack-sm" style={{ margin: compact ? '8px 10px 0' : undefined, background: 'var(--surface)' }}>
      <div className="title">
        <span className="line" style={{ gap: 6, fontWeight: 600, fontSize: 12.5 }}>
          <Brain size={15} aria-hidden="true" />
          {t(`Memoria de Colibrí (${memories.length})`, `Colibrí memory (${memories.length})`)}
        </span>
        <button type="button" className="btn ghost sm" onClick={() => setShowMemory(false)}>
          <X size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="stack-sm">
        {memories.map((mem) => (
          <div key={mem.id} className="line" style={{ justifyContent: 'space-between', fontSize: 12 }}>
            <span>· {mem.text}</span>
            <button
              type="button"
              className="btn ghost sm"
              aria-label={t('Eliminar recuerdo', 'Remove memory')}
              onClick={() => setMemories((prev) => prev.filter((m) => m.id !== mem.id))}
            >
              <Trash2 size={13} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <form
        className="actions"
        onSubmit={(e) => {
          e.preventDefault();
          if (!newMemoryText.trim()) return;
          setMemories((prev) => [
            { id: `mem-${Date.now()}`, text: newMemoryText.trim(), scope: 'personal', createdAt: today },
            ...prev,
          ]);
          setNewMemoryText('');
        }}
      >
        <input
          style={{ flex: 1 }}
          placeholder={t('Ej. Prefiero reportes cortos', 'E.g. Prefer short reports')}
          value={newMemoryText}
          onChange={(e) => setNewMemoryText(e.target.value)}
        />
        <button className="btn sm primary">{t('Guardar', 'Save')}</button>
      </form>
    </div>
  );

  const chatBody = (
    <div className="chat-shell">
      {!compact && (
        <header className="colibri-dock-head" style={{ borderBottom: '1px solid var(--line)' }}>
          <div className="colibri-dock-brand">
            <span className="colibri-avatar-badge" aria-hidden="true">
              <Bird size={17} />
            </span>
            <div className="colibri-dock-title">
              <strong>{activeThread?.title ?? 'Colibrí'}</strong>
              <span className="colibri-dock-model" style={{ maxWidth: 340 }}>
                {providerSpec.name} · {activeModelLabel}
              </span>
            </div>
          </div>
          <div className="actions" style={{ gap: 6, flexWrap: 'nowrap' }}>
            <button
              type="button"
              className="btn sm colibri-key-btn"
              aria-pressed={showAiConfig}
              aria-label={t('Gestionar proveedor e IA', 'Manage AI provider')}
              title={t('Gestionar proveedor e IA', 'Manage AI provider')}
              onClick={() => {
                setShowMemory(false);
                setShowAiConfig(!showAiConfig);
              }}
            >
              <KeyRound size={15} aria-hidden="true" />
              <span>{t('IA / Proveedor', 'AI / Provider')}</span>
            </button>
            <button
              type="button"
              className="btn sm ghost"
              aria-label={t('Memoria', 'Memory')}
              onClick={() => {
                setShowAiConfig(false);
                setShowMemory((v) => !v);
              }}
            >
              <Brain size={15} aria-hidden="true" />
            </button>
          </div>
        </header>
      )}

      {compact && activeThread && (
        <div className="chat-thread-bar">
          {editingThreadId === activeThread.id ? (
            <form
              className="line"
              style={{ flex: 1, minWidth: 0, gap: 6 }}
              onSubmit={(e) => {
                e.preventDefault();
                commitRenameThread();
              }}
            >
              <input
                autoFocus
                className="chat-thread-rename"
                aria-label={t('Nuevo nombre del chat', 'New thread name')}
                value={editingTitleDraft}
                onChange={(e) => setEditingTitleDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setEditingThreadId(null);
                    setEditingTitleDraft('');
                  }
                }}
              />
              <button type="submit" className="btn sm primary" aria-label={t('Guardar nombre', 'Save name')}>
                <Check size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn sm ghost"
                aria-label={t('Cancelar', 'Cancel')}
                onClick={() => {
                  setEditingThreadId(null);
                  setEditingTitleDraft('');
                }}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </form>
          ) : (
            <>
              <select
                className="chat-thread-select"
                aria-label={t('Seleccionar conversación', 'Select thread')}
                value={activeThread.id}
                onChange={(e) => setActiveThreadId(e.target.value)}
              >
                {threads.map((th) => (
                  <option key={th.id} value={th.id}>
                    {th.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn sm ghost"
                style={{ padding: '4px 6px', minHeight: 32 }}
                aria-label={t('Renombrar chat', 'Rename thread')}
                title={t('Renombrar chat', 'Rename thread')}
                onClick={() => startRenameThread(activeThread)}
              >
                <Pencil size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn sm"
                style={{ padding: '4px 7px', minHeight: 32 }}
                onClick={createNewThread}
                aria-label={t('Nuevo chat', 'New chat')}
                title={t('Nuevo chat', 'New chat')}
              >
                <Plus size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn sm ghost"
                style={{ padding: '4px 6px', minHeight: 32 }}
                onClick={() => {
                  setShowAiConfig(false);
                  setShowMemory((v) => !v);
                }}
                aria-label={t('Memoria', 'Memory')}
                title={t('Memoria', 'Memory')}
              >
                <Brain size={14} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      )}

      {aiConfigPanel}
      {!showAiConfig && memoryPanel}

      {!showAiConfig && (
      <>
      <div className="chat-messages">
        <div className="chat-context-strip">
          <div className="chat-context-strip-text">
            <strong>{providerSpec.name} · {activeModelLabel}</strong>
            <span>
              {contextLabel
                ? t(
                    `Contexto solo lectura: ${contextLabel} · TRM ref.: ${formatCop(trmUsd)} COP/USD`,
                    `Read-only context: ${contextLabel} · FX ref.: ${formatCop(trmUsd)} COP/USD`,
                  )
                : t(
                    `TRM ref.: ${formatCop(trmUsd)} COP/USD · Modo local sin claves`,
                    `FX ref.: ${formatCop(trmUsd)} COP/USD · Local mode`,
                  )}
            </span>
          </div>
          <button
            type="button"
            className="btn sm colibri-key-btn"
            style={{ minHeight: 30, padding: '2px 8px' }}
            aria-label={t('Cambiar proveedor IA', 'Change AI provider')}
            onClick={() => {
              setShowMemory(false);
              setShowAiConfig(true);
            }}
          >
            <KeyRound size={13} aria-hidden="true" />
          </button>
        </div>

        {activeThread?.messages.map((msg) => {
          const expAcc = msg.proposal?.accountId
            ? accounts.find((a) => a.id === msg.proposal?.accountId)
            : undefined;
          const gmf =
            msg.proposal?.kind === 'expense' &&
            msg.proposal.currency === 'COP' &&
            expAcc?.hasGmf
              ? calculateGmf(msg.proposal.amount ?? 0, true)
              : 0;
          const proposalFx =
            msg.proposal?.kind === 'expense' && msg.proposal.currency && msg.proposal.currency !== 'COP'
              ? convertWithTrm(msg.proposal.amount ?? 0, msg.proposal.currency, trmUsd, trmEur)
              : null;

          return (
            <div key={msg.id} className={`chat-bubble ${msg.role}`}>
              <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="stack-sm" style={{ marginTop: 2 }}>
                  {msg.attachments.map((att) => (
                    <div key={att.id} className="tag-chip" style={{ whiteSpace: 'normal', alignItems: 'flex-start' }}>
                      {att.kind === 'excel' ? (
                        <FileSpreadsheet size={13} />
                      ) : att.kind === 'image' ? (
                        <ImageIcon size={13} />
                      ) : att.kind === 'audio' ? (
                        <Mic size={13} />
                      ) : (
                        <FileText size={13} />
                      )}
                      <span>
                        <strong>{att.name}</strong> ({att.sizeLabel})
                        {att.previewText && (
                          <div style={{ opacity: 0.8, fontSize: 10.5, marginTop: 2 }}>{att.previewText}</div>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {msg.proposal && msg.proposal.kind === 'expense' && (
                <div className="proposal stack-sm" style={{ color: 'var(--txt)', marginTop: 4 }}>
                  <strong style={{ fontSize: 12.5 }}>
                    {msg.proposal.state === 'pending'
                      ? t('Confirmar gasto', 'Confirm expense')
                      : msg.proposal.state === 'approved'
                        ? t('Gasto registrado en vivo', 'Expense recorded live')
                        : t('Gasto descartado', 'Expense discarded')}
                  </strong>
                  <div className="tabular" style={{ fontSize: 13 }}>
                    <strong>{msg.proposal.title}</strong> · {formatCop(msg.proposal.amount ?? 0)} {msg.proposal.currency}
                  </div>
                  {proposalFx && (
                    <small className="tabular state-warn">
                      {t(
                        `Conversión TRM del día: ≈ ${formatCop(proposalFx.amountCop)} COP (tasa ${formatCop(proposalFx.trmUsed ?? 0)})`,
                        `Daily FX conversion: ≈ ${formatCop(proposalFx.amountCop)} COP (rate ${formatCop(proposalFx.trmUsed ?? 0)})`,
                      )}
                    </small>
                  )}
                  {msg.proposal.state === 'pending' && (
                    <label>
                      {t('Cuenta de origen', 'Source account')}
                      <select
                        value={msg.proposal.accountId ?? accounts[0].id}
                        onChange={(e) => updateProposalAccount(msg.id, e.target.value)}
                      >
                        {accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} ({a.currency}) {a.hasGmf ? '· 4×1000' : '· Exenta'}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {msg.proposal.currency === 'COP' && (
                    <small className="tabular">
                      {gmf > 0
                        ? t(`Aplica 4×1000 (GMF): +${formatCop(gmf)} COP`, `4×1000 tax applies: +${formatCop(gmf)} COP`)
                        : t('Cuenta exenta de 4×1000 ($0).', 'Account exempt from 4×1000 ($0).')}
                    </small>
                  )}
                  {msg.proposal.state === 'pending' ? (
                    <div className="actions">
                      <button type="button" className="btn lime sm" onClick={() => decideChatProposal(msg.id, true)}>
                        <Check size={13} /> {t('Confirmar', 'Confirm')}
                      </button>
                      <button type="button" className="btn sm" onClick={() => decideChatProposal(msg.id, false)}>
                        <X size={13} /> {t('Rechazar', 'Reject')}
                      </button>
                    </div>
                  ) : (
                    msg.proposal.state === 'approved' && (
                      <a href="#entries" className="textlink" onClick={onNavigate}>
                        {t('Ver en Movimientos', 'View in Entries')} <ArrowUpRight size={13} />
                      </a>
                    )
                  )}
                </div>
              )}

              <div className="chat-bubble-meta">
                <span>{msg.timestamp}</span>
                {msg.sourceLabel && <span>· {msg.sourceLabel}</span>}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {agentToolsPanel}
      {taskProposalPanel}

      <div className="chat-composer">
        {quickButtons}

        <div className="chat-composer-box">
          {attachmentError && (
            <div className="callout danger" role="alert" style={{ padding: '6px 10px', fontSize: 11.5 }}>
              <AlertTriangle size={14} aria-hidden="true" />
              <span>{attachmentError}</span>
            </div>
          )}

          {pendingAttachments.length > 0 && (
            <div className="chat-composer-attachments">
              {pendingAttachments.map((att) => (
                <span key={att.id} className="tag-chip info" style={{ gap: 6 }}>
                  {att.name} ({att.sizeLabel})
                  {att.kind === 'excel' && (
                    <select
                      aria-label={t(`Hoja de ${att.name}`, `Sheet for ${att.name}`)}
                      value={excelSheets[att.id] ?? 'Hoja 1'}
                      onChange={(e) => setExcelSheets((prev) => ({ ...prev, [att.id]: e.target.value }))}
                      style={{ minHeight: 22, padding: '0 4px', fontSize: 10.5 }}
                    >
                      <option value="Hoja 1">Hoja 1 (sim.)</option>
                      <option value="Hoja 2">Hoja 2 (sim.)</option>
                    </select>
                  )}
                  <button
                    type="button"
                    style={{ border: 0, background: 'transparent', cursor: 'pointer', padding: 0, color: 'inherit' }}
                    aria-label={t('Quitar adjunto', 'Remove attachment')}
                    onClick={() => setPendingAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <textarea
            aria-label={t('Mensaje para Colibrí', 'Message for Colibrí')}
            placeholder={
              recording
                ? t(`Grabando nota de voz... ${recSeconds}s`, `Recording voice note... ${recSeconds}s`)
                : t('Escribe un mensaje, "gasto 25 usd licencia" o "Tarifario"...', 'Type a message, "expense 25 usd license", or "Rate card"...')
            }
            value={composer}
            onChange={(e) => setComposer(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
          />

          <div className="chat-composer-bar">
            <div className="chat-composer-tools">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".xlsx,.xls,.csv,.pdf,.md,.txt,.png,.jpg,.jpeg,.webp,audio/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  void handleFilesSelected(e.target.files);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                className="btn ghost sm icon"
                style={{ minWidth: 32, minHeight: 32 }}
                title={t('Adjuntar Excel, PDF, MD o imagen', 'Attach Excel, PDF, MD, or image')}
                aria-label={t('Adjuntar archivo', 'Attach file')}
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn ghost sm icon"
                style={{
                  minWidth: 32,
                  minHeight: 32,
                  ...(recording ? { color: 'var(--danger)', background: 'var(--danger-soft)' } : {}),
                }}
                title={t('Grabar nota de voz', 'Record voice note')}
                aria-label={recording ? t('Detener audio', 'Stop recording') : t('Grabar audio', 'Record audio')}
                onClick={() => void toggleRecording()}
              >
                {recording ? <Square size={14} /> : <Mic size={16} />}
              </button>
              <span className="chat-composer-hint">
                {recording
                  ? `${recSeconds}s · ${t('Detener', 'Stop')}`
                  : t('Enter enviar', 'Enter to send')}
              </span>
            </div>

            <button
              type="button"
              className="chat-send-btn"
              aria-label={t('Enviar mensaje', 'Send message')}
              onClick={() => sendMessage()}
              disabled={!composer.trim() && pendingAttachments.length === 0}
            >
              <Send size={14} aria-hidden="true" />
              <span>{t('Enviar', 'Send')}</span>
            </button>
          </div>
        </div>

        {recording && (
          <small className="state-danger line" style={{ gap: 6 }}>
            <span className="rec-dot" /> {t(`Grabando audio (${recSeconds}s). Pulsa detener para adjuntar.`, `Recording (${recSeconds}s). Click stop to attach.`)}
          </small>
        )}
      </div>
      </>
      )}
    </div>
  );

  if (compact) return chatBody;

  return (
    <div className="stack">
      <div className="chat-shell-full">
        <aside className="chat-threads" aria-label={t('Hilos de conversación', 'Conversation threads')}>
          <div className="title" style={{ marginBottom: 4 }}>
            <strong style={{ fontSize: 13 }}>{t('Conversaciones', 'Threads')}</strong>
            <button type="button" className="btn sm lime" onClick={createNewThread}>
              <Plus size={14} /> {t('Nuevo', 'New')}
            </button>
          </div>
          {threads.map((th) => (
            <div key={th.id} className="line" style={{ gap: 4 }}>
              {editingThreadId === th.id ? (
                <form
                  className="line"
                  style={{ flex: 1, minWidth: 0, gap: 4 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    commitRenameThread();
                  }}
                >
                  <input
                    autoFocus
                    className="chat-thread-rename"
                    aria-label={t('Renombrar conversación', 'Rename conversation')}
                    value={editingTitleDraft}
                    onChange={(e) => setEditingTitleDraft(e.target.value)}
                    onBlur={commitRenameThread}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setEditingThreadId(null);
                        setEditingTitleDraft('');
                      }
                    }}
                  />
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    className={`chat-thread-item ${th.id === activeThread?.id ? 'is-active' : ''}`}
                    onClick={() => setActiveThreadId(th.id)}
                  >
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{th.title}</span>
                    <small style={{ fontSize: 11 }}>{th.contextTag} · {th.updatedAt}</small>
                  </button>
                  <button
                    type="button"
                    className="btn ghost sm"
                    style={{ padding: '4px 6px', minHeight: 30 }}
                    aria-label={t('Renombrar chat', 'Rename thread')}
                    title={t('Renombrar chat', 'Rename thread')}
                    onClick={() => startRenameThread(th)}
                  >
                    <Pencil size={13} />
                  </button>
                  {threads.length > 1 && (
                    <button
                      type="button"
                      className="btn ghost sm"
                      style={{ padding: '4px 6px', minHeight: 30 }}
                      aria-label={t('Eliminar chat', 'Delete thread')}
                      title={t('Eliminar chat', 'Delete thread')}
                      onClick={() => deleteThread(th.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
          <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <button
              type="button"
              className="btn sm"
              style={{ width: '100%' }}
              onClick={() => {
                setShowAiConfig(false);
                setShowMemory((v) => !v);
              }}
            >
              <Brain size={14} /> {t(`Memoria (${memories.length})`, `Memory (${memories.length})`)}
            </button>
            <button
              type="button"
              className="btn sm colibri-key-btn"
              style={{ width: '100%' }}
              onClick={() => {
                setShowMemory(false);
                setShowAiConfig(!showAiConfig);
              }}
            >
              <KeyRound size={14} /> {t('Proveedor e IA', 'AI provider')}
            </button>
          </div>
        </aside>
        {chatBody}
      </div>
    </div>
  );
}
