# Revisión de los entregables del equipo TechNova

> **Fecha:** 20 de noviembre de 2026
> **Archivos revisados:** 15 (14 entregables, uno de ellos duplicado exacto, y 1 script SQL adicional encontrado en la misma carpeta)
> **Método:** extracción de texto de los PDF, lectura de la imagen del diagrama relacional, análisis del modelo StarUML, de los scripts SQL y del diccionario de datos en Excel; comparación línea por línea entre versiones.
> **Objetivo:** saber qué aporta cada entregable, qué contradice a los demás y qué debe decidirse antes de escribir código.
>
> **Nota de alcance (22/11/2026):** la recuperación de contraseña se retiró de la versión final de ReportaMX. Las menciones de este documento describen los entregables originales revisados, no la aplicación actual.

---

## 1. Inventario

| # | Archivo | Tipo | Qué es | Estado |
|---|---|---|---|---|
| 1 | `Documento de requerimientos equipoTechnonova.pdf` | PDF, 7 secciones | Requerimientos funcionales, no funcionales, arquitectura y plan de evaluación | Completo, con huecos |
| 2 | `Matriz_Riesgos EQUIPO TECHNONOVA.pdf` | PDF, tabla | 6 riesgos con probabilidad, impacto, plan y responsable | Completo |
| 3 | `Casos_de_Uso.mdj` | StarUML | 21 casos de uso, 11 actores instanciados, 4 paquetes | Con defectos de modelado |
| 4 | `Diagrama de clases Equipo Technova.pdf` | PDF, diagrama | 11 clases del dominio | Útil, con errores |
| 5 | `Diagrama Relacional.pdf` | PDF, imagen | Modelo ER de MySQL Workbench, 6 tablas | Versión anterior |
| 6 | `BasedeDtos.sql` | SQL | Script de creación, 7 tablas | Versión más reciente |
| 7 | `Diagrama de actividades.pdf` | PDF, diagrama | 16 flujos de actividad | Útil |
| 8 | `Untitled.pdf` | PDF, diagrama | 16 diagramas de secuencia | Útil, incompleto |
| 9 | `Wireframe_Technova.pdf` | PDF, diagrama | 5 pantallas del ciudadano | Parcial |
| 10 | `mapa de navegacion 1.pdf` | PDF, diagrama | 11 páginas HTML y 3 scripts | Útil |
| 11 | `abisai 2.pdf` | PDF, imagen | **Duplicado exacto** de `Diagrama Relacional.pdf` | Ignorar |
| 12 | `Diccionario de datos Equipo Techonova.xlsx` | Excel, 6 hojas | Diccionario de la versión del ER (6 tablas) | Desactualizado respecto al SQL |
| 13 | `Diagrama de clases modificacion-2.pdf` | PDF, diagrama | Reexportación del diagrama de clases con la `ñ` corregida | Cosmético; pierde 4 etiquetas |
| 14 | `Diagrama de secuencia modificacion-2.pdf` | PDF, diagrama | Los mismos 16 diagramas de secuencia con títulos legibles | Cosmético; sin cambios de fondo |
| 15 | `script-2.sql` | SQL | Script generado por Workbench desde el ER (6 tablas) | Roto; no ejecutable |

**Verificación del duplicado:** ambos archivos tienen el mismo SHA-256 (`FB8EB7CA…F85AB`) y el mismo tamaño (59 727 bytes). No aporta información nueva.

**Verificación de las versiones:** los archivos `modificacion-2` se compararon contra los originales. El de clases solo cambia la codificación de la `ñ` y elimina cuatro etiquetas de relación; el de secuencia solo cambia los títulos y los acentos. `script-2.sql` no fue adjuntado, pero está en la misma carpeta y tiene la misma fecha de modificación que el diagrama de clases (17/11/2026 18:20), por lo que forma parte del mismo lote.

---

## 2. Resumen ejecutivo

### Lo que está bien

1. **El problema está bien planteado.** El prefacio y la introducción explican la falta de canales de comunicación entre ciudadanía y autoridades, y proponen trazabilidad y transparencia. Es la base correcta para ReportaMX.
2. **Los requerimientos cubren el ciclo completo:** registro, reporte, seguimiento, asignación, cierre con evidencia, encuesta, mapa de calor, notificaciones y moderación.
3. **La privacidad es un requisito explícito**, no un extra: anonimización por defecto y radios de calor en lugar de coordenadas exactas.
4. **La matriz de riesgos identifica los riesgos reales:** exposición de domicilios, cuadrillas que no actualizan, fallas de integración, baja adopción, caída por concurrencia y reportes falsos.
5. **El modelo de clases captura el dominio**: roles que heredan de `Usuario`, `Reporte` con `Calcular prioridad()` y `Sumar confirmacion ciudadana()`, `Encuesta`, `Notificación` e `Historial`.
6. **`BasedeDtos.sql` tiene decisiones correctas:** `password_hash VARCHAR(255)`, `UNIQUE(id_reporte, id_usuario)` en validaciones, `UNIQUE` en encuestas, `CHECK` de calificación y `historial_seguimiento` con justificación obligatoria.

### Lo que hay que resolver antes de programar

1. **Modelo de datos (decidido):** se usa `BasedeDtos.sql` como base, completado con asignaciones, folio, token público, prioridad, notificaciones y tokens de cuenta. El ER, el diccionario, `script-2.sql` y el diagrama de clases quedan como referencia histórica.
2. **Roles (decidido):** se usan **3 roles con cuenta** (Ciudadano, Supervisor, Administrador). La cuadrilla es un catálogo operativo (`cuadrillas`) sin credenciales ni sesión; el supervisor registra sus avances y la evidencia de cierre. Esto coincide con los requerimientos, el SQL, los casos de uso, las actividades y las secuencias; el diagrama de clases y la implementación de referencia (4 roles) quedan desalineados.
3. **El SQL no soporta varios requisitos que el propio documento exige:** no tiene `folio`, `token_publico`, `prioridad`, `colonia`, `codigo_postal`, `notificaciones`, `cuadrillas` ni estados de cuenta (`pendiente`, `activo`, `suspendido`).
4. **El diagrama de casos de uso tiene errores de UML:** asociaciones entre casos de uso en lugar de `«include»`/`«extend»`, actores duplicados (11 instancias para 3 actores lógicos), un caso de uso con autoasociación (`Admin. <-> Admin.`) y tres placeholders (`UseCase1`, `UseCase2`, `UseCase3`).
5. **El diagrama de clases modela `contraseña` como texto plano** y métodos peligrosos como `Eliminar reporte()` y `Eliminar cuentas()`, que chocan con la trazabilidad y el borrado lógico.
6. **El wireframe muestra direcciones exactas y códigos postales en la vista pública** (“Lago Pátzcuaro 130”, CP 11320), justo lo que el requisito de privacidad prohíbe.
7. **El documento de requerimientos menciona una app móvil Android** que no está especificada ni aparece en el mapa de navegación, el wireframe ni el SQL. Hay que decidir si es alcance real o visión de producto.
8. **El login está definido de dos formas:** “Nom. usuario” en el wireframe y `correo` en el SQL. No son intercambiables.
9. **No hay criterios de aceptación ni identificadores de requerimiento** (RF-01, RNF-01). Sin eso no se puede demostrar cumplimiento.
10. **El diagrama de actividades y el de secuencia no incluyen a la Cuadrilla** como actor, lo cual es correcto con la decisión de 3 roles. El problema es que “Solucionar ticket” lo ejecuta solo el Administrador; debe poder hacerlo el Supervisor.
11. **El diccionario de datos tiene tipos que MySQL rechazaría o truncaría:** `TIMESTAMP(50)`, `DECIMAL(10)` sin escala, `TEXT(45)` y una columna con espacio (`reportes id_validacion`).
12. **Los archivos “modificación-2” son una reexportación, no una corrección.** El diagrama de clases no cambia nada de fondo y pierde cuatro etiquetas de relación; el de secuencia solo arregla títulos y acentos; `script-2.sql` ni siquiera se puede ejecutar (dos columnas sin nombre, `TIMESTAMP(50)`).

