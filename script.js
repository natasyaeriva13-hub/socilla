let cart = [];
let wishlist = [];
let currentCat = 'all';
let currentProduct = null;

function formatRupiah(n) {
  return 'Rp' + n.toLocaleString('id-ID');
}

function starsHtml(r) {
  const full = Math.floor(r);
  const half = r % 1 >= 0.5;
  let s = '';
  for (let i = 0; i < 5; i++) {
    if (i < full) s += '★';
    else if (i === full && half) s += '½';
    else s += '☆';
  }
  return s;
}

function filterCat(cat, el) {
  currentCat = cat;
  document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
  if (el) el.classList.add('active');
  document.getElementById('filterSearch').value = '';
  renderProducts();
}

function filterFromNav() {
  const val = document.getElementById('navSearchInput').value;
  document.getElementById('filterSearch').value = val;
  currentCat = 'all';
  document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
  document.querySelector('.cat-pill').classList.add('active');
  renderProducts();
}

function renderProducts() {
  const searchVal = (document.getElementById('filterSearch').value || document.getElementById('navSearchInput').value || '').toLowerCase();
  const sort = document.getElementById('sortSelect').value;

  let filtered = products.filter(p => {
    const catOk = currentCat === 'all' || p.category === currentCat;
    const searchOk = !searchVal || p.name.toLowerCase().includes(searchVal) || p.brand.toLowerCase().includes(searchVal);
    return catOk && searchOk;
  });

  if (sort === 'price_asc') filtered.sort((a,b) => a.price - b.price);
  else if (sort === 'price_desc') filtered.sort((a,b) => b.price - a.price);
  else if (sort === 'rating') filtered.sort((a,b) => b.rating - a.rating);
  else if (sort === 'discount') filtered.sort((a,b) => b.discount - a.discount);

  document.getElementById('productCount').textContent = filtered.length + ' Produk';

  const grid = document.getElementById('productsGrid');
  grid.innerHTML = filtered.map(p => {
    const inWish = wishlist.includes(p.id);
    const imgHtml = p.Image ? ('<img src="img/' + encodeURIComponent(p.Image) + '" alt="' + p.name.replace(/"/g,'') + '">') : ('<div class="product-img-placeholder">' + (p.emoji || '🖼️') + '</div>');
    return `
    <div class="product-card" onclick="openModal(${p.id})">
      <div class="product-img-wrap">
        ${imgHtml}
        ${p.discount ? `<span class="discount-tag">-${p.discount}%</span>` : ''}
        <button class="wishlist-btn ${inWish ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlist(${p.id}, this)" title="Wishlist">
          <svg width="15" height="15" fill="${inWish ? '#FF6B9D' : 'none'}" stroke="${inWish ? '#FF6B9D' : '#999'}" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        </button>
      </div>
      <div class="product-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name" title="${p.name}">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${starsHtml(p.rating)}</span>
          <span class="rating-count">(${p.reviews.toLocaleString('id-ID')})</span>
        </div>
        <div>
          <span class="product-price">${formatRupiah(p.price)}</span>
          ${p.origPrice ? `<span class="product-price-orig">${formatRupiah(p.origPrice)}</span>` : ''}
        </div>
        <button class="add-cart-btn" onclick="event.stopPropagation(); addToCart(${p.id})">+ Keranjang</button>
      </div>
    </div>`;
  }).join('');
}

function toggleWishlist(id, btn) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(x => x !== id);
    btn.classList.remove('active');
    btn.querySelector('svg').setAttribute('fill','none');
    btn.querySelector('svg').setAttribute('stroke','#999');
    showToast('Dihapus dari Wishlist');
  } else {
    wishlist.push(id);
    btn.classList.add('active');
    btn.querySelector('svg').setAttribute('fill','#FF6B9D');
    btn.querySelector('svg').setAttribute('stroke','#FF6B9D');
    showToast('❤️ Ditambahkan ke Wishlist!');
  }
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...p, qty: 1 });
  updateCartBadge();
  showToast('🛒 ' + p.name.slice(0,30) + '... ditambahkan!');
}

function updateCartBadge() {
  const total = cart.reduce((s,x) => s + x.qty, 0);
  document.getElementById('cartBadge').textContent = total;
}

function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('overlayBg').classList.add('open');
  renderCart();
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('overlayBg').classList.remove('open');
}

