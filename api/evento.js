// POST /api/evento  (sendBeacon) -> guarda respuestas autorizadas (Navidad y Rewind) y deseos en Supabase.
// Los eventos del Rewind van a navidad_eventos con evento = rewind_*.
const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;

async function insert(table, row) {
  return fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_SERVICE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST' || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) return res.status(204).end();
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const e = String(b.e || '').slice(0, 60);
    if (!/^(navidad|rewind)_[a-z0-9_]+$/.test(e)) return res.status(204).end();
    const r = /^\d{1,9}$/.test(b.r || '') ? b.r : null;
    const d = b.d && typeof b.d === 'object' ? b.d : {};
    const base = { evento: e, audiencia: b.aud === 'cliente' ? 'cliente' : 'prospecto', sector: String(b.sector || '').slice(0, 40), retailer_id: r };
    if (e === 'navidad_deseo') await insert('navidad_deseos', { ...base, deseo: String(d.deseo || '').slice(0, 140), aprobado: false });
    else await insert('navidad_eventos', { ...base, datos: d });
  } catch (x) { /* nunca romper la experiencia */ }
  return res.status(204).end();
};
