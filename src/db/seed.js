import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'node:url';
import {
  conflictoCategoriasSQL,
  conflictoCuadrillasSQL,
  conflictoPermisosSQL,
  conflictoUsuariosSQL,
  q,
  transaccion
} from '../config/db.js';
import { PERMISOS_DEFECTO } from '../config/permisos.js';

const COSTO_BCRYPT = 10;
const PASSWORD_DEMO = 'Demo#2026';

const CATEGORIAS = [
  {
    nombre: 'Bache',
    descripcion: 'Hundimientos o grietas en la carpeta asfáltica de calles y avenidas.',
    tiempo_max_horas: 72,
    icono: 'construction'
  },
  {
    nombre: 'Luminaria',
    descripcion: 'Lámparas fundidas, intermitentes o postes sin alumbrado público.',
    tiempo_max_horas: 48,
    icono: 'lightbulb'
  },
  {
    nombre: 'Cable suelto',
    descripcion: 'Cables eléctricos o de telecomunicaciones colgando o expuestos.',
    tiempo_max_horas: 24,
    icono: 'bolt'
  },
  {
    nombre: 'Drenaje',
    descripcion: 'Alcantarillas tapadas, broqueles sin tapa o escurrimientos de aguas negras.',
    tiempo_max_horas: 48,
    icono: 'water'
  },
  {
    nombre: 'Fuga de agua',
    descripcion: 'Tuberías rotas, tomas clandestinas o fugas en la vía pública.',
    tiempo_max_horas: 24,
    icono: 'droplet'
  },
  {
    nombre: 'Árbol caído',
    descripcion: 'Árboles o ramas que obstruyen la vía o representan un riesgo.',
    tiempo_max_horas: 12,
    icono: 'tree'
  }
];

const CUADRILLAS = [
  { nombre: 'Cuadrilla Centro', especialidad: 'Vialidades y baches' },
  { nombre: 'Cuadrilla Norte', especialidad: 'Alumbrado y emergencias' }
];

const USUARIOS = [
  { nombre: 'Ciudadano Demo', correo: 'ciudadano@technova.mx', rol: 'ciudadano' },
  { nombre: 'Supervisor Demo', correo: 'supervisor@technova.mx', rol: 'supervisor' },
  { nombre: 'Administrador Demo', correo: 'admin@technova.mx', rol: 'admin' }
];

