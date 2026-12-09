-- Tablas para el calendario de Navidad 2026. NO tocan public.retailers.
create table if not exists public.navidad_eventos (
  id bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  evento text not null, audiencia text, sector text, retailer_id text, datos jsonb
);
create table if not exists public.navidad_deseos (
  id bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  deseo text not null, audiencia text, sector text, retailer_id text,
  aprobado boolean not null default false  -- moderación previa antes de publicar
);
alter table public.navidad_eventos enable row level security;
alter table public.navidad_deseos enable row level security;
-- sin políticas: solo la service key (servidor de Vercel) puede leer/escribir.
