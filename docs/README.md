# DocumentaciÃƒÆ’Ã‚Â³n del proyecto TechNova / ReportaMX


---

## ÃƒÆ’Ã‚Ândice

| Documento | QuÃƒÆ’Ã‚Â© contiene | CuÃƒÆ’Ã‚Â¡ndo leerlo |
|---|---|---|
| [`ANALISIS_TEORIA.md`](./ANALISIS_TEORIA.md) | DisecciÃƒÆ’Ã‚Â³n del portafolio `2026-PW-GuerreroCatilloJosue`: quÃƒÆ’Ã‚Â© enseÃƒÆ’Ã‚Â±a cada parcial, patrones, convenciones, brechas y trazabilidad teorÃƒÆ’Ã‚Â­a ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ TechNova. | Para entender de dÃƒÆ’Ã‚Â³nde sale cada decisiÃƒÆ’Ã‚Â³n. |
| [`PLAN_PROYECTO.md`](./PLAN_PROYECTO.md) | Arquitectura, stack recomendado, modelo de datos, endpoints, pantallas, fases y criterios de aceptaciÃƒÆ’Ã‚Â³n. | Para ver el plan completo. |
| [`PANTALLAS_Y_FLUJOS.md`](./PANTALLAS_Y_FLUJOS.md) | EspecificaciÃƒÆ’Ã‚Â³n funcional de las 15 pantallas: campos, validaciones, endpoints, estados, accesibilidad y privacy. | Antes de maquetar o programar una pantalla. |
| [`DECISION_STACK.md`](./DECISION_STACK.md) | Comparativo Express vanilla vs. Next.js vs. demo estÃƒÆ’Ã‚Â¡tica, con esfuerzo, dependencias y recomendaciÃƒÆ’Ã‚Â³n. | Para elegir el stack. |
| [`openapi.yaml`](./openapi.yaml) | Contrato OpenAPI 3.0.3 con las rutas de las fases 1ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“4, 22 esquemas y errores uniformes. | Para generar clientes, mocks, Postman o validar la implementaciÃƒÆ’Ã‚Â³n. |
| [`HANDOFF.md`](./HANDOFF.md) | Resumen de estado, decisiones, hallazgos y mensaje listo para pegar en un chat nuevo. | Al retomar el proyecto en otra conversaciÃƒÆ’Ã‚Â³n. |
| [`GUION_DEMO.md`](./GUION_DEMO.md) | Guion de demostraciÃƒÆ’Ã‚Â³n de 10ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“15 minutos con ciudadano, staff, admin y pruebas. | Para presentar el proyecto. |
| [`REVISION_ENTREGABLES_EQUIPO.md`](./REVISION_ENTREGABLES_EQUIPO.md) | RevisiÃƒÆ’Ã‚Â³n de los entregables del equipo (requerimientos, matriz de riesgos, UML, SQL, diccionario de datos, wireframe, mapa de navegaciÃƒÆ’Ã‚Â³n): quÃƒÆ’Ã‚Â© aportan, quÃƒÆ’Ã‚Â© contradicen y quÃƒÆ’Ã‚Â© decidir. | Antes de cerrar el alcance y el modelo de datos. |

---

## Estado actual

- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ AnÃƒÆ’Ã‚Â¡lisis del curso completo (tres parciales + Postman).
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ AnÃƒÆ’Ã‚Â¡lisis de la implementaciÃƒÆ’Ã‚Â³n de referencia `TechNovacoding` (backend + 15 pantallas).
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ IdentificaciÃƒÆ’Ã‚Â³n del producto: **ReportaMX**, reportes ciudadanos de infraestructura urbana.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Modelo de datos implementado: 14 tablas en MySQL 8.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Contrato de API validado y actualizado con las rutas de la Fase 1.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ EspecificaciÃƒÆ’Ã‚Â³n de pantallas.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Plan de pruebas.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ RevisiÃƒÆ’Ã‚Â³n de los entregables del equipo.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Roles definidos: 3 con cuenta (`ciudadano`, `supervisor`, `admin`); la cuadrilla es un catÃƒÆ’Ã‚Â¡logo operativo sin login.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Fase 2 terminada:** categorÃƒÆ’Ã‚Â­as, reportes con fotos, folio, prioridad, duplicados, lÃƒÆ’Ã‚Â­mite diario, mis reportes, detalle, historial, cancelaciÃƒÆ’Ã‚Â³n, confirmaciones y enlace pÃƒÆ’Ã‚Âºblico.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Fase 3 terminada:** bandeja operativa, asignaciÃƒÆ’Ã‚Â³n de cuadrillas, mÃƒÆ’Ã‚Â¡quina de estados, evidencia de cierre, notificaciones, usuarios, mÃƒÆ’Ã‚Â©tricas, permisos y auditorÃƒÆ’Ã‚Â­a.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Fase 4 terminada:** mapa pÃƒÆ’Ã‚Âºblico MapLibre/OpenFreeMap con fallback, estadÃƒÆ’Ã‚Â­sticas, reportes cercanos, encuesta y perfil con cambio de contraseÃƒÆ’Ã‚Â±a.
- ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ **Fase 5 terminada:** colecciÃƒÆ’Ã‚Â³n Postman v3 (57 peticiones / 97 aserciones), lint, revisiÃƒÆ’Ã‚Â³n de accesibilidad/responsive y entrega documentada.
- ÃƒÂ°Ã…Â¸Ã…Â½Ã¢â‚¬Å“ **Proyecto listo para demostraciÃƒÆ’Ã‚Â³n y entrega acadÃƒÆ’Ã‚Â©mica.**

