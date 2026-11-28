export async function api(ruta, { metodo = 'GET', cuerpo, cabeceras = {} } = {}) {
  const opciones = {
    method: metodo,
    credentials: 'same-origin',
    headers: { ...cabeceras }
  };

  if (cuerpo !== undefined) {
    if (cuerpo instanceof FormData) {
      opciones.body = cuerpo;
    } else {
      opciones.headers['Content-Type'] = 'application/json';
      opciones.body = JSON.stringify(cuerpo);
    }
  }

  let respuesta;

  try {
    respuesta = await fetch(ruta, opciones);
  } catch {
    const error = new Error(
      'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.'
    );
    error.codigo = 'NETWORK_ERROR';
    error.estado = 0;
    throw error;
  }

  let datos = null;
  const texto = await respuesta.text();

  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch {
      datos = null;
    }
  }

  if (!respuesta.ok) {
    const error = new Error(
      datos?.error?.mensaje ?? 'Ocurrió un error inesperado. Inténtalo de nuevo.'
    );
    error.codigo = datos?.error?.codigo ?? 'ERROR';
    error.estado = respuesta.status;
    error.detalles = datos?.error?.detalles ?? null;
    throw error;
  }

  return datos;
}
