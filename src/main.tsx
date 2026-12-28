// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690
// Evolución: AI Studio · Gemini · 2026-12-27 · modo claro por defecto, sidebar colapsable/redimensionable, campana de notificaciones, FAB y dock no solapado de Colibrí, PWA y perfil IA
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight,
  Bell,
  Bird,
  BriefcaseBusiness,
  CalendarDays,
  CircleDollarSign,
  Clock,
  Download,
  FileText,
  FolderKanban,
  House,
  KeyRound,
  Landmark,
  Mail,
  Maximize2,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Receipt,
  Search,
  Sun,
  Trash2,
  UserCog,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Language, useAdminI18n } from './app/admin/adminI18n';
import { BOARD_CSS } from './app/admin/board/boardCss';
import CalendarView from './app/admin/board/CalendarView';
import {
  STATUS_EN,
  STATUS_LABEL,
  type PmMeeting,
  type PmMilestone,
  type PmNote,
  type PmPriority,
  type PmProject,
  type PmSubtask,
  type PmTask,
  type PmTaskStatus,
} from './app/admin/board/pm-types';
import { resolveSection } from './app/admin/projects/lib/projectSheet';
import { formatCop } from './app/admin/finance/lib/financeUi';
import type { FinanceEntry } from './lib/financeTypes';
import { downloadCalendarIcs } from './lib/exportUtils';
import {
  AI_PROVIDERS,
  DEFAULT_ECONOMIC_SYSTEM_PROMPT,
  TARIFARIO_CONFIG,
  allowed,
  buildSyntheticSignatureDirectory,
  date,
  entries as initialEntries,
  initialAccounts,
  initialActivityLog,
  initialAuditLog,
  initialClients,
  initialMemories,
  initialOpportunities,
  initialProjectMemories,
  initialTaskComments,
  initialTeamNotes,
  initialThreads,
  initialTimeEntries,
  initialTrmHistory,
  invoices as initialInvoices,
  meetings as initialMeetings,
  members,
  milestones,
  newTask,
  profileSyntheticEmails,
  profiles,
  projects as initialProjects,
  quotes,
  routes,
  tasks,
  type ActivityEventRecord,
  type BankAccount,
  type ChatThread,
  type ClientRecord,
  type InvoiceRecord,
  type MemberSettings,
  type MemoryItem,
  type MovementAuditItem,
  type Opportunity,
  type Profile,
  type ProjectMemory,
  type Route,
  type TaskCommentRecord,
  type TimeEntryRecord,
  type TrmDayRecord,
  type Work,
} from './demo';
import {
  buildGlobalSearchResults,
  buildNotifications,
  calculateGmf,
  convertWithTrm,
  sumTaskMinutes,
} from './lib/workspaceLogic';
import { Colibri } from './Colibri';
import { Finance } from './Finance';
import { HomeView } from './views/HomeView';
import {
  DEFAULT_PROJECTS_FILTER,
  ProjectsView,
  type ProjectsFilterState,
} from './views/ProjectsView';
import { ProjectDetailView } from './views/ProjectDetailView';
import { ClientsView } from './views/ClientsView';
import { QuotesView } from './views/QuotesView';
import { StudioView } from './views/StudioView';
import { AccountView } from './views/AccountView';
import { SignaturesDirectoryView } from './views/SignaturesDirectoryView';
import './style.css';

const icons = {
  home: House,
  colibri: Bird,
  clients: BriefcaseBusiness,
  quotes: FileText,
  projects: FolderKanban,
  calendar: CalendarDays,
  finance: CircleDollarSign,
  entries: Receipt,
  invoices: Wallet,
  team: Users,
  accounts: Landmark,
  users: Users,
  signatures: Mail,
  account: UserCog,
};

const groups: Route[][] = [
  ['home', 'colibri'],
  ['clients', 'quotes'],
  ['projects', 'calendar'],
  ['finance', 'invoices', 'entries', 'accounts', 'team'],
  ['users', 'signatures', 'account'],
];

const defaultSettingsFor = (p: Profile): MemberSettings => ({
  displayName: p.name,
  title:
    p.id === 'luz'
      ? 'Propietaria · Dirección'
      : p.id === 'sol'
        ? 'Admin financiera'
        : p.id === 'mar'
          ? 'Admin comercial'
          : 'Diseño y entrega',
  avatarDataUrl: null,
  providerId: 'google-ai-studio',
  modelId: 'gemini-2.5-flash',
  autoOptimalModel: true,
  systemPrompt: DEFAULT_ECONOMIC_SYSTEM_PROMPT,
  enableVoice: true,
  enableOcr: true,
  enableProactive: true,
  showOnPublicSite: true,
});

type Edit = { task: PmTask } | { milestone: PmMilestone };

function Lab() {
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [person, setPerson] = useState<Profile>(profiles[0]);
  // Modo claro por defecto
  const [light, setLight] = useState(true);
  const [settingsByProfile, setSettingsByProfile] = useState<Record<string, MemberSettings>>(() =>
    Object.fromEntries(profiles.map((p) => [p.id, defaultSettingsFor(p)])),
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
  }, [lang, light]);

  useEffect(() => {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
  }, []);

  const currentSettings = settingsByProfile[person.id] ?? defaultSettingsFor(person);

  useEffect(() => {
    document.documentElement.dataset.fontScale = currentSettings.fontScale ?? 'normal';
  }, [currentSettings.fontScale]);

  return (
    <Language.Provider value={lang}>
      <App
        key={person.id}
        person={person}
        memberSettings={currentSettings}
        settingsByProfile={settingsByProfile}
        onSaveMemberSettings={(next) =>
          setSettingsByProfile((prev) => ({ ...prev, [person.id]: next }))
        }
        onUpdateProfileSettings={(profileId, next) =>
          setSettingsByProfile((prev) => ({ ...prev, [profileId]: next }))
        }
        changePerson={(p) => {
          location.hash = 'home';
          setPerson(p);
        }}
        toggleLang={() => setLang(lang === 'es' ? 'en' : 'es')}
        light={light}
        toggleTheme={() => setLight((prev) => !prev)}
      />
    </Language.Provider>
  );
}

