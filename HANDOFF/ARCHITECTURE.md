<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690 -->
# Mapa de integración

| Archivo del laboratorio | Relación con SVG OS `a113690` |
|---|---|
| `src/app/admin/board/{CalendarView,ProjectsMatrixView}.tsx`, `boardCss.ts` | Componentes y estilos del panel. La matriz usa un enlace normal en vez de `next/link`. Restaurar el enrutador de Next al integrar. |
| `src/app/admin/board/pm-types.ts` | Tipos y etiquetas de tablero sin directorio real de avatares. |
| `src/app/admin/projects/lib/projectSheet.ts` | Reglas originales de secciones de ficha. No ampliar su alcance. |
| `src/app/admin/finance/components/` | `ExpenseBreakdown`, `FinanceTable`, `FinanceKpis` del panel, alimentados por props de muestra. No confundir estos componentes con el resumen completo del producto. |
| `src/app/admin/finance/lib/` | Opciones de cotización y formateadores de moneda y fecha. Se excluyó la sesión. |
| `src/lib/financeTypes.ts` | Subconjunto de tipos y `summarizeEntries` del panel. Sin directorio financiero, motor completo ni autorización. |
| `src/app/admin/adminI18n.ts` | Adaptador mínimo de `useAdminI18n` con `t(es,en)`. No sustituye el contexto con sesión. |
| `src/main.tsx`, `src/style.css` | Carcasa de prueba, editor y navegación. Mapear a `AdminShell`, Inicio y las páginas del área, no copiar la raíz de Vite. |
| `src/Colibri.tsx` | Prototipo de recorrido, no el chat original. Trasladar UX a `src/components/ColibriPanel.tsx` y `/admin/colibri` conservando la API real. |
| `src/Finance.tsx` | Adaptador para las vistas de resumen, caja, factura y entradas. En el producto los abonos se gestionan en `/admin/billing/invoices`. |
| `src/lib/workspaceLogic.ts` | Lógica pura testeada (`projectProgress` con `null`, orden por intervención, `accountBalanceCop`, `invoicesTotals`, `buildGlobalSearchResults` acotado por `profile.finance`, `calculateGmf`, `computeFinancialHealth`, `buildHealthPulseSeries`, `buildNotifications`, `parseExpenseFromPrompt`, `deriveThreadTitle`, plurales). Trasladar reglas útiles con autorización real de servidor. |
| `src/views/{HomeView,ProjectsView,ProjectDetailView,ClientsView,QuotesView,StudioView,AccountView}.tsx` | Vistas modulares del laboratorio (Inicio con curvas suaves `AreaChart` y pulso financiero estilo electrocardiograma, Proyectos con Kanban drag-and-drop, ficha ejecutiva con flujo real de 5 pasos y Brief/memoria editable, Clientes/Oportunidades con follow-ups editables, Cotizaciones, Estudio con tarjetas visuales del equipo y `Sitio público y analíticas`, y `AccountView` para perfil, foto local, proveedores IA sin claves en UI, prompt económico e instalación PWA). |
| `src/hooks/usePWAInstall.ts` | Hooks locales `usePWAInstall` y `useOnlineStatus` conectados a `public/manifest.webmanifest` y `public/sw.js`. |
| `src/lib/exportUtils.ts` | Exportación real offline: `downloadExcelCsv` (UTF-8 BOM con `;`) y `downloadCalendarIcs` (`.ics` compatible con Google/Apple Calendar). |
| `src/demo.ts` | Datos, perfiles, cuentas `4×1000`, clientes, memorias de proyecto (`initialProjectMemories`), hilos de chat, memorias de Colibrí, catálogo `AI_PROVIDERS` y operaciones de prueba. Nunca llevar al producto. |

Editar interfaz en componentes, layout, estilos, microcopy y pruebas. No cambiar las reglas de cálculo o permisos para acomodar una vista. Conservar los assets de `public/` sin recomponer. Origen de iconos y fuentes: `public/` de la revisión citada.

## Ida y vuelta

1. Registrar SHA de `main` de este laboratorio al importar o antes de un Pull. Evitar cambios simultáneos. Si hay cambios sin sincronizar, exportar un ZIP antes de resolver conflictos.
2. Trabajar en una rama `ai-studio/<tema>` si la integración lo permite. En otro caso usar ZIP y revisar en rama local. No sobrescribir `main` a ciegas. No dar acceso al repositorio del sitio.
3. Comparar con la base exacta: revisar archivos nuevos, paquetes, scripts, permisos de navegador, red, ausencia de datos privados, pruebas y capturas. PR al laboratorio. El dueño aprueba la fusión.
4. Para llevar una mejora al producto, comprobar divergencia desde `a113690` y adaptar solo componentes aprobados en una rama del producto. Sin sincronización automática, sin sustituir rutas, servidor, autenticación, migraciones o despliegue. Repetir validación de roles y datos en entorno autorizado antes de un PR independiente.
