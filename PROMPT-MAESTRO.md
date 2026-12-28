<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde SVG OS a113690 -->
# Encargo para Google AI Studio: SVG Command Center

Empieza por [INTEGRACION-SVG/EMPEZAR.md](INTEGRACION-SVG/EMPEZAR.md). Antes de desarrollar, compara los 19 recorridos de `INTEGRACION-SVG/RECORRIDOS-REALES.md` con el código que tienes abierto y actualiza `INTEGRACION-SVG/PARIDAD-FUNCIONAL.md`. No des por perdidas ni sustituyas las iteraciones locales que aún no estén en GitHub.

Antes de editar lee `INTEGRACION-SVG/README.md`, `PANTALLAS.md`, `CONTRATOS.md` y `ESTADO.md` de esa carpeta. Completa una copia de `INTEGRACION-SVG/ENTREGA.md` al terminar cada iteración. El diseño aprobado en este laboratorio es la referencia exacta de SVG, no una sugerencia.

Actúa como responsable de diseño de producto empresarial, investigación de uso, arquitectura de información, accesibilidad e ingeniería frontend. Trabaja sobre esta aplicación importada. Quiero que la recorras, decidas, implementes y compruebes los cambios. No me devuelvas solo una auditoría, una lista de recomendaciones, un tablero estático ni una nueva aplicación de ejemplo.

## El resultado que importa

SVG Visual es el primer estudio que usará este sistema para gestionar ventas, proyectos y dinero. El diseño debe servir también a otra empresa cambiando su configuración. Piensa en alguien que entra por primera vez, alguien que registra operaciones durante todo el día y alguien que necesita detectar problemas en un minuto desde el teléfono. Una misma interfaz debe responder a esas tres necesidades sin obligar a nadie a entender tablas, rutas, permisos técnicos o contabilidad avanzada.

Al entrar quiero reconocer qué requiere mi atención, qué puedo hacer y dónde continuar. Al abrir un proyecto, quiero reconocer al cliente, el avance, el obstáculo, la persona responsable y la próxima entrega. Si tengo acceso financiero, quiero saber cuánto hay disponible, cuánto deben y qué necesita revisión. Si pregunto a Colibrí, quiero entender de dónde salió lo que dice y poder verificarlo en la pantalla correspondiente.

La prioridad es completar trabajo con confianza. Si una mejora estética hace menos legible una cifra, añade un clic innecesario, dificulta el teclado o esconde contexto, descártala. No me consultes el color de un borde ni el orden de dos controles. Usa criterio, documenta la decisión y reserva las preguntas para cambios de negocio, dinero, privacidad o acceso.

## Antes de modificar

1. Lee `README.md` y `HANDOFF/` empezando por `HANDOFF/README.md`. Ejecuta la vista previa. Recorre las doce entradas con la propietaria, luego cambia a administración comercial y a miembro. Cambiar de perfil reinicia la muestra.
2. Identifica qué procede del panel real, qué es un adaptador y qué sigue siendo una aspiración. Revisa `src/demo.ts`, `src/main.tsx`, `src/Finance.tsx`, `src/Colibri.tsx`, `src/app/admin/` y `test/`. No reemplaces componentes que no hayas leído. Conserva las líneas de origen en los archivos.
3. Antes de rediseñar, apunta los cinco obstáculos más costosos con la ruta, la tarea, el problema observable y cómo sabrás que mejoró. Distingue un hallazgo observado de una hipótesis. Después implementa, sin esperar otra instrucción.
4. Usa como referencias de comportamiento la continuidad lista y detalle de Linear, las relaciones de Twenty, los filtros de OpenProject, la cartera de Invoice Ninja, la conciliación de Actual Budget y la trazabilidad documental de ERPNext. Toma los patrones que resuelvan una necesidad. No copies sus interfaces, activos ni su complejidad.

## Límites del laboratorio

Esto es un laboratorio privado React, TypeScript, Vite y Tailwind. El producto real vive aparte en Next.js. El objetivo es devolver componentes y decisiones integrables. No migres el framework, no reescribas todo, no cambies el modelo de negocio para facilitar un gráfico. Usa las dependencias existentes. Divide por áreas cuando ayude a integrar. Mantén una sola fuente de datos sintéticos que alimente todas las vistas. Evita dependencias nuevas de plataforma.

No conectes Supabase, Firebase, Gemini API, Google Workspace, bancos, correo, Telegram, analítica ni servicios reales. No solicites credenciales. No generes una pantalla para pegarlas. No descargues datos de producción. No ejecutes SQL, no publiques, no despliegues, no hagas push, no cambies pagos, identidad real ni enlaces emitidos. La IA que diseña la app y el personaje Colibrí dentro del laboratorio son cosas distintas. Simula el segundo mediante funciones deterministas sobre los datos de prueba. No cobres ni consumas una API para fingir una conversación.

