# Pantallas y flujos â€” especificaciÃ³n de referencia

> Destilado de la implementaciÃ³n `TechNovacoding/web` (15 pantallas) y de los patrones del portafolio `2026-PW-GuerreroCatilloJosue`.
>
> **Uso:** este documento describe *quÃ© debe hacer* cada pantalla, *quÃ© datos consume*, *quÃ© valida* y *quÃ© se debe corregir* respecto a la referencia. No es cÃ³digo; es el contrato funcional para construir `TechNovaProyectoWeb`.

Leyenda:

- âœ… **Conservar**: patrÃ³n correcto que conviene replicar.
- ðŸ”§ **Mejorar**: funciona, pero el proyecto nuevo debe resolverlo mejor.
- âŒ **Evitar**: decisiÃ³n de la referencia que no debe repetirse.

---

## 1. Inventario de pantallas

| # | Referencia | `data-page` | Propuesta en TechNova | Acceso |
|---|---|---|---|---|
| 1 | `Index.html` | `index` | `app.html` â€” panel ciudadano | Ciudadano (el staff pasa a `admin.html`) |
| 2 | `Login.html` | `login` | `login.html` | PÃºblico |
| 3 | `Registro.html` | `registro` | `registro.html` | PÃºblico |
| 4 | `Crearticket.html` | `crear` | `reporte-nuevo.html` | Ciudadano |
| 5 | `Misreportes.html` | `reportes` | `mis-reportes.html` | Ciudadano |
| 6 | `Perfilciudadano.html` | `perfil` | `perfil.html` | SesiÃ³n |
| 7 | `Mapacolonia.html` | `mapa` | `mapa.html` | PÃºblico / sesiÃ³n |
| 8 | `Encuestasatisfaccion.html` | `encuesta` | `encuesta.html` | Ciudadano dueÃ±o |
| 9 | `Supervisordashboard.html` | `supervisor` | `admin.html` â€” bandeja operativa | Supervisor / Admin |
| 10 | `Admindashboard.html` | `admin` | `admin-usuarios.html` + mÃ©tricas | Admin |
| 11 | `Notificaciones.html` | `notificaciones` | `notificaciones.html` | SesiÃ³n |
| 12 | `Publico.html` | `publico` | `seguimiento.html` | PÃºblico con token |
| 13 | `Verificarcorreo.html` | â€” | `verificar.html` | PÃºblico con token |
| 14 | â€” | â€” | `index.html` â€” landing pÃºblica | PÃºblico |
| 15 | â€” | â€” | `reporte.html` â€” detalle con lÃ­nea de tiempo | DueÃ±o / staff |

**Total propuesto:** 15 pantallas. La referencia no tiene landing pÃºblica ni detalle de reporte; el detalle se resuelve con un modal de historial dentro de "Mis reportes".

**Estado de implementación (fases 1–5):** las 15 pantallas están implementadas, incluyendo `index.html`, autenticación, panel, reportes, seguimiento, bandeja, administración, notificaciones, mapa, encuesta y perfil. La entrega incluye revisión de accesibilidad y diseño adaptable.

---

## 2. Shell de la aplicaciÃ³n

### 2.1 CÃ³mo funciona en la referencia

`js/app.js` se ejecuta antes que `js/pages.js` y hace lo siguiente:

1. Lee `document.body.dataset.page`.
2. Busca `[data-app-shell]`.
3. Genera el sidebar y el topbar con `innerHTML`.
4. Mueve el contenido original del shell a `.page-content`.
5. Ajusta `document.title`.
6. Filtra el menÃº segÃºn el rol guardado en `localStorage`.

```html
<body data-page="reportes">
  <div data-app-shell>
    <div class="page-heading">â€¦</div>
    <section class="card">â€¦</section>
  </div>
  <script src="js/api.js"></script>
  <script src="js/app.js"></script>
  <script src="js/pages.js"></script>
</body>
```

### 2.2 Problemas del patrÃ³n

- ðŸ”§ **`innerHTML` reemplaza el DOM**: cualquier listener registrado antes de `renderShell()` se pierde. En la referencia funciona por el orden de scripts, pero es frÃ¡gil.
- ðŸ”§ **El guard de sesiÃ³n es solo visual**: ocultar el enlace de admin no impide abrir `Admindashboard.html`; la protecciÃ³n real depende de que la API responda 401/403.
- âŒ **El usuario se guarda en `localStorage`** y se usa para decidir el menÃº; se puede editar desde DevTools.
- âŒ **Logout solo borra `localStorage`**: no invalida el token en el servidor.

### 2.3 Shell propuesto para TechNova

- Un Ãºnico `layout.js` que renderiza sidebar/topbar **antes** de montar el contenido, o HTML estÃ¡tico repetido con un partial generado en build.
- El menÃº se construye a partir de `GET /api/auth/me` (sesiÃ³n real), no de `localStorage`.
- El servidor protege las rutas privadas: si no hay sesiÃ³n, `302` a `login.html?next=â€¦`; si el rol no alcanza, `403`.
- El cliente usa `fetch` con `credentials: 'same-origin'` (cookie `HttpOnly`).
- DelegaciÃ³n de eventos en `document` para tablas y acciones dinÃ¡micas.
- `textContent` y un helper `escapeHtml()` para cualquier dato del usuario.

### 2.4 NavegaciÃ³n por rol

