-- ============================================================
-- LEWOLYTA — Setup do banco no Supabase
-- Cole este arquivo inteiro no SQL Editor do Supabase e clique Run.
-- ============================================================

-- Tabela de peças/linhas
create table if not exists products (
  id text primary key,
  name text not null,
  ref text default '—',
  line text default 'Sem linha',
  description text default '',
  price numeric not null default 0,
  sizes text[] default '{}',
  created_at timestamptz default now()
);

-- Tabela de cores (variantes) de cada peça
create table if not exists variants (
  id text primary key,
  product_id text not null references products(id) on delete cascade,
  color_name text not null,
  hex text default '#cccccc',
  image_url text,
  created_at timestamptz default now()
);

-- Ativa Row Level Security (obrigatório no Supabase pra controlar quem lê/escreve)
alter table products enable row level security;
alter table variants enable row level security;

-- Qualquer visitante (mesmo sem login) pode LER o catálogo
create policy "Leitura pública de products" on products
  for select using (true);
create policy "Leitura pública de variants" on variants
  for select using (true);

-- Só usuários LOGADOS (o admin) podem criar/editar/excluir
create policy "Admin escreve products" on products
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
create policy "Admin escreve variants" on variants
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Catálogo de exemplo (mesmo que já vinha no site) — pode apagar depois se quiser
insert into products (id, name, ref, line, description, price, sizes) values
  ('confort-adulto', 'T-Shirt Confort Adulto', '7505', 'Linha Cruzada',
   'Malha 100% algodão, gola careca com ribana reforçada, modelagem reta.',
   95.00, array['P','M','G','GG'])
on conflict (id) do nothing;

insert into variants (id, product_id, color_name, hex, image_url) values
  ('v1', 'confort-adulto', 'Azul bebê', '#a9c7de', null),
  ('v2', 'confort-adulto', 'Preto', '#26241f', null),
  ('v3', 'confort-adulto', 'Branco', '#f3f1ea', null),
  ('v4', 'confort-adulto', 'Cinza mescla', '#9a968d', null),
  ('v5', 'confort-adulto', 'Verde militar', '#5c6b4f', null),
  ('v6', 'confort-adulto', 'Terracota', '#b3654a', null),
  ('v7', 'confort-adulto', 'Vinho', '#5c2632', null),
  ('v8', 'confort-adulto', 'Areia', '#cbb489', null)
on conflict (id) do nothing;

-- ============================================================
-- Storage: bucket público para as fotos das peças
-- ============================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Qualquer visitante pode VER as fotos
create policy "Leitura pública de fotos"
  on storage.objects for select
  using (bucket_id = 'product-images');

-- Só o admin logado pode enviar/substituir fotos
create policy "Admin envia fotos"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "Admin atualiza fotos"
  on storage.objects for update
  using (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "Admin apaga fotos"
  on storage.objects for delete
  using (bucket_id = 'product-images' and auth.role() = 'authenticated');
