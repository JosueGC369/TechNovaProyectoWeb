# Decisión de stack — comparativo para TechNova

> Documento para elegir con datos, no por costumbre. La decisión cambia la estructura de carpetas, la autenticación y el esfuerzo de cada fase.
>
> Contexto: el curso ya recorrió HTML/CSS/JS, Express + MySQL, Next.js y sesiones. El proyecto nuevo debe demostrar el mayor aprendizaje con la menor fricción de ejecución.

---

## 1. Las tres opciones

### Opción A — Express + MySQL + HTML/CSS/JS (vanilla)

Un solo servidor Express que:

- Sirve los archivos estáticos de `public/`.
- Expone `/api/*`.
- Usa `express-session` + `express-mysql-session`.
- Se conecta a MySQL con `mysql2`.
- Hashea con `bcryptjs`.

El navegador consume la API con `fetch` y cookie de sesión.

**Arranque:**

```bash
npm install
npm run db:init
npm run dev
# http://localhost:3000
```

### Opción B — Next.js + Express + MySQL

Dos procesos:

- `frontend/` Next.js (Pages Router) en `:3000`.
- `backend/` Express en `:4000`.

Next.js hace `rewrites` de `/api/*` al backend. La sesión puede ser:

- **B1:** cookie `HttpOnly` emitida por Express y proxied por Next.
- **B2:** JWT en `localStorage` (como la referencia `TechNovacoding`).

**Arranque:**

```bash
# terminal 1
cd backend && npm install && npm run db:init && npm run dev
# terminal 2
cd frontend && npm install && npm run dev
```

### Opción C — Demo visual sin backend

HTML/CSS/JS con datos de ejemplo en `data.js` o `localStorage`. Sin MySQL, sin sesiones reales, sin API.

**Arranque:**

```bash
# abrir index.html o usar Live Server
```

---

## 2. Matriz comparativa

Puntaje de 1 (malo) a 5 (excelente) para el objetivo académico y de portafolio.

| Criterio | A. Vanilla + Express | B. Next.js + Express | C. Demo estática |
|---|:--:|:--:|:--:|
| Demuestra HTML semántico | 5 | 3 | 5 |
| Demuestra CSS responsive | 5 | 4 | 5 |
| Demuestra JS del navegador (DOM, regex, arreglos) | 5 | 3 | 4 |
| Demuestra API REST | 5 | 5 | 1 |
| Demuestra MySQL real | 5 | 5 | 1 |
| Demuestra sesiones/cookies | 5 | 4 | 1 |
| Demuestra roles y 401/403 | 5 | 5 | 1 |
| Demuestra React/Next.js | 1 | 5 | 1 |
| Facilidad de ejecución | 5 | 2 | 5 |
| Velocidad de implementación | 5 | 3 | 5 |
| Depuración | 5 | 3 | 4 |
| Portafolio profesional | 4 | 5 | 2 |
| Accesibilidad controlada | 5 | 3 | 5 |
| Sin build / sin `node_modules` en frontend | 5 | 1 | 5 |
| **Total (sobre 70)** | **61** | **51** | **39** |

---

## 3. Análisis por criterio

### 3.1 Aprendizaje demostrado

**Opción A** es la que más se parece al recorrido completo del curso:

- HTML/CSS/JS del Primer Parcial se usan directamente, sin JSX ni CSS Modules.
- Express MVC del Segundo Parcial se replica con `routes/`, `controllers/`, `models/`.
- Sesiones del Tercer Parcial son el mecanismo real de autenticación, no un extra.
- No hay una capa que esconda lo que pasa: el estudiante ve el HTML, el fetch, la cookie y el SQL.

**Opción B** demuestra React, pero esconde parte de lo aprendido:

- El DOM se manipula con estado, no con `querySelector`.
- El CSS se modulariza; se pierde la hoja global.
- La sesión compite con el modelo JWT de la referencia.
- Hay dos servidores que explicar y arrancar.

**Opción C** no demuestra backend, que es la mitad del curso.

### 3.2 Ejecución

| Tema | A | B | C |
|---|---|---|---|
| Comandos para arrancar | 2 | 4–6 | 0 |
| Variables de entorno | 1 archivo | 2 archivos | 0 |
| Puertos | 1 | 2 | 0 |
| Fallos típicos | MySQL apagado | MySQL + proxy + CORS + build | ninguno |
| Funciona sin internet | Sí | Sí | Sí |
| Funciona sin MySQL | Con `docker compose` o modo demo | Igual | Sí |