| Grupo | Enlace | Ciudadano | Supervisor | Admin |
|---|---|:--:|:--:|:--:|
| PRINCIPAL | Resumen | âœ… | âœ… | âœ… |
| PRINCIPAL | Mapa de colonia | âœ… | âœ… | âœ… |
| PRINCIPAL | Mis reportes | âœ… | â€” | â€” |
| PRINCIPAL | Crear reporte | âœ… | â€” | â€” |
| GESTIÃ“N | Bandeja operativa | â€” | âœ… | âœ… |
| GESTIÃ“N | Usuarios | â€” | â€” | âœ… |
| GESTIÃ“N | MÃ©tricas | â€” | âœ… | âœ… |
| CUENTA | Mi perfil | âœ… | âœ… | âœ… |
| CUENTA | Notificaciones | âœ… | âœ… | âœ… |
| â€” | Cerrar sesiÃ³n | âœ… | âœ… | âœ… |

Regla: **el menÃº oculta, el servidor protege**. Nunca al revÃ©s.

### 2.5 Topbar

- Breadcrumb: `TechNova / <tÃ­tulo de la pÃ¡gina>`.
- BotÃ³n de menÃº en mÃ³vil (`data-menu-toggle`).
- Campana de notificaciones con contador de no leÃ­das (`GET /api/notificaciones?leidas=false`).
- Chip de usuario: iniciales + nombre + rol.
- MenÃº desplegable: perfil, notificaciones, cerrar sesiÃ³n.

### 2.6 Responsive

- â‰¥1080 px: sidebar fijo de 252 px + contenido.
- 760â€“1080 px: se mantiene el sidebar; el grid de 4 columnas pasa a 2.
- <760 px: sidebar fuera de pantalla, botÃ³n hamburguesa, grids a 1 columna, topbar de 64 px.

---

## 3. Pantallas pÃºblicas

### 3.1 Landing (`index.html`)

**Objetivo:** explicar el producto y llevar a registro/login.

Secciones:

1. **Hero:** titular, subtÃ­tulo, CTA "Crear cuenta" y "Ver reportes en el mapa".
2. **Problema:** baches, luminarias, cables, drenaje, fugas, Ã¡rboles.
3. **CÃ³mo funciona:** 4 pasos â€” reporta â†’ se valida â†’ se asigna â†’ se resuelve.
4. **CategorÃ­as:** 6 tarjetas con icono y tiempo objetivo.
5. **EstadÃ­sticas pÃºblicas:** total de reportes, resueltos, tiempo promedio, colonias atendidas (`GET /api/publico/estadisticas`).
6. **Mapa resumido:** agregado por colonia, sin coordenadas exactas.
7. **Transparencia:** enlace de seguimiento por folio/token.
8. **CTA final + footer:** aviso de privacidad, crÃ©ditos del equipo, aÃ±o.

**Reglas:**

- âœ… Los datos de la landing son pÃºblicos y agregados.
- ðŸ”§ No mostrar correos, nombres ni coordenadas exactas.
- ðŸ”§ Si la API falla, la landing debe seguir viÃ©ndose (valores de respaldo y mensaje discreto).
- ðŸ”§ Cargar MapLibre solo si el usuario llega a la secciÃ³n del mapa (lazy load) o usar SVG de respaldo.

**Copy base de la referencia:** "Tu colonia, mÃ¡s cuidada", "Las mejoras empiezan con un reporte", "Una ciudad mejor se construye en equipo".

---

### 3.2 Login (`login.html`)

**Estructura:** una columna centrada con el formulario; sin panel de marca.

**Campos:**

| Campo | Tipo | ValidaciÃ³n cliente | Notas |
|---|---|---|---|
| `correo` | email | obligatorio, regex de correo, â‰¤150 | `autocomplete="email"` |
| `password` | password | obligatorio, 8â€“128 | `autocomplete="current-password"`, botÃ³n mostrar/ocultar |

**Flujo:**

1. `POST /api/auth/login` con `{ correo, password }`.
2. Ã‰xito `200`: el servidor crea/regenera la sesiÃ³n y devuelve `{ usuario }`. La cookie `HttpOnly` viaja sola.
3. Error `401`: "Correo o contraseÃ±a incorrectos." (no revelar cuÃ¡l fallÃ³).
4. Error `403`: cuenta pendiente o suspendida, con enlace a verificaciÃ³n.
5. Error `429`: demasiados intentos, indicar espera.
6. Redirigir a `next` validado (solo rutas internas) o al inicio segÃºn el rol: `app.html` para ciudadano y `admin.html` para supervisor y administrador.

**Mejoras sobre la referencia:**

- âŒ No guardar token ni usuario en `localStorage`.
- âœ… Mantener el rate limit de login (8 intentos por ventana).
- ðŸ”§ Deshabilitar el botÃ³n mientras se envÃ­a y restaurar su texto en `finally`.
- ðŸ”§ `aria-live="polite"` en el aviso global y `aria-invalid` por campo.
- ðŸ”§ Enlace "Crear cuenta".

---

### 3.3 Registro (`registro.html`)

**Campos:**

| Campo | Regla |
|---|---|
| `nombre` | 2â€“100, letras, espacios, apÃ³strofes y guiones |
| `correo` | email vÃ¡lido, â‰¤150, se normaliza a minÃºsculas |
| `password` | 8â€“128, mayÃºscula, minÃºscula, nÃºmero y sÃ­mbolo; â‰¤72 bytes para bcrypt |
| `password_confirmacion` | igual a `password` (validaciÃ³n de cliente) |

**Flujo:**

1. `POST /api/auth/registro`.
2. `201`: "Registro recibido. Revisa tu correo para verificar tu cuenta."
3. `409`: "Ya existe una cuenta con ese correo."
4. `503`: no se pudo enviar el correo; ofrecer reenviar.

**DecisiÃ³n de alcance:** la referencia exige verificaciÃ³n por correo y devuelve `503` si no hay SMTP. Para el MVP acadÃ©mico conviene:

