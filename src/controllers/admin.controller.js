import { transaccion } from '../config/db.js';
import bcrypt from 'bcryptjs';
import * as Admin from '../models/admin.model.js';
import * as Notificaciones from '../models/notificaciones.model.js';
import * as Permisos from '../models/permisos.model.js';
import * as Usuarios from '../models/usuarios.model.js';
import { ErrorHttp } from '../utils/errores.js';
import { ok, mensaje } from '../utils/respuestas.js';
import { etiquetaRol } from '../utils/etiquetas.js';
import {
  validarFiltrosUsuarios,
  validarPermisos,
  validarRol,
  validarEstadoCuenta
} from '../utils/validacion-admin.js';
import { validarId } from '../utils/validacion-reportes.js';
import { validarRegistro } from '../utils/validacion.js';

function idDeRuta(req) {
  const id = validarId(req.params.id);

  if (!id) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'El identificador del usuario no es válido.',
      { id: ['Debe ser un número entero positivo.'] }
    );
  }

  return id;
}

async function cargarUsuario(cx, id) {
  const usuario = await Admin.buscarParaAdmin(cx, id);

  if (!usuario) {
    throw new ErrorHttp(404, 'USER_NOT_FOUND', 'El usuario no existe.');
  }

  return usuario;
}

export async function listarUsuarios(req, res) {
  const { datos, errores } = validarFiltrosUsuarios(req.query);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa los filtros de usuarios.',
      errores
    );
  }

  const { filas, total } = await Admin.listarUsuarios({
    limit: datos.limit,
    offset: datos.offset,
    ...datos.filtros
  });

  return ok(
    res,
    { usuarios: filas.map(Usuarios.aDTO) },
    200,
    {
      page: datos.page,
      limit: datos.limit,
      total,
      pages: Math.ceil(total / datos.limit)
    }
  );
}

export async function cambiarRol(req, res) {
  const id = idDeRuta(req);
  const rol = validarRol(req.body.rol);

  if (!rol) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Selecciona un rol válido.',
      { rol: ['Usa ciudadano, supervisor o admin.'] }
    );
  }

  if (id === Number(req.session.usuario.id)) {
    throw new ErrorHttp(
      409,
      'SELF_ACTION',
      'No puedes cambiar tu propio rol.'
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const objetivo = await cargarUsuario(conexion, id);

    if (objetivo.rol === rol) {
      throw new ErrorHttp(
        409,
        'SAME_ROLE',
        'El usuario ya tiene ese rol.'
      );
    }

    if (objetivo.rol === 'admin' && objetivo.estado === 'activo') {
      const otros = await Admin.contarAdminsActivos(id);

      if (otros === 0) {
        throw new ErrorHttp(
          409,
          'LAST_ADMIN',
          'Debe quedar al menos un administrador activo.'
        );
      }
    }

    await Admin.actualizarRol(conexion, id, rol);
    await Admin.registrarAuditoria(conexion, {
      idAdmin: usuario.id,
      accion: 'cambio_rol',
      entidad: 'usuario',
      idEntidad: id,
      detalle: `Rol: ${objetivo.rol} -> ${rol}`
    });
    await Notificaciones.crear(conexion, {
      idUsuario: id,
      mensaje: `Tu cuenta cambió de rol a ${etiquetaRol(rol)}.`
    });
  });

  return mensaje(res, 'Rol actualizado.');
}

export async function cambiarEstado(req, res) {
  const id = idDeRuta(req);
  const estado = validarEstadoCuenta(req.body.estado);

  if (!estado) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Selecciona un estado válido.',
      { estado: ['Usa pendiente, activo o suspendido.'] }
    );
  }

  if (id === Number(req.session.usuario.id)) {
    throw new ErrorHttp(
      409,
      'SELF_ACTION',
      'No puedes cambiar el estado de tu propia cuenta.'
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const objetivo = await cargarUsuario(conexion, id);

    if (objetivo.estado === estado) {
      throw new ErrorHttp(
        409,
        'SAME_STATE',
        'El usuario ya tiene ese estado.'
      );
    }

    if (
      objetivo.rol === 'admin' &&
      objetivo.estado === 'activo' &&
      estado !== 'activo'
    ) {
      const otros = await Admin.contarAdminsActivos(id);

      if (otros === 0) {
        throw new ErrorHttp(
          409,
          'LAST_ADMIN',
          'Debe quedar al menos un administrador activo.'
        );
      }
    }

    await Admin.actualizarEstado(conexion, id, estado);
    await Admin.registrarAuditoria(conexion, {
      idAdmin: usuario.id,
      accion: 'cambio_estado',
      entidad: 'usuario',
      idEntidad: id,
      detalle: `Estado: ${objetivo.estado} -> ${estado}`
    });
    await Notificaciones.crear(conexion, {
      idUsuario: id,
      mensaje:
        estado === 'activo'
          ? 'Tu cuenta fue activada.'
          : `Tu cuenta cambió de estado a ${estado}.`
    });
  });

  return mensaje(res, 'Estado actualizado.');
}

