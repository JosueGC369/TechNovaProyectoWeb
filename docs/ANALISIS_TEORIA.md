# AnÃ¡lisis completo del portafolio `2026-PW-GuerreroCatilloJosue`

> Documento de trabajo para construir el proyecto **TechNova / ReportaMX** reutilizando la teorÃ­a, los patrones y las convenciones del curso de ProgramaciÃ³n Web.
>
> Fuente analizada: `C:\Users\conse\OneDrive\Escritorio\2026-PW-GuerreroCatilloJosue`
> Referencia de dominio: `C:\Users\conse\OneDrive\Escritorio\TechNovacoding` (implementaciÃ³n previa de ReportaMX).

---

## 0. Resumen ejecutivo

El repositorio es un **portafolio acadÃ©mico de ProgramaciÃ³n Web** organizado por parciales. No es un solo proyecto, sino la evoluciÃ³n del mismo alumno a lo largo del semestre:

| Bloque | Tema | TecnologÃ­as | Evidencia |
|---|---|---|---|
| Primer Parcial | Fundamentos del navegador | HTML5, CSS3, JavaScript, regex, DOM | CatÃ¡logo de talleres, formulario de registro, ejercicios de arreglos/objetos/fechas |
| Segundo Parcial | Backend y frontend moderno | Node.js, Express, MySQL, bcrypt, Next.js (Pages Router) | API REST de talleres/asistencias/usuarios + dos apps Next.js |
| Tercer Parcial | Sesiones y seguridad | Express, `express-session`, `express-mysql-session`, MySQL, bcrypt | Demo de login, expiraciÃ³n, roles, secuestro de sesiÃ³n y pruebas automÃ¡ticas |
| Transversal | Contrato y pruebas de API | Postman (colecciÃ³n v3 en YAML) | 24 peticiones con casos felices y de error |

La landing page del Primer Parcial ya define el proyecto de equipo: **ReportaMX**, una plataforma de reportes ciudadanos de infraestructura urbana, firmada por **Technova** (GutiÃ©rrez GutiÃ©rrez Caleb Alexander, MartÃ­nez Gustavo, Melchor Antonio Abisai, Guerrero Castillo JosuÃ©).

**ConclusiÃ³n:** el proyecto TechNova debe ser una versiÃ³n completa y coherente de ReportaMX que demuestre, en un solo producto, todo lo aprendido: validaciÃ³n en cliente y servidor, API REST, MySQL, autenticaciÃ³n con sesiones, roles, pruebas y documentaciÃ³n.

---

## 1. Mapa del repositorio

### 1.1 Estructura relevante (sin `node_modules`, `.next` ni artefactos)

