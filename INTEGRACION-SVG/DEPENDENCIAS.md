<!-- Origen: AI Studio · Gemini · 2026-12-27 · dependencias, assets y exclusiones explícitas -->
# Dependencias y activos

## 1. Dependencias npm del laboratorio (`package.json`)

- **Runtime:** `react` `^19`, `react-dom` `^19`, `lucide-react`, `date-fns`, `recharts` (gráficos financieros suaves/ECG).
- **Dev:** `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss` v3, `postcss`, `autoprefixer`.
- **No se agregaron nuevas dependencias en esta iteración.**

## 2. Scripts disponibles

- `npm test` → ejecuta `node --test test/contract.mjs` (26/26 pruebas pasando).
- `npm run build` → ejecuta `tsc --noEmit && vite build` (sin errores TypeScript ni de bundle).
- **Nota:** este repositorio no define un script `lint` en `package.json`; el chequeo estático de tipos e importaciones lo ejecuta `tsc --noEmit`.

## 3. Activos públicos (`public/`)

| Ruta | Estado para `nelsonSVG/svgwebsite` | Motivo |
|---|---|---|
| `public/brand/svg/*` | Transferible (verificar duplicados) | Iconos oficiales SVG Visual usados en sidebar e identidad. |
| `public/fonts/*` (`Syne-Bold.ttf`, `poppins-*.ttf`, OFL) | Transferible (verificar duplicados) | Tipografías locales sin llamadas externas. |
| `public/colibri-192.png` | Transferible (verificar duplicados) | Icono oficial de Colibrí. |
| `public/manifest.webmanifest` | Revisar antes de transferir | Ajustar `start_url`, nombre y scope si se habilita PWA en `svgwebsite`. |
| **`public/sw.js`** | **NO TRANSFERIR** | Advertencia heredada de `INTEGRACION-SVG/ESTADO.md`: service worker del laboratorio local. |
| **`public/assets/aistudio/`** | **NO TRANSFERIR** | Advertencia heredada de `INTEGRACION-SVG/ESTADO.md`: carpeta de activos internos de AI Studio. |

## 4. Red y claves

- **Cero llamadas externas en runtime** (verificado en Playwright: `external: []`).
- **Cero API keys en el cliente** ni inputs para escribir claves en texto plano.
