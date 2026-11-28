export class ErrorHttp extends Error {
  constructor(estado, codigo, mensaje, detalles = null) {
    super(mensaje);
    this.name = 'ErrorHttp';
    this.estado = estado;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

export const errores = {
  validacion: (detalles, mensaje = 'Revisa los datos enviados.') =>
    new ErrorHttp(400, 'VALIDATION_ERROR', mensaje, detalles),

  noAutorizado: (mensaje = 'Inicia sesión para continuar.') =>
    new ErrorHttp(401, 'AUTH_REQUIRED', mensaje),

  credenciales: () =>
    new ErrorHttp(401, 'INVALID_CREDENTIALS', 'Correo o contraseña incorrectos.'),

  prohibido: (mensaje = 'No tienes permiso para realizar esta acción.') =>
    new ErrorHttp(403, 'FORBIDDEN', mensaje),

  noEncontrado: (mensaje = 'El recurso no existe.') =>
    new ErrorHttp(404, 'NOT_FOUND', mensaje),

  conflicto: (codigo, mensaje) => new ErrorHttp(409, codigo, mensaje)
};
