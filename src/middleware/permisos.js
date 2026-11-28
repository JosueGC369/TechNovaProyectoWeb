import * as Permisos from '../models/permisos.model.js';
import { ErrorHttp } from '../utils/errores.js';

const CAMPOS = {
  leer: 'puede_leer',
  escribir: 'puede_escribir',
  ejecutar: 'puede_ejecutar'
};

export function requierePermiso(modulo, accion = 'leer') {
  const campo = CAMPOS[accion];

  if (!campo) throw new Error(`Acción de permiso desconocida: ${accion}`);

  return async (req, res, next) => {
    try {
      const rol = req.session?.usuario?.rol;

      if (!rol) {
        return next(
          new ErrorHttp(401, 'AUTH_REQUIRED', 'Inicia sesión para continuar.')
        );
      }

      if (rol === 'admin') return next();

      const permiso = await Permisos.buscar(rol, modulo);

      if (!permiso?.[campo]) {
        return next(
          new ErrorHttp(
            403,
            'FORBIDDEN',
            'No tienes permiso para realizar esta acción.'
          )
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