- **Modo desarrollo:** el enlace de verificaciÃ³n se imprime en la consola del servidor y la cuenta se crea activa (sin SMTP).
- **Modo producciÃ³n:** verificaciÃ³n real con nodemailer y tokens de 24 h.

AsÃ­ el proyecto se puede demostrar sin configurar un correo.

---

### 3.4 Verificar correo (`verificar.html`)

- Token en `?token=â€¦`.
- `POST /api/auth/verificar-correo`.
- Estados: verificando, Ã©xito, token invÃ¡lido/vencido, reenviar.
- La referencia usa un botÃ³n; mejor verificar automÃ¡ticamente al cargar y mostrar el resultado.

### 3.5 Seguimiento pÃºblico (`seguimiento.html?token=â€¦`)

**Objetivo:** que cualquiera con el enlace vea el avance sin datos personales.

**Datos permitidos:**

- Folio (`RMX-000123`).
- TÃ­tulo y descripciÃ³n.
- CategorÃ­a, colonia, nivel de riesgo.
- Estatus y fechas (creaciÃ³n, lÃ­mite, cierre).
- Evidencias (URLs pÃºblicas).
- Historial de estatus **sin** nombre del usuario que actuÃ³.

**Datos prohibidos:**

- Nombre, correo, boleta, `id_usuario`, `id_ciudadano`.
- Coordenadas exactas; solo colonia o ubicaciÃ³n aproximada.
- Comentarios internos del staff.
- Token de otros reportes.

**Flujo:**

1. `GET /api/publico/reportes/:token`.
2. `404`: "El enlace no existe o venciÃ³."
3. Renderizar lÃ­nea de tiempo y evidencias.
4. CTA: "Reportar una falla similar" â†’ registro.

**Mejoras:**

- ðŸ”§ La referencia devuelve la descripciÃ³n completa; el nuevo proyecto debe advertir al ciudadano que no escriba datos personales y, si es necesario, filtrar patrones de correo/telÃ©fono.
- ðŸ”§ AÃ±adir `Cache-Control: no-store` y `Referrer-Policy: no-referrer`.
- ðŸ”§ El token debe ser UUID v4 aleatorio, no el id del reporte.

---

## 4. Pantallas del ciudadano

### 4.1 Panel / Resumen (`app.html`)

**Bloques:**

1. **Saludo y CTA:** "Tu colonia, mÃ¡s cuidada" + botÃ³n "Crear reporte".
2. **4 tarjetas:** total, abiertos, en proceso, resueltos.
3. **Actividad reciente:** Ãºltimos 5 reportes (folio, tÃ­tulo, categorÃ­a, estatus, fecha).
4. **Reportes en tu zona:** mapa agregado + enlace al mapa completo.
5. **QuÃ© puedes reportar:** 3 bloques de categorÃ­as.

**Datos:**

- `GET /api/reportes/mios?limit=5&page=1` para la tabla.
- `GET /api/reportes/mios/estadisticas` (nuevo) o calcular sobre la respuesta paginada.
- `GET /api/publico/mapa-calor?colonia=â€¦` para el mapa.

**Mejoras:**

- ðŸ”§ La referencia calcula las mÃ©tricas recorriendo *todos* los reportes descargados; con paginaciÃ³n se rompe. El nuevo backend debe devolver conteos agregados.
- ðŸ”§ Si no hay sesiÃ³n, mostrar estado vacÃ­o con CTA, no un error.
- âœ… La tabla tiene estados de carga, vacÃ­o y error.

---

### 4.2 Crear reporte (`reporte-nuevo.html`)

**Formulario:**

| Campo | Tipo | Regla | Obligatorio |
|---|---|---|---|
| `titulo` | text | 5â€“150 | SÃ­ |
| `id_categoria` | select | categorÃ­a existente | SÃ­ |
| `nivel_riesgo` | select | Bajo / Medio / Alto | SÃ­ |
| `descripcion` | textarea | 10â€“5000 | SÃ­ |
| `latitud` | number | âˆ’90 a 90 | SÃ­ |
| `longitud` | number | âˆ’180 a 180 | SÃ­ |
| `direccion_aproximada` | text | â‰¤255 | No |
| `colonia` | text | â‰¤100 | No |
| `codigo_postal` | text | 5 dÃ­gitos | No |
| `fotos` | file | hasta 3, JPG/PNG/WebP, â‰¤5 MB c/u | No |

**Acciones:**

- BotÃ³n "Usar mi ubicaciÃ³n actual" â†’ `navigator.geolocation.getCurrentPosition` con `enableHighAccuracy: true`, timeout 10 s. Rellenar lat/lng con 8 decimales.
- Vista previa de fotos con `URL.createObjectURL`, revocando la URL al cargar.
- ValidaciÃ³n en vivo por campo (`blur`/`input`) y resumen al enviar.
- EnvÃ­o `multipart/form-data` a `POST /api/reportes`.

**Reglas de negocio del servidor:**

- Solo rol Ciudadano.
- LÃ­mite diario configurable (por ejemplo 5).
- Duplicado si hay reportes abiertos/en proceso de la misma categorÃ­a dentro de un radio (por ejemplo 30 m).
- Si hay duplicados y no se envÃ­a `forzar=true`, responder `409 POSSIBLE_DUPLICATE` con candidatos.
- Calcular `fecha_limite` con el `tiempo_max_horas` de la categorÃ­a.
- Generar `token_publico` UUID y folio.
- Registrar historial inicial "Reporte creado".

**UX de duplicados (mejora clave):**

La referencia usa `window.confirm` con una lista de candidatos. El nuevo proyecto debe mostrar un panel con:

- Folio, tÃ­tulo y distancia de cada candidato.
- BotÃ³n "TambiÃ©n me afecta" (confirmar) por candidato.
- BotÃ³n "Es un reporte distinto, continuar" (envÃ­a `forzar=true`).