```
2026-PW-GuerreroCatilloJosue/
â”œâ”€â”€ index.html                     â† Portafolio de evidencias
â”œâ”€â”€ styleprincipal.css             â† Estilos del portafolio
â”œâ”€â”€ LANDING_PAGE/
â”‚   â”œâ”€â”€ index.html                 â† Landing de ReportaMX (TechNova)
â”‚   â””â”€â”€ style.css
â”œâ”€â”€ Primer Parcial/
â”‚   â”œâ”€â”€ 01Validaciones/
â”‚   â”‚   â”œâ”€â”€ index.html             â† CatÃ¡logo de talleres
â”‚   â”‚   â”œâ”€â”€ detalle.html           â† Detalle + bitÃ¡cora
â”‚   â”‚   â”œâ”€â”€ registro.html          â† Formulario de asistencia
â”‚   â”‚   â”œâ”€â”€ css/style.css
â”‚   â”‚   â””â”€â”€ js/validaciones.js     â† Regex + DOM + eventos
â”‚   â”œâ”€â”€ 02Ejercicios/
â”‚   â”‚   â”œâ”€â”€ 01 arreglos.js
â”‚   â”‚   â”œâ”€â”€ 02 objetos json.js
â”‚   â”‚   â”œâ”€â”€ 03 strings fechas.js
â”‚   â”‚   â””â”€â”€ app.js                 â† Tabla dinÃ¡mica + selector de operaciones
â”‚   â””â”€â”€ talleres.html              â† Ejercicios con Node
â”œâ”€â”€ SegundoParcial/
â”‚   â”œâ”€â”€ ExpressProyecto/           â† API REST (MVC)
â”‚   â”‚   â”œâ”€â”€ server.js
â”‚   â”‚   â”œâ”€â”€ db-local.js            â† MySQL + fallback en memoria
â”‚   â”‚   â”œâ”€â”€ validaciones.js
â”‚   â”‚   â”œâ”€â”€ schema.sql
â”‚   â”‚   â”œâ”€â”€ test-backend.js        â† 30 pruebas HTTP
â”‚   â”‚   â”œâ”€â”€ Controlador/
â”‚   â”‚   â”œâ”€â”€ Modelo/
â”‚   â”‚   â””â”€â”€ Rutas/
â”‚   â””â”€â”€ MiniProyecto/
â”‚       â”œâ”€â”€ mini-proyecto-next/    â† Demo Next.js (rutas, proxy, admin)
â”‚       â””â”€â”€ PrimerProyecto/        â† App Next.js mÃ¡s completa (talleres, perfil, registro)
â”œâ”€â”€ TercerParcial/
â”‚   â””â”€â”€ demo-sesiones/base/        â† Demo didÃ¡ctica de sesiones
â”‚       â”œâ”€â”€ app.js
â”‚       â”œâ”€â”€ config.js
â”‚       â”œâ”€â”€ db.js
â”‚       â”œâ”€â”€ modelos/usuarios.modelo.js
â”‚       â”œâ”€â”€ bd/demo_sesiones.sql
â”‚       â”œâ”€â”€ public/                â† UI de la demo
â”‚       â””â”€â”€ pruebas/probar.js      â† 19 pruebas de sesiÃ³n
â””â”€â”€ postman/                       â† ColecciÃ³n local (24 peticiones)
```

### 1.2 QuÃ© demuestra cada bloque

- **Portafolio raÃ­z:** navegaciÃ³n entre ejercicios, tabla de evidencias, diseÃ±o limpio con azul institucional.
- **Landing:** copywriting, secciones, hero, tarjetas, footer con aviso de privacidad y crÃ©ditos.
- **Validaciones:** formulario con `novalidate`, regex, mensajes por campo, clases de error, Ã©xito.
- **Ejercicios:** `forEach`, `map`, `filter`, `find`, `reduce`, `Object.keys/values/entries`, `JSON.stringify/parse`, `trim`, `split`, `includes`, `replace/replaceAll`, template literals, `Date`.
- **Express:** separaciÃ³n Rutas â†’ Controlador â†’ Modelo, consultas parametrizadas, bcrypt, cÃ³digos HTTP, validaciones de servidor, fallback de base en memoria para pruebas.
- **Next.js:** Pages Router, rutas dinÃ¡micas (`[id].js`), `rewrites` como proxy al backend, CSS Modules, componentes reutilizables, cliente API centralizado.
- **Sesiones:** cookie `connect.sid`, almacÃ©n en memoria vs MySQL, expiraciÃ³n fija vs rolling, `httpOnly`, `sameSite`, `secure`, regeneraciÃ³n al login, `destroy` al logout, 401 vs 403, secuestro y fijaciÃ³n de sesiÃ³n.
- **Postman:** contrato ejecutable con variables (`baseUrl`, `tallerId`, `usuarioId`) y casos de error.

---

## 2. Primer Parcial â€” Fundamentos del navegador

### 2.1 HTML semÃ¡ntico y navegaciÃ³n

PatrÃ³n observado:

```html
<header>â€¦</header>
<main>
  <section class="catalogo">
    <article class="tarjeta">â€¦</article>
  </section>
</main>
<footer>â€¦</footer>
```

- Uso correcto de `header`, `main`, `section`, `article`, `footer`.
- NavegaciÃ³n por enlaces relativos (`./detalle.html`, `../index.html`).
- Formularios con `label for`, `id`, `name`, `required` y `novalidate` para controlar la validaciÃ³n con JS.
- SeparaciÃ³n de responsabilidades: HTML estructura, CSS presenta, JS valida.