Conserva visible «Datos ficticios». Deja claro qué se reinicia y cuándo. Si falta un caso para probar, crea una fila sintética inequívoca con relaciones válidas, nunca números decorativos. No añadas nombres de personas reales, avatares privados, cuentas bancarias, correos ni documentos reales. No prometas que una acción sucedió fuera del prototipo.

## Arquitectura de información

Busca una estructura que se pueda explicar en una frase. Estos son los seis destinos y sus responsabilidades. Ajusta jerarquía interna, navegación contextual, filtros, nombres secundarios y distribución. Usa una sola entrada activa. Evita duplicar secciones. No crees enlaces muertos.

1. **Inicio:** mi día, trabajo bloqueado, reuniones, vencimientos, aprobaciones y accesos recientes. Si tengo permiso, alertas financieras accionables. No replique toda la empresa. Una prioridad principal, después lo que puede esperar.
2. **Colibrí:** conversaciones personales, agenda, propuestas pendientes y contexto del proyecto. Debe poder abrirse como espacio completo y como ayuda contextual sin perder el formulario actual.
3. **Comercial:** prospectos, clientes, cotizaciones, propuestas y embudo. Un cliente puede contratar varios proyectos. Una cotización, una presentación y una factura no son lo mismo. Las cotizaciones tienen un único listado. No dupliques la pantalla en Finanzas.
4. **Proyectos:** tablero, lista, calendario, reuniones, tareas, hitos, notas y actividad. Una sola ficha de proyecto desde cualquier entrada. No mezcles proyectos operativos con trabajos del portafolio público.
5. **Finanzas:** resumen, cobros, gastos y movimientos, cuentas, equipo y pagos. La cuenta donde se recibe una factura no es el historial de saldos. El reparto de un proyecto no es la administración de los usuarios.
6. **Estudio:** equipo y permisos, perfil, preferencias de IA, automatizaciones, firmas de correo y contenido del sitio. La firma de un correo no es la firma de un contrato. No simules interruptores activos para integraciones inexistentes.

Algunas funciones de este mapa aún no están implementadas en el laboratorio. Primero mejora lo que sí funciona. Añade funciones nuevas únicamente cuando puedas demostrar su recorrido completo con datos sintéticos. Si algo depende del servidor, describe el contrato pendiente en `HANDOFF/PENDING.md` y no pongas un botón que no hace nada.

Mantén las rutas hash existentes como accesos compatibles, incluidos `#projects/atlas/tasks`, `#projects/atlas/finance`, `#quotes` y `#entries`. Los enlaces profundos, Atrás, Adelante, recarga y cancelación deben ser previsibles. Volver a una lista debe conservar filtros, posición y foco. No pongas información privada en la URL. Si añades búsqueda global, encuentra por tarea, cliente, proyecto o documento autorizado y explica el tipo de resultado. No muestres datos restringidos en sugerencias, atajos ni recuentos.

## Recorridos de trabajo

**Inicio y proyectos.** Distingue una tarea vencida de una bloqueada. Ordena por necesidad de intervención y fecha, no solo por creación. No ocultes los pendientes sin responsable. Desde Inicio abre la tarea, revisa su proyecto, cambia el estado y verifica el mismo cambio en calendario y ficha. Facilita ver las tareas propias y las del equipo sin crear dos copias. El avance se calcula con tareas realmente terminadas. «Sin tareas» no equivale a 0 % de avance conocido.

En la ficha conserva Resumen, Actividad, Tareas, Documentos, Finanzas y Conversación según acceso. Resume arriba el siguiente paso, no seis paneles competidores. El historial operativo no incluye importes privados. En móvil, ofrece una vista agenda para fechas densas y una alternativa a arrastrar. Asegura que un mes con muchos eventos, un título muy largo y un proyecto sin tareas sean utilizables.

**Comercial.** Prueba desde un cliente existente y otro nuevo. Registrar una oportunidad no debe exigir emitir una factura. Deja elegir cotización manual, personalizada en código o asistida, con la misma ficha comercial. Diseñar una página a medida es independiente de cambiar datos de facturación. Conserva a los colaboradores la libertad visual de cada cotización. Muestra las alternativas por separado, su moneda y vigencia. Nunca sumes alternativas excluyentes. Distingue precio no definido, precio cero y precio pendiente de confirmación. La cotización no es dinero recibido.

El flujo de borrador debe permitir corregir y cancelar antes de guardar. El contenido publicado, aceptado o firmado no se sobrescribe silenciosamente. Distingue preparar, previsualizar, compartir y marcar como enviado. Sin envíos reales. No simules que una aceptación produjo una factura, contrato, proyecto o ingreso real. Si diseñas esa transición, presenta el efecto antes de confirmar.

