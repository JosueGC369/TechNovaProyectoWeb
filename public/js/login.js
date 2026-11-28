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
  obtenerNext,
  validarCorreo
} from './ui.js';

const formulario = document.getElementById('form-login');
const aviso = document.getElementById('aviso');
const boton = document.getElementById('btn-login');

configurarOjos();

api('/api/auth/me')
  .then((datos) => window.location.replace(obtenerNext(datos?.data?.usuario?.rol)))
  .catch(() => {});

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarAviso(aviso);
  limpiarErrores(formulario);

  const correo = formulario.correo.value.trim();
  const password = formulario.password.value;
  let valido = true;

  if (!validarCorreo(correo)) {
    marcarError(formulario, 'correo', 'Escribe un correo válido.');
    valido = false;
  }

  if (!password) {
    marcarError(formulario, 'password', 'Escribe tu contraseña.');
    valido = false;
  }

  if (!valido) return;

  bloquearBoton(boton, 'Entrando…');

  try {
    const sesion = await api('/api/auth/login', {
      metodo: 'POST',
      cuerpo: { correo, password }
    });

    window.location.assign(obtenerNext(sesion?.data?.usuario?.rol));
  } catch (error) {
    mostrarAviso(aviso, error.message);

    if (error.detalles) mostrarErrores(formulario, error.detalles);

    if (error.codigo === 'ACCOUNT_NOT_ACTIVE') {
      const enlace = document.createElement('a');
      enlace.href = '/verificar.html';
      enlace.textContent = 'Reenviar verificación';
      aviso.append(' ', enlace);
    }

    restaurarBoton(boton);
  }
});

async function cargarCuentasDemo() {
  try {
    const datos = await api('/api/auth/demo');
    const usuarios = datos?.data?.usuarios ?? [];

    if (usuarios.length === 0) return;

    const contenedor = document.getElementById('cuentas-demo-fila');
    const caja = document.getElementById('cuentas-demo');

    for (const usuario of usuarios) {
      const botonDemo = document.createElement('button');
      botonDemo.type = 'button';
      botonDemo.textContent = usuario.rol;
      botonDemo.title = `${usuario.correo} · ${usuario.password}`;

      botonDemo.addEventListener('click', () => {
        formulario.correo.value = usuario.correo;
        formulario.password.value = usuario.password;
        formulario.correo.focus();
        ocultarAviso(aviso);
      });

      contenedor.append(botonDemo);
    }

    caja.hidden = false;
  } catch {
  }
}

cargarCuentasDemo();