**Detalle a corregir en el proyecto nuevo:** en `detalle.html` se usÃ³ `<u1>` en lugar de `<ul>`; en `registro.html` hay una comilla suelta en el `label` (`Nombre Completo:"`). Son errores menores que conviene no replicar.

### 2.2 CSS: patrones y estilo

- Reset bÃ¡sico: `* { box-sizing: border-box; margin: 0; padding: 0; }`.
- Variables CSS en la landing: `--primary-color`, `--secondary-color`, `--text-color`.
- Layout con Flexbox (`header`, `nav ul`, `.cards-container`) y Grid (`.catalogo` con `repeat(3, 1fr)`).
- Tarjetas con borde, radio, sombra suave y hover.
- Formularios con `display: flex; flex-direction: column; gap`.
- Estados visuales: `.invalido`, `.registro-exitoso`, `.registro-fallido`.
- Paletas usadas: azul institucional (`#1e3a8a`, `#2563eb`), guinda (`#6b1d3a`, `#6c1d45`), verde/rojo para estados.
- TipografÃ­a: `system-ui`, `Segoe UI`, Arial.

**Detalle a corregir:** en `Primer Parcial/01Validaciones/css/style.css` hay dos reglas `.tarjeta` separadas (una pisa parcialmente a la otra) y `#tabla-talleres` usa una paleta marrÃ³n que no pertenece al resto del sistema. En el proyecto nuevo conviene un design system Ãºnico con tokens.

### 2.3 JavaScript: regex, DOM y eventos

Archivo clave: `Primer Parcial/01Validaciones/js/validaciones.js`.

```js
const patrones = {
  nombre: /^[A-Za-zÃÃ‰ÃÃ“ÃšÃ‘Ã¡Ã©Ã­Ã³ÃºÃ±Ã¼Ãœ\s]{2,60}$/,
  boleta: /^\d{10}$/,
  fecha:  /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/
};
```

Conceptos demostrados:

1. **Regex como contrato de entrada.** Cada campo tiene un patrÃ³n y un mensaje.
2. **ValidaciÃ³n desacoplada.** `validarCampo(campo, valor)` recibe el nombre del campo y consulta el patrÃ³n.
3. **DOM controlado.** `getElementById`, `classList.toggle`, `textContent`.
4. **Evento `submit` con `preventDefault()`.** Evita el envÃ­o automÃ¡tico y permite validar.
5. **Recorrido de campos.** `Object.keys(patrones)` mantiene sincronizados patrÃ³n, input y span de error.
6. **Feedback inmediato.** Clase `.invalido`, mensaje por campo y mensaje global de Ã©xito.

**LimitaciÃ³n:** la validaciÃ³n solo corre al enviar; no valida en `blur`/`input`. En el proyecto nuevo se puede mejorar con validaciÃ³n por campo y `aria-invalid`.

### 2.4 Arreglos, objetos, strings y fechas

`02Ejercicios/01 arreglos.js`:

- `forEach` para imprimir `nombre (inscritos/cupo)`.
- `map` para obtener nombres.
- `filter` para talleres llenos (`inscritos >= cupo`).
- `find` para el primer taller de una instructora.
- `reduce` para total de inscritos.
- `filter + map` para talleres con cupo disponible.

`02Ejercicios/02 objetos json.js`:

- `Object.keys`, `Object.values`, `Object.entries` + `for..of`.
- `JSON.stringify(taller, null, 2)` y `JSON.parse`.
- VerificaciÃ³n de tipos con `typeof`.

`02Ejercicios/03 strings fechas.js`:

- `trim`, `split`, `includes`, `replace`, `replaceAll`, template literals.
- `fechaDesdeTexto('DD/MM/AAAA')` con `new Date(anio, mes - 1, dia)`.
- `toISOString`, `getDay` y diferencia en dÃ­as contra `new Date()`.

