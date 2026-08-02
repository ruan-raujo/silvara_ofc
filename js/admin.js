/* ============================================================
   LEWOLYTA — Painel administrador
   Login de verdade via Supabase Auth (email + senha).
   Crie o usuário admin no painel do Supabase: Authentication → Users → Add user.
   ============================================================ */

let catalog = { products: [] };
let selectedProductId = null;
let pendingVariantFile = null; // File object staged before "Adicionar cor"

/* ---------- gate (login) ---------- */
const gate = document.getElementById('gate');
const dashboard = document.getElementById('dashboard');
const gateEmail = document.getElementById('gateEmail');
const gatePassword = document.getElementById('gatePassword');
const gateError = document.getElementById('gateError');

document.getElementById('gateBtn').addEventListener('click', tryUnlock);
gatePassword.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(); });

async function tryUnlock() {
  gateError.textContent = '';
  const { error } = await supabaseClient.auth.signInWithPassword({
    email: gateEmail.value.trim(),
    password: gatePassword.value
  });
  if (error) {
    gateError.textContent = 'Login inválido: ' + error.message;
    return;
  }
  showDashboard();
}

async function showDashboard() {
  gate.style.display = 'none';
  dashboard.style.display = 'block';
  catalog = await loadCatalog();
  selectedProductId = catalog.products[0] ? catalog.products[0].id : null;
  renderAdmin();
}

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  location.reload();
});

// se já tem sessão válida (ex: recarregou a página), pula direto pro painel
(async () => {
  const { data } = await supabaseClient.auth.getSession();
  if (data.session) showDashboard();
})();

/* ---------- toast ---------- */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- toolbar ---------- */
document.getElementById('exportBtn').addEventListener('click', () => {
  exportCatalogAsFile(catalog);
});

/* ---------- add product ---------- */
document.getElementById('addProductBtn').addEventListener('click', async () => {
  const name = document.getElementById('newProdName').value.trim();
  const ref = document.getElementById('newProdRef').value.trim();
  const line = document.getElementById('newProdLine').value.trim();
  const price = parseFloat(document.getElementById('newProdPrice').value);
  const desc = document.getElementById('newProdDesc').value.trim();
  const sizesRaw = document.getElementById('newProdSizes').value.trim();

  if (!name) { alert('Dê um nome para a peça.'); return; }
  if (isNaN(price) || price < 0) { alert('Informe um preço válido.'); return; }

  const sizes = sizesRaw ? sizesRaw.split(',').map(s => s.trim()).filter(Boolean) : ['P', 'M', 'G', 'GG'];

  const product = {
    id: uid('prod'),
    name,
    ref: ref || '—',
    line: line || 'Sem linha',
    description: desc || '',
    price,
    sizes
  };

  try {
    await addProductDB(product);
  } catch (err) {
    alert('Erro ao salvar peça: ' + err.message);
    return;
  }

  selectedProductId = product.id;

  document.getElementById('newProdName').value = '';
  document.getElementById('newProdRef').value = '';
  document.getElementById('newProdLine').value = '';
  document.getElementById('newProdPrice').value = '';
  document.getElementById('newProdDesc').value = '';
  document.getElementById('newProdSizes').value = '';

  catalog = await loadCatalog();
  renderAdmin();
  showToast('Peça adicionada: ' + name);
});

/* ---------- product list ---------- */
function renderProductList() {
  const list = document.getElementById('productList');
  list.innerHTML = '';

  if (catalog.products.length === 0) {
    list.innerHTML = '<p class="empty-state">Nenhuma peça cadastrada ainda.</p>';
    return;
  }

  catalog.products.forEach(p => {
    const row = document.createElement('div');
    row.className = 'product-list-item';
    row.style.cursor = 'pointer';
    if (p.id === selectedProductId) row.style.background = 'rgba(0,0,0,0.03)';

    const withPhotos = p.variants.filter(v => v.image).length;

    row.innerHTML = `
      <div class="item-main">
        <div class="item-title">${escapeHtml(p.name)}</div>
        <div class="item-sub">${escapeHtml(p.line)} · Ref. ${escapeHtml(p.ref)} · ${formatBRL(p.price)} · ${p.variants.length} cor(es), ${withPhotos} com foto</div>
      </div>
      <div class="item-actions">
        <button class="icon-btn" data-action="select" title="Gerenciar cores">🎨</button>
        <button class="icon-btn danger" data-action="delete" title="Excluir peça">✕</button>
      </div>
    `;

    row.querySelector('[data-action="select"]').addEventListener('click', (e) => {
      e.stopPropagation();
      selectedProductId = p.id;
      renderAdmin();
    });
    row.addEventListener('click', () => {
      selectedProductId = p.id;
      renderAdmin();
    });
    row.querySelector('[data-action="delete"]').addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!confirm('Excluir "' + p.name + '" e todas as suas cores?')) return;
      try {
        await deleteProductDB(p.id);
      } catch (err) {
        alert('Erro ao excluir: ' + err.message);
        return;
      }
      catalog = await loadCatalog();
      if (selectedProductId === p.id) {
        selectedProductId = catalog.products[0] ? catalog.products[0].id : null;
      }
      renderAdmin();
      showToast('Peça excluída.');
    });

    list.appendChild(row);
  });
}

