import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { transaccion } from '../config/db.js';
import * as Usuarios from '../models/usuarios.model.js';
import * as Tokens from '../models/tokens.model.js';
import { ErrorHttp } from '../utils/errores.js';
import {
  validarRegistro,
  validarLogin,
  validarCambioPassword,
  normalizarCorreo,
  esCorreoValido
} from '../utils/validacion.js';
import {
  generarToken,
  hashToken,
  esTokenHex,
  expiraEnHoras
} from '../utils/tokens.js';
import { ok, mensaje } from '../utils/respuestas.js';

const COSTO_BCRYPT = 10;

const HASH_FALSO = bcrypt.hashSync('contraseña-falsa-para-igualar-tiempos', COSTO_BCRYPT);

function opcionesCookie() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.produccion,
    path: '/'
  };
}

function regenerarSesion(req) {
  return new Promise((resolver, rechazar) => {
    req.session.regenerate((error) => (error ? rechazar(error) : resolver()));
  });
}

function guardarSesion(req) {
  return new Promise((resolver, rechazar) => {
    req.session.save((error) => (error ? rechazar(error) : resolver()));
  });
}

function destruirSesion(req) {
  return new Promise((resolver, rechazar) => {
    req.session.destroy((error) => (error ? rechazar(error) : resolver()));
  });
}

function imprimirEnlace(correo, token) {
  if (env.produccion) return;

  console.log('');
  console.log(`[correo de desarrollo] verificacion para ${correo}`);
  console.log(`  ${env.appUrl}/verificar.html?token=${token}`);
  console.log('');
}

export async function registro(req, res) {
  const { datos, errores } = validarRegistro(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa los datos del registro.',
      errores
    );
  }

  const existente = await Usuarios.buscarPorCorreo(datos.correo);

  if (existente) {
    throw new ErrorHttp(
      409,
      'EMAIL_IN_USE',
      'Ya existe una cuenta con ese correo.'
    );
  }

  const hash = await bcrypt.hash(datos.password, COSTO_BCRYPT);
  const verificacionInmediata = env.autoVerificarCorreo;

  const resultado = await Usuarios.crear({
    nombre: datos.nombre,
    correo: datos.correo,
    hash,
    estado: verificacionInmediata ? 'activo' : 'pendiente',
    verificado: verificacionInmediata
  });

  if (!verificacionInmediata) {
    const token = generarToken();
    await Tokens.crear({
      idUsuario: resultado.insertId,
      tipo: 'verificacion',
      tokenHash: hashToken(token),
      expira: expiraEnHoras(24)
    });
    imprimirEnlace(datos.correo, token);
    return mensaje(
      res,
      'Registro recibido. Revisa tu correo para verificar tu cuenta.',
      201
    );
  }

  const usuario = {
    id: Number(resultado.insertId),
    nombre: datos.nombre,
    correo: datos.correo,
    rol: 'ciudadano'
  };

  await regenerarSesion(req);
  req.session.usuario = usuario;
  await guardarSesion(req);

  return ok(res, { usuario, mensaje: 'Cuenta creada.' }, 201);
}

export async function login(req, res) {
  const { datos, errores } = validarLogin(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa los datos de acceso.',
      errores
    );
  }

  const usuario = await Usuarios.buscarPorCorreo(datos.correo);

  if (!usuario) {
    await bcrypt.compare(datos.password, HASH_FALSO);
    throw new ErrorHttp(
      401,
      'INVALID_CREDENTIALS',
      'Correo o contraseña incorrectos.'
    );
  }

  const coincide = await bcrypt.compare(datos.password, usuario.contrasena_hash);

  if (!coincide) {
    throw new ErrorHttp(
      401,
      'INVALID_CREDENTIALS',
      'Correo o contraseña incorrectos.'
    );
  }

  if (usuario.estado === 'pendiente') {
    throw new ErrorHttp(
      403,
      'ACCOUNT_NOT_ACTIVE',
      'Tu cuenta aún no está verificada. Revisa tu correo.'
    );
  }

  if (usuario.estado === 'suspendido') {
    throw new ErrorHttp(
      403,
      'ACCOUNT_NOT_ACTIVE',
      'Tu cuenta está suspendida. Contacta al administrador.'
    );
  }

  await regenerarSesion(req);
  req.session.usuario = {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol
  };
  await guardarSesion(req);

  return ok(res, { usuario: Usuarios.aDTO(usuario) });
}