`02Ejercicios/app.js`:

- Tabla dinÃ¡mica construida con `createElement` y `innerHTML` controlado.
- Un `<select>` que dispara operaciones y escribe el resultado en un `<output>`.
- Uso de `switch` para mapear operaciÃ³n â†’ resultado.

**LecciÃ³n:** separar la lÃ³gica de datos (arreglos/objetos) de la lÃ³gica de presentaciÃ³n (DOM) y de la interacciÃ³n (eventos).

### 2.5 Lecciones del Primer Parcial

- La validaciÃ³n es una responsabilidad de **dos capas**: cliente para UX, servidor para seguridad.
- Los mensajes deben ser especÃ­ficos y en espaÃ±ol.
- El DOM se manipula con `textContent` cuando el dato viene del usuario (evita XSS).
- Los datos de prueba deben tener la misma forma que la API real.

---

## 3. Segundo Parcial â€” Backend Express y frontend Next.js

### 3.1 Arquitectura MVC

```
server.js
  â””â”€â”€ Rutas/*.js          (define endpoints)
        â””â”€â”€ Controlador/*.js  (valida, orquesta, responde HTTP)
              â””â”€â”€ Modelo/*.js     (SQL, acceso a datos)
                    â””â”€â”€ db-local.js (pool MySQL + fallback memoria)
```

- `server.js` monta `express.json()`, define rutas base y exporta `app` para pruebas.
- Las rutas solo declaran mÃ©todo + path + controlador.
- Los controladores traducen errores de negocio a cÃ³digos HTTP.
- Los modelos usan **consultas parametrizadas** (`?`) y nunca concatenan SQL.
- `db-local.js` intenta conectar a MySQL y, si falla, usa una base en memoria con la misma interfaz. Esto permite correr pruebas sin MySQL, pero **no debe usarse en producciÃ³n**.

### 3.2 Modelo de datos

`schema.sql` define:

- `usuarios`: `id`, `nombre`, `correo` Ãºnico, `contrasena_hash`, `boleta` Ãºnica, `rol` (`alumno`, `docente`, `admin`), `fecha_creacion`.
- `talleres`: `id` UUID, `nombre`, `instructor`, `fecha`, `cupo`.
- `asistencias`: `id` UUID, `taller_id` FK, `nombre_alumno`, `boleta` Ãºnica, `fecha_registro`.

Reglas:

- Una boleta solo puede estar inscrita **una vez** (Ã­ndice Ãºnico global).
- Un taller puede tener muchas asistencias; al borrar el taller se borran en cascada.
- El cupo no se valida en la base; se calcula en la lÃ³gica de negocio.

### 3.3 Validaciones de servidor

`validaciones.js`:

```js
validarNombre(nombre)      // 3â€“60, letras, espacios, apÃ³strofes, guiones
validarCorreo(correo)      // regex simple, <= 254
validarBoleta(boleta)      // 10 dÃ­gitos, no 0000000000
validarContrasena(pass)    // 8â€“64, mayÃºscula, minÃºscula, nÃºmero, sÃ­mbolo, <= 72 bytes
```

- Se normaliza antes de validar: `trim()`, colapsar espacios, `toLowerCase()` en correo.
- El servidor **nunca confÃ­a** en la validaciÃ³n del cliente.
- La contraseÃ±a se hashea con `bcrypt.hash(contrasena, 10)`.
- El rol se fuerza a `alumno` al registrar; no se acepta del body.

### 3.4 API REST y cÃ³digos HTTP

| MÃ©todo | Ruta | Ã‰xito | Errores esperados |
|---|---|---|---|
| GET | `/` | 200 | â€” |
| GET | `/api/talleres` | 200 | 500 |
| POST | `/api/talleres` | 201 | 400, 500 |
| GET | `/api/talleres/:id` | 200 | 404, 500 |
| GET | `/api/talleres/:id/asistencias` | 200 | 500 |
| POST | `/api/asistencias` | 201 | 400, 404, 409, 500 |
| GET | `/api/asistencias` | 200 | 500 |
| GET | `/api/usuarios` | 200 | 500 |
| POST | `/api/usuarios` | 201 | 400, 409, 500 |
| GET | `/api/usuarios/:id` | 200 | 404, 500 |
| PUT | `/api/usuarios/:id` | 200 | 400, 404, 409, 500 |
| DELETE | `/api/usuarios/:id` | 204 | 404, 500 |

