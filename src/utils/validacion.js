const CORREO_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NOMBRE_RE = /^[\p{L}][\p{L}\p{M}\s'’.-]{1,99}$/u;

export function limpiarTexto(valor) {
  return String(valor ?? '')
    .trim()
    .replace(/\s+/g, ' ');
}

export function normalizarCorreo(valor) {
  return limpiarTexto(valor).toLowerCase();
}

export function esCorreoValido(correo) {
  return CORREO_RE.test(correo);
}

export function validarPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return ['La contraseña es obligatoria.'];
  }

  const problemas = [];

  if (password.length < 8 || password.length > 128) {
    problemas.push('Debe tener entre 8 y 128 caracteres.');
  }
  if (!/[A-ZÁÉÍÓÚÜÑ]/.test(password)) {
    problemas.push('Debe incluir al menos una mayúscula.');
  }
  if (!/[a-záéíóúüñ]/.test(password)) {
    problemas.push('Debe incluir al menos una minúscula.');
  }
  if (!/\d/.test(password)) {
    problemas.push('Debe incluir al menos un número.');
  }
  if (!/[^A-Za-z0-9\s]/.test(password)) {
    problemas.push('Debe incluir al menos un símbolo.');
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    problemas.push('No puede superar los 72 bytes (bcrypt).');
  }

  return problemas;
}

export function validarRegistro(body = {}) {
  const errores = {};

  const nombre = limpiarTexto(body.nombre);
  const correo = normalizarCorreo(body.correo);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!nombre) {
    errores.nombre = ['El nombre es obligatorio.'];
  } else if (!NOMBRE_RE.test(nombre)) {
    errores.nombre = [
      'Usa entre 2 y 100 caracteres: letras, espacios, apóstrofes, puntos o guiones.'
    ];
  }

  if (!correo) {
    errores.correo = ['El correo es obligatorio.'];
  } else if (correo.length > 150 || !esCorreoValido(correo)) {
    errores.correo = ['Escribe un correo válido de hasta 150 caracteres.'];
  }

  const problemasPassword = validarPassword(password);
  if (problemasPassword.length > 0) {
    errores.password = problemasPassword;
  }

  return { datos: { nombre, correo, password }, errores };
}

export function validarCambioPassword(body = {}) {
  const errores = {};
  const actual =
    typeof body.password_actual === 'string' ? body.password_actual : '';
  const nueva =
    typeof body.password_nueva === 'string' ? body.password_nueva : '';

  if (!actual) {
    errores.password_actual = ['Escribe tu contraseña actual.'];
  }

  const problemas = validarPassword(nueva);

  if (problemas.length > 0) {
    errores.password_nueva = problemas;
  } else if (nueva === actual) {
    errores.password_nueva = [
      'La contraseña nueva debe ser distinta de la actual.'
    ];
  }

  return { datos: { actual, nueva }, errores };
}

export function validarLogin(body = {}) {
  const errores = {};
  const correo = normalizarCorreo(body.correo);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!correo) {
    errores.correo = ['El correo es obligatorio.'];
  } else if (correo.length > 150 || !esCorreoValido(correo)) {
    errores.correo = ['Escribe un correo válido.'];
  }

  if (!password) {
    errores.password = ['La contraseña es obligatoria.'];
  }

  return { datos: { correo, password }, errores };
}
