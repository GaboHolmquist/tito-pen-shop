-- Tito Pen Shop — Supabase Schema & Security Policies (RLS)
-- Safe for public storefront reads; orders & Mercado Pago secrets stay server-side only.

create table if not exists public.pens (
  id text primary key,
  slug text unique not null,
  category text not null check (category in ('collection', 'vintage')),
  condition text not null check (condition in ('new', 'preowned', 'vintage')),
  condition_label text not null,
  brand text not null,
  model text not null,
  edition text not null,
  color text not null,
  price_clp integer not null check (price_clp >= 0),
  stock integer not null default 0 check (stock >= 0),
  nib_sizes jsonb not null default '["F"]'::jsonb,
  default_nib text not null default 'F',
  filling_system text not null,
  material text,
  weight_grams integer,
  year text,
  image_url text not null,
  video_url text,
  featured boolean not null default false,
  active boolean not null default true,
  tagline text,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  external_reference text unique not null,
  mp_payment_id text,
  mp_preference_id text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'in_process')),
  total_clp integer not null check (total_clp >= 0),
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null,
  shipping_method text not null,
  shipping_address text,
  shipping_city text,
  notes text,
  items jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pens enable row level security;
alter table public.orders enable row level security;

-- Public storefront can only read active pens
drop policy if exists "Public can read active pens" on public.pens;
create policy "Public can read active pens"
  on public.pens
  for select
  using (active = true);

-- Orders contain PII (address, phone, email): block all direct anon/public access.
-- Only Supabase Edge Functions using SUPABASE_SERVICE_ROLE_KEY can read/write orders.
drop policy if exists "No public access to orders" on public.orders;
create policy "No public access to orders"
  on public.orders
  for all
  using (false)
  with check (false);

-- Seed initial 6 items
insert into public.pens (
  id, slug, category, condition, condition_label, brand, model, edition, color,
  price_clp, stock, nib_sizes, default_nib, filling_system, material, weight_grams,
  year, image_url, featured, active, tagline, description
) values
  (
    'jinhao-82-ivory', 'jinhao-82-ivory', 'collection', 'new', 'Nueva · Colección Atelier',
    'Jinhao', '82', 'Ivory & Gold Trim', 'Marfil', 14990, 4, '["EF","F","M"]'::jsonb, 'F',
    'Convertidor incluido / Cartucho estándar', 'Resina acrílica', 19, '2026',
    '/images/pens/jinhao-82-ivory.jpg', true, true,
    'Proporción clásica en tono marfil cálido con detalles dorados.',
    'Pluma fuente de silueta clásica y equilibrio ligero en mano. Funciona con el convertidor incluido para tinta en tintero o con cartuchos estándar.'
  ),
  (
    'jinhao-82-obsidian', 'jinhao-82-obsidian', 'collection', 'new', 'Nueva · Colección Atelier',
    'Jinhao', '82', 'Obsidian Lacquer & Gold', 'Negro', 14990, 5, '["EF","F","M"]'::jsonb, 'F',
    'Convertidor incluido / Cartucho estándar', 'Resina acrílica', 19, '2026',
    '/images/pens/jinhao-82-obsidian.jpg', false, true,
    'Negro obsidiana profundo con reflejo especular y detalles dorados.',
    'Pluma fuente sobria y liviana para escritorio o libreta diaria. Su sistema de carga admite tintero mediante convertidor o cartuchos estándar.'
  ),
  (
    'jinhao-82-matcha', 'jinhao-82-matcha', 'collection', 'new', 'Nueva · Edición Translúcida',
    'Jinhao', '82', 'Matcha Translucent', 'Verde', 15990, 3, '["EF","F"]'::jsonb, 'EF',
    'Convertidor incluido / Cartucho estándar', 'Acrílico translúcido', 19, '2026',
    '/images/pens/jinhao-82-matcha.jpg', false, true,
    'Verde matcha translúcido que deja entrever el mecanismo interno.',
    'Pluma fuente de cuerpo semitransparente que permite ver el nivel de tinta en su interior. Funciona con convertidor a pistón o cartucho estándar.'
  ),
  (
    'jinhao-82-burgundy', 'jinhao-82-burgundy', 'collection', 'new', 'Nueva · Edición Demonstrator',
    'Jinhao', '82', 'Oxblood Burgundy Demonstrator', 'Borgoña', 15990, 2, '["F","M"]'::jsonb, 'M',
    'Convertidor incluido / Cartucho estándar', 'Acrílico translúcido', 19, '2026',
    '/images/pens/jinhao-82-burgundy.jpg', false, true,
    'Tono vino borgoña profundo con alma visible y detalles dorados.',
    'Pluma fuente de diseño clásico con capuchón roscado y flujo continuo. Compatible con tintas en tintero mediante su convertidor o con cartuchos estándar.'
  ),
  (
    'lamy-logo-steel', 'lamy-logo-steel', 'vintage', 'preowned', 'Segunda Mano · Grado A',
    'Lamy', 'Logo Brushed Steel', 'Alemania · Bauhaus Industrial', 'Acero', 34990, 1, '["F"]'::jsonb, 'F',
    'Cartucho Lamy T10 / Convertidor Z27', 'Acero inoxidable cepillado', 24, '2018',
    '/images/pens/lamy-logo-steel.jpg', true, true,
    'Minimalismo cilíndrico alemán en acero cepillado. Pieza única revisada y calibrada.',
    'Ejemplar de segunda mano en estado impecable (Grado A). Diseñada bajo la filosofía funcional de Heidelberg, la Lamy Logo destaca por su cuerpo cilíndrico continuo de acero inoxidable cepillado, clip con resorte integrado y plumín intercambiable Z50 en punto fino.'
  ),
  (
    'sheaffer-1990-vintage', 'sheaffer-1990-vintage', 'vintage', 'vintage', 'Archivo Vintage · 1990',
    'Sheaffer', '1990 Classic White Dot', 'USA · Laca Negra & Oro', 'Negro', 68990, 1, '["M"]'::jsonb, 'M',
    'Convertidor clásico / Cartucho Sheaffer', 'Latón lacado y chapado en oro', 28, '1990',
    '/images/pens/sheaffer-1990-vintage.jpg', true, true,
    'Pieza de archivo de 1990 con el icónico White Dot, laca profunda y plumín dorado de época.',
    'Autenticada y restaurada en nuestro taller. Esta Sheaffer de 1990 conserva su laca original de alto brillo, el emblemático punto blanco de garantía vitalicia en el clip y un plumín dorado de época con un feedback sedoso imposible de replicar en producción moderna.'
  )
on conflict (id) do nothing;