function App({
  person,
  memberSettings,
  settingsByProfile,
  onSaveMemberSettings,
  onUpdateProfileSettings,
  changePerson,
  toggleLang,
  light,
  toggleTheme,
}: {
  person: Profile;
  memberSettings: MemberSettings;
  settingsByProfile: Record<string, MemberSettings>;
  onSaveMemberSettings: (next: MemberSettings) => void;
  onUpdateProfileSettings: (profileId: string, next: MemberSettings) => void;
  changePerson: (p: Profile) => void;
  toggleLang: () => void;
  light: boolean;
  toggleTheme: () => void;
}) {
  const { t, lang } = useAdminI18n();
  const [url, setUrl] = useState(location.hash);
  const [projectsList, setProjectsList] = useState<PmProject[]>(initialProjects);
  const [clients, setClients] = useState<ClientRecord[]>(initialClients);
  const [work, update] = useState<Work>({ tasks, proposal: null });
  const [events, setEvents] = useState(milestones);
  const [meetingsList, setMeetingsList] = useState<PmMeeting[]>(initialMeetings);
  const [teamNotes, setTeamNotes] = useState<PmNote[]>(initialTeamNotes);
  const [timeEntries, setTimeEntries] = useState<TimeEntryRecord[]>(initialTimeEntries);
  const [taskComments, setTaskComments] = useState<TaskCommentRecord[]>(initialTaskComments);
  const [activityLog, setActivityLog] = useState<ActivityEventRecord[]>(initialActivityLog);
  const [calMineOnly, setCalMineOnly] = useState(false);
  const [calProjectFilter, setCalProjectFilter] = useState('');
  const [bills, setBills] = useState<InvoiceRecord[]>(
    initialInvoices.map((b) => ({
      ...b,
      issuerType: 'personal_bill' as const,
      currency: 'COP' as const,
    })),
  );
  const [liveEntries, setLiveEntries] = useState<FinanceEntry[]>(initialEntries);
  const [accounts, setAccounts] = useState<BankAccount[]>(initialAccounts);
  const [drafts, setDrafts] = useState(quotes);
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities);
  const [projectsFilter, setProjectsFilter] = useState<ProjectsFilterState>(DEFAULT_PROJECTS_FILTER);
  const [threads, setThreads] = useState<ChatThread[]>(initialThreads);
  const [activeThreadId, setActiveThreadId] = useState<string>(initialThreads[0].id);
  const [memories, setMemories] = useState<MemoryItem[]>(initialMemories);
  const [projectMemories, setProjectMemories] =
    useState<Record<string, ProjectMemory>>(initialProjectMemories);
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(() => new Set());
  const [notifOpen, setNotifOpen] = useState(false);

  // Sidebar colapsada por defecto + redimensionable
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(248);
  const [isResizing, setIsResizing] = useState(false);

  // Panel lateral no solapado de Colibrí + configuración IA integrada
  const [colibriOpen, setColibriOpen] = useState(false);
  const [colibriAiConfigOpen, setColibriAiConfigOpen] = useState(false);

  // TRM por fecha (referencia manual/local editable) + Bitácora de movimientos
  const [trmUsd, setTrmUsd] = useState<number>(TARIFARIO_CONFIG.defaultTrmUsd);
  const [trmEur, setTrmEur] = useState<number>(TARIFARIO_CONFIG.defaultTrmEur);
  const [trmHistory, setTrmHistory] = useState<Record<string, TrmDayRecord>>(initialTrmHistory);
  const [auditLog, setAuditLog] = useState<MovementAuditItem[]>(initialAuditLog);

  const handleSaveTrmDay = (dateStr: string, usd: number, eur: number, note?: string) => {
    setTrmHistory((prev) => ({
      ...prev,
      [dateStr]: { usd, eur, source: 'manual', note },
    }));
  };

  const handleAddAudit = (item: Omit<MovementAuditItem, 'id' | 'recordedAt'>) => {
    const now = new Date();
    const stamp = `${date()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setAuditLog((prev) => [{ ...item, id: `aud-${Date.now()}-${prev.length}`, recordedAt: stamp }, ...prev]);
  };

  const appendActivity = (
    entity: ActivityEventRecord['entity'],
    action: string,
    detail: string,
  ) => {
    setActivityLog((prev) => [
      {
        id: `act-${Date.now()}-${prev.length}`,
        entity,
        action,
        detail,
        actor_name: memberSettings.displayName,
        created_at: date(),
      },
      ...prev,
    ]);
  };

  const [edit, setEdit] = useState<Edit | null>(null);
  const [editStatus, setEditStatus] = useState<PmTaskStatus>('semana');
  const [editAssignees, setEditAssignees] = useState<string[]>([]);
  const [editSubtasks, setEditSubtasks] = useState<PmSubtask[]>([]);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [newTimeMinutes, setNewTimeMinutes] = useState('30');
  const [newTimeNote, setNewTimeNote] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dialog = useRef<HTMLDialogElement>(null);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const notifWrapRef = useRef<HTMLDivElement>(null);
  const resizeStartRef = useRef<{ x: number; width: number } | null>(null);

  useEffect(() => {
    function navigate() {
      dialog.current?.close();
      searchDialog.current?.close();
      setNotifOpen(false);
      setUrl(location.hash);
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
    addEventListener('hashchange', navigate);
    return () => removeEventListener('hashchange', navigate);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        if (notifOpen) setNotifOpen(false);
        else if (colibriOpen) {
          setColibriOpen(false);
          lastTriggerRef.current?.focus();
        }
      }
    }
    addEventListener('keydown', onKeyDown);
    return () => removeEventListener('keydown', onKeyDown);
  }, [colibriOpen, notifOpen]);

  useEffect(() => {
    if (!notifOpen) return;
    function onDocClick(e: MouseEvent) {
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [notifOpen]);

  useEffect(() => {
    if (edit) {
      if ('task' in edit) {
        setEditStatus(edit.task.status);
        setEditAssignees(edit.task.assignee_ids ?? []);
        setEditSubtasks(edit.task.subtasks ?? []);
        setNewSubtaskText('');
        setNewTimeMinutes('30');
        setNewTimeNote('');
        setNewCommentText('');
      }
      dialog.current?.showModal();
    }
  }, [edit]);

  useEffect(() => {
    if (searchOpen) {
      searchDialog.current?.showModal();
      setTimeout(() => searchInput.current?.focus(), 20);
    } else if (searchDialog.current?.open) {
      searchDialog.current.close();
    }
  }, [searchOpen]);

  const [raw, id, tab] = url.slice(1).split('/');
  const route = (allowed(person, raw) ? raw : 'home') as Route;
  useEffect(() => {
    if (raw && !allowed(person, raw)) {
      history.replaceState(null, '', '#home');
      setUrl('#home');
    }
  }, [raw, person]);

  const project = route === 'projects' ? projectsList.find((p) => p.id === id) : undefined;
  const section = resolveSection(tab, person.finance);
  const label = (key: Route) => routes[key][lang === 'es' ? 0 : 1];
  const groupLabels = [
    '',
    t('Comercial', 'Sales'),
    t('Proyectos', 'Projects'),
    t('Finanzas', 'Finance'),
    t('Estudio', 'Studio'),
  ];
  const profileLabels = [
    t('Propietaria', 'Owner'),
    t('Admin financiera', 'Finance admin'),
    t('Admin comercial', 'Sales admin'),
    t('Miembro', 'Member'),
  ];

  const today = date();
  const balance = formatCop(bills.reduce((sum, b) => sum + b.total - b.paid, 0));

  const notifications = buildNotifications({
    profile: person,
    tasks: work.tasks,
    bills,
    entries: liveEntries,
    followUps: clients.map((c) => ({
      id: c.id,
      name: c.name,
      nextFollowUp: c.nextFollowUp,
      note: c.followUpNote,
    })),
    hasPendingProposal: work.proposal?.state === 'pending',
    today,
  });
  const unreadCount = notifications.filter((n) => !readNotifIds.has(n.id)).length;

  function save(task: PmTask) {
    const existed = work.tasks.some((row) => row.id === task.id);
    update((prev) => ({
      ...prev,
      tasks: existed
        ? prev.tasks.map((row) => (row.id === task.id ? task : row))
        : [...prev.tasks, task],
    }));
    appendActivity(
      'task',
      existed ? 'actualizada' : 'creada',
      `${task.title} (${STATUS_LABEL[task.status]})`,
    );
  }

  function moveTaskStatus(taskId: string, status: PmTaskStatus) {
    update((prev) => ({
      ...prev,
      tasks: prev.tasks.map((row) =>
        row.id === taskId
          ? {
              ...row,
              status,
              completed_at: status === 'hecho' ? date() : null,
              updated_at: date(),
            }
          : row,
      ),
    }));
  }

  function handleAddExpense(exp: {
    concept: string;
    amount: number;
    currency: 'COP' | 'USD' | 'EUR';
    projectId: string;
    accountId: string;
  }) {
    const account = accounts.find((a) => a.id === exp.accountId);
    const fx = convertWithTrm(exp.amount, exp.currency, trmUsd, trmEur);
    const gmf = exp.currency === 'COP' ? calculateGmf(exp.amount, Boolean(account?.hasGmf)) : 0;
    const entry: FinanceEntry = {
      id: crypto.randomUUID(),
      project_id: exp.projectId || projectsList[0].id,
      kind: 'gasto',
      concept: exp.concept,
      amount: exp.amount,
      paid_by: null,
      entry_date: date(),
      currency: exp.currency,
      brand: 'svg',
      amount_cop: exp.currency === 'COP' ? exp.amount : fx.amountCop,
      trm_used: exp.currency === 'COP' ? null : fx.trmUsed,
      member_id: null,
      account_id: exp.currency === 'COP' ? exp.accountId : null,
      archived_at: null,
      created_at: date(),
      updated_at: date(),
      created_by: person.id,
      issuer_key: 'svg',
      dedupe_key: crypto.randomUUID(),
      dedupe_discriminator: crypto.randomUUID(),
      reference: `COLIBRI-${Date.now().toString().slice(-4)}`,
      method: account?.institution ?? 'Registro vía Colibrí',
      notes:
        exp.currency !== 'COP'
          ? `Registrado desde Colibrí · Convertido con TRM del día (${formatCop(fx.trmUsed ?? 0)} COP/${exp.currency}).`
          : gmf > 0
            ? `Registrado desde Colibrí · 4×1000 estimado: ${formatCop(gmf)}.`
            : 'Registrado desde Colibrí · Cuenta exenta de 4×1000.',
      proof_url: null,
      reimbursed_at: null,
    };
    setLiveEntries((prev) => [entry, ...prev]);
    handleAddAudit({
      movementDate: date(),
      action: 'gasto',
      title: exp.concept,
      projectId: exp.projectId || projectsList[0].id,
      actor: person.name,
      amount: exp.amount,
      currency: exp.currency,
      trmUsed: exp.currency === 'COP' ? null : fx.trmUsed,
      amountCop: exp.currency === 'COP' ? exp.amount : fx.amountCop,
      accountLabel: account?.name ?? 'Colibrí',
      note:
        exp.currency !== 'COP'
          ? `Desde Colibrí · TRM del ${date()}: ${formatCop(fx.trmUsed ?? 0)} COP/${exp.currency}`
          : gmf > 0
            ? `Desde Colibrí · 4×1000 est.: ${formatCop(gmf)} COP`
            : 'Desde Colibrí',
    });
  }

  const add = (projectId = projectsList[0].id, day = date()) =>
    setEdit({ task: newTask(projectId, '', person.id, day) });

  const openColibriDock = () => {
    if (!person.finance) return;
    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    setColibriOpen(true);
  };

  const closeColibriDock = () => {
    setColibriOpen(false);
    lastTriggerRef.current?.focus();
  };

  const handleResizePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (sidebarCollapsed) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeStartRef.current = { x: e.clientX, width: sidebarWidth };
    setIsResizing(true);
  };

  const handleResizePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizeStartRef.current) return;
    const delta = e.clientX - resizeStartRef.current.x;
    const next = Math.max(200, Math.min(380, resizeStartRef.current.width + delta));
    setSidebarWidth(next);
  };

  const handleResizePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizeStartRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    resizeStartRef.current = null;
    setIsResizing(false);
  };

  const handleExportCalendarIcs = () => {
    const icsEvents = [
      ...work.tasks
        .filter((task) => Boolean(task.due))
        .map((task) => ({
          uid: `task-${task.id}`,
          title: `[Tarea] ${task.title}`,
          date: task.due!,
          description: task.detail ?? undefined,
        })),
      ...events.map((m) => ({
        uid: `milestone-${m.id}`,
        title: `[Hito] ${m.title}`,
        date: m.date,
        description: m.note ?? undefined,
      })),
      ...meetingsList.map((mt) => ({
        uid: `meeting-${mt.id}`,
        title: `[Reunión] ${mt.title}`,
        date: mt.date,
        description: mt.recap_md ?? undefined,
      })),
    ];
    downloadCalendarIcs('svg-os-calendario.ics', icsEvents);
  };

  const searchResults = buildGlobalSearchResults({
    query: searchQuery,
    profile: person,
    tasks: work.tasks,
    projects: projectsList,
    milestones: events,
    quotes: drafts,
    invoices: bills,
    entries: liveEntries,
    lang,
  });

  const subtitleByRoute: Partial<Record<Route, string>> = {
    home: t(
      'Prioridades del día, salud financiera y acceso rápido al trabajo activo.',
      'Daily priorities, financial health, and quick access to active work.',
    ),
    colibri: t(
      'Agente conversacional multi-chat con memoria, adjuntos, voz y propuestas editables.',
      'Multi-chat conversational agent with memory, attachments, voice, and editable proposals.',
    ),
    clients: t(
      'Clientes editables, oportunidades y programación de follow-ups.',
      'Editable clients, opportunities, and follow-up scheduler.',
    ),
    quotes: t(
      'Listado único de cotizaciones. Las alternativas son excluyentes y nunca se suman.',
      'Single quotes list. Alternatives are mutually exclusive and never summed.',
    ),
    projects: t(
      'Vista unificada por tarjetas, lista o tablero Kanban con arrastrar y soltar.',
      'Unified cards, list, or drag-and-drop Kanban board view.',
    ),
    calendar: t(
      'Calendario mensual, semanal, agenda y exportación .ics para Google y Apple Calendar.',
      'Monthly, weekly, agenda calendar, and .ics export for Google and Apple Calendar.',
    ),
    finance: t(
      'Salud financiera, flujo de caja y gastos operativos en lectura clara.',
      'Financial health, cash flow, and operating expenses at a glance.',
    ),
    invoices: t(
      'Cuentas de cobro personales y futuras facturas empresariales en COP.',
      'Personal billing notes and future company invoices in COP.',
    ),
    entries: t(
      'Gastos, pagos al equipo, reembolsos, redondeos y exportación Excel.',
      'Expenses, team payouts, reimbursements, rounding, and Excel export.',
    ),
    accounts: t(
      'Multicuenta con regla 4×1000 (GMF) y conciliación de caja en tiempo real.',
      'Multi-account with 4×1000 (GMF) rule and live cash reconciliation.',
    ),
    team: t(
      'Balance por persona: qué se ha pagado y a quién se le debe reembolsar.',
      'Per-member balance: paid amounts and who is owed reimbursement.',
    ),
    users: t(
      'Roles, permisos, marca, sitio público/analíticas e integraciones.',
      'Roles, permissions, brand, public site/analytics, and integrations.',
    ),
    signatures: t(
      'Directorio oficial de firmas de correo del equipo (C4a). Distinto del texto personal en Mi perfil y de la firma legal de contratos (C4b).',
      'Official team email signatures directory (C4a). Distinct from personal draft text in My profile and legal contract signing (C4b).',
    ),
    account: t(
      'Tu foto, nombre visible, permisos e instalación PWA. Los proveedores de IA se gestionan con la llave en Colibrí.',
      'Your photo, display name, permissions, and PWA install. AI providers are managed via the key button in Colibrí.',
    ),
  };

  const dockVisible = person.finance && colibriOpen;
  const activeAiProvider =
    AI_PROVIDERS.find((p) => p.id === memberSettings.providerId) ?? AI_PROVIDERS[0];
  const activeAiModel =
    activeAiProvider.models.find((m) => m.id === memberSettings.modelId)?.label ??
    activeAiProvider.models[0].label;

  return (
    <div
      className={`shell${sidebarCollapsed ? ' is-collapsed' : ''}${isResizing ? ' is-resizing' : ''}${dockVisible ? ' has-dock' : ''}`}
      style={{
        ['--sidebar-w' as string]: sidebarCollapsed ? '68px' : `${sidebarWidth}px`,
        ['--dock-w' as string]: dockVisible ? '400px' : '0px',
      }}
    >
      <style>{BOARD_CSS}</style>
      <aside className={`rail${sidebarCollapsed ? ' is-collapsed' : ''}`}>
        <div className="brand-row">
          <a className="brand" href="#home" title="SVG OS">
            <span className="brand-mark">
              <img width="32" height="32" alt="" src="/brand/svg/icon-on-light.svg" />
            </span>
            {!sidebarCollapsed && <span>SVG OS</span>}
          </a>
          <button
            type="button"
            className="collapse-btn rail-collapse-btn"
            aria-label={
              sidebarCollapsed
                ? t('Expandir barra lateral', 'Expand sidebar')
                : t('Contraer barra lateral', 'Collapse sidebar')
            }
            title={
              sidebarCollapsed
                ? t('Expandir barra lateral', 'Expand sidebar')
                : t('Contraer barra lateral', 'Collapse sidebar')
            }
            onClick={() => setSidebarCollapsed((prev) => !prev)}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <select
          className="mobile-nav"
          aria-label={t('Ir a', 'Go to')}
          value={project ? 'detail' : route}
          onChange={(e) => {
            location.hash = e.target.value;
          }}
        >
          {project && (
            <option value="detail" disabled>
              {project.name}
            </option>
          )}
          {groups.map(
            (items, i) =>
              items.some((key) => allowed(person, key)) && (
                <optgroup key={i} label={groupLabels[i] || 'SVG OS'}>
                  {items
                    .filter((key) => allowed(person, key))
                    .map((key) => (
                      <option value={key} key={key}>
                        {label(key)}
                      </option>
                    ))}
                </optgroup>
              ),
          )}
        </select>

        <nav aria-label={t('Navegación principal', 'Main navigation')}>
          {groups.map(
            (items, i) =>
              items.some((key) => allowed(person, key)) && (
                <div key={i}>
                  {i !== 0 && !sidebarCollapsed && <h3>{groupLabels[i]}</h3>}
                  {items
                    .filter((key) => allowed(person, key))
                    .map((key) => {
                      const Icon = icons[key];
                      return (
                        <a
                          href={'#' + key}
                          key={key}
                          aria-current={key === route ? 'page' : undefined}
                          title={label(key)}
                          aria-label={label(key)}
                        >
                          <Icon aria-hidden="true" />
                          {!sidebarCollapsed && <span>{label(key)}</span>}
                        </a>
                      );
                    })}
                </div>
              ),
          )}
        </nav>

        <a
          href="#account"
          className="rail-foot"
          title={`${memberSettings.displayName} · ${label('account')}`}
        >
          <span
            className="avatar-circle"
            style={{ background: memberSettings.avatarDataUrl ? 'transparent' : person.color }}
          >
            {memberSettings.avatarDataUrl ? (
              <img src={memberSettings.avatarDataUrl} alt="" />
            ) : (
              memberSettings.displayName.slice(0, 1).toUpperCase()
            )}
          </span>
          {!sidebarCollapsed && (
            <div className="rail-foot-text">
              <strong>{memberSettings.displayName}</strong>
              <span>{memberSettings.title}</span>
            </div>
          )}
        </a>

        {!sidebarCollapsed && (
          <div
            className={`sidebar-resizer${isResizing ? ' is-dragging' : ''}`}
            role="separator"
            aria-orientation="vertical"
            aria-label={t('Ajustar ancho de barra lateral', 'Resize sidebar')}
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={handleResizePointerUp}
          />
        )}
      </aside>

      <main>
        <header className="toolbar">
          <div className="toolbar-left">
            <div className="demo">{t('Datos ficticios', 'Sample data')}</div>
            <button
              type="button"
              className="search-trigger"
              onClick={() => setSearchOpen(true)}
              aria-label={t('Buscar en el espacio', 'Search workspace')}
            >
              <Search size={15} aria-hidden="true" />
              <span className="search-label">{t('Buscar...', 'Search...')}</span>
              <span className="kbd-hint">Ctrl K</span>
            </button>
          </div>

          <div className="toolbar-controls">
            <div className="notif-wrap" ref={notifWrapRef}>
              <button
                type="button"
                className="btn icon sm notif-trigger"
                aria-label={t('Notificaciones', 'Notifications')}
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
              >
                <Bell size={16} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="notif-badge" aria-label={`${unreadCount} sin leer`}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className="notif-popover"
                  role="dialog"
                  aria-label={t('Centro de notificaciones', 'Notification center')}
                >
                  <div className="notif-head">
                    <strong>
                      {t('Notificaciones', 'Notifications')} ({unreadCount})
                    </strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="btn sm"
                        onClick={() =>
                          setReadNotifIds(new Set(notifications.map((item) => item.id)))
                        }
                      >
                        {t('Marcar leídas', 'Mark read')}
                      </button>
                    )}
                  </div>
                  <div className="notif-list">
                    {notifications.length === 0 ? (
                      <p className="notif-empty">
                        {t('Todo está al día.', 'Everything is up to date.')}
                      </p>
                    ) : (
                      notifications.map((item) => {
                        const isUnread = !readNotifIds.has(item.id);
                        return (
                          <a
                            key={item.id}
                            href={item.href}
                            className={`notif-item${isUnread ? ' is-unread' : ''}`}
                            onClick={() => {
                              setReadNotifIds((prev) => new Set([...prev, item.id]));
                              setNotifOpen(false);
                            }}
                          >
                            <span className={`notif-dot is-${item.severity}`} aria-hidden="true" />
                            <div className="row-main">
                              <span className="row-title">
                                {lang === 'es' ? item.titleEs : item.titleEn}
                              </span>
                              <small>{lang === 'es' ? item.metaEs : item.metaEn}</small>
                            </div>
                          </a>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <select
              className="profile-select"
              aria-label={t(
                'Perfil de prueba. Cambiar reinicia la demo.',
                'Test profile. Switching resets demo.',
              )}
              value={person.id}
              onChange={(e) => changePerson(profiles.find((p) => p.id === e.target.value)!)}
            >
              {profiles.map((p, i) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {profileLabels[i]}
                </option>
              ))}
            </select>
            <button type="button" className="btn sm" onClick={toggleLang}>
              {lang === 'es' ? 'EN' : 'ES'}
            </button>
            <button
              type="button"
              className="btn icon sm"
              aria-label={t('Cambiar tema', 'Switch theme')}
              onClick={toggleTheme}
            >
              {light ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
            </button>
          </div>
        </header>

        <div className="content stack">
          <div className="page-head">
            <div>
              {project && (
                <div className="breadcrumb">
                  <a href="#projects">{label('projects')}</a>
                  <span aria-hidden="true">/</span>
                  <span>{project.client_name}</span>
                </div>
              )}
              <h1 ref={heading} tabIndex={-1}>
                {route === 'home'
                  ? t(
                      `Hoy, ${memberSettings.displayName}`,
                      `Today, ${memberSettings.displayName}`,
                    )
                  : (project?.name ?? label(route))}
              </h1>
              {!project && subtitleByRoute[route] && (
                <p className="page-subtitle">{subtitleByRoute[route]}</p>
              )}
            </div>
            {(route === 'home' || route === 'projects') && !project && (
              <button type="button" className="btn primary" onClick={() => add()}>
                <Plus size={16} aria-hidden="true" />
                {t('Nueva tarea', 'New task')}
              </button>
            )}
            {route === 'calendar' && (
              <button type="button" className="btn" onClick={handleExportCalendarIcs}>
                <Download size={15} aria-hidden="true" />
                {t('Exportar .ics (Google / Apple)', 'Export .ics (Google / Apple)')}
              </button>
            )}
          </div>

          {route === 'home' && (
            <HomeView
              person={person}
              work={work}
              projects={projectsList}
              milestones={events}
              meetings={meetingsList}
              bills={bills}
              liveEntries={liveEntries}
              onOpenTask={(task) => setEdit({ task })}
              onNewTask={(projId) => add(projId)}
              onOpenColibri={openColibriDock}
            />
          )}

          {route === 'projects' && !project && (
            <ProjectsView
              projects={projectsList}
              tasks={work.tasks}
              milestones={events}
              projectMemories={projectMemories}
              meetings={meetingsList}
              onSaveMeeting={(mt) =>
                setMeetingsList((prev) =>
                  prev.some((x) => x.id === mt.id)
                    ? prev.map((x) => (x.id === mt.id ? mt : x))
                    : [mt, ...prev],
                )
              }
              notes={teamNotes}
              onChangeNotes={setTeamNotes}
              activeMemberId={person.id}
              activeMemberName={memberSettings.displayName}
              filter={projectsFilter}
              onChangeFilter={setProjectsFilter}
              onOpenTask={(task) => setEdit({ task })}
              onNewTask={(projId) => add(projId)}
              onQuickCreateTask={(created) =>
                update((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }))
              }
              onMoveStatus={moveTaskStatus}
              onCreateProject={(next) => {
                setProjectsList((prev) => [...prev, next]);
                appendActivity('project', 'creado', next.name);
              }}
              clients={clients}
              activityLog={activityLog}
              onUpdateProject={(next) => {
                setProjectsList((prev) => prev.map((p) => (p.id === next.id ? next : p)));
                appendActivity('project', 'editado', `${next.name} · ${next.client_name}`);
              }}
            />
          )}

          {project && (
            <ProjectDetailView
              project={project}
              section={section}
              person={person}
              tasks={work.tasks}
              milestones={events}
              meetings={meetingsList}
              quotes={drafts}
              bills={bills}
              memory={
                projectMemories[project.id] ?? {
                  projectId: project.id,
                  workflowStage: 'brief_audio',
                  clientNotes: project.description ?? '',
                  prototypeUrl: '',
                  assetsLocation: '',
                  keyDates: '',
                  openQuestions: '',
                  maintenance: false,
                  maintenanceNote: '',
                }
              }
              onUpdateMemory={(next) =>
                setProjectMemories((prev) => ({ ...prev, [project.id]: next }))
              }
              onOpenTask={(task) => setEdit({ task })}
              onNewTask={(projId) => add(projId)}
              onOpenColibri={openColibriDock}
            />
          )}

          {route === 'calendar' && (
            <div className="pm">
              <CalendarView
                tasks={
                  calMineOnly
                    ? work.tasks.filter((tk) => tk.assignee_ids.includes(person.id))
                    : work.tasks
                }
                projects={projectsList}
                milestones={events}
                members={members}
                mineOnly={calMineOnly}
                onToggleMine={() => setCalMineOnly((v) => !v)}
                projectFilter={calProjectFilter}
                onProjectFilter={setCalProjectFilter}
                onSubscribe={handleExportCalendarIcs}
                onOpenTask={(task) => setEdit({ task })}
                onToggleTask={(task) =>
                  save({
                    ...task,
                    status: task.status === 'hecho' ? 'curso' : 'hecho',
                    completed_at: task.status === 'hecho' ? null : date(),
                    updated_at: date(),
                  })
                }
                onNewTaskOnDate={(day) => add(undefined, day)}
                onOpenMilestone={(m, day) =>
                  setEdit({
                    milestone: m ?? {
                      ...milestones[0],
                      id: crypto.randomUUID(),
                      title: '',
                      date: day ?? date(),
                    },
                  })
                }
              />
            </div>
          )}

          {route === 'clients' && (
            <ClientsView
              projects={projectsList}
              tasks={work.tasks}
              quotes={drafts}
              clients={clients}
              onChangeClients={setClients}
              opportunities={opportunities}
              onAddOpportunity={(op) => setOpportunities((prev) => [op, ...prev])}
              bills={bills}
              canViewFinance={person.finance}
            />
          )}

          {route === 'quotes' && (
            <QuotesView
              drafts={drafts}
              projects={projectsList}
              onChangeDrafts={setDrafts}
              trmUsd={trmUsd}
            />
          )}

          {person.finance && groups[3].includes(route) && (
            <Finance
              key={route}
              route={route}
              bills={bills}
              change={setBills}
              liveEntries={liveEntries}
              setLiveEntries={setLiveEntries}
              accounts={accounts}
              setAccounts={setAccounts}
              projects={projectsList}
              trmUsd={trmUsd}
              trmEur={trmEur}
              trmHistory={trmHistory}
              onChangeTrmUsd={setTrmUsd}
              onChangeTrmEur={setTrmEur}
              onSaveTrmDay={handleSaveTrmDay}
              auditLog={auditLog}
              onAddAudit={handleAddAudit}
            />
          )}

          {person.finance && route === 'colibri' && (
            <Colibri
              work={work}
              update={update}
              person={person}
              balance={balance}
              bills={bills}
              entries={liveEntries}
              accounts={accounts}
              projects={projectsList}
              threads={threads}
              setThreads={setThreads}
              activeThreadId={activeThreadId}
              setActiveThreadId={setActiveThreadId}
              memories={memories}
              setMemories={setMemories}
              memberSettings={memberSettings}
              onSaveMemberSettings={onSaveMemberSettings}
              onAddExpense={handleAddExpense}
              trmUsd={trmUsd}
              trmEur={trmEur}
              trmHistory={trmHistory}
              auditLog={auditLog}
              aiConfigOpen={colibriAiConfigOpen}
              setAiConfigOpen={setColibriAiConfigOpen}
            />
          )}

          {route === 'users' && (
            <StudioView
              activeProfile={person}
              settingsByProfile={settingsByProfile}
              onUpdateProfileSettings={onUpdateProfileSettings}
            />
          )}

          {route === 'signatures' && (
            <SignaturesDirectoryView
              key={person.id}
              directory={buildSyntheticSignatureDirectory(profileSyntheticEmails[person.id] ?? null)}
            />
          )}

          {route === 'account' && (
            <AccountView
              person={person}
              settings={memberSettings}
              onSaveSettings={onSaveMemberSettings}
            />
          )}

          <footer className="lab-footer">
            <span>
              {t(
                'Solo pruebas con datos ficticios. Recargar o cambiar de perfil reinicia los cambios.',
                'Test only with synthetic data. Reload or switch profiles to reset changes.',
              )}
            </span>
            <span>SVG Visual · {t('Laboratorio de producto', 'Product lab')}</span>
          </footer>
        </div>
      </main>

      {/* Panel derecho de Colibrí (no solapa en escritorio; full-height responsivo) */}
      {dockVisible && (
        <aside
          className="colibri-dock"
          aria-label={t('Panel lateral de Colibrí', 'Colibrí side dock')}
        >
          <div className="colibri-dock-head">
            <div className="colibri-dock-brand">
              <span className="colibri-avatar-badge" aria-hidden="true">
                <Bird size={17} />
              </span>
              <div className="colibri-dock-title">
                <strong>Colibrí</strong>
                <span className="colibri-dock-model" title={`${activeAiProvider.name} · ${activeAiModel}`}>
                  {activeAiModel}
                </span>
              </div>
            </div>
            <div className="actions" style={{ gap: 5, flexWrap: 'nowrap' }}>
              <button
                type="button"
                className="btn sm icon colibri-key-btn"
                aria-pressed={colibriAiConfigOpen}
                aria-label={t('Gestionar proveedor e IA', 'Manage AI provider')}
                title={t('Gestionar proveedor e IA', 'Manage AI provider')}
                onClick={() => setColibriAiConfigOpen((prev) => !prev)}
              >
                <KeyRound size={15} aria-hidden="true" />
              </button>
              <a
                href="#colibri"
                className="btn sm icon"
                onClick={closeColibriDock}
                aria-label={t('Ampliar Colibrí', 'Expand Colibrí')}
                title={t('Ampliar Colibrí', 'Expand Colibrí')}
              >
                <Maximize2 size={14} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="btn sm icon"
                aria-label={t('Cerrar Colibrí', 'Close Colibrí')}
                title={t('Cerrar Colibrí', 'Close Colibrí')}
                onClick={closeColibriDock}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="colibri-dock-body">
            <Colibri
              compact
              work={work}
              update={update}
              person={person}
              balance={balance}
              bills={bills}
              entries={liveEntries}
              accounts={accounts}
              projects={projectsList}
              threads={threads}
              setThreads={setThreads}
              activeThreadId={activeThreadId}
              setActiveThreadId={setActiveThreadId}
              memories={memories}
              setMemories={setMemories}
              memberSettings={memberSettings}
              onSaveMemberSettings={onSaveMemberSettings}
              onAddExpense={handleAddExpense}
              trmUsd={trmUsd}
              trmEur={trmEur}
              trmHistory={trmHistory}
              auditLog={auditLog}
              aiConfigOpen={colibriAiConfigOpen}
              setAiConfigOpen={setColibriAiConfigOpen}
              contextLabel={project?.name ?? label(route)}
              onNavigate={closeColibriDock}
            />
          </div>
        </aside>
      )}

      {/* Botón flotante persistente de Colibrí */}
      {person.finance && !colibriOpen && route !== 'colibri' && (
        <button
          type="button"
          className="colibri-fab"
          onClick={openColibriDock}
          aria-label={t('Abrir agente Colibrí', 'Open Colibrí agent')}
          title={t('Conversar con Colibrí', 'Chat with Colibrí')}
        >
          <Bird size={20} aria-hidden="true" />
          <span>Colibrí</span>
        </button>
      )}

      {/* Global Search dialog scoped strictly by permissions */}
      <dialog
        ref={searchDialog}
        aria-label={t('Búsqueda global autorizada', 'Authorized global search')}
        onClose={() => {
          setSearchOpen(false);
          setSearchQuery('');
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setSearchOpen(false);
        }}
      >
        <div className="stack-sm">
          <div className="title">
            <h2>{t('Buscar', 'Search')}</h2>
            <button
              type="button"
              className="btn sm icon"
              aria-label={t('Cerrar búsqueda', 'Close search')}
              onClick={() => setSearchOpen(false)}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <input
            ref={searchInput}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              person.finance
                ? t('Buscar tarea, proyecto, cliente, factura...', 'Search task, project, client, invoice...')
                : t('Buscar tarea, proyecto, cliente o cotización...', 'Search task, project, client, or quote...')
            }
          />
          <small>
            {person.finance
              ? t('Incluye resultados financieros autorizados.', 'Includes authorized finance results.')
              : t('Los datos financieros están excluidos para tu perfil.', 'Financial data is excluded for your profile.')}
          </small>
          <div style={{ maxHeight: 340, overflowY: 'auto' }}>
            {searchResults.length === 0 ? (
              <p style={{ padding: '18px 0', color: 'var(--mute)' }}>
                {t('Sin resultados autorizados para esa búsqueda.', 'No authorized results for this search.')}
              </p>
            ) : (
              searchResults.map((res) => (
                <a
                  key={res.id}
                  href={res.href}
                  className="row"
                  onClick={() => {
                    setSearchOpen(false);
                    if (res.taskId) {
                      const task = work.tasks.find((item) => item.id === res.taskId);
                      if (task) setEdit({ task });
                    }
                  }}
                >
                  <div className="row-main">
                    <span className="row-title">{res.title}</span>
                    <small>{res.subtitle}</small>
                  </div>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ))
            )}
          </div>
        </div>
      </dialog>

      {/* Task / Milestone editor dialog */}
      <dialog
        ref={dialog}
        aria-labelledby="editor"
        {...{ closedby: 'any' }}
        onClose={() => setEdit(null)}
        onClick={(e) => {
          const d = e.currentTarget;
          if (e.target !== d || 'closedBy' in HTMLDialogElement.prototype) return;
          const r = d.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            d.close();
        }}
      >
        {edit && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const title = String(data.get('title')).trim();
              const project_id = String(data.get('project'));
              const day = String(data.get('date'));
              if (!title) return;
              if ('task' in edit) {
                const status = data.get('status') as PmTaskStatus;
                const priority = data.get('priority') as PmPriority;
                const estRaw = String(data.get('estimate_hours') ?? '').trim();
                const estimate_hours = estRaw ? Number(estRaw) : null;
                const quote_number = String(data.get('quote_number') ?? '').trim() || null;
                const detail = String(data.get('detail') ?? '').trim() || null;
                const blocked_by =
                  status === 'bloqueado' ? String(data.get('blocked_by') ?? '').trim() || null : null;
                save({
                  ...edit.task,
                  title,
                  project_id,
                  due: day,
                  status,
                  priority,
                  assignee_ids: editAssignees,
                  estimate_hours: estimate_hours !== null && Number.isFinite(estimate_hours) && estimate_hours >= 0 ? estimate_hours : null,
                  quote_number,
                  subtasks: editSubtasks,
                  detail,
                  blocked_by,
                  updated_at: date(),
                  completed_at: status === 'hecho' ? date() : null,
                });
              } else {
                const note = String(data.get('note') ?? '').trim() || null;
                const item = { ...edit.milestone, title, project_id, date: day, note };
                setEvents(
                  [...events.filter((m) => m.id !== item.id), item].sort((a, b) =>
                    a.date.localeCompare(b.date),
                  ),
                );
              }
              dialog.current?.close();
            }}
          >
            <div className="title">
              <h2 id="editor">{'task' in edit ? t('Tarea', 'Task') : t('Hito', 'Milestone')}</h2>
              <button
                type="button"
                className="btn sm icon"
                aria-label={t('Cerrar', 'Close')}
                onClick={() => dialog.current?.close()}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <label>
              {t('Título', 'Title')}
              <input
                name="title"
                maxLength={120}
                required
                pattern=".*\S.*"
                defaultValue={('task' in edit ? edit.task : edit.milestone).title}
              />
            </label>
            <div className="dialog-grid-2">
              <label>
                {t('Proyecto', 'Project')}
                <select
                  name="project"
                  defaultValue={('task' in edit ? edit.task : edit.milestone).project_id ?? ''}
                >
                  {projectsList.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('Fecha', 'Date')}
                <input
                  name="date"
                  required
                  type="date"
                  defaultValue={'task' in edit ? (edit.task.due ?? date()) : edit.milestone.date}
                />
              </label>
            </div>
            {'task' in edit ? (
              <>
                <div className="dialog-grid-2">
                  <label>
                    {t('Estado', 'Status')}
                    <select
                      name="status"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as PmTaskStatus)}
                    >
                      {Object.entries(lang === 'es' ? STATUS_LABEL : STATUS_EN).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t('Prioridad', 'Priority')}
                    <select name="priority" defaultValue={edit.task.priority}>
                      <option value="alta">{t('Alta', 'High')}</option>
                      <option value="media">{t('Media', 'Medium')}</option>
                      <option value="baja">{t('Baja', 'Low')}</option>
                    </select>
                  </label>
                </div>
                <div className="stack-sm" style={{ gap: 6 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>{t('Responsables (múltiple)', 'Assignees (multiple)')}</span>
                  <div className="assignee-chips">
                    {members.map((m) => {
                      const checked = editAssignees.includes(m.id);
                      return (
                        <label key={m.id} className="assignee-chip">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setEditAssignees((prev) =>
                                e.target.checked
                                  ? [...prev, m.id]
                                  : prev.filter((idVal) => idVal !== m.id),
                              )
                            }
                          />
                          <span>{m.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="dialog-grid-2">
                  <label>
                    {t('Horas estimadas', 'Estimated hours')}
                    <input
                      name="estimate_hours"
                      type="number"
                      min={0}
                      step="0.5"
                      defaultValue={edit.task.estimate_hours ?? ''}
                      placeholder="0.0"
                    />
                  </label>
                  <label>
                    {t('Cotización ref.', 'Quote ref.')}
                    <input
                      name="quote_number"
                      maxLength={32}
                      defaultValue={edit.task.quote_number ?? ''}
                      placeholder="Ej. C-01"
                    />
                  </label>
                </div>
                <div className="stack-sm" style={{ gap: 6 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>
                    {t(`Subtareas (${editSubtasks.filter((s) => s.done).length}/${editSubtasks.length})`, `Subtasks (${editSubtasks.filter((s) => s.done).length}/${editSubtasks.length})`)}
                  </span>
                  {editSubtasks.length > 0 && (
                    <div className="subtask-list">
                      {editSubtasks.map((st) => (
                        <div key={st.id} className={`subtask-item${st.done ? ' is-done' : ''}`}>
                          <input
                            type="checkbox"
                            style={{ width: 15, height: 15, minHeight: 'auto', margin: 0 }}
                            checked={st.done}
                            onChange={() =>
                              setEditSubtasks((prev) =>
                                prev.map((x) => (x.id === st.id ? { ...x, done: !x.done } : x)),
                              )
                            }
                          />
                          <span style={{ flex: 1 }}>{st.text}</span>
                          <button
                            type="button"
                            className="btn ghost sm icon"
                            aria-label={t('Quitar subtarea', 'Remove subtask')}
                            onClick={() => setEditSubtasks((prev) => prev.filter((x) => x.id !== st.id))}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="line" style={{ gap: 6 }}>
                    <input
                      value={newSubtaskText}
                      onChange={(e) => setNewSubtaskText(e.target.value)}
                      placeholder={t('Nueva subtarea...', 'New subtask...')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const txt = newSubtaskText.trim();
                          if (!txt) return;
                          setEditSubtasks((prev) => [...prev, { id: `st-${Date.now()}`, text: txt, done: false }]);
                          setNewSubtaskText('');
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => {
                        const txt = newSubtaskText.trim();
                        if (!txt) return;
                        setEditSubtasks((prev) => [...prev, { id: `st-${Date.now()}`, text: txt, done: false }]);
                        setNewSubtaskText('');
                      }}
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                {editStatus === 'bloqueado' && (
                  <label>
                    {t('Motivo del bloqueo', 'Blocker reason')}
                    <input
                      name="blocked_by"
                      maxLength={140}
                      defaultValue={edit.task.blocked_by ?? ''}
                      placeholder={t('¿De quién o qué depende?', 'What or who is it waiting on?')}
                    />
                  </label>
                )}
                <label>
                  {t('Notas / detalle', 'Notes / detail')}
                  <textarea
                    name="detail"
                    maxLength={400}
                    defaultValue={edit.task.detail ?? ''}
                    placeholder={t('Contexto breve para el equipo', 'Brief context for the team')}
                  />
                </label>

                {/* Time entries (pm_time_entries) */}
                {(() => {
                  const taskEntries = timeEntries.filter((te) => te.task_id === edit.task.id);
                  const { totalMinutes: totalMins, totalHours: totalHrs } = sumTaskMinutes(
                    timeEntries,
                    edit.task.id,
                  );
                  return (
                    <div className="panel stack-sm" style={{ padding: 12, background: 'var(--surface)' }}>
                      <div className="title" style={{ gap: 8 }}>
                        <span className="line" style={{ gap: 6, fontSize: 12.5, fontWeight: 700 }}>
                          <Clock size={14} style={{ color: 'var(--svg-blue)' }} aria-hidden="true" />
                          {t('Registro de tiempo (pm_time_entries)', 'Time log (pm_time_entries)')}
                        </span>
                        <span className="tag-chip info tabular">
                          {totalMins} min ({totalHrs.toFixed(1)} h)
                          {edit.task.estimate_hours ? ` / ${edit.task.estimate_hours} h est.` : ''}
                        </span>
                      </div>
                      {taskEntries.length > 0 && (
                        <div className="stack-sm" style={{ gap: 4 }}>
                          {taskEntries.map((te) => (
                            <div
                              key={te.id}
                              className="line"
                              style={{ justifyContent: 'space-between', fontSize: 12, color: 'var(--soft)' }}
                            >
                              <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                <strong className="tabular">{te.minutes} min</strong> · {te.note || t('Sin nota', 'No note')}
                              </span>
                              <small className="tabular">{te.entry_date}</small>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="line" style={{ gap: 6, flexWrap: 'wrap' }}>
                        <input
                          type="number"
                          min={1}
                          max={960}
                          value={newTimeMinutes}
                          onChange={(e) => setNewTimeMinutes(e.target.value)}
                          aria-label={t('Minutos invertidos', 'Minutes spent')}
                          style={{ width: 84, minHeight: 34 }}
                        />
                        <input
                          type="text"
                          value={newTimeNote}
                          onChange={(e) => setNewTimeNote(e.target.value)}
                          placeholder={t('Nota de tiempo (ej. revisión cliente)', 'Time note (e.g. client review)')}
                          style={{ flex: '1 1 160px', minHeight: 34 }}
                        />
                        <button
                          type="button"
                          className="btn sm"
                          onClick={() => {
                            const mins = Number(newTimeMinutes);
                            if (!Number.isFinite(mins) || mins <= 0) return;
                            const entry: TimeEntryRecord = {
                              id: `te-${Date.now()}`,
                              task_id: edit.task.id,
                              project_id: edit.task.project_id,
                              entry_date: date(),
                              minutes: Math.round(mins),
                              note: newTimeNote.trim() || t('Avance registrado', 'Progress logged'),
                              source: 'manual',
                              member_id: person.id,
                            };
                            setTimeEntries((prev) => [entry, ...prev]);
                            appendActivity('time', 'registrado', `${entry.minutes} min en ${edit.task.title || t('tarea', 'task')}`);
                            setNewTimeNote('');
                          }}
                        >
                          <Plus size={13} aria-hidden="true" /> {t('Agregar tiempo', 'Log time')}
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Task comments (pm_comments — distinct from team notes & Colibrí memory) */}
                {(() => {
                  const comments = taskComments.filter((cm) => cm.task_id === edit.task.id);
                  return (
                    <div className="panel stack-sm" style={{ padding: 12, background: 'var(--surface)' }}>
                      <div className="stack-sm" style={{ gap: 2 }}>
                        <span className="line" style={{ gap: 6, fontSize: 12.5, fontWeight: 700 }}>
                          <MessageSquare size={14} style={{ color: 'var(--svg-orange)' }} aria-hidden="true" />
                          {t(`Comentarios de tarea (${comments.length})`, `Task comments (${comments.length})`)}
                        </span>
                        <small style={{ fontSize: 11 }}>
                          {t(
                            'Hilo operativo de esta tarea (pm_comments). Distinto de Notas de equipo y de la memoria privada de Colibrí.',
                            'Operational thread for this task (pm_comments). Distinct from Team notes and private Colibrí memory.',
                          )}
                        </small>
                      </div>
                      {comments.length > 0 && (
                        <div className="stack-sm" style={{ gap: 6 }}>
                          {comments.map((cm) => (
                            <div
                              key={cm.id}
                              style={{
                                padding: '7px 9px',
                                borderRadius: 8,
                                border: '1px solid var(--line)',
                                background: 'var(--card)',
                                fontSize: 12.2,
                              }}
                            >
                              <div className="line" style={{ justifyContent: 'space-between', marginBottom: 2 }}>
                                <strong>{cm.author_name}</strong>
                                <small className="tabular">{cm.created_at}</small>
                              </div>
                              <p style={{ color: 'var(--soft)', margin: 0 }}>{cm.body}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="line" style={{ gap: 6, flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          value={newCommentText}
                          onChange={(e) => setNewCommentText(e.target.value)}
                          placeholder={t('Escribir comentario de tarea...', 'Write a task comment...')}
                          style={{ flex: '1 1 180px', minHeight: 34 }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const body = newCommentText.trim();
                              if (!body) return;
                              setTaskComments((prev) => [
                                ...prev,
                                {
                                  id: `cm-${Date.now()}`,
                                  task_id: edit.task.id,
                                  author_id: person.id,
                                  author_name: memberSettings.displayName,
                                  body,
                                  created_at: date(),
                                },
                              ]);
                              appendActivity('task', 'comentada', `${edit.task.title || t('tarea', 'task')}: ${body.slice(0, 60)}`);
                              setNewCommentText('');
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="btn sm"
                          onClick={() => {
                            const body = newCommentText.trim();
                            if (!body) return;
                            setTaskComments((prev) => [
                              ...prev,
                              {
                                id: `cm-${Date.now()}`,
                                task_id: edit.task.id,
                                author_id: person.id,
                                author_name: memberSettings.displayName,
                                body,
                                created_at: date(),
                              },
                            ]);
                            appendActivity('task', 'comentada', `${edit.task.title || t('tarea', 'task')}: ${body.slice(0, 60)}`);
                            setNewCommentText('');
                          }}
                        >
                          {t('Comentar', 'Comment')}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : (
              <label>
                {t('Nota del hito', 'Milestone note')}
                <textarea name="note" maxLength={300} defaultValue={edit.milestone.note ?? ''} />
              </label>
            )}
            <div className="actions" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => dialog.current?.close()}>
                {t('Cancelar', 'Cancel')}
              </button>
              <button className="btn primary">{t('Guardar en demo', 'Save in demo')}</button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Lab />);