**Estados:**

- Cargando categorÃ­as.
- Error de categorÃ­as: bloquear envÃ­o con mensaje.
- Enviando: botÃ³n deshabilitado, texto "Enviandoâ€¦".
- Ã‰xito: folio, enlace pÃºblico y botÃ³n "Ver mi reporte".

---

### 4.3 Mis reportes (`mis-reportes.html`)

**Tabla:** folio, tÃ­tulo/zona, categorÃ­a, estatus, fecha, acciones.

**Filtros:**

- BÃºsqueda por folio o tÃ­tulo (cliente sobre la pÃ¡gina cargada; servidor para paginaciÃ³n).
- Estatus: todos, Abierto, En proceso, Resuelto, Cancelado.
- BotÃ³n actualizar.

**Acciones por fila:**

- Ver detalle.
- Ver historial (en la referencia, panel expandible).
- Compartir enlace pÃºblico (Web Share API o portapapeles).
- Cancelar (solo si estÃ¡ Abierto).
- Calificar (solo si estÃ¡ Resuelto y sin encuesta).

**Mejoras:**

- ðŸ”§ La referencia genera botones de compartir/cancelar/calificar para los primeros 8 resultados en un bloque aparte; es confuso. Mejor acciones dentro de cada fila o un menÃº "â‹¯".
- ðŸ”§ PaginaciÃ³n real y contador.
- ðŸ”§ ConfirmaciÃ³n con motivo para cancelar (la referencia usa `window.prompt`).
- ðŸ”§ Mostrar badge de "encuesta pendiente".

---

### 4.4 Detalle del reporte (`reporte.html?id=â€¦`)

Pantalla nueva (la referencia no la tiene).

**Bloques:**

1. Encabezado: folio, estatus, categorÃ­a, riesgo.
2. Datos: tÃ­tulo, descripciÃ³n, colonia, direcciÃ³n aproximada, CP.
3. Mapa: ubicaciÃ³n exacta solo para el dueÃ±o y staff; aproximada para otros.
4. Evidencias: fotos del ciudadano y del cierre.
5. LÃ­nea de tiempo: estatus anterior â†’ nuevo, comentario, fecha, autor (solo staff ve el nombre).
6. Acciones: compartir, cancelar, confirmar (si es de otro ciudadano), encuesta.
7. Aviso de privacidad.

**Endpoints:**

- `GET /api/reportes/:id`
- `GET /api/reportes/:id/historial`
- `GET /api/reportes/:id/enlace`

**Regla de acceso:** dueÃ±o, supervisor o admin.

---

### 4.5 Perfil (`perfil.html`)

**Datos:** nombre, correo, rol, estado de cuenta, fecha de registro.

**Acciones:**

- Cambiar contraseÃ±a con el formulario que pide la contraseÃ±a actual.
- Cerrar sesiÃ³n.
- Descargar mis datos (opcional, privacidad).

**Mejoras:**

- ðŸ”§ La referencia solo muestra datos; no permite editar nombre ni contraseÃ±a.
- ðŸ”§ Mostrar "correo verificado" con badge.

---

### 4.6 Notificaciones (`notificaciones.html`)

**Lista:** mensaje, fecha, estado leÃ­da/no leÃ­da, enlace al reporte.

**Acciones:**

- Marcar como leÃ­da (`PATCH /api/notificaciones/:id/leida`).
- Marcar todas como leÃ­das (nuevo).
- Filtrar no leÃ­das.

**Origen de notificaciones:**

- AsignaciÃ³n de cuadrilla.
- Cambio de estatus.
- Cierre con evidencia.
- Encuesta disponible.

**Mejoras:**

- ðŸ”§ Contador en la campana del topbar.
- ðŸ”§ No usar `innerHTML` con mensajes del servidor sin escapar.

---

### 4.7 Encuesta (`encuesta.html?reporte=â€¦`)

**Campos:**

- Folio (precargado desde query o manual).
- CalificaciÃ³n 1â€“5.
- Comentarios â‰¤2000.

**Reglas:**

- Solo el dueÃ±o.
- Solo si el reporte estÃ¡ Resuelto.
- Una encuesta por reporte (`UNIQUE(id_reporte)`).
- `409` si ya existe.

**Mejoras:**

- ðŸ”§ La referencia pide escribir el folio aunque venga por query; el nuevo proyecto debe ocultarlo si viene en la URL.
- ðŸ”§ Mostrar estrellas accesibles (radio buttons) en lugar de un `<select>`.
- ðŸ”§ Confirmar el reporte evaluado (tÃ­tulo/fecha) antes de enviar.

---

## 5. Pantallas del staff

### 5.1 Bandeja operativa (`admin.html`)

**Acceso:** Supervisor y Administrador.

**Bloques:**

1. **3 tarjetas:** abiertos, en proceso, resueltos.
2. **Filtros:** bÃºsqueda, estatus, riesgo, categorÃ­a, colonia, orden (prioridad/fecha).
3. **Tabla:** folio, reporte/zona, categorÃ­a, estatus, riesgo, prioridad, cuadrilla, acciones.
4. **Acciones:** asignar, cambiar estatus, reclasificar, subir evidencia de cierre.

**Reglas por rol:**

| AcciÃ³n | Supervisor | Admin |
|---|:--:|:--:|
| Ver todos | âœ… | âœ… |
| Asignar cuadrilla | âœ… | âœ… |
| Cambiar estatus | âœ… | âœ… |
| Reclasificar | âœ… | âœ… |
| Subir evidencia de cierre | âœ… | âœ… |
| Editar prioridad | âœ… | âœ… |

**MÃ¡quina de estados:**

