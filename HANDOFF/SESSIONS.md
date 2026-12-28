<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690 -->
# Sesiones

2026-12-27: añadidos `INTEGRACION-SVG/EMPEZAR.md`, `RECORRIDOS-REALES.md` y `PARIDAD-FUNCIONAL.md` sobre `264a2a0`. El inventario describe la referencia oficial. Queda por contrastar con la versión abierta en AI Studio, incluidas las ediciones que todavía no hayan llegado a GitHub. Sin cambios de aplicación.

2026-12-27: `INTEGRACION-SVG/` documenta el contrato de entrega de diseño para `7df5bd6`. Revisión parcial en el producto, sin aceptación global. Sin conexión a datos reales ni cambios de interfaz en este paso.

2026-12-27: base de diseño privada a partir de `4c0a95b`, con selección de componentes de SVG OS `a113690`, adaptadores, escenarios sintéticos, pruebas y prompt. OpenCode, `openai/gpt-6.3-astra`, high. Alcance aprobado: solo este repositorio de prueba. No se ejecutó la cola del producto ni se conectó una base.

En próximas iteraciones anotar revisión de partida, alcance, archivos y rutas afectadas, pruebas realizadas, riesgos y siguiente paso. No incluir información privada.

- **2026-12-27 · AI Studio · rediseño integral UX/UI del laboratorio:**
  - **Alcance:** solo este laboratorio local con datos ficticios (`Datos ficticios` visible, sin backend ni APIs externas).
  - **Archivos creados/editados:** `src/lib/workspaceLogic.ts`, `src/views/{HomeView,ProjectsView,ProjectDetailView,ClientsView,QuotesView,StudioView}.tsx`, `src/main.tsx`, `src/style.css`, `src/Finance.tsx`, `src/Colibri.tsx`, `src/demo.ts`, `src/app/admin/board/{ProjectsMatrixView,CalendarView}.tsx`, `src/app/admin/finance/components/{FinanceKpis,FinanceTable,ExpenseBreakdown}.tsx`, `test/contract.mjs`, `HANDOFF/{ARCHITECTURE,PENDING,SESSIONS,TESTING}.md`.
  - **Rutas afectadas:** `#home`, `#colibri`, `#clients`, `#quotes`, `#projects`, `#projects/:id/:tab`, `#calendar`, `#finance`, `#invoices`, `#entries`, `#accounts`, `#team`, `#users`.
  - **Pruebas:** `npm test` (9/9), `npm run build` OK, `playwright-cli` en 5 viewports × 13 rutas (0 desbordamientos, 19/19 aserciones E2E, 0 errores consola, 0 llamadas externas).
  - **Riesgos:** los permisos en este laboratorio son solo demostración de interfaz en cliente; la autorización real debe aplicarse en servidor. El chunk JS supera 500 kB (advertencia de Vite, aceptable para laboratorio; considerar code-splitting en producción).
  - **Siguiente paso:** revisar visualmente las mejoras y trasladar de forma selectiva los componentes y patrones aprobados a una rama de `SVG OS` (respetando enrutador Next.js y APIs reales).
- **2026-12-27 · AI Studio · evolución integral (modo claro, Colibrí multi-chat/dock, Recharts, 4×1000, PWA, perfil IA):**
  - **Alcance:** laboratorio local con datos ficticios; sin claves API en texto plano en la interfaz ni llamadas externas.
  - **Archivos creados/editados:** `public/{manifest.webmanifest,sw.js}`, `index.html`, `src/hooks/usePWAInstall.ts`, `src/lib/exportUtils.ts`, `src/views/{AccountView,StudioView,ClientsView,ProjectsView,HomeView}.tsx`, `src/{demo,lib/workspaceLogic,style.css,Colibri,Finance,main}.tsx`, `test/contract.mjs`, `HANDOFF/{ARCHITECTURE,PENDING,SESSIONS,TESTING}.md`. Dependencia agregada: `recharts`.
  - **Rutas afectadas:** las 12 previas + nueva ruta `#account` (`Mi perfil e IA`).
  - **Pruebas:** `npm test` (13/13), `npm run build` OK, `playwright-cli` en 5 viewports × 13 rutas (0 desbordamientos, 0 errores consola, 0 llamadas externas, propagación en vivo `DEMO-01` + gasto Colibrí).
  - **Riesgos:** los proveedores de IA, OAuth Google/OpenAI, voz/OCR, follow-ups y analíticas están modelados como contratos locales/offline; conectarlos requiere servidor `/api/*` y bóveda cifrada. El bundle supera 500 kB (por `recharts`; dividir con `lazy`/`manualChunks` en producción).
  - **Siguiente paso:** conectar backend real/autenticación cuando se pase a producción y validar PWA/micrófono en dispositivos físicos.