---

## 3. Ficha por archivo

### 3.1 `Documento de requerimientos equipoTechnonova.pdf`

**Qué contiene**

- Prefacio, introducción y glosario.
- Definición de requerimiento.
- Requerimientos funcionales:
  - Gestión de usuarios (registro, login, verificación, perfil por rol).
  - Gestión de la operación: creación de reportes con foto, geolocalización y categoría.
  - Seguimiento y cierre: asignación a cuadrilla, “en proceso”, cierre con evidencia.
  - Toma de decisiones: tablero, mapa de calor, tiempos promedio, priorización por riesgo.
  - Participación ciudadana: visualizar reportes de la colonia, “También me afecta”, encuesta 1–5, enlaces anonimizados.
  - Respuestas: escalado automático al superar el tiempo límite y configuración de tiempos por categoría.
  - Moderación: reclasificar, eliminar cuentas falsas/spam, justificar cambios.
  - Búsqueda: por folio, calle o colonia.
- Requerimientos no funcionales: privacidad, rendimiento, usabilidad.
- Requerimientos del sistema: arquitectura distribuida, GitHub, respaldo.
- Requerimientos de servidor: 2 vCPU, 4 GB RAM, almacenamiento externo (AWS), Node.js + MySQL.
- Requerimientos de cliente: Android 8+, navegador moderno.
- Arquitectura en tres capas: presentación (app móvil + dashboard web), lógica (API), datos (MySQL + almacenamiento de objetos).
- Evaluación: caja blanca/negra, carga, aceptación, auditoría de seguridad.
- Apéndices A–E.

**Lo que aporta**

- Es la fuente de verdad del **qué**. Casi todo el alcance del proyecto sale de aquí.
- Confirma decisiones que ya estaban en el plan: prioridad por riesgo y confirmaciones, SLA por categoría, encuesta única, enlace anonimizado, mapa de calor por radios.

**Problemas**

| Problema | Detalle | Corrección |
|---|---|---|
| Índice roto | Todos los números de página son 1–7 | Regenerar el índice |
| Sección vacía | “Modelos del sistema: -----------” | Referenciar los diagramas como anexos |
| App móvil sin especificar | Se menciona Android, cámara y GPS, pero no hay pantallas, tecnologías ni alcance | Decidir: web-only o API preparada para móvil |
| Almacenamiento contradictorio | Habla de AWS para fotos y luego de GitHub como repositorio de archivos | Definir disco local en desarrollo y objeto/S3 en producción |
| “PIN en el mapa” | No aparece en ningún otro documento | Eliminar o explicar |
| “Compresión de imágenes” | Se cita en la evaluación, pero no es un requisito | Añadirlo o quitarlo |
| Roles ambiguos | Dice “ciudadanos, cuadrillas operativas y supervisores”, pero luego define 3 roles sin Cuadrilla | Decidido: la cuadrilla no es rol; es catálogo |
| Supervisor con permisos de administrador | “las opciones del administrador” | Aplicar mínimo privilegio |
| Eliminar cuentas | Choca con historial y auditoría | Suspender/anonimizar, no borrar |
| Frase incompleta | “si la cuadrilla” (en justificar reportes) | Completar la regla |
| Sin criterios de aceptación | No hay forma objetiva de decir “cumple” | Añadir ID, prioridad y criterio por requisito |

**Qué hacer**

Conservarlo como base, pero **reescribirlo en formato verificable**: cada requerimiento con ID, actor, precondición, flujo, regla y criterio de aceptación. Ese trabajo ya está adelantado en `PANTALLAS_Y_FLUJOS.md` y `openapi.yaml`.

---

### 3.2 `Matriz_Riesgos EQUIPO TECHNONOVA.pdf`

**Riesgos identificados**

| # | Categoría | Riesgo | Probabilidad | Impacto | Responsable |
|---|---|---|---|---|---|
| 1 | Legal / Privacidad | Exposición pública de domicilios o identidad en el mapa de calor | Media (60 %) | Muy alto (crítico) | Líder del equipo |
| 2 | Operacional | Cuadrillas no actualizan a “en proceso” ni suben evidencia | Alta (80 %) | Alto | Analista técnico |
| 3 | Técnico | No se integran geolocalización, cámara y mapa | Muy alta (90 %) | Muy alto (crítico) | Programador backend |
| 4 | Social / Adopción | Poca adopción por falta de difusión o desconfianza | Media (50 %) | Alto | Desarrollador frontend |
| 5 | Técnico / Base de datos | Caída o lentitud por alta concurrencia tras un evento climático | Baja (30 %) | Muy alto (crítico) | Tester |
| 6 | Operacional | Reportes falsos o imágenes inapropiadas saturan el sistema | Alta (70 %) | Medio | Tester |

**Lo que aporta**

- Justifica el límite diario de reportes (riesgo 6), la validación de cuenta y la moderación.
- Justifica la anonimización y los radios de calor (riesgo 1).
- Justifica la optimización de consultas y el índice por estatus/fecha (riesgo 5).
- Justifica la evidencia de cierre obligatoria (riesgo 2).

**Problemas**

| Problema | Detalle |
|---|---|
| Descripción incompleta | Riesgo 2: “no sube la evidencia de la persona” queda cortado |
| Mitigaciones débiles | Riesgo 3 propone GitHub como respaldo; riesgo 5 propone “reiniciar la base” |
| Borrado de datos | Riesgo 6 propone eliminar reportes de la BD, lo que rompe la trazabilidad |
| Escala sin definir | No se explica qué significa “Media (60 %)” ni cómo se combinan probabilidad e impacto |
| Sin fecha ni estado | No hay revisión, seguimiento ni responsable de verificar la mitigación |
| Responsables del equipo, no del sistema | “Líder”, “Analista”, “Tester” son roles de proyecto, no roles de la aplicación |

**Qué hacer**

- Añadir columnas: ID, fecha, estado, disparador, mitigación verificable.
- Cambiar “eliminar de la BD” por “suspender cuenta y conservar evidencia”.
- Añadir riesgos que faltan: XSS/CSRF, fuerza bruta, filtrado de PII en el enlace público, archivos maliciosos, pérdida de sesión.

---

### 3.3 `Casos_de_Uso.mdj` (StarUML)

**Qué contiene**

- 4 paquetes: `Modulo de operaciones`, `Modulo de participacion`, `Modulo de automatizacion`, `Modulo de notificaciones y reportes`.
- 21 casos de uso, de los cuales 3 son placeholders (`UseCase1`, `UseCase2`, `UseCase3`).
- 11 instancias de actor para 3 actores lógicos:
  - `Usuario` × 5
  - `Administrador` × 3
  - `Supervisor` × 2
  - `Admin.` × 1
- 35 asociaciones.
- 2 `«include»`:
  - `Generar ticket → Gestionar autenticacion`
  - `Asignacion del ticket → Subir evidencia`
- 1 diagrama de casos de uso.
- 1 diagrama de clases vacío (`Main`).

**Casos de uso nombrados**

1. Iniciar Sesión
2. Control de permisos
3. Creación de cuenta
4. Cierre y validación del ticket
5. Control de cuenta
6. Generar ticket
7. Localización activa
8. Asignación del ticket
9. Validar y solucionar ticket
10. Visualizar reportes dentro de zona
11. Compartir enlaces
12. Enviar encuestas de satisfacción
13. Gestionar autenticación
14. Subir evidencia
15. Visualizar historial de reportes
16. Dar notificaciones al usuario
17. Notas adicionales del reporte
18. Filtración de reportes
19. `UseCase1`
20. `UseCase2`
21. `UseCase3`