function renderCart() {
  const list = document.getElementById('cartItemsList');
  if (cart.length === 0) {
    list.innerHTML = '<div class="cart-empty">🛒<br><br>Keranjang masih kosong.<br>Yuk mulai belanja!</div>';
    document.getElementById('cartTotal').textContent = formatRupiah(0);
    return;
  }
  list.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-brand">${item.brand}</div>
        <div class="cart-item-name">${item.name.slice(0,40)}${item.name.length > 40 ? '...' : ''}</div>
        <div class="qty-ctrl">
          <button class="qty-btn" onclick="changeQty(${i}, -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${i}, 1)">+</button>
        </div>
      </div>
      <div style="text-align:right">
        <div class="cart-item-price">${formatRupiah(item.price * item.qty)}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${i})">🗑</button>
      </div>
    </div>
  `).join('');
  const total = cart.reduce((s,x) => s + x.price * x.qty, 0);
  document.getElementById('cartTotal').textContent = formatRupiah(total);
}

function changeQty(i, delta) {
  cart[i].qty += delta;
  if (cart[i].qty <= 0) cart.splice(i, 1);
  updateCartBadge();
  renderCart();
}

function removeFromCart(i) {
  cart.splice(i, 1);
  updateCartBadge();
  renderCart();
}

function checkout() {
  if (cart.length === 0) { showToast('Keranjang kosong!'); return; }
  showToast('✅ Pesanan berhasil! Terima kasih telah berbelanja 💜');
  cart = [];
  updateCartBadge();
  renderCart();
  setTimeout(closeCart, 1500);
}

function openModal(id) {
  currentProduct = products.find(p => p.id === id);
  const p = currentProduct;
  document.getElementById('modalEmoji').textContent = p.emoji;
  document.getElementById('modalBrand').textContent = p.brand;
  document.getElementById('modalName').textContent = p.name;
  document.getElementById('modalStars').textContent = starsHtml(p.rating);
  document.getElementById('modalRatingCount').textContent = '(' + p.reviews.toLocaleString('id-ID') + ' ulasan)';
  document.getElementById('modalPrice').textContent = formatRupiah(p.price);
  const origEl = document.getElementById('modalPriceOrig');
  const discEl = document.getElementById('modalDiscBadge');
  if (p.origPrice) {
    origEl.textContent = formatRupiah(p.origPrice);
    discEl.style.display = 'inline-block';
    discEl.textContent = '-' + p.discount + '%';
  } else {
    origEl.textContent = '';
    discEl.style.display = 'none';
  }
  const shadesEl = document.getElementById('shadeOptions');
  if (p.shades && p.shades.length > 0) {
    shadesEl.innerHTML = p.shades.map((c,i) => `<div class="shade-dot ${i===0?'active':''}" style="background:${c}" onclick="selectShade(this)" title="${c}"></div>`).join('');
    shadesEl.previousElementSibling.style.display = 'block';
  } else {
    shadesEl.innerHTML = '<span style="font-size:12px;color:var(--text-muted)">Satu ukuran tersedia</span>';
    shadesEl.previousElementSibling.style.display = 'none';
  }
  document.getElementById('modalDesc').textContent = p.desc;
  const thumbsEl = document.getElementById('modalThumbs');
  const firstThumb = p.Image ? ('<div class="modal-thumb active" onclick="selectThumb(this,\'img:' + encodeURIComponent(p.Image) + '\')"><img src="img/' + encodeURIComponent(p.Image) + '" alt="thumb" style="width:100%;height:100%;object-fit:cover;border-radius:6px;"></div>') : (`<div class="modal-thumb active" onclick="selectThumb(this,'${p.emoji || '🖼️'}')">${p.emoji || '🖼️'}</div>`);
  thumbsEl.innerHTML = firstThumb + [ '📦', '🔍' ].map((e,i) => `<div class="modal-thumb" onclick="selectThumb(this,'${e}')">${e}</div>`).join('');
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function selectShade(el) {
  document.querySelectorAll('.shade-dot').forEach(d => d.classList.remove('active'));
  el.classList.add('active');
}

function selectThumb(el, emoji) {
  document.querySelectorAll('.modal-thumb').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  const main = document.getElementById('modalEmoji');
  if (typeof emoji === 'string' && emoji.startsWith('img:')) {
    const fname = decodeURIComponent(emoji.slice(4));
    main.innerHTML = '<img src="img/' + encodeURIComponent(fname) + '" alt="' + (currentProduct ? currentProduct.name.replace(/"/g,'') : '') + '" style="max-width:100%;max-height:100%;object-fit:contain;border-radius:12px;">';
  } else {
    main.textContent = emoji;
  }
}

function closeModal(e) {
  if (!e || e.target === document.getElementById('modalOverlay')) {
    document.getElementById('modalOverlay').classList.remove('open');
    document.body.style.overflow = '';
    currentProduct = null;
  }
}

function addToCartModal() {
  if (!currentProduct) return;
  addToCart(currentProduct.id);
  closeModal();
}

function buyNowModal() {
  if (!currentProduct) return;
  addToCart(currentProduct.id);
  closeModal();
  setTimeout(() => openCart(), 200);
}

function toggleWishlistModal() {
  if (!currentProduct) return;
  const id = currentProduct.id;
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(x => x !== id);
    showToast('Dihapus dari Wishlist');
  } else {
    wishlist.push(id);
    showToast('❤️ Ditambahkan ke Wishlist!');
  }
  renderProducts();
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2200);
}

renderProducts();
