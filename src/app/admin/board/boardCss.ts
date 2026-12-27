// Origen: subagente implementador · zai-coding-plan/glm-5.4 · razonamiento: high · 2026-12-26 · sesión ses_d4f169794ffdJkv6KpTNiRSQMX · SVG OS, fase 01, tarea 4

/**
 * CSS del tablero (/admin/board). Vive aparte para que la ficha de proyecto
 * (/admin/projects/[id]) pueda pintar la matriz de tareas con el mismo estilo.
 * Se inyecta con `<style>` dentro de un contenedor `className="pm"`.
 */
export const BOARD_CSS = `
.pm {
  color: var(--txt);
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 40px;
  font-size: calc(14px * var(--admin-scale, 1));
}
.pm h1, .pm h2, .pm h3, .pm h4, .pm .pm-eyebrow, .pm button {
  font-family: var(--font-syne), 'Syne', sans-serif;
}
.pm h1 { font-size: calc(30px * var(--admin-scale, 1)); line-height: 1.1; font-weight: 700; letter-spacing: -0.02em; margin: 2px 0 6px; }
.pm h2 { font-size: calc(18px * var(--admin-scale, 1)); font-weight: 700; letter-spacing: -0.01em; margin: 0; }
.pm h3 { font-size: calc(13px * var(--admin-scale, 1)); font-weight: 600; margin: 0; line-height: 1.45; letter-spacing: 0; }
.pm p { margin: 0; }
.pm .pm-eyebrow {
  font-size: calc(10.5px * var(--admin-scale, 1)); letter-spacing: 0.16em; text-transform: uppercase;
  color: var(--pill-txt); font-weight: 700; margin: 0;
}
.pm .pm-muted { color: var(--mute); font-size: calc(13px * var(--admin-scale, 1)); line-height: 1.55; }
.pm-loading {
  min-height: 60vh; display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 12px; color: var(--mute);
}
.pm-spin { animation: pm-spin 0.9s linear infinite; }
@keyframes pm-spin { to { transform: rotate(360deg); } }

.pm-head { display: flex; justify-content: space-between; gap: 18px; align-items: flex-start; flex-wrap: wrap; }
.pm-head-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }

.pm-primary-btn, .pm-ghost-btn, .pm-danger-btn {
  display: inline-flex; align-items: center; gap: 7px; border-radius: 10px;
  padding: 9px 13px; font-size: calc(12px * var(--admin-scale, 1)); font-weight: 700; cursor: pointer;
  transition: background .18s var(--ease-out), border-color .18s, color .18s, transform .18s;
  border: 1px solid transparent; white-space: nowrap;
}
.pm-primary-btn { background: var(--acc); color: #fff; }
.pm-primary-btn:hover { background: var(--acc-dark); }
.pm-primary-btn:disabled { opacity: .55; cursor: not-allowed; }
.pm-ghost-btn { background: transparent; border-color: var(--line-2); color: var(--soft); }
.pm-ghost-btn:hover { color: var(--txt); border-color: var(--txt); background: var(--glass); }
.pm-danger-btn { background: transparent; border-color: rgba(239,68,68,.4); color: #ef4444; }
.pm-danger-btn:hover { background: rgba(239,68,68,.1); }
.pm-icon-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 34px; height: 34px; border-radius: 9px; border: 1px solid var(--line-2);
  background: transparent; color: var(--mute); cursor: pointer; transition: .18s; position: relative;
}
.pm-icon-btn:hover { color: var(--txt); background: var(--glass); }
.pm-icon-btn-sm { width: 26px; height: 26px; border-radius: 7px; }

.pm-notif-wrap { position: relative; }
.pm-notif-badge {
  position: absolute; top: -4px; right: -4px; min-width: 17px; height: 17px;
  border-radius: 999px; background: var(--acc); color: #fff; font-size: 9px;
  display: inline-flex; align-items: center; justify-content: center; padding: 0 4px;
}
.pm-notif-pop {
  position: absolute; right: 0; top: 42px; width: 320px; z-index: 60;
  border: 1px solid var(--line-2); background: var(--surface); border-radius: 14px;
  padding: 12px; box-shadow: 0 24px 60px rgba(0,0,0,.35);
}
.pm-notif-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.pm-notif-list { display: flex; flex-direction: column; max-height: 280px; overflow-y: auto; }
.pm-notif-item {
  border: 0; border-top: 1px solid var(--line); background: transparent; color: var(--txt);
  text-align: left; padding: 8px 4px; cursor: pointer; border-radius: 7px;
}
.pm-notif-item:hover { background: var(--glass); }
.pm-notif-item p { font-size: 12px; line-height: 1.45; }
.pm-notif-item small { color: var(--faint); font-size: 10.5px; }

.pm-tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--line); padding-bottom: 6px; overflow-x: auto; }
.pm-tab {
  display: inline-flex; align-items: center; gap: 7px; padding: 9px 13px; border-radius: 9px;
  background: transparent; border: 1px solid transparent; color: var(--mute);
  font-size: calc(12.5px * var(--admin-scale, 1)); font-weight: 600; cursor: pointer; white-space: nowrap; transition: .18s;
}
.pm-tab:hover { color: var(--txt); background: var(--glass); }
.pm-tab.is-active { background: rgba(31,107,255,.12); color: var(--txt); border-color: rgba(31,107,255,.32); }
.pm-tab-count {
  font-size: 10.5px; background: var(--glass); border-radius: 999px;
  padding: 1px 6px; color: var(--soft); border: 1px solid var(--line);
}

.pm-segmented {
  display: inline-flex; border: 1px solid var(--line-2); background: var(--surface);
  border-radius: 10px; padding: 2px; gap: 2px;
}
.pm-segmented button {
  display: inline-flex; align-items: center; gap: 5px; border: 0; background: transparent;
  color: var(--mute); font-size: calc(11.5px * var(--admin-scale, 1)); font-weight: 700;
  padding: 6px 10px; border-radius: 8px; cursor: pointer;
}
.pm-segmented button.is-active { background: var(--acc); color: #fff; }

.pm-banner {
  display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 10px;
  font-size: 12.5px; border: 1px solid var(--line-2); background: var(--glass);
}
.pm-banner.is-error { border-color: rgba(239,68,68,.4); color: #ef4444; }

.pm-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.pm-kpi {
  border: 1px solid var(--line); background: var(--surface);
  border-radius: 14px; padding: 15px 16px; display: flex; flex-direction: column; gap: 4px;
}
.pm-kpi.is-alert { border-color: rgba(31,107,255,.5); }
.pm-kpi-head { display: flex; justify-content: space-between; align-items: center; color: var(--mute); font-size: calc(11px * var(--admin-scale, 1)); letter-spacing: .06em; text-transform: uppercase; }
.pm-kpi strong { font-size: calc(30px * var(--admin-scale, 1)); line-height: 1.1; font-family: var(--font-syne), 'Syne', sans-serif; font-weight: 700; }
.pm-kpi small { color: var(--faint); font-size: calc(11.5px * var(--admin-scale, 1)); }

.pm-summary { display: flex; flex-direction: column; gap: 14px; }
.pm-summary-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.pm-week-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.pm-panel { border: 1px solid var(--line); background: var(--surface); border-radius: 16px; padding: 16px; }
.pm-panel-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.pm-summary-foot { color: var(--faint); font-size: 12px; text-align: right; }

.pm-mytasks { display: flex; flex-direction: column; margin-top: 6px; }
.pm-mytask {
  display: grid; grid-template-columns: 8px 1fr auto; grid-template-areas: "dot title due" ". project project";
  gap: 2px 9px; align-items: center; padding: 9px 6px; border: 0; border-top: 1px solid var(--line);
  background: transparent; color: var(--txt); text-align: left; cursor: pointer; border-radius: 8px;
}
.pm-mytask:hover { background: var(--glass); }
.pm-mytask .pm-dot { grid-area: dot; }
.pm-mytask-title { grid-area: title; font-size: calc(13px * var(--admin-scale, 1)); line-height: 1.4; }
.pm-mytask-project { grid-area: project; color: var(--faint); font-size: calc(11.5px * var(--admin-scale, 1)); padding-left: 17px; }
.pm-mytask-due { grid-area: due; color: var(--mute); font-size: calc(11.5px * var(--admin-scale, 1)); white-space: nowrap; }
.pm-mytask-due.is-overdue { color: #ef4444; font-weight: 600; }

.pm-dot { width: 8px; height: 8px; border-radius: 999px; display: inline-block; flex: 0 0 auto; }

.pm-load { display: flex; flex-direction: column; gap: 11px; }
.pm-load-row { display: flex; align-items: center; gap: 10px; }
.pm-load-main { flex: 1; min-width: 0; }
.pm-load-label { display: flex; justify-content: space-between; gap: 8px; font-size: calc(12.5px * var(--admin-scale, 1)); margin-bottom: 5px; }
.pm-load-label small { color: var(--faint); font-size: calc(11.5px * var(--admin-scale, 1)); }
.pm-load-bar { height: 6px; border-radius: 999px; background: var(--glass); overflow: hidden; border: 1px solid var(--line); }
.pm-load-bar span { display: block; height: 100%; border-radius: 999px; }

.pm-agenda { display: flex; flex-direction: column; }
.pm-agenda-row {
  display: flex; align-items: center; gap: 8px; padding: 8px 4px; border: 0; border-top: 1px solid var(--line);
  background: transparent; color: var(--txt); font-size: calc(13px * var(--admin-scale, 1)); text-align: left; cursor: pointer; border-radius: 7px;
}
.pm-agenda-row:hover { background: var(--glass); }
.pm-agenda-date { color: var(--mute); font-size: calc(11.5px * var(--admin-scale, 1)); width: 52px; flex: 0 0 auto; text-transform: capitalize; }

.pm-activity-mini, .pm-activity-list { display: flex; flex-direction: column; }
.pm-activity-row, .pm-activity-item {
  display: flex; gap: 9px; align-items: flex-start; padding: 8px 0; border-top: 1px solid var(--line);
}
.pm-activity-row p, .pm-activity-item p { font-size: calc(12.5px * var(--admin-scale, 1)); line-height: 1.45; }
.pm-activity-row small { color: var(--faint); font-size: calc(11px * var(--admin-scale, 1)); }
.pm-activity-full { max-width: 920px; }
.pm-activity-item time { color: var(--faint); font-size: calc(11px * var(--admin-scale, 1)); white-space: nowrap; margin-left: auto; }
.pm-activity-item-body { flex: 1; min-width: 0; }
.pm-activity-detail { color: var(--mute); font-size: calc(12px * var(--admin-scale, 1)); }

.pm-filters { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.pm-filters select, .pm-filters input {
  background: var(--surface); border: 1px solid var(--line-2); color: var(--txt);
  border-radius: 9px; padding: 8px 10px; font-size: calc(12px * var(--admin-scale, 1)); font-family: var(--font-poppins), 'Poppins', sans-serif;
}
.pm-filters select:focus, .pm-filters input:focus { outline: none; border-color: var(--acc); box-shadow: 0 0 0 3px rgba(31,107,255,.16); }
.pm-search { display: flex; align-items: center; gap: 7px; background: var(--surface); border: 1px solid var(--line-2); border-radius: 9px; padding: 0 10px; color: var(--mute); min-width: 240px; }
.pm-search input { border: 0; background: transparent; padding: 8px 0; width: 100%; }
.pm-search input:focus { box-shadow: none; }
.pm-toggle {
  display: inline-flex; align-items: center; gap: 6px; padding: 8px 11px; border-radius: 9px;
  border: 1px solid var(--line-2); background: var(--surface); color: var(--mute); font-size: calc(12px * var(--admin-scale, 1));
  font-weight: 600; cursor: pointer; transition: .18s;
}
.pm-toggle:hover { color: var(--txt); }
.pm-toggle.is-active { color: var(--txt); border-color: rgba(31,107,255,.5); background: rgba(31,107,255,.12); }

.pm-list-wrap { padding: 4px 12px; }
.pm-list-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 2px 10px; border-bottom: 1px solid var(--line); flex-wrap: wrap; }
.pm-list-toolbar-actions { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.pm-group-select { display: inline-flex; align-items: center; gap: 6px; color: var(--mute); font-size: calc(11.5px * var(--admin-scale, 1)); }
.pm-group-select select { background: var(--card); border: 1px solid var(--line-2); color: var(--txt); border-radius: 8px; padding: 5px 8px; font-size: calc(11.5px * var(--admin-scale, 1)); }
.pm-group { border-top: 1px solid var(--line); }
.pm-group:first-of-type { border-top: 0; }
.pm-group-head { display: flex; align-items: center; gap: 8px; width: 100%; padding: 9px 2px; border: 0; background: transparent; color: var(--txt); cursor: pointer; text-align: left; flex-wrap: wrap; }
.pm-group-head:hover { background: var(--glass); }
.pm-group-chevron { color: var(--mute); transition: transform .15s ease; flex: 0 0 auto; }
.pm-group-chevron.is-collapsed { transform: rotate(-90deg); }
.pm-group-name { font-family: var(--font-syne), 'Syne', sans-serif; font-size: calc(12.5px * var(--admin-scale, 1)); font-weight: 700; letter-spacing: .03em; text-transform: uppercase; }
.pm-group-count, .pm-group-due { color: var(--mute); font-size: calc(11.5px * var(--admin-scale, 1)); }
.pm-group-people { display: inline-flex; align-items: center; margin-left: 2px; }
.pm-group-avatar { width: 20px; height: 20px; border-radius: 999px; border: 1.5px solid var(--line-2); overflow: hidden; display: inline-flex; align-items: center; justify-content: center; font-size: 8px; margin-left: -5px; background: var(--card); }
.pm-group-avatar:first-child { margin-left: 0; }
.pm-group-avatar img { width: 100%; height: 100%; object-fit: cover; }
.pm-group-due { margin-left: auto; }
.pm-group-progress { width: 64px; height: 4px; border-radius: 999px; background: var(--line); overflow: hidden; }
.pm-group-progress span { display: block; height: 100%; }
.pm-group-body .pm-list-row:first-child { border-top: 0; }
.pm-list-row {
  display: grid; grid-template-columns: 22px 62px 10px 1fr auto auto 132px;
  gap: 10px; align-items: center; padding: 10px 6px; border-top: 1px solid var(--line);
}
.pm-list-row:first-child { border-top: 0; }
.pm-list-due { font-size: calc(12px * var(--admin-scale, 1)); color: var(--mute); font-weight: 600; }
.pm-list-due.is-overdue { color: #ef4444; }
.pm-list-main { border: 0; background: transparent; color: var(--txt); text-align: left; cursor: pointer; min-width: 0; display: flex; flex-direction: column; gap: 2px; user-select: text; -webkit-user-select: text; }
.pm-list-title, .pm-card h3, .pm-mytask-title, .pm-day-title, .pm-calendar-item, .pm-modal input, .pm-modal textarea { user-select: text; -webkit-user-select: text; }
.pm-drag-handle { display: inline-flex; align-items: center; justify-content: center; cursor: grab; padding: 2px; border-radius: 4px; }
.pm-drag-handle:active { cursor: grabbing; }
.pm-list-title { font-size: calc(13.5px * var(--admin-scale, 1)); font-weight: 600; }
.pm-list-title.is-done { color: var(--faint); text-decoration: line-through; }
.pm-list-sub { color: var(--faint); font-size: calc(11.5px * var(--admin-scale, 1)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pm-list-select {
  background: var(--card); border: 1px solid var(--line-2); color: var(--txt);
  border-radius: 8px; padding: 6px 8px; font-size: calc(11.5px * var(--admin-scale, 1));
}

.pm-board { display: flex; gap: 12px; overflow-x: auto; padding-bottom: 8px; align-items: flex-start; }
.pm-column {
  min-width: 236px; flex: 1 1 0; max-width: 340px; border: 1px solid var(--line);
  background: var(--surface); border-radius: 14px; padding: 12px; transition: border-color .15s, background .15s;
}
.pm-column.is-target { border-color: rgba(31,107,255,.55); background: rgba(31,107,255,.06); }
.pm-column-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.pm-column-head > div { display: flex; align-items: center; gap: 7px; }
.pm-column-head h2 { font-size: calc(13px * var(--admin-scale, 1)); letter-spacing: .02em; }
.pm-column-count { font-size: 11px; color: var(--mute); background: var(--glass); padding: 1px 6px; border-radius: 999px; border: 1px solid var(--line); }
.pm-column-hint { color: var(--faint); font-size: calc(11px * var(--admin-scale, 1)); margin: 4px 0 10px !important; line-height: 1.4; }
.pm-column-body { display: flex; flex-direction: column; gap: 8px; max-height: calc(100vh - 300px); overflow-y: auto; padding-right: 2px; }
.pm-column-empty { color: var(--faint); font-size: 12px; padding: 10px 4px; }

.pm-card {
  border: 1px solid var(--line); background: var(--card); border-radius: 11px; padding: 11px;
  display: flex; flex-direction: column; gap: 7px; cursor: grab; transition: border-color .15s, transform .15s;
}
.pm-card:hover { border-color: var(--line-2); transform: translateY(-1px); }
.pm-card.is-dragging { opacity: .45; cursor: grabbing; }
.pm-card-top { display: flex; justify-content: space-between; align-items: center; }
.pm-grip { color: var(--faint); }
.pm-prio {
  font-size: calc(9.5px * var(--admin-scale, 1)); text-transform: uppercase; letter-spacing: .12em;
  font-weight: 700; padding: 2px 6px; border-radius: 999px; border: 1px solid var(--line-2); color: var(--mute);
}
.pm-prio.prio-alta { color: var(--txt); border-color: rgba(31,107,255,.55); background: rgba(31,107,255,.14); }
.pm-prio.prio-baja { color: var(--faint); }
.pm-card h3 { font-size: calc(13px * var(--admin-scale, 1)); }
.pm-card-project { display: flex; align-items: center; gap: 6px; color: var(--mute); font-size: calc(11px * var(--admin-scale, 1)); }
.pm-card-brands { color: var(--faint); font-size: calc(9.5px * var(--admin-scale, 1)); letter-spacing: .08em; margin-left: auto; }
.pm-card-blocked { display: flex; align-items: center; gap: 4px; color: #ef4444; font-size: calc(11px * var(--admin-scale, 1)); }
.pm-card-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 2px; }
.pm-card-meta { display: flex; align-items: center; gap: 8px; color: var(--faint); font-size: calc(11px * var(--admin-scale, 1)); }
.pm-due { display: inline-flex; align-items: center; gap: 3px; }
.pm-due.is-overdue { color: #ef4444; font-weight: 600; }
.pm-subcount { border: 1px solid var(--line-2); border-radius: 999px; padding: 1px 5px; font-size: 10px; }

.pm-avatar-stack { display: flex; align-items: center; }
.pm-avatar-stack .pm-avatar + .pm-avatar { margin-left: -5px; }
.pm-avatar {
  width: 24px; height: 24px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center;
  font-size: 9.5px; font-weight: 700; font-family: var(--font-syne), 'Syne', sans-serif;
  background: var(--thumb); border: 1px solid var(--line-2); color: var(--soft); flex: 0 0 auto; overflow: hidden;
}
.pm-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pm-avatar-stack small { color: var(--faint); font-size: 11px; margin-left: 7px; }

.pm-calendar-wrap { border: 1px solid var(--line); border-radius: 16px; background: var(--surface); padding: 16px; }
.pm-calendar-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.pm-calendar-project { background: var(--surface); border: 1px solid var(--line-2); color: var(--txt); border-radius: 9px; padding: 7px 9px; font-size: calc(11.5px * var(--admin-scale, 1)); max-width: 200px; }
.pm-calendar-head h2 { font-size: calc(20px * var(--admin-scale, 1)); }
.pm-calendar-nav { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.pm-calendar-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.pm-calendar-weekday {
  padding: 8px 9px; font-size: 10px; text-transform: uppercase; letter-spacing: .12em;
  color: var(--faint); background: var(--glass); border-bottom: 1px solid var(--line);
  font-family: var(--font-syne), 'Syne', sans-serif; font-weight: 700;
}
.pm-calendar-day { min-height: 112px; padding: 6px; border-right: 1px solid var(--line); border-bottom: 1px solid var(--line); cursor: pointer; }
.pm-calendar-day:hover { background: var(--glass); }
.pm-calendar-day:nth-child(7n) { border-right: 0; }
.pm-calendar-day.is-outside { opacity: .4; }
.pm-calendar-day.is-today { background: rgba(31,107,255,.06); box-shadow: inset 0 0 0 1px rgba(31,107,255,.35); }
.pm-calendar-dayhead { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.pm-calendar-daynum { font-size: 11px; color: var(--mute); font-weight: 600; }
.pm-calendar-add { font-size: 12px; color: var(--faint); opacity: 0; transition: .15s; }
.pm-calendar-day:hover .pm-calendar-add { opacity: 1; }
.pm-calendar-day.is-today .pm-calendar-daynum { color: var(--acc); font-weight: 700; }
.pm-calendar-items { display: flex; flex-direction: column; gap: 3px; }
.pm-calendar-item {
  display: flex; align-items: center; gap: 5px; border: 1px solid var(--line); background: var(--card);
  color: var(--soft); font-size: calc(10.5px * var(--admin-scale, 1)); text-align: left; padding: 3px 6px; border-radius: 5px; cursor: pointer;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.pm-calendar-item.is-milestone { border-color: rgba(31,107,255,.45); background: rgba(31,107,255,.12); color: var(--txt); font-weight: 600; }
.pm-calendar-item:hover { border-color: var(--acc); color: var(--txt); }
.pm-calendar-more { border: 0; background: transparent; color: var(--faint); font-size: 10px; padding-left: 4px; text-align: left; cursor: pointer; }
.pm-undated { margin-top: 16px; border-top: 1px solid var(--line); padding-top: 12px; }
.pm-undated-list { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.pm-undated-item {
  display: inline-flex; align-items: center; gap: 6px; background: var(--card); border: 1px solid var(--line-2);
  color: var(--soft); border-radius: 999px; padding: 5px 10px; font-size: calc(11.5px * var(--admin-scale, 1)); cursor: pointer;
}
.pm-undated-item.is-milestone { border-color: rgba(31,107,255,.45); }
.pm-undated-item:hover { border-color: var(--acc); color: var(--txt); }
.pm-undated-item small { color: var(--faint); font-size: 10px; }

.pm-day-list { display: flex; flex-direction: column; gap: 6px; }
.pm-day-row {
  display: flex; align-items: center; gap: 8px; padding: 7px 9px; border: 1px solid var(--line);
  background: var(--card); border-radius: 9px; color: var(--txt); font-size: 12.5px;
}
.pm-day-row small { margin-left: auto; color: var(--faint); font-size: 11px; }
.pm-day-title { border: 0; background: transparent; color: var(--txt); text-align: left; cursor: pointer; flex: 1; font-size: 12.5px; }
.pm-day-title.is-done { color: var(--faint); text-decoration: line-through; }

.pm-meetings, .pm-notes { display: flex; flex-direction: column; gap: 14px; }
.pm-section-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; }
.pm-section-head h2 { font-size: calc(20px * var(--admin-scale, 1)); margin-bottom: 3px; }
.pm-meeting-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 12px; }
.pm-meeting-card { display: flex; gap: 12px; border: 1px solid var(--line); background: var(--surface); border-radius: 14px; padding: 13px; }
.pm-meeting-date {
  width: 54px; flex: 0 0 54px; border: 1px solid var(--line-2); border-radius: 10px; padding: 7px 4px;
  display: flex; flex-direction: column; align-items: center; background: var(--card);
}
.pm-meeting-date span { font-size: 9px; text-transform: uppercase; letter-spacing: .1em; color: var(--mute); }
.pm-meeting-date strong { font-size: 20px; line-height: 1.15; font-family: var(--font-syne), 'Syne', sans-serif; }
.pm-meeting-body { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.pm-meeting-body h3 { font-size: calc(13.5px * var(--admin-scale, 1)); }
.pm-meeting-excerpt { color: var(--mute); font-size: calc(12px * var(--admin-scale, 1)); line-height: 1.55; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.pm-meeting-actions { display: flex; gap: 6px; align-items: center; margin-top: auto; }

.pm-note-compose { display: flex; flex-direction: column; gap: 10px; }
.pm-note-compose textarea {
  background: var(--card); border: 1px solid var(--line-2); color: var(--txt);
  border-radius: 10px; padding: 10px 12px; font-size: calc(13px * var(--admin-scale, 1));
  font-family: var(--font-poppins), 'Poppins', sans-serif; width: 100%; resize: vertical;
}
.pm-note-bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.pm-note-bar select {
  background: var(--card); border: 1px solid var(--line-2); color: var(--txt);
  border-radius: 9px; padding: 7px 10px; font-size: 12px;
}
.pm-note-bar .pm-primary-btn { margin-left: auto; }
.pm-linked-task {
  display: inline-flex; align-items: center; gap: 5px; border: 1px solid rgba(31,107,255,.4);
  background: rgba(31,107,255,.1); color: var(--txt); border-radius: 999px; padding: 3px 9px; font-size: 11px;
}
.pm-linked-task.is-clickable { cursor: pointer; }
.pm-linked-task button { border: 0; background: transparent; color: inherit; cursor: pointer; display: inline-flex; }
.pm-note-list { display: flex; flex-direction: column; gap: 10px; }
.pm-note-card { display: flex; flex-direction: column; gap: 10px; }
.pm-note-head { display: flex; align-items: center; gap: 10px; }
.pm-note-head strong { display: block; font-size: 13px; }
.pm-note-head small { color: var(--faint); font-size: 11px; }
.pm-note-actions { margin-left: auto; display: flex; gap: 6px; align-items: center; }
.pm-note-body { font-size: calc(13.5px * var(--admin-scale, 1)); line-height: 1.6; white-space: pre-wrap; color: var(--soft); }
.pm-note-replies { border-top: 1px solid var(--line); padding-top: 10px; display: flex; flex-direction: column; gap: 8px; }
.pm-note-reply { display: flex; gap: 8px; align-items: flex-start; }

.pm-empty { display: flex; align-items: center; gap: 8px; color: var(--faint); font-size: calc(12.5px * var(--admin-scale, 1)); padding: 12px 2px; }

.pm-modal-backdrop {
  position: fixed; inset: 0; z-index: 90; background: rgba(0,0,0,.62);
  backdrop-filter: blur(7px); display: flex; align-items: center; justify-content: center; padding: 18px;
}
.pm-modal {
  width: min(720px, 96vw); max-height: 92vh; overflow: auto; background: var(--surface);
  border: 1px solid var(--line-2); border-radius: 16px; display: flex; flex-direction: column;
  box-shadow: 0 30px 90px rgba(0,0,0,.45);
}
.pm-modal-reader { width: min(820px, 96vw); }
.pm-modal-head {
  display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;
  padding: 16px 18px; border-bottom: 1px solid var(--line); position: sticky; top: 0; background: var(--surface); z-index: 2;
}
.pm-modal-head h2 { font-size: calc(19px * var(--admin-scale, 1)); line-height: 1.25; }
.pm-modal-body { padding: 16px 18px; display: flex; flex-direction: column; gap: 13px; }
.pm-modal-foot {
  display: flex; justify-content: space-between; align-items: center; gap: 12px;
  padding: 13px 18px; border-top: 1px solid var(--line); position: sticky; bottom: 0; background: var(--surface);
}
.pm-modal-actions { display: flex; gap: 8px; }

.pm-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
.pm-field { display: flex; flex-direction: column; gap: 5px; }
.pm-field > span { font-size: 10px; text-transform: uppercase; letter-spacing: .13em; color: var(--mute); font-family: var(--font-syne), 'Syne', sans-serif; font-weight: 700; display: flex; align-items: center; gap: 5px; }
.pm-field input, .pm-field select, .pm-field textarea {
  background: var(--card); border: 1px solid var(--line-2); color: var(--txt); border-radius: 9px;
  padding: 9px 10px; font-size: calc(12.5px * var(--admin-scale, 1)); font-family: var(--font-poppins), 'Poppins', sans-serif; width: 100%;
}
.pm-field textarea { resize: vertical; line-height: 1.55; }
.pm-field input:focus, .pm-field select:focus, .pm-field textarea:focus {
  outline: none; border-color: var(--acc); box-shadow: 0 0 0 3px rgba(31,107,255,.16);
}
.pm-field-hint { color: var(--faint); font-size: 11px; }
.pm-field-wide { grid-column: 1 / -1; }
.pm-color { height: 38px; padding: 4px !important; }
.pm-chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
.pm-person-chip, .pm-brand-chip {
  display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line-2);
  background: transparent; color: var(--mute); border-radius: 999px; padding: 4px 10px 4px 4px;
  font-size: 11.5px; cursor: pointer; transition: .15s; font-family: var(--font-poppins), 'Poppins', sans-serif;
}
.pm-person-chip:hover, .pm-brand-chip:hover { color: var(--txt); }
.pm-person-chip.is-active { color: var(--txt); border-color: rgba(31,107,255,.5); background: rgba(31,107,255,.12); }
.pm-brand-chip { padding: 6px 12px; font-weight: 600; }
.pm-brand-chip.is-active { color: var(--txt); border-color: rgba(31,107,255,.5); background: rgba(31,107,255,.14); }

.pm-subtasks { display: flex; flex-direction: column; gap: 5px; }
.pm-subtask { display: flex; align-items: center; gap: 8px; font-size: 12.5px; padding: 3px 0; }
.pm-subtask > span { flex: 1; }
.pm-subtask > span.is-done { color: var(--faint); text-decoration: line-through; }
.pm-check {
  width: 18px; height: 18px; border-radius: 5px; border: 1px solid var(--line-2); background: transparent;
  display: inline-flex; align-items: center; justify-content: center; color: #fff; cursor: pointer; flex: 0 0 auto;
}
.pm-check.is-done { border-color: var(--acc); background: var(--acc); }
.pm-subtask-add { display: flex; gap: 6px; margin-top: 3px; }
.pm-subtask-add input { flex: 1; background: var(--card); border: 1px solid var(--line-2); color: var(--txt); border-radius: 8px; padding: 7px 9px; font-size: 12px; }

.pm-comments { display: flex; flex-direction: column; gap: 8px; margin-top: 3px; }
.pm-comment { display: flex; gap: 8px; align-items: flex-start; }
.pm-comment-meta { color: var(--faint); font-size: 10.5px; margin-bottom: 2px; }
.pm-comment-body { font-size: 12.5px; line-height: 1.5; color: var(--soft); }
.pm-comment-add { display: flex; gap: 6px; margin-top: 4px; }
.pm-comment-add input { flex: 1; background: var(--card); border: 1px solid var(--line-2); color: var(--txt); border-radius: 8px; padding: 8px 10px; font-size: 12px; }

.pm-error { color: #ef4444; font-size: 12px; }

.pm-md { display: flex; flex-direction: column; gap: 9px; font-size: calc(13px * var(--admin-scale, 1)); line-height: 1.65; color: var(--soft); }
.pm-md h2 { font-size: 18px; color: var(--txt); margin-top: 6px; }
.pm-md h3 { font-size: 15px; color: var(--txt); margin-top: 10px; }
.pm-md h4 { font-size: 12.5px; color: var(--txt); margin-top: 8px; text-transform: uppercase; letter-spacing: .08em; }
.pm-md ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; }
.pm-md li { list-style: disc; }
.pm-md strong { color: var(--txt); }
.pm-md code { font-size: 11.5px; background: var(--glass); border: 1px solid var(--line); border-radius: 5px; padding: 1px 5px; color: var(--txt); }
.pm-md blockquote { margin: 0; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; color: var(--mute); font-style: italic; }

.pm-calendar-url { display: flex; gap: 8px; flex-wrap: wrap; }
.pm-calendar-url input {
  flex: 1; min-width: 240px; background: var(--card); border: 1px solid var(--line-2); color: var(--txt);
  border-radius: 9px; padding: 9px 10px; font-size: 11.5px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.pm-calendar-url input:focus { outline: none; border-color: var(--acc); box-shadow: 0 0 0 3px rgba(31,107,255,.16); }
.pm-calendar-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.pm-calendar-steps > div { border: 1px solid var(--line); background: var(--card); border-radius: 10px; padding: 10px; }
.pm-calendar-steps h3 { font-size: 12px; margin-bottom: 4px; }
.pm-calendar-steps p { color: var(--mute); font-size: 11.5px; line-height: 1.5; }

.pm-toast {
  position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%); z-index: 120;
  display: flex; align-items: center; gap: 8px; background: var(--surface); border: 1px solid var(--line-2);
  color: var(--txt); padding: 10px 14px; border-radius: 10px; font-size: 12.5px;
  box-shadow: 0 14px 40px rgba(0,0,0,.35);
}
.pm-toast.is-error { border-color: rgba(239,68,68,.5); color: #ef4444; }

@media (max-width: 1000px) {
  .pm-summary-grid, .pm-week-cols { grid-template-columns: 1fr; }
  .pm-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pm-grid-2 { grid-template-columns: 1fr; }
  .pm-list-row { grid-template-columns: 22px 54px 8px 1fr auto; }
  .pm-list-row .pm-prio, .pm-list-row .pm-avatar-stack { display: none; }
}
@media (max-width: 700px) {
  .pm-head { flex-direction: column; }
  .pm-head-actions { width: 100%; }
  .pm-search { min-width: 100%; }
  .pm-calendar-day { min-height: 78px; }
  .pm-calendar-item { display: none; }
  .pm-calendar-day.is-today .pm-calendar-item { display: flex; }
  .pm-calendar-steps { grid-template-columns: 1fr; }
}
`;