**Problemas**

| Problema | Detalle |
|---|---|
| Actores duplicados | 11 instancias para 3 actores; `Admin.` es un duplicado de `Administrador` |
| Asociaciones inválidas | `Generar ticket <-> Asignacion del ticket`, `Asignacion <-> Cierre`, `Validar <-> Encuesta`: un caso de uso no se asocia con otro; se usa `«include»` o `«extend»` |
| Autoasociación | `Admin. <-> Admin.` |
| Include mal direccionado | `Asignación del ticket → Subir evidencia`: asignar no requiere subir evidencia; el cierre sí |
| Placeholders | `UseCase1`, `UseCase2`, `UseCase3` sin nombre |
| Sin Cuadrilla | Correcto: la cuadrilla no es actor; el supervisor ejecuta el cierre |
| Faltan casos | Recuperar contraseña, verificar correo, cerrar sesión, cancelar reporte, configurar tiempos, consultar métricas, reclasificar, escalar alerta |
| Sin documentación | Ningún caso tiene precondición, flujo, postcondición ni excepción |
| Ortografía | “notifiacaiones”, “Iniciar Sesion”, “Creacion” |

**Qué hacer**

- Rehacer el diagrama con **3 actores lógicos**, sin duplicados.
- Convertir las asociaciones entre casos en `«include»`/`«extend»` solo donde corresponda.
- Eliminar placeholders.
- Documentar cada caso con el formato: actor, precondición, flujo principal, flujos alternativos, postcondición.
- No añadir Cuadrilla como actor: el supervisor ejecuta el cierre.

---

### 3.4 `Diagrama de clases Equipo Technova.pdf`

**Clases**

| Clase | Atributos / métodos principales |
|---|---|
| `Usuario` | `IdUsuario`, `nombreusuario`, `contraseña`, `rol`; `Iniciar sesion()`, `Cerrar sesion()` |
| `Administrador` | `Consultar cuentas()`, `Eliminar cuentas()`, `Configurar roles()`, `Ver dashbord principal()` |
| `Supervisor` | `Asignar cuadrilla()`, `Reescribir reporte()`, `Escalar reporte()`, `MonitorearDashboard()`, `Reclasificar reporte()`, `Escalar alerta()`, `Configurar tiempos de espera()` |
| `Ciudadano` | `Registrar cuenta()`, `Realizar reporte()`, `Mandar evidencia()`, `Calificar reporte()`, `Confirmar falla()`, `Compartir enlace()` |
| `Reporte` | `IdReporte`, `direccion`, `nivelriesgo`, `colonia`, `descripcion`, `tipocategoria`, `fechacreacion`; `Calcular prioridad()`, `Cambiar status()`, `Confirmar reporte()`, `Eliminar reporte()`, `Sumar confirmacion ciudadana()` |
| `Evidencia` | `Idevidencia`, `tipoevidencia`; `Subir evidencia()` |
| `Cuadrilla operativa` | `Idcuadrilla`, `nombre cuadrilla`, `especialidad`; `Actualizarstatus()`, `Adjuntar evidencia()`, `Modificiar descripcion()` |
| `Encuesta de satisfaccion` | `Idencuesta`, `calificacion`, `comentario`; `Realizar encuesta()`, `Registrar encuesta()` |
| `Mapa de calor` | `Zonasincidencia`, `Densidadincidencia`; `Generar mapa de calor()` |
| `Notificacion` | `Idnotificacion`, `mensaje`, `fechaEnvio`; `Enviar notificacion()` |
| `Historial usuario` | `Idusuario`, `estatusAnterior`, `estatusNuevo`, `fechaModificacion`, `responsable` |

**Lo que aporta**

- Confirma la herencia de roles desde `Usuario`.
- Confirma que `Reporte` calcula prioridad y suma confirmaciones.
- Confirma que la encuesta, la notificación y el historial son parte del dominio.
- Confirma que la cuadrilla actualiza estatus y adjunta evidencia; con la decisión de 3 roles, esas acciones las ejecuta el supervisor.

**Problemas**

| Problema | Detalle |
|---|---|
| Contraseña en texto | `contraseña` es `String`; debe guardarse como hash y no modelarse como atributo visible |
| Login por usuario | `nombreusuario` choca con el login por correo del SQL |
| `rol` como String | Debe ser enumeración |
| `Historial usuario` mal nombrado | Debería ser `HistorialReporte`, con `id_reporte` e `id_usuario_accion` |
| `Mapa de calor` como entidad | Es una vista/DTO, no una tabla |
| `Notificación` sin tabla | El SQL no la tiene |
| `Cuadrilla operativa` sin relación | Debe ser un catálogo (`cuadrillas`), no una subclase de `Usuario` |
| Métodos destructivos | `Eliminar reporte()`, `Eliminar cuentas()`; usar cancelar/suspender |
| `Reescribir reporte()` | Peligroso; debería ser `Reclasificar()` o `Actualizar()` con auditoría |
| Sin multiplicidades | No hay cardinalidades en las asociaciones |
| Atributos incompletos | `Reporte` no tiene folio, estatus, prioridad, fecha límite ni token público; `Evidencia` no tiene URL ni fecha |
| Sin tipos | `int`, `String`, `Date` mezclados con nombres sin tipo |

**Qué hacer**

- Convertirlo en un diagrama de clases **de implementación**, alineado con el esquema SQL final.
- Añadir `id_reporte` a `Evidencia`, `Encuesta`, `Notificación` e `Historial`.
- Eliminar `Mapa de calor` como clase.
- Cambiar `contraseña` por `password_hash`.

---

### 3.5 `Diagrama Relacional.pdf` (imagen)

**Tablas**

| Tabla | Columnas principales |
|---|---|
| `usuarios` | `id_usuario`, `nombre`, `correo`, `contraseña` |
| `reportes (ticket)` | `id_reportes`, `folio`, `descripcion`, `categorias_id_categoria`, `latitud`, `longitud`, `url_fotografia`, `estatus`, `nivel_alerta`, `fecha_creacion` |
| `categorias` | `id_categoria`, `nombre_categoria`, `tiempo_limite_horas` |
| `encuestas_satisfaccion` | `id_encuesta`, `reportes_id_reportes`, `calificacion_estrellas`, `comentarios`, `fecha_evaluacion` |
| `validaciones_ciudadanas` | `id_validacion`, `usuarios_id_usuario`, `reportes_id_reportes`, `fecha_validacion` |
| `cuadrillas_asignaciones` | `id_asignacion`, `reportes_id_reportes`, `estatus_trabajo`, `evidencia_cierre_url`, `justificacion_cambio`, `fecha_asignacion`, `fecha_cierre` |

**Lo que aporta**

- Es la única versión que modela **la asignación a cuadrilla** con evidencia de cierre y justificación.
- Confirma que el folio existe en el diseño original.
- Confirma que la evidencia de cierre es un requisito.

**Problemas**

| Problema | Detalle |
|---|---|
| Versión anterior | No tiene `historial_seguimiento` ni `evidencias_fotograficas` |
| Una sola foto | `url_fotografia` en `reportes` limita a una imagen |
| Estatus duplicado | `reportes.estatus` y `cuadrillas_asignaciones.estatus_trabajo` pueden contradecirse |
| Contraseña corta | `VARCHAR(45)` no alcanza para bcrypt (60 caracteres) |
| Sin estado de cuenta | No hay `activo`, `pendiente` ni `suspendido` |
| Sin notificaciones | El caso de uso existe, la tabla no |
| Sin token público | El enlace compartido no tiene dónde guardarse |
| Nombres redundantes | `categorias_id_categoria`, `reportes_id_reportes` |
| Sin auditoría de cambios | No hay historial de estatus |

