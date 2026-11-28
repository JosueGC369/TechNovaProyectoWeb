import { transaccion } from '../config/db.js';
import * as Notificaciones from '../models/notificaciones.model.js';
import { ErrorHttp } from '../utils/errores.js';
import { ok } from '../utils/respuestas.js';
import { validarId } from '../utils/validacion-reportes.js';

function leerFiltroLeidas(valor) {
  if (valor === undefined) return null;
  const texto = String(valor).trim().toLowerCase();
  if (['1', 'true', 'si', 'sí'].includes(texto)) return true;
  if (['0', 'false', 'no'].includes(texto)) return false;
  return null;
}

export async function listar(req, res) {
  const idUsuario = req.session.usuario.id;
  const leidas = leerFiltroLeidas(req.query.leidas);
  const filas = await Notificaciones.listar(idUsuario, { leidas });
  const noLeidas = await Notificaciones.contarNoLeidas(idUsuario);

  return ok(res, {
    notificaciones: filas.map(Notificaciones.aDTO),
    no_leidas: noLeidas
  });
}

export async function marcarLeida(req, res) {
  const id = validarId(req.params.id);

  if (!id) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El identificador de la notificación no es válido.'
    );
  }

  await transaccion(async (conexion) => {
    const actualizadas = await Notificaciones.marcarLeida(conexion, {
      id,
      idUsuario: req.session.usuario.id
    });

    if (actualizadas === 0) {
      throw new ErrorHttp(
        404,
        'NOTIFICATION_NOT_FOUND',
        'La notificación no existe.'
      );
    }
  });

  return res.status(204).send();
}

export async function marcarTodas(req, res) {
  await transaccion(async (conexion) => {
    await Notificaciones.marcarTodas(conexion, req.session.usuario.id);
  });

  return res.status(204).send();
}
