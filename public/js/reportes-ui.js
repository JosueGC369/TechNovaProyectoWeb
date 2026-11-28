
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

export function etiquetaEstatus(estatus) {
  return ETIQUETAS_ESTATUS[estatus] ?? estatus;
}

export function etiquetaRiesgo(nivel) {
  return ETIQUETAS_RIESGO[nivel] ?? nivel;
}

export function claseEstatus(estatus) {
  return (
    {
      abierto: 'badge--azul',
      en_proceso: 'badge--ambar',
      resuelto: 'badge--teal',
      cancelado: 'badge--rojo'
    }[estatus] ?? ''
  );
}

export function claseRiesgo(nivel) {
  return (
    {
      bajo: 'badge--teal',
      medio: 'badge--ambar',
      alto: 'badge--rojo'
    }[nivel] ?? ''
  );
}

export function crearBadge(texto, clase = '') {
  const badge = document.createElement('span');
  badge.className = `badge ${clase}`.trim();
  badge.textContent = texto;
  return badge;
}

export function formatearFecha(valor, { conHora = false } = {}) {
  if (!valor) return '—';

  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return '—';

  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(conHora ? { hour: '2-digit', minute: '2-digit' } : {})
  }).format(fecha);
}

export function crearCelda(texto, { clase } = {}) {
  const celda = document.createElement('td');
  if (clase) celda.className = clase;
  if (texto instanceof Node) celda.append(texto);
  else celda.textContent = texto;
  return celda;
}