```
Abierto â”€â”€â–º En proceso â”€â”€â–º Resuelto
   â”‚            â”‚              â”‚
   â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â–º Cancelado
```

Reglas:

- `Resuelto` y `Cancelado` son terminales.
- No se puede cambiar estatus de un reporte cerrado (`409`).
- `Cancelado` solo lo puede solicitar el dueÃ±o si estÃ¡ `Abierto`; el staff puede cancelar con justificaciÃ³n (decisiÃ³n a documentar).
- Cada cambio exige `comentario_justificacion` de 3â€“1000 caracteres.
- Cada cambio escribe en `historial_seguimiento` y crea una notificaciÃ³n al ciudadano.
- `fecha_cierre` se llena al pasar a `Resuelto` o `Cancelado`.

**Prioridad:**

La referencia tiene columna `prioridad` pero **ningÃºn endpoint la actualiza**. Propuesta:

```
prioridad = peso_riesgo + peso_antigÃ¼edad + peso_confirmaciones + peso_categorÃ­a
```

Ejemplo:

| Factor | Puntos |
|---|---|
| Riesgo Bajo / Medio / Alto | 0 / 10 / 25 |
| Horas desde creaciÃ³n (tope 48) | +1 por hora |
| Confirmaciones ciudadanas (tope 10) | +2 por confirmaciÃ³n |
| CategorÃ­a crÃ­tica (cables, fugas) | +10 |
| Plazo vencido | +30 |

El cÃ¡lculo puede ser:

- **On read:** `ORDER BY` con una expresiÃ³n SQL (simple, siempre actualizado).
- **On write:** job o trigger al cambiar riesgo/confirmaciones (mÃ¡s complejo).

Para el MVP: calcular en la consulta y mostrar el nÃºmero; permitir ajuste manual solo a Supervisor/Admin.

**Mejoras:**

- âŒ La referencia usa `window.prompt` para asignar, cambiar estatus y reclasificar. Es frÃ¡gil y no accesible. El nuevo proyecto debe usar un panel lateral o modal con formulario.
- ðŸ”§ Mostrar el detalle del reporte antes de actuar.
- ðŸ”§ Evitar `prompt` para la justificaciÃ³n; usar textarea con contador.
- ðŸ”§ Confirmar la asignaciÃ³n con el nombre de la cuadrilla, no con un ID.

---

### 5.2 Usuarios (`admin-usuarios.html`)

**Tabla:** nombre, correo, rol, estado, fecha de registro, acciones.

**Filtros:** bÃºsqueda por nombre/correo, rol, estado.

**Acciones:**

- Cambiar estado: `pendiente` / `activo` / `suspendido`.
- Cambiar rol: Ciudadano / Supervisor / Administrador.
- Eliminar cuenta (con confirmaciÃ³n y reglas de integridad).

**Reglas:**

- Solo Administrador.
- No permitir que un admin se quite a sÃ­ mismo el rol o se elimine.
- No eliminar usuarios con reportes: desactivar (`estado = 'suspendido'`) en lugar de `DELETE`.
- Al cambiar rol, registrar auditorÃ­a.
- La asignaciÃ³n de cuadrilla se hace desde el reporte, no desde la cuenta: la cuadrilla no es un rol de usuario.

**Mejoras:**

- ðŸ”§ La referencia usa `prompt` y `confirm`; el nuevo proyecto debe usar formularios.
- ðŸ”§ Mostrar el rol y estado como badges.
- ðŸ”§ PaginaciÃ³n y contador.

---

### 5.3 MÃ©tricas y administraciÃ³n (`admin-metricas.html` o pestaÃ±a)

**Bloques:**

1. Encuestas respondidas (total).
2. CalificaciÃ³n promedio (sobre 5).
3. DistribuciÃ³n 1â€“5.
4. Cuentas pendientes.
5. Reportes por estatus, categorÃ­a y colonia.
6. Tiempo promedio de cierre vs. tiempo objetivo.
7. Tiempos mÃ¡ximos por categorÃ­a (editable).
8. Permisos por rol (matriz lectura/escritura/ejecuciÃ³n).

**Endpoints:**

- `GET /api/admin/metricas`
- `GET /api/admin/encuestas/metricas`
- `GET /api/categorias`
- `PUT /api/categorias/:id`
- `GET /api/admin/permisos`
- `PUT /api/admin/permisos`

**Mejoras:**

- ðŸ”§ La referencia muestra la distribuciÃ³n como texto (`5 â˜…: 3 Â· 4 â˜…: 2`); mejor un grÃ¡fico de barras CSS.
- ðŸ”§ Los permisos se editan fila por fila; mejor guardar el lote completo con un botÃ³n.
- ðŸ”§ Validar que el tiempo mÃ¡ximo sea entero entre 1 y 8760 horas.

---

### 5.4 Mapa (`mapa.html`)

**Referencia:** mapa esquemÃ¡tico con CSS (grid, calles, puntos absolutos). No es un mapa real.

**Propuesta:**

- **OpciÃ³n A (recomendada):** MapLibre + OpenFreeMap, con capa de cÃ­rculos agregados por celda (~110 m). Sin API key.
- **OpciÃ³n B:** SVG estÃ¡tico con proyecciÃ³n simple, sin dependencias ni internet.

**Datos:**

- `GET /api/publico/mapa-calor?colonia=&categoria=`
- Respuesta: `[{ lat, lng, peso }]`, coordenadas redondeadas a 2 decimales.
- Excluir `Cancelado`.
- No devolver reportes individuales.

**Controles:**

- Filtro por colonia y categorÃ­a.
- Leyenda de intensidad.
- BotÃ³n "Buscar cerca de mÃ­" â†’ geolocalizaciÃ³n + `GET /api/reportes/cercanos?lat=&lng=&radio_m=1000`.
- Tarjetas de incidencias cercanas con botÃ³n "TambiÃ©n me afecta".