**Finanzas.** Diseña primero para una persona no contable. En diez segundos debería poder ubicar disponible, pendiente de cobro y asuntos por revisar. Que cada cifra tenga nombre, periodo, moneda, fuente y acceso al desglose en tres interacciones como máximo. Separa lo ya cobrado de lo facturado y de lo esperado. Usa texto breve para explicar la diferencia cuando pueda inducir a error.

Usa barras de avance para cobros, antigüedad para cartera y distribución para gastos solo si existen datos suficientes. Una pregunta por gráfico. Acompaña cada gráfico de valores exactos, leyenda y lista accesible. No traces una curva con una única observación ni inventes comparaciones mensuales. Un filtro debe afectar al gráfico, total y detalle por igual. Diferencia «sin datos», «sin resultados», «sin conversión» y «cero».

Preserva las reglas del laboratorio:

- Los ingresos del cliente nacen de Cobros. Registrar un abono parcial debe cambiar el saldo de la factura, Inicio, la cuenta y la respuesta del asistente, una sola vez. No dupliques el ingreso en Movimientos.
- El reembolso no vuelve a sumar el gasto original. Un pago al equipo es otra categoría. Distingue quién adelantó, a quién se le debe y qué cuenta desembolsó. Una transferencia interna no crea ingresos ni gastos.
- No sumes COP, USD y EUR entre sí. Muestra el original. Si falta tasa, excluye esa entrada del consolidado, explica cuántas quedaron fuera y permite encontrarlas. Nunca supongas una tasa de cambio. Separa estimaciones de registros confirmados.
- No cambies consecutivos, emisor, reglas de impuestos, participación, reservas ni cálculo de utilidad. No inventes un reparto para completar una pantalla. Los números de cuentas de cobro pueden coincidir para distintos emisores; identifica por documento y emisor. Preserva los enlaces públicos sin contraseña como contrato externo, no como acceso al panel.
- Los cambios sensibles muestran importe, moneda, beneficiario, efecto, origen y cancelación. En producción el servidor valida. Aquí no hay autoridad real. No crees aprobaciones del propietario para cada operación normal de un perfil financiero.

## Colibrí, una herramienta de trabajo

Quiero que alguien nuevo entienda qué puede pedirle, qué información consultará y qué hará después. Evita un chat vacío con «¿En qué puedo ayudarte?» como única guía. Prioriza ejemplos útiles que reflejen el contexto visible.

1. **Entrada.** Muestra mi agenda, ámbito activo, últimas conversaciones y pendientes de decisión. Ofrece acciones concretas: «¿Qué tengo vencido?», «¿Cuánto falta por cobrar?», «Prepara una tarea para mañana», «Muéstrame gastos sin conversión». Muestra solo lo autorizado.
2. **Contexto.** Diferencia conversación personal, historial del proyecto y vista de equipo. No mezcles memoria entre personas o proyectos. En esta versión el historial del proyecto es de solo lectura. Explica el motivo y deja saltar al chat personal sin copiar información privada automáticamente. Protege el borrador al cambiar de hilo.
3. **Respuestas.** La primera línea responde. Debajo, fuente, fecha, filtros y acción para verificar. Si pregunta por cartera, presenta por documento el saldo que suma el total. Si falta información, di exactamente cuál. Si la consulta es ambigua, pide el dato mínimo. Conserva la respuesta anterior si algo falla y ofrece reintentar sin duplicar mensajes.
4. **Acciones.** Separa consultar de cambiar. Propón un borrador editable con acción, proyecto, responsable, fecha y efecto. Permite corregir, confirmar o rechazar. Mientras esté pendiente no existe la tarea. Confirmar dos veces no la duplica. Rechazar no altera el proyecto. Si cambia el contexto o expira la propuesta, exige revisar de nuevo. Muestra el resultado y enlaza al registro. Las propuestas de Colibrí no son las propuestas comerciales.
5. **Diseño.** En escritorio, una vista lateral que conserve el espacio de trabajo y pueda ampliarse. En móvil, pantalla completa con retorno al lugar exacto y campo de texto visible cuando aparece el teclado. El foco vuelve al disparador al cerrar. No tapes acciones principales ni compitas con alertas. El lima identifica la ayuda y las decisiones de Colibrí.
6. **Evolución.** El producto también contempla cotización asistida, voz, adjuntos, hojas de cálculo, recordatorios y canales externos. Documenta sus estados y dependencias; si simulas un adjunto, usa una muestra local ficticia, no abras el micrófono ni envíes archivos. No anuncies conexiones que no existen.

## Acceso y reutilización

