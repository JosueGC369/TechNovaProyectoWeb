import { limpiarTexto } from './validacion.js';

export const NIVELES_RIESGO = ['bajo', 'medio', 'alto'];
export const ESTATUS_REPORTE = [
  'abierto',
  'en_proceso',
  'resuelto',
  'cancelado'
];

/** Máquina de estados de la operación del staff. */
export const TRANSICIONES = {
  abierto: ['en_proceso', 'cancelado'],
  en_proceso: ['resuelto', 'cancelado'],
  resuelto: [],
  cancelado: []
};

export function esTransicionValida(actual, nuevo) {
  return Boolean(TRANSICIONES[actual]?.includes(nuevo));
}

const UUID_V4_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CODIGO_POSTAL_RE = /^\d{5}$/;

/** Folio legible y estable: RMX-000042. */
export function formatearFolio(id) {
  return `RMX-${String(id).padStart(6, '0')}`;
}

/** Puntos base de riesgo; el resto de la prioridad se calcula al consultar. */
export function puntosRiesgo(nivel) {
  return { alto: 25, medio: 10, bajo: 0 }[nivel] ?? 0;
}

export function parseBooleano(valor) {
  if (valor === true || valor === 1) return true;
  const texto = String(valor ?? '').trim().toLowerCase();
  return ['1', 'true', 'si', 'sí', 'yes', 'on'].includes(texto);
}

export function esUuidV4(valor) {
  return typeof valor === 'string' && UUID_V4_RE.test(valor);
}

function aNumero(valor) {
  const texto = String(valor ?? '').trim();
  if (texto === '') return Number.NaN;
  return Number(texto);
}

/**
 * Valida y normaliza los datos de un reporte. Acepta JSON o campos de
 * multipart/form-data (todos llegan como texto).
 */
export function validarReporte(body = {}) {
  const errores = {};

  const titulo = limpiarTexto(body.titulo);
  const descripcion = String(body.descripcion ?? '').trim();
  const idCategoria = aNumero(body.id_categoria);
  const nivelRiesgo = String(body.nivel_riesgo ?? 'medio').trim().toLowerCase();
  const latitud = aNumero(body.latitud);
  const longitud = aNumero(body.longitud);
  const colonia = limpiarTexto(body.colonia);
  const codigoPostal = String(body.codigo_postal ?? '').trim();
  const direccionAproximada = limpiarTexto(body.direccion_aproximada);
  const forzar = parseBooleano(body.forzar);

  if (!titulo) {
    errores.titulo = ['El título es obligatorio.'];
  } else if (titulo.length < 5 || titulo.length > 150) {
    errores.titulo = ['Debe tener entre 5 y 150 caracteres.'];
  }

  if (!descripcion) {
    errores.descripcion = ['La descripción es obligatoria.'];
  } else if (descripcion.length < 10 || descripcion.length > 5000) {
    errores.descripcion = ['Debe tener entre 10 y 5000 caracteres.'];
  }

  if (!Number.isInteger(idCategoria) || idCategoria < 1) {
    errores.id_categoria = ['Selecciona una categoría válida.'];
  }

  if (!NIVELES_RIESGO.includes(nivelRiesgo)) {
    errores.nivel_riesgo = [
      'Selecciona un nivel de riesgo: bajo, medio o alto.'
    ];
  }

  if (!Number.isFinite(latitud) || latitud < -90 || latitud > 90) {
    errores.latitud = ['La latitud debe estar entre -90 y 90.'];
  }

  if (!Number.isFinite(longitud) || longitud < -180 || longitud > 180) {
    errores.longitud = ['La longitud debe estar entre -180 y 180.'];
  }

  if (colonia.length > 100) {
    errores.colonia = ['La colonia no puede superar 100 caracteres.'];
  }

  if (codigoPostal && !CODIGO_POSTAL_RE.test(codigoPostal)) {
    errores.codigo_postal = ['El código postal debe tener exactamente 5 dígitos.'];
  }

  if (direccionAproximada.length > 255) {
    errores.direccion_aproximada = [
      'La dirección aproximada no puede superar 255 caracteres.'
    ];
  }

  return {
    datos: {
      titulo,
      descripcion,
      idCategoria,
      nivelRiesgo,
      latitud,
      longitud,
      colonia: colonia || null,
      codigoPostal: codigoPostal || null,
      direccionAproximada: direccionAproximada || null,
      forzar
    },
    errores
  };
}

