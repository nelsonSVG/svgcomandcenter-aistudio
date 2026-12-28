// Origen: AI Studio · Gemini · 2026-12-27 · C4a: Directorio de firmas de correo (independiente de firma en Mi perfil y contratos C4b)
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  FileCode2,
  Loader2,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import type { SignatureDirectory, SignatureItem } from '@/demo';
import { orderSignaturesForMember } from '@/lib/workspaceLogic';

export type SignaturesLabState = 'ready' | 'empty' | 'loading' | 'unauthorized' | 'error' | 'no_me';

type CopyFeedback = {
  key: string;
  action: 'rich' | 'html';
  status: 'ok' | 'denied';
  text: string;
} | null;

export function SignaturesDirectoryView({
  directory,
}: {
  directory: SignatureDirectory;
}) {
  const { t } = useAdminI18n();
  const [labState, setLabState] = useState<SignaturesLabState>('ready');
  const [openCodeKey, setOpenCodeKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<CopyFeedback>(null);

  const effectiveDir: SignatureDirectory = useMemo(() => {
    if (labState === 'empty') return { me: directory.me, signatures: [] };
    if (labState === 'no_me') return { me: null, signatures: directory.signatures };
    return directory;
  }, [directory, labState]);

  const ordered = useMemo(
    () => orderSignaturesForMember(effectiveDir.me, effectiveDir.signatures),
    [effectiveDir],
  );

  const copyRichSignature = async (sig: SignatureItem) => {
    setFeedback(null);
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const item = new ClipboardItem({
          'text/html': new Blob([sig.html], { type: 'text/html' }),
          'text/plain': new Blob([sig.plain], { type: 'text/plain' }),
        });
        await navigator.clipboard.write([item]);
        setFeedback({
          key: sig.key,
          action: 'rich',
          status: 'ok',
          text: t('Firma copiada (HTML + texto plano).', 'Signature copied (HTML + plain text).'),
        });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(sig.plain);
        setFeedback({
          key: sig.key,
          action: 'rich',
          status: 'ok',
          text: t('Texto plano copiado (ClipboardItem no disponible en este navegador).', 'Plain text copied (ClipboardItem unavailable in this browser).'),
        });
        return;
      }
      throw new Error('Clipboard API unavailable');
    } catch {
      setOpenCodeKey(sig.key);
      setFeedback({
        key: sig.key,
        action: 'rich',
        status: 'denied',
        text: t(
          'El navegador bloqueó el portapapeles. Usa «Ver código» y selecciona el fragmento manualmente.',
          'Clipboard access was blocked. Use "View code" to select the snippet manually.',
        ),
      });
    }
  };

  const copyRawHtml = async (sig: SignatureItem) => {
    setFeedback(null);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(sig.html);
      setFeedback({
        key: sig.key,
        action: 'html',
        status: 'ok',
        text: t('Código HTML copiado como texto.', 'HTML code copied as plain text.'),
      });
    } catch {
      setOpenCodeKey(sig.key);
      setFeedback({
        key: sig.key,
        action: 'html',
        status: 'denied',
        text: t(
          'No se pudo copiar automáticamente. Selecciona el HTML en el cuadro inferior.',
          'Could not copy automatically. Select the HTML code below.',
        ),
      });
    }
  };

  const jumpToCard = (key: string) => {
    const el = document.getElementById(`sig-card-${key}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="stack">
      <div className="callout">
        <Mail size={17} style={{ marginTop: 2 }} aria-hidden="true" />
        <div className="row-main">
          <strong>{t('Directorio oficial de firmas de correo (C4a)', 'Official email signatures directory (C4a)')}</strong>
          <small>
            {t(
              'Independiente del campo «Firma de correo» personal en Mi perfil y de las firmas legales de contrato (DocuSeal · C4b). Datos sintéticos (@example.invalid). En producción lee GET /api/admin/signatures con sesión privada sin caché.',
              'Independent from the personal "Email signature" draft in My Profile and from legal contract signatures (DocuSeal · C4b). Synthetic data (@example.invalid). Production fetches GET /api/admin/signatures privately without cache.',
            )}
          </small>
        </div>
      </div>

      {/* Selector de estados de prueba del laboratorio */}
      <div className="filter-bar" aria-label={t('Estados de prueba del directorio', 'Directory test states')}>
        <div className="row-main">
          <small style={{ fontWeight: 600 }}>{t('Estado simulado (solo laboratorio):', 'Simulated state (lab only):')}</small>
        </div>
        <div className="segmented" role="group" style={{ flexWrap: 'wrap' }}>
          {(
            [
              ['ready', t('Normal', 'Ready')],
              ['no_me', t('Sin sesión propia (me: null)', 'No owner (me: null)')],
              ['empty', t('Vacío', 'Empty')],
              ['loading', t('Cargando', 'Loading')],
              ['unauthorized', t('Sesión vencida (401)', 'Session expired (401)')],
              ['error', t('Error de red', 'Network error')],
            ] as Array<[SignaturesLabState, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={labState === id}
              onClick={() => {
                setLabState(id);
                setFeedback(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {labState === 'loading' && (
        <section className="panel stack-sm" role="status" aria-live="polite">
          <div className="line" style={{ gap: 10 }}>
            <Loader2 size={18} className="spin-icon" aria-hidden="true" />
            <strong>{t('Cargando firmas del equipo…', 'Loading team signatures…')}</strong>
          </div>
          <small>{t('Simulación de espera de GET /api/admin/signatures (respuesta privada sin caché).', 'Simulated wait for GET /api/admin/signatures (private, no-store).')}</small>
        </section>
      )}

      {labState === 'unauthorized' && (
        <section className="panel stack-sm" role="alert">
          <div className="callout warn">
            <ShieldAlert size={18} aria-hidden="true" />
            <div className="row-main">
              <strong>{t('Sesión vencida (401)', 'Session expired (401)')}</strong>
              <small>
                {t(
                  'El directorio oficial exige sesión activa. Vuelve a iniciar sesión para ver y copiar las firmas.',
                  'The official directory requires an active session. Sign in again to view and copy signatures.',
                )}
              </small>
            </div>
          </div>
          <div className="actions">
            <button type="button" className="btn primary sm" onClick={() => setLabState('ready')}>
              <RefreshCw size={14} aria-hidden="true" /> {t('Simular sesión restaurada', 'Simulate restored session')}
            </button>
          </div>
        </section>
      )}

      {labState === 'error' && (
        <section className="panel stack-sm" role="alert">
          <div className="callout danger">
            <AlertTriangle size={18} aria-hidden="true" />
            <div className="row-main">
              <strong>{t('No se pudo cargar el directorio de firmas', 'Could not load signatures directory')}</strong>
              <small>
                {t(
                  'Error simulado al consultar /api/admin/signatures. Reintenta para comprobar la recuperación.',
                  'Simulated failure reading /api/admin/signatures. Retry to verify recovery.',
                )}
              </small>
            </div>
          </div>
          <div className="actions">
            <button type="button" className="btn primary sm" onClick={() => setLabState('ready')}>
              <RefreshCw size={14} aria-hidden="true" /> {t('Reintentar', 'Retry')}
            </button>
          </div>
        </section>
      )}

      {(labState === 'ready' || labState === 'empty' || labState === 'no_me') && (
        <>
          {ordered.length === 0 ? (
            <section className="panel stack-sm" role="status">
              <strong>{t('No hay firmas disponibles', 'No signatures available')}</strong>
              <small>
                {t(
                  'El directorio está vacío para esta organización. El integrador carga las plantillas oficiales desde el servicio de servidor.',
                  'The directory is empty for this organization. The integrator loads official templates from the server service.',
                )}
              </small>
            </section>
          ) : (
            <>
              {/* Navegación rápida a cada ficha */}
              <div className="actions" style={{ gap: 6, flexWrap: 'wrap' }} aria-label={t('Saltar a una firma', 'Jump to a signature')}>
                <small style={{ alignSelf: 'center', marginRight: 4, fontWeight: 600 }}>
                  {t('Ir a ficha:', 'Jump to:')}
                </small>
                {ordered.map((sig) => (
                  <button
                    key={sig.key}
                    type="button"
                    className={`btn sm ${sig.isMine ? 'primary' : ''}`}
                    onClick={() => jumpToCard(sig.key)}
                  >
                    {sig.isMine && <UserCheck size={13} aria-hidden="true" />}
                    <span>{sig.name.split('—')[0].trim()}</span>
                    {sig.isMine && <span style={{ opacity: 0.9 }}>· {t('Tu firma', 'Your signature')}</span>}
                  </button>
                ))}
              </div>

              <div className="stack">
                {ordered.map((sig) => {
                  const cardFeedback = feedback?.key === sig.key ? feedback : null;
                  const codeOpen = openCodeKey === sig.key;
                  return (
                    <article
                      key={sig.key}
                      id={`sig-card-${sig.key}`}
                      className="panel stack-sm"
                      style={sig.isMine ? { borderColor: 'var(--acc)' } : undefined}
                    >
                      <div className="panel-head" style={{ marginBottom: 0 }}>
                        <div style={{ minWidth: 0 }}>
                          <div className="line" style={{ gap: 8, flexWrap: 'wrap' }}>
                            <h2 style={{ fontSize: 16, wordBreak: 'break-word' }}>{sig.name}</h2>
                            {sig.isMine && (
                              <span className="tag-chip info">
                                <UserCheck size={12} aria-hidden="true" /> {t('Tu firma', 'Your signature')}
                              </span>
                            )}
                          </div>
                          <small style={{ display: 'block', wordBreak: 'break-word' }}>
                            {sig.role} · {sig.email} · {sig.phone}
                          </small>
                        </div>
                        <div className="actions" style={{ gap: 6 }}>
                          <button
                            type="button"
                            className="btn primary sm"
                            onClick={() => void copyRichSignature(sig)}
                          >
                            {cardFeedback?.action === 'rich' && cardFeedback.status === 'ok' ? (
                              <Check size={14} aria-hidden="true" />
                            ) : (
                              <Copy size={14} aria-hidden="true" />
                            )}
                            {t('Copiar firma', 'Copy signature')}
                          </button>
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() => void copyRawHtml(sig)}
                          >
                            {cardFeedback?.action === 'html' && cardFeedback.status === 'ok' ? (
                              <Check size={14} aria-hidden="true" />
                            ) : (
                              <FileCode2 size={14} aria-hidden="true" />
                            )}
                            HTML
                          </button>
                          <button
                            type="button"
                            className="btn ghost sm"
                            aria-expanded={codeOpen}
                            onClick={() => setOpenCodeKey(codeOpen ? null : sig.key)}
                          >
                            <Code2 size={14} aria-hidden="true" />
                            {codeOpen ? t('Ocultar código', 'Hide code') : t('Ver código', 'View code')}
                          </button>
                        </div>
                      </div>

                      {cardFeedback && (
                        <div
                          className={`callout ${cardFeedback.status === 'ok' ? 'ok' : 'warn'}`}
                          role="status"
                          style={{ padding: '7px 10px', fontSize: 12 }}
                        >
                          <small>{cardFeedback.text}</small>
                        </div>
                      )}

                      {/* Vista previa estrictamente aislada sin scripts ni recursos privados */}
                      <div style={{ border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
                        <iframe
                          title={t(`Vista previa de firma de ${sig.name}`, `Signature preview for ${sig.name}`)}
                          sandbox=""
                          srcDoc={sig.preview}
                          style={{ width: '100%', height: 112, border: 0, display: 'block', background: '#fff' }}
                        />
                      </div>

                      <div className="line" style={{ gap: 10, flexWrap: 'wrap' }}>
                        <small className="line" style={{ gap: 4 }}>
                          <MessageCircle size={13} aria-hidden="true" />
                          <span>{t('WhatsApp ref.:', 'WhatsApp ref.:')} {sig.whatsappUrl}</span>
                        </small>
                      </div>

                      {codeOpen && (
                        <label className="stack-sm" style={{ gap: 4 }}>
                          <small style={{ fontWeight: 600 }}>
                            {t('Fragmento HTML para pegar (solo lectura, seleccionable):', 'HTML snippet to paste (read-only, selectable):')}
                          </small>
                          <textarea
                            readOnly
                            rows={4}
                            value={sig.html}
                            onFocus={(e) => e.currentTarget.select()}
                            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 11.5 }}
                          />
                        </label>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}

      {/* Ayuda de instalación para clientes de correo */}
      <section className="panel stack-sm">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <h2>{t('Cómo instalar tu firma', 'How to install your signature')}</h2>
            <small>{t('Usa «Copiar firma» y pega directamente en el editor de tu correo. No se envía ningún correo desde aquí.', 'Use "Copy signature" and paste directly into your email client editor. No email is sent from here.')}</small>
          </div>
        </div>
        <div className="kpi-grid-3">
          <div className="kpi-card">
            <strong>Gmail</strong>
            <small>{t('Configuración → Ver toda la configuración → General > Firma → Crear y pegar.', 'Settings → See all settings → General > Signature → Create and paste.')}</small>
          </div>
          <div className="kpi-card">
            <strong>Outlook</strong>
            <small>{t('Configuración → Correo > Redactar y responder → Firma de correo → Pegar y guardar.', 'Settings → Mail > Compose and reply → Email signature → Paste and save.')}</small>
          </div>
          <div className="kpi-card">
            <strong>Apple Mail</strong>
            <small>{t('Ajustes > Firmas → Crear nueva firma, desmarcar «Usar siempre el tipo de letra predeterminado» y pegar.', 'Settings > Signatures → Create new signature, uncheck "Always match my default message font" and paste.')}</small>
          </div>
        </div>
      </section>
    </div>
  );
}
