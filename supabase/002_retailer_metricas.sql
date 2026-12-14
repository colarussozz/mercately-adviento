-- Métricas de uso por empresa, sacadas de los perfiles de compañía de Mixpanel. NO toca public.retailers.
-- Solo uso del producto; nada de facturación, cobros ni churn.
create table if not exists public.retailer_metricas (
  retailer_id bigint primary key,
  conversaciones_total integer,
  conversaciones_ia integer,
  contactos_total integer,
  wa_msgs_30d integer,
  wa_msgs_recibidos_30d integer,
  wa_conversaciones_30d integer,
  chatbots_activos integer,
  chatbots_total integer,
  embudos integer,
  negocios_30d integer,
  pedidos_total integer,
  productos_total integer,
  llamadas_wa_30d integer,
  participacion_ia numeric,          -- % de conversaciones con IA (0-100); valores fuera de rango quedan en null
  mia_activa boolean,
  tiktok_conectado boolean,
  mercadolibre_conectado boolean,
  hubspot_conectado boolean,
  wa_tipo text,                      -- 'api' o 'qr'
  sincronizado_en timestamptz,       -- última sincronización del perfil en Mixpanel
  actualizado_en timestamptz not null default now()
);
alter table public.retailer_metricas enable row level security;
-- sin políticas: solo la service key (servidor de Vercel) puede leer.
