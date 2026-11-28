import { q, uno } from '../config/db.js';

export async function crear({ idUsuario, tipo, tokenHash, expira }) {
  await q(
    `UPDATE tokens_cuenta
     SET usado = 1
     WHERE id_usuario = ? AND tipo = ? AND usado = 0`,
    [idUsuario, tipo]
  );

  await q(
    `INSERT INTO tokens_cuenta (id_usuario, tipo, token_hash, expira)
     VALUES (?, ?, ?, ?)`,
    [idUsuario, tipo, tokenHash, expira]
  );
}

export function buscarValido(tokenHash, tipo) {
  return uno(
    `SELECT id, id_usuario, tipo, expira
     FROM tokens_cuenta
     WHERE token_hash = ?
       AND tipo = ?
       AND usado = 0
       AND expira > NOW()
     LIMIT 1`,
    [tokenHash, tipo]
  );
}

export function marcarUsado(id) {
  return q('UPDATE tokens_cuenta SET usado = 1 WHERE id = ?', [id]);
}

export function marcarTodosUsados(idUsuario, tipo) {
  return q(
    `UPDATE tokens_cuenta
     SET usado = 1
     WHERE id_usuario = ? AND tipo = ? AND usado = 0`,
    [idUsuario, tipo]
  );
}
