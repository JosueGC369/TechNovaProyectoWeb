import { randomBytes, createHash } from 'node:crypto';

/** Token aleatorio de 32 bytes expresado en 64 caracteres hexadecimales. */
export function generarToken() {
  return randomBytes(32).toString('hex');
}

/** Solo se guarda el hash; el token original viaja al usuario. */
export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function esTokenHex(token) {
  return typeof token === 'string' && /^[a-f0-9]{64}$/.test(token);
}

export function expiraEnHoras(horas) {
  return new Date(Date.now() + horas * 60 * 60 * 1000);
}
