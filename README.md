# ReportaMX ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â TechNova

Plataforma de reportes ciudadanos de infraestructura urbana: baches, luminarias, cables sueltos, drenaje, fugas de agua y ÃƒÆ’Ã‚Â¡rboles caÃƒÆ’Ã‚Â­dos. El ciudadano reporta y da seguimiento; el staff atiende, asigna cuadrillas y cierra con evidencia; el enlace pÃƒÆ’Ã‚Âºblico muestra el avance de forma anonimizada.

> **Estado:** Proyecto completo y ejecutable (fases 1 a 5): autenticación, reportes, operación del staff, administración, mapa, encuesta y perfil.
>
> **VersiÃƒÆ’Ã‚Â³n publicada:** <https://reportamx-technova.vercel.app> Ã¢â‚¬â€ Vercel (Node.js) + Supabase (PostgreSQL y Storage).`n>
> **VersiÃƒÆ’Ã‚Â³n local:** sigue funcionando con MySQL 8 sin cambios; basta con no definir `DATABASE_URL`. Consulta [`docs/HANDOFF.md`](docs/HANDOFF.md) para el resumen de entrega.

---

## Stack

- **Backend:** Node.js 20+ con Express 5 (ESM).
- **Base de datos:** MySQL 8 local (`mysql2`) o PostgreSQL 16/Supabase (`pg`). Basta con definir `DATABASE_URL` para activar PostgreSQL.
- **Sesiones:** `express-session` con `express-mysql-session` en MySQL o `connect-pg-simple` en PostgreSQL; cookie `HttpOnly`, `SameSite=Lax`, sin JWT en `localStorage`.
- **ContraseÃƒÆ’Ã‚Â±as:** bcrypt (`bcryptjs`, costo 10).
- **Frontend:** HTML, CSS y JavaScript vanilla; sin framework ni build. Las pÃƒÆ’Ã‚Â¡ginas viven en `vistas/` y los recursos en `public/`.
- **Archivos:** `multer` en memoria, hasta 3 fotos JPG/PNG/WebP; en local se guardan en `uploads/` y en Vercel se suben a Supabase Storage. El navegador comprime las fotos antes de enviarlas.
- **Seguridad:** Helmet (CSP), verificaciÃƒÆ’Ã‚Â³n de `Origin` en mutaciones, lÃƒÆ’Ã‚Â­mites de intentos y validaciÃƒÆ’Ã‚Â³n en dos capas.

---

## Requisitos

- Node.js **20.19 o superior** (probado con Node 24).
- Para la versiÃƒÆ’Ã‚Â³n local: MySQL **8.0** encendido en `localhost:3306` y un usuario con permisos sobre `reportamx_db`.
- Para la versiÃƒÆ’Ã‚Â³n publicada: un proyecto de **Supabase** (PostgreSQL + Storage) y una cuenta de **Vercel**. No necesitas MySQL para ese modo.

### Crear el usuario de la aplicaciÃƒÆ’Ã‚Â³n

En MySQL Workbench o en la consola de MySQL, con un usuario administrador:

```sql
CREATE DATABASE IF NOT EXISTS reportamx_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'reportamx_web'@'localhost'
  IDENTIFIED BY 'CAMBIAR_POR_UNA_CONTRASEÃƒÆ’Ã¢â‚¬ËœA_LARGA';

GRANT ALL PRIVILEGES ON reportamx_db.* TO 'reportamx_web'@'localhost';
FLUSH PRIVILEGES;
```

> El proyecto **no** necesita la contraseÃƒÆ’Ã‚Â±a de `root` para funcionar. Usa un usuario dedicado y guarda su contraseÃƒÆ’Ã‚Â±a solo en `.env`.

---

## Puesta en marcha

