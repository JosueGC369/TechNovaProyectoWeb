# Handoff ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â cÃƒÆ’Ã‚Â³mo retomar este proyecto en otro chat

> Cada chat es una sesiÃƒÆ’Ã‚Â³n con su propio contexto. Si abres una conversaciÃƒÆ’Ã‚Â³n nueva, el agente **no recordarÃƒÆ’Ã‚Â¡ este chat**; leerÃƒÆ’Ã‚Â¡ este archivo y los documentos enlazados para reconstruir el estado.

**Fecha de corte:** 26 de noviembre de 2026
**Carpeta del proyecto:** `C:\Users\conse\OneDrive\Escritorio\TechNovaProyectoWeb`

---

## 1. QuÃƒÆ’Ã‚Â© se estÃƒÆ’Ã‚Â¡ construyendo

**TechNova** es el equipo autor de **ReportaMX**, una plataforma de reportes ciudadanos de infraestructura urbana:

- Baches, luminarias, cables sueltos, drenaje, fugas de agua y ÃƒÆ’Ã‚Â¡rboles caÃƒÆ’Ã‚Â­dos.
- El ciudadano reporta, da seguimiento y califica.
- El staff (supervisor y admin) atiende, asigna y cierra con evidencia.
- La cuadrilla es un catÃƒÆ’Ã‚Â¡logo operativo: no inicia sesiÃƒÆ’Ã‚Â³n; el supervisor registra sus avances.
- Hay un enlace pÃƒÆ’Ã‚Âºblico anonimizado para transparencia.

El proyecto se construye desde cero en `TechNovaProyectoWeb`, usando como base teÃƒÆ’Ã‚Â³rica el portafolio `2026-PW-GuerreroCatilloJosue` y como referencia de dominio `TechNovacoding`.

---

## 2. Estado

| ÃƒÆ’Ã‚Ârea | Estado |
|---|---|
| AnÃƒÆ’Ã‚Â¡lisis de la referencia `TechNovacoding` | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Terminado |
| Producto, roles y modelo de datos | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Terminado |
| Contrato OpenAPI | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Terminado y actualizado |
| EspecificaciÃƒÆ’Ã‚Â³n de 15 pantallas | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Terminado |
| Plan de pruebas | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Terminado |
| Stack, alcance, mapa y MySQL | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Confirmados |
| **Port a PostgreSQL/Supabase** | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Validado con PostgreSQL 16 (PGlite) y Supabase real** |
| **Despliegue en Vercel** | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Publicado en <https://reportamx-technova.vercel.app>** |
| **Fase 1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â FundaciÃƒÆ’Ã‚Â³n y autenticaciÃƒÆ’Ã‚Â³n** | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Terminada y probada** |
| **Fase 2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Reportes ciudadanos** | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Terminada y probada** |
| **Fase 3 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â OperaciÃƒÆ’Ã‚Â³n del staff** | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Terminada y probada** |
| **Fase 4 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Transparencia y participaciÃƒÆ’Ã‚Â³n** | ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Terminada y probada** |

---

## 3. Decisiones tomadas

1. **Producto:** ReportaMX, no una landing genÃƒÆ’Ã‚Â©rica.
2. **Carpeta:** `C:\Users\conse\OneDrive\Escritorio\TechNovaProyectoWeb`.
3. **Idioma:** espaÃƒÆ’Ã‚Â±ol en documentaciÃƒÆ’Ã‚Â³n, interfaz, mensajes y nombres visibles.
4. **Stack:** Express 5 + MySQL 8 local o PostgreSQL 16/Supabase + HTML/CSS/JS vanilla, sin build.
5. **Alcance:** MVP completo por fases; cada fase deja una app ejecutable.
7. **Seguridad:** sesiÃƒÆ’Ã‚Â³n en servidor con cookie `HttpOnly`, no JWT en `localStorage`.
8. **Roles:** 3 con cuenta (`ciudadano`, `supervisor`, `admin`). La cuadrilla es un catÃƒÆ’Ã‚Â¡logo sin login; el supervisor opera en su nombre.
9. **Base de datos:** MySQL nativo en local y PostgreSQL/Supabase en producciÃƒÆ’Ã‚Â³n. `BasedeDtos.sql` como base, completado con folio, token pÃƒÆ’Ã‚Âºblico, prioridad, asignaciones, notificaciones, tokens de cuenta y sesiones. El esquema PostgreSQL replica las 14 tablas.
10. **Mapa:** MapLibre + OpenFreeMap con fallback SVG (Fase 4).
11. **Fotos:** `multer` en memoria, hasta 3 imÃƒÆ’Ã‚Â¡genes JPG/PNG/WebP, con validaciÃƒÆ’Ã‚Â³n de firma real. En local se guardan en `uploads/`; en Vercel se suben a Supabase Storage y el navegador las comprime antes de enviarlas.
12. **Correo:** modo desarrollo por consola; SMTP real queda como mejora.