Convenciones:

- `201` al crear.
- `204` al eliminar sin cuerpo.
- `400` datos invÃ¡lidos o faltantes.
- `404` recurso inexistente.
- `409` conflicto (correo/boleta duplicados, boleta ya inscrita).
- `500` error interno con `{ error: mensaje }`.

### 3.5 Seguridad

- Hash de contraseÃ±a con bcrypt (nunca texto plano).
- Consultas parametrizadas (previene SQL injection).
- ValidaciÃ³n de tipos antes de tocar la base.
- `esDuplicado(error)` centraliza la detecciÃ³n de `ER_DUP_ENTRY` / `23505`.
- No se devuelve `contrasena_hash` en las respuestas (`COLUMNAS_PUBLICAS`).

**Brechas:** no hay autenticaciÃ³n en los endpoints, ni rate limiting, ni helmet, ni CSRF, ni CORS explÃ­cito. Para el proyecto TechNova sÃ­ deben existir.

### 3.6 Pruebas

`test-backend.js` es un cliente HTTP casero que:

- Fuerza `USE_MEMORY_DB=true`.
- Arranca la app en un puerto de prueba (`3099`).
- Ejecuta 30 casos: felices, validaciones, duplicados, inexistentes, concurrencia.
- Imprime una tabla PASS/FAIL y cierra el servidor.

**LecciÃ³n:** probar el contrato HTTP, no solo funciones aisladas. Para el proyecto nuevo conviene `node:test` + `fetch` o `supertest`, con base de prueba separada.

### 3.7 Next.js (Pages Router)

Dos apps:

1. `mini-proyecto-next`: demo mÃ­nima de rutas, `_app`, `Menu`, proxy y admin de usuarios.
2. `PrimerProyecto/primerproyecto`: app mÃ¡s completa con:
   - `pages/talleres/index.js` (listado + bÃºsqueda + estados de carga/error).
   - `pages/talleres/[id].js` (detalle, cupo, inscripciÃ³n, validaciÃ³n, tabla de inscritos).
   - `pages/perfil.js` (consulta por boleta).
   - `pages/registro.js` (formulario con validaciÃ³n y confirmaciÃ³n).
   - `pages/admin/usuarios.js` (CRUD con ediciÃ³n inline).
   - `lib/api.js` (cliente `pedirJSON` con manejo de errores).
   - `lib/validaciones.js` (mismas reglas que el backend).
   - `lib/formato.js` (fechas, boleta oculta).
   - CSS Modules (`TarjetaTaller.module.css`, `Talleres.module.css`).

Patrones clave:

- `next.config.mjs` usa `rewrites` para proxy:
  - `/api/:path*` â†’ `http://localhost:3001/api/:path*`
  - `/mini/:path*` â†’ `http://localhost:4000/:path*`
- `pedirJSON` centraliza `fetch`, `Content-Type`, parseo y errores.
- Los componentes manejan `cargando`, `error`, `vacÃ­o` y `Ã©xito`.
- ValidaciÃ³n duplicada: front para UX, back para seguridad.
- `aria-invalid`, `aria-describedby`, `role="alert"` en formularios.

### 3.8 Lecciones del Segundo Parcial

- Una API pequeÃ±a y coherente vale mÃ¡s que muchos endpoints sin contrato.
- El backend valida; el frontend avisa.
- Los errores deben ser accionables (`data.error`).
- El proxy de Next evita CORS en desarrollo.
- Las pruebas deben cubrir 400/404/409, no solo 200.

---

## 4. Tercer Parcial â€” Sesiones, cookies y roles

### 4.1 Flujo implementado

