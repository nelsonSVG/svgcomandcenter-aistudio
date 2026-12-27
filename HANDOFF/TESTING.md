<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690 -->
# Verificación del laboratorio

2026-12-27, Node 24, dependencias ya disponibles en la máquina, sin instalaciones. Las versiones declaradas respondieron en el registro de npm. No se simuló una instalación limpia.

- `npm test`: 5 pruebas de contrato. Permisos visibles, opciones alternativas, moneda sin tasa y archivos, abono válido o rechazado, decisión única de Colibrí.
- `npm run build`: TypeScript estricto y compilación de Vite correctos. Advertencias por las directivas `use client` de componentes Next reutilizados y la antigüedad de la lista de navegadores local.
- Vite en desarrollo: Inicio abrió en Chrome. Sobre el build, `test/browser.mjs` pasó en Chrome a 320, 375, 768, 1024 y 1440 px, con movimiento reducido. Se recorrieron las entradas, Escape, creación de tarea, propuesta confirmada y descartada, abono parcial, saldo y respuesta de Colibrí, controles de idioma y tema, cuatro perfiles y URLs restringidas. Sin desbordamiento de la página en las rutas medidas, errores de ejecución capturados ni solicitudes de la app a servicios externos en ese recorrido.
- Se revisaron capturas de Inicio y se cambió la tira móvil horizontal por un selector agrupado. No se probó cada combinación de tema, idioma y permiso ni un dispositivo físico.

Repetición opcional en dos terminales con Chrome y Playwright disponibles. Si Playwright no está en la resolución normal de módulos, `PLAYWRIGHT_MODULE` acepta la ruta al módulo ESM ya instalado. No hace falta para ejecutar la aplicación.

```sh
npm run build
node_modules/.bin/vite preview --host 127.0.0.1 --port 48231 --strictPort
```

```sh
node test/browser.mjs
```

Pendiente: importar en la cuenta de AI Studio y validar su entorno y sincronización. No se ha probado autenticación ni funcionalidad del sistema real.

## Actualización · 2026-12-27 (AI Studio · rediseño integral UX/UI)

- `npm test`: **9/9 pruebas de contrato** (`test/contract.mjs`): permisos separados, opciones no acumulables y precio sin definir ≠ `$0`, exclusión de reembolsos/divisas sin tasa/archivos, abono parcial válido sin sobregiro, decisión única en Colibrí, `projectProgress` devolviendo `pct: null` sin tareas, orden de intervención en `Inicio`, conciliación exacta `DEMO-01` (+500.000 COP → saldo `1.000.000`, cartera `1.800.000`, caja `1.535.000`) y búsqueda global RBAC excluyendo facturas/movimientos sin acceso financiero.
- `npm run build`: `tsc --noEmit && vite build` correcto (advertencias esperadas de Vite por directivas `"use client"` de componentes Next reutilizados y chunk > 500 kB).
- Navegador real Chromium (`playwright-cli`) sobre `http://localhost:3000`:
  - Barrido de desbordamiento horizontal en **5 anchos (`320×740`, `375×812`, `768×1024`, `1024×768`, `1440×900`) × 13 rutas**: **0 desbordamientos**.
  - Capturas inspeccionadas visualmente en oscuro (`#home`, `#finance`, `#invoices`, `#entries`, `#colibri`, `#projects` tarjetas y tablero `3×2`, `#projects/atlas`, `#calendar` mes, `#clients`, `#quotes`, `#accounts`, `#team`, `#users`), **claro** (`#home`, `#finance`, `#projects` tablero, `#calendar` agenda, panel lateral de Colibrí), **EN** (`#home`) y **móvil 375 px** (`#home` con controles de barra superior en 1 fila `diff=0px`, `#entries`, `#calendar` agenda, panel lateral Colibrí).
  - **19/19 aserciones E2E**: pluralización `1 abierta · 1 hecha (50%)`, barra móvil en 1 fila (`diff=0px`), `C-01`/`C-02` sin suma de opciones y precio `Sin definir`, vista previa de cotización y cierre con `Escape`, diálogo de tarea con `Escape`, propuesta de Colibrí confirmada sin duplicados (y prueba de rechazo sin crear tarea), propagación de abono `500.000 COP` en `DEMO-01` (`#invoices` → `#accounts` → `#colibri` → `#home`), redirección y normalización de URL `#home` para `mar` (`#invoices`, `#projects/atlas/finance`) y `rio` (`#users`), búsqueda global `mar` sin datos financieros y modo `prefers-reduced-motion: reduce`.
  - **Consola:** 0 errores, 0 advertencias. **Red:** 0 solicitudes externas detectadas.
- **No probado en esta sesión:** dispositivos móviles físicos reales (iOS/Android), lector de pantalla (NVDA/VoiceOver), autenticación/autorización real en servidor, persistencia en base de datos, envío real de cotizaciones/recordatorios ni sincronización con el repositorio real de `SVG OS`.