export async function bajaLogica(req, res) {
  const id = idDeRuta(req);

  if (id === Number(req.session.usuario.id)) {
    throw new ErrorHttp(
      409,
      'SELF_ACTION',
      'No puedes dar de baja tu propia cuenta.'
    );
  }

  const usuario = req.session.usuario;

  await transaccion(async (conexion) => {
    const objetivo = await cargarUsuario(conexion, id);

    if (objetivo.rol === 'admin' && objetivo.estado === 'activo') {
      throw new ErrorHttp(
        409,
        'ADMIN_ACTIVE',
        'No se puede dar de baja a un administrador activo.'
      );
    }

    if (objetivo.estado !== 'suspendido') {
      await Admin.actualizarEstado(conexion, id, 'suspendido');
      await Admin.registrarAuditoria(conexion, {
        idAdmin: usuario.id,
        accion: 'baja_logica',
        entidad: 'usuario',
        idEntidad: id,
        detalle: 'Cuenta suspendida'
      });
      await Notificaciones.crear(conexion, {
        idUsuario: id,
        mensaje: 'Tu cuenta fue suspendida.'
      });
    }
  });

  return res.status(204).send();
}

export async function metricas(req, res) {
  return ok(res, await Admin.metricas());
}

export async function encuestasMetricas(req, res) {
  return ok(res, await Admin.encuestasMetricas());
}

export async function obtenerPermisos(req, res) {
  const filas = await Permisos.listar();
  return ok(res, { permisos: filas.map(Permisos.aDTO) });
}

export async function actualizarPermisos(req, res) {
  const { datos, errores } = validarPermisos(req.body);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(
      400,
      'VALIDATION_ERROR',
      'Revisa la matriz de permisos.',
      errores
    );
  }

  const permisos = datos.permisos.map((permiso) =>
    permiso.rol === 'admin'
      ? { ...permiso, leer: true, escribir: true, ejecutar: true }
      : permiso
  );

  await transaccion(async (conexion) => {
    await Permisos.guardar(conexion, permisos);
    await Admin.registrarAuditoria(conexion, {
      idAdmin: req.session.usuario.id,
      accion: 'permisos_actualizados',
      entidad: 'permisos',
      detalle: `${permisos.length} permisos actualizados`
    });
  });

  const filas = await Permisos.listar();
  return ok(res, { permisos: filas.map(Permisos.aDTO) });
}

export async function crearSupervisor(req, res) {
  const { datos, errores } = validarRegistro(req.body);
  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(400, 'VALIDATION_ERROR', 'Revisa los datos del supervisor.', errores);
  }
  if (await Usuarios.buscarPorCorreo(datos.correo)) {
    throw new ErrorHttp(409, 'EMAIL_IN_USE', 'Ya existe una cuenta con ese correo.');
  }
  const hash = await bcrypt.hash(datos.password, 10);
  let resultado;
  try {
    resultado = await transaccion(async (conexion) => {
      const creado = await Usuarios.crearSupervisor(conexion, {
        nombre: datos.nombre,
        correo: datos.correo,
        hash
      });
      await Admin.registrarAuditoria(conexion, {
        idAdmin: req.session.usuario.id,
        accion: 'supervisor_creado',
        entidad: 'usuarios',
        idEntidad: creado.insertId,
        detalle: `Cuenta de supervisor creada para ${datos.correo}`
      });
      return creado;
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY' || error.code === '23505') {
      throw new ErrorHttp(409, 'EMAIL_IN_USE', 'Ya existe una cuenta con ese correo.');
    }
    throw error;
  }
  return ok(res, {
    usuario: {
      id: Number(resultado.insertId),
      nombre: datos.nombre,
      correo: datos.correo,
      rol: 'supervisor',
      estado: 'activo'
    }
  }, 201);
}