**Privacidad:**

- El mapa pÃºblico nunca muestra la ubicaciÃ³n exacta de un reporte individual.
- Las celdas deben tener un mÃ­nimo de reportes (por ejemplo 3) para mostrarse; si no, agrupar en "otros".

---

## 6. Inventario de componentes

| Componente | Clase / atributo | Uso |
|---|---|---|
| Marca | `.brand`, `.brand-mark`, `.brand-name`, `.brand-caption` | Sidebar, auth, pÃºblico |
| Sidebar | `.sidebar`, `.nav-list`, `.nav-link`, `.nav-label` | Shell |
| Topbar | `.topbar`, `.breadcrumb`, `.top-actions`, `.icon-button`, `.user-chip`, `.avatar` | Shell |
| Encabezado de pÃ¡gina | `.page-heading`, `.eyebrow`, `h1`, `.subtitle` | Todas |
| Tarjeta | `.card`, `.card-pad` | Contenedores |
| MÃ©trica | `.stat-card`, `.stat-head`, `.stat-value`, `.stat-foot`, `.stat-symbol` | Paneles |
| BotÃ³n | `.btn`, `.btn-secondary`, `.btn-danger`, `.btn-small`, `.link-button` | Acciones |
| Formulario | `.form-grid`, `.field`, `.field-full`, `.field-help`, `.form-actions` | Auth y reportes |
| Barra de herramientas | `.toolbar`, `.search` | Tablas |
| Tabla | `.table-wrap`, `table`, `th`, `td` | Listados |
| Folio | `.folio` | Identificador |
| Estatus | `.status`, `.status-abierto`, `.status-en-proceso`, `.status-resuelto`, `.status-cancelado` | Badges |
| Prioridad | `.priority` | Staff |
| Aviso | `.notice`, `.notice-error`, `.notice-success`, `.notice-info`, `.show` | Feedback |
| VacÃ­o | `.empty-state` | Sin datos |
| Carga | `.loading` | Espera |
| Mapa | `.map-panel`, `.map-grid`, `.map-road`, `.map-dot`, `.map-legend`, `.map-caption` | Mapas |
| Evidencia | `.evidence-list`, `.evidence-thumb` | Fotos |
| Carga de archivo | `.file-drop` | Fotos |
| Auth | `.auth-page`, `.auth-side`, `.auth-content`, `.auth-card`, `.auth-form`, `.auth-links`, `.auth-footer` | Login/registro |

---

## 7. Tokens de diseÃ±o de la referencia

```css
:root {
  --ink: #17231f;
  --muted: #6b7771;
  --green: #157347;
  --green-dark: #105b38;
  --green-soft: #e7f3eb;
  --lime: #d7ed79;
  --paper: #f5f7f4;
  --card: #ffffff;
  --line: #e4e9e4;
  --red: #b83b36;
  --amber: #a56811;
  --shadow: 0 18px 45px rgba(27, 55, 39, 0.08);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
```

**Paleta propuesta para TechNova (azul institucional + verde):**

| Token | Valor | Uso |
|---|---|---|
| `--azul-900` | `#0f2740` | Sidebar, hero |
| `--azul-700` | `#1e3a8a` | Enlaces, foco |
| `--azul-500` | `#2563eb` | BotÃ³n primario |
| `--verde-600` | `#0e7c66` | Ã‰xito, resuelto, riesgo bajo |
| `--ambar-500` | `#f59e0b` | En proceso, riesgo medio, advertencia |
| `--rojo-600` | `#dc2626` | Cancelado, riesgo alto, peligro |
| `--gris-500` | `#64748b` | Texto secundario |
| `--fondo` | `#f8fafc` | Fondo |
| `--borde` | `#e2e8f0` | Bordes |
| `--radio` | `12px` | Tarjetas |
| `--sombra` | `0 10px 30px rgba(15, 39, 64, .08)` | ElevaciÃ³n |

**TipografÃ­a:** `system-ui`, `Segoe UI`, Arial. Escala 1.25: 12, 14, 16, 20, 25, 31, 39 px.

**Espaciado:** base 4 px; usar 8, 12, 16, 24, 32, 48.

---

## 8. Matriz de endpoints por pantalla

| Pantalla | GET | POST | PATCH / PUT | DELETE |
|---|---|---|---|---|
| Landing | `/publico/estadisticas`, `/publico/mapa-calor` | â€” | â€” | â€” |
| Login | â€” | `/auth/login` | â€” | â€” |
| Registro | â€” | `/auth/registro` | â€” | â€” |
| Verificar | â€” | `/auth/verificar-correo`, `/auth/reenviar-verificacion` | â€” | â€” |
| Panel | `/reportes/mios`, `/reportes/mios/estadisticas`, `/publico/mapa-calor` | â€” | â€” | â€” |
| Crear reporte | `/categorias` | `/reportes` | â€” | â€” |
| Mis reportes | `/reportes/mios` | â€” | â€” | â€” |
| Detalle | `/reportes/:id`, `/reportes/:id/historial`, `/reportes/:id/enlace` | `/reportes/:id/confirmar`, `/reportes/:id/encuesta`, `/reportes/:id/cancelar` | â€” | â€” |
| Perfil | `/auth/me` | `/auth/logout` | â€” | â€” |
| Notificaciones | `/notificaciones` | â€” | `/notificaciones/:id/leida` | â€” |
| Encuesta | `/reportes/:id` | `/reportes/:id/encuesta` | â€” | â€” |
| Bandeja staff | `/reportes`, `/cuadrillas`, `/categorias` | `/reportes/:id/evidencias` | `/reportes/:id/estatus`, `/reportes/:id/asignar`, `/reportes/:id/categoria`, `/reportes/:id/prioridad` | â€” |
| Usuarios | `/admin/usuarios` | â€” | `/admin/usuarios/:id/rol`, `/admin/usuarios/:id/estado` | `/admin/usuarios/:id` |
| MÃ©tricas | `/admin/metricas`, `/admin/encuestas/metricas`, `/categorias`, `/admin/permisos` | â€” | `/categorias/:id`, `/admin/permisos` | â€” |
| Mapa | `/publico/mapa-calor`, `/reportes/cercanos` | `/reportes/:id/confirmar` | â€” | â€” |
| Seguimiento pÃºblico | `/publico/reportes/:token` | â€” | â€” | â€” |