### 3.3 Autenticación

**A (recomendada):** cookie de sesión.

```js
app.use(session({
  name: 'technova.sid',
  secret: process.env.SESSION_SECRET,
  store: new MySQLStore({}, pool),
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 2,
  },
}));
```

Ventajas:

- El JavaScript no puede leer la cookie (`HttpOnly`).
- El servidor puede invalidar la sesión al instante (`destroy`).
- Es el tema del Tercer Parcial.
- No hay que inventar refresh tokens.

**B1:** la cookie viaja por el proxy de Next. Funciona, pero hay que cuidar:

- `rewrites` no reescribe `Set-Cookie`; el navegador ve `localhost:3000` y la cookie se guarda para `localhost`. Como las cookies no distinguen puerto, también se envía a `:4000`. Es aceptable en desarrollo, pero confuso.
- `fetch` desde el cliente debe usar `credentials: 'include'` si se llama directo a `:4000`; con rewrite es same-origin.
- En producción, frontend y backend suelen estar en dominios distintos: se necesita `sameSite=None; secure` o un proxy inverso.

**B2:** JWT en `localStorage` es el patrón de la referencia, pero es peor para el curso: no demuestra sesiones y es vulnerable a XSS.

**C:** no hay autenticación real.

### 3.4 Base de datos

Las tres opciones que usan backend comparten el mismo esquema. La diferencia es quién ejecuta las consultas:

- **A:** `models/*.js` con `pool.execute`.
- **B:** el backend Express igual; Next solo consume.
- **C:** no hay.

Si se elige B, el backend puede reutilizar casi todo el diseño de A; el frontend cambia.

### 3.5 Costo de cambio

| Si empiezas con… | Cambiar a… | Costo |
|---|---|---|
| A | B | Medio: reescribir `public/` como páginas Next; la API se conserva |
| B | A | Medio: reescribir el frontend como HTML/CSS/JS; la API se conserva |
| A | C | Bajo: quitar llamadas a la API y usar datos locales |
| C | A | Alto: construir toda la API y la base |

**Conclusión:** la API es el activo reutilizable. Conviene construirla primero, con independencia del frontend.

---

## 4. Recomendación

### Para el objetivo del curso y la entrega académica: **Opción A**

Razones:

1. **Cubre el 100% de la teoría** sin capas que la oculten.
2. **Un solo comando** (`npm run dev`) y un solo puerto.
3. **Sesiones reales** con cookie `HttpOnly`, que es el tema más delicado del curso.
4. **Menos piezas** que explicar en la documentación y en la demo.
5. **La API queda lista** para conectar un Next.js después, si se quiere.

### Cuándo elegir B

- El profesor evalúa específicamente React/Next.js.
- El equipo ya domina Next y quiere un portafolio con esa tecnología.
- Se acepta arrancar dos servidores y depurar un proxy.

Si es B, recomiendo **B1 (cookie de sesión)**, no B2 (JWT en `localStorage`), para no perder el aprendizaje del Tercer Parcial.

### Cuándo elegir C

- Solo se necesita validar el diseño visual.
- No hay tiempo ni MySQL disponible.
- Se acepta que no demuestra backend, sesiones ni base de datos.

---

## 5. Estructura según la opción

### A — Vanilla + Express

```
TechNovaProyectoWeb/
├── package.json
├── .env.example
├── server.js
├── src/
│   ├── app.js
│   ├── config/{env.js,db.js}
│   ├── db/{schema.sql,seed.sql,init.js}
│   ├── middlewares/{auth.js,roles.js,errors.js,upload.js}
│   ├── validators/{comun.js,auth.validator.js,reporte.validator.js}
│   ├── models/*.model.js
│   ├── controllers/*.controller.js
│   └── routes/*.routes.js
├── public/
│   ├── index.html
│   ├── login.html
│   ├── registro.html
│   ├── app.html
│   ├── reporte-nuevo.html
│   ├── mis-reportes.html
│   ├── reporte.html
│   ├── perfil.html
│   ├── notificaciones.html
│   ├── encuesta.html
│   ├── admin.html
│   ├── admin-usuarios.html
│   ├── admin-metricas.html
│   ├── mapa.html
│   ├── seguimiento.html
│   ├── verificar.html
│   ├── css/{tokens.css,app.css}
│   └── js/{api.js,layout.js,ui.js,validaciones.js,pages/*.js}
├── tests/
├── docs/
└── postman/
```

