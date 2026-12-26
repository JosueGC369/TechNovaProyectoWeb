
export function mostrarAviso(elemento, mensaje, tipo = 'error') {
  if (!elemento) return;
  elemento.className = `alerta alerta--${tipo}`;
  elemento.textContent = mensaje;
  elemento.hidden = false;
}

export function ocultarAviso(elemento) {
  if (!elemento) return;
  elemento.hidden = true;
  elemento.textContent = '';
}

export function marcarError(formulario, campo, mensaje) {
  const contenedor = formulario.querySelector(`[data-campo="${campo}"]`);
  if (!contenedor) return;

  contenedor.classList.add('campo--error');

  const control = contenedor.querySelector('input, select, textarea');
  if (control) control.setAttribute('aria-invalid', 'true');

  const salida = contenedor.querySelector(`[data-error="${campo}"]`);
  if (salida) salida.textContent = mensaje;
}

export function limpiarErrores(formulario) {
  formulario.querySelectorAll('.campo--error').forEach((contenedor) => {
    contenedor.classList.remove('campo--error');
  });

  formulario.querySelectorAll('[data-error]').forEach((salida) => {
    salida.textContent = '';
  });

  formulario.querySelectorAll('[aria-invalid]').forEach((control) => {
    control.removeAttribute('aria-invalid');
  });
}

export function mostrarErrores(formulario, detalles) {
  if (!detalles || typeof detalles !== 'object') return;

  for (const [campo, mensajes] of Object.entries(detalles)) {
    const texto = Array.isArray(mensajes) ? mensajes.join(' ') : String(mensajes);
    marcarError(formulario, campo, texto);
  }
}

export function configurarOjos() {
  document.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-ver]');
    if (!boton) return;

    const input = document.getElementById(boton.dataset.ver);
    if (!input) return;

    const mostrar = input.type === 'password';
    input.type = mostrar ? 'text' : 'password';
    boton.setAttribute('aria-pressed', String(mostrar));
    boton.setAttribute(
      'aria-label',
      mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'
    );
  });
}

export function validarCorreo(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(valor ?? '').trim());
}

export function reglasPassword(password) {
  const texto = String(password ?? '');
  return {
    longitud:
      texto.length >= 8 &&
      texto.length <= 128 &&
      new TextEncoder().encode(texto).length <= 72,
    mayuscula: /[A-ZÁÉÍÓÚÜÑ]/.test(texto),
    minuscula: /[a-záéíóúüñ]/.test(texto),
    numero: /\d/.test(texto),
    simbolo: /[^A-Za-z0-9\s]/.test(texto)
  };
}

export function actualizarRequisitos(password, contenedor) {
  if (!contenedor) return;
  const reglas = reglasPassword(password);

  contenedor.querySelectorAll('[data-regla]').forEach((elemento) => {
    elemento.classList.toggle('cumple', Boolean(reglas[elemento.dataset.regla]));
  });
}

export function bloquearBoton(boton, texto = 'Procesando…') {
  if (!boton) return;
  boton.dataset.textoOriginal = boton.textContent.trim();
  boton.disabled = true;
  boton.innerHTML = '';

  const spinner = document.createElement('span');
  spinner.className = 'cargando';
  spinner.setAttribute('aria-hidden', 'true');

  const etiqueta = document.createElement('span');
  etiqueta.textContent = texto;

  boton.append(spinner, etiqueta);
}

export function restaurarBoton(boton) {
  if (!boton) return;
  boton.disabled = false;
  boton.textContent = boton.dataset.textoOriginal || 'Continuar';
}

export function iniciales(nombre) {
  const partes = String(nombre ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (partes.length === 0) return '··';

  const primera = partes[0][0] ?? '';
  const segunda = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return `${primera}${segunda}`.toUpperCase();
}

export function etiquetaRol(rol) {
  const etiquetas = {
    ciudadano: 'Ciudadano',
    supervisor: 'Supervisor',
    admin: 'Administrador'
  };
  return etiquetas[rol] ?? rol;
}

export function rutaInicio(rol) {
  return rol && rol !== 'ciudadano' ? '/admin.html' : '/app.html';
}

export function obtenerNext(rol) {
  const parametros = new URLSearchParams(window.location.search);
  const next = parametros.get('next');

  if (next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\')) {
    try {
      const destino = new URL(next, window.location.origin);

      if (destino.origin === window.location.origin) {
        return `${destino.pathname}${destino.search}${destino.hash}`;
      }
    } catch {
    }
  }

  return rutaInicio(rol);
}
