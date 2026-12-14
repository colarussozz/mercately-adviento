// GET /api/rewind?r=<retailer_id>  ->  solo los datos que el Rewind muestra al cliente.
// Nunca salen datos internos (MRR, pagos, health score, riesgos). principal_oportunidad sale como un código, no como texto.
// Si el ID no existe o está repetido, devuelve {} y el Rewind usa la versión genérica.
const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;

const COLS = 'empresa,fecha_alta,agentes,dias_como_cliente,pais,whatsapp_conectado,instagram_conectado,messenger_conectado,shopify_conectado,campanas_creadas,plantillas_whatsapp,etiquetas,grupos_contactos,msgs_recibidos_7d,msgs_enviados_7d,cs_asignado,principal_oportunidad';
const OP = {
  'IA (MIA) apagada': 'ia', 'Baja adopcion de IA': 'ia', 'Sin chatbots activos': 'bot',
  'Baja capacitacion (Academy)': 'academy', 'Sin integraciones': 'int', 'Sin plantillas aprobadas': 'plant',
  'No usa campanas': 'camp', 'Pocos agentes activos': 'equipo',
};
// Métricas de uso de Mixpanel (tabla retailer_metricas, supabase/002_retailer_metricas.sql). Si la tabla no existe, se ignora.
const MCOLS = 'conversaciones_total,conversaciones_ia,contactos_total,wa_msgs_30d,wa_conversaciones_30d,chatbots_activos,tiktok_conectado,mercadolibre_conectado,hubspot_conectado';
const PAIS = { Mexico: 'México', Peru: 'Perú', Panama: 'Panamá' };
const pos = v => (Number(v) > 0 ? Math.round(Number(v)) : 0);
const yes = v => v === true || v === 'true';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, max-age=300');
  const r = String((req.query && req.query.r) || '');
  if (!/^[1-9]\d{0,8}$/.test(r) || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) return res.status(200).json({});
  try {
    const get = (t, c) => fetch(`${SUPABASE_URL}/rest/v1/${t}?select=${c}&retailer_id=eq.${r}&limit=2`, { headers: { apikey: SUPABASE_SERVICE_KEY } })
      .then(x => (x.ok ? x.json() : [])).catch(() => []);
    const [rows, mrows] = await Promise.all([get('retailers', COLS), get('retailer_metricas', MCOLS)]);
    if (rows.length !== 1) return res.status(200).json({});
    const x = rows[0], out = {};
    if (x.empresa) out.empresa = String(x.empresa).trim().slice(0, 80);
    if (/^\d{4}-\d{2}-\d{2}/.test(String(x.fecha_alta || ''))) out.desde = String(x.fecha_alta).slice(0, 10);
    const num = { ag: x.agentes, dias: x.dias_como_cliente, camp: x.campanas_creadas, plant: x.plantillas_whatsapp, etiq: x.etiquetas, grupos: x.grupos_contactos };
    for (const k in num) if (pos(num[k])) out[k] = pos(num[k]);
    const sem = pos(x.msgs_recibidos_7d) + pos(x.msgs_enviados_7d);
    if (sem) out.sem = sem;
    const m = mrows.length === 1 ? mrows[0] : {};
    const met = { conv: m.conversaciones_total, ia: m.conversaciones_ia, contactos: m.contactos_total, wa30: m.wa_msgs_30d, wac30: m.wa_conversaciones_30d, bots: m.chatbots_activos };
    for (const k in met) if (pos(met[k])) out[k] = pos(met[k]);
    if (out.ia > (out.conv || 0)) delete out.ia;
    const eco = [['WhatsApp', x.whatsapp_conectado], ['Instagram', x.instagram_conectado], ['Messenger', x.messenger_conectado], ['TikTok', m.tiktok_conectado], ['Shopify', x.shopify_conectado], ['Mercado Libre', m.mercadolibre_conectado], ['HubSpot', m.hubspot_conectado]].filter(c => yes(c[1])).map(c => c[0]);
    if (eco.length) out.eco = eco;
    const pais = String(x.pais || '').trim();
    if (pais) out.pais = PAIS[pais] || pais;
    const cs = String(x.cs_asignado || '').trim().replace(/\s+/g, ' ');
    if (cs && !/^(mercately soporte|no asignado)$/i.test(cs)) out.cs = cs.split(' ')[0];
    if (OP[x.principal_oportunidad]) out.op = OP[x.principal_oportunidad];
    return res.status(200).json(out);
  } catch (e) {
    return res.status(200).json({});
  }
};
