import { api } from './api.js';
import './sidebar.js';
import { iniciarPanel } from './panel.js';
import { mostrarAviso, ocultarAviso, limpiarErrores, marcarError, mostrarErrores, bloquearBoton, restaurarBoton, validarCorreo, reglasPassword } from './ui.js';

const formulario = document.getElementById('form-supervisor');
const aviso = document.getElementById('aviso');
const boton = document.getElementById('btn-crear-supervisor');
const usuario = await iniciarPanel();

if (usuario?.rol === 'admin') {
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    ocultarAviso(aviso);
    limpiarErrores(formulario);
    const nombre = formulario.nombre.value.trim().replace(/\s+/g, ' ');
    const correo = formulario.correo.value.trim().toLowerCase();
    const password = formulario.password.value;
    const confirmacion = formulario.confirmacion.value;
    let valido = true;
    if (!nombre) { marcarError(formulario, 'nombre', 'Escribe el nombre completo.'); valido = false; }
    if (!validarCorreo(correo)) { marcarError(formulario, 'correo', 'Escribe un correo válido.'); valido = false; }
    const reglas = reglasPassword(password);
    const faltantes = [];
    if (password.length < 8) faltantes.push('tener al menos 8 caracteres');
    if (password.length > 128 || new TextEncoder().encode(password).length > 72) faltantes.push('ser más corta');
    if (!reglas.mayuscula) faltantes.push('una letra mayúscula');
    if (!reglas.minuscula) faltantes.push('una letra minúscula');
    if (!reglas.numero) faltantes.push('un número');
    if (!reglas.simbolo) faltantes.push('un símbolo');
    if (faltantes.length) { marcarError(formulario, 'password', 'A la contraseña le falta: ' + faltantes.join(', ') + '.'); valido = false; }
    if (confirmacion !== password) { marcarError(formulario, 'confirmacion', 'Las contraseñas no coinciden.'); valido = false; }
    if (!valido) return;
    bloquearBoton(boton, 'Creando cuenta…');
    try {
      await api('/api/admin/supervisores', { metodo: 'POST', cuerpo: { nombre, correo, password } });
      formulario.reset();
      mostrarAviso(aviso, 'La cuenta de supervisor quedó creada.', 'exito');
    } catch (error) {
      if (error.detalles) mostrarErrores(formulario, error.detalles);
      else mostrarAviso(aviso, error.message);
    } finally { restaurarBoton(boton); }
  });
}