// Origen: AI Studio · Gemini · 2026-12-27 · perfil personal del miembro y app instalable PWA (IA movida al icono de llave en Colibrí)
import { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  KeyRound,
  Mail,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Type,
} from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import { conceptualTelegramStructure, type MemberSettings, type Profile } from '@/demo';
import { useOnlineStatus, usePWAInstall } from '@/hooks/usePWAInstall';

export function AccountView({
  person,
  settings,
  onSaveSettings,
}: {
  person: Profile;
  settings: MemberSettings;
  onSaveSettings: (next: MemberSettings) => void;
}) {
  const { t } = useAdminI18n();
  const [savedNotice, setSavedNotice] = useState('');
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const handleAvatarChange = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSaveSettings({ ...settings, avatarDataUrl: reader.result });
        setSavedNotice(t('Foto de perfil actualizada en esta sesión.', 'Profile photo updated for this session.'));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="stack">
      {savedNotice && (
        <div className="callout ok" role="status">
          <CheckCircle2 size={16} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="split">
        <section className="panel stack-sm">
          <div className="panel-head">
            <div>
              <h2>{t('Perfil del miembro', 'Member profile')}</h2>
              <small>{t('Personaliza tu nombre visible, cargo descriptivo y avatar local.', 'Customize your display name, role title, and local avatar.')}</small>
            </div>
          </div>

          <div className="line" style={{ gap: 14 }}>
            <div
              className="avatar-circle"
              style={{
                width: 68,
                height: 68,
                fontSize: 24,
                background: settings.avatarDataUrl ? 'transparent' : person.color,
              }}
            >
              {settings.avatarDataUrl ? (
                <img src={settings.avatarDataUrl} alt={settings.displayName} />
              ) : (
                settings.displayName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="stack-sm" style={{ gap: 6 }}>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleAvatarChange(e.target.files?.[0])}
              />
              <div className="actions">
                <button type="button" className="btn sm" onClick={() => fileRef.current?.click()}>
                  <Camera size={14} /> {t('Cambiar foto', 'Change photo')}
                </button>
                {settings.avatarDataUrl && (
                  <button
                    type="button"
                    className="btn sm ghost"
                    onClick={() => onSaveSettings({ ...settings, avatarDataUrl: null })}
                  >
                    {t('Quitar', 'Remove')}
                  </button>
                )}
              </div>
              <small>
                {t(
                  'Vista local en navegador (requiere almacenamiento en servidor para persistir).',
                  'Local browser preview (requires server storage to persist).',
                )}
              </small>
            </div>
          </div>

          <div className="dialog-grid-2">
            <label>
              {t('Nombre visible', 'Display name')}
              <input
                value={settings.displayName}
                onChange={(e) => onSaveSettings({ ...settings, displayName: e.target.value })}
              />
            </label>
            <label>
              {t('Cargo / especialidad', 'Title / specialty')}
              <input
                value={settings.title}
                onChange={(e) => onSaveSettings({ ...settings, title: e.target.value })}
              />
            </label>
          </div>

          <div className="dialog-grid-2">
            <label>
              <span className="line" style={{ gap: 5 }}>
                <Type size={13} aria-hidden="true" />
                {t('Tamaño de texto', 'Text size')}
              </span>
              <select
                value={settings.fontScale ?? 'normal'}
                onChange={(e) =>
                  onSaveSettings({
                    ...settings,
                    fontScale: e.target.value as 'normal' | 'large' | 'xlarge',
                  })
                }
              >
                <option value="normal">{t('Normal (100%)', 'Normal (100%)')}</option>
                <option value="large">{t('Grande (108%)', 'Large (108%)')}</option>
                <option value="xlarge">{t('Extra grande (116%)', 'Extra large (116%)')}</option>
              </select>
            </label>
          </div>

          <label>
            {t('Firma de correo (distinta de la firma de contrato)', 'Email signature (distinct from contract signature)')}
            <textarea
              rows={3}
              maxLength={320}
              value={settings.emailSignature ?? ''}
              onChange={(e) => onSaveSettings({ ...settings, emailSignature: e.target.value })}
              placeholder={t(
                'Ej. Luz · Dirección SVG Visual\nsvgvisual.co · Bogotá',
                'e.g. Luz · SVG Visual Direction\nsvgvisual.co · Bogotá',
              )}
            />
            <small>
              {t(
                'Borrador de texto personal. No sustituye el directorio oficial de firmas HTML (C4a) ni las firmas legales de contratos (C4b).',
                'Personal draft text. Does not replace the official HTML signature directory (C4a) or legal contract signing (C4b).',
              )}
            </small>
            <div style={{ marginTop: 6 }}>
              <a href="#signatures" className="btn sm">
                <Mail size={14} aria-hidden="true" />
                {t('Abrir directorio de firmas C4a', 'Open C4a signatures directory')}
              </a>
            </div>
          </label>

          <label className="line" style={{ display: 'flex', fontWeight: 600, gap: 8 }}>
            <input
              type="checkbox"
              style={{ minHeight: 17, width: 17 }}
              checked={settings.showOnPublicSite ?? true}
              onChange={(e) => onSaveSettings({ ...settings, showOnPublicSite: e.target.checked })}
            />
            {t('Mostrar mi tarjeta en el futuro sitio web de SVG Visual', 'Show my card on the future SVG Visual public website')}
          </label>

          <div className="callout">
            <ShieldCheck size={16} />
            <small>
              {t(
                `Permisos activos del perfil: Rol ${person.role} · Acceso a Finanzas y Colibrí: ${person.finance ? 'Habilitado' : 'No habilitado'}. Los permisos se validan siempre en servidor.`,
                `Active permissions: Role ${person.role} · Finance & Colibrí access: ${person.finance ? 'Enabled' : 'Disabled'}. Always enforced server-side.`,
              )}
            </small>
          </div>

          <div className="actions">
            <button
              type="button"
              className="btn primary"
              onClick={() => setSavedNotice(t('Perfil guardado en esta sesión.', 'Profile saved for this session.'))}
            >
              {t('Guardar perfil', 'Save profile')}
            </button>
          </div>
        </section>

        <div className="stack">
          <section className="panel stack-sm">
            <div className="panel-head">
              <div>
                <h2>{t('App instalable (PWA)', 'Installable app (PWA)')}</h2>
                <small>{t('Usa SVG OS y Colibrí como aplicación desde escritorio o móvil.', 'Run SVG OS and Colibrí as a standalone desktop or mobile app.')}</small>
              </div>
              <span className={`tag-chip ${isOnline ? 'ok' : 'warn'}`}>
                {isOnline ? t('En línea', 'Online') : t('Sin conexión', 'Offline')}
              </span>
            </div>
            <div className="line" style={{ gap: 10 }}>
              <Smartphone size={20} />
              <small>
                {isInstalled
                  ? t('SVG OS ya está ejecutándose como aplicación instalada.', 'SVG OS is already running as an installed app.')
                  : t('El manifiesto y service worker local están activos para instalación.', 'Manifest and local service worker are active for installation.')}
              </small>
            </div>
            {!isInstalled && (
              <div className="actions">
                {isInstallable ? (
                  <button type="button" className="btn primary" onClick={() => void install()}>
                    <Download size={15} /> {t('Instalar SVG OS', 'Install SVG OS')}
                  </button>
                ) : isIOS ? (
                  <button type="button" className="btn" onClick={() => setShowIOSGuide((v) => !v)}>
                    <Download size={15} /> {t('Cómo instalar en iOS', 'How to install on iOS')}
                  </button>
                ) : (
                  <small>{t('Usa el icono "Instalar" en la barra de direcciones del navegador.', 'Use the "Install" icon in your browser address bar.')}</small>
                )}
              </div>
            )}
            {showIOSGuide && (
              <div className="callout lime">
                <small>
                  {t('En Safari: pulsa Compartir → Añadir a pantalla de inicio.', 'In Safari: tap Share → Add to Home Screen.')}
                </small>
              </div>
            )}
          </section>

          <section className="panel stack-sm">
            <div className="panel-head">
              <div>
                <h2 className="line" style={{ gap: 7 }}>
                  <MessageCircle size={17} aria-hidden="true" />
                  Telegram
                </h2>
                <small>{t('Notificaciones y comandos rápidos desde Telegram (futuro).', 'Alerts and quick commands from Telegram (planned).')}</small>
              </div>
              <span className="tag-chip warn">{t('Desconectado', 'Disconnected')}</span>
            </div>
            <small>
              {t(
                'Requiere bot y webhook seguro en servidor (nelsonSVG/svgwebsite). En este laboratorio no hay vinculación activa ni envío real de mensajes.',
                'Requires a server-side bot and secure webhook. No active link or real messaging runs in this lab.',
              )}
            </small>
            <div className="stack-sm" style={{ gap: 6, paddingTop: 6, borderTop: '1px solid var(--line)' }}>
              <strong style={{ fontSize: 12 }}>
                {t('Estructura conceptual (solo lectura)', 'Conceptual structure (read-only)')}
              </strong>
              <small>
                <strong>telegram_groups ({conceptualTelegramStructure.groups.length}):</strong>{' '}
                {conceptualTelegramStructure.groups.map((g) => g.label).join(' · ')}
              </small>
              <small>
                <strong>telegram_topics ({conceptualTelegramStructure.topics.length}):</strong>{' '}
                {conceptualTelegramStructure.topics.map((tp) => `${tp.project_id}: ${tp.skill} (${tp.thread_ref})`).join(' · ')}
              </small>
              <small>
                <strong>telegram_group_members ({conceptualTelegramStructure.approvers.length}):</strong>{' '}
                {conceptualTelegramStructure.approvers.map((ap) => `${ap.member} (${ap.can_approve ? t('aprueba', 'approves') : t('lectura', 'viewer')})`).join(' · ')}
              </small>
            </div>
          </section>

          {person.finance && (
            <section className="callout warn" style={{ flexDirection: 'column', gap: 8 }}>
              <div className="line" style={{ gap: 8 }}>
                <KeyRound size={17} />
                <strong>{t('¿Buscas los proveedores de IA de Colibrí?', 'Looking for Colibrí AI providers?')}</strong>
              </div>
              <small>
                {t(
                  'La selección de proveedor, modelo auto-óptimo y reglas del agente ahora viven directamente en el icono de llave en la cabecera de Colibrí.',
                  'Provider selection, auto-optimal model routing, and agent rules now live right inside the key icon in Colibrí’s header.',
                )}
              </small>
              <a href="#colibri" className="btn sm primary">
                <KeyRound size={14} /> {t('Abrir Colibrí', 'Open Colibrí')}
              </a>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