---

## 4. Lo que ya existe

### Backend

- `server.js` exporta la app para Vercel y, fuera de Vercel, arranca el servidor con apagado ordenado.
- `src/app.js`: Helmet + CSP, JSON, sesiÃƒÆ’Ã‚Â³n, verificaciÃƒÆ’Ã‚Â³n de `Origin`, rutas, pÃƒÆ’Ã‚Â¡ginas de `vistas/`, estÃƒÆ’Ã‚Â¡ticos de `public/` y 404.
- `src/config/`: `env.js` (modo local/PostgreSQL), `db.js` (pool y transacciones para ambos motores), `session.js` (almacÃƒÆ’Ã‚Â©n MySQL o PostgreSQL), `supabase.js` (Storage) y `permisos.js`.
- `src/db/`: `schema.sql` y `schema.postgres.sql` (14 tablas cada uno), `init.js` (aplica el esquema segÃƒÆ’Ã‚Âºn el motor) y `seed.js`.
- `src/middleware/`: `auth.js` (`requiereSesion`, `requiereRol`, refresco de usuario), `permisos.js`, `errores.js`, `seguridad.js`, `limites.js` y `upload.js`.
- `src/models/`: usuarios, tokens, categorÃƒÆ’Ã‚Â­as, reportes, cuadrillas, notificaciones, permisos y administraciÃƒÆ’Ã‚Â³n.
- `src/controllers/`: auth, categorÃƒÆ’Ã‚Â­as, reportes, pÃƒÆ’Ã‚Âºblico, cuadrillas, notificaciones y administraciÃƒÆ’Ã‚Â³n.
- `src/routes/`: `/health`, `/api/auth/*`, `/api/categorias`, `/api/cuadrillas`, `/api/reportes/*`, `/api/publico/*`, `/api/notificaciones/*`, `/api/admin/*` y 404 JSON.
- `src/models/publico.model.js`: estadÃƒÆ’Ã‚Â­sticas, mapa de calor y reportes cercanos.
- `src/utils/`: respuestas, errores, tokens, validaciÃƒÆ’Ã‚Â³n, `validacion-reportes.js`, `validacion-admin.js`, etiquetas y archivos (disco local o Supabase Storage).
- `uploads/`: evidencias locales servidas en `/uploads`; `.gitignore` las excluye.
- `vercel.json`: incluye `vistas/**` en la funciÃƒÆ’Ã‚Â³n de Vercel.

### Frontend

- `vistas/index.html`: landing pÃƒÆ’Ã‚Âºblica con categorÃƒÆ’Ã‚Â­as, pasos y transparencia.
- `vistas/login.html`: login con cuentas demo y ojo para mostrar contraseÃƒÆ’Ã‚Â±a.
- `vistas/registro.html`: registro con requisitos de contraseÃƒÆ’Ã‚Â±a en vivo.
- `vistas/verificar.html`.
- `vistas/app.html`: panel autenticado con mÃƒÆ’Ã‚Â©tricas y actividad reales.
- `vistas/reporte-nuevo.html`: formulario con geolocalizaciÃƒÆ’Ã‚Â³n, fotos, duplicados y ÃƒÆ’Ã‚Â©xito.
- `vistas/mis-reportes.html`: filtros, paginaciÃƒÆ’Ã‚Â³n, compartir y cancelaciÃƒÆ’Ã‚Â³n con motivo.
- `vistas/reporte.html`: detalle, operaciÃƒÆ’Ã‚Â³n del staff, ubicaciÃƒÆ’Ã‚Â³n, evidencias, historial y cancelaciÃƒÆ’Ã‚Â³n.
- `vistas/seguimiento.html`: enlace pÃƒÆ’Ã‚Âºblico anonimizado por token.
- `vistas/admin.html`: bandeja operativa con mÃƒÆ’Ã‚Â©tricas, filtros, prioridad y paginaciÃƒÆ’Ã‚Â³n.
- `vistas/admin-usuarios.html`: cuentas, roles, estados y baja lÃƒÆ’Ã‚Â³gica.
- `vistas/admin-metricas.html`: mÃƒÆ’Ã‚Â©tricas y categorÃƒÆ’Ã‚Â­as editables.
- `vistas/notificaciones.html`: avisos, filtro y marcado de leÃƒÆ’Ã‚Â­das.
- `vistas/mapa.html`: mapa pÃƒÆ’Ã‚Âºblico MapLibre/OpenFreeMap con fallback SVG y bÃƒÆ’Ã‚Âºsqueda cercana.
- `vistas/encuesta.html`: encuesta 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“5 con estrellas accesibles.
- `vistas/perfil.html`: datos, cambio de contraseÃƒÆ’Ã‚Â±a y descarga JSON.
- `vistas/404.html`.
- `public/css/base.css`, `public/css/app.css`.
- `public/js/api.js`, `ui.js`, `panel.js`, `sidebar.js`, `reportes-ui.js`, `landing.js`, `login.js`, `registro.js`, `verificar.js`, `app.js`, `reporte-nuevo.js`, `mis-reportes.js`, `reporte.js`, `seguimiento.js`, `admin.js`, `admin-usuarios.js`, `admin-metricas.js`, `notificaciones.js`, `mapa.js`, `encuesta.js`, `perfil.js`.

