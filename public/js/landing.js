import { api } from './api.js';

const anio = document.getElementById('anio');

if (anio) {
  anio.textContent = String(new Date().getFullYear());
}

async function cargarEstadisticas() {
  try {
    const datos = await api('/api/publico/estadisticas');
    const estadisticas = datos.data;

    document.getElementById('hero-total').textContent = String(
      estadisticas.total_reportes
    );
    document.getElementById('hero-resueltos').textContent = String(
      estadisticas.resueltos
    );
    document.getElementById('hero-colonias').textContent = String(
      estadisticas.colonias_atendidas
    );
  } catch {
  }
}

cargarEstadisticas();
