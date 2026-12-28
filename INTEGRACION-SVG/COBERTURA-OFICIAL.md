<!-- Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: no registrado · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC · desde svgwebsite a113690 -->
# Qué debe poder hacer el usuario del panel

Referencia: `svgwebsite` a113690 con integración local parcial. Laboratorio 8d53a33. Estas 28 rutas existen en el árbol oficial. No son 28 pantallas obligatorias de diseño ni evidencia de que funcionen en el laboratorio. El diseño de AI Studio manda. Agrupa si conviene, pero registra dónde se entra, qué acción se completa y cómo volver por cada fila. Añade esos resultados a la matriz, sin borrar la auditoría anterior.

## Primera brecha confirmada: C4 no es una única operación

**C4a. Directorio de firmas de correo. Ausente como módulo en la revisión auditada.** El campo `emailSignature` de `AccountView` no lo reemplaza. Añade una entrada accesible desde la navegación y Mi perfil. Mantén independiente el texto personal para borradores. No conviertas este directorio en un editor ni uses el campo para generar el HTML oficial.

Contrato de lectura del adaptador oficial: `GET /api/admin/signatures` con sesión, 401 sin sesión y respuesta privada sin caché. Fuente: `src/app/admin/signatures/page.tsx` y `src/app/api/admin/signatures/route.ts`. El laboratorio recibe por props este tipo, nunca hace la petición:

```ts
type Directory = {
  me: string | null;
  signatures: Array<{
    key: string; name: string; role: string; email: string;
    phone: string; whatsappUrl: string;
    html: string; preview: string; plain: string;
  }>;
};
```

1. Probar dos entradas sintéticas con correo `example.invalid`, una propia en segundo lugar. Ordenar la propia primero comparando correo sin distinguir mayúsculas, marcar «Tu firma», conservar el orden restante y permitir saltar a cada ficha. Con `me:null` no asignar una por defecto.
2. Mostrar una vista previa aislada sin scripts y sin recursos privados. `preview` es para visualizar; `html` es el fragmento que debe pegarse. No insertar HTML libre del perfil en el DOM.
3. «Copiar firma» ofrece `text/html` y `text/plain` en el mismo gesto. «HTML» copia el código como texto. «Ver código» permite seleccionarlo si se deniega el portapapeles. Confirmar solo tras éxito y solo en la ficha y acción correspondientes. Probar pegado con formato en un editor local y el código en texto plano.
4. Mostrar ayuda de instalación para Gmail (General > Firma), Outlook (Correo > Redactar y responder) y Apple Mail (Ajustes > Firmas). No enviar correos. Probar vacío, espera, sesión vencida, fallo y reintento, nombre largo y móvil. Cambiar de perfil no debe conservar datos del anterior.

**C4b. Contratos. Simulado en `QuotesView`.** Mantener separado de C4a. En SVG ya existe `src/app/api/admin/docuseal/sign/route.ts`: reutilizarlo, no contratar otro proveedor. Revisar cotización y destinatario, distinguir enlace interno del compartible y bloquear regeneración tras firma. En laboratorio no enviar, firmar ni invocar proveedores.

## Inventario del panel

Cada ruta corresponde a `src/app` + ruta + `/page.tsx`. Para cada una anota en la entrega destino en el laboratorio, pasos probados, estado de simulación, permiso y diferencias. Una ruta agrupada necesita prueba propia.

| Ruta oficial | Qué comprobar además de que abra |
|---|---|
| `/admin` | Prioridades, enlaces al registro correcto, navegación y retorno. |
| `/admin/login` | Código, contraseña, recuperación, recordar sesión y retorno al destino. Solo estados sintéticos, nunca pedir claves reales. |
| `/admin/signatures` | C4a completo. |
| `/admin/ai` | Configuración por persona, proveedor, prueba fallida y desconexión. |
| `/admin/users` | Roles, códigos, revocación y protección del propietario. |
| `/admin/colibri` | A1 y A2, panel y vista completa, hilos, agenda, archivos, decisiones. |
| `/admin/board` | T1 a T5, incluidas actas, notas, calendario y actividad. |
| `/admin/projects` | Distinguir operaciones internas de portafolio público. |
| `/admin/projects/[id]` | Ficha operativa por ID, documentos y secciones restringidas. |
| `/admin/projects/new` | Identificar qué entidad crea el editor antes de conectarlo. |
| `/admin/projects/edit/[id]` | Verificar identidad, edición y cancelación sin alterar otra entidad. |
| `/admin/leads` | Prospectos y seguimiento antes de ser clientes. |
| `/admin/billing/clients` | Clientes y todos sus proyectos por ID, no por nombre. |
| `/admin/billing/clients/[id]` | Ficha, documentos y navegación a cotizar. |
| `/admin/propuestas` | Propuestas y enlaces propios, no confundir con cotizaciones. |
| `/admin/quotes` | Listado, modalidades, compartir y firma C4b. |
| `/admin/quotes/new` | Alta manual, cliente, proyecto, opciones excluyentes e ítems. |
| `/admin/quotes/new/ai` | Creación asistida y vista previa, sin reemplazar la manual. |
| `/admin/quotes/[id]/edit` | Editar sin perder opciones, vínculos ni identidad. |
| `/admin/billing/invoices` | Emisor, saldo, abono parcial, compartir y PDF público correcto. |
| `/admin/billing/invoices/new` | Proyecto, cliente, tipo, emisor, moneda y cuenta. Numeración del servidor. |
| `/admin/billing/invoices/[id]/edit` | Mantener identidad y datos históricos del documento. |
| `/admin/billing/payment-details` | Perfiles de cobro, no cuentas de caja. No asumir edición persistente. |
| `/admin/finance` | F1 a F6 y las siete secciones internas, con permiso financiero independiente. |
| `/admin/services` | Catálogo del sitio, no confundir con tarifario comercial. |
| `/admin/services/new` | Alta de servicio sin prometer publicación en la web. |
| `/admin/services/edit/[id]` | Edición y cancelación por ID. |
| `/admin/testimonials` | Administración de testimonios, sin inventar opiniones ni asumir publicación. |

## Control de cierre

El integrador contrasta las rutas contra el árbol oficial en cada revisión. También revisa menús, modales, pestañas internas, enlaces públicos y endpoints: el listado de páginas no detecta funciones nuevas dentro de una página. El laboratorio no puede certificar el servidor. Mantener separadas las columnas «probado en laboratorio», «conectado en SVG» y «aceptado por el dueño». No adjuntar datos reales, capturas privadas ni secretos.
