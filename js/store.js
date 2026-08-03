/* ============================================================
   LEWOLYTA — Catálogo (dados)
   Guardado no Supabase. Cada cor (variant) agora também guarda
   quais tamanhos da peça estão disponíveis para ela.
   ============================================================ */

function uid(prefix) {
  return prefix + '_' + Math.random().toString(36).slice(2, 9);
}

function formatBRL(value) {
  return 'R$ ' + Number(value).toFixed(2).replace('.', ',');
}

// Carrega peças + cores do banco e monta o mesmo formato que o site já usava
async function loadCatalog() {
  const { data: products, error: perr } = await supabaseClient
    .from('products')
    .select('*')
    .order('created_at', { ascending: true });

  if (perr) {
    console.error('Erro ao carregar peças:', perr);
    return { products: [] };
  }

  const { data: variants, error: verr } = await supabaseClient
    .from('variants')
    .select('*')
    .order('created_at', { ascending: true });

  if (verr) {
    console.error('Erro ao carregar cores:', verr);
    return { products: [] };
  }

  const catalog = {
    products: products.map(p => ({
      id: p.id,
      name: p.name,
      ref: p.ref,
      line: p.line,
      description: p.description,
      price: Number(p.price),
      sizes: p.sizes || [],
      variants: variants
        .filter(v => v.product_id === p.id)
        .map(v => ({
          id: v.id,
          colorName: v.color_name,
          hex: v.hex,
          image: v.image_url,
          sizes: v.sizes || []
        }))
    }))
  };

  return catalog;
}

async function addProductDB(product) {
  const { error } = await supabaseClient.from('products').insert({
    id: product.id,
    name: product.name,
    ref: product.ref,
    line: product.line,
    description: product.description,
    price: product.price,
    sizes: product.sizes
  });
  if (error) throw error;
}

async function updateProductDB(product) {
  const { error } = await supabaseClient.from('products').update({
    name: product.name,
    ref: product.ref,
    line: product.line,
    description: product.description,
    price: product.price,
    sizes: product.sizes
  }).eq('id', product.id);
  if (error) throw error;
}

async function deleteProductDB(productId) {
  const { error } = await supabaseClient.from('products').delete().eq('id', productId);
  if (error) throw error;
}

async function addVariantDB(variant) {
  const { error } = await supabaseClient.from('variants').insert({
    id: variant.id,
    product_id: variant.product_id,
    color_name: variant.colorName,
    hex: variant.hex,
    image_url: variant.image,
    sizes: variant.sizes || []
  });
  if (error) throw error;
}

async function updateVariantDB(variant) {
  const payload = {
    color_name: variant.colorName,
    hex: variant.hex
  };
  if (variant.image !== undefined) payload.image_url = variant.image;
  if (variant.sizes !== undefined) payload.sizes = variant.sizes;
  const { error } = await supabaseClient.from('variants').update(payload).eq('id', variant.id);
  if (error) throw error;
}

async function deleteVariantDB(variantId) {
  const { error } = await supabaseClient.from('variants').delete().eq('id', variantId);
  if (error) throw error;
}

function exportCatalogAsFile(catalog) {
  const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'catalogo-lewolyta.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Sobe uma foto pro Supabase Storage (bucket "product-images") e devolve a URL pública
async function uploadVariantImage(file, variantId) {
  const ext = file.name.split('.').pop();
  const path = variantId + '-' + Date.now() + '.' + ext;

  const { error } = await supabaseClient.storage
    .from('product-images')
    .upload(path, file, { upsert: true });

  if (error) throw error;

  const { data } = supabaseClient.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}