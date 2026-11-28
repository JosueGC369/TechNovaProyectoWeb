# Guion de demostraciÃƒÆ’Ã‚Â³n ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ReportaMX

DuraciÃƒÆ’Ã‚Â³n sugerida: 10ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“15 minutos. Antes de empezar:

```bash
npm install
npm run db:init
npm run dev
# http://localhost:3000
```

`npm run db:init` deja 8 reportes de ejemplo, 2 encuestas y 1 notificaciÃƒÆ’Ã‚Â³n sin
leer. La contraseÃƒÆ’Ã‚Â±a de todas las cuentas demo es `Demo#2026`.

---

## 1. Landing y transparencia (1 min)

1. Abre `http://localhost:3000`.
2. Muestra las estadÃƒÆ’Ã‚Â­sticas reales: reportes, resueltos y colonias.
3. Entra a **Mapa de colonia** desde la navegaciÃƒÆ’Ã‚Â³n.
4. Explica que las zonas estÃƒÆ’Ã‚Â¡n agregadas a 2 decimales y que no se muestran
   reportes individuales ni cancelados.
5. Pulsa **Buscar cerca de mÃƒÆ’Ã‚Â­** si el navegador permite ubicaciÃƒÆ’Ã‚Â³n; si no,
   muestra las tarjetas con datos de ejemplo.

## 2. Ciudadano: crear un reporte (3 min)

1. Inicia sesiÃƒÆ’Ã‚Â³n con `ciudadano@technova.mx` / `Demo#2026`.
2. Abre **Crear reporte**.
3. Llena tÃƒÆ’Ã‚Â­tulo, categorÃƒÆ’Ã‚Â­a, riesgo, descripciÃƒÆ’Ã‚Â³n y coordenadas.
4. Adjunta una foto JPG/PNG/WebP de menos de 5 MB.
5. Si aparece el panel de duplicados, muestra:
   - folio, tÃƒÆ’Ã‚Â­tulo y distancia de los candidatos;
   - **TambiÃƒÆ’Ã‚Â©n me afecta**;
   - **Es un reporte distinto, continuar**.
6. Publica y muestra el folio `RMX-ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦` y el enlace pÃƒÆ’Ã‚Âºblico.
7. Abre **Mis reportes**, filtra por estatus y entra al detalle.
8. Copia el enlace pÃƒÆ’Ã‚Âºblico y ÃƒÆ’Ã‚Â¡brelo en una ventana privada: no muestra nombre,
   correo, id ni coordenadas.

## 3. Supervisor: operar el reporte (3 min)

1. Cierra sesiÃƒÆ’Ã‚Â³n y entra con `supervisor@technova.mx` / `Demo#2026`.
2. Abre **Bandeja operativa**.
3. Muestra las 4 mÃƒÆ’Ã‚Â©tricas, los filtros y la prioridad.
4. Pulsa **Gestionar** en un reporte abierto.
5. Asigna una cuadrilla con comentario.
6. Cambia a **En proceso**.
7. Intenta resolver sin evidencia: muestra el error `EVIDENCE_REQUIRED`.
8. Sube una foto de cierre y marca **Resuelto**.
9. Abre el historial: asignaciÃƒÆ’Ã‚Â³n, estatus, evidencia y cierre.

## 4. AdministraciÃƒÆ’Ã‚Â³n (2 min)

1. Entra con `admin@technova.mx` / `Demo#2026`.
2. **Usuarios:** filtra, cambia un rol/estado y muestra que no puede modificarse
   a sÃƒÆ’Ã‚Â­ mismo.
3. **MÃƒÆ’Ã‚Â©tricas:** muestra distribuciÃƒÆ’Ã‚Â³n por estatus, categorÃƒÆ’Ã‚Â­a y colonia.
4. Edita el tiempo de una categorÃƒÆ’Ã‚Â­a.
5. **Notificaciones:** muestra los avisos y marca uno como leÃƒÆ’Ã‚Â­do.

## 5. Calidad (2 min)

En otra terminal, con el servidor encendido:

```bash
```

Mensajes clave:

- `npm audit`: 0 vulnerabilidades.

## 6. Cierre

- El contrato estÃƒÆ’Ã‚Â¡ en `docs/openapi.yaml`.
- El estado y los pendientes estÃƒÆ’Ã‚Â¡n en `docs/HANDOFF.md`.
- `npm run db:init` reinicia la demo en cualquier momento.
