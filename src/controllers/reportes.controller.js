import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';
import { transaccion } from '../config/db.js';
import * as Categorias from '../models/categorias.model.js';
import * as Cuadrillas from '../models/cuadrillas.model.js';
import * as Notificaciones from '../models/notificaciones.model.js';
import * as Reportes from '../models/reportes.model.js';
import { ErrorHttp } from '../utils/errores.js';
import { ok, mensaje } from '../utils/respuestas.js';
import { etiquetaEstatus } from '../utils/etiquetas.js';
import {
  validarReporte,
  validarPaginacion,
  validarId,
  validarEstatus,
  validarCancelacion,
  validarCambioEstatus,
  validarAsignacion,
  validarReclasificacion,
  validarPrioridadManual,
  validarEvidencia,
  validarFiltrosStaff,
  validarEncuesta,
  esTransicionValida,
  formatearFolio
} from '../utils/validacion-reportes.js';
import {
  firmaValida,
  guardarArchivo,
  eliminarArchivos,
  eliminarCarpetaReporte
} from '../utils/archivos.js';

function esStaff(usuario) {
  return usuario.rol === 'supervisor' || usuario.rol === 'admin';
}

function asegurarAcceso(reporte, usuario) {
  if (esStaff(usuario)) return;
  if (Number(reporte.id_ciudadano) !== Number(usuario.id)) {
    throw new ErrorHttp(
      403,
      'FORBIDDEN',
      'No tienes permiso para consultar este reporte.'
    );
  }
}

async function cargarReporteAccesible(id, usuario) {
  const reporte = await Reportes.buscarPorId(id);

  if (!reporte) {
    throw new ErrorHttp(404, 'REPORT_NOT_FOUND', 'El reporte no existe.');
  }

  asegurarAcceso(reporte, usuario);
  return reporte;
}

