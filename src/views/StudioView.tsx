// Origen: AI Studio · Gemini · 2026-12-27 · Estudio: miembros con tarjetas visuales y permisos, marca, sitio público/blog/portafolio, analíticas e integraciones
import { useState } from 'react';
import {
  BarChart3,
  Camera,
  Check,
  Globe,
  KeyRound,
  Mail,
  MessageCircle,
  Minus,
  PlugZap,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAdminI18n } from '@/app/admin/adminI18n';
import { profiles, type MemberSettings, type Profile } from '@/demo';

type StudioTab = 'permissions' | 'brand' | 'web' | 'integrations';

export function StudioView({
  activeProfile,
  settingsByProfile,
  onUpdateProfileSettings,
}: {
  activeProfile: Profile;
  settingsByProfile: Record<string, MemberSettings>;
  onUpdateProfileSettings: (profileId: string, next: MemberSettings) => void;
}) {
  const { t } = useAdminI18n();
  const [tab, setTab] = useState<StudioTab>('permissions');

  return (
    <div className="stack">
      <div className="tab-strip" role="tablist" aria-label={t('Secciones del estudio', 'Studio sections')}>
        <button type="button" role="tab" aria-selected={tab === 'permissions'} className={`tab-btn ${tab === 'permissions' ? 'is-active' : ''}`} onClick={() => setTab('permissions')}>
          {t('Miembros y roles', 'Members & roles')}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'brand'} className={`tab-btn ${tab === 'brand' ? 'is-active' : ''}`} onClick={() => setTab('brand')}>
          {t('Marca y preferencias', 'Brand & preferences')}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'web'} className={`tab-btn ${tab === 'web' ? 'is-active' : ''}`} onClick={() => setTab('web')}>
          {t('Sitio público y analíticas', 'Public site & analytics')}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'integrations'} className={`tab-btn ${tab === 'integrations' ? 'is-active' : ''}`} onClick={() => setTab('integrations')}>
          {t('Integraciones y firmas', 'Integrations & signatures')}
        </button>
      </div>

      {tab === 'permissions' && (
        <div className="stack">
          <div className="callout">
            <ShieldCheck size={17} style={{ marginTop: 2 }} />
            <div className="row-main">
              <strong>{t('El rol administrativo no otorga acceso financiero', 'Admin role does not grant financial access')}</strong>
              <small>
                {t(
                  'Solo el propietario concede o retira la capacidad de Finanzas. Nunca se decide un permiso por nombre, correo o color. Este laboratorio demuestra visibilidad en cliente; el servidor real valida la autorización.',
                  'Only the owner grants or revokes Finance capability. Permissions are never inferred by name, email, or color. This lab demonstrates client visibility; real enforcement belongs on the server.',
                )}
              </small>
            </div>
          </div>

          <section className="panel stack-sm">
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h2>{t('Tarjetas del equipo', 'Team cards')}</h2>
                <small>
                  {t(
                    'Sincronizadas con Mi perfil. Prepara cargos y visibilidad antes del rediseño del sitio público.',
                    'Synced with My profile. Prepare titles and visibility ahead of the public site redesign.',
                  )}
                </small>
              </div>
              <a href="#account" className="btn sm">
                <Camera size={14} aria-hidden="true" />
                {t('Editar mi foto', 'Edit my photo')}
              </a>
            </div>

            <div className="team-grid">
              {profiles.map((p) => {
                const isCurrent = p.id === activeProfile.id;
                const s = settingsByProfile[p.id];
                const displayName = s?.displayName || p.name;
                const roleText =
                  p.role === 'owner'
                    ? t('Propietaria', 'Owner')
                    : p.id === 'sol'
                      ? t('Admin financiera', 'Finance admin')
                      : p.id === 'mar'
                        ? t('Admin comercial', 'Sales admin')
                        : t('Miembro', 'Member');
                const showPublic = s?.showOnPublicSite ?? true;
                return (
                  <article key={p.id} className="team-card">
                    <div className="team-card-top">
                      <span
                        className="team-avatar-lg"
                        style={{ background: s?.avatarDataUrl ? 'transparent' : p.color }}
                      >
                        {s?.avatarDataUrl ? (
                          <img src={s.avatarDataUrl} alt={displayName} />
                        ) : (
                          displayName.slice(0, 1).toUpperCase()
                        )}
                      </span>
                      <div className="row-main" style={{ gap: 3 }}>
                        <div className="line" style={{ gap: 6, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 15 }}>{displayName}</strong>
                          {isCurrent && <span className="tag-chip info">{t('Activo', 'Active')}</span>}
                        </div>
                        <small>{roleText}</small>
                        <div className="actions" style={{ gap: 5, marginTop: 2 }}>
                          {p.finance ? (
                            <span className="tag-chip ok">{t('Con Finanzas', 'Finance access')}</span>
                          ) : (
                            <span className="tag-chip">{t('Sin Finanzas', 'No finance')}</span>
                          )}
                          {!s?.avatarDataUrl && (
                            <span className="tag-chip warn">
                              {t('Pendiente retrato creativo', 'Creative portrait pending')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="team-card-fields">
                      <label>
                        {t('Cargo visible', 'Visible title')}
                        <input
                          value={s?.title ?? roleText}
                          onChange={(e) =>
                            s && onUpdateProfileSettings(p.id, { ...s, title: e.target.value })
                          }
                        />
                      </label>
                      <label className="line" style={{ gap: 8, cursor: 'pointer', fontWeight: 500 }}>
                        <input
                          type="checkbox"
                          style={{ minHeight: 'auto', width: 16, height: 16 }}
                          checked={showPublic}
                          onChange={(e) =>
                            s && onUpdateProfileSettings(p.id, { ...s, showOnPublicSite: e.target.checked })
                          }
                        />
                        <span>{t('Mostrar en sitio web', 'Show on public site')}</span>
                      </label>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="panel table-wrap">
            <h3 style={{ marginBottom: 8 }}>{t('Matriz de permisos', 'Permission matrix')}</h3>
            <table className="fin-table">
              <thead>
                <tr>
                  <th>{t('Perfil', 'Profile')}</th>
                  <th>{t('Rol', 'Role')}</th>
                  <th>{t('Proyectos y Comercial', 'Projects & Sales')}</th>
                  <th>{t('Finanzas y Colibrí', 'Finance & Colibrí')}</th>
                  <th>{t('Estudio', 'Studio')}</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => {
                  const isCurrent = p.id === activeProfile.id;
                  const roleText =
                    p.role === 'owner'
                      ? t('Propietaria', 'Owner')
                      : p.id === 'sol'
                        ? t('Admin financiera', 'Finance admin')
                        : p.id === 'mar'
                          ? t('Admin comercial', 'Sales admin')
                          : t('Miembro', 'Member');
                  const scopeText =
                    p.role === 'owner'
                      ? t('Control total · Concede acceso financiero', 'Full control · Grants finance access')
                      : p.finance
                        ? t('Administración + Finanzas y Colibrí', 'Admin + Finance & Colibrí')
                        : p.role === 'admin'
                          ? t('Clientes y cotizaciones · Sin acceso a dinero', 'Clients & quotes · No money access')
                          : t('Proyectos y calendario · Sin Finanzas ni Estudio', 'Projects & calendar · No Finance or Studio');
                  return (
                    <tr key={p.id}>
                      <td>
                        <strong>{settingsByProfile[p.id]?.displayName ?? p.name}</strong>
                        {isCurrent && <small className="state-info"> {t('(Activo)', '(Active)')}</small>}
                      </td>
                      <td>
                        {roleText}
                        <small>{scopeText}</small>
                      </td>
                      <td><Check size={16} className="state-ok" aria-label={t('Permitido', 'Allowed')} /></td>
                      <td>{p.finance ? <Check size={16} className="state-ok" aria-label={t('Permitido', 'Allowed')} /> : <Minus size={16} aria-label={t('Sin acceso', 'No access')} />}</td>
                      <td>{p.role !== 'member' ? <Check size={16} className="state-ok" aria-label={t('Permitido', 'Allowed')} /> : <Minus size={16} aria-label={t('Sin acceso', 'No access')} />}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          {activeProfile.role === 'owner' && (
            <section className="panel stack-sm">
              <div className="panel-head" style={{ marginBottom: 0 }}>
                <div>
                  <h3 className="line" style={{ gap: 7 }}>
                    <KeyRound size={16} aria-hidden="true" />
                    {t('Códigos de acceso personales (solo propietario)', 'Personal access codes (owner only)')}
                  </h3>
                  <small>
                    {t(
                      'Vista conceptual de rotación y revocación por miembro. No se generan ni almacenan secretos reales en el navegador.',
                      'Conceptual view of per-member code rotation and revocation. No real secrets are generated or stored in the browser.',
                    )}
                  </small>
                </div>
                <span className="tag-chip warn">{t('Solo contrato servidor', 'Server contract only')}</span>
              </div>
              <div className="table-wrap">
                <table className="fin-table">
                  <thead>
                    <tr>
                      <th>{t('Miembro', 'Member')}</th>
                      <th>{t('Etiqueta de acceso', 'Access label')}</th>
                      <th>{t('Estado', 'Status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profiles.map((p) => (
                      <tr key={p.id}>
                        <td><strong>{settingsByProfile[p.id]?.displayName ?? p.name}</strong></td>
                        <td><span className="tabular">{settingsByProfile[p.id]?.accessCodeLabel ?? `${p.id}-acceso-demo`}</span></td>
                        <td><span className="tag-chip">{t('Sin secreto en lab', 'No secret in lab')}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {tab === 'brand' && (
        <section className="panel stack-sm">
          <h2>{t('Identidad base', 'Base identity')}</h2>
          <small>{t('El laboratorio conserva la marca SVG Visual, el icono de Colibrí y las tipografías locales Syne y Poppins.', 'This lab preserves the SVG Visual brand, Colibrí icon, and local Syne/Poppins fonts.')}</small>
          <div className="split-even">
            <div className="callout">
              <div className="line" style={{ gap: 12 }}>
                <img src="/brand/svg/icon-on-light.svg" alt="SVG Visual" width="38" height="38" style={{ borderRadius: 8, background: '#fff', padding: 4, border: '1px solid var(--line)' }} />
                <div><strong>SVG Visual</strong><small>{t('Emisor predeterminado · Cuenta de cobro personal hoy', 'Default issuer · Personal billing note today')}</small></div>
              </div>
            </div>
            <div className="callout lime">
              <div className="line" style={{ gap: 12 }}>
                <img src="/colibri-192.png" alt="Colibrí" width="38" height="38" style={{ borderRadius: 8, background: '#141418' }} />
                <div><strong>Colibrí</strong><small>{t('Asistente contextual · Dock lateral no solapante', 'Contextual assistant · Non-overlapping side dock')}</small></div>
              </div>
            </div>
          </div>
        </section>
      )}

      {tab === 'web' && (
        <div className="stack">
          <div className="callout">
            <Globe size={17} style={{ marginTop: 2 }} />
            <div className="row-main">
              <strong>{t('Conexión con el front-end público de SVG Visual', 'Connection to SVG Visual public front-end')}</strong>
              <small>
                {t(
                  'Esta sección prepara la gestión centralizada de la página de inicio, portafolio y blog comercial, además de analíticas y SEO. Los datos de tráfico requieren conectar los IDs en el servidor.',
                  'Prepares centralized management of the public home page, portfolio, and blog, plus analytics and SEO. Traffic data requires connecting IDs on the server.',
                )}
              </small>
            </div>
          </div>

          <div className="kpi-grid-3">
            <section className="panel stack-sm">
              <div className="title">
                <strong>{t('Inicio y Portafolio', 'Public Home & Portfolio')}</strong>
                <span className="tag-chip warn">{t('En hoja de ruta', 'On roadmap')}</span>
              </div>
              <small>{t('Rediseño vendedor del home de SVG Visual, casos de éxito y retratos creativos del equipo.', 'High-impact redesign for SVG Visual home, case studies, and creative team portraits.')}</small>
            </section>
            <section className="panel stack-sm">
              <div className="title">
                <strong>{t('Studio Creator agéntico', 'Agentic Studio Creator')}</strong>
                <span className="tag-chip info">{t('Pendiente', 'Planned')}</span>
              </div>
              <small>{t('Agentes, system prompts y plantillas para crear carruseles y publicaciones de redes sociales.', 'Specialized agents, system prompts, and templates for social carousels and posts.')}</small>
            </section>
            <section className="panel stack-sm">
              <div className="title">
                <strong>{t('Ecosistema Selva / LMS', 'Selva / LMS Ecosystem')}</strong>
                <span className="tag-chip">{t('Siguiente fase', 'Next phase')}</span>
              </div>
              <small>{t('Capacitaciones, eventos y formación bajo la marca madre Selva (SVG Visual hace parte de Selva).', 'Trainings, events, and LMS under parent brand Selva (SVG Visual belongs to Selva).')}</small>
            </section>
          </div>

          <div className="callout lime">
            <Sparkles size={16} style={{ marginTop: 2 }} />
            <div className="row-main">
              <strong>{t('Documentado en HANDOFF/PENDING.md', 'Documented in HANDOFF/PENDING.md')}</strong>
              <small>
                {t(
                  'Estos módulos estratégicos no se ejecutan aún en el laboratorio; quedan priorizados en la documentación para que el siguiente agente continúe sin perder contexto.',
                  'These strategic modules are intentionally not built yet in this lab; they are documented for the next phase.',
                )}
              </small>
            </div>
          </div>

          <section className="panel stack-sm">
            <h2 className="line" style={{ gap: 7 }}><BarChart3 size={17} /> {t('Analíticas, píxel y buscadores', 'Analytics, pixel & search')}</h2>
            {[
              ['Google Analytics (GA4)', t('Pendiente de conectar ID de medición en servidor.', 'Pending measurement ID setup on server.')],
              ['Meta Ads Pixel', t('Pendiente de configurar eventos de conversión (lead / cotización).', 'Pending conversion events (lead / quote).')],
              ['Google Search Console', t('Pendiente de verificación de dominio y sitemap.', 'Pending domain verification and sitemap.')],
              [t('Analítica propia SVG OS', 'Built-in SVG OS Analytics'), t('Contrato preparado para métricas de leads sin cookies de terceros.', 'Contract ready for cookieless lead metrics.')],
            ].map(([name, desc]) => (
              <div key={name} className="row">
                <div className="row-main">
                  <span className="row-title">{name}</span>
                  <small>{desc}</small>
                </div>
                <span className="tag-chip warn">{t('Sin conectar', 'Offline')}</span>
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'integrations' && (
        <section className="panel stack-sm">
          <div className="panel-head">
            <div>
              <h2>{t('Integraciones y automatizaciones', 'Integrations & automations')}</h2>
              <small>{t('Ninguna conexión externa se ejecuta en este laboratorio.', 'No external connections execute inside this lab.')}</small>
            </div>
          </div>
          {[
            { icon: PlugZap, name: 'Google AI Studio / DeepSeek / Alibaba / Groq / OpenRouter', desc: t('Configuración de proveedor y enrutamiento óptimo desde el icono de llave en Colibrí.', 'Provider and optimal model routing right inside Colibrí’s key icon.'), status: t('Contrato listo', 'Contract ready') },
            { icon: MessageCircle, name: 'WhatsApp API (follow-ups automáticos)', desc: t('Seguimientos automáticos a clientes y leads cuando vencen hitos o facturas.', 'Automated follow-ups to clients and leads for overdue milestones or invoices.'), status: t('Desconectado', 'Offline') },
            { icon: Mail, name: 'Resend (correo y cuentas de cobro)', desc: t('Envío de cotizaciones, cuentas de cobro personales y recordatorios.', 'Sending quotes, personal billing notes, and reminders.'), status: t('Desconectado', 'Offline') },
            { icon: Globe, name: 'Google Calendar / Apple Calendar (.ics)', desc: t('Exportación .ics activa en Calendario. Sincronización OAuth requiere servidor.', '.ics export active in Calendar. Two-way OAuth sync requires server.'), status: t('.ics activo', '.ics ready') },
          ].map(({ icon: Icon, name, desc, status }) => (
            <div key={name} className="row">
              <div className="line" style={{ gap: 10 }}>
                <Icon size={17} />
                <div className="row-main">
                  <span className="row-title">{name}</span>
                  <small>{desc}</small>
                </div>
              </div>
              <span className="tag-chip">{status}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