export async function logout(req, res) {
  await destruirSesion(req);
  res.clearCookie(env.sesion.nombre, opcionesCookie());
  return res.status(204).end();
}

export async function me(req, res) {
  const usuario = await Usuarios.buscarPorId(req.session.usuario.id);

  if (!usuario || usuario.estado !== 'activo') {
    await destruirSesion(req);
    res.clearCookie(env.sesion.nombre, opcionesCookie());
    throw new ErrorHttp(
      401,
      'AUTH_REQUIRED',
      'La sesión ya no es válida. Inicia sesión de nuevo.'
    );
  }

  req.session.usuario = {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol
  };

  return ok(res, { usuario: Usuarios.aDTO(usuario) });
}

export async function cambiarPassword(req, res) {
  const { datos, errores } = validarCambioPassword(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa el cambio de contraseña.',
      errores
    );
  }

  const usuario = await Usuarios.buscarPorId(req.session.usuario.id);

  if (!usuario) {
    throw new ErrorHttp(401, 'AUTH_REQUIRED', 'La sesión ya no es válida.');
  }

  const coincide = await bcrypt.compare(
    datos.actual,
    usuario.contrasena_hash
  );

  if (!coincide) {
    throw new ErrorHttp(
      401,
      'INVALID_CREDENTIALS',
      'La contraseña actual no es correcta.'
    );
  }

  const hash = await bcrypt.hash(datos.nueva, COSTO_BCRYPT);
  await Usuarios.actualizarPassword(usuario.id, hash);

  return mensaje(res, 'Contraseña actualizada.');
}

export async function verificarCorreo(req, res) {
  const token = String(req.body?.token ?? '').trim();

  if (!esTokenHex(token)) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El enlace de verificación no es válido.',
      { token: ['Debe contener 64 caracteres hexadecimales.'] }
    );
  }

  const fila = await Tokens.buscarValido(hashToken(token), 'verificacion');

  if (!fila) {
    throw new ErrorHttp(
      400,
      'INVALID_OR_EXPIRED_TOKEN',
      'El enlace venció o ya fue utilizado.'
    );
  }

  await transaccion(async (conexion) => {
    const [resultado] = await conexion.query(
      'UPDATE tokens_cuenta SET usado = 1 WHERE id = ? AND usado = 0',
      [fila.id]
    );

    if (resultado.affectedRows === 0) {
      throw new ErrorHttp(
        400,
        'INVALID_OR_EXPIRED_TOKEN',
        'El enlace venció o ya fue utilizado.'
      );
    }

    await conexion.query(
      `UPDATE usuarios
       SET correo_verificado = 1,
           estado = CASE WHEN estado = 'pendiente' THEN 'activo' ELSE estado END
       WHERE id = ?`,
      [fila.id_usuario]
    );
  });

  return mensaje(res, 'Tu correo quedó verificado. Ya puedes iniciar sesión.');
}

export async function reenviarVerificacion(req, res) {
  const correo = normalizarCorreo(req.body?.correo);

  if (!esCorreoValido(correo) || correo.length > 150) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Escribe un correo válido.',
      { correo: ['El formato del correo no es válido.'] }
    );
  }

  const usuario = await Usuarios.buscarPorCorreo(correo);

  if (usuario && usuario.estado === 'pendiente') {
    const token = generarToken();
    await Tokens.crear({
      idUsuario: usuario.id,
      tipo: 'verificacion',
      tokenHash: hashToken(token),
      expira: expiraEnHoras(24)
    });
    imprimirEnlace(usuario.correo, token);
  }

  return mensaje(
    res,
    'Si el correo está registrado, recibirás un nuevo enlace de verificación.',
    202
  );
}
