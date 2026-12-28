<!-- Procedencia: Google AI Studio · modelo y razonamiento no registrados · 2026-12-27 · README inicial 4c0a95b -->
<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690 -->
# SVG Command Center | Laboratorio de producto

**Próxima iteración:** [encargo para AI Studio](INTEGRACION-SVG/EMPEZAR.md) · [19 recorridos reales](INTEGRACION-SVG/RECORRIDOS-REALES.md) · [matriz de paridad](INTEGRACION-SVG/PARIDAD-FUNCIONAL.md). No necesitas adjuntos externos.

**Primero lee [INTEGRACION-SVG/README.md](INTEGRACION-SVG/README.md).** El diseño aprobado aquí manda. Cada iteración se entrega por pantalla con contratos y pruebas.

Vista de prueba independiente para iterar con Gemini. La aplicación incluye componentes del panel de SVG Visual y adaptadores nuevos. No es un clon de producción. Aquí no hay conexión a cuentas reales, base de datos, servicios de IA ni despliegue. No necesita variables de entorno. No escribas datos reales en la demo.

## Empezar en Google AI Studio

En [Build](https://aistudio.google.com/apps) usa **+ → Import from GitHub** y selecciona `nelsonSVG/svgcomandcenter-aistudio`. Si ya está vinculado, revisa si hay ediciones pendientes antes de **Settings → GitHub → Pull**. Autoriza solo este repositorio. La [documentación de Google](https://ai.google.dev/gemini-api/docs/aistudio-build-mode#github-integration) describe la sincronización y resolución de conflictos. No uses Publish.

Pega esta instrucción. El [prompt maestro completo](PROMPT-MAESTRO.md) está versionado para no tener que transcribirlo.

```text
Lee entero PROMPT-MAESTRO.md y después HANDOFF/README.md con sus enlaces. Trabaja sobre esta app, conserva los recorridos existentes y ejecuta el encargo por bloques. Empieza abriendo la vista previa y completa el primer bloque con cambios funcionales y pruebas, no solo un plan. Continúa con los demás mientras tengas contexto. No conectes servicios, no publiques ni subas cambios. Al parar, dime qué puedo probar, qué falta y cómo continuar.
```

## En local

Node 22.18+ o 24. Con las dependencias de `package.json` disponibles:

```sh
npm run dev
npm test
npm run build
```

Abre `http://localhost:3000`. Cambia el perfil en la barra superior para probar cuatro experiencias. Recargar o cambiar de persona reinicia la muestra. Una tarea creada desde Colibrí solo aparece tras confirmar. Los cobros son simulaciones en COP.

## Volver al producto

Antes de sincronizar guarda la revisión base y comprueba los cambios. Si AI Studio no permite una rama separada, descarga el ZIP y compáralo en una rama local. Devuelve un PR de este laboratorio. Nunca mezcles todo el laboratorio en el sitio real. El mapa, las limitaciones y las reglas de traslado están en [HANDOFF](HANDOFF/README.md).

<details><summary>Cabecera original del repositorio</summary>
<div align="center">

<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

  <h1>Built with AI Studio</h2>

  <p>The fastest path from prompt to production with Gemini.</p>

  <a href="https://aistudio.google.com/apps">Start building</a>

</div>
</details>
