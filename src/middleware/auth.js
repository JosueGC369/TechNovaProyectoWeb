import * as Usuarios from '../models/usuarios.model.js';
import { ErrorHttp } from '../utils/errores.js';

export async function cargarUsuarioActual(req, res, next) {
  const id = req.session?.usuario?.id;

  if (!id) return next();

  try {
    const fila = await Usuarios.buscarPorId(id);

    if (!fila || fila.estado !== 'activo') {
      return req.session.destroy(() => next());
    }

    req.session.usuario = Usuarios.aDTO(fila);
    next();
  } catch (error) {
    next(error);
  }
}

export function requiereSesion(req, res, next) {
  if (!req.session?.usuario) {
    return next(
      new ErrorHttp(401, 'AUTH_REQUIRED', 'Inicia sesión para continuar.')
    );
  }
  next();
}

export function requiereRol(...roles) {
  return (req, res, next) => {
    if (!req.session?.usuario) {
      return next(
        new ErrorHttp(401, 'AUTH_REQUIRED', 'Inicia sesión para continuar.')
      );
    }
    if (!roles.includes(req.session.usuario.rol)) {
      return next(
        new ErrorHttp(
          403,
          'FORBIDDEN',
          'No tienes permiso para realizar esta acción.'
        )
      );
    }
    next();
  };
}