const REPORTES_DEMO = [
  {
    folio: 'RMX-000001',
    token: '11111111-1111-4111-8111-111111111111',
    categoria: 'Bache',
    titulo: 'Bache profundo frente a la primaria',
    descripcion:
      'El bache ocupa casi todo el carril derecho y los niños tienen que rodearlo al salir de la escuela.',
    colonia: 'Centro',
    codigoPostal: '06000',
    direccion: 'Av. Juárez 120, frente a la primaria',
    nivelRiesgo: 'alto',
    latitud: 19.432608,
    longitud: -99.133209,
    estatus: 'abierto',
    horasCreacion: 3
  },
  {
    folio: 'RMX-000002',
    token: '22222222-2222-4222-8222-222222222222',
    categoria: 'Luminaria',
    titulo: 'Luminaria apagada en el parque',
    descripcion:
      'La luminaria del acceso norte lleva cuatro noches apagada. El paso peatonal queda completamente a oscuras.',
    colonia: 'Norte',
    codigoPostal: '03100',
    direccion: 'Parque de la colonia, acceso norte',
    nivelRiesgo: 'medio',
    latitud: 19.461234,
    longitud: -99.142345,
    estatus: 'en_proceso',
    cuadrilla: 'Cuadrilla Norte',
    horasCreacion: 30
  },
  {
    folio: 'RMX-000003',
    token: '33333333-3333-4333-8333-333333333333',
    categoria: 'Fuga de agua',
    titulo: 'Fuga de agua en la banqueta',
    descripcion:
      'Sale agua constantemente de la banqueta y ya se formó un charco que llega a la calle. Hay riesgo de resbalones.',
    colonia: 'Centro',
    codigoPostal: '06010',
    direccion: 'Calle Reforma 45',
    nivelRiesgo: 'alto',
    latitud: 19.428765,
    longitud: -99.138765,
    estatus: 'en_proceso',
    cuadrilla: 'Cuadrilla Centro',
    horasCreacion: 52
  },
  {
    folio: 'RMX-000004',
    token: '44444444-4444-4444-8444-444444444444',
    categoria: 'Cable suelto',
    titulo: 'Cable colgando sobre la banqueta',
    descripcion:
      'Un cable de telecomunicaciones cuelga a la altura de la cabeza. Ya varias personas lo han esquivado.',
    colonia: 'Sur',
    codigoPostal: '04200',
    direccion: 'Av. Universidad 210',
    nivelRiesgo: 'alto',
    latitud: 19.352345,
    longitud: -99.167890,
    estatus: 'abierto',
    horasCreacion: 9
  },
  {
    folio: 'RMX-000005',
    token: '55555555-5555-4555-8555-555555555555',
    categoria: 'Árbol caído',
    titulo: 'Árbol caído sobre la ciclovía',
    descripcion:
      'Una rama grande cayó sobre la ciclovía y obliga a los ciclistas a bajar a la avenida.',
    colonia: 'Norte',
    codigoPostal: '03100',
    direccion: 'Ciclovía de la avenida Norte',
    nivelRiesgo: 'alto',
    latitud: 19.470123,
    longitud: -99.151234,
    estatus: 'resuelto',
    cuadrilla: 'Cuadrilla Norte',
    horasCreacion: 120,
    horasCierre: 96,
    encuesta: {
      calificacion: 5,
      comentarios: 'La cuadrilla llegó rápido y dejó limpia la ciclovía.'
    }
  },
  {
    folio: 'RMX-000006',
    token: '66666666-6666-4666-8666-666666666666',
    categoria: 'Drenaje',
    titulo: 'Alcantarilla tapada con basura',
    descripcion:
      'La alcantarilla está tapada y cuando llueve el agua se estanca frente a las casas.',
    colonia: 'Centro',
    codigoPostal: '06000',
    direccion: 'Calle Independencia 78',
    nivelRiesgo: 'medio',
    latitud: 19.435678,
    longitud: -99.129876,
    estatus: 'cancelado',
    horasCreacion: 145,
    horasCierre: 140
  },
  {
    folio: 'RMX-000007',
    token: '77777777-7777-4777-8777-777777777777',
    categoria: 'Bache',
    titulo: 'Bache en el cruce de la avenida',
    descripcion:
      'El bache está justo en el cruce y los automovilistas frenan de golpe para evitarlo.',
    colonia: 'Sur',
    codigoPostal: '04200',
    direccion: 'Av. Universidad y Calle 5',
    nivelRiesgo: 'medio',
    latitud: 19.348765,
    longitud: -99.172345,
    estatus: 'resuelto',
    cuadrilla: 'Cuadrilla Centro',
    horasCreacion: 200,
    horasCierre: 180,
    encuesta: {
      calificacion: 4,
      comentarios: 'Quedó bien el trabajo, aunque tardaron un poco en avisar.'
    }
  },
  {
    folio: 'RMX-000008',
    token: '88888888-8888-4888-8888-888888888888',
    categoria: 'Luminaria',
    titulo: 'Poste sin luz en la calle lateral',
    descripcion:
      'El poste de la calle lateral no enciende desde hace dos días. La zona queda muy oscura.',
    colonia: 'Centro',
    codigoPostal: '06010',
    direccion: 'Calle Lateral 12',
    nivelRiesgo: 'bajo',
    latitud: 19.440987,
    longitud: -99.135432,
    estatus: 'en_proceso',
    cuadrilla: 'Cuadrilla Norte',
    horasCreacion: 14
  }
];