## Actualización · 2026-12-27 (AI Studio · evolución integral: Colibrí multi-chat, Recharts, PWA, 4×1000, perfil IA)

- `npm test`: **13/13 pruebas de contrato** (`test/contract.mjs`). Se añadieron pruebas para `calculateGmf` (4×1000 vs. exenta), `computeFinancialHealth` (rango 0–100 y penalización de vencidas/sin TRM), `buildNotifications` (oculta alertas financieras y propuestas de Colibrí a perfiles sin Finanzas) y `parseExpenseFromPrompt` (COP/USD/concepto).
- `npm run build`: `tsc --noEmit && vite build` correcto con `recharts` integrado (advertencia esperada de Vite por directivas `"use client"` y chunk > 500 kB).
- Navegador real Chromium (`playwright-cli`) sobre `http://localhost:3000`:
  - **Modo claro por defecto** (`data-theme="light"`) y **sidebar colapsada por defecto** (`68px`) verificados; expansión y apertura del **dock derecho de Colibrí** verificadas sin solapamiento sobre `<main>`.
  - **65/65 combinaciones** (`320`, `375`, `768`, `1024`, `1440` × **13 rutas** incluyendo `#account`): **0 desbordamientos horizontales**.
  - **E2E en vivo:** abono `500.000 COP` en `DEMO-01` → cartera `1.800.000 COP`, caja `1.535.000 COP`; luego gasto en lenguaje natural en Colibrí (`"gasto 50000 almuerzo"` → `Confirmar`) → visible en `#entries` y reflejado en caja (`1.485.000 COP`) y `Salud económica` (`38/100` → `49/100`). RBAC verificado en `mar` (sin enlace `#finance`, sin FAB flotante de Colibrí, redirección de `#finance` → `#home`).
  - **Capturas inspeccionadas:** `#home` claro colapsado, `#home` expandido con dock de Colibrí + popover de notificaciones, `#home` oscuro tras abono/gasto, `#finance` (barras + dona `Recharts`), `#accounts` (`4×1000` y `Nu` exenta), `#colibri` multi-chat, `#projects` Kanban drag-and-drop, `#users` (`Sitio público y analíticas`), `#account` (grilla `3×2` de proveedores IA + PWA) y móvil `375×812` (`2×2` KPI balanceado).
  - **Consola:** 0 errores. **Red:** 0 solicitudes externas.
- **No probado:** instalación PWA en dispositivo físico iOS/Android, grabación real con micrófono físico, OCR/transcripción/APIs reales en servidor, OAuth Google/OpenAI, importación `.ics` en clientes externos, drag-and-drop táctil en móvil físico y lector de pantalla.

## Actualización · 2026-12-27 (AI Studio · paleta original SVG Visual, curvas suaves/ECG, memoria de proyecto, auto-nombrado Colibrí, tarjetas de equipo)

- `npm test`: **15/15 pruebas de contrato** (`test/contract.mjs`). Se añadieron pruebas para `deriveThreadTitle` (limpieza de saludos, capitalización tras `¿`/`¡`, límite 42 caracteres sin cortar palabras) y `buildHealthPulseSeries` (7 puntos acotados 0–100 terminando en `'Hoy'`).
- `npm run build`: `tsc --noEmit && vite build` correcto (advertencias esperadas de Vite por directivas `"use client"` y chunk > 500 kB).
- Búsqueda estática en `src/`: **0 ocurrencias** de `#0e6b45` (verde oscuro retirado).
- Navegador real Chromium (`playwright-cli`) sobre `http://localhost:3000`:
  - **70/70 combinaciones** (`320`, `375`, `768`, `1024`, `1440` × **14 rutas** incluyendo `#projects/atlas`): **0 desbordamientos horizontales**.
  - **Aserciones verificadas:** modo claro por defecto (`data-theme="light"`), sidebar colapsada por defecto (`68px`), `--ok` = `#1558db` (azul SVG), `3` curvas suaves `AreaChart` y `2` sectores de dona en `#finance` (`0` barras rectas), `5` pasos de flujo real en `#projects/atlas` + bloque editable `Brief y memoria del proyecto` con enlace a cobros pendientes, `4` tarjetas visuales de equipo en `#users` bajo pestaña `"Miembros y roles"` (sin repetir el `<h1>`), auto-nombrado de hilo en Colibrí (`"Hola, ¿cuánto falta por cobrar?"` → `"¿Cuánto falta por cobrar?"`) y renombrado manual en línea (`"Seguimiento Cobros"`), selector compacto `<select>` en dock derecho de Colibrí sin solapamiento sobre `<main>`.
  - **Defectos detectados en capturas y corregidos:** `.health-bar` en móvil `375px` apilada limpiamente, etiquetas `Cobrado`/`Egresos` sin recorte en eje X de `#home`, ancho de sidebar de hilos en `#colibri` ampliado a `276px`, wrap de chips en `.team-card-top` y cascada CSS de `.team-grid` en una sola columna en móvil (`<= 820px`).
  - **Consola:** 0 errores, 0 advertencias.

