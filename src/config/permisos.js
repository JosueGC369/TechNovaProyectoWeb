export const MODULOS = [
  'reportes',
  'usuarios',
  'metricas',
  'categorias',
  'notificaciones',
  'permisos'
];

export const ROLES = ['ciudadano', 'supervisor', 'admin'];

const TODO = { leer: true, escribir: true, ejecutar: true };
const LECTURA = { leer: true, escribir: false, ejecutar: false };
const NADA = { leer: false, escribir: false, ejecutar: false };

const POR_ROL = {
  ciudadano: {
    reportes: { leer: true, escribir: true, ejecutar: true },
    usuarios: NADA,
    metricas: NADA,
    categorias: LECTURA,
    notificaciones: { leer: true, escribir: true, ejecutar: false },
    permisos: NADA
  },
  supervisor: {
    reportes: TODO,
    usuarios: NADA,
    metricas: LECTURA,
    categorias: LECTURA,
    notificaciones: { leer: true, escribir: true, ejecutar: false },
    permisos: NADA
  },
  admin: {
    reportes: TODO,
    usuarios: TODO,
    metricas: TODO,
    categorias: TODO,
    notificaciones: TODO,
    permisos: TODO
  }
};

export const PERMISOS_DEFECTO = ROLES.flatMap((rol) =>
  MODULOS.map((modulo) => ({
    rol,
    modulo,
    ...POR_ROL[rol][modulo]
  }))
);

export function permisosDeRol(rol) {
  return POR_ROL[rol] ?? null;
}
