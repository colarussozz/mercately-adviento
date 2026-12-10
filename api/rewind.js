// GET /api/rewind?r=<retailer_id>  ->  { empresa, desde, ag }
// Solo sale lo que el Rewind muestra. Si el ID no existe o está repetido, devuelve {} y el Rewind usa la versión genérica.
const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, max-age=300');
  const r = String((req.query && req.query.r) || '');
  if (!/^[1-9]\d{0,8}$/.test(r) || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) return res.status(200).json({});
  try {
    const url = `${SUPABASE_URL}/rest/v1/retailers?select=empresa,fecha_alta,agentes&retailer_id=eq.${r}&limit=2`;
    const resp = await fetch(url, { headers: { apikey: SUPABASE_SERVICE_KEY } });
    const rows = resp.ok ? await resp.json() : [];
    if (rows.length !== 1) return res.status(200).json({});
    const x = rows[0], out = {};
    if (x.empresa) out.empresa = String(x.empresa).trim().slice(0, 80);
    if (/^\d{4}-\d{2}-\d{2}/.test(String(x.fecha_alta || ''))) out.desde = String(x.fecha_alta).slice(0, 10);
    if (+x.agentes > 0) out.ag = Math.round(+x.agentes);
    return res.status(200).json(out);
  } catch (e) {
    return res.status(200).json({});
  }
};