export function validarPaginacion(
  query = {},
  { limiteDefecto = 10, limiteMax = 50 } = {}
) {
  const page = Math.max(
    1,
    Number.parseInt(String(query.page ?? '1'), 10) || 1
  );
  const limit = Math.min(
    limiteMax,
    Math.max(
      1,
      Number.parseInt(String(query.limit ?? limiteDefecto), 10) || limiteDefecto
    )
  );

  return { page, limit, offset: (page - 1) * limit };
}

export function validarId(valor) {
  const numero = Number.parseInt(String(valor ?? ''), 10);
  if (!/^\d+$/.test(String(valor ?? '')) || numero < 1) return null;
  return numero;
}

export function validarEstatus(valor) {
  const estatus = String(valor ?? '').trim().toLowerCase();
  return ESTATUS_REPORTE.includes(estatus) ? estatus : null;
}

function validarComentario(body, errores, campo = 'comentario_justificacion') {
  const comentario = String(body[campo] ?? '').trim();

  if (comentario.length < 3) {
    errores[campo] = ['Escribe un comentario de al menos 3 caracteres.'];
  } else if (comentario.length > 1000) {
    errores[campo] = ['El comentario no puede superar 1000 caracteres.'];
  }

  return comentario;
}

function validarComentarioOpcional(body, errores) {
  const comentario = String(body.comentario_justificacion ?? '').trim();

  if (comentario.length > 1000) {
    errores.comentario_justificacion = ['El comentario no puede superar 1000 caracteres.'];
  }

  return comentario || null;
}

export function validarCambioEstatus(body = {}) {
  const errores = {};
  const estatus = String(body.estatus ?? '').trim().toLowerCase();

  if (!ESTATUS_REPORTE.includes(estatus)) {
    errores.estatus = [
      'Selecciona un estatus válido: abierto, en_proceso, resuelto o cancelado.'
    ];
  }

  const comentario = validarComentarioOpcional(body, errores);

  return { datos: { estatus, comentario }, errores };
}

export function validarAsignacion(body = {}) {
  const errores = {};
  const idCuadrilla = aNumero(body.id_cuadrilla);

  if (!Number.isInteger(idCuadrilla) || idCuadrilla < 1) {
    errores.id_cuadrilla = ['Selecciona una cuadrilla válida.'];
  }

  const comentario = validarComentarioOpcional(body, errores);

  return { datos: { idCuadrilla, comentario }, errores };
}

export function validarReclasificacion(body = {}) {
  const errores = {};
  const idCategoria = aNumero(body.id_categoria);

  if (!Number.isInteger(idCategoria) || idCategoria < 1) {
    errores.id_categoria = ['Selecciona una categoría válida.'];
  }

  const comentario = validarComentarioOpcional(body, errores);

  return { datos: { idCategoria, comentario }, errores };
}

export function validarPrioridadManual(body = {}) {
  const errores = {};
  const prioridad = aNumero(body.prioridad);

  if (!Number.isInteger(prioridad) || prioridad < 1 || prioridad > 10) {
    errores.prioridad = ['La prioridad debe ser un número del 1 al 10.'];
  }

  return { datos: { prioridad }, errores };
}

export function validarEvidencia(body = {}) {
  const errores = {};
  const tipo = String(body.tipo_evidencia ?? '').trim().toLowerCase();

  if (!['ciudadano', 'cierre'].includes(tipo)) {
    errores.tipo_evidencia = [
      'Indica si la evidencia es ciudadana o de cierre.'
    ];
  }

  const comentario = validarComentario(body, errores);

  return { datos: { tipo, comentario }, errores };
}