---

## 9. Matriz de errores y mensajes

| HTTP | CÃ³digo | Mensaje base | DÃ³nde se muestra |
|---|---|---|---|
| 400 | `VALIDATION_ERROR` | "Revisa los datos del formulario." | Aviso global + campos |
| 400 | `INVALID_OR_EXPIRED_TOKEN` | "El enlace venciÃ³ o ya fue utilizado." | Pantalla de token |
| 401 | `AUTH_REQUIRED` | "Inicia sesiÃ³n para continuar." | Redirigir a login |
| 401 | `INVALID_CREDENTIALS` | "Correo o contraseÃ±a incorrectos." | Login |
| 403 | `FORBIDDEN` | "No tienes permiso para realizar esta acciÃ³n." | Aviso |
| 403 | `ACCOUNT_NOT_ACTIVE` | "La cuenta estÃ¡ pendiente o suspendida." | Login |
| 404 | `REPORT_NOT_FOUND` | "El reporte no existe." | Aviso |
| 404 | `TEAM_NOT_FOUND` | "La cuadrilla no existe o estÃ¡ inactiva." | Staff |
| 409 | `EMAIL_IN_USE` | "Ya existe una cuenta con ese correo." | Registro |
| 409 | `POSSIBLE_DUPLICATE` | "Hay reportes abiertos cercanos." | Crear reporte |
| 409 | `ALREADY_CONFIRMED` | "Ya confirmaste este reporte." | Mapa |
| 409 | `SURVEY_EXISTS` | "Este reporte ya tiene encuesta." | Encuesta |
| 409 | `REPORT_CLOSED` | "El reporte ya estÃ¡ cerrado." | Staff |
| 409 | `INVALID_REPORT_STATUS` | "Solo se pueden cancelar reportes abiertos." | Detalle |
| 413 | `FILE_TOO_LARGE` | "La imagen supera los 5 MB." | Crear reporte |
| 429 | `DAILY_REPORT_LIMIT` | "Alcanzaste el lÃ­mite diario de reportes." | Crear reporte |
| 429 | `TOO_MANY_LOGIN_ATTEMPTS` | "Demasiados intentos. Espera un momento." | Login |
| 500 | `INTERNAL_ERROR` | "OcurriÃ³ un error. Intenta de nuevo." | Aviso |
| 503 | `DB_UNAVAILABLE` | "El servicio no estÃ¡ disponible." | Aviso |

**Formato uniforme:**

```json
{
  "ok": false,
  "error": {
    "codigo": "VALIDATION_ERROR",
    "mensaje": "Revisa los datos del reporte.",
    "detalles": { "titulo": ["Debe tener al menos 5 caracteres."] }
  }
}
```

Ã‰xito:

```json
{
  "ok": true,
  "data": { "reporte": { } },
  "meta": { "page": 1, "limit": 20, "total": 42, "pages": 3 }
}
```

---

## 10. Reglas de privacidad

1. **Enlace pÃºblico:** token UUID, sin id interno, sin identidad, sin coordenadas exactas.
2. **Mapa pÃºblico:** celdas agregadas; mÃ­nimo de reportes por celda; sin nombres.
3. **Detalle:** el dueÃ±o ve sus datos; el staff ve lo necesario; otros ciudadanos solo lo pÃºblico.
4. **Evidencias:** las fotos pueden contener personas; advertir y permitir reportar una foto.
5. **Logs:** nunca registrar contraseÃ±as, tokens completos ni coordenadas exactas.
6. **Correo:** no revelar si una cuenta existe al reenviar la verificaciÃ³n.
7. **Borrado:** permitir suspender/anonimizar una cuenta sin romper reportes histÃ³ricos.
8. **RetenciÃ³n:** documentar cuÃ¡nto se guardan evidencias y notificaciones.

---

## 11. Accesibilidad

- [ ] Un solo `<h1>` por pantalla y jerarquÃ­a de encabezados correcta.
- [ ] `label for` en todos los campos; sin placeholders como Ãºnica etiqueta.
- [ ] `aria-invalid="true"` y `aria-describedby` en campos con error.
- [ ] Avisos con `role="status"` (`aria-live="polite"`) o `role="alert"` para errores.
- [ ] Foco visible en todos los interactivos.
- [ ] Contraste AA (4.5:1 texto normal, 3:1 texto grande).
- [ ] Tablas con `<caption>` o `aria-label`.
- [ ] Botones con texto o `aria-label`; no solo iconos.
- [ ] Modales con foco atrapado, `Esc` para cerrar y retorno de foco.
- [ ] NavegaciÃ³n completa por teclado.
- [ ] `prefers-reduced-motion` para animaciones.
- [ ] Mapas con descripciÃ³n textual alternativa y lista de incidencias.

---

## 12. Referencia vs. proyecto nuevo

