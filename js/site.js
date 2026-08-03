/* ============================================================
   LEWOLYTA — Mostruário (frontend)
   ============================================================ */

let catalog = { products: [] };
let currentProductId = null;
let currentVariantId = null;
let currentSize = null;

const productPicker = document.getElementById('productPicker');
const photoWrap = document.getElementById('photoWrap');
const swatchRow = document.getElementById('swatchRow');
const sizeRow = document.getElementById('sizeRow');
const feedback = document.getElementById('feedback');

function currentProduct() {
  return catalog.products.find(p => p.id === currentProductId) || null;
}

// Tamanhos disponíveis são só os que foram cadastrados naquela cor
// específica (cada cor digita os seus próprios, no admin).
function availableSizesFor(variant) {
  return (variant && Array.isArray(variant.sizes)) ? variant.sizes : [];
}

function renderProductPicker() {
  const wrap = document.getElementById('modelGalleryWrap');
  productPicker.innerHTML = '';
  if (catalog.products.length <= 1) {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = 'block';
  document.getElementById('modelGalleryLabel').textContent = 'Escolha o modelo';

  catalog.products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'model-card' + (p.id === currentProductId ? ' active' : '');

    const thumbVariant = p.variants.find(v => v.image) || p.variants[0];
    const thumbInner = thumbVariant
      ? (thumbVariant.image
          ? '<img src="' + thumbVariant.image + '" alt="' + p.name + '">'
          : '<div class="thumb-color" style="background:' + thumbVariant.hex + '"></div>')
      : '<div class="thumb-color" style="background:var(--canvas-line)"></div>';

    card.innerHTML = '<div class="thumb">' + thumbInner + '</div><div class="name"></div>';
    card.querySelector('.name').textContent = p.name;

    card.addEventListener('click', () => {
      currentProductId = p.id;
      currentVariantId = null;
      currentSize = null;
      renderAll();
    });
    productPicker.appendChild(card);
  });
}

function renderVariant(product, variant) {
  document.getElementById('colorName').textContent = variant.colorName;

  if (variant.image) {
    photoWrap.innerHTML = '<img src="' + variant.image + '" alt="' + product.name + ' - ' + variant.colorName + '">';
    feedback.textContent = 'Foto real do produto na cor ' + variant.colorName.toLowerCase() + '.';
  } else {
    photoWrap.innerHTML =
      '<div class="placeholder">' +
        '<div class="swatch-big" style="background:' + variant.hex + '"></div>' +
        '<strong>' + variant.colorName + '</strong>' +
        '<span>Ainda não há foto real desta cor. Adicione pelo modo administrador.</span>' +
      '</div>';
    feedback.textContent = 'Sem foto cadastrada para ' + variant.colorName.toLowerCase() + ' ainda.';
  }
}

function renderSwatches(product) {
  swatchRow.innerHTML = '';
  product.variants.forEach(v => {
    const el = document.createElement('div');
    el.className = 'swatch' + (v.id === currentVariantId ? ' active' : '') + (v.image ? ' has-photo' : '');
    el.style.background = v.hex;
    el.title = v.colorName + (v.image ? '' : ' (foto em breve)');
    el.addEventListener('click', () => {
      currentVariantId = v.id;
      document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
      el.classList.add('active');
      renderVariant(product, v);

      // Ao trocar de cor, os tamanhos disponíveis mudam completamente —
      // cada cor tem sua própria lista, digitada no admin.
      const sizes = availableSizesFor(v);
      if (!currentSize || !sizes.includes(currentSize)) {
        currentSize = sizes[0] || null;
      }
      renderSizes(v);
    });
    swatchRow.appendChild(el);
  });
}

function renderSizes(variant) {
  sizeRow.innerHTML = '';
  const sizeHintEl = document.getElementById('sizeHint');
  const sizes = availableSizesFor(variant);

  if (sizes.length === 0) {
    if (sizeHintEl) {
      sizeHintEl.textContent = 'Nenhum tamanho cadastrado para esta cor ainda.';
      sizeHintEl.style.display = 'block';
    }
    document.getElementById('sizeName').textContent = '—';
    updateAddButtonState();
    return;
  }

  if (sizeHintEl) sizeHintEl.style.display = 'none';

  sizes.forEach((s) => {
    const btn = document.createElement('button');
    btn.className = 'size-btn' + (s === currentSize ? ' active' : '');
    btn.textContent = s;
    btn.addEventListener('click', () => {
      currentSize = s;
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('sizeName').textContent = s;
      updateAddButtonState();
    });
    sizeRow.appendChild(btn);
  });

  document.getElementById('sizeName').textContent = currentSize || '—';
  updateAddButtonState();
}

function updateAddButtonState() {
  const addBtn = document.getElementById('addBtn');
  if (!addBtn) return;
  addBtn.disabled = !currentSize;
}

function renderAll() {
  const product = currentProduct();
  renderProductPicker();

  if (!product) {
    document.getElementById('prodName').textContent = 'Nenhuma peça cadastrada';
    document.getElementById('lineName').textContent = '—';
    photoWrap.innerHTML = '<div class="placeholder"><strong>Catálogo vazio</strong><span>Adicione uma peça pelo modo administrador.</span></div>';
    swatchRow.innerHTML = '';
    sizeRow.innerHTML = '';
    document.getElementById('prodTitle').textContent = '—';
    document.getElementById('prodDesc').textContent = '';
    document.getElementById('refEyebrow').textContent = 'Mostruário';
    document.getElementById('refSpec').textContent = '—';
    document.getElementById('lineSpec').textContent = '—';
    document.getElementById('priceValue').textContent = 'R$ 0,00';
    document.getElementById('installmentValue').textContent = '';
    updateAddButtonState();
    return;
  }

  if (!currentVariantId || !product.variants.find(v => v.id === currentVariantId)) {
    currentVariantId = product.variants[0] ? product.variants[0].id : null;
  }

  const variant = product.variants.find(v => v.id === currentVariantId) || null;
  const sizesForVariant = availableSizesFor(variant);

  if (!currentSize || !sizesForVariant.includes(currentSize)) {
    currentSize = sizesForVariant[0] || null;
  }

  document.getElementById('prodName').textContent = product.name;
  document.getElementById('lineName').textContent = product.line;
  document.getElementById('prodTitle').textContent = product.name;
  document.getElementById('prodDesc').textContent = product.description;
  document.getElementById('refEyebrow').textContent = 'Ref. ' + product.ref + ' — Mostruário';
  document.getElementById('refSpec').textContent = product.ref;
  document.getElementById('lineSpec').textContent = product.line;
  document.getElementById('sizeName').textContent = currentSize || '—';
  document.getElementById('priceValue').textContent = formatBRL(product.price);
  document.getElementById('installmentValue').textContent = 'ou 2x de ' + formatBRL(product.price / 2);

  renderSwatches(product);
  renderSizes(variant);

  if (variant) renderVariant(product, variant);
}

document.getElementById('addBtn').addEventListener('click', () => {
  const product = currentProduct();
  if (!product || !currentSize) return;
  const variant = product.variants.find(v => v.id === currentVariantId);
  feedback.textContent = 'Adicionado: ' + product.name + ' — ' + (variant ? variant.colorName : '') + ' — Tam. ' + currentSize + '.';
});

async function refreshCatalog() {
  catalog = await loadCatalog();
  if (!currentProductId && catalog.products[0]) {
    currentProductId = catalog.products[0].id;
  }
  renderAll();
}

// carrega ao abrir, e depois fica checando por atualizações do admin
refreshCatalog();
setInterval(refreshCatalog, 15000);