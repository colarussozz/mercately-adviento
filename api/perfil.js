// GET /api/perfil?r=<retailer_id>  ->  { empresa }  (solo el nombre de la empresa; nada más sale de aquí)
const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, max-age=300');
  const r = String((req.query && req.query.r) || '');
  // solo IDs numéricos válidos (descarta "0", "2618E", etc.)
  if (!/^[1-9]\d{0,8}$/.test(r) || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) return res.status(200).json({});
  try {
    const url = `${SUPABASE_URL}/rest/v1/retailers?select=empresa&retailer_id=eq.${r}&limit=2`;
    const resp = await fetch(url, { headers: { apikey: SUPABASE_SERVICE_KEY } });
    const rows = resp.ok ? await resp.json() : [];
    // si el ID está repetido o no tiene empresa, se muestra la versión genérica
    const empresa = rows.length === 1 && rows[0].empresa ? String(rows[0].empresa).trim().slice(0, 80) : '';
    return res.status(200).json(empresa ? { empresa } : {});
  } catch (e) {
    return res.status(200).json({});
  }
};
