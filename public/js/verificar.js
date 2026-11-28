import { api } from './api.js';
import {
  mostrarAviso,
  ocultarAviso,
  limpiarErrores,
  marcarError,
  mostrarErrores,
  bloquearBoton,
  restaurarBoton,
  validarCorreo
} from './ui.js';

const parametros = new URLSearchParams(window.location.search);
const token = (parametros.get('token') ?? '').trim();

const cargando = document.getElementById('vista-cargando');
const exito = document.getElementById('vista-exito');
const vistaError = document.getElementById('vista-error');
const mensajeError = document.getElementById('mensaje-error');

function mostrarError(mensaje) {
  cargando.hidden = true;
  exito.hidden = true;
  vistaError.hidden = false;
  mensajeError.textContent = mensaje;
}

async function verificar() {
  if (!/^[a-f0-9]{64}$/.test(token)) {
    mostrarError('El enlace no incluye un token válido. Solicita uno nuevo.');
    return;
  }

  try {
    await api('/api/auth/verificar-correo', {
      metodo: 'POST',
      cuerpo: { token }
    });

    cargando.hidden = true;
    vistaError.hidden = true;
    exito.hidden = false;

    window.history.replaceState({}, '', '/verificar.html');
  } catch (error) {
    mostrarError(error.message);
  }
}

verificar();

const formulario = document.getElementById('form-reenviar');
const aviso = document.getElementById('aviso');
const boton = document.getElementById('btn-reenviar');

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarAviso(aviso);
  limpiarErrores(formulario);

  const correo = formulario.correo.value.trim().toLowerCase();

  if (!validarCorreo(correo)) {
    marcarError(formulario, 'correo', 'Escribe un correo válido.');
    formulario.correo.focus();
    return;
  }

  bloquearBoton(boton, 'Enviando…');

  try {
    const datos = await api('/api/auth/reenviar-verificacion', {
      metodo: 'POST',
      cuerpo: { correo }
    });

    mostrarAviso(
      aviso,
      datos?.data?.mensaje ??
        'Si el correo está registrado, recibirás un nuevo enlace.',
      'exito'
    );
    restaurarBoton(boton);
  } catch (error) {
    mostrarAviso(aviso, error.message);
    if (error.detalles) mostrarErrores(formulario, error.detalles);
    restaurarBoton(boton);
  }
});
