
SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS sesiones;
DROP TABLE IF EXISTS auditoria_admin;
DROP TABLE IF EXISTS permisos;
DROP TABLE IF EXISTS tokens_cuenta;
DROP TABLE IF EXISTS notificaciones;
DROP TABLE IF EXISTS notas;
DROP TABLE IF EXISTS encuestas;
DROP TABLE IF EXISTS confirmaciones;
DROP TABLE IF EXISTS historial;
DROP TABLE IF EXISTS evidencias;
DROP TABLE IF EXISTS reportes;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS cuadrillas;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  contrasena_hash VARCHAR(255) NOT NULL,
  rol ENUM('ciudadano', 'supervisor', 'admin') NOT NULL DEFAULT 'ciudadano',
  estado ENUM('pendiente', 'activo', 'suspendido') NOT NULL DEFAULT 'pendiente',
  correo_verificado TINYINT(1) NOT NULL DEFAULT 0,
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_usuarios_correo (correo),
  KEY idx_usuarios_rol (rol),
  KEY idx_usuarios_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cuadrillas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  especialidad VARCHAR(100) NOT NULL,
  activa TINYINT(1) NOT NULL DEFAULT 1,
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cuadrillas_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT NULL,
  tiempo_max_horas INT UNSIGNED NOT NULL DEFAULT 72,
  icono VARCHAR(50) NULL,
  activa TINYINT(1) NOT NULL DEFAULT 1,
  UNIQUE KEY uq_categorias_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reportes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  folio VARCHAR(20) NOT NULL,
  id_ciudadano INT UNSIGNED NOT NULL,
  id_categoria INT UNSIGNED NOT NULL,
  titulo VARCHAR(150) NOT NULL,
  descripcion TEXT NOT NULL,
  latitud DECIMAL(10, 7) NOT NULL,
  longitud DECIMAL(10, 7) NOT NULL,
  colonia VARCHAR(120) NULL,
  codigo_postal CHAR(5) NULL,
  direccion_aproximada VARCHAR(255) NULL,
  nivel_riesgo ENUM('bajo', 'medio', 'alto') NOT NULL DEFAULT 'medio',
  estatus ENUM('abierto', 'en_proceso', 'resuelto', 'cancelado')
    NOT NULL DEFAULT 'abierto',
  prioridad INT NOT NULL DEFAULT 0,
  id_cuadrilla INT UNSIGNED NULL,
  id_supervisor INT UNSIGNED NULL,
  token_publico CHAR(36) NOT NULL,
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_limite DATETIME NULL,
  fecha_cierre DATETIME NULL,
  fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_reportes_folio (folio),
  UNIQUE KEY uq_reportes_token (token_publico),
  KEY idx_reportes_estatus (estatus),
  KEY idx_reportes_categoria (id_categoria),
  KEY idx_reportes_cuadrilla (id_cuadrilla),
  KEY idx_reportes_ciudadano (id_ciudadano),
  KEY idx_reportes_creacion (fecha_creacion),
  CONSTRAINT fk_reportes_ciudadano FOREIGN KEY (id_ciudadano)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_reportes_categoria FOREIGN KEY (id_categoria)
    REFERENCES categorias (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_reportes_cuadrilla FOREIGN KEY (id_cuadrilla)
    REFERENCES cuadrillas (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_reportes_supervisor FOREIGN KEY (id_supervisor)
    REFERENCES usuarios (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE evidencias (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_reporte BIGINT UNSIGNED NOT NULL,
  id_usuario INT UNSIGNED NOT NULL,
  url VARCHAR(500) NOT NULL,
  tipo ENUM('ciudadano', 'cierre') NOT NULL,
  descripcion VARCHAR(255) NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_evidencias_reporte (id_reporte),
  CONSTRAINT fk_evidencias_reporte FOREIGN KEY (id_reporte)
    REFERENCES reportes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_evidencias_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE historial (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_reporte BIGINT UNSIGNED NOT NULL,
  id_usuario INT UNSIGNED NOT NULL,
  id_cuadrilla INT UNSIGNED NULL,
  accion VARCHAR(40) NOT NULL DEFAULT 'cambio_estatus',
  estatus_anterior ENUM('abierto', 'en_proceso', 'resuelto', 'cancelado') NULL,
  estatus_nuevo ENUM('abierto', 'en_proceso', 'resuelto', 'cancelado') NULL,
  comentario TEXT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_historial_reporte (id_reporte, fecha),
  CONSTRAINT fk_historial_reporte FOREIGN KEY (id_reporte)
    REFERENCES reportes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_historial_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_historial_cuadrilla FOREIGN KEY (id_cuadrilla)
    REFERENCES cuadrillas (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE confirmaciones (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_reporte BIGINT UNSIGNED NOT NULL,
  id_usuario INT UNSIGNED NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_confirmacion (id_reporte, id_usuario),
  CONSTRAINT fk_confirmaciones_reporte FOREIGN KEY (id_reporte)
    REFERENCES reportes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_confirmaciones_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE encuestas (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_reporte BIGINT UNSIGNED NOT NULL,
  id_ciudadano INT UNSIGNED NOT NULL,
  calificacion TINYINT UNSIGNED NOT NULL,
  comentarios TEXT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_encuestas_reporte (id_reporte),
  CONSTRAINT chk_encuestas_calificacion CHECK (calificacion BETWEEN 1 AND 5),
  CONSTRAINT fk_encuestas_reporte FOREIGN KEY (id_reporte)
    REFERENCES reportes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_encuestas_ciudadano FOREIGN KEY (id_ciudadano)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE notificaciones (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT UNSIGNED NOT NULL,
  id_reporte BIGINT UNSIGNED NULL,
  mensaje VARCHAR(500) NOT NULL,
  leida TINYINT(1) NOT NULL DEFAULT 0,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_notificaciones_usuario (id_usuario, leida, fecha),
  CONSTRAINT fk_notificaciones_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_notificaciones_reporte FOREIGN KEY (id_reporte)
    REFERENCES reportes (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE notas (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_reporte BIGINT UNSIGNED NOT NULL,
  id_usuario INT UNSIGNED NOT NULL,
  texto TEXT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_notas_reporte (id_reporte, fecha),
  CONSTRAINT fk_notas_reporte FOREIGN KEY (id_reporte)
    REFERENCES reportes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_notas_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tokens_cuenta (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT UNSIGNED NOT NULL,
  tipo ENUM('verificacion') NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expira DATETIME NOT NULL,
  usado TINYINT(1) NOT NULL DEFAULT 0,
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_tokens_hash (token_hash),
  KEY idx_tokens_usuario (id_usuario, tipo, usado),
  CONSTRAINT fk_tokens_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE permisos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  rol ENUM('ciudadano', 'supervisor', 'admin') NOT NULL,
  modulo VARCHAR(40) NOT NULL,
  puede_leer TINYINT(1) NOT NULL DEFAULT 0,
  puede_escribir TINYINT(1) NOT NULL DEFAULT 0,
  puede_ejecutar TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY uq_permisos_rol_modulo (rol, modulo),
  KEY idx_permisos_modulo (modulo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE auditoria_admin (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_admin INT UNSIGNED NOT NULL,
  accion VARCHAR(50) NOT NULL,
  entidad VARCHAR(40) NOT NULL,
  id_entidad VARCHAR(64) NULL,
  detalle TEXT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_auditoria_admin_fecha (fecha),
  CONSTRAINT fk_auditoria_admin_usuario FOREIGN KEY (id_admin)
    REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sesiones (
  session_id VARCHAR(128) COLLATE utf8mb4_bin NOT NULL,
  expires INT UNSIGNED NOT NULL,
  data MEDIUMTEXT COLLATE utf8mb4_bin NULL,
  PRIMARY KEY (session_id),
  KEY idx_sesiones_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

SET FOREIGN_KEY_CHECKS = 1;
