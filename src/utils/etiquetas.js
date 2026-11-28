export const ETIQUETAS_ESTATUS = {
  abierto: 'Abierto',
  en_proceso: 'En proceso',
  resuelto: 'Resuelto',
  cancelado: 'Cancelado'
};

export const ETIQUETAS_RIESGO = {
  bajo: 'Bajo',
  medio: 'Medio',
  alto: 'Alto'
};

export const ETIQUETAS_ROL = {
  ciudadano: 'Ciudadano',
  supervisor: 'Supervisor',
  admin: 'Administrador'
};

export function etiquetaEstatus(estatus) {
  return ETIQUETAS_ESTATUS[estatus] ?? estatus;
}

export function etiquetaRiesgo(nivel) {
  return ETIQUETAS_RIESGO[nivel] ?? nivel;
}

export function etiquetaRol(rol) {
  return ETIQUETAS_ROL[rol] ?? rol;
}
