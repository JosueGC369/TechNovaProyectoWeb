import * as Publico from '../models/publico.model.js';
import * as Reportes from '../models/reportes.model.js';
import { ErrorHttp } from '../utils/errores.js';
import { ok } from '../utils/respuestas.js';
import {
  esUuidV4,
  validarCercanos,
  validarMapaCalor
} from '../utils/validacion-reportes.js';

export async function seguimiento(req, res) {
  const token = String(req.params.token ?? '').trim();

  if (!esUuidV4(token)) {
    throw new ErrorHttp(
      404,
      'REPORT_NOT_FOUND',
      'El enlace no es válido o el reporte no existe.'
    );
  }

  const reporte = await Reportes.buscarPorToken(token);

  if (!reporte) {
    throw new ErrorHttp(
      404,
      'REPORT_NOT_FOUND',
      'El enlace no es válido o el reporte no existe.'
    );
  }

  const [evidencias, historial] = await Promise.all([
    Reportes.listarEvidencias(reporte.id),
    Reportes.listarHistorial(reporte.id)
  ]);

  return ok(res, {
    reporte: Reportes.aPublicoDTO(reporte, { evidencias, historial })
  });
}

export async function estadisticas(req, res) {
  return ok(res, await Publico.estadisticas());
}

export async function mapaCalor(req, res) {
  const { datos, errores } = validarMapaCalor(req.query);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa los filtros del mapa.',
      errores
    );
  }

  const celdas = await Publico.mapaCalor(datos);
  return ok(res, { celdas: celdas.map(Publico.aCeldaDTO) });
}

export async function cercanos(req, res) {
  const { datos, errores } = validarCercanos(req.query);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa las coordenadas o el radio.',
      errores
    );
  }

  const filas = await Publico.cercanos(datos);
  return ok(res, { reportes: filas.map(Publico.aCercanoDTO) });
}
