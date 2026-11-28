export function ok(res, data = {}, estado = 200, meta = undefined) {
  const cuerpo = { ok: true, data };
  if (meta !== undefined) cuerpo.meta = meta;
  return res.status(estado).json(cuerpo);
}

export function mensaje(res, texto, estado = 200) {
  return ok(res, { mensaje: texto }, estado);
}
