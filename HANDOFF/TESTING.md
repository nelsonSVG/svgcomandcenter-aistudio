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