### Base de datos

14 tablas: `usuarios`, `cuadrillas`, `categorias`, `reportes`, `evidencias`, `historial`, `confirmaciones`, `encuestas`, `notificaciones`, `notas`, `tokens_cuenta`, `permisos`, `auditoria_admin` y `sesiones`.

Hay dos esquemas equivalentes: `src/db/schema.sql` (MySQL) y `src/db/schema.postgres.sql` (PostgreSQL/Supabase). `db:init` elige uno segÃƒÆ’Ã‚Âºn `DATABASE_URL`.

Semillas: 6 categorÃƒÆ’Ã‚Â­as, 2 cuadrillas, 3 usuarios demo, 18 permisos y 8 reportes de ejemplo con historial, evidencias, encuestas y notificaciones.

## 5. CÃƒÆ’Ã‚Â³mo se ejecuta

```bash
npm install
copy .env.example .env
# editar DB_USER, DB_PASSWORD y SESSION_SECRET
npm run db:init
npm run dev
# http://localhost:3000
```

`npm run db:init` **reinicia** la base: elimina y vuelve a crear las tablas.

### Modo Supabase/Vercel

- Proyecto Supabase: `ixgnrunkzkmwrzkbzjoo` (`https://ixgnrunkzkmwrzkbzjoo.supabase.co`, `us-west-2`).
- Proyecto Vercel: `reportamx-technova` ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ <https://reportamx-technova.vercel.app>.
- `DATABASE_URL` en Vercel usa el **Transaction pooler** (`...pooler.supabase.com:6543`); `db:init` se ejecuta con el **Session pooler** (`:5432`).
- Variables en Vercel: `DATABASE_URL`, `SESSION_SECRET`, `NODE_ENV=production`, `AUTO_VERIFY_EMAIL=true`, `MAX_UPLOAD_MB=2`, `SUPABASE_BUCKET=evidencias`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
- `src/app.js` exporta la app por defecto porque Vercel la detecta como entrada; `server.js` solo arranca el puerto fuera de Vercel.
- El cuerpo de la peticiÃƒÆ’Ã‚Â³n en Vercel se corta a ~4.5 MB; por eso las fotos se comprimen en el navegador y `MAX_UPLOAD_MB=2`.

```bash
# cargar datos demo en Supabase
node --env-file=.env.supabase src/db/init.js
node --env-file=.env.supabase scripts/limpiar-bucket.js

# publicar
npx vercel --prod --yes
```

Variables nuevas de la Fase 2 (con sus valores por defecto):

```env
UPLOAD_DIR=./uploads
MAX_UPLOAD_MB=5
MAX_FOTOS=3
MAX_REPORTES_DIA=5
RADIO_DUPLICADO_M=30
```

### Usuario de MySQL

La app usa un usuario dedicado, no `root`:

```sql
CREATE DATABASE IF NOT EXISTS reportamx_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'reportamx_web'@'localhost'
  IDENTIFIED BY 'CAMBIAR_POR_UNA_CONTRASEÃƒÆ’Ã¢â‚¬ËœA_LARGA';

GRANT ALL PRIVILEGES ON reportamx_db.* TO 'reportamx_web'@'localhost';
FLUSH PRIVILEGES;
```