- **2026-12-27 · AI Studio · paleta original SVG Visual, curvas suaves/ECG, memoria de proyecto, auto-nombrado Colibrí y hoja de ruta:**
  - **Alcance:** refinamiento visual y operativo en el laboratorio local + documentación de hoja de ruta estratégica en `HANDOFF/PENDING.md` y `HANDOFF/DECISIONS.md` (sin implementar aún el frontend público, Studio Creator ni LMS de Selva).
  - **Archivos editados:** `src/{style.css,demo.ts,Finance.tsx,Colibri.tsx,main.tsx}`, `src/lib/workspaceLogic.ts`, `src/views/{HomeView,ProjectDetailView,StudioView}.tsx`, `test/contract.mjs`, `HANDOFF/{DECISIONS,PENDING,ARCHITECTURE,TESTING,SESSIONS}.md`.
  - **Pruebas:** `npm test` (15/15), `npm run build` OK, barrido `playwright-cli` en `70/70` viewport×ruta (0 desbordamientos, 0 errores consola, 0 `#0e6b45`).
  - **Siguiente paso:** abordar en una fase posterior el rediseño del frontend público de SVG Visual, retratos creativos del equipo, redes sociales, Studio Creator agéntico, ecosistema Selva/LMS y conexión con datos reales cuando el usuario otorgue acceso.
- **2026-12-27 · AI Studio · bloque 7 (naranja vivo, IA en Colibrí con llave sin Anthropic, TRM diaria, periodos y SELVA Care):**
  - **Alcance:** laboratorio local con datos ficticios; sin claves API en navegador ni llamadas externas. `TRM del día`, `SELVA Care` y propuestas de clientes son referencias locales editables.
  - **Archivos editados:** `src/{style.css,demo.ts,Colibri.tsx,Finance.tsx,main.tsx}`, `src/lib/workspaceLogic.ts`, `src/views/{AccountView,StudioView,HomeView,QuotesView}.tsx`, `test/contract.mjs`, `HANDOFF/{DECISIONS,PENDING,SESSIONS}.md`.
  - **Rutas afectadas:** `#account` (separado como `Mi perfil` puro), `#colibri` y dock (botón `KeyRound` con proveedores y enrutamiento auto-óptimo liderado por Google AI Studio, compositor unificado y respuestas de tarifario/TRM), `#finance` (filtros `Mes`, `Cuatrimestre (4M)`, `Semestre (6M)`, `Año`, `Rango`, `Exportar informe` CSV y `TRM del día`), `#quotes` (pestaña `Tarifario y SELVA Care` con planes, `AI Managed`, simulador MRR/margen y límites Vercel).
  - **Pruebas:** `npm test` (18/18), `npm run build` OK, barrido `playwright-cli` `70/70` viewport×ruta (0 desbordamientos, 0 errores consola, 0 referencias activas a Anthropic o `#e48b53`/`#0e6b45`). Inspección visual de capturas en escritorio y móvil; ajuste final del panel de IA en Colibrí a altura completa sin asomo de mensajes debajo.
  - **Siguiente paso:** conectar proxy servidor `/api/*` para IA y API oficial de TRM al pasar a producción, y continuar los pendientes de portafolio público, Studio Creator y `SELVA Care`.
- **2026-12-27 · AI Studio · bloque 8 (TRM por fecha + bitácora, Home de Proyectos/Kanban/Cronograma, colores vivos, prompt bloqueado y herramientas Colibrí):**
  - **Alcance:** laboratorio local con datos ficticios; sin claves API en navegador ni llamadas externas. `trmHistory` y `auditLog` viven en estado local del cliente como referencia editable hasta conectar base de datos y API oficial de TRM en servidor.
  - **Archivos editados:** `src/{demo.ts,style.css,Finance.tsx,Colibri.tsx,main.tsx}`, `src/lib/workspaceLogic.ts`, `src/views/{ProjectsView,ProjectDetailView,HomeView}.tsx`, `test/contract.mjs`, `HANDOFF/SESSIONS.md`.
  - **Mejoras clave:**
    - Colores vivos de diseñador: **Identidad Brisa `#ff5c00`** (naranja vivo), **Portal Tinta `#00b894`** (agua marina vibrante), **Tienda Atlas `#1f6bff`**, selector de swatches vivos al crear proyectos y tokens `--svg-orange` / `--svg-mint` más saturados.
    - **TRM por fecha exacta del movimiento** (`resolveTrmForDate`) + historial diario editable en `#finance`, campo de fecha en nuevos gastos que resuelve automáticamente la tasa de ese día, aplicación de TRM exacta para pendientes (`entry('3')` conservado inicialmente `amount_cop: null`), y **Bitácora de pagos y movimientos** cronológica exportable a CSV en `#entries`.
    - **Proyectos** elevado a Home de Portafolio con KPIs clicables, 4 vistas (**Portafolio**, **Tablero Kanban** con alta rápida en columna y tarjetas ricas con franja de color/prioridad/avatares, **Lista**, **Cronograma 18 días** con línea `Hoy`), y ficha de proyecto con barra de acento viva.
    - **System prompt económico de Colibrí** ampliado (7 bloques), **oculto y bloqueado por defecto** (desbloqueable solo por `owner` en demo; arquitectura recomendada: núcleo de seguridad/RBAC en código servidor + tono/tarifas editables por propietario) + panel **Herramientas** con 6 acciones rápidas (Standup, Riesgos, Cotización rápida, TRM por fecha, Bitácora, Follow-up cliente).
  - **Pruebas:** `npm test` (21/21), `npm run build` OK, barrido `playwright-cli` `35/35` viewport×ruta (`0` desbordamientos, `0` errores consola) e inspección visual de capturas. Corregidos doble `$$` antes de `formatCop(...)`, estiramiento vertical de `.trm-day-chip` en Chromium (`flex-wrap` en `.trm-bar` columna; chips verificados a `85px` / barra `158px`), y botón duplicado `+ Nueva tarea` en `#projects`.