**Qué hacer**

- Usarlo como referencia para **asignaciones**, no como esquema final.
- Fusionarlo con `BasedeDtos.sql`: conservar `cuadrillas_asignaciones` y añadir `historial_seguimiento`.

---

### 3.6 `BasedeDtos.sql`

**Tablas**

1. `usuarios`
2. `categorias_incidencia`
3. `reportes`
4. `evidencias_fotograficas`
5. `validaciones_ciudadanas`
6. `historial_seguimiento`
7. `encuestas_satisfaccion`

**Lo que está bien**

- `password_hash VARCHAR(255)`.
- `correo UNIQUE`.
- `evidencias_fotograficas` permite varias fotos y distingue `Reporte_Ciudadano` / `Cierre_Cuadrilla`.
- `validaciones_ciudadanas` con `UNIQUE(id_reporte, id_usuario)`.
- `historial_seguimiento` con `comentario_justificacion TEXT NOT NULL`.
- `encuestas_satisfaccion.id_reporte UNIQUE`.
- `CHECK (calificacion BETWEEN 1 AND 5)`.
- `ON DELETE CASCADE` en evidencias e historial.

**Lo que falta**

| Falta | Consecuencia |
|---|---|
| `folio` | El requisito de búsqueda por folio no se puede cumplir |
| `token_publico` | El enlace anonimizado no se puede generar |
| `prioridad` | El método `Calcular prioridad()` no tiene dónde guardarse |
| `colonia` y `codigo_postal` | La búsqueda por colonia y el mapa por zona no se pueden cumplir |
| `cuadrillas` e `id_cuadrilla` | No se puede asignar una cuadrilla |
| `notificaciones` | El caso de uso no tiene tabla |
| `notas` | Las notas adicionales no tienen tabla |
| Estados de cuenta | `activo BOOLEAN` no distingue `pendiente` de `suspendido` |
| Tokens de verificación y recuperación | No se puede verificar correo ni restablecer contraseña |
| Tabla de sesiones | No hay sesiones persistentes |
| `fecha_actualizacion` | No se puede saber cuándo cambió un registro |

**Problemas técnicos**

| Problema | Corrección |
|---|---|
| Sin `ENGINE=InnoDB` ni `utf8mb4` | Añadir explícitamente |
| Sin índices de filtro | Añadir índices en `estatus`, `fecha_creacion`, `id_ciudadano`, `id_categoria` |
| `ON DELETE CASCADE` en historial | Cambiar a `RESTRICT`; el historial no debe borrarse |
| `rol` y `estatus` con mayúscula inicial | Estandarizar en minúsculas para la API |
| `fecha_limite` nullable | Calcularla siempre al crear |
| Sin semillas | Añadir catálogos y usuarios demo |
| `TEXT` para descripción | Correcto, pero falta límite en la aplicación |
| Sin `created_at`/`updated_at` | Añadir |

**Qué hacer**

- Usar `BasedeDtos.sql` como **base**, no como esquema final.
- Añadir las tablas que faltan y migrar a un esquema versionado (`001_base.sql`, `002_extensiones.sql`).

---

### 3.7 `Diagrama de actividades.pdf`

**Diagramas detectados (16)**

1. Visualizar reportes
2. Filtrar reportes
3. Visualizar historial de reportes
4. Enviar encuesta de satisfacción (incluye “Consultar métricas”)
5. Dar notificación al usuario
6. Compartir enlaces
7. Control de permisos
8. Subir evidencia
9. Notas adicionales al ticket
10. Solucionar ticket
11. Iniciar sesión
12. Creación de cuenta
13. Gestionar autenticación
14. Control de cuenta
15. Asignar ticket
16. Generar ticket

**Lo que aporta**

- Confirma los flujos principales y los actores que participan.
- Confirma decisiones: “¿Formato correcto?” al subir evidencia; “¿Datos correctos?” al iniciar sesión y crear cuenta.
- Confirma que el administrador y el supervisor asignan y solucionan.

**Problemas**

| Problema | Detalle |
|---|---|
| Sin Cuadrilla | Correcto con 3 roles. “Solucionar ticket” debe incluir al Supervisor, no solo al Administrador |
| Errores de ortografía | “Adminstrador”, “tikcet”, “Notas adicionales al ticket” |
| Sin flujos de excepción | No se ve qué pasa si falla la subida, si no hay categorías o si el reporte está cerrado |
| Sin carriles de sistema claros | Algunos pasos del sistema están en el carril del actor |
| Sin enlace a casos de uso | No hay trazabilidad entre actividad y caso |

**Qué hacer**

- No añadir Cuadrilla; asegurar que el Supervisor ejecute “Solucionar ticket”.
- Añadir excepciones y estados de error.
- Corregir ortografía.
- Vincular cada actividad a un caso de uso y a un endpoint.

---

### 3.8 `Untitled.pdf` (diagramas de secuencia)

**Diagramas detectados (16 con mensajes + 1 lienzo vacío)**

1. Login
2. Registro
3. Control de cuentas
4. Permisos
5. Autenticación
6. Generar ticket
7. Subir evidencia
8. Asignar ticket
9. Solucionar ticket
10. Notas
11. Mapa / filtros
12. Filtración
13. Historial
14. Compartir enlace
15. Encuesta
16. Notificaciones

**Lo que aporta**

- Confirma el orden de los mensajes en los flujos principales.
- Confirma que la encuesta se dispara al pasar a “solucionado”.
- Confirma que la notificación se genera al cambiar el estatus.

**Problemas**

| Problema | Detalle |
|---|---|
| Sin sesión | El login valida usuario y contraseña, pero no crea sesión, cookie ni token |
| Sin verificación | El registro no envía correo de verificación |
| Sin Cuadrilla | Correcto con 3 roles. “Solucionar ticket” debe incluir al Supervisor |
| Sin rutas de error | No hay mensajes para credenciales inválidas, duplicados o fallos |
| Sin token público | “Compartir enlace” genera un enlace, pero no se ve cómo |
| Un diagrama vacío | Hay un lienzo sin mensajes |
| Errores | “DSelecciona”, “Asigan”, “REgistra” |

**Qué hacer**

- Añadir la creación de sesión y el `Set-Cookie`.
- Añadir flujos alternativos.
- No incluir Cuadrilla; el Supervisor sube la evidencia y cierra.
- Corregir ortografía.

---

### 3.9 `Wireframe_Technova.pdf`

**Pantallas**

1. Login.
2. Registro.
3. Mapa con “Reportes Cercanos”.
4. Generar ticket.
5. Mis reportes.

**Lo que aporta**

- Confirma la estructura móvil: mapa + lista + CTA.
- Confirma campos del reporte: nivel de riesgo, descripción, CP, dirección, foto.
- Confirma el menú: Reportes, Tickets, Mis Reportes, Cerrar Sesión.

**Problemas**

| Problema | Detalle |
|---|---|
| Login por usuario | “Nom. usuario” en lugar de correo |
| Direcciones exactas | “Lago Pátzcuaro 130”, CP 11320 en la vista de reportes cercanos |
| Unidades inconsistentes | “25 km” y “10 Miles” no equivalen |
| Sin pantallas de staff | No hay supervisor, administrador, encuesta, notificaciones ni perfil |
| Sin estados | No hay carga, vacío ni error |
| Sin accesibilidad | No hay foco, etiquetas ni contraste |
| Sin seguimiento público | No hay pantalla de enlace compartido |

**Qué hacer**

- Cambiar el login a correo.
- Difuminar direcciones en la vista pública; mostrar colonia y distancia.
- Igualar unidades.
- Añadir las pantallas que faltan o declarar el wireframe como “solo ciudadano”.

---

### 3.10 `mapa de navegacion 1.pdf`

**Páginas**