export async function crear(req, res) {
  const { datos, errores } = validarReporte(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa los datos del reporte.',
      errores
    );
  }

  const categoria = await Categorias.buscarActivaPorId(datos.idCategoria);

  if (!categoria) {
    throw new ErrorHttp(
      400,
      'CATEGORY_NOT_FOUND',
      'La categoría no existe o está inactiva.',
      { id_categoria: ['Selecciona una categoría activa.'] }
    );
  }

  const usuario = req.session.usuario;
  const creadosHoy = await Reportes.contarCreadosHoy(usuario.id);

  if (creadosHoy >= env.maxReportesDia) {
    throw new ErrorHttp(
      429,
      'DAILY_REPORT_LIMIT',
      `Alcanzaste el límite diario de ${env.maxReportesDia} reportes.`
    );
  }

  if (!datos.forzar) {
    const candidatos = await Reportes.buscarDuplicados({
      idCategoria: datos.idCategoria,
      latitud: datos.latitud,
      longitud: datos.longitud,
      radioM: env.radioDuplicadoM
    });

    if (candidatos.length > 0) {
      throw new ErrorHttp(
        409,
        'POSSIBLE_DUPLICATE',
        'Ya existen reportes abiertos cercanos de esta categoría.',
        {
          radio_m: env.radioDuplicadoM,
          candidatos: candidatos.map((fila) => ({
            id: Number(fila.id),
            folio: fila.folio,
            titulo: fila.titulo,
            estatus: fila.estatus,
            distancia_m: Number(fila.distancia_m),
            fecha_creacion:
              fila.fecha_creacion instanceof Date
                ? fila.fecha_creacion.toISOString()
                : fila.fecha_creacion
          }))
        }
      );
    }
  }

  const fotos = req.files ?? [];

  for (const foto of fotos) {
    if (!firmaValida(foto)) {
      throw new ErrorHttp(
        400,
        'INVALID_FILE_TYPE',
        'Una de las imágenes no es un JPG, PNG o WebP válido.'
      );
    }
  }

  const tokenPublico = randomUUID();
  const fechaLimite = new Date(
    Date.now() + categoria.tiempo_max_horas * 60 * 60 * 1000
  );
  const rutasGuardadas = [];
  let idReporte = null;

  try {
    const creado = await transaccion(async (conexion) => {
      const id = await Reportes.insertar(conexion, {
        folioTemporal: `TMP-${randomUUID().slice(0, 8)}`,
        idCiudadano: usuario.id,
        idCategoria: datos.idCategoria,
        titulo: datos.titulo,
        descripcion: datos.descripcion,
        latitud: datos.latitud,
        longitud: datos.longitud,
        colonia: datos.colonia,
        codigoPostal: datos.codigoPostal,
        direccionAproximada: datos.direccionAproximada,
        nivelRiesgo: datos.nivelRiesgo,
        prioridad: 0,
        tokenPublico,
        fechaLimite
      });

      idReporte = id;
      const folio = formatearFolio(id);
      await Reportes.actualizarFolio(conexion, id, folio);

      await Reportes.registrarHistorial(conexion, {
        idReporte: id,
        idUsuario: usuario.id,
        accion: 'creacion',
        estatusAnterior: null,
        estatusNuevo: 'abierto',
        comentario: 'Reporte creado'
      });

      for (const foto of fotos) {
        const guardado = await guardarArchivo(id, foto);
        rutasGuardadas.push(guardado.ruta);

        await Reportes.insertarEvidencia(conexion, {
          idReporte: id,
          idUsuario: usuario.id,
          url: guardado.url,
          tipo: 'ciudadano',
          descripcion: 'Foto del ciudadano'
        });
      }

      return { id, folio };
    });

    return ok(
      res,
      {
        id: creado.id,
        folio: creado.folio,
        token_publico: tokenPublico,
        url_publica: `${env.appUrl}/seguimiento.html?token=${tokenPublico}`,
        mensaje: 'Reporte creado. Ya puedes darle seguimiento.'
      },
      201
    );
  } catch (error) {
    await eliminarArchivos(rutasGuardadas);
    if (idReporte) await eliminarCarpetaReporte(idReporte);
    throw error;
  }
}

export async function mios(req, res) {
  const { page, limit, offset } = validarPaginacion(req.query);
  const estatusSolicitado = String(req.query.estatus ?? '').trim();
  const estatus = estatusSolicitado ? validarEstatus(estatusSolicitado) : null;

  if (estatusSolicitado && !estatus) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El estatus indicado no es válido.',
      { estatus: ['Usa abierto, en_proceso, resuelto o cancelado.'] }
    );
  }

  const texto = String(req.query.q ?? '').trim();

  if (texto.length > 150) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'La búsqueda es demasiado larga.',
      { q: ['Usa como máximo 150 caracteres.'] }
    );
  }

  const { filas, total } = await Reportes.listarMios(req.session.usuario.id, {
    limit,
    offset,
    estatus,
    q: texto || null
  });

  return ok(
    res,
    { reportes: filas.map(Reportes.aResumenDTO) },
    200,
    {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  );
}

export async function estadisticas(req, res) {
  return ok(res, await Reportes.estadisticas(req.session.usuario.id));
}

export async function detalle(req, res) {
  const id = validarId(req.params.id);

  if (!id) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El identificador del reporte no es válido.',
      { id: ['Debe ser un número entero positivo.'] }
    );
  }

  const usuario = req.session.usuario;
  const reporte = await cargarReporteAccesible(id, usuario);
  const staff = esStaff(usuario);

  const [evidencias, historial, encuesta] = await Promise.all([
    Reportes.listarEvidencias(id),
    Reportes.listarHistorial(id, { incluirUsuario: staff }),
    Reportes.buscarEncuesta(id)
  ]);

  return ok(res, {
    reporte: Reportes.aDetalleDTO(reporte, {
      evidencias,
      historial,
      encuesta
    })
  });
}