function fechaHaceHoras(horas) {
  return new Date(Date.now() - horas * 60 * 60 * 1000);
}

async function sembrarPermisos() {
  for (const permiso of PERMISOS_DEFECTO) {
    await q(
      `INSERT INTO permisos
         (rol, modulo, puede_leer, puede_escribir, puede_ejecutar)
       VALUES (?, ?, ?, ?, ?)
       ${conflictoPermisosSQL()}`,
      [
        permiso.rol,
        permiso.modulo,
        permiso.leer ? 1 : 0,
        permiso.escribir ? 1 : 0,
        permiso.ejecutar ? 1 : 0
      ]
    );
  }
}

async function sembrarReportesDemo({ log }) {
  const totalFila = await q('SELECT COUNT(*) AS total FROM reportes');
  const total = Number(totalFila[0]?.total ?? 0);

  if (total > 0) {
    log('Reportes de ejemplo: se conservan los reportes existentes.');
    return 0;
  }

  const [categorias, cuadrillas, ciudadano, supervisor] = await Promise.all([
    q('SELECT id, nombre, tiempo_max_horas FROM categorias'),
    q('SELECT id, nombre FROM cuadrillas'),
    q("SELECT id FROM usuarios WHERE correo = 'ciudadano@technova.mx' LIMIT 1"),
    q("SELECT id FROM usuarios WHERE correo = 'supervisor@technova.mx' LIMIT 1")
  ]);

  const categoriaPorNombre = new Map(
    categorias.map((fila) => [fila.nombre, fila])
  );
  const cuadrillaPorNombre = new Map(
    cuadrillas.map((fila) => [fila.nombre, fila])
  );
  const idCiudadano = ciudadano[0]?.id;
  const idSupervisor = supervisor[0]?.id;

  if (!idCiudadano || !idSupervisor) {
    log('Reportes de ejemplo: faltan los usuarios demo; se omiten.');
    return 0;
  }

  await transaccion(async (conexion) => {
    for (const demo of REPORTES_DEMO) {

      const categoria = categoriaPorNombre.get(demo.categoria);
      const cuadrilla = demo.cuadrilla
        ? cuadrillaPorNombre.get(demo.cuadrilla)
        : null;

      if (!categoria) continue;

      const fechaCreacion = fechaHaceHoras(demo.horasCreacion);
      const fechaLimite = new Date(
        fechaCreacion.getTime() + categoria.tiempo_max_horas * 60 * 60 * 1000
      );
      const fechaCierre = demo.horasCierre
        ? fechaHaceHoras(demo.horasCierre)
        : null;
      const asignado = Boolean(cuadrilla);

      const [resultado] = await conexion.query(
        `INSERT INTO reportes
           (folio, id_ciudadano, id_categoria, titulo, descripcion,
            latitud, longitud, colonia, codigo_postal, direccion_aproximada,
            nivel_riesgo, estatus, prioridad, id_cuadrilla, id_supervisor,
            token_publico, fecha_creacion, fecha_limite, fecha_cierre)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)`,
        [
          demo.folio,
          idCiudadano,
          categoria.id,
          demo.titulo,
          demo.descripcion,
          demo.latitud,
          demo.longitud,
          demo.colonia,
          demo.codigoPostal,
          demo.direccion,
          demo.nivelRiesgo,
          demo.estatus,
          cuadrilla?.id ?? null,
          asignado ? idSupervisor : null,
          demo.token,
          fechaCreacion,
          fechaLimite,
          fechaCierre
        ]
      );

      const idReporte = resultado.insertId;

      await conexion.query(
        `INSERT INTO historial
           (id_reporte, id_usuario, accion, estatus_anterior, estatus_nuevo,
            comentario, fecha)
         VALUES (?, ?, 'creacion', NULL, 'abierto', 'Reporte creado', ?)`,
        [idReporte, idCiudadano, fechaCreacion]
      );

      let fechaAsignacion = null;

      if (asignado) {
        fechaAsignacion = new Date(fechaCreacion.getTime() + 60 * 60 * 1000);
        await conexion.query(
          `INSERT INTO historial
             (id_reporte, id_usuario, id_cuadrilla, accion,
              estatus_anterior, estatus_nuevo, comentario, fecha)
           VALUES (?, ?, ?, 'asignacion', 'abierto', 'abierto', ?, ?)`,
          [
            idReporte,
            idSupervisor,
            cuadrilla.id,
            `Se asignó ${cuadrilla.nombre} para atender el reporte.`,
            fechaAsignacion
          ]
        );

        await conexion.query(
          `INSERT INTO notificaciones
             (id_usuario, id_reporte, mensaje, leida, fecha)
           VALUES (?, ?, ?, 1, ?)`,
          [
            idCiudadano,
            idReporte,
            `Se asignó la cuadrilla "${cuadrilla.nombre}" a tu reporte ${demo.folio}.`,
            fechaAsignacion
          ]
        );
      }

      if (['en_proceso', 'resuelto'].includes(demo.estatus)) {
        const fechaProceso = new Date(
          fechaCreacion.getTime() + 2 * 60 * 60 * 1000
        );
        await conexion.query(
          `INSERT INTO historial
             (id_reporte, id_usuario, id_cuadrilla, accion,
              estatus_anterior, estatus_nuevo, comentario, fecha)
           VALUES (?, ?, ?, 'cambio_estatus', 'abierto', 'en_proceso', ?, ?)`,
          [
            idReporte,
            idSupervisor,
            cuadrilla?.id ?? null,
            'El reporte pasó a la bandeja operativa.',
            fechaProceso
          ]
        );

        await conexion.query(
          `INSERT INTO notificaciones
             (id_usuario, id_reporte, mensaje, leida, fecha)
           VALUES (?, ?, ?, 1, ?)`,
          [
            idCiudadano,
            idReporte,
            `Tu reporte ${demo.folio} cambió a "En proceso".`,
            fechaProceso
          ]
        );
      }

      if (demo.estatus === 'resuelto' && fechaCierre) {
        const fechaEvidencia = new Date(
          fechaCierre.getTime() - 2 * 60 * 60 * 1000
        );
        await conexion.query(
          `INSERT INTO evidencias
             (id_reporte, id_usuario, url, tipo, descripcion, fecha)
           VALUES (?, ?, '/img/evidencia-cierre.svg', 'cierre', ?, ?)`,
          [
            idReporte,
            idSupervisor,
            'Trabajo terminado y zona limpia.',
            fechaEvidencia
          ]
        );

        await conexion.query(
          `INSERT INTO historial
             (id_reporte, id_usuario, id_cuadrilla, accion,
              estatus_anterior, estatus_nuevo, comentario, fecha)
           VALUES (?, ?, ?, 'evidencia_cierre', 'en_proceso', 'en_proceso', ?, ?)`,
          [
            idReporte,
            idSupervisor,
            cuadrilla?.id ?? null,
            'Se adjuntó evidencia fotográfica del cierre.',
            fechaEvidencia
          ]
        );

        await conexion.query(
          `INSERT INTO historial
             (id_reporte, id_usuario, id_cuadrilla, accion,
              estatus_anterior, estatus_nuevo, comentario, fecha)
           VALUES (?, ?, ?, 'cambio_estatus', 'en_proceso', 'resuelto', ?, ?)`,
          [
            idReporte,
            idSupervisor,
            cuadrilla?.id ?? null,
            'Trabajo terminado y verificado por la cuadrilla.',
            fechaCierre
          ]
        );

        await conexion.query(
          `INSERT INTO notificaciones
             (id_usuario, id_reporte, mensaje, leida, fecha)
           VALUES (?, ?, ?, 1, ?)`,
          [
            idCiudadano,
            idReporte,
            `Tu reporte ${demo.folio} fue resuelto. Ya puedes calificar la atención.`,
            fechaCierre
          ]
        );
      }

      if (demo.estatus === 'cancelado' && fechaCierre) {
        await conexion.query(
          `INSERT INTO historial
             (id_reporte, id_usuario, id_cuadrilla, accion,
              estatus_anterior, estatus_nuevo, comentario, fecha)
           VALUES (?, ?, NULL, 'cancelacion', 'abierto', 'cancelado', ?, ?)`,
          [
            idReporte,
            idCiudadano,
            'El reporte ya estaba registrado con otro folio.',
            fechaCierre
          ]
        );
      }

      if (demo.encuesta) {
        await conexion.query(
          `INSERT INTO encuestas
             (id_reporte, id_ciudadano, calificacion, comentarios, fecha)
           VALUES (?, ?, ?, ?, ?)`,
          [
            idReporte,
            idCiudadano,
            demo.encuesta.calificacion,
            demo.encuesta.comentarios,
            fechaCierre
              ? new Date(fechaCierre.getTime() + 60 * 60 * 1000)
              : new Date()
          ]
        );
      }
    }

    await conexion.query(
      `UPDATE notificaciones
       SET leida = 0
       WHERE id = (
         SELECT id FROM (
           SELECT id
           FROM notificaciones
           WHERE leida = 1
           ORDER BY fecha DESC, id DESC
           LIMIT 1
         ) AS ultima
       )`
    );
  });

  return REPORTES_DEMO.length;
}