1. `Login.html`
2. `Registro.html`
3. `Recuperar-password.html`
4. `Index`
5. `Mapa-colonia.html`
6. `Perfil-ciudadano.html`
7. `Supervisor-dashboard.html`
8. `Admin-dashboard.html`
9. `Mis-reportes.html`
10. `Encuesta-satisfaccion.html`
11. `Crear-ticket.html`

**Scripts**

- `Voto-interes.js`
- `Share-link.js`
- `Camera-gps.js`

**Lo que aporta**

- Confirma 11 pantallas base.
- Confirma la separación entre dashboard de supervisor y de administrador.
- Confirma que la cámara y el GPS son scripts aparte.

**Problemas**

| Problema | Detalle |
|---|---|
| Faltan pantallas | Notificaciones, seguimiento público, verificación de correo, restablecer contraseña, detalle de reporte |
| Mezcla niveles | Los scripts aparecen como nodos igual que las páginas |
| Sin roles | No se indica qué página es pública o privada |
| Sin guardias | No se ve cómo se protege `Admin-dashboard.html` |
| Sin 404 | No hay página de error |
| Nombres inconsistentes | `Mapa-colonia.html` aparece dos veces; `Recuperar-password.html` partido en líneas |

**Qué hacer**

- Añadir las pantallas faltantes.
- Marcar cada nodo como público, ciudadano, staff o admin.
- Añadir la redirección por sesión y el 404.

---

### 3.11 `abisai 2.pdf`

**Duplicado exacto** de `Diagrama Relacional.pdf`. Mismo SHA-256 y mismo tamaño. No se analiza dos veces.

---

### 3.12 `Diccionario de datos Equipo Techonova.xlsx`

**Hojas (6)**

| Hoja | Tabla descrita | Campos |
|---|---|---|
| `Usuarios` | `Usuarios` | 6 |
| `Categorias` | `Categorias` | 3 |
| `Reportes_Ticket` | `Reportes_Ticket` | 11 |
| `Encuesta_Satisfaccion` | `Encuesta_satisfaccion` | 5 |
| `Cuadrilla_Asignacion` | `Cuadrilla_Asignacion` | 7 |
| `Validaciones_ciudadano` | `Validaciones_ciudadano` | 4 |

Cada hoja tiene las columnas: `Table`, `Field`, `Type`, `Null`, `Key`, `Default`, `Extra`, `Descripcion`.

**Lo que aporta**

- Es la **versión textual del ER** de MySQL Workbench: mismas 6 tablas, mismos nombres y mismas relaciones.
- Confirma que el diseño original contemplaba `Folio`, `Cuadrilla_Asignacion` y `Validaciones_ciudadano`.
- Confirma que la evidencia de cierre se guarda en la asignación (`evidencia_cierre_url`), no en una tabla aparte.
- Sirve como base para redactar el diccionario definitivo, una vez fusionado el modelo.

**Problemas de tipos**

| Campo | Tipo declarado | Problema | Tipo correcto |
|---|---|---|---|
| `fecha_registro` | `TIMESTAMP(50)` | MySQL no acepta precisión 50; máximo 6 | `DATETIME` o `TIMESTAMP` |
| `fecha_evaluacion` | `TIMESTAMP(50)` | Igual | `DATETIME` |
| `fecha_asignacion` | `TIMESTAMP(45)` | Igual | `DATETIME` |
| `fecha_cierre` | `TIMESTAMP(45)` | Igual | `DATETIME` |
| `Comentarios` | `TEXT(50)` | La longitud no se aplica como límite; usar `VARCHAR` | `VARCHAR(2000)` |
| `justificacion_cambio` | `TEXT(45)` | Igual | `VARCHAR(1000)` |
| `Descripcion` | `MEDIUM TEXT` | Nombre inválido, lleva espacio | `MEDIUMTEXT` |
| `Latitud` | `DECIMAL(10)` | Sin escala: guardaría 0 decimales | `DECIMAL(10,8)` |
| `Longitud` | `DECIMAL(10)` | Sin escala y precisión insuficiente | `DECIMAL(11,8)` |
| `contraseña` | `VARCHAR(45)` | No alcanza para bcrypt (60 caracteres) | `VARCHAR(255)` |
| `URL_fotografia` | `VARCHAR(100)` | Corto para una URL real | `VARCHAR(255)` |
| `Correo` | `VARCHAR(100)` | El SQL usa 150 | `VARCHAR(150)` |

**Problemas de claves y nulabilidad**

| Problema | Detalle |
|---|---|
| PK nullable | `id_categoria` y `id_reportes` figuran con `Null = YES`; una PK no puede ser nula |
| FK correctas | Todas las FK figuran con `Null = NO`, lo cual es correcto |
| Columna con espacio | `reportes id_validacion` es un nombre inválido; debe ser `id_reporte` |
| Sin acciones referenciales | No se indica `ON DELETE` ni `ON UPDATE` |
| Sin índices | Solo PK y FK; faltan índices por `Status`, `Nivel_alerta` y fecha |
| Sin charset | No se declara `utf8mb4` |
| Sin valores por defecto | Todos los `Default` son `NULL`, incluso para `Status` o `Nivel_alerta` |

**Problemas de contenido**

| Campo | Descripción actual | Problema |
|---|---|---|
| `Longitud` | “Coordenada de latitud del reporte creado” | Copia de `Latitud`; debe decir longitud |
| `fecha_registro` | “La fecha con la que el usuario crea su proyecto” | Debe decir “su cuenta” |
| `fecha_validacion` | “Fecha y hora en la que se creo el reporte” | Debe decir “en la que se validó el reporte” |
| `justificacion_cambio` | “Justificacion o cambio si el reporte esta mal redactado” | Debe cubrir asignación, reclasificación y cambio de estatus |
| `id_asignacion` | “Identificador unico al asignar una cuadrilla del reporte asignado” | Redacción circular |
| `Status` | “¿Qué tan avanzado va?” | Informal; debe listar los valores permitidos |

**Campos y tablas que faltan**

| Falta | Está en el SQL | Consecuencia |
|---|:--:|---|
| `titulo` en reportes | ✅ | No se puede mostrar un título en la lista |
| `direccion_aproximada` | ✅ | No se puede ubicar el reporte sin coordenadas |
| `fecha_limite` | ✅ | No se puede calcular el SLA |
| `fecha_cierre` en reportes | ✅ | El cierre vive solo en la asignación |
| `historial_seguimiento` | ✅ | No hay trazabilidad de cambios |
| `evidencias_fotograficas` | ✅ | Solo una foto por reporte y una por cierre |
| `prioridad` | ❌ | No se puede ordenar la bandeja |
| `token_publico` | ❌ | No se puede compartir el enlace anonimizado |
| `colonia` / `codigo_postal` | ❌ | No se puede buscar ni agrupar por colonia |
| `notificaciones` | ❌ | El caso de uso no tiene tabla |
| `cuadrillas` | ❌ | No hay catálogo de cuadrillas, solo asignaciones |
| Estado de cuenta | ❌ | No se distingue pendiente, activo y suspendido |
| Tokens de verificación | ❌ | No se puede verificar correo ni recuperar contraseña |

**Nombres inconsistentes con el SQL**

| Diccionario / ER | SQL |
|---|---|
| `Reportes_Ticket` | `reportes` |
| `Status` | `estatus` |
| `Nivel_alerta` | `nivel_riesgo` |
| `Id_usuario_creador` | `id_ciudadano` |
| `Categorias_id_categoria` | `id_categoria` |
| `Calificacion` | `calificacion` |
| `Cuadrilla_Asignacion` | no existe |
| `Validaciones_ciudadano` | `validaciones_ciudadanas` |

**Veredicto**