export async function historial(req, res) {
  const id = validarId(req.params.id);

  if (!id) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El identificador del reporte no es válido.',
      { id: ['Debe ser un número entero positivo.'] }
    );
  }

  const usuario = req.session.usuario;
  await cargarReporteAccesible(id, usuario);

  const filas = await Reportes.listarHistorial(id, {
    incluirUsuario: esStaff(usuario)
  });

  return ok(res, { historial: filas.map(Reportes.aHistorialDTO) });
}

export async function enlace(req, res) {
  const id = validarId(req.params.id);

  if (!id) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El identificador del reporte no es válido.',
      { id: ['Debe ser un número entero positivo.'] }
    );
  }

  const reporte = await cargarReporteAccesible(id, req.session.usuario);

  return ok(res, {
    token_publico: reporte.token_publico,
    url: `${env.appUrl}/seguimiento.html?token=${reporte.token_publico}`
  });
}

export async function confirmar(req, res) {
  const id = validarId(req.params.id);

  if (!id) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El identificador del reporte no es válido.',
      { id: ['Debe ser un número entero positivo.'] }
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const reporte = await Reportes.buscarParaConfirmar(conexion, id);

    if (!reporte) {
      throw new ErrorHttp(404, 'REPORT_NOT_FOUND', 'El reporte no existe.');
    }

    if (Number(reporte.id_ciudadano) === Number(usuario.id)) {
      throw new ErrorHttp(
        403,
        'FORBIDDEN',
        'No puedes confirmar tu propio reporte.'
      );
    }

    if (!['abierto', 'en_proceso'].includes(reporte.estatus)) {
      throw new ErrorHttp(
        409,
        'INVALID_REPORT_STATUS',
        'El reporte ya está cerrado y no admite confirmaciones.'
      );
    }

    if (await Reportes.buscarConfirmacion(conexion, {
      idReporte: id,
      idUsuario: usuario.id
    })) {
      throw new ErrorHttp(
        409,
        'ALREADY_CONFIRMED',
        'Ya confirmaste que este problema también te afecta.'
      );
    }

    await Reportes.insertarConfirmacion(conexion, {
      idReporte: id,
      idUsuario: usuario.id
    });
  });

  const confirmaciones = await Reportes.contarConfirmaciones(id);

  return ok(
    res,
    {
      mensaje: 'Gracias. Tu confirmación se sumó al reporte.',
      confirmaciones
    },
    201
  );
}

export async function listarStaff(req, res) {
  const { datos, errores } = validarFiltrosStaff(req.query);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa los filtros de la bandeja.',
      errores
    );
  }

  const { filas, total } = await Reportes.listarStaff({
    limit: datos.limit,
    offset: datos.offset,
    filtros: datos.filtros,
    orden: datos.orden
  });

  return ok(
    res,
    { reportes: filas.map(Reportes.aResumenDTO) },
    200,
    {
      page: datos.page,
      limit: datos.limit,
      total,
      pages: Math.ceil(total / datos.limit)
    }
  );
}

function idReporteDeRuta(req) {
  const id = validarId(req.params.id);

  if (!id) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El identificador del reporte no es válido.',
      { id: ['Debe ser un número entero positivo.'] }
    );
  }

  return id;
}

async function cargarOperable(cx, id) {
  const reporte = await Reportes.buscarParaOperar(cx, id);

  if (!reporte) {
    throw new ErrorHttp(404, 'REPORT_NOT_FOUND', 'El reporte no existe.');
  }

  return reporte;
}

function asegurarReporteAbierto(reporte) {
  if (reporte.estatus === 'resuelto' || reporte.estatus === 'cancelado') {
    throw new ErrorHttp(
      409,
      'REPORT_CLOSED',
      'El reporte ya está cerrado y no admite cambios.'
    );
  }
}