---

## Decisiones cerradas

- **Stack:** Express 5 + MySQL 8 + HTML/CSS/JS vanilla, sin build.
- **Alcance:** MVP completo por fases; cada fase deja una app ejecutable.
- **Mapa:** MapLibre + OpenFreeMap con fallback SVG (Fase 4).
- **Fotos:** subida local con `multer`, hasta 3 imÃƒÆ’Ã‚Â¡genes JPG/PNG/WebP de 5 MB con validaciÃƒÆ’Ã‚Â³n de firma real (Fases 2ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“3).
- **Permisos:** matriz por rol y mÃƒÆ’Ã‚Â³dulo validada en el servidor; el admin conserva todos los permisos.
- **AuditorÃƒÆ’Ã‚Â­a:** las acciones administrativas se registran en `auditoria_admin`.
- **Base de datos:** MySQL nativo; `BasedeDtos.sql` completado con folio, token pÃƒÆ’Ã‚Âºblico, prioridad, asignaciones, notificaciones y tokens de cuenta.
- **AutenticaciÃƒÆ’Ã‚Â³n:** sesiÃƒÆ’Ã‚Â³n en servidor con cookie `HttpOnly`; nunca JWT en `localStorage`.
- **Roles:** 3 con cuenta; la cuadrilla no inicia sesiÃƒÆ’Ã‚Â³n.
- **Correo:** modo desarrollo por consola; SMTP real queda como mejora.

---

## Principios del proyecto

1. **La API es el activo reutilizable.** El frontend puede cambiar; el contrato y la base no.
2. **Validar en dos capas.** Cliente para UX, servidor para seguridad.
3. **SesiÃƒÆ’Ã‚Â³n en servidor, cookie `HttpOnly`.** No JWT en `localStorage`.
4. **El menÃƒÆ’Ã‚Âº oculta, el servidor protege.** Los roles se validan en cada endpoint.
5. **Nada de `prompt`/`confirm` para flujos crÃƒÆ’Ã‚Â­ticos.** Formularios accesibles.
6. **Privacidad por diseÃƒÆ’Ã‚Â±o.** El enlace pÃƒÆ’Ã‚Âºblico no expone identidad ni coordenadas exactas.
7. **La documentaciÃƒÆ’Ã‚Â³n refleja el funcionamiento actual de la aplicaciÃƒÆ’Ã‚Â³n.**

---

## CÃƒÆ’Ã‚Â³mo se ejecuta

```bash
npm install
copy .env.example .env
# editar DB_USER, DB_PASSWORD y SESSION_SECRET
npm run db:init
npm run dev
# http://localhost:3000
```

El usuario de MySQL debe tener permisos sobre `reportamx_db`. El README raÃƒÆ’Ã‚Â­z incluye el SQL para crear `reportamx_web` sin usar la cuenta de `root`.

Usuarios demo (solo desarrollo):

| Rol | Correo | ContraseÃƒÆ’Ã‚Â±a |
|---|---|---|
| Ciudadano | `ciudadano@technova.mx` | `Demo#2026` |
| Supervisor | `supervisor@technova.mx` | `Demo#2026` |
| Admin | `admin@technova.mx` | `Demo#2026` |

---

## Estructura del proyecto

```text
TechNovaProyectoWeb/
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ README.md              ÃƒÂ¢Ã¢â‚¬Â Ã‚Â guÃƒÆ’Ã‚Â­a de instalaciÃƒÆ’Ã‚Â³n y uso
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ docs/                  ÃƒÂ¢Ã¢â‚¬Â Ã‚Â esta carpeta
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ public/                ÃƒÂ¢Ã¢â‚¬Â Ã‚Â landing, auth, reportes, staff, mapa, encuesta y perfil
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ src/                   ÃƒÂ¢Ã¢â‚¬Â Ã‚Â Express, MySQL, modelos y controladores
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ server.js
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ .env.example
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ package.json
```

### Estructura de esta carpeta

```
docs/
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ README.md              ÃƒÂ¢Ã¢â‚¬Â Ã‚Â este ÃƒÆ’Ã‚Â­ndice
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ HANDOFF.md             ÃƒÂ¢Ã¢â‚¬Â Ã‚Â cÃƒÆ’Ã‚Â³mo retomar en otro chat
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ ANALISIS_TEORIA.md
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ PLAN_PROYECTO.md
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ PANTALLAS_Y_FLUJOS.md
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ DECISION_STACK.md
ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ REVISION_ENTREGABLES_EQUIPO.md
ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬ÂÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ openapi.yaml
```
