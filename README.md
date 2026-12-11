# Content Machine

Plataforma web para convertir un texto base en piezas por canal, revisarlas y organizar un calendario editorial. Proyecto interdisciplinar de Luis Alberto Ccalluchi Lopez, Sergio Ahmed Castillo Sancho y Diego Alonso Zanabria Sacsi; colaborador de Marketing: Jonathan Gutiérrez.

## Funciones disponibles

- Acceso y cierre de sesión con ChatGPT. En Sites privado, solo accede el propietario hasta que solicite compartirlo.
- Perfil de marca persistente: nombre, sector, web, descripción, público, tono e idioma.
- Generador para Instagram, Facebook, LinkedIn, video corto, boletín y esquema de artículo.
- Modo demostración sin claves: usa plantillas, conserva el insumo y no realiza traducción ni redacción con IA. Sus piezas se identifican en la biblioteca.
- Integración real con OpenAI preparada en el servidor, con salida estructurada y validación. Requiere configurar OPENAI_API_KEY para activarse. El modelo se configura mediante OPENAI_MODEL; por defecto gpt-4.1-mini.
- Biblioteca con búsqueda, filtros, creación de variantes y eliminación con confirmación.
- Editor con copia, exportación TXT, historial y recuperación de versiones como nuevas revisiones.
- Control de concurrencia para impedir que una edición antigua sobrescriba otra más reciente.
- Calendario mensual y agenda, con zonas horarias, reprogramación y estados borrador, aprobado, programado y publicado.
- Resumen con recuentos reales. Interfaz adaptable a móvil y escritorio.

## Límites del alcance

La programación es editorial: no envía publicaciones a redes y el estado publicado se marca manualmente. El insumo se introduce como texto: no se extrae información desde enlaces. No hay generación de imágenes o videos; el formato video genera un guion. El acceso usa la identidad de ChatGPT, sin un sistema separado de contraseñas. La integración real de IA no se considera validada hasta configurar una clave y realizar una prueba real.

## Arquitectura

Aplicación React con rutas y convenciones de Next.js App Router, ejecutada mediante Vinext sobre Cloudflare Workers y publicada con Sites. Persistencia SQL en D1. Se eligió este despliegue para poder ejecutar la aplicación sin provisionar PostgreSQL externo; sustituye la propuesta inicial de PostgreSQL/Prisma. No se declara compatibilidad verificada con el ejecutor `next dev`, porque se emplea `cloudflare:workers`.

Las rutas del servidor obtienen la identidad que aporta Sites y autorizan las operaciones por usuario. Las solicitudes de escritura deben tener el mismo origen. La clave de OpenAI no se envía al navegador. Las consultas SQL utilizan parámetros. Las escrituras de proyectos, piezas y versiones se agrupan en transacciones D1. Se limitan las generaciones a 20 solicitudes por usuario y hora, incluidos intentos fallidos después de reservar el cupo.

Tablas: users, brand_profiles, content_projects, content_pieces, piece_versions y generation_runs. Las migraciones ordenadas están en `drizzle/`. No se deben modificar las migraciones una vez aplicadas en producción; agregar una nueva para cambios posteriores.

## Ejecución local

Requisitos: Node.js 22.13 o posterior y pnpm 11.25.0. La instalación debe permitir los scripts de compilación declarados en pnpm-workspace.yaml.

```bash
pnpm install --frozen-lockfile
pnpm build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_initial.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_content.sql
pnpm dev
```

