import multer from 'multer';
import { env } from '../config/env.js';
import { ErrorHttp } from '../utils/errores.js';
import { esMimePermitido } from '../utils/archivos.js';

const almacenamiento = multer.memoryStorage();

export const subirFotos = multer({
  storage: almacenamiento,
  limits: {
    fileSize: env.maxUploadMb * 1024 * 1024,
    files: env.maxFotos
  },
  fileFilter(req, archivo, siguiente) {
    if (!archivo.originalname) {
      return siguiente(null, false);
    }

    if (!esMimePermitido(archivo.mimetype)) {
      return siguiente(
        new ErrorHttp(
          400,
          'INVALID_FILE_TYPE',
          'Solo se permiten imágenes JPG, PNG o WebP.'
        )
      );
    }

    siguiente(null, true);
  }
}).array('fotos', env.maxFotos);