```
POST /api/login  â†’ verifica usuario + bcrypt
                 â†’ crea/regenera sesiÃ³n
                 â†’ guarda { usuario, rol, visitas, creada, ultimoUso }
                 â†’ Set-Cookie: connect.sid (HttpOnly, SameSite=Lax, Expires)
GET  /api/sesion â†’ 200 si hay sesiÃ³n, 401 si no
GET  /api/perfil â†’ requiere sesiÃ³n, incrementa visitas
GET  /api/admin/reporte â†’ requiere sesiÃ³n + rol admin (403 si no)
POST /api/logout â†’ destroy + clearCookie
```

### 4.2 ConfiguraciÃ³n (`config.js`)

| OpciÃ³n | Valor | Efecto |
|---|---|---|
| `almacen` | `mysql` / `memoria` | Persistencia de sesiones |
| `maxAgeMs` | `10 * 60 * 1000` | DuraciÃ³n |
| `rolling` | `false` | ExpiraciÃ³n fija vs por inactividad |
| `httpOnly` | `true` | JS no puede leer la cookie |
| `sameSite` | `lax` | Mitiga CSRF en POST cross-site |
| `regenerarAlEntrar` | `true` | Evita fijaciÃ³n de sesiÃ³n |

### 4.3 Pruebas (`pruebas/probar.js`)

19 pruebas que simulan navegadores con un â€œfrasco de cookiesâ€:

- Login vÃ¡lido/incorrecto.
- Usuario inexistente.
- Cookie con `HttpOnly`, `SameSite=Lax`, `Expires`.
- La cookie solo lleva el id firmado, no datos del usuario.
- Visitas en servidor.
- 401 sin sesiÃ³n, 403 con rol incorrecto.
- Secuestro de cookie (copia) y logout que invalida la copia.
- RegeneraciÃ³n al login (con y sin la opciÃ³n).
- ExpiraciÃ³n fija vs rolling.
- Reinicio con almacÃ©n en memoria (sesiÃ³n perdida) vs MySQL (sesiÃ³n conservada).

**LecciÃ³n:** la seguridad de sesiones se demuestra con pruebas de comportamiento, no con comentarios.

### 4.4 Lecciones del Tercer Parcial

- La sesiÃ³n vive en el servidor; la cookie solo lleva un identificador firmado.
- `httpOnly` protege contra robo por XSS; `sameSite` mitiga CSRF; `secure` exige HTTPS.
- `regenerate()` al login es obligatorio para prevenir fijaciÃ³n.
- `destroy()` al logout debe borrar la sesiÃ³n del almacÃ©n, no solo la cookie.
- 401 = no sÃ© quiÃ©n eres; 403 = sÃ© quiÃ©n eres, pero no puedes.
- El almacÃ©n en MySQL permite sobrevivir reinicios; el de memoria no.
- `rolling` cambia la semÃ¡ntica de expiraciÃ³n: inactividad vs tiempo absoluto.

---

## 5. Postman â€” contrato ejecutable

La colecciÃ³n `CECyT9 - Mi backend - Guerrero Castillo JosuÃ©` contiene 24 peticiones:

- Variables: `baseUrl` (`http://localhost:3001`), `tallerId`, `usuarioId`.
- Talleres: listar, crear, ver, ver inexistente, crear sin nombre.
- Asistencias: registrar, listar por taller, incompleta, taller inexistente, boleta repetida.
- Usuarios: listar, crear, ver, actualizar, eliminar, duplicados, correo invÃ¡lido, boleta corta, contraseÃ±a corta, sin datos, inexistente.
- Prueba de vida: `GET /`.

**LecciÃ³n:** el contrato debe incluir casos felices y de error, con variables reutilizables. En el proyecto nuevo conviene una colecciÃ³n equivalente para ReportaMX y, si se quiere tooling, un OpenAPI.

---

## 6. Convenciones y estilo del autor