Aplicar cada migración una sola vez por base de datos. El servidor imprime su URL local (habitualmente http://127.0.0.1:5173). Para desarrollo, «Continuar con ChatGPT» utiliza el visitante de prueba `seedy@sites.test`, únicamente en loopback. La simulación no se incluye en el Worker publicado. Los datos locales y los publicados son independientes.

Para desarrollo con IA, crear `.dev.vars` a partir de `.dev.vars.example`, añadir la clave y reiniciar el servidor. No guardar claves en Git. Para Sites, configurar OPENAI_API_KEY como secreto mediante la gestión de entorno y volver a desplegar. La activación asistida de claves debe seguir la habilidad de OpenAI Developers. El modelo debe admitir Chat Completions y Structured Outputs.

## Comprobaciones

```bash
pnpm check
pnpm build
# Con pnpm dev ejecutándose y las migraciones locales aplicadas:
node tests/integration.mjs
```

Las pruebas solo admiten una URL loopback. Crean y limpian piezas de prueba, conservan el perfil local existente y verifican acceso anónimo, origen, validación, generación de los seis formatos, persistencia, fechas, versiones, conflictos de edición, aislamiento entre cuentas, vistas y cierre de sesión. No ejecutan solicitudes de IA de pago ni modifican la base publicada.

Validación de esta entrega: TypeScript, compilación de producción y 16 comprobaciones de integración local. También se probó en navegador el acceso local, perfil con recarga, generación por plantillas, edición y programación con visualización en el calendario. La generación real depende de la clave del proveedor y está pendiente de prueba real.

## Rutas

| Ruta | Uso |
| --- | --- |
| / | Acceso |
| /panel | Resumen |
| /marca | Perfil de marca |
| /generador | Texto a piezas por formato |
| /biblioteca | Búsqueda, edición, versiones y exportación |
| /calendario | Programación editorial |
| /api/brand | GET y PUT del perfil propio |
| /api/generate | POST de generación |
| /api/pieces | GET de la biblioteca propia |
| /api/pieces/[id] | GET, PUT y DELETE de una pieza propia |
| /api/pieces/[id]/versions | GET del historial autorizado |

## Referencias técnicas

- [Sites](https://chatgpt.com/): alojamiento privado y gestión de identidad de esta entrega.
- [Next.js App Router](https://nextjs.org/docs/app): convenciones de rutas y componentes.
- [Cloudflare D1](https://developers.cloudflare.com/d1/): persistencia SQL.
- [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs): formato estructurado del proveedor.

Este archivo explica la ejecución y el alcance técnico. La memoria académica en el formato Word se preparará por separado, con resultados y evidencias reales.

## Despliegue en Cloudflare Workers (fuera de Sites)

Versión pública: https://content-machine.content-machine-ti3.workers.dev

- **Login:** si existen los secretos `APP_PASSWORD` y `SESSION_SECRET`, la app usa inicio de sesión con correo + contraseña compartida (`/login`, `lib/session.ts`). En ese modo se ignoran las cabeceras `oai-authenticated-*` de Sites. Cada correo tiene su propio espacio.
- **IA:** Gemini mediante su endpoint compatible con OpenAI. Variables: `OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai`, `OPENAI_MODEL=gemini-3.5-flash-lite` y el secreto `OPENAI_API_KEY` (clave de Google AI Studio). Sin `OPENAI_BASE_URL` se usa OpenAI.
- **Base de datos:** D1 `content-machine` (id en `scripts/cloudflare-config.mjs`).

```bash
npx pnpm@11.25.0 install --frozen-lockfile
npx pnpm@11.25.0 build
node scripts/cloudflare-config.mjs   # genera dist/server/wrangler.deploy.json
W="node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js"
$W login
# Solo la primera vez en una base nueva:
$W d1 execute DB --remote --config dist/server/wrangler.deploy.json --file drizzle/0000_initial.sql
$W d1 execute DB --remote --config dist/server/wrangler.deploy.json --file drizzle/0001_content.sql
# Secretos (no van en Git):
$W secret put OPENAI_API_KEY --config dist/server/wrangler.deploy.json
$W secret put APP_PASSWORD   --config dist/server/wrangler.deploy.json
$W secret put SESSION_SECRET --config dist/server/wrangler.deploy.json
$W deploy --config dist/server/wrangler.deploy.json
```

**Nota (vinext 1.0.0-beta.5):** en el build de producción `next/link` y `router.push` no navegan (error `navigateClientSide is not a function`). Por eso se usa `components/content-machine/app-link.tsx` (enlace `<a>` normal) y `window.location.assign`. Probar siempre el build de producción (`pnpm start`), no solo `pnpm dev`.