El diccionario **no describe el SQL actual**: describe el ER anterior. Es útil como documentación histórica y como punto de partida para el diccionario definitivo, pero no debe usarse para generar la base. Tiene además tipos que MySQL rechazaría o truncaría, y una columna con espacio en el nombre.

**Qué hacer**

1. Usarlo como plantilla de columnas (`Table`, `Field`, `Type`, `Null`, `Key`, `Default`, `Extra`, `Descripción`).
2. Regenerarlo a partir del esquema final, no a mano.
3. Corregir tipos, nulabilidad y descripciones.
4. Añadir las tablas y campos faltantes.
5. Versionarlo junto con el SQL.

---

### 3.13 `Diagrama de clases modificacion-2.pdf`

**Qué contiene**

- Las mismas 11 clases del diagrama original.
- La nota “Los roles heredan de usuario…”.
- Las relaciones `+crea`, `+supervisa` y `+asignado a`.

**Qué cambió respecto a `Diagrama de clases Equipo Technova.pdf`**

| Cambio | Detalle | Efecto |
|---|---|---|
| Codificación de la `ñ` | Antes salía partida (`contrase` + `├▒` + `a`); ahora se lee `contraseña` | Corrección de exportación |
| Etiquetas de relación | Desaparecen `+contiene`, `+alimenta`, `+evalua` y `+depende de` | **Pérdida de información** |
| Todo lo demás | Idéntico | Sin cambios |

**Qué NO cambió (y debía cambiar)**

| Problema | Sigue igual |
|---|---|
| Contraseña | `#String contraseña`; no es `password_hash` |
| Borrado destructivo | `Eliminar cuentas()` y `Eliminar reporte()` |
| Reescritura sin auditoría | `Reescribir reporte()` |
| Historial mal modelado | `Historial usuario` con `Idusuario`, sin `id_reporte` |
| Evidencia sin reporte | `Evidencia` no tiene `id_reporte` |
| Encuesta sin reporte | `Encuesta de satisfaccion` no tiene `id_reporte` |
| Notificación sin reporte | `Notificacion` no tiene `id_reporte` |
| Reporte incompleto | Sin `folio`, `estatus`, `prioridad`, `fecha_limite` ni `token_publico` |
| Mapa de calor como clase | `Mapa de calor` sigue siendo una clase, no una vista |
| Cuadrilla como catálogo | `Idcuadrilla` es `String`; debe ser una FK a `cuadrillas`, sin login |
| Sin multiplicidades | Las asociaciones no indican cardinalidad |
| Sin tipos de retorno | Los métodos no declaran qué devuelven |

**Veredicto**

Es el mismo diagrama con la `ñ` arreglada. Si la intención era responder a las observaciones, no las responde. Además, al eliminar cuatro etiquetas de relación, queda **menos documentado** que la versión anterior.

**Qué hacer**

Recuperar `+contiene`, `+alimenta`, `+evalua` y `+depende de`; corregir los puntos de la sección 3.4 y volver a exportar.

---

### 3.14 `Diagrama de secuencia modificacion-2.pdf`

**Diagramas (16 con mensajes + 1 lienzo vacío)**

| # | Diagrama | Actores | Qué muestra |
|---|---|---|---|
| 1 | Gestionar autenticación | Usuario, Sistema | Verifica la acción solicitada y acepta al usuario |
| 2 | Compartir enlaces | Usuario, Sistema | Genera un enlace único |
| 3 | Subir evidencia | Usuario, Sistema | Valida y adjunta la evidencia |
| 4 | Visualizar historial | Usuario, BD | Extrae y muestra el historial |
| 5 | Controlar cuenta | Administrador, Sistema | Despliega cuentas sospechosas |
| 6 | Visualizar reportes por zona | Usuario, Sistema | Filtra y muestra mapas de calor |
| 7 | Controlar permisos y roles | Administrador, Sistema | Modifica permisos por rol |
| 8 | Iniciar sesión | Usuario, Sistema | Valida usuario y contraseña |
| 9 | Dar notificación | Administrador, Sistema, Usuario | Envía el nuevo estatus |
| 10 | Solucionar ticket | Administrador, Sistema | Registra la solución y manda la encuesta |
| 11 | Filtrar reportes | Usuario, Sistema | Aplica criterios |
| 12 | Generar ticket | Usuario, Sistema | Captura datos y registra el ticket |
| 13 | Asignar ticket | Administrador, Sistema, Supervisor | Asigna al encargado |
| 14 | Enviar encuesta | Usuario, Sistema, Administrador | Registra respuestas y métricas |
| 15 | Crear cuenta | Usuario, Sistema, BD | Valida y guarda la cuenta |
| 16 | Dar notas adicionales | Usuario, Sistema | Añade información al ticket |
| — | Lienzo vacío | Usuario, Sistema | Sin mensajes |

**Qué cambió**

| Cambio | Detalle |
|---|---|
| Títulos | Antes todos se llamaban `SequenceDiagram1`; ahora tienen nombre |
| Acentos | `contraseña`, `señal` y `¿` ya se leen |
| Mensajes | **Idénticos**, línea por línea |
| Lienzo vacío | Se conserva |

**Qué sigue faltando**

| Falta | Consecuencia |
|---|---|
| Creación de sesión y `Set-Cookie` | El login “otorga acceso” sin dejar rastro |
| Verificación de correo | Cualquiera se registra con cualquier correo |
| Recuperación de contraseña | No hay flujo |
| Cierre | “Solucionar ticket” sigue siendo solo del Administrador; debe poder hacerlo el Supervisor |
| Rutas de error | No se ve qué pasa si las credenciales fallan o el correo ya existe |
| Token público | “Compartir enlaces” genera un enlace, pero no se ve dónde se guarda |
| Cierre de sesión | No existe |
| Cancelación de reporte | No existe |
| Configuración de tiempos | No existe |
| Métricas | Solo aparece “Ver métricas” dentro de la encuesta |
| Reclasificación | No existe |

**Errores que se conservan**

- “DSelecciona”, “Asigan”, “REgistra”.
- “Generar ticket” habla de “la descripción del proyecto”, no del reporte.
- “Filtrar reportes” usa una pregunta como mensaje (`2 : ¿Aplica varios criterios`).
- “Asignar ticket” asigna “al encargado”, sin nombrar a la cuadrilla.
- “Solucionar ticket” solo tiene Administrador y Sistema.
- “Gestionar autenticación” no pide credenciales: no es autenticación, es autorización.
- “Enviar encuesta” incluye al Administrador como línea de vida, aunque la encuesta la responde el ciudadano.

**Veredicto**

Reexportación con títulos legibles. No incorpora ninguna de las correcciones de fondo.

**Qué hacer**

Usarlo como base para rehacer los diagramas con sesión, verificación, cierre por supervisor, errores y token.

---

### 3.15 `script-2.sql`

**Tablas (6)**

`usuarios`, `categorias`, `reportes (ticket)`, `encuestas_satisfaccion`, `cuadrillas_asiganaciones`, `validaciones_ciudadanas`.

**Errores que impiden ejecutarlo**

| # | Error | Línea | Consecuencia |
|---|---|---|---|
| 1 | Dos columnas con nombre vacío (solo backticks) en `reportes (ticket)` | 49-50 | Error de sintaxis; el script se detiene |
| 2 | `TIMESTAMP(50)` y `TIMESTAMP(45)` | 26, 57, 84, 104, 105, 123 | MySQL solo admite precisión 0-6; error |
| 3 | `validaciones_ciudadanas` sin `PRIMARY KEY` | 119-136 | Tabla sin clave; no se puede referenciar |
| 4 | `DECIMAL(10)` y `DECIMAL(11)` sin escala | 52-53 | Latitud y longitud se guardan como enteros |

**Errores que no impiden ejecutar pero rompen el diseño**