```bash
# 1. Instalar dependencias
npm install

# 2. Crear el archivo de entorno
copy .env.example .env
# En macOS/Linux: cp .env.example .env

# 3. Editar .env
#    DB_USER=reportamx_web
#    DB_PASSWORD=la_contraseÃƒÆ’Ã‚Â±a_del_usuario
#    SESSION_SECRET=una_cadena_larga_y_aleatoria
#    AUTO_VERIFY_EMAIL=true   (modo demostraciÃƒÆ’Ã‚Â³n)

# 4. Crear la base, las tablas y las semillas
npm run db:init

# 5. Arrancar
npm run dev
# http://localhost:3000
```

`npm run db:init` es **destructivo**: elimina y vuelve a crear las tablas de `reportamx_db`.

### Generar `SESSION_SECRET`

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copia el resultado en `.env`. En producciÃƒÆ’Ã‚Â³n el servidor rechaza el secreto de ejemplo.

---

## Modo Supabase (PostgreSQL)

La app usa MySQL si no existe `DATABASE_URL`. Al definirla, cambia a PostgreSQL, las sesiones pasan a `connect-pg-simple` y las evidencias se suben a Supabase Storage.

1. Crea un proyecto en [supabase.com](https://supabase.com) y espera a que termine de aprovisionarse.
2. En **Project Settings ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Database**, copia la cadena de conexiÃƒÆ’Ã‚Â³n del **Session pooler** o **Transaction pooler**. Si usas el pooler de transacciones (puerto `6543`) para Vercel, usa el pooler de sesiÃƒÆ’Ã‚Â³n (puerto `5432`) para `db:init`.
3. En **Project Settings ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ API**, copia la **Project URL** y la **service_role key**. La service role key solo se usa en el servidor.
4. Crea un archivo `.env.supabase` (no se versiona) con:

```env
DATABASE_URL=postgresql://postgres.xxxx:CLAVE@aws-0-region.pooler.supabase.com:5432/postgres
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_BUCKET=evidencias
SESSION_SECRET=una-cadena-larga-y-aleatoria
APP_URL=http://localhost:3000
NODE_ENV=development
AUTO_VERIFY_EMAIL=true
MAX_UPLOAD_MB=2
```

5. Aplica el esquema y las semillas:

```bash
node --env-file=.env.supabase src/db/init.js
```

6. Crea el bucket pÃƒÆ’Ã‚Âºblico de evidencias:

```bash
node --env-file=.env.supabase scripts/setup-supabase.js
```

7. Para probar en local contra Supabase:

```bash
node --env-file=.env.supabase server.js
```

`db:init` tambiÃƒÆ’Ã‚Â©n es **destructivo** en PostgreSQL: elimina y vuelve a crear las tablas del esquema `public`.

---

## Mapa

El mapa pÃƒÆ’Ã‚Âºblico usa **MapLibre GL JS 5.9** con mosaicos vectoriales de **OpenFreeMap** (estilo Liberty), un mapa moderno parecido a Google Maps. No requiere clave de API ni cuenta de facturaciÃƒÆ’Ã‚Â³n; solo la atribuciÃƒÆ’Ã‚Â³n a OpenStreetMap y OpenFreeMap.

- `vistas/mapa.html` carga MapLibre desde `unpkg.com`.
- `public/js/mapa.js` dibuja los cÃƒÆ’Ã‚Â­rculos agregados por zona y aplica los filtros.
- Si MapLibre o los mosaicos no cargan, se muestra la vista esquemÃƒÆ’Ã‚Â¡tica SVG.
- El detalle del reporte enlaza a Google Maps con una URL pÃƒÆ’Ã‚Âºblica (`https://www.google.com/maps/search/?api=1&query=...`), que no usa API ni clave.

---

## Despliegue en Vercel

**URL de producciÃƒÆ’Ã‚Â³n:** <https://reportamx-technova.vercel.app>

Proyecto de Vercel `reportamx-technova` (equipo `josue-56d3`) conectado al proyecto de Supabase `ixgnrunkzkmwrzkbzjoo` (regiÃƒÆ’Ã‚Â³n `us-west-2`).

El proyecto se detecta como una app Express: `src/app.js` exporta la app por defecto (Vercel la toma como entrada) y `server.js` la reutiliza para arrancar en local. Las pÃƒÆ’Ã‚Â¡ginas de `vistas/` se incluyen en la funciÃƒÆ’Ã‚Â³n mediante `vercel.json`; los archivos de `public/` los sirve el CDN.

1. Inicia sesiÃƒÆ’Ã‚Â³n y vincula el proyecto:

```bash
npx vercel login
npx vercel link
```

2. Configura estas variables en **Vercel ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Project ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Settings ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ Environment Variables** (Production y Preview):

| Variable | Valor |
|---|---|
| `DATABASE_URL` | Cadena del **Transaction pooler** de Supabase (puerto `6543`). |
| `SESSION_SECRET` | Cadena larga y aleatoria; no reutilices la de desarrollo. |
| `SUPABASE_URL` | URL del proyecto de Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key; solo servidor. |
| `SUPABASE_BUCKET` | `evidencias`. |
| `NODE_ENV` | `production`. |
| `AUTO_VERIFY_EMAIL` | `true` mientras no haya envÃƒÆ’Ã‚Â­o real de correo. |
| `MAX_UPLOAD_MB` | `2` para no acercarte al lÃƒÆ’Ã‚Â­mite de cuerpo de Vercel. |

No definas `APP_URL` si usas el dominio `*.vercel.app`: la app toma `VERCEL_PROJECT_PRODUCTION_URL` o `VERCEL_URL`. Si usas un dominio propio, define `APP_URL=https://tudominio.com`.

3. Despliega:

```bash
npx vercel --prod
```

4. Comprueba `https://tu-proyecto.vercel.app/health`, inicia sesiÃƒÆ’Ã‚Â³n con las cuentas demo y sube un reporte con foto.

> Antes de desplegar, crea el bucket pÃƒÆ’Ã‚Âºblico `evidencias` en Supabase Storage con `npm run supabase:setup` y carga los datos demo con `npm run db:init` usando el **Session pooler** (puerto `5432`).

> Vercel limita el cuerpo de la peticiÃƒÆ’Ã‚Â³n a ~4.5 MB y no conserva archivos en disco. El navegador comprime las fotos y el servidor las sube a Supabase Storage; por eso `MAX_UPLOAD_MB=2` es suficiente.

> El endpoint `/api/auth/demo` estÃƒÆ’Ã‚Â¡ deshabilitado con `NODE_ENV=production`, asÃƒÆ’Ã‚Â­ que la pantalla de login publicada no muestra los botones de autocompletar.

---

## Usuarios demo

Se crean con `npm run db:init`. Solo para desarrollo:

| Rol | Correo | ContraseÃƒÆ’Ã‚Â±a |
|---|---|---|
| Ciudadano | `ciudadano@technova.mx` | `Demo#2026` |
| Supervisor | `supervisor@technova.mx` | `Demo#2026` |
| Admin | `admin@technova.mx` | `Demo#2026` |

La pantalla de login muestra botones para autocompletar estas cuentas cuando `NODE_ENV` no es `production`.

`npm run db:init` tambiÃƒÆ’Ã‚Â©n carga **8 reportes de ejemplo** con distintos estatus, cuadrillas, historial, evidencias y encuestas para probar la bandeja, las mÃƒÆ’Ã‚Â©tricas y las notificaciones sin capturar datos a mano.

---

## Scripts

| Comando | QuÃƒÆ’Ã‚Â© hace |
|---|---|
| `npm run dev` | Servidor con recarga automÃƒÆ’Ã‚Â¡tica (`node --watch`). |
| `npm start` | Servidor sin recarga. |
| `npm run db:init` | Crea la base, aplica `schema.sql` (MySQL) o `schema.postgres.sql` (PostgreSQL) y carga las semillas. **Destructivo.** |
| `npm run db:seed` | Vuelve a cargar categorÃƒÆ’Ã‚Â­as, cuadrillas y usuarios demo sin recrear tablas. |
| `npm run db:pg:local` | Levanta un PostgreSQL 16 embebido (PGlite) en el puerto `55432` para probar el modo PostgreSQL sin instalar nada. |
| `npm run supabase:setup` | Crea el bucket pÃƒÆ’Ã‚Âºblico `evidencias` en Supabase Storage. |

## Estructura

```text
TechNovaProyectoWeb/
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ docs/                     DocumentaciÃƒÆ’Ã‚Â³n y contrato OpenAPI
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ openapi.yaml          Contrato de la API (fuente de verdad)
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ PLAN_PROYECTO.md      Arquitectura, modelo de datos y fases
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ PANTALLAS_Y_FLUJOS.md EspecificaciÃƒÆ’Ã‚Â³n de las 15 pantallas
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ HANDOFF.md            Estado y cÃƒÆ’Ã‚Â³mo retomar
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ ...
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ vistas/                   PÃƒÆ’Ã‚Â¡ginas HTML (protegidas por Express)
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ index.html            Landing pÃƒÆ’Ã‚Âºblica
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ login.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ registro.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ verificar.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ app.html              Panel autenticado con datos reales
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reporte-nuevo.html    Formulario de reporte con fotos y mapa
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ mis-reportes.html     Listado, filtros, compartir y cancelar
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reporte.html          Detalle, operaciÃƒÆ’Ã‚Â³n del staff, evidencias e historial
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ seguimiento.html      Enlace pÃƒÆ’Ã‚Âºblico anonimizado
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ admin.html            Bandeja operativa del staff
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ admin-usuarios.html   AdministraciÃƒÆ’Ã‚Â³n de cuentas
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ admin-metricas.html   MÃƒÆ’Ã‚Â©tricas, categorÃƒÆ’Ã‚Â­as y permisos
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ notificaciones.html   Avisos del usuario
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ mapa.html             Mapa pÃƒÆ’Ã‚Âºblico MapLibre/OpenFreeMap con fallback
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ encuesta.html         Encuesta de satisfacciÃƒÆ’Ã‚Â³n
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ perfil.html           Datos, contraseÃƒÆ’Ã‚Â±a y descarga
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ 404.html
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ public/                   Recursos estÃƒÆ’Ã‚Â¡ticos servidos por el CDN
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ css/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ js/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ img/
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ src/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ app.js                Express, Helmet, sesiÃƒÆ’Ã‚Â³n, rutas y estÃƒÆ’Ã‚Â¡ticos
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ config/               Entorno, pool MySQL/PostgreSQL y almacÃƒÆ’Ã‚Â©n de sesiones
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ controllers/          AutenticaciÃƒÆ’Ã‚Â³n, categorÃƒÆ’Ã‚Â­as, reportes y pÃƒÆ’Ã‚Âºblico
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ db/                   Esquemas MySQL/PostgreSQL, inicializaciÃƒÆ’Ã‚Â³n y semillas
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ middleware/           SesiÃƒÆ’Ã‚Â³n, roles, errores, lÃƒÆ’Ã‚Â­mites, CSRF y subidas
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ models/               Consultas de usuarios, tokens, categorÃƒÆ’Ã‚Â­as y reportes
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ routes/               Rutas de la API
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ utils/                Respuestas, errores, tokens, validaciÃƒÆ’Ã‚Â³n y archivos
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ server.js                 Exporta la app para Vercel y arranca en local
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ vercel.json               Incluye vistas/ en la funciÃƒÆ’Ã‚Â³n de Vercel
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ .env.example
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ package.json
```

---

## API implementada (Fases 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“2)

Todas las respuestas de ÃƒÆ’Ã‚Â©xito usan `{ ok: true, data: {...} }`; los errores usan `{ ok: false, error: { codigo, mensaje, detalles } }`.

| MÃƒÆ’Ã‚Â©todo | Ruta | DescripciÃƒÆ’Ã‚Â³n |
|---|---|---|
| `GET` | `/health` | Estado del servicio y de la base. |
| `POST` | `/api/auth/registro` | Crea una cuenta ciudadana. |
| `POST` | `/api/auth/login` | Inicia sesiÃƒÆ’Ã‚Â³n y crea la sesiÃƒÆ’Ã‚Â³n del servidor. |
| `POST` | `/api/auth/logout` | Destruye la sesiÃƒÆ’Ã‚Â³n. |
| `GET` | `/api/auth/me` | Devuelve el usuario autenticado. |
| `POST` | `/api/auth/verificar-correo` | Activa la cuenta con un token de 24 h. |
| `POST` | `/api/auth/reenviar-verificacion` | ReenvÃƒÆ’Ã‚Â­a el enlace de verificaciÃƒÆ’Ã‚Â³n. |
| `GET` | `/api/auth/demo` | Cuentas de prueba; **solo desarrollo**. |
| `GET` | `/api/categorias` | CategorÃƒÆ’Ã‚Â­as activas para el formulario. |
| `POST` | `/api/reportes` | Crea un reporte con hasta 3 fotos; detecta duplicados. |
| `GET` | `/api/reportes/mios` | Lista paginada con filtros por estatus y bÃƒÆ’Ã‚Âºsqueda. |
| `GET` | `/api/reportes/mios/estadisticas` | Conteos por estatus del ciudadano. |
| `GET` | `/api/reportes/:id` | Detalle con evidencias e historial; dueÃƒÆ’Ã‚Â±o o staff. |
| `GET` | `/api/reportes/:id/historial` | LÃƒÆ’Ã‚Â­nea de tiempo del reporte. |
| `GET` | `/api/reportes/:id/enlace` | Token y URL pÃƒÆ’Ã‚Âºblica de seguimiento. |
| `POST` | `/api/reportes/:id/confirmar` | Un vecino confirma que tambiÃƒÆ’Ã‚Â©n le afecta. |
| `POST` | `/api/reportes/:id/cancelar` | Cancela un reporte abierto con motivo. |
| `GET` | `/api/publico/reportes/:token` | Seguimiento anonimizado sin coordenadas. |
| `GET` | `/api/reportes` | Bandeja global con filtros y prioridad; staff. |
| `PATCH` | `/api/reportes/:id/estatus` | Cambia el estatus con justificaciÃƒÆ’Ã‚Â³n y notifica. |
| `PATCH` | `/api/reportes/:id/asignar` | Asigna una cuadrilla activa. |
| `PATCH` | `/api/reportes/:id/categoria` | Reclasifica y recalcula el plazo. |
| `PATCH` | `/api/reportes/:id/prioridad` | Ajusta la prioridad manual (0 = automÃƒÆ’Ã‚Â¡tica). |
| `POST` | `/api/reportes/:id/evidencias` | Evidencia ciudadana o de cierre con fotos. |
| `GET` | `/api/cuadrillas` | CatÃƒÆ’Ã‚Â¡logo operativo; staff. |
| `PUT` | `/api/categorias/:id` | Actualiza el tiempo mÃƒÆ’Ã‚Â¡ximo; admin. |
| `GET` | `/api/admin/usuarios` | Lista y filtra cuentas; admin. |
| `PATCH` | `/api/admin/usuarios/:id/rol` | Cambia el rol; admin. |
| `PATCH` | `/api/admin/usuarios/:id/estado` | Activa o suspende; admin. |
| `DELETE` | `/api/admin/usuarios/:id` | Baja lÃƒÆ’Ã‚Â³gica; admin. |
| `GET` | `/api/admin/metricas` | Totales, categorÃƒÆ’Ã‚Â­as, colonias y vencidos. |
| `GET` | `/api/admin/encuestas/metricas` | SatisfacciÃƒÆ’Ã‚Â³n y distribuciÃƒÆ’Ã‚Â³n 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“5. |
| `GET`/`PUT` | `/api/admin/permisos` | Matriz de permisos por rol y mÃƒÆ’Ã‚Â³dulo. |
| `GET` | `/api/notificaciones` | Avisos del usuario y contador sin leer. |
| `PATCH` | `/api/notificaciones/:id/leida` | Marca una notificaciÃƒÆ’Ã‚Â³n como leÃƒÆ’Ã‚Â­da. |
| `PATCH` | `/api/notificaciones/leidas` | Marca todas como leÃƒÆ’Ã‚Â­das. |
| `GET` | `/api/publico/estadisticas` | Totales pÃƒÆ’Ã‚Âºblicos para la landing. |
| `GET` | `/api/publico/mapa-calor` | Celdas agregadas por zona; sin reportes individuales. |
| `GET` | `/api/reportes/cercanos` | Reportes activos en un radio, sin coordenadas exactas. |
| `POST` | `/api/reportes/:id/encuesta` | Encuesta 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“5 del dueÃƒÆ’Ã‚Â±o sobre un reporte resuelto. |
| `POST` | `/api/auth/cambiar-password` | Cambio de contraseÃƒÆ’Ã‚Â±a con la contraseÃƒÆ’Ã‚Â±a actual. |

### Reglas de reportes

- Folio legible `RMX-000042` y token pÃƒÆ’Ã‚Âºblico UUID v4.
- LÃƒÆ’Ã‚Â­mite diario configurable (`MAX_REPORTES_DIA=5`).
- Duplicado si hay un reporte abierto de la misma categorÃƒÆ’Ã‚Â­a a menos de `RADIO_DUPLICADO_M=30` metros; se puede forzar con `forzar=true`.
- Fotos: hasta `MAX_FOTOS=3`, JPG/PNG/WebP, `MAX_UPLOAD_MB=5` por archivo; se valida la firma real del archivo.
- Prioridad calculada al consultar: riesgo + antigÃƒÆ’Ã‚Â¼edad + confirmaciones + vencimiento. Un valor manual del 1 al 10 la reemplaza.
- El enlace pÃƒÆ’Ã‚Âºblico oculta nombre, correo, id y coordenadas exactas.

### OperaciÃƒÆ’Ã‚Â³n del staff

- MÃƒÆ’Ã‚Â¡quina de estados: `abierto ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ en_proceso ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ resuelto`; cualquier estado activo puede pasar a `cancelado`.
- `resuelto` y `cancelado` son terminales; cada cambio exige un comentario de 3ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1000 caracteres.
- Para marcar `resuelto` debe existir al menos una evidencia de cierre.
- AsignaciÃƒÆ’Ã‚Â³n, reclasificaciÃƒÆ’Ã‚Â³n, prioridad y evidencia dejan rastro en el historial y generan notificaciones cuando corresponde.
- El rol admin siempre conserva todos los permisos; los cambios de rol o suspensiÃƒÆ’Ã‚Â³n surten efecto en la siguiente peticiÃƒÆ’Ã‚Â³n.
- Las acciones administrativas se registran en `auditoria_admin`.
- El mapa pÃƒÆ’Ã‚Âºblico usa MapLibre GL JS + OpenFreeMap; si el CDN o los mosaicos no cargan, cae a una vista SVG esquemÃƒÆ’Ã‚Â¡tica.
- Las celdas del mapa redondean las coordenadas a 2 decimales y excluyen reportes cancelados; nunca muestran un reporte individual.
- La encuesta solo estÃƒÆ’Ã‚Â¡ disponible para el dueÃƒÆ’Ã‚Â±o de un reporte resuelto y no se puede repetir.
- El perfil permite cambiar la contraseÃƒÆ’Ã‚Â±a y descargar los datos de la cuenta en JSON.

El contrato completo, con esquemas y cÃƒÆ’Ã‚Â³digos de error, estÃƒÆ’Ã‚Â¡ en [`docs/openapi.yaml`](docs/openapi.yaml).

### VerificaciÃƒÆ’Ã‚Â³n de correo en desarrollo

Con `AUTO_VERIFY_EMAIL=true` la cuenta se activa al registrarse. Si se cambia a `false`, el enlace de verificaciÃƒÆ’Ã‚Â³n se imprime en la consola del servidor; no hay envÃƒÆ’Ã‚Â­o real de correo todavÃƒÆ’Ã‚Â­a. En producciÃƒÆ’Ã‚Â³n el enlace **no** se imprime.

---

## Seguridad implementada

- SesiÃƒÆ’Ã‚Â³n en servidor almacenada en MySQL o PostgreSQL; la cookie es `HttpOnly`, `SameSite=Lax` y `Secure` en producciÃƒÆ’Ã‚Â³n.
- RegeneraciÃƒÆ’Ã‚Â³n del ID de sesiÃƒÆ’Ã‚Â³n al iniciar sesiÃƒÆ’Ã‚Â³n.
- ContraseÃƒÆ’Ã‚Â±as con bcrypt y polÃƒÆ’Ã‚Â­tica de 8ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“128 caracteres, mayÃƒÆ’Ã‚Âºscula, minÃƒÆ’Ã‚Âºscula, nÃƒÆ’Ã‚Âºmero y sÃƒÆ’Ã‚Â­mbolo (mÃƒÆ’Ã‚Â¡ximo 72 bytes).
- Tokens de verificaciÃƒÆ’Ã‚Â³n de correo de un solo uso; solo se guarda su hash SHA-256.
- LÃƒÆ’Ã‚Â­mite de intentos: 8 inicios de sesiÃƒÆ’Ã‚Â³n fallidos/15 min, 10 registros/h, 5 reenvÃƒÆ’Ã‚Â­os de verificaciÃƒÆ’Ã‚Â³n/h y 20 verificaciones/15 min por IP.
- VerificaciÃƒÆ’Ã‚Â³n de `Origin` en `POST`, `PUT`, `PATCH` y `DELETE`.
- Helmet con CSP, sin `X-Powered-By`.
- El servidor valida rol y sesiÃƒÆ’Ã‚Â³n; el menÃƒÆ’Ã‚Âº solo oculta lo que el backend protege.
- La respuesta de reenvÃƒÆ’Ã‚Â­o no revela si el correo existe.
- Subidas limitadas por cantidad, tamaÃƒÆ’Ã‚Â±o y tipo declarado; ademÃƒÆ’Ã‚Â¡s se comprueba la firma binaria (JPG/PNG/WebP) y se guardan con nombre UUID.
- En local, `/uploads` sirve archivos sin listar directorios, con `X-Content-Type-Options: nosniff`; en Vercel las evidencias viven en Supabase Storage.
- El navegador comprime las fotos antes de enviarlas para respetar el lÃƒÆ’Ã‚Â­mite de cuerpo de Vercel.
- Los reportes y su detalle se filtran por dueÃƒÆ’Ã‚Â±o o rol staff; el enlace pÃƒÆ’Ã‚Âºblico no expone datos personales ni ubicaciÃƒÆ’Ã‚Â³n exacta.
- La sesiÃƒÆ’Ã‚Â³n refresca el usuario en cada peticiÃƒÆ’Ã‚Â³n: un cambio de rol o una suspensiÃƒÆ’Ã‚Â³n aplica de inmediato.
- La matriz de permisos se valida en el servidor para los mÃƒÆ’Ã‚Â³dulos de staff y administraciÃƒÆ’Ã‚Â³n.
- Las acciones administrativas quedan auditadas en `auditoria_admin`.
- La CSP permite MapLibre desde `unpkg.com`, los mosaicos de OpenFreeMap y las imÃƒÆ’Ã‚Â¡genes pÃƒÆ’Ã‚Âºblicas de Supabase; el resto sigue restringido al mismo origen.
- El mapa y la API de cercanos no exponen coordenadas exactas, direcciÃƒÆ’Ã‚Â³n ni identidad.

---

### Accesibilidad y responsive

Se revisaron las pantallas pÃƒÆ’Ã‚Âºblicas, de ciudadano y de staff con comprobaciones de DOM:

- 0 controles sin etiqueta accesible.
- 0 imÃƒÆ’Ã‚Â¡genes sin `alt`.
- 0 botones sin texto o `aria-label`.
- 1 solo `h1` por pantalla.
- Sin desbordamiento horizontal a 320 px en landing, mapa, panel y formularios.
- Los formularios usan `label`, mensajes de error asociados y estados de foco visibles.

---

## Limitaciones conocidas (Fases 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“5)

- No hay envÃƒÆ’Ã‚Â­o real de correo (SMTP): los enlaces se imprimen en consola en desarrollo.
- El mapa depende de MapLibre y de los mosaicos de OpenFreeMap; sin internet se muestra el fallback SVG, pero no hay mapas offline completos.
- La agregaciÃƒÆ’Ã‚Â³n del mapa usa una cuadrÃƒÆ’Ã‚Â­cula de 2 decimales para el MVP; en producciÃƒÆ’Ã‚Â³n conviene una celda configurable y un mÃƒÆ’Ã‚Â­nimo de reportes por celda.
- La verificaciÃƒÆ’Ã‚Â³n de `Origin` es una defensa CSRF bÃƒÆ’Ã‚Â¡sica; no hay token CSRF por formulario.
- El cambio de contraseÃƒÆ’Ã‚Â±a no invalida sesiones abiertas en otros dispositivos (mejora prevista).
- El contador de notificaciones se actualiza al cargar cada pÃƒÆ’Ã‚Â¡gina; no hay WebSocket ni notificaciones en tiempo real.
- En local los archivos se guardan en disco; en Vercel se usa Supabase Storage. El plan gratuito de Supabase tiene lÃƒÆ’Ã‚Â­mites de almacenamiento y transferencia.
- Vercel limita el cuerpo de cada peticiÃƒÆ’Ã‚Â³n a ~4.5 MB; por eso las fotos se comprimen en el navegador y se recomienda `MAX_UPLOAD_MB=2`.
- Las funciones de Vercel no mantienen estado en disco: no subas evidencias a `uploads/` en producciÃƒÆ’Ã‚Â³n.
- La descarga de datos incluye el perfil y hasta 100 reportes del ciudadano; no es un export completo de todas las tablas.
- La colecciÃƒÆ’Ã‚Â³n Postman requiere **Postman CLI**; si no estÃƒÆ’Ã‚Â¡ disponible, el contrato sigue siendo ejecutable desde Postman Desktop o con `docs/openapi.yaml`.
- El wrapper de Postman limpia datos con SQL directo porque la API no tiene endpoints de borrado; en producciÃƒÆ’Ã‚Â³n esa limpieza no debe exponerse al pÃƒÆ’Ã‚Âºblico.

---

## DocumentaciÃƒÆ’Ã‚Â³n

- [`docs/README.md`](docs/README.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ÃƒÆ’Ã‚Â­ndice y estado.
- [`docs/PLAN_PROYECTO.md`](docs/PLAN_PROYECTO.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â arquitectura, modelo de datos y fases.
- [`docs/PANTALLAS_Y_FLUJOS.md`](docs/PANTALLAS_Y_FLUJOS.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â las 15 pantallas.
- [`COMO_PROBAR.md`](COMO_PROBAR.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â cÃƒÆ’Ã‚Â³mo entregar el proyecto y probarlo en otro equipo o red.
- [`docs/HANDOFF.md`](docs/HANDOFF.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â cÃƒÆ’Ã‚Â³mo retomar el proyecto y estado de entrega.
- [`docs/GUION_DEMO.md`](docs/GUION_DEMO.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â guion de demostraciÃƒÆ’Ã‚Â³n.
- [`docs/REVISION_ENTREGABLES_EQUIPO.md`](docs/REVISION_ENTREGABLES_EQUIPO.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â revisiÃƒÆ’Ã‚Â³n de los entregables del equipo.

---

**Equipo TechNova** Ãƒâ€šÃ‚Â· Proyecto acadÃƒÆ’Ã‚Â©mico Ãƒâ€šÃ‚Â· 2026
