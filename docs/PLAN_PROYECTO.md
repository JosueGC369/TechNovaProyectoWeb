# Plan del proyecto TechNova / ReportaMX

> Carpeta destino: `C:\Users\conse\OneDrive\Escritorio\TechNovaProyectoWeb`
>
> Basado en la teorÃƒÆ’Ã‚Â­a del portafolio `2026-PW-GuerreroCatilloJosue` y en el dominio de `TechNovacoding` (ReportaMX).

**Documentos relacionados:**

- [`ANALISIS_TEORIA.md`](./ANALISIS_TEORIA.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â disecciÃƒÆ’Ã‚Â³n del portafolio y trazabilidad teorÃƒÆ’Ã‚Â­a ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ proyecto.
- [`PANTALLAS_Y_FLUJOS.md`](./PANTALLAS_Y_FLUJOS.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â especificaciÃƒÆ’Ã‚Â³n funcional de las 15 pantallas.
- [`DECISION_STACK.md`](./DECISION_STACK.md) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â comparativo Express vanilla vs. Next.js vs. demo estÃƒÆ’Ã‚Â¡tica.

---

## 1. Objetivo

Construir una aplicaciÃƒÆ’Ã‚Â³n web **completa, ejecutable y demostrable** para que la ciudadanÃƒÆ’Ã‚Â­a reporte fallas de infraestructura urbana y las autoridades les den seguimiento trazable.

El proyecto debe demostrar, en un solo producto, los aprendizajes del curso:

- HTML semÃƒÆ’Ã‚Â¡ntico, CSS responsive y JavaScript del navegador.
- ValidaciÃƒÆ’Ã‚Â³n con expresiones regulares en cliente y servidor.
- API REST con Node.js + Express + MySQL.
- Arquitectura por capas (rutas ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ controladores ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ modelos).
- AutenticaciÃƒÆ’Ã‚Â³n con sesiones, cookies seguras y roles.
- Pruebas automatizadas y colecciÃƒÆ’Ã‚Â³n Postman.

---

## 2. Stack recomendado

| Capa | TecnologÃƒÆ’Ã‚Â­a | Motivo |
|---|---|---|
| Runtime | Node.js 20+ | Igual que el curso |
| Servidor | Express 4.21 | Estable, compatible con `express-session` |
| Base de datos | MySQL 8 | Igual que el curso; SQL real, no simulado |
| Sesiones | `express-session` + `express-mysql-session` | Tema central del Tercer Parcial |
| Hash | `bcryptjs` | Igual que el curso, sin compilaciÃƒÆ’Ã‚Â³n nativa |
| Config | `dotenv` | Variables de entorno |
| Seguridad | `helmet`, `express-rate-limit` | Brechas que el portafolio deja abiertas |
| Fotos | `multer` (opcional) | Evidencia de reportes |
| Frontend | HTML + CSS + JS vanilla | Sin build, fÃƒÆ’Ã‚Â¡cil de exponer; demuestra el Primer Parcial |
| Mapas | MapLibre + OpenFreeMap (CDN) | Mapa real con fallback SVG |
| Pruebas | `node:test` + `fetch` | Sin dependencias extra |
| Contrato | OpenAPI 3.0 | Documentación de la API |`n
**Por quÃƒÆ’Ã‚Â© no Next.js en el MVP:** el curso ya tiene dos apps Next.js; el valor diferencial de TechNova es el flujo completo con sesiones. Un frontend vanilla servido por Express reduce la fricciÃƒÆ’Ã‚Â³n de ejecuciÃƒÆ’Ã‚Â³n (un solo `npm run dev`) y demuestra los fundamentos. Si se requiere Next.js, el plan permite cambiar solo la capa `public/` por `pages/`.

---

## 3. Estructura propuesta

```
TechNovaProyectoWeb/
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ package.json
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ .env.example
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ .gitignore
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ README.md
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ docker-compose.yml             ÃƒÂ¢Ã¢â‚¬Â Ã‚Â MySQL opcional para quien no lo tenga instalado
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ server.js                      ÃƒÂ¢Ã¢â‚¬Â Ã‚Â arranque HTTP
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ src/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ app.js                     ÃƒÂ¢Ã¢â‚¬Â Ã‚Â configuraciÃƒÆ’Ã‚Â³n de Express
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ config/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ env.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ db.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ db/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ schema.sql
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ seed.sql
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ init.js                ÃƒÂ¢Ã¢â‚¬Â Ã‚Â npm run db:init
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ middlewares/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ auth.js                ÃƒÂ¢Ã¢â‚¬Â Ã‚Â requiereSesion
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ roles.js               ÃƒÂ¢Ã¢â‚¬Â Ã‚Â requiereRol
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ errors.js              ÃƒÂ¢Ã¢â‚¬Â Ã‚Â 404 + manejador central
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ upload.js              ÃƒÂ¢Ã¢â‚¬Â Ã‚Â multer (opcional)
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ validators/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ auth.validator.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reporte.validator.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ comun.js               ÃƒÂ¢Ã¢â‚¬Â Ã‚Â regex reutilizables
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ models/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ usuarios.model.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reportes.model.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ categorias.model.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ cuadrillas.model.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ historial.model.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ notificaciones.model.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ metricas.model.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ controllers/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ auth.controller.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reportes.controller.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ admin.controller.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ publico.controller.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ notificaciones.controller.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ routes/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ auth.routes.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reportes.routes.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ admin.routes.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ publico.routes.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ notificaciones.routes.js
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ public/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ index.html                 ÃƒÂ¢Ã¢â‚¬Â Ã‚Â landing pÃƒÆ’Ã‚Âºblica
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ login.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ registro.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ app.html                   ÃƒÂ¢Ã¢â‚¬Â Ã‚Â dashboard ciudadano
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reporte-nuevo.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ mis-reportes.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reporte.html               ÃƒÂ¢Ã¢â‚¬Â Ã‚Â detalle + historial
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ perfil.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ admin.html                 ÃƒÂ¢Ã¢â‚¬Â Ã‚Â panel staff
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ admin-usuarios.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ mapa.html
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ seguimiento.html           ÃƒÂ¢Ã¢â‚¬Â Ã‚Â enlace pÃƒÆ’Ã‚Âºblico por token
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ css/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ tokens.css
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ app.css
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ js/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ api.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ auth.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ ui.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ landing.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ dashboard.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reporte-form.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reporte-detalle.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ admin.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ mapa.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡       ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ seguimiento.js
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ tests/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ auth.test.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ reportes.test.js
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ helpers.js
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ docs/
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ ANALISIS_TEORIA.md
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ PLAN_PROYECTO.md
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ openapi.yaml
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡   ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ ARQUITECTURA.md
    ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ TechNova - API/
        ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ .resources/definition.yaml
        ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ Auth/ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦
        ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ Reportes/ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦
        ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ Publico/ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦
```

---

## 4. Modelo de datos

### 4.1 Tablas

```sql
usuarios (
  id, nombre, correo UNIQUE, contrasena_hash,
  rol ENUM('ciudadano','supervisor','admin'),
  estado ENUM('pendiente','activo','suspendido') DEFAULT 'pendiente',
  correo_verificado BOOLEAN DEFAULT FALSE,
  fecha_creacion, fecha_actualizacion
)

cuadrillas (
  id, nombre, especialidad, activa BOOLEAN DEFAULT TRUE,
  fecha_creacion
)

categorias (
  id, nombre, descripcion, tiempo_max_horas, icono, activa
)

reportes (
  id, folio UNIQUE, id_ciudadano FK, id_categoria FK,
  titulo, descripcion, latitud, longitud, colonia, codigo_postal,
  nivel_riesgo ENUM('bajo','medio','alto') DEFAULT 'medio',
  estatus ENUM('abierto','en_proceso','resuelto','cancelado') DEFAULT 'abierto',
  prioridad INT DEFAULT 0, -- 0 = automÃƒÆ’Ã‚Â¡tica; > 0 = ajuste manual
  id_cuadrilla NULL FK, id_supervisor NULL FK,
  token_publico CHAR(36) UNIQUE,
  fecha_creacion, fecha_limite, fecha_cierre NULL, fecha_actualizacion
)

evidencias (
  id, id_reporte FK, id_usuario FK, url,
  tipo ENUM('ciudadano','cierre'), descripcion, fecha
)

historial (
  id, id_reporte FK, id_usuario FK, id_cuadrilla NULL FK,
  estatus_anterior, estatus_nuevo, comentario, fecha
)

confirmaciones (
  id, id_reporte FK, id_usuario FK, fecha,
  UNIQUE(id_reporte, id_usuario)
)

encuestas (
  id, id_reporte UNIQUE FK, id_ciudadano FK,
  calificacion 1..5, comentarios, fecha
)

notificaciones (
  id, id_usuario FK, id_reporte FK NULL, mensaje, leida, fecha
)

notas (
  id, id_reporte FK, id_usuario FK, texto, fecha
)

tokens_cuenta (
  id, id_usuario FK, tipo ENUM('verificacion'),
  token_hash CHAR(64), expira, usado BOOLEAN DEFAULT FALSE
)

permisos (
  id, rol ENUM('ciudadano','supervisor','admin'), modulo,
  puede_leer, puede_escribir, puede_ejecutar,
  UNIQUE(rol, modulo)
)

auditoria_admin (
  id, id_admin FK, accion, entidad, id_entidad, detalle, fecha
)

sesiones (
  session_id VARCHAR(128) PK, expires INT, data MEDIUMTEXT
)
```

> **Roles y cuadrillas:** solo existen tres cuentas: `ciudadano`, `supervisor` y `admin`. La cuadrilla es un **catÃƒÆ’Ã‚Â¡logo operativo** (`cuadrillas`) y una asignaciÃƒÆ’Ã‚Â³n en `reportes.id_cuadrilla`; **no tiene credenciales, sesiÃƒÆ’Ã‚Â³n ni pantalla propia**. El supervisor registra el avance, sube la evidencia de cierre y marca el reporte como resuelto.

> **Nota:** la operaciÃƒÆ’Ã‚Â³n del staff (asignaciÃƒÆ’Ã‚Â³n, reclasificaciÃƒÆ’Ã‚Â³n, prioridad y evidencia) se registra en `historial` con su propio tipo de acciÃƒÆ’Ã‚Â³n. `notas` queda reservada para comentarios internos libres, sin endpoint en el MVP. La matriz `permisos` se valida en el servidor y la administraciÃƒÆ’Ã‚Â³n deja rastro en `auditoria_admin`.

### 4.2 CÃƒÆ’Ã‚Â¡lculo de prioridad

La referencia tiene la columna `prioridad` pero ningÃƒÆ’Ã‚Âºn endpoint la actualiza. Propuesta para el MVP, calculada al consultar:

```sql
prioridad =
  CASE r.nivel_riesgo WHEN 'Alto' THEN 25 WHEN 'Medio' THEN 10 ELSE 0 END
  + LEAST(TIMESTAMPDIFF(HOUR, r.fecha_creacion, NOW()), 48)
  + LEAST((SELECT COUNT(*) FROM confirmaciones c WHERE c.id_reporte = r.id_reporte) * 2, 20)
  + CASE WHEN r.fecha_limite < NOW() AND r.estatus <> 'Resuelto' THEN 30 ELSE 0 END
```

- Se ordena por `prioridad DESC, fecha_creacion DESC`.
- Supervisor/Admin pueden ajustar `prioridad` manualmente con justificaciÃƒÆ’Ã‚Â³n.
- La fÃƒÆ’Ã‚Â³rmula se documenta en el README y en OpenAPI.

### 4.3 Semillas

- 3 usuarios demo (ciudadano, supervisor, admin) con contraseÃƒÆ’Ã‚Â±as conocidas solo para desarrollo.
- 6 categorÃƒÆ’Ã‚Â­as: bache, luminaria, cable, drenaje, fuga, ÃƒÆ’Ã‚Â¡rbol.
- 2 cuadrillas.
- 8 reportes de ejemplo en distintos estatus y colonias.
- Historial y una encuesta de ejemplo.

---

## 5. API propuesta

### 5.1 AutenticaciÃƒÆ’Ã‚Â³n

| MÃƒÆ’Ã‚Â©todo | Ruta | Acceso | DescripciÃƒÆ’Ã‚Â³n |
|---|---|---|---|
| POST | `/api/auth/registro` | pÃƒÆ’Ã‚Âºblico | Crea ciudadano; valida y hashea |
| POST | `/api/auth/login` | pÃƒÆ’Ã‚Âºblico | Verifica y regenera sesiÃƒÆ’Ã‚Â³n |
| POST | `/api/auth/logout` | sesiÃƒÆ’Ã‚Â³n | Destruye sesiÃƒÆ’Ã‚Â³n y cookie |
| GET | `/api/auth/me` | sesiÃƒÆ’Ã‚Â³n | Devuelve usuario actual |
| POST | `/api/auth/verificar-correo` | pÃƒÆ’Ã‚Âºblico | Activa la cuenta con token de 24 h |
| POST | `/api/auth/reenviar-verificacion` | pÃƒÆ’Ã‚Âºblico | ReenvÃƒÆ’Ã‚Â­a el enlace sin revelar si existe |

### 5.2 CatÃƒÆ’Ã‚Â¡logos

| MÃƒÆ’Ã‚Â©todo | Ruta | Acceso |
|---|---|---|
| GET | `/api/categorias` | pÃƒÆ’Ã‚Âºblico |
| GET | `/api/cuadrillas` | supervisor/admin |

### 5.3 Reportes

| MÃƒÆ’Ã‚Â©todo | Ruta | Acceso | DescripciÃƒÆ’Ã‚Â³n |
|---|---|---|---|
| POST | `/api/reportes` | ciudadano | Crea reporte (JSON o multipart) |
| GET | `/api/reportes/mios` | ciudadano | Lista los del usuario |
| GET | `/api/reportes/mios/estadisticas` | ciudadano | Conteos por estatus para el panel |
| GET | `/api/reportes/cercanos` | pÃƒÆ’Ã‚Âºblico | Reportes abiertos en un radio |
| GET | `/api/reportes` | staff | Lista con filtros (`estatus`, `categoria`, `colonia`, `q`) |
| GET | `/api/reportes/:id` | dueÃƒÆ’Ã‚Â±o o staff | Detalle + evidencias |
| GET | `/api/reportes/:id/historial` | dueÃƒÆ’Ã‚Â±o o staff | LÃƒÆ’Ã‚Â­nea de tiempo |
| POST | `/api/reportes/:id/confirmar` | ciudadano | Confirma incidencia |
| POST | `/api/reportes/:id/encuesta` | dueÃƒÆ’Ã‚Â±o | Encuesta 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“5 |
| POST | `/api/reportes/:id/cancelar` | dueÃƒÆ’Ã‚Â±o | Cancela si estÃƒÆ’Ã‚Â¡ abierto |
| PATCH | `/api/reportes/:id/estatus` | supervisor/admin | Cambia estatus + comentario |
| PATCH | `/api/reportes/:id/asignar` | supervisor/admin | Asigna cuadrilla |
| PATCH | `/api/reportes/:id/prioridad` | supervisor/admin | Ajusta prioridad/riesgo |
| POST | `/api/reportes/:id/evidencias` | dueÃƒÆ’Ã‚Â±o o supervisor/admin | Evidencia ciudadana o de cierre |

### 5.4 PÃƒÆ’Ã‚Âºblico

| MÃƒÆ’Ã‚Â©todo | Ruta | DescripciÃƒÆ’Ã‚Â³n |
|---|---|---|
| GET | `/api/publico/reportes/:token` | Seguimiento sin datos personales |
| GET | `/api/publico/mapa-calor` | Agregado por colonia/categorÃƒÆ’Ã‚Â­a |
| GET | `/api/publico/estadisticas` | Totales para la landing |

### 5.5 AdministraciÃƒÆ’Ã‚Â³n y notificaciones

| MÃƒÆ’Ã‚Â©todo | Ruta | Acceso |
|---|---|---|
| GET | `/api/admin/usuarios` | admin |
| PATCH | `/api/admin/usuarios/:id/rol` | admin |
| PATCH | `/api/admin/usuarios/:id/estado` | admin |
| DELETE | `/api/admin/usuarios/:id` | admin (baja lÃƒÆ’Ã‚Â³gica) |
| GET | `/api/admin/metricas` | supervisor/admin |
| GET | `/api/admin/encuestas/metricas` | admin |
| GET | `/api/admin/permisos` | admin |
| PUT | `/api/admin/permisos` | admin |
| PUT | `/api/categorias/:id` | admin |
| GET | `/api/notificaciones` | sesiÃƒÆ’Ã‚Â³n |
| PATCH | `/api/notificaciones/:id/leida` | dueÃƒÆ’Ã‚Â±o |
| PATCH | `/api/notificaciones/leidas` | sesiÃƒÆ’Ã‚Â³n (marcar todas) |

### 5.6 CÃƒÆ’Ã‚Â³digos y errores

- `200` consulta/actualizaciÃƒÆ’Ã‚Â³n.
- `201` creaciÃƒÆ’Ã‚Â³n.
- `204` eliminaciÃƒÆ’Ã‚Â³n.
- `400` validaciÃƒÆ’Ã‚Â³n (`{ error, detalles? }`).
- `401` sin sesiÃƒÆ’Ã‚Â³n o sesiÃƒÆ’Ã‚Â³n vencida.
- `403` rol insuficiente o recurso ajeno.
- `404` recurso inexistente.
- `409` duplicado (correo, boleta, confirmaciÃƒÆ’Ã‚Â³n, encuesta).
- `413` archivo demasiado grande.
- `500` error interno.
- `503` base de datos no disponible.

---

## 6. Pantallas

### PÃƒÆ’Ã‚Âºblico

1. **Landing (`index.html`)** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â hero, problema, cÃƒÆ’Ã‚Â³mo funciona, categorÃƒÆ’Ã‚Â­as, estadÃƒÆ’Ã‚Â­sticas, CTA, footer con aviso de privacidad.
2. **Login / Registro** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â validaciÃƒÆ’Ã‚Â³n en vivo, mensajes claros, mostrar/ocultar contraseÃƒÆ’Ã‚Â±a.
3. **Seguimiento (`seguimiento.html?token=ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦`)** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â folio, estatus, historial, evidencias, sin datos personales.

### Ciudadano

4. **Dashboard (`app.html`)** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â tarjetas de mÃƒÆ’Ã‚Â©tricas, ÃƒÆ’Ã‚Âºltimos reportes, mapa resumido, CTA ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œCrear reporteÃƒÂ¢Ã¢â€šÂ¬Ã‚Â.
5. **Nuevo reporte** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â categorÃƒÆ’Ã‚Â­a, tÃƒÆ’Ã‚Â­tulo, descripciÃƒÆ’Ã‚Â³n, ubicaciÃƒÆ’Ã‚Â³n (GPS/manual), colonia/CP, foto, vista previa.
6. **Mis reportes** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â tabla/tarjetas con filtros por estatus y bÃƒÆ’Ã‚Âºsqueda.
7. **Detalle** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â datos, mapa, timeline, evidencias, confirmar, encuesta, cancelar.
8. **Perfil** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â datos, cambio de contraseÃƒÆ’Ã‚Â±a (opcional), notificaciones.

### Staff

9. **Panel operativo (`admin.html`)** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â mÃƒÆ’Ã‚Â©tricas, bandeja de reportes, filtros, asignaciÃƒÆ’Ã‚Â³n, cambio de estatus.
10. **Usuarios (`admin-usuarios.html`)** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â roles, estado, bÃƒÆ’Ã‚Âºsqueda.
11. **Mapa de calor (`mapa.html`)** ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â MapLibre + capa de cÃƒÆ’Ã‚Â­rculos por colonia/categorÃƒÆ’Ã‚Â­a.

---

## 7. DiseÃƒÆ’Ã‚Â±o visual

- **Paleta:** azul profundo `#0f2740`, verde teal `#0e7c66`, ÃƒÆ’Ã‚Â¡mbar `#f59e0b`, rojo `#dc2626`, gris `#64748b`, fondo `#f8fafc`.
- **TipografÃƒÆ’Ã‚Â­a:** `system-ui`, `Segoe UI`, Arial; escala 1.25.
- **Componentes:** botones primario/secundario/peligro, tarjetas, badges de estatus, tablas responsive, formularios con `label` visible, alertas `role="status"`/`role="alert"`.
- **Estados:** carga (skeleton o texto), vacÃƒÆ’Ã‚Â­o, error, ÃƒÆ’Ã‚Â©xito.
- **Accesibilidad:** foco visible, contraste AA, `aria-invalid`, `aria-describedby`, navegaciÃƒÆ’Ã‚Â³n por teclado.
- **Responsive:** mobile-first; grid `auto-fit minmax(280px, 1fr)`.

---

## 8. Fases de implementaciÃƒÆ’Ã‚Â³n

### Fase 1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â FundaciÃƒÆ’Ã‚Â³n (base ejecutable) ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Terminada

- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ `package.json`, `.env.example`, `.gitignore`.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ `src/config/env.js`, `src/config/db.js`, `src/config/session.js`.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ `src/db/schema.sql` (14 tablas), `src/db/seed.js`, `src/db/init.js`.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ `src/app.js`, `server.js`, health check.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Sesiones con `express-session` + `express-mysql-session`.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Middlewares `requiereSesion`, `requiereRol`, manejo de errores, lÃƒÆ’Ã‚Â­mites y verificaciÃƒÆ’Ã‚Â³n de `Origin`.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Auth: registro, login, logout, me y verificaciÃƒÆ’Ã‚Â³n de correo.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Frontend: landing, login, registro, verificar, panel inicial y 404.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Pruebas: 12 unitarias, 16 de humo HTTP y 5 de flujos de tokens.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Verificado en navegador con los 3 roles demo.

### Fase 2 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Reportes (nÃƒÆ’Ã‚Âºcleo ciudadano) ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Modelos y controladores de categorÃƒÆ’Ã‚Â­as y reportes.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Validaciones de reporte (tÃƒÆ’Ã‚Â­tulo, descripciÃƒÆ’Ã‚Â³n, categorÃƒÆ’Ã‚Â­a, coordenadas, CP).
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Crear, listar mÃƒÆ’Ã‚Â­os, estadÃƒÆ’Ã‚Â­sticas, detalle, historial, cancelaciÃƒÆ’Ã‚Â³n y confirmaciones.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Reglas: lÃƒÆ’Ã‚Â­mite diario, duplicado por radio, folio, token pÃƒÆ’Ã‚Âºblico y prioridad.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Frontend: dashboard con datos reales, nuevo reporte, mis reportes, detalle y seguimiento pÃƒÆ’Ã‚Âºblico.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Fotos con `multer`: hasta 3, 5 MB, JPG/PNG/WebP y firma real.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Pruebas: 28 unitarias y 21 de humo de la Fase 2.

### Fase 3 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â OperaciÃƒÆ’Ã‚Â³n (staff) ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Listado global con filtros por estatus, riesgo, categorÃƒÆ’Ã‚Â­a, colonia, texto y orden.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ AsignaciÃƒÆ’Ã‚Â³n de cuadrilla, cambio de estatus, reclasificaciÃƒÆ’Ã‚Â³n y prioridad manual.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Historial automÃƒÆ’Ã‚Â¡tico y notificaciones al ciudadano.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Evidencias de cierre con `multer` y requisito obligatorio antes de resolver.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Panel admin: usuarios, roles, estados, baja lÃƒÆ’Ã‚Â³gica y auditorÃƒÆ’Ã‚Â­a.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ MÃƒÆ’Ã‚Â©tricas operativas y categorÃƒÆ’Ã‚Â­as editables.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Pruebas: 39 unitarias y 14 verificaciones de humo de la Fase 3.

### Fase 4 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Transparencia y participaciÃƒÆ’Ã‚Â³n ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Enlace pÃƒÆ’Ã‚Âºblico por token (adelantado en la Fase 2).
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Confirmaciones ciudadanas (adelantadas en la Fase 2).
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Encuesta de satisfacciÃƒÆ’Ã‚Â³n desde la interfaz, ÃƒÆ’Ã‚Âºnica por reporte.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Mapa MapLibre/OpenFreeMap, mapa de calor agregado, reportes cercanos y fallback SVG.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ EstadÃƒÆ’Ã‚Â­sticas pÃƒÆ’Ã‚Âºblicas en la landing.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Perfil con cambio de contraseÃƒÆ’Ã‚Â±a y descarga de datos.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Pruebas: 43 unitarias y 7 verificaciones de humo de la Fase 4.

### Fase 5 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Calidad y entrega ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦

- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Pruebas `node:test`: 43 unitarias y 67 verificaciones de humo HTTP.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ OpenAPI 3.0 validado.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ ColecciÃƒÆ’Ã‚Â³n Postman v3 con 57 peticiones, 97 aserciones y casos de error.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Entorno, fixture y wrapper de ejecuciÃƒÆ’Ã‚Â³n/limpieza.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ README con instalaciÃƒÆ’Ã‚Â³n, usuarios demo, endpoints, pruebas y entrega.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ RevisiÃƒÆ’Ã‚Â³n de accesibilidad y responsive; header mÃƒÆ’Ã‚Â³vil corregido.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ `npm audit` sin vulnerabilidades.

---

## 9. Criterios de aceptaciÃƒÆ’Ã‚Â³n

1. `npm install` y `npm run db:init` funcionan con MySQL local (o `docker compose up -d db`).
2. `npm run dev` levanta la app en `http://localhost:3000`.
3. Los 3 usuarios demo pueden iniciar sesiÃƒÆ’Ã‚Â³n y ven pantallas distintas por rol.
4. Un ciudadano crea un reporte, lo ve en ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œMis reportesÃƒÂ¢Ã¢â€šÂ¬Ã‚Â y recibe folio + enlace pÃƒÆ’Ã‚Âºblico.
5. Un supervisor lo asigna a una cuadrilla, lo pasa a `en_proceso`, sube la evidencia de cierre y lo marca `resuelto`; el historial refleja cada cambio.
6. El enlace pÃƒÆ’Ã‚Âºblico muestra el avance sin correo, boleta ni coordenadas exactas.
7. Las validaciones devuelven `400` con mensajes claros; sin sesiÃƒÆ’Ã‚Â³n `401`; rol incorrecto `403`; duplicados `409`.
10. El README permite a otra persona levantar el proyecto sin ayuda.

---

## 10. Riesgos y mitigaciones

| Riesgo | MitigaciÃƒÆ’Ã‚Â³n |
|---|---|
| MySQL no instalado | `docker-compose.yml` + instrucciones; mensaje de error claro |
| Sin conexiÃƒÆ’Ã‚Â³n a internet para mapas | Fallback SVG/CSS; MapLibre se carga por CDN solo si estÃƒÆ’Ã‚Â¡ disponible |
| Fotos pesadas | LÃƒÆ’Ã‚Â­mite de 5 MB por archivo, mÃƒÆ’Ã‚Â¡ximo 3 fotos, tipos permitidos y validaciÃƒÆ’Ã‚Â³n de firma real |
| Sesiones en memoria en producciÃƒÆ’Ã‚Â³n | `express-mysql-session` por defecto; memoria solo para pruebas |
| CSRF | `sameSite=lax`, verificaciÃƒÆ’Ã‚Â³n de `Origin` en mutaciones, token CSRF opcional |
| XSS | `textContent` en el cliente, escape en plantillas, `helmet` |
| Datos personales | El endpoint pÃƒÆ’Ã‚Âºblico solo expone campos permitidos |
| Alcance excesivo | MVP por fases; cada fase deja la app ejecutable |

---

## 11. CÃƒÆ’Ã‚Â³mo se ejecuta

```bash
# 1. Instalar
npm install

# 2. Configurar
copy .env.example .env
# editar DB_USER, DB_PASSWORD, SESSION_SECRET

# 3. Crear base y semillas (destructivo)
npm run db:init

# 4. Arrancar
npm run dev
# http://localhost:3000

# 5. Pruebas unitarias

# 6. Pruebas de humo (con el servidor encendido, en otra terminal)
```

El usuario de MySQL debe tener permisos sobre `reportamx_db`; el README raÃƒÆ’Ã‚Â­z incluye el SQL para crear `reportamx_web` sin usar `root`.

Usuarios demo (solo desarrollo):

| Rol | Correo | ContraseÃƒÆ’Ã‚Â±a |
|---|---|---|
| Ciudadano | `ciudadano@technova.mx` | `Demo#2026` |
| Supervisor | `supervisor@technova.mx` | `Demo#2026` |
| Admin | `admin@technova.mx` | `Demo#2026` |

---

## 12. Estado de entrega

Las fases 1 a 5 estÃƒÆ’Ã‚Â¡n implementadas. El proyecto queda listo para demostraciÃƒÆ’Ã‚Â³n y entrega acadÃƒÆ’Ã‚Â©mica.

VerificaciÃƒÆ’Ã‚Â³n final:

- `npm audit`: 0 vulnerabilidades.

Pendiente opcional: capturas y guion de exposiciÃƒÆ’Ã‚Â³n.