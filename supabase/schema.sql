-- StyleSync database. Run once in the Supabase SQL Editor.

create table public.clothing_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  category text not null check (category in ('top', 'bottom', 'dress', 'outerwear', 'shoes', 'accessory')),
  color text not null check (color in (
    'black', 'white', 'gray', 'beige', 'brown', 'navy', 'blue',
    'green', 'red', 'burgundy', 'pink', 'purple', 'yellow', 'orange'
  )),
  seasons text[] not null check (
    cardinality(seasons) > 0 and seasons <@ array['spring', 'summer', 'autumn', 'winter']
  ),
  occasions text[] not null check (
    cardinality(occasions) > 0 and occasions <@ array['casual', 'formal', 'business', 'evening']
  ),
  style text not null check (style in ('smart casual', 'streetwear', 'elegant', 'old money')),
  warmth smallint not null check (warmth between 1 and 5), -- 1 = very light, 5 = very warm
  waterproof boolean not null default false,
  image_url text,
  created_at timestamptz not null default now()
);

create table public.favorite_outfits (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  occasion text not null check (occasion in ('casual', 'formal', 'business', 'evening')),
  item_ids uuid[] not null check (cardinality(item_ids) > 0),
  created_at timestamptz not null default now()
);

-- Lock both tables, then allow only what the app needs.
-- There is no login, so "anon" means every visitor.
alter table public.clothing_items enable row level security;
alter table public.favorite_outfits enable row level security;

grant select, insert on public.clothing_items to anon;
grant select, insert, delete on public.favorite_outfits to anon;

create policy "Anyone can view clothes" on public.clothing_items
  for select to anon using (true);
create policy "Anyone can add clothes" on public.clothing_items
  for insert to anon with check (true);

create policy "Anyone can view favorites" on public.favorite_outfits
  for select to anon using (true);
create policy "Anyone can save favorites" on public.favorite_outfits
  for insert to anon with check (true);
create policy "Anyone can remove favorites" on public.favorite_outfits
  for delete to anon using (true);

-- A public folder for clothing photos: images only, up to 5 MB each.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('clothes', 'clothes', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Anyone can upload clothing photos" on storage.objects
  for insert to anon with check (bucket_id = 'clothes');