La contraseÃƒÆ’Ã‚Â±a de `root` **no** estÃƒÆ’Ã‚Â¡ guardada en el proyecto ni en `.env`; solo se usÃƒÆ’Ã‚Â³ una vez para crear `reportamx_web`.

### Usuarios demo

| Rol | Correo | ContraseÃƒÆ’Ã‚Â±a |
|---|---|---|
| Ciudadano | `ciudadano@technova.mx` | `Demo#2026` |
| Supervisor | `supervisor@technova.mx` | `Demo#2026` |
| Admin | `admin@technova.mx` | `Demo#2026` |

---

## 7. Hallazgos que no se deben perder

1. **La referencia usa JWT en `localStorage`.** El proyecto nuevo usa sesiÃƒÆ’Ã‚Â³n de servidor y cookie `HttpOnly`.
2. **La operaciÃƒÆ’Ã‚Â³n del staff usa `window.prompt`/`confirm`.** El proyecto nuevo debe usar formularios accesibles.
3. **La columna `prioridad` existe pero la referencia no la actualiza.** Hay que calcularla (fÃƒÆ’Ã‚Â³rmula en `PLAN_PROYECTO.md`, secciÃƒÆ’Ã‚Â³n 4.2).
4. **`notas_reporte` guarda asignaciones y reclasificaciones, pero la UI no las muestra.** Unificar historial + notas en una lÃƒÆ’Ã‚Â­nea de tiempo.
5. **El registro de la referencia exige SMTP y devuelve `503` si no hay correo.** AquÃƒÆ’Ã‚Â­ el enlace se imprime en consola en desarrollo.
6. **El endpoint pÃƒÆ’Ã‚Âºblico debe ocultar identidad y coordenadas exactas.**
7. **La referencia inyecta el shell con `innerHTML`.** AquÃƒÆ’Ã‚Â­ el HTML es estÃƒÆ’Ã‚Â¡tico y los datos se insertan con `textContent`.
9. **Los entregables del equipo no coinciden entre sÃƒÆ’Ã‚Â­.** La revisiÃƒÆ’Ã‚Â³n estÃƒÆ’Ã‚Â¡ en `docs/REVISION_ENTREGABLES_EQUIPO.md`.
10. **El contrato manda sobre la UI.** La cancelaciÃƒÆ’Ã‚Â³n usa `comentario_justificacion` (3ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“1000 caracteres), no un `motivo` libre.
11. **Los duplicados no se crean en silencio.** El servidor responde `409 POSSIBLE_DUPLICATE` con candidatos y el ciudadano decide confirmar o forzar.
12. **El enlace pÃƒÆ’Ã‚Âºblico es parte de la privacidad.** `seguimiento.html` solo consume `/api/publico/reportes/:token` y no recibe coordenadas ni identidad.
13. **La sesiÃƒÆ’Ã‚Â³n se refresca en cada peticiÃƒÆ’Ã‚Â³n.** Un cambio de rol o una suspensiÃƒÆ’Ã‚Â³n aplica de inmediato; no hace falta esperar a que el usuario vuelva a entrar.
14. **La prioridad manual reemplaza el cÃƒÆ’Ã‚Â¡lculo.** `reportes.prioridad = 0` significa automÃƒÆ’Ã‚Â¡tica; un valor mayor se usa como prioridad fija.
15. **Resolver exige evidencia de cierre.** El servidor responde `409 EVIDENCE_REQUIRED`; la UI deshabilita la opciÃƒÆ’Ã‚Â³n hasta que exista una evidencia de tipo `cierre`.
16. **El admin conserva todos los permisos.** La matriz editable no puede dejar al sistema sin administraciÃƒÆ’Ã‚Â³n.
17. **El mapa es agregado.** Redondea a 2 decimales, excluye cancelados y nunca devuelve un reporte individual.
18. **La encuesta es ÃƒÆ’Ã‚Âºnica.** Solo el dueÃƒÆ’Ã‚Â±o de un reporte resuelto puede responderla y no se puede repetir (`409 SURVEY_ALREADY_EXISTS`).
19. **El cambio de contraseÃƒÆ’Ã‚Â±a exige la actual.** AdemÃƒÆ’Ã‚Â¡s de la polÃƒÆ’Ã‚Â­tica de contraseÃƒÆ’Ã‚Â±a, evita cambios con una sesiÃƒÆ’Ã‚Â³n secuestrada.

---

## 8. Limitaciones conocidas

