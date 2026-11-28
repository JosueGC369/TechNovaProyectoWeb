import { transaccion } from '../config/db.js';
import * as Admin from '../models/admin.model.js';
import * as Categorias from '../models/categorias.model.js';
import { ErrorHttp } from '../utils/errores.js';
import { mensaje, ok } from '../utils/respuestas.js';
import { validarTiempoMaximo } from '../utils/validacion-admin.js';
import { validarId } from '../utils/validacion-reportes.js';

export async function listar(req, res) {
  const filas = await Categorias.listarActivas();
  return ok(res, { categorias: filas.map(Categorias.aDTO) });
}

export async function actualizar(req, res) {
  const id = validarId(req.params.id);

  if (!id) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El identificador de la categoría no es válido.',
      { id: ['Debe ser un número entero positivo.'] }
    );
  }

  const { datos, errores } = validarTiempoMaximo(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa el tiempo máximo de respuesta.',
      errores
    );
  }

  const categoria = await Categorias.buscarPorId(id);

  if (!categoria) {
    throw new ErrorHttp(404, 'CATEGORY_NOT_FOUND', 'La categoría no existe.');
  }

  await transaccion(async (conexion) => {
    await Categorias.actualizarTiempo(
      conexion,
      id,
      datos.tiempoMaxHoras
    );
    await Admin.registrarAuditoria(conexion, {
      idAdmin: req.session.usuario.id,
      accion: 'categoria_tiempo',
      entidad: 'categoria',
      idEntidad: id,
      detalle: `Tiempo máximo: ${categoria.tiempo_max_horas} h -> ${datos.tiempoMaxHoras} h`
    });
  });

  return mensaje(res, 'Tiempo máximo de respuesta actualizado.');
}