export async function sembrar({ silencioso = false } = {}) {
  const log = (...args) => {
    if (!silencioso) console.log(...args);
  };

  for (const categoria of CATEGORIAS) {
    await q(
      `INSERT INTO categorias (nombre, descripcion, tiempo_max_horas, icono)
       VALUES (?, ?, ?, ?)
       ${conflictoCategoriasSQL()}`,
      [
        categoria.nombre,
        categoria.descripcion,
        categoria.tiempo_max_horas,
        categoria.icono
      ]
    );
  }

  for (const cuadrilla of CUADRILLAS) {
    await q(
      `INSERT INTO cuadrillas (nombre, especialidad)
       VALUES (?, ?)
       ${conflictoCuadrillasSQL()}`,
      [cuadrilla.nombre, cuadrilla.especialidad]
    );
  }

  const hash = await bcrypt.hash(PASSWORD_DEMO, COSTO_BCRYPT);

  for (const usuario of USUARIOS) {
    await q(
      `INSERT INTO usuarios
         (nombre, correo, contrasena_hash, rol, estado, correo_verificado)
       VALUES (?, ?, ?, ?, 'activo', 1)
       ${conflictoUsuariosSQL()}`,
      [usuario.nombre, usuario.correo, hash, usuario.rol]
    );
  }

  await sembrarPermisos();
  const reportes = await sembrarReportesDemo({ log });

  log(
    `Semillas listas: ${CATEGORIAS.length} categorías, ` +
      `${CUADRILLAS.length} cuadrillas, ${USUARIOS.length} usuarios demo, ` +
      `${PERMISOS_DEFECTO.length} permisos y ${reportes} reportes de ejemplo.`
  );
  log('');
  log('Usuarios demo (solo desarrollo):');
  for (const usuario of USUARIOS) {
    log(`  ${usuario.rol.padEnd(10)} ${usuario.correo}  /  ${PASSWORD_DEMO}`);
  }

  return {
    categorias: CATEGORIAS.length,
    cuadrillas: CUADRILLAS.length,
    usuarios: USUARIOS.length,
    permisos: PERMISOS_DEFECTO.length,
    reportes
  };
}

const ejecutadoDirectamente =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (ejecutadoDirectamente) {
  sembrar()
    .then(async () => {
      const { cerrarPool } = await import('../config/db.js');
      await cerrarPool();
      process.exit(0);
    })
    .catch((error) => {
      console.error('No se pudieron cargar las semillas:', error.message);
      process.exit(1);
    });
}