export async function cambiarEstatus(req, res) {
  const id = idReporteDeRuta(req);
  const { datos, errores } = validarCambioEstatus(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa el cambio de estatus.',
      errores
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const reporte = await cargarOperable(conexion, id);
    asegurarReporteAbierto(reporte);

    if (reporte.estatus === datos.estatus) {
      throw new ErrorHttp(
        409,
        'SAME_STATUS',
        'El reporte ya tiene ese estatus.'
      );
    }

    if (!esTransicionValida(reporte.estatus, datos.estatus)) {
      throw new ErrorHttp(
        409,
        'INVALID_TRANSITION',
        `No se puede pasar de ${etiquetaEstatus(reporte.estatus)} a ${etiquetaEstatus(datos.estatus)}.`
      );
    }

    if (datos.estatus === 'resuelto') {
      const evidenciasCierre = await Reportes.contarEvidenciasCierre(id);

      if (evidenciasCierre === 0) {
        throw new ErrorHttp(
          409,
          'EVIDENCE_REQUIRED',
          'Sube al menos una evidencia de cierre antes de marcar el reporte como resuelto.'
        );
      }
    }

    const terminal = ['resuelto', 'cancelado'].includes(datos.estatus);

    await Reportes.actualizarEstatus(conexion, {
      id,
      estatus: datos.estatus,
      idSupervisor: usuario.id,
      fechaCierre: terminal ? new Date() : null
    });

    await Reportes.registrarHistorial(conexion, {
      idReporte: id,
      idUsuario: usuario.id,
      accion: 'cambio_estatus',
      estatusAnterior: reporte.estatus,
      estatusNuevo: datos.estatus,
      comentario: datos.comentario,
      idCuadrilla: reporte.id_cuadrilla
    });

    await Notificaciones.crear(conexion, {
      idUsuario: reporte.id_ciudadano,
      idReporte: id,
      mensaje: `Tu reporte ${reporte.folio} cambió a "${etiquetaEstatus(datos.estatus)}".`
    });
  });

  return mensaje(res, 'Estatus actualizado.');
}

export async function asignar(req, res) {
  const id = idReporteDeRuta(req);
  const { datos, errores } = validarAsignacion(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa la asignación.',
      errores
    );
  }

  const cuadrilla = await Cuadrillas.buscarActivaPorId(datos.idCuadrilla);

  if (!cuadrilla) {
    throw new ErrorHttp(
      404,
      'TEAM_NOT_FOUND',
      'La cuadrilla no existe o está inactiva.'
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const reporte = await cargarOperable(conexion, id);
    asegurarReporteAbierto(reporte);

    if (Number(reporte.id_cuadrilla) === Number(cuadrilla.id)) {
      throw new ErrorHttp(
        409,
        'ALREADY_ASSIGNED',
        'El reporte ya está asignado a esa cuadrilla.'
      );
    }

    await Reportes.actualizarCuadrilla(conexion, {
      id,
      idCuadrilla: cuadrilla.id,
      idSupervisor: usuario.id
    });

    await Reportes.registrarHistorial(conexion, {
      idReporte: id,
      idUsuario: usuario.id,
      accion: 'asignacion',
      estatusAnterior: reporte.estatus,
      estatusNuevo: reporte.estatus,
      comentario: datos.comentario,
      idCuadrilla: cuadrilla.id
    });

    await Notificaciones.crear(conexion, {
      idUsuario: reporte.id_ciudadano,
      idReporte: id,
      mensaje: `Se asignó la cuadrilla "${cuadrilla.nombre}" a tu reporte ${reporte.folio}.`
    });
  });

  return mensaje(res, 'Cuadrilla asignada.');
}