| Tema | Referencia (`TechNovacoding`) | TechNova propuesto |
|---|---|---|
| AutenticaciÃ³n | JWT en `localStorage` | SesiÃ³n en servidor + cookie `HttpOnly` |
| Logout | Borra `localStorage` | `destroy()` + `clearCookie` |
| CSRF | No aplica (Bearer) | `sameSite=lax` + verificaciÃ³n de `Origin` |
| Roles | JWT + middleware | SesiÃ³n + `requiereRol` |
| ValidaciÃ³n | Zod en servidor, poca en cliente | Regex compartidas cliente/servidor |
| ContraseÃ±as | bcrypt 12 | bcrypt 12 |
| VerificaciÃ³n | SMTP obligatorio | Opcional en desarrollo |
| Fotos | `multer` + disco local | Igual, con lÃ­mites y limpieza |
| Mapa | CSS esquemÃ¡tico | MapLibre o SVG |
| UI | `innerHTML` + `window.prompt` | Componentes + modales accesibles |
| Pruebas | No visibles | `node:test` + base de prueba |
| Contrato | No visible | OpenAPI + colecciÃ³n Postman |
| Prioridad | Columna sin uso | CÃ¡lculo documentado |
| Notas internas | `notas_reporte` sin UI | LÃ­nea de tiempo unificada |

---

## 13. Checklist de implementaciÃ³n por pantalla

### Landing
- [ ] Hero, problema, cÃ³mo funciona, categorÃ­as, estadÃ­sticas, CTA, footer.
- [ ] Datos pÃºblicos con respaldo si la API falla.
- [ ] Responsive y accesible.

### Login
- [ ] ValidaciÃ³n de correo y contraseÃ±a.
- [ ] `POST /auth/login` con credenciales.
- [ ] Manejo de 401/403/429.
- [ ] RedirecciÃ³n segura a `next`.

### Registro
- [x] ValidaciÃ³n de nombre, correo, contraseÃ±a y confirmaciÃ³n.
- [x] `POST /auth/registro`.
- [x] Manejo de 409 y 503.
- [x] Pantalla de "revisa tu correo".

### Verificar correo
- [x] Tokens de un solo uso con expiraciÃ³n.
- [x] Mensajes que no enumeran cuentas.
- [x] Manejo de token vencido.

### Panel
- [x] MÃ©tricas agregadas.
- [x] Ãšltimos 5 reportes.
- [ ] Mapa resumido (Fase 4).
- [x] Estados de carga/vacÃ­o/error.

### Crear reporte
- [x] CategorÃ­as desde la API.
- [x] GeolocalizaciÃ³n.
- [x] Vista previa de fotos.
- [x] ValidaciÃ³n por campo.
- [x] Flujo de duplicados con `forzar`.
- [x] Ã‰xito con folio y enlace.

### Mis reportes
- [x] Tabla con filtros.
- [x] PaginaciÃ³n.
- [x] Acciones por fila.
- [x] Historial.
- [x] Compartir.

### Detalle
- [x] Datos, mapa, evidencias, timeline.
- [x] Confirmar (desde duplicados), cancelar; encuesta pendiente (Fase 4).
- [x] Control de acceso.

### Perfil
- [x] Datos de `/auth/me`.
- [x] Cambio de contraseÃ±a con validaciÃ³n y contraseÃ±a actual.
- [x] Cerrar sesiÃ³n y descargar datos en JSON.

### Notificaciones
- [x] Lista, leÃ­das/no leÃ­das.
- [x] Marcar una/todas.
- [x] Contador en sidebar; se actualiza al cargar la pÃ¡gina.

### Encuesta
- [x] Estrellas accesibles.
- [x] ValidaciÃ³n 1â€“5.
- [x] Solo dueÃ±o y resuelto.
- [x] Manejo de 409.

### Bandeja staff
- [x] Filtros y tabla.
- [x] Asignar cuadrilla con justificaciÃ³n.
- [x] Cambiar estatus con transiciones vÃ¡lidas.
- [x] Reclasificar.
- [x] Subir evidencia de cierre.
- [x] Prioridad calculada y ajuste manual.

### Usuarios
- [x] Filtros y tabla.
- [x] Cambiar rol/estado.
- [x] La asignaciÃ³n de cuadrilla se hace desde el reporte, no desde la cuenta.
- [x] Suspender en lugar de borrar.

### MÃ©tricas
- [x] Encuestas y distribuciÃ³n.
- [x] Reportes por estatus/categorÃ­a/colonia.
- [x] Tiempos por categorÃ­a.
- [x] Permisos por rol.

### Mapa
- [x] MapLibre con fallback SVG.
- [x] Celdas agregadas y coordenadas redondeadas.
- [x] Filtros por colonia/categorÃ­a y bÃºsqueda cercana.
- [ ] Cercanos + confirmar.

### Seguimiento pÃºblico
- [ ] Token.
- [ ] Datos permitidos.
- [ ] Timeline sin autores.
- [ ] 404 claro.
- [ ] `no-store` y `no-referrer`.

---

## 14. ConclusiÃ³n

La referencia demuestra que el dominio estÃ¡ resuelto: hay pantallas para todo el ciclo y la API cubre los casos principales. Lo que falta no es producto, es **ingenierÃ­a**:

1. Cambiar JWT en `localStorage` por sesiones con cookie `HttpOnly`.
2. Reemplazar `prompt`/`confirm` por formularios accesibles.
3. Unificar la lÃ­nea de tiempo (historial + notas).
4. Calcular la prioridad que ya existe en la base.
5. Agregar pruebas, OpenAPI y colecciÃ³n Postman.
6. Cerrar las brechas de privacidad y validaciÃ³n.

Ese es exactamente el valor que puede aportar `TechNovaProyectoWeb`: no copiar ReportaMX, sino **terminarlo bien**.
