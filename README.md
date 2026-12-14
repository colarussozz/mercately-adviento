# Calendario de Navidad 2026 · Mercately

- `/?r=<retailer_id>`  → versión clientes, personalizada con el nombre de la empresa.
- `/prospectos`        → versión prospectos (genérica; el sector lo elige la persona).
- `/?preview=1`        → panel de vista previa para pruebas internas.

## Variables de entorno (Vercel → Settings → Environment Variables)
- `SUPABASE_URL`  = https://ymfohlfzlzswxhidtarh.supabase.co
- `SUPABASE_SERVICE_KEY` = secret key (`sb_secret_…`, Settings → API Keys) del proyecto `mercately-retailers` (solo servidor; nunca en el HTML)

## Despliegue
1. Ejecuta `supabase/001_navidad.sql` en el SQL Editor de Supabase (crea eventos y deseos).
2. Sube esta carpeta a un repo de GitHub e impórtalo en vercel.com/new (o `npx vercel --prod` dentro de la carpeta).
3. Agrega las dos variables de entorno y redespliega.
4. Enlace para HubSpot: `https://TU-DOMINIO/?r={{ retailer_id }}`.

## Notas
- Identificador = solo `retailer_id` (decisión de producto). Los IDs son numéricos y consecutivos: cualquiera que cambie el número verá el nombre de otra empresa. `/api/perfil` devuelve únicamente `empresa`.
- IDs inválidos o repetidos (0, 2618E, duplicados) muestran la versión genérica.
- Los deseos se guardan con `aprobado=false`; publica solo los que revises.

## Rewind 2026 (`/rewind/?r=<retailer_id>`)

- `public/rewind/index.html` lee de `retailers` vía `GET /api/rewind?r=…`: empresa, fecha de alta, días como cliente, país, agentes, canales conectados, campañas, plantillas, etiquetas, grupos, mensajes de los últimos 7 días, nombre del CS y la principal oportunidad (como código, nunca el texto interno). Nunca expone MRR, pagos, health score ni riesgos.
- También lee `retailer_metricas` (métricas de uso de Mixpanel): conversaciones totales y con IA, contactos, mensajes y conversaciones de WhatsApp de 30 días, chatbots activos y TikTok/Mercado Libre/HubSpot conectados. Se crea con `supabase/002_retailer_metricas.sql`; los datos se generan desde el export de compañías de Mixpanel a `supabase/datos/` (fuera de git). Si la tabla no existe, esas historias no aparecen.
- Las historias de conversaciones, Agente IA, oportunidades, ritmo mensual y canales solo aparecen si esos datos llegan por la URL (`&conv= &ia= &opp= &m= &can=`); hoy no están en Supabase.
- `?preview` abre el panel para probar con datos de ejemplo.