Los perfiles de prueba son propietaria, administrador con Finanzas, administrador comercial sin Finanzas y miembro. Nunca uses el nombre, correo o color para decidir permisos. El rol administrativo no da acceso al dinero. Solo el propietario concede o retira la capacidad financiera. Administración comercial puede trabajar con clientes y cotizaciones sin ver facturas, importes internos ni cuentas. Un agente nunca tiene más acceso que la persona que lo usa.

En este laboratorio Colibrí está restringido al perfil financiero. Una variante futura para todos debe excluir conversaciones y herramientas financieras y requiere autorización de servidor. No adelantes ese permiso. Prueba URL directa y cambio de perfil, no solo el menú. Los datos de muestra están en el navegador, así que esto demuestra una experiencia, no seguridad real.

Mantén marca, etiquetas, moneda y preferencias separadas de identidad y lógica de negocio. No agregues un sistema multiempresa completo. Piensa qué cambiaría al adaptar el producto a otra organización.

## Sistema visual y calidad

Usa Syne 700 en títulos y Poppins para lectura. Lucide de trazo 2. Mantén los activos de marca intactos. Azul `#1f6bff` para acción, con variantes de contraste; lima `#deeb00` para Colibrí y atención. Fondos oscuros `#0a0a0a`, `#0b0b0d`, `#0e0e10`. Diseña el tema claro con la misma jerarquía. No inviertas colores automáticamente. Crea tokens semánticos reutilizables. Evita emojis, exceso de pastillas, ornamentos, degradados decorativos y una cuadrícula de tarjetas idénticas para cada dato.

Cuida la alineación de importes, la lectura de textos largos y el ritmo vertical. Usa números tabulares, moneda explícita y fechas locales legibles. Una acción principal por contexto. Filtros con resumen y opción para limpiar. En móvil convierte tablas anchas en listas de dos niveles cuando la comparación horizontal no sea esencial. No escondas la moneda, el responsable ni el saldo en un hover. Respeta movimiento reducido. Contraste mínimo de 4,5:1 para texto normal, controles táctiles de 44 px, foco visible, mensajes de estado accesibles, navegación por teclado, Escape y restauración del foco. No dependas solo del color.

Usa español natural con tuteo y su equivalente en inglés. Cada mensaje de error debe explicar qué ocurrió, si los cambios se conservaron y cómo continuar. Para cada vista relevante diseña carga, vacío inicial, vacío por filtro, datos parciales, error recuperable, sin permiso, confirmación y éxito. No añadas demoras artificiales a toda la app para mostrar esqueletos.

## Cómo ejecutar y entregar

Trabaja por bloques terminados. Primero corrige navegación, móvil, jerarquía, tokens y el recorrido Inicio → tarea → proyecto → calendario. Luego Finanzas → Cobros → Cuenta → verificación en Colibrí. Después conversaciones y propuestas de Colibrí, Comercial y Estudio. Reutiliza lo ya hecho antes de añadir módulos. Si no cabe todo en una iteración, deja el último bloque funcionando, registra el siguiente paso concreto y entrega un prompt de continuación. Nunca sustituyas una función existente por una imagen o un marcador provisional.

Comprueba `npm test` y `npm run build`. No relajes las pruebas. Añade pruebas para decisiones nuevas. Si dispones de navegador, recorre 320, 375, 768, 1024 y 1440 px, claro y oscuro, ES y EN, teclado y movimiento reducido. Haz al menos estos casos:

- Crear y editar tarea, cancelarla sin cambios y volver a la lista filtrada. Probar agenda y fecha.
- Confirmar y rechazar una propuesta. Comprobar que no se creó dos veces.
- Simular 500.000 COP sobre DEMO-01 en la muestra inicial: quedan 1.000.000 COP en ese documento y 1.800.000 COP por cobrar en total. Comprobarlo también en Colibrí.
- Verificar que el gasto sin tasa se ve pero no suma. Comprobar las dos opciones de C-01 y el importe sin definir de C-02.
- Cambiar al administrador comercial y abrir `#invoices` y `#projects/atlas/finance`: no deben aparecer importes internos. Cambiar a miembro y comprobar que no está Equipo y permisos.
- Comprobar navegación atrás, nombres extensos, grandes cantidades, ausencia de resultados y ancho de página. Revisar consola y confirmar que no se llamaron servicios externos.

Al terminar actualiza el handoff. Devuelve, en español, cambios implementados y por qué, rutas para probar, resultados verificados, aspectos sin probar, riesgos y qué archivos trasladar al producto. Señala dónde la demo requiere datos de servidor en la integración. No declares listo lo que solo diseñaste. Quiero poder abrir la vista previa y realizar el trabajo, no solo leer una descripción de cómo podría funcionar.