- **Idioma:** espaÃ±ol en comentarios, mensajes de UI y nombres de carpetas (`Controlador`, `Modelo`, `Rutas`).
- **Nombres:** `snake_case` en columnas SQL y campos JSON (`nombre_alumno`, `taller_id`); `camelCase` en variables JS.
- **Comentarios didÃ¡cticos:** explican el â€œpor quÃ©â€, no solo el â€œquÃ©â€.
- **ValidaciÃ³n en dos capas:** misma regla en `lib/validaciones.js` y `validaciones.js`.
- **Manejo de errores:** `try/catch` en controladores, `{ error: mensaje }`, cÃ³digos HTTP explÃ­citos.
- **UI:** estados de carga, error, vacÃ­o y Ã©xito; mensajes en espaÃ±ol; foco en accesibilidad bÃ¡sica.
- **Git:** `.gitignore` excluye `node_modules`, `.next`, `.env` y la carpeta local de Postman.

**Detalles a pulir en el proyecto nuevo:** typos (`Asitencia`, `esoerado`, `objevo`), etiquetas HTML mal cerradas, estilos duplicados, contraseÃ±a por defecto en `db-local.js`, y falta de autenticaciÃ³n en la API de talleres.

---

## 7. Brechas y oportunidades (lo que el proyecto TechNova debe superar)

| Brecha del portafolio | Oportunidad en TechNova |
|---|---|
| ValidaciÃ³n solo al submit | ValidaciÃ³n por campo + resumen + `aria-live` |
| API sin autenticaciÃ³n | Sesiones + roles en todos los endpoints privados |
| Sin CSRF/rate limit/helmet | Middlewares de seguridad y `sameSite` |
| Fallback silencioso a memoria | Base de prueba explÃ­cita; error claro si MySQL falla |
| Pruebas como script | `node:test` + base separada + casos de contrato |
| Sin documentaciÃ³n de API | OpenAPI + colecciÃ³n Postman + README |
| UI dispersa entre parciales | Design system Ãºnico con tokens |
| Sin despliegue | GuÃ­a de ejecuciÃ³n local y variables de entorno |
| Sin mapa real | Mapa/heatmap con Leaflet o SVG agregado |
| Sin flujo de estados | MÃ¡quina de estados y bitÃ¡cora de seguimiento |

---

## 8. TechNova / ReportaMX â€” definiciÃ³n del producto

### 8.1 PropÃ³sito

Permitir que la ciudadanÃ­a reporte fallas de infraestructura urbana (baches, luminarias, cables, drenaje, fugas, Ã¡rboles) y que las autoridades las atiendan con un flujo **trazable**: reporte â†’ asignaciÃ³n â†’ atenciÃ³n â†’ cierre con evidencia â†’ encuesta de satisfacciÃ³n.

### 8.2 Roles

| Rol | Puede |
|---|---|
| **Ciudadano** | Registrarse, iniciar sesiÃ³n, crear reportes, ver los suyos, confirmar reportes de su zona, responder encuesta, consultar enlace pÃºblico |
| **Supervisor** | Ver todos los reportes, asignar cuadrillas, cambiar prioridad/categorÃ­a, registrar avances y cierre con evidencia, ver mÃ©tricas |
| **Administrador** | Gestionar usuarios, roles, categorÃ­as, permisos y mÃ©tricas globales |

> La **cuadrilla** no es un rol de acceso: es un catÃ¡logo operativo (`cuadrillas`) que se asigna a un reporte. No tiene credenciales ni sesiÃ³n; el supervisor registra sus avances y la evidencia de cierre.

### 8.3 Entidades principales

- `usuarios` (rol, estado, correo verificado)
- `categorias_incidencia` (nombre, descripciÃ³n, tiempo mÃ¡ximo de respuesta)
- `reportes` (tÃ­tulo, descripciÃ³n, categorÃ­a, lat/lng, colonia, CP, riesgo, estatus, prioridad, token pÃºblico)
- `evidencias_fotograficas` (reporte, URL, tipo: ciudadano/cierre)
- `validaciones_ciudadanas` (confirmaciones de otros ciudadanos)
- `historial_seguimiento` (estatus anterior/nuevo, comentario, usuario, fecha)
- `encuestas_satisfaccion` (calificaciÃ³n 1â€“5, comentarios)
- `cuadrillas` (nombre, especialidad, activa)
- `notificaciones` (usuario, reporte, mensaje, leÃ­da)
- `permisos_rol` (mÃ³dulo, leer/escribir/ejecutar)