- No hay envÃƒÆ’Ã‚Â­o real de correo (SMTP): los enlaces se imprimen en consola en desarrollo.
- El mapa depende de MapLibre y los mosaicos de OpenFreeMap; sin internet se usa el fallback SVG, pero no hay mapas offline completos.
- La agregaciÃƒÆ’Ã‚Â³n del mapa usa una cuadrÃƒÆ’Ã‚Â­cula de 2 decimales para el MVP; en producciÃƒÆ’Ã‚Â³n conviene una celda configurable y un mÃƒÆ’Ã‚Â­nimo de reportes por celda.
- La verificaciÃƒÆ’Ã‚Â³n de `Origin` es una defensa CSRF bÃƒÆ’Ã‚Â¡sica; no hay token CSRF por formulario.
- El cambio de contraseÃƒÆ’Ã‚Â±a y el restablecimiento no invalidan sesiones abiertas en otros dispositivos.
- El lÃƒÆ’Ã‚Â­mite de intentos usa memoria del proceso; se reinicia con el servidor.
- El contador de notificaciones se actualiza al cargar cada pÃƒÆ’Ã‚Â¡gina; no hay WebSocket ni tiempo real.
- Los archivos subidos se guardan en disco local; en producciÃƒÆ’Ã‚Â³n se usa Supabase Storage (bucket pÃƒÆ’Ã‚Âºblico `evidencias`), sin respaldo adicional.
- La limpieza de reportes de prueba se hace por SQL directo en los scripts de humo; no hay endpoint de borrado.
- No hay endpoint para leer la auditorÃƒÆ’Ã‚Â­a administrativa; se consulta directo en la tabla `auditoria_admin`.
- La descarga de datos incluye perfil y hasta 100 reportes; no es un export completo.
- La revisiÃƒÆ’Ã‚Â³n de accesibilidad fue automatizada sobre el DOM y manual en teclado/foco; no sustituye una auditorÃƒÆ’Ã‚Â­a WCAG formal.

---

## 9. Cierre de entrega

Completado:

- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Entorno local, fixture de evidencia y wrapper de ejecuciÃƒÆ’Ã‚Â³n/limpieza.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Pruebas de humo de las fases 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“4: 67 verificaciones.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ RevisiÃƒÆ’Ã‚Â³n de accesibilidad y responsive sin incidencias bloqueantes.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ `npm run db:init` deja una demo reproducible con 8 reportes, 2 encuestas y 1 aviso sin leer.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ La versiÃƒÆ’Ã‚Â³n local con MySQL se conserva y sigue funcionando sin `DATABASE_URL`.

Pendiente opcional para la presentaciÃƒÆ’Ã‚Â³n:

- Capturas de pantalla (el guion estÃƒÆ’Ã‚Â¡ en `docs/GUION_DEMO.md`).
- AuditorÃƒÆ’Ã‚Â­a WCAG formal con herramienta externa.

---

## 10. CÃƒÆ’Ã‚Â³mo retomar en un chat nuevo

Copia y pega este mensaje:

```text
Vamos a continuar el proyecto TechNova / ReportaMX en
C:\Users\conse\OneDrive\Escritorio\TechNovaProyectoWeb.

Antes de responder, lee completos:
1. docs/HANDOFF.md
2. README.md
3. docs/README.md
4. docs/PLAN_PROYECTO.md
5. docs/PANTALLAS_Y_FLUJOS.md
7. docs/openapi.yaml

El proyecto estÃƒÆ’Ã‚Â¡ implementado en sus fases 1 a 5.
Quiero revisar el estado de entrega, detectar mejoras pendientes o preparar
la demostraciÃƒÆ’Ã‚Â³n. Antes de responder, resume el estado y confirma quÃƒÆ’Ã‚Â© falta
para presentarlo.

Contexto nuevo que quiero darte: [aquÃƒÆ’Ã‚Â­ va tu contexto].
```

---

## 11. Reglas para el nuevo chat

- Responder en espaÃƒÆ’Ã‚Â±ol.
- Mantener la coherencia con `openapi.yaml`; si cambia el contrato, actualizarlo primero.
- Validar en dos capas: cliente para UX, servidor para seguridad.
- El menÃƒÆ’Ã‚Âº oculta, el servidor protege.
- Nada de `prompt`/`confirm` para flujos crÃƒÆ’Ã‚Â­ticos.
- Privacidad por diseÃƒÆ’Ã‚Â±o en todo lo pÃƒÆ’Ã‚Âºblico.
- No guardar credenciales en el repositorio; `.env` estÃƒÆ’Ã‚Â¡ ignorado.