| Problema | Detalle |
|---|---|
| Nombre de tabla | `reportes (ticket)` lleva espacio y paréntesis; obliga a backticks en todo el código |
| Contraseña | `contraseña VARCHAR(45)`, insuficiente para bcrypt |
| Texto con longitud | `TEXT(45)` y `TEXT(50)`: la longitud se ignora |
| Calificación | `TINYINT(5)` sin `CHECK`; acepta 0, 6 o 99 |
| Charset | `utf8`, no `utf8mb4`; no admite emoji ni todos los caracteres |
| Faltas de ortografía | `cuadrillas_asiganaciones`, `id_asiganacion` |
| Sin catálogo de cuadrillas | No hay tabla `cuadrillas` ni `id_cuadrilla` en la asignación |
| Sin historial | No hay `historial_seguimiento` |
| Sin multi-evidencia | Solo `url_fotografia` y `evidencia_cierre_url` |
| Sin notificaciones | El caso de uso no tiene tabla |
| Sin token público | El enlace compartido no se puede generar |
| Sin prioridad, colonia ni CP | No se puede ordenar ni agrupar por zona |
| Sin estados de cuenta | `rol` es texto libre; no hay `pendiente`, `activo`, `suspendido` |
| Sin acciones referenciales | Todo es `NO ACTION`; no hay decisión de borrado |
| Sin índices de filtro | Solo índices de FK |
| Esquema genérico | `CREATE SCHEMA mydb` |

**Veredicto**

Es un volcado automático de Workbench del ER viejo, con defectos de generación. **No debe usarse**: es peor que `BasedeDtos.sql` en todos los aspectos, salvo que conserva `folio` y la tabla de asignaciones (aunque sin catálogo de cuadrillas y con el nombre mal escrito).

**Qué hacer**

Archivarlo como evidencia de la versión anterior. No corregirlo: el esquema final debe salir de `BasedeDtos.sql` completado.

---

## 4. Matriz de consistencia entre documentos

### 4.1 Roles

| Documento | Ciudadano | Cuadrilla | Supervisor | Administrador |
|---|:--:|:--:|:--:|:--:|
| Requerimientos | ✅ | ⚠️ mencionada, no definida | ✅ | ✅ |
| `BasedeDtos.sql` | ✅ | ❌ | ✅ | ✅ |
| `script-2.sql` | ✅ | ❌ | ✅ | ✅ |
| Casos de uso | ✅ (`Usuario`) | ❌ | ✅ | ✅ |
| Diagrama de clases | ✅ | ✅ (clase aparte) | ✅ | ✅ |
| Actividades | ✅ | ❌ | ✅ | ✅ |
| Secuencia | ✅ | ❌ | ✅ | ✅ |
| Wireframe | ✅ | ❌ | ❌ | ❌ |
| Mapa de navegación | ✅ | ❌ | ✅ | ✅ |
| Implementación de referencia | ✅ | ✅ | ✅ | ✅ |
| Propuesta actual | ✅ | ✅ | ✅ | ✅ |

**Conclusión (decidido):** la cuadrilla **no tiene cuenta ni login**. Es un catálogo operativo que se asigna a un reporte. Los artefactos que la tratan como actor (diagrama de clases e implementación de referencia) deben corregirse; los que no la incluyen (requerimientos, SQL, casos de uso, actividades y secuencias) están alineados con la decisión.

La columna **Cuadrilla** de la tabla indica si el artefacto la menciona, no si debe tener login. Solo el diagrama de clases y la implementación de referencia la tratan como rol; ambos quedan fuera del alcance.

### 4.2 Entidades

| Entidad | ER (imagen) | Diccionario | `BasedeDtos.sql` | `script-2.sql` | Clases | Requerimientos |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| Usuarios | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Categorías | ✅ | ✅ | ✅ | ✅ | ⚠️ (`tipocategoria`) | ✅ |
| Reportes | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Evidencias | ⚠️ (una URL) | ⚠️ (una URL) | ✅ | ❌ | ✅ | ✅ |
| Validaciones / confirmaciones | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Historial | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ |
| Encuestas | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Cuadrillas / asignaciones | ✅ | ✅ | ❌ | ⚠️ (solo asignaciones) | ✅ | ✅ |
| Notificaciones | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Notas | ❌ | ❌ | ❌ | ❌ | ⚠️ | ✅ |
| Prioridad | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Folio | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ |
| Token público | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Mapa de calor | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |

### 4.3 Nombres

| Concepto | ER | Diccionario | `BasedeDtos.sql` | Clases | Propuesta actual |
|---|---|---|---|---|---|
| Identificador de reporte | `id_reportes` | `id_reportes` | `id_reporte` | `IdReporte` | `id` |
| Ciudadano | `usuarios_id_usuario` | `Id_usuario_creador` | `id_ciudadano` | `Ciudadano` | `id_ciudadano` |
| Categoría | `categorias_id_categoria` | `Categorias_id_categoria` | `id_categoria` | `tipocategoria` | `id_categoria` |
| Riesgo | `nivel_alerta` | `Nivel_alerta` | `nivel_riesgo` | `nivelriesgo` | `nivel_riesgo` |
| Tiempo máximo | `tiempo_limite_horas` | `tiempo_limite_horas` | `tiempo_max_respuesta_horas` | — | `tiempo_max_horas` |
| Contraseña | `contraseña` | `contraseña` | `password_hash` | `contraseña` | `contrasena_hash` |
| Estatus | `estatus` | `Status` | `estatus` | `Cambiar status()` | `estatus` |

**Regla propuesta:** snake_case en SQL, camelCase en JSON, español en la UI. Un solo nombre por concepto en todo el proyecto.

`script-2.sql` usa los nombres del ER (`Reportes_Ticket`, `Status`, `Nivel_alerta`), no los del SQL nuevo. Las versiones `modificacion-2` tampoco los corrigen.

---

## 5. Conflictos con la propuesta actual

| Tema | Entregables del equipo | Propuesta actual | Decisión necesaria |
|---|---|---|---|
| Roles | 3 roles + cuadrilla como clase | 3 roles, cuadrilla sin login (decidido) | Cerrado: la cuadrilla no inicia sesión |
| Login | `nombreusuario` (wireframe) vs `correo` (SQL) | Correo | Confirmar correo |
| Folio | Existe en el ER y en requerimientos | Existe en la propuesta | Añadirlo al SQL |
| Token público | Requerido, sin tabla | Requerido | Añadir tabla/columna |
| Prioridad | Método y requisito, sin columna | Fórmula documentada | Añadir columna y endpoint |
| Notificaciones | Caso de uso y clase, sin tabla | Tabla propuesta | Añadir al SQL |
| Asignaciones | Tabla en el ER y en el diccionario; ausente en SQL | Tabla propuesta | Fusionar |
| Historial | Tabla en SQL; ausente en ER y diccionario | Tabla propuesta | Conservar SQL |
| Diccionario de datos | 6 tablas, tipos inválidos | Esquema completo | Regenerarlo desde el esquema final |
| Esquema base | ER, diccionario y `script-2.sql` no ejecutan o están incompletos | `BasedeDtos.sql` completado (decidido) | Cerrado: `BasedeDtos.sql` es la base |
| Mapa de calor | Requisito y clase | Endpoint agregado | Confirmar |
| App móvil | Requisito | Web-only | Decidir alcance |
| Eliminar cuentas | Requerimiento y clase | Suspender | Cambiar a baja lógica |
| Configurar tiempos | Requerimientos: Admin; clases: Supervisor | Admin | Cerrado: solo Admin |
| Reclasificar | Requerimientos: Supervisor o Cuadrilla; clases: Supervisor | Supervisor/Admin | Cerrado: la cuadrilla no tiene cuenta |
| Verificación de correo | Requerimiento | Modo desarrollo | Confirmar |
| Versiones “modificación-2” | Reexportación cosmética; `script-2.sql` no ejecuta | Se esperaba una corrección | Descartarlas como base |