### 8.4 Flujos clave

1. **Registro y acceso:** correo + contraseÃ±a + nombre; verificaciÃ³n opcional; sesiÃ³n con cookie.
2. **Crear reporte:** categorÃ­a, tÃ­tulo, descripciÃ³n, ubicaciÃ³n (GPS o manual), foto opcional; validaciÃ³n de lÃ­mite diario y duplicados por radio.
3. **Seguimiento:** lÃ­nea de tiempo con estatus, comentarios y evidencias.
4. **OperaciÃ³n:** supervisor asigna cuadrilla; el supervisor registra el avance, sube la evidencia de cierre y marca el reporte como resuelto.
5. **ParticipaciÃ³n:** otros ciudadanos confirman el reporte; encuesta al cerrar.
6. **Transparencia:** enlace pÃºblico por token que oculta identidad y datos exactos.
7. **PriorizaciÃ³n:** mapa de calor por colonia/categorÃ­a/estatus.

### 8.5 Reglas de negocio

- Una boleta/correo no se repite.
- MÃ¡ximo N reportes por usuario por dÃ­a (configurable, por ejemplo 5).
- No duplicar reportes dentro de un radio (por ejemplo 30 m) y misma categorÃ­a.
- Una encuesta por reporte.
- Transiciones de estatus vÃ¡lidas: `Abierto â†’ En proceso â†’ Escalado â†’ Resuelto` o `Cancelado`.
- Solo el dueÃ±o puede cancelar su reporte abierto.
- Solo Supervisor/Administrador asignan cuadrilla y cambian categorÃ­a/prioridad.
- El enlace pÃºblico nunca expone correo, boleta ni coordenadas exactas.

---

## 9. Trazabilidad teorÃ­a â†’ proyecto TechNova

| TeorÃ­a del portafolio | AplicaciÃ³n en TechNova |
|---|---|
| HTML semÃ¡ntico | Landing, login, registro, dashboard, detalle de reporte |
| CSS Flex/Grid + variables | Design system con tokens, layout responsive |
| Regex + DOM | ValidaciÃ³n de correo, boleta, contraseÃ±a, tÃ­tulo, descripciÃ³n, CP |
| `forEach/map/filter/reduce` | MÃ©tricas, filtros de reportes, agrupaciÃ³n por categorÃ­a |
| `Date` | Fechas lÃ­mite, antigÃ¼edad, historial |
| Express MVC | `routes/`, `controllers/`, `models/` |
| MySQL + SQL parametrizado | Esquema ReportaMX + consultas seguras |
| bcrypt | Hash de contraseÃ±as |
| CÃ³digos HTTP | 200/201/204/400/401/403/404/409/500 |
| Next.js (opcional) | Frontend si se elige React |
| Sesiones | Login, roles, expiraciÃ³n, logout |
| Postman | ColecciÃ³n de ReportaMX + casos de error |
| Pruebas | `node:test` + base de prueba |

---

## 10. Decisiones pendientes antes de escribir cÃ³digo

1. **Alcance:** Â¿MVP funcional (auth + reportes + seguimiento + admin) o demo visual sin backend?
2. **Frontend:** Â¿HTML/CSS/JS servido por Express (recomendado, sin build) o Next.js?
3. **Persistencia:** Â¿MySQL local (recomendado, alineado al curso) o modo memoria para demo?
4. **Mapa:** Â¿Leaflet con OpenStreetMap o mapa esquemÃ¡tico SVG sin dependencias?
5. **Fotos:** Â¿subida local con `multer` o solo URL/emoji para el MVP?
6. **Entrega:** Â¿incluir OpenAPI + colecciÃ³n Postman + pruebas, o solo la app?

La recomendaciÃ³n estÃ¡ en `PLAN_PROYECTO.md`.
