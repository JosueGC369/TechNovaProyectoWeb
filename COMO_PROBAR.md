# CÃƒÂ³mo probar ReportaMX

GuÃƒÂ­a para entregar el proyecto a otra persona y que lo ejecute en su equipo.

---

## OpciÃƒÂ³n A Ã¢â‚¬â€ En su propia computadora (recomendada)

### Requisitos

- Node.js **20.19 o superior** (probado con Node 24).
- MySQL **8.0** encendido en `localhost:3306`.
- Git opcional; el ZIP ya incluye todo el cÃƒÂ³digo.

### Pasos

1. Descomprime el ZIP.
2. Abre una terminal en la carpeta del proyecto.
3. Instala dependencias:

```bash
npm install
```

4. Crea el archivo de entorno:

```bash
copy .env.example .env
# En macOS/Linux: cp .env.example .env
```

5. Edita `.env`:

```env
NODE_ENV=development
PORT=3000
APP_URL=http://localhost:3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=reportamx_web
DB_PASSWORD=una_contraseÃƒÂ±a_local
DB_NAME=reportamx_db

SESSION_SECRET=una_cadena_larga_y_aleatoria
AUTO_VERIFY_EMAIL=true
```

6. Crea la base, las tablas y las semillas:

```bash
npm run db:init
```

> `db:init` es **destructivo**: elimina y vuelve a crear las tablas de
> `reportamx_db`. ÃƒÅ¡salo solo en una base de prueba.

7. Arranca:

```bash
npm run dev
```

8. Abre `http://localhost:3000`.

### Usuarios demo

| Rol | Correo | ContraseÃƒÂ±a |
|---|---|---|
| Ciudadano | `ciudadano@technova.mx` | `Demo#2026` |
| Supervisor | `supervisor@technova.mx` | `Demo#2026` |
| Admin | `admin@technova.mx` | `Demo#2026` |

### Si MySQL pide un usuario dedicado

Con un usuario administrador de MySQL, ejecuta una vez:

```sql
CREATE DATABASE IF NOT EXISTS reportamx_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'reportamx_web'@'localhost'
  IDENTIFIED BY 'una_contraseÃƒÂ±a_local';

GRANT ALL PRIVILEGES ON reportamx_db.* TO 'reportamx_web'@'localhost';
FLUSH PRIVILEGES;
```

La contraseÃƒÂ±a de `root` no estÃƒÂ¡ incluida en el proyecto ni en el ZIP.

---

## OpciÃƒÂ³n B Ã¢â‚¬â€ Desde otro dispositivo en la misma red Wi-Fi

El servidor y MySQL siguen corriendo en tu computadora; la otra persona solo
abre el navegador.

1. ObtÃƒÂ©n tu IP local:

```bash
ipconfig
# busca IPv4, por ejemplo 192.168.1.50
```

2. Edita `.env` en **tu** computadora:

```env
APP_URL=http://192.168.1.50:3000
```

3. Reinicia el servidor (`npm run dev` o `npm start`).

4. Permite el puerto 3000 en el Firewall de Windows si hace falta. En una
   terminal **como administrador**:

```powershell
New-NetFirewallRule -DisplayName "ReportaMX 3000" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```

5. Comparte `http://192.168.1.50:3000` con la otra persona, conectada a la
   misma red.

Importante: `APP_URL` debe coincidir con la URL que usarÃƒÂ¡ el probador; si no,
los enlaces pÃƒÂºblicos y la verificaciÃƒÂ³n de origen pueden apuntar a `localhost`.
MySQL no debe exponerse a la red.

---

## OpciÃƒÂ³n C Ã¢â‚¬â€ Un enlace temporal por internet

ÃƒÅ¡til para una prueba rÃƒÂ¡pida sin desplegar. Tu computadora debe quedar encendida
y con el servidor corriendo.

Con Cloudflare Tunnel:

```bash
cloudflared tunnel --url http://localhost:3000
```

O con ngrok:

```bash
ngrok http 3000
```

1. Copia la URL HTTPS que te da la herramienta.
2. Edita `.env` con esa URL:

```env
APP_URL=https://tu-subdominio-de-tunel
```

3. Reinicia el servidor y comparte el enlace.

El tÃƒÂºnel cambia cada vez que lo reinicias. Para una entrega formal conviene un
despliegue en Render/Railway con MySQL gestionado y un disco persistente para
`uploads/`.

---

## QuÃƒÂ© incluye el ZIP

- CÃƒÂ³digo fuente (`src/`, `public/`, `server.js`).
- DocumentaciÃƒÂ³n (`docs/`), contrato OpenAPI y guion de demo.
- ColecciÃƒÂ³n Postman, entorno y fixture.
- CÃ³digo y semillas para iniciar la aplicaciÃ³n.\n- `.env.example`, `README.md`, `package.json` y `package-lock.json`.

**No incluye**:

- `.env` ni credenciales reales.
- `node_modules/` (se instala con `npm install`).
- Archivos subidos por usuarios (`uploads/` se crea al arrancar).
- ContraseÃƒÂ±a de `root` ni datos de una base real.

---

## Checklist para el probador

- [ ] `npm install` termina sin errores.
- [ ] `npm run db:init` crea 3 usuarios, 6 categorÃƒÂ­as, 2 cuadrillas y 8 reportes.
- [ ] `npm run dev` abre `http://localhost:3000`.
- [ ] Los 3 usuarios demo inician sesiÃƒÂ³n.
- [ ] Un ciudadano crea un reporte y recibe folio.
- [ ] El enlace pÃƒÂºblico no muestra nombre, correo ni coordenadas.
- [ ] El supervisor asigna, cambia estatus y sube evidencia de cierre.
- [ ] El admin ve usuarios, mÃƒÂ©tricas y permisos.
