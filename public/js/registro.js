import { api } from './api.js';
import {
  configurarOjos,
  mostrarAviso,
  ocultarAviso,
  limpiarErrores,
  marcarError,
  mostrarErrores,
  bloquearBoton,
  restaurarBoton,
  validarCorreo,
  reglasPassword
} from './ui.js';

const formulario = document.getElementById('form-registro');
const aviso = document.getElementById('aviso');
const boton = document.getElementById('btn-registro');
const password = document.getElementById('password');
const confirmacion = document.getElementById('confirmacion');

configurarOjos();

confirmacion.addEventListener('input', () => {
  if (confirmacion.value === password.value) {
    const contenedor = formulario.querySelector('[data-campo="confirmacion"]');
    contenedor?.classList.remove('campo--error');
    const salida = formulario.querySelector('[data-error="confirmacion"]');
    if (salida) salida.textContent = '';
  }
});

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarAviso(aviso);
  limpiarErrores(formulario);

  const nombre = formulario.nombre.value.trim().replace(/\s+/g, ' ');
  const correo = formulario.correo.value.trim().toLowerCase();
  const clave = formulario.password.value;
  const repetida = formulario.confirmacion.value;
  let valido = true;

  if (nombre.length < 2 || nombre.length > 100) {
    marcarError(formulario, 'nombre', 'Escribe tu nombre completo.');
    valido = false;
  } else if (!/^[\p{L}][\p{L}\p{M}\s'’.-]{1,99}$/u.test(nombre)) {
    marcarError(
      formulario,
      'nombre',
      'Usa solo letras, espacios, apóstrofes, puntos o guiones.'
    );
    valido = false;
  }

  if (!validarCorreo(correo)) {
    marcarError(formulario, 'correo', 'Escribe un correo válido.');
    valido = false;
  }

  const reglas = reglasPassword(clave);
  const faltantes = [];
  if (clave.length < 8) faltantes.push('tener al menos 8 caracteres');
  if (clave.length > 128 || new TextEncoder().encode(clave).length > 72) {
    faltantes.push('ser más corta');
  }
  if (!reglas.mayuscula) faltantes.push('una letra mayúscula');
  if (!reglas.minuscula) faltantes.push('una letra minúscula');
  if (!reglas.numero) faltantes.push('un número');
  if (!reglas.simbolo) faltantes.push('un símbolo');
  if (faltantes.length > 0) {
    marcarError(
      formulario,
      'password',
      `A la contraseña le falta: ${faltantes.join(', ')}.`
    );
    valido = false;
  }

  if (!repetida) {
    marcarError(formulario, 'confirmacion', 'Repite la contraseña.');
    valido = false;
  } else if (repetida !== clave) {
    marcarError(formulario, 'confirmacion', 'Las contraseñas no coinciden.');
    valido = false;
  }

  if (!valido) {
    formulario.querySelector('.campo--error input')?.focus();
    return;
  }

  bloquearBoton(boton, 'Creando cuenta…');

  try {
    const datos = await api('/api/auth/registro', {
      metodo: 'POST',
      cuerpo: { nombre, correo, password: clave }
    });

    if (datos?.data?.usuario) {
      window.location.replace('/app.html');
      return;
    }

    formulario.hidden = true;
    const exito = document.getElementById('vista-exito');
    const mensaje = document.getElementById('mensaje-exito');
    mensaje.textContent =
      datos?.data?.mensaje ??
      'Tu cuenta quedó lista. Ya puedes iniciar sesión.';
    exito.hidden = false;
    exito.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (error) {
    mostrarAviso(aviso, error.message);
    if (error.detalles) mostrarErrores(formulario, error.detalles);
    restaurarBoton(boton);
  }
});