export function validarFiltrosStaff(query = {}) {
  const errores = {};
  const { page, limit, offset } = validarPaginacion(query, {
    limiteDefecto: 20,
    limiteMax: 100
  });

  const estatusTexto = String(query.estatus ?? '').trim();
  const estatus = estatusTexto ? validarEstatus(estatusTexto) : null;

  if (estatusTexto && !estatus) {
    errores.estatus = ['El estatus indicado no es válido.'];
  }

  const riesgoTexto = String(query.nivel_riesgo ?? '').trim().toLowerCase();
  const nivelRiesgo = riesgoTexto || null;

  if (riesgoTexto && !NIVELES_RIESGO.includes(riesgoTexto)) {
    errores.nivel_riesgo = ['El nivel de riesgo indicado no es válido.'];
  }

  const categoriaTexto = String(query.categoria ?? '').trim();
  let idCategoria = null;

  if (categoriaTexto) {
    idCategoria = validarId(categoriaTexto);
    if (!idCategoria) {
      errores.categoria = ['La categoría debe ser un entero positivo.'];
    }
  }

  const colonia = limpiarTexto(query.colonia);
  if (colonia.length > 100) {
    errores.colonia = ['La colonia no puede superar 100 caracteres.'];
  }

  const texto = limpiarTexto(query.q);
  if (texto.length > 150) {
    errores.q = ['La búsqueda no puede superar 150 caracteres.'];
  }

  const ordenTexto = String(query.orden ?? 'prioridad').trim().toLowerCase();
  const orden = ['prioridad', 'fecha'].includes(ordenTexto)
    ? ordenTexto
    : 'prioridad';

  if (!['prioridad', 'fecha'].includes(ordenTexto)) {
    errores.orden = ['El orden debe ser prioridad o fecha.'];
  }

  return {
    datos: {
      page,
      limit,
      offset,
      filtros: {
        estatus,
        nivelRiesgo,
        idCategoria,
        colonia: colonia || null,
        q: texto || null
      },
      orden
    },
    errores
  };
}

export function validarMapaCalor(query = {}) {
  const errores = {};
  const colonia = limpiarTexto(query.colonia);

  if (colonia.length > 100) {
    errores.colonia = ['La colonia no puede superar 100 caracteres.'];
  }

  const categoriaTexto = String(query.categoria ?? '').trim();
  let idCategoria = null;

  if (categoriaTexto) {
    idCategoria = validarId(categoriaTexto);
    if (!idCategoria) {
      errores.categoria = ['La categoría debe ser un entero positivo.'];
    }
  }

  return {
    datos: { colonia: colonia || null, idCategoria },
    errores
  };
}

export function validarCercanos(query = {}) {
  const errores = {};
  const latitud = aNumero(query.lat);
  const longitud = aNumero(query.lng);

  if (!Number.isFinite(latitud) || latitud < -90 || latitud > 90) {
    errores.lat = ['La latitud debe estar entre -90 y 90.'];
  }

  if (!Number.isFinite(longitud) || longitud < -180 || longitud > 180) {
    errores.lng = ['La longitud debe estar entre -180 y 180.'];
  }

  const radioTexto = String(query.radio_m ?? '').trim();
  const radioM = radioTexto ? Number.parseInt(radioTexto, 10) : 1000;

  if (
    !Number.isInteger(radioM) ||
    radioM < 50 ||
    radioM > 10000
  ) {
    errores.radio_m = ['El radio debe ser un entero entre 50 y 10000 metros.'];
  }

  return {
    datos: {
      latitud,
      longitud,
      radioM: Number.isInteger(radioM) ? radioM : 1000
    },
    errores
  };
}

export function validarEncuesta(body = {}) {
  const errores = {};
  const calificacion = aNumero(body.calificacion);
  const comentarios = String(body.comentarios ?? '').trim();

  if (
    !Number.isInteger(calificacion) ||
    calificacion < 1 ||
    calificacion > 5
  ) {
    errores.calificacion = ['La calificación debe ser un entero entre 1 y 5.'];
  }

  if (comentarios.length > 2000) {
    errores.comentarios = ['Los comentarios no pueden superar 2000 caracteres.'];
  }

  return {
    datos: {
      calificacion,
      comentarios: comentarios || null
    },
    errores
  };
}

export function validarCancelacion(body = {}) {
  const comentario = String(
    body.comentario_justificacion ?? body.motivo ?? ''
  ).trim();
  const errores = {};

  if (comentario.length < 3) {
    errores.comentario_justificacion = [
      'Escribe un motivo de al menos 3 caracteres.'
    ];
  } else if (comentario.length > 1000) {
    errores.comentario_justificacion = [
      'El motivo no puede superar 1000 caracteres.'
    ];
  }

  return { errores, datos: { comentario: comentario || null } };
}