### B — Next.js + Express

```
TechNovaProyectoWeb/
├── backend/          ← igual que A en src/, sin public/
├── frontend/
│   ├── pages/
│   │   ├── index.js
│   │   ├── login.js
│   │   ├── registro.js
│   │   ├── app.js
│   │   ├── reportes/{index.js,[id].js,nuevo.js}
│   │   ├── admin/{index.js,usuarios.js,metricas.js}
│   │   ├── mapa.js
│   │   └── seguimiento.js
│   ├── components/
│   ├── lib/{api.js,validaciones.js,formato.js}
│   ├── styles/
│   └── next.config.mjs
├── docs/
└── postman/
```

### C — Demo estática

```
TechNovaProyectoWeb/
├── index.html
├── app.html
├── ...
├── css/
├── js/
│   ├── datos.js       ← arreglos de ejemplo
│   └── paginas.js
└── docs/
```

---

## 6. Dependencias por opción

### A

```json
{
  "dependencies": {
    "express": "^4.21.2",
    "express-session": "^1.18.1",
    "express-mysql-session": "^3.0.3",
    "mysql2": "^3.12.0",
    "bcryptjs": "^2.4.3",
    "dotenv": "^16.4.7",
    "helmet": "^8.0.0",
    "express-rate-limit": "^7.5.0",
    "multer": "^1.4.5-lts.1",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "nodemon": "^3.1.9"
  }
}
```

### B

Backend: igual que A.
Frontend:

```json
{
  "dependencies": {
    "next": "^14.2.23",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  }
}
```

### C

Sin dependencias. Opcional: MapLibre por CDN.

---

## 7. Esfuerzo relativo por fase

Escala: bajo / medio / alto. No son horas; es complejidad relativa.

| Fase | A | B | C |
|---|:--:|:--:|:--:|
| Fundación (config, DB, auth) | Medio | Medio | Bajo |
| Reportes (crear/listar/detalle) | Medio | Alto | Bajo |
| Staff (bandeja, asignación, estatus) | Medio | Alto | Bajo |
| Transparencia (público, mapa, encuesta) | Medio | Medio | Bajo |
| Calidad (pruebas, OpenAPI, Postman) | Medio | Medio | Bajo |
| **Total** | **Medio** | **Alto** | **Bajo** |

---

## 8. Preguntas que resuelve esta decisión

| Pregunta | A | B | C |
|---|---|---|---|
| ¿Un solo `npm run dev`? | Sí | No | N/A |
| ¿Sesiones con cookie `HttpOnly`? | Sí | Sí (B1) | No |
| ¿MySQL real? | Sí | Sí | No |
| ¿React/Next.js en el portafolio? | No | Sí | No |
| ¿Se puede migrar después? | Sí, la API se conserva | Sí, el backend se conserva | Sí, pero hay que crear todo |
| ¿Demuestra el Tercer Parcial? | Sí | Sí (B1) | No |
| ¿Requiere build? | No | Sí | No |
| ¿Requiere dos terminales? | No | Sí | No |

---

## 9. Recomendación final

**Empezar por la API y el esquema de base de datos**, porque es lo único que se conserva en cualquier opción.

Luego:

1. Si el objetivo es **cobertura del curso y facilidad de demo** → construir el frontend vanilla sobre esa API (Opción A).
2. Si el objetivo es **portafolio con React** → construir el frontend Next.js sobre la misma API (Opción B1).
3. Si el objetivo es **solo visualizar** → usar datos de ejemplo y dejar la API para después (Opción C).

La decisión no bloquea la Fase 1: `package.json`, `.env.example`, `schema.sql`, `db.js`, `app.js`, sesiones y auth son idénticos en A y B.

---

## 10. Checklist para confirmar

Marca lo que aplique:

- [ ] El profesor evalúa React/Next.js de forma explícita.
- [ ] El equipo puede dedicar tiempo a depurar dos servidores.
- [ ] Se necesita desplegar en un solo servicio.
- [ ] Se quiere demostrar sesiones del Tercer Parcial.
- [ ] Se quiere un portafolio visualmente más ambicioso.
- [ ] Se tiene MySQL local o Docker.
- [ ] Se quiere evitar `node_modules` en el frontend.

**Regla simple:**

- Mayoría de checks de React/despliegue → **B**.
- Mayoría de checks de sesiones/simplicidad → **A**.
- Solo diseño, sin backend → **C**.