export async function reclasificar(req, res) {
  const id = idReporteDeRuta(req);
  const { datos, errores } = validarReclasificacion(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa la reclasificación.',
      errores
    );
  }

  const categoria = await Categorias.buscarActivaPorId(datos.idCategoria);

  if (!categoria) {
    throw new ErrorHttp(
      400,
      'CATEGORY_NOT_FOUND',
      'La categoría no existe o está inactiva.'
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const reporte = await cargarOperable(conexion, id);
    asegurarReporteAbierto(reporte);

    if (Number(reporte.id_categoria) === Number(categoria.id)) {
      throw new ErrorHttp(
        409,
        'SAME_CATEGORY',
        'El reporte ya tiene esa categoría.'
      );
    }

    const fechaLimite = new Date(
      new Date(reporte.fecha_creacion).getTime() +
        categoria.tiempo_max_horas * 60 * 60 * 1000
    );

    await Reportes.actualizarCategoria(conexion, {
      id,
      idCategoria: categoria.id,
      fechaLimite,
      idSupervisor: usuario.id
    });

    await Reportes.registrarHistorial(conexion, {
      idReporte: id,
      idUsuario: usuario.id,
      accion: 'reclasificacion',
      estatusAnterior: reporte.estatus,
      estatusNuevo: reporte.estatus,
      comentario: datos.comentario,
      idCuadrilla: reporte.id_cuadrilla
    });

    await Notificaciones.crear(conexion, {
      idUsuario: reporte.id_ciudadano,
      idReporte: id,
      mensaje: `Tu reporte ${reporte.folio} fue reclasificado a "${categoria.nombre}".`
    });
  });

  return mensaje(res, 'Reporte reclasificado.');
}

export async function ajustarPrioridad(req, res) {
  const id = idReporteDeRuta(req);
  const { datos, errores } = validarPrioridadManual(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa el ajuste de prioridad.',
      errores
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const reporte = await cargarOperable(conexion, id);
    asegurarReporteAbierto(reporte);

    await Reportes.actualizarPrioridad(conexion, {
      id,
      prioridad: datos.prioridad,
      idSupervisor: usuario.id
    });

    await Reportes.registrarHistorial(conexion, {
      idReporte: id,
      idUsuario: usuario.id,
      accion: 'prioridad',
      estatusAnterior: reporte.estatus,
      estatusNuevo: reporte.estatus,
      comentario: `Prioridad manual: ${datos.prioridad}`,
      idCuadrilla: reporte.id_cuadrilla
    });
  });

  return mensaje(res, 'Prioridad actualizada.');
}

export async function subirEvidencia(req, res) {
  const id = idReporteDeRuta(req);
  const { datos, errores } = validarEvidencia(req.body);
  const fotos = req.files ?? [];

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa la evidencia.',
      errores
    );
  }

  if (fotos.length === 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Adjunta al menos una foto como evidencia.',
      { fotos: ['Adjunta al menos una foto.'] }
    );
  }

  for (const foto of fotos) {
    if (!firmaValida(foto)) {
      throw new ErrorHttp(
        400,
        'INVALID_FILE_TYPE',
        'Una de las imágenes no es un JPG, PNG o WebP válido.'
      );
    }
  }

  const usuario = req.session.usuario;
  const staff = esStaff(usuario);
  const rutasGuardadas = [];

  try {
    await transaccion(async (conexion) => {
      const reporte = await cargarOperable(conexion, id);
      asegurarReporteAbierto(reporte);

      if (datos.tipo === 'cierre') {
        if (!staff) {
          throw new ErrorHttp(
            403,
            'FORBIDDEN',
            'Solo el staff puede subir evidencia de cierre.'
          );
        }

        if (reporte.estatus !== 'en_proceso') {
          throw new ErrorHttp(
            409,
            'INVALID_REPORT_STATUS',
            'El reporte debe estar en proceso para subir evidencia de cierre.'
          );
        }
      } else if (Number(reporte.id_ciudadano) !== Number(usuario.id)) {
        throw new ErrorHttp(
          403,
          'FORBIDDEN',
          'Solo el dueño puede agregar evidencia ciudadana.'
        );
      }

      for (const foto of fotos) {
        const guardado = await guardarArchivo(id, foto);
        rutasGuardadas.push(guardado.ruta);

        await Reportes.insertarEvidencia(conexion, {
          idReporte: id,
          idUsuario: usuario.id,
          url: guardado.url,
          tipo: datos.tipo,
          descripcion: datos.comentario.slice(0, 255)
        });
      }

      await Reportes.registrarHistorial(conexion, {
        idReporte: id,
        idUsuario: usuario.id,
        accion:
          datos.tipo === 'cierre'
            ? 'evidencia_cierre'
            : 'evidencia_ciudadano',
        estatusAnterior: reporte.estatus,
        estatusNuevo: reporte.estatus,
        comentario: datos.comentario,
        idCuadrilla: reporte.id_cuadrilla
      });

      if (datos.tipo === 'cierre') {
        await Notificaciones.crear(conexion, {
          idUsuario: reporte.id_ciudadano,
          idReporte: id,
          mensaje: `Se agregó evidencia de cierre a tu reporte ${reporte.folio}.`
        });
      }
    });

    return ok(
      res,
      { mensaje: 'Evidencia registrada.', cantidad: fotos.length },
      201
    );
  } catch (error) {
    await eliminarArchivos(rutasGuardadas);
    throw error;
  }
}