/* ---------- variant management ---------- */
const varFileDrop = document.getElementById('varFileDrop');
const varFileInput = document.getElementById('varFileInput');

varFileDrop.addEventListener('click', () => varFileInput.click());
varFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  pendingVariantFile = file;
  const reader = new FileReader();
  reader.onload = () => {
    varFileDrop.classList.add('has-preview');
    varFileDrop.innerHTML = '<img src="' + reader.result + '" alt="preview">';
  };
  reader.readAsDataURL(file);
});

document.getElementById('addVariantBtn').addEventListener('click', async () => {
  const product = catalog.products.find(p => p.id === selectedProductId);
  if (!product) return;

  const name = document.getElementById('newVarName').value.trim();
  const hex = document.getElementById('newVarHex').value;
  if (!name) { alert('Dê um nome para a cor.'); return; }

  const variantId = uid('var');
  let imageUrl = null;

  try {
    if (pendingVariantFile) {
      showToast('Enviando foto...');
      imageUrl = await uploadVariantImage(pendingVariantFile, variantId);
    }
    await addVariantDB({
      id: variantId,
      product_id: product.id,
      colorName: name,
      hex,
      image: imageUrl
    });
  } catch (err) {
    alert('Erro ao salvar cor: ' + err.message);
    return;
  }

  document.getElementById('newVarName').value = '';
  pendingVariantFile = null;
  varFileDrop.classList.remove('has-preview');
  varFileDrop.textContent = 'Clique para escolher uma foto';
  varFileInput.value = '';

  catalog = await loadCatalog();
  renderAdmin();
  showToast('Cor adicionada: ' + name);
});

function renderVariantPanel() {
  const product = catalog.products.find(p => p.id === selectedProductId);
  const card = document.getElementById('variantCard');
  const empty = document.getElementById('noProductSelected');

  if (!product) {
    card.style.display = 'none';
    empty.style.display = 'block';
    return;
  }
  card.style.display = 'block';
  empty.style.display = 'none';

  document.getElementById('variantCardTitle').textContent = 'Cores — ' + product.name;
  document.getElementById('variantCardSub').textContent = 'Ref. ' + product.ref + ' · ' + product.line;

  const list = document.getElementById('variantList');
  list.innerHTML = '';

  if (product.variants.length === 0) {
    list.innerHTML = '<p class="empty-state">Nenhuma cor cadastrada ainda.</p>';
    return;
  }

  product.variants.forEach(v => {
    const row = document.createElement('div');
    row.className = 'variant-list-item';

    const thumbHtml = v.image
      ? `<img class="thumb" src="${v.image}" alt="${escapeHtml(v.colorName)}">`
      : `<div class="thumb-color no-photo" style="background:${v.hex}"></div>`;

    row.innerHTML = `
      ${thumbHtml}
      <div class="item-main">
        <div class="item-title">${escapeHtml(v.colorName)}</div>
        <div class="item-sub">${v.image ? 'Com foto' : 'Sem foto'}</div>
      </div>
      <div class="item-actions">
        <button class="icon-btn danger" data-action="delete" title="Excluir cor">✕</button>
      </div>
    `;

    row.querySelector('[data-action="delete"]').addEventListener('click', async () => {
      if (!confirm('Excluir a cor "' + v.colorName + '"?')) return;
      try {
        await deleteVariantDB(v.id);
      } catch (err) {
        alert('Erro ao excluir: ' + err.message);
        return;
      }
      catalog = await loadCatalog();
      renderAdmin();
      showToast('Cor excluída.');
    });

    list.appendChild(row);
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderAdmin() {
  renderProductList();
  renderVariantPanel();
}
