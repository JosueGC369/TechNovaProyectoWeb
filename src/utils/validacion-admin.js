import { limpiarTexto } from './validacion.js';
import { validarPaginacion } from './validacion-reportes.js';
import { MODULOS, ROLES } from '../config/permisos.js';

export const ESTADOS_CUENTA = ['pendiente', 'activo', 'suspendido'];

export function validarRol(valor) {
  const rol = String(valor ?? '').trim().toLowerCase();
  return ROLES.includes(rol) ? rol : null;
}

export function validarEstadoCuenta(valor) {
  const estado = String(valor ?? '').trim().toLowerCase();
  return ESTADOS_CUENTA.includes(estado) ? estado : null;
}

export function validarFiltrosUsuarios(query = {}) {
  const errores = {};
  const { page, limit, offset } = validarPaginacion(query, {
    limiteDefecto: 20,
    limiteMax: 100
  });

  const texto = limpiarTexto(query.q);
  if (texto.length > 150) {
    errores.q = ['La búsqueda no puede superar 150 caracteres.'];
  }

  const rolTexto = String(query.rol ?? '').trim();
  const rol = rolTexto ? validarRol(rolTexto) : null;
  if (rolTexto && !rol) errores.rol = ['El rol indicado no es válido.'];

  const estadoTexto = String(query.estado ?? '').trim();
  const estado = estadoTexto ? validarEstadoCuenta(estadoTexto) : null;
  if (estadoTexto && !estado) {
    errores.estado = ['El estado indicado no es válido.'];
  }

  return {
    datos: {
      page,
      limit,
      offset,
      filtros: { q: texto || null, rol, estado }
    },
    errores
  };
}

function aBandera(valor) {
  return valor === true || valor === 1 || valor === '1' || valor === 'true';
}

export function validarPermisos(body = {}) {
  const errores = {};
  const lista = Array.isArray(body.permisos) ? body.permisos : null;

  if (!lista || lista.length === 0) {
    errores.permisos = ['Envía al menos un permiso.'];
    return { datos: { permisos: [] }, errores };
  }

  if (lista.length > 100) {
    errores.permisos = ['No puedes enviar más de 100 permisos a la vez.'];
    return { datos: { permisos: [] }, errores };
  }

  const permisos = [];

  for (const [indice, item] of lista.entries()) {
    const rol = validarRol(item?.rol);
    const modulo = String(item?.modulo ?? '').trim().toLowerCase();

    if (!rol) {
      errores[`permisos.${indice}.rol`] = ['Rol inválido.'];
      continue;
    }

    if (!MODULOS.includes(modulo)) {
      errores[`permisos.${indice}.modulo`] = ['Módulo inválido.'];
      continue;
    }

    permisos.push({
      rol,
      modulo,
      leer: aBandera(item.puede_leer),
      escribir: aBandera(item.puede_escribir),
      ejecutar: aBandera(item.puede_ejecutar)
    });
  }

  return { datos: { permisos }, errores };
}

export function validarTiempoMaximo(body = {}) {
  const numero = Number(body.tiempo_max_horas);
  const errores = {};

  if (
    !Number.isInteger(numero) ||
    numero < 1 ||
    numero > 8760
  ) {
    errores.tiempo_max_horas = [
      'El tiempo máximo debe ser un entero entre 1 y 8760 horas.'
    ];
  }

  return { datos: { tiempoMaxHoras: numero }, errores };
}