export async function responderEncuesta(req, res) {
  const id = idReporteDeRuta(req);
  const { datos, errores } = validarEncuesta(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa la encuesta.',
      errores
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const reporte = await Reportes.buscarParaEncuesta(conexion, id);

    if (!reporte) {
      throw new ErrorHttp(404, 'REPORT_NOT_FOUND', 'El reporte no existe.');
    }

    if (Number(reporte.id_ciudadano) !== Number(usuario.id)) {
      throw new ErrorHttp(
        403,
        'FORBIDDEN',
        'Solo el ciudadano que creó el reporte puede calificarlo.'
      );
    }

    if (reporte.estatus !== 'resuelto') {
      throw new ErrorHttp(
        409,
        'REPORT_NOT_RESOLVED',
        'Solo puedes calificar reportes resueltos.'
      );
    }

    if (await Reportes.buscarEncuesta(id)) {
      throw new ErrorHttp(
        409,
        'SURVEY_ALREADY_EXISTS',
        'Este reporte ya tiene una encuesta registrada.'
      );
    }

    await Reportes.insertarEncuesta(conexion, {
      idReporte: id,
      idCiudadano: usuario.id,
      calificacion: datos.calificacion,
      comentarios: datos.comentarios
    });
  });

  return ok(res, { mensaje: 'Gracias por calificar la atención.' }, 201);
}

export async function cancelar(req, res) {
  const id = validarId(req.params.id);

  if (!id) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El identificador del reporte no es válido.',
      { id: ['Debe ser un número entero positivo.'] }
    );
  }

  const { datos, errores } = validarCancelacion(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa el motivo de cancelación.',
      errores
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const reporte = await Reportes.buscarParaCancelar(conexion, id);

    if (!reporte) {
      throw new ErrorHttp(404, 'REPORT_NOT_FOUND', 'El reporte no existe.');
    }

    if (Number(reporte.id_ciudadano) !== Number(usuario.id)) {
      throw new ErrorHttp(
        403,
        'FORBIDDEN',
        'Solo el ciudadano que creó el reporte puede cancelarlo.'
      );
    }

    if (reporte.estatus !== 'abierto') {
      throw new ErrorHttp(
        409,
        'INVALID_REPORT_STATUS',
        'Solo se pueden cancelar reportes abiertos.'
      );
    }

    await Reportes.marcarCancelado(conexion, id);
    await Reportes.registrarHistorial(conexion, {
      idReporte: id,
      idUsuario: usuario.id,
      accion: 'cancelacion',
      estatusAnterior: 'abierto',
      estatusNuevo: 'cancelado',
      comentario: datos.comentario
    });
  });

  return mensaje(res, 'Reporte cancelado.');
}