---

## 6. Decisiones

**Cerradas:** D1 (cuadrilla sin login) y D2 (`BasedeDtos.sql` como base).
**Abiertas:** D3–D7, con la recomendación indicada.

### D1. ¿La cuadrilla tiene cuenta y login propio?

**Decidido: NO.** La cuadrilla es un catálogo operativo (`cuadrillas`) sin credenciales ni sesión. El supervisor registra el avance, sube la evidencia de cierre y marca el reporte como resuelto.

- **Opción A (descartada):** rol `cuadrilla` con login propio.
- **Opción B (elegida):** 3 roles con cuenta; la cuadrilla solo existe como dato y asignación.

**Impacto:** se elimina `cuadrilla` del enum de roles y de la tabla `usuarios`; se conserva `cuadrillas` como catálogo y `reportes.id_cuadrilla` como asignación. Los endpoints de estatus y evidencia de cierre pasan a ser exclusivos de supervisor/admin.

### D2. ¿Qué esquema de base de datos es la base?

**Decidido: `BasedeDtos.sql`.** Se completa con:

- `folio`, `token_publico`, `prioridad`, `colonia`, `codigo_postal`.
- `cuadrillas` e `id_cuadrilla` (asignación, sin login).
- `notificaciones`, `notas`.
- Estados de cuenta y tokens de verificación/recuperación.
- Tabla de sesiones.

**Descartado:** `script-2.sql` (no ejecuta y reproduce el ER viejo) y las versiones `modificacion-2` (no aportan cambios de fondo).

### D3. ¿La app móvil es alcance del proyecto?

- **Opción A:** no. Se entrega web responsive y la API queda preparada para una app futura.
- **Opción B:** sí, pero como prototipo aparte (fuera del repositorio web).

**Recomendación:** A. El documento la menciona, pero no hay pantallas, tecnologías ni criterios de aceptación.

### D4. ¿Quién configura los tiempos máximos por categoría?

- Requerimientos: Administrador.
- Clases: Supervisor.
- **Recomendación:** Administrador. El supervisor opera; el admin configura.

### D5. ¿Quién puede reclasificar?

- Requerimientos: Supervisor o Cuadrilla.
- Clases: Supervisor.
- **Decidido por coherencia:** Supervisor y Administrador. La cuadrilla no tiene cuenta, así que no puede reclasificar.

### D6. ¿Qué pasa al “eliminar” una cuenta?

- Requerimientos: eliminar cuentas falsas.
- Riesgo: borrar de la BD.
- **Recomendación:** suspender y anonimizar; nunca borrar si tiene reportes.

### D7. ¿Verificación de correo obligatoria?

- **Recomendación:** modo desarrollo por consola; SMTP opcional en producción.

---

## 7. Plan de corrección por documento

| Documento | Corrección | Prioridad |
|---|---|---|
| Requerimientos | Añadir IDs, prioridad y criterios de aceptación; quitar “PIN”; aclarar app móvil y almacenamiento | Alta |
| Matriz de riesgos | Añadir estado, fecha y mitigaciones verificables; cambiar “borrar de BD” | Media |
| Casos de uso | Rehacer con 3 actores, sin duplicados, sin asociaciones inválidas, sin placeholders | Alta |
| Clases | Alinear con el SQL final; quitar `Mapa de calor`; cambiar `contraseña` por hash | Alta |
| ER | Conservar solo como referencia de asignaciones | Baja |
| SQL | Fusionar con el ER y añadir las entidades faltantes | Alta |
| Actividades | No añadir Cuadrilla; asegurar que el Supervisor cierre. Añadir excepciones y ortografía | Media |
| Secuencia | Añadir sesión, verificación, cierre por supervisor y errores | Media |
| Wireframe | Cambiar login a correo; difuminar direcciones; añadir pantallas faltantes | Alta |
| Mapa de navegación | Añadir pantallas, roles y guardias | Media |
| Diccionario de datos | Regenerarlo desde el esquema final; corregir tipos, nulabilidad y descripciones | Alta |
| Clases modificación-2 | Recuperar las 4 etiquetas perdidas; corregir lo de la sección 3.4 | Baja |
| Secuencia modificación-2 | Añadir sesión, verificación, cierre por supervisor, errores y token | Media |
| `script-2.sql` | Archivar; no corregir ni usar | Baja |

---

## 8. Lo que se conserva

1. **El problema y la propuesta de valor.** Están bien explicados.
2. **Los requerimientos funcionales.** Cubren el ciclo completo; solo hay que formalizarlos.
3. **La privacidad por diseño.** Anonimización y radios de calor.
4. **La prioridad por riesgo y confirmaciones.** Está en el documento y en las clases.
5. **El SLA por categoría.** Está en los requerimientos y en el SQL.
6. **La encuesta única al creador.** Está en los requerimientos y en el SQL.
7. **El enlace anonimizado.** Está en los requerimientos y en los casos de uso.
8. **La asignación con evidencia y justificación.** Está en el ER y en las clases; la evidencia la sube el supervisor, no la cuadrilla.
9. **La matriz de riesgos.** Identifica los riesgos correctos; hay que hacerla verificable.
10. **El wireframe móvil.** La estructura mapa + lista + CTA es buena; hay que ajustar privacidad y login.
11. **La estructura del diccionario de datos.** Las columnas `Table`, `Field`, `Type`, `Null`, `Key`, `Default`, `Extra`, `Descripción` son la plantilla correcta; solo hay que regenerar el contenido.

---

## 9. Anexo: método y limitaciones

- Los PDF son vectoriales; se extrajo el texto de los flujos de contenido y se decodificaron las fuentes con sus tablas `ToUnicode`.
- En los diagramas se recuperaron **las etiquetas**, no las flechas ni la posición exacta. Las conclusiones sobre direcciones de asociación se basan en los identificadores y en la estructura del modelo, no en la geometría.
- `Diagrama Relacional.pdf` y `abisai 2.pdf` son imágenes JPEG dentro del PDF; se extrajo la imagen y se leyó visualmente.
- `Casos_de_Uso.mdj` se analizó como JSON de StarUML: 2 modelos, 4 paquetes, 21 casos de uso, 11 actores y 35 asociaciones.
- El diccionario de datos se leyó como libro de Excel: 6 hojas, 36 campos en total, con sus tipos, claves y descripciones.
- Las versiones `modificacion-2` se compararon línea por línea contra las originales; el diff solo mostró cambios de codificación y de títulos.
- `script-2.sql` se revisó con el mismo criterio que `BasedeDtos.sql`; los números de línea citados corresponden al archivo tal como está.
- El documento de requerimientos tiene 619 líneas de texto extraído; algunas secciones son imágenes y no aportan texto.

---

## 10. Conclusión

Los entregables demuestran que **el equipo entiende el problema y el dominio**. Lo que falta no es visión: es **coherencia entre artefactos**.

Los tres nudos que hay que desatar antes de escribir código son:

1. **Roles (decidido):** 3 roles con cuenta; la cuadrilla es un catálogo sin login.
2. **Base de datos (decidido):** `BasedeDtos.sql` completado con asignaciones, folio, token, prioridad y notificaciones.
3. **Alcance (pendiente):** ¿web-only o web + móvil?

Las versiones `modificacion-2` no resuelven el alcance ni el modelo de datos: son la misma información con mejor codificación. Con los roles y el esquema ya decididos, falta confirmar el stack y el alcance para empezar la Fase 1.

Con esas tres respuestas, el resto se puede alinear sin rehacer el análisis. La propuesta actual (`PLAN_PROYECTO.md`, `PANTALLAS_Y_FLUJOS.md`, `openapi.yaml`) ya cubre la mayoría de los huecos; solo hay que ajustarla a las decisiones que tome el equipo.
