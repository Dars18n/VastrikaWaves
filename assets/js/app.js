/* Vastrika Waves storefront logic: catalog grid, filters, search, sort,
 * wishlist, bag (saved in the browser), quick view, checkout. */
(function () {
  'use strict';

  const SAREES = window.SAREES || [];
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const byId = id => SAREES.find(s => s.id === id);

  // ---------- Storage ----------
  const store = {
    get(key, fallback) {
      try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
    },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ } },
  };

  // ---------- State ----------
  let activeFilter = 'All';
  let searchQuery = '';
  let sortBy = 'featured';
  const wishlist = new Set(store.get('vw-wishlist', []).filter(byId));
  // bag holds { id, qty } only, so price/name changes in products.js always apply
  let bag = store.get('vw-bag', []).filter(i => byId(i.id) && i.qty > 0);

  const saveWishlist = () => store.set('vw-wishlist', [...wishlist]);
  const saveBag = () => store.set('vw-bag', bag);

  const formatINR = n => '₹' + n.toLocaleString('en-IN');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- Product grid ----------
  function filteredSarees() {
    const q = searchQuery.trim().toLowerCase();
    const list = SAREES.filter(s => {
      const matchesCat = activeFilter === 'All' || s.weave === activeFilter;
      const hay = [s.name, s.weave, s.subtitle, s.occasion, s.badge].join(' ').toLowerCase();
      return matchesCat && (!q || q.split(/\s+/).every(w => hay.includes(w)));
    });
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }

  function cardHTML(s) {
    const wished = wishlist.has(s.id);
    return `
      <article class="group flex h-full flex-col justify-between overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-sm sm:p-gutter-md gap-gutter-sm sm:gap-gutter-md transition-colors duration-state-change hover:border-brand-gold">
        <div class="flex flex-col gap-gutter-sm">
          <div class="relative overflow-hidden rounded-sm bg-light-surface-container">
            <button type="button" data-view="${s.id}" class="block w-full" aria-label="View details of ${esc(s.name)}">
              <img src="${esc(s.image)}" alt="${esc(s.name)}" loading="lazy" class="img-fallback h-56 sm:h-72 w-full object-cover transition-transform duration-surface-enter group-hover:scale-105" />
            </button>
            <span class="absolute top-2 left-2 rounded-full bg-light-surface-container-lowest/95 px-gutter-sm py-0.5 font-label text-label-sm text-light-primary border border-light-outline-variant">${esc(s.badge)}</span>
            <button type="button" data-wish="${s.id}" aria-pressed="${wished}" aria-label="${wished ? 'Remove' : 'Save'} ${esc(s.name)} ${wished ? 'from' : 'to'} wishlist" class="absolute top-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:border-brand-gold">
              <span class="material-symbols-outlined text-title-md" style="font-variation-settings: 'FILL' ${wished ? 1 : 0};" aria-hidden="true">favorite</span>
            </button>
          </div>
          <header class="flex flex-col gap-gutter-xs pt-gutter-xs">
            <h3 class="font-title text-label-lg sm:text-title-md text-light-on-surface"><button type="button" data-view="${s.id}" class="text-left hover:text-light-primary">${esc(s.name)}</button></h3>
            <p class="font-body text-body-sm text-light-on-surface-variant">${esc(s.subtitle)}</p>
          </header>
        </div>
        <div class="flex flex-col gap-gutter-sm">
          <div class="flex flex-wrap items-center justify-between gap-x-gutter-sm">
            <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${formatINR(s.price)}</span>
            <span class="font-label text-label-sm text-light-secondary">Ready to Ship</span>
          </div>
          <button type="button" data-add="${s.id}" class="w-full inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-primary px-gutter-sm sm:px-gutter-md py-gutter-sm text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">shopping_bag</span>
            <span class="font-label text-label-md sm:text-label-lg">Add to Bag</span>
          </button>
        </div>
      </article>`;
  }

  function renderGrid() {
    const grid = $('#product-grid');
    const empty = $('#empty-state');
    const list = filteredSarees();
    $('#result-count').textContent = `${list.length} saree${list.length === 1 ? '' : 's'}`;
    empty.classList.toggle('hidden', list.length > 0);
    grid.classList.toggle('hidden', list.length === 0);
    grid.innerHTML = list.map(cardHTML).join('');
  }

  function setFilter(weave) {
    activeFilter = weave;
    $$('.filter-chip').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === weave)));
    renderGrid();
  }

  function setSearch(value) {
    searchQuery = value;
    $$('[data-search-input]').forEach(i => { if (i.value !== value) i.value = value; });
    renderGrid();
  }

  function resetFilters() {
    setSearch('');
    setFilter('All');
  }

  // ---------- Wishlist ----------
  function toggleWishlist(id) {
    const s = byId(id);
    if (!s) return;
    if (wishlist.has(id)) { wishlist.delete(id); showToast('Removed from saved sarees'); }
    else { wishlist.add(id); showToast('Saved to your wishlist'); }
    saveWishlist();
    updateWishlistUI();
    renderGrid();
    if (currentProduct === id) syncModalWish();
  }

  function updateWishlistUI() {
    const badge = $('#wishlist-count');
    badge.textContent = wishlist.size;
    badge.classList.toggle('hidden', wishlist.size === 0);
    badge.classList.toggle('inline-flex', wishlist.size > 0);

    const list = $('#wishlist-items');
    if (wishlist.size === 0) {
      list.innerHTML = '<p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">No saved sarees yet. Tap the heart on any saree to keep it here.</p>';
      return;
    }
    list.innerHTML = [...wishlist].map(byId).map(s => `
      <div class="flex items-center gap-gutter-md rounded-md border border-light-outline-variant p-gutter-sm">
        <img src="${esc(s.image)}" alt="${esc(s.name)}" class="img-fallback h-20 w-16 rounded-sm object-cover" />
        <div class="flex-1 min-w-0 flex flex-col gap-gutter-xs">
          <span class="font-title text-title-md text-light-on-surface">${esc(s.name)}</span>
          <span class="font-mono text-mono-sm text-light-primary tabular-nums">${formatINR(s.price)}</span>
          <div class="flex items-center gap-gutter-sm pt-gutter-xs">
            <button type="button" data-add="${s.id}" class="rounded-full bg-light-primary px-gutter-md py-1 text-light-on-primary font-label text-label-md">Add to Bag</button>
            <button type="button" data-wish="${s.id}" class="font-label text-label-md text-light-on-surface-variant underline hover:text-light-primary">Remove</button>
          </div>
        </div>
      </div>`).join('');
  }

  // ---------- Bag ----------
  function addToBag(id, qty = 1) {
    const s = byId(id);
    if (!s) return;
    const existing = bag.find(i => i.id === id);
    if (existing) existing.qty += qty; else bag.push({ id, qty });
    saveBag();
    updateBagUI();
    showToast(`Added ${s.name} to Bag`);
  }

  function updateQty(id, delta) {
    const item = bag.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) bag = bag.filter(i => i.id !== id);
    saveBag();
    updateBagUI();
  }

  const bagTotal = () => bag.reduce((sum, i) => sum + byId(i.id).price * i.qty, 0);

  function updateBagUI() {
    const totalItems = bag.reduce((sum, i) => sum + i.qty, 0);
    $('#bag-count').textContent = totalItems;
    $('#bag-subtotal').textContent = formatINR(bagTotal());
    $('#checkout-btn').disabled = bag.length === 0;

    const list = $('#bag-items');
    if (bag.length === 0) {
      list.innerHTML = '<p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">Your bag is currently empty. Explore our handloom weaves to add a saree.</p>';
      return;
    }
    list.innerHTML = bag.map(item => {
      const s = byId(item.id);
      return `
        <div class="flex items-center gap-gutter-md rounded-md border border-light-outline-variant p-gutter-sm">
          <img src="${esc(s.image)}" alt="${esc(s.name)}" class="img-fallback h-20 w-16 rounded-sm object-cover" />
          <div class="flex-1 min-w-0 flex flex-col gap-gutter-xs">
            <span class="font-title text-title-md text-light-on-surface">${esc(s.name)}</span>
            <span class="font-mono text-mono-sm text-light-primary tabular-nums">${formatINR(s.price)}</span>
            <div class="flex items-center gap-gutter-sm pt-gutter-xs">
              <button type="button" data-qty="${s.id}" data-delta="-1" aria-label="Decrease quantity" class="h-7 w-7 rounded-full border border-light-outline-variant text-light-on-surface hover:border-light-primary">−</button>
              <span class="font-mono text-mono-sm tabular-nums" aria-label="Quantity">${item.qty}</span>
              <button type="button" data-qty="${s.id}" data-delta="1" aria-label="Increase quantity" class="h-7 w-7 rounded-full border border-light-outline-variant text-light-on-surface hover:border-light-primary">+</button>
              <button type="button" data-remove="${s.id}" class="ml-auto font-label text-label-md text-light-on-surface-variant underline hover:text-light-primary">Remove</button>
            </div>
          </div>
        </div>`;
    }).join('');
  }

  // ---------- Overlays (drawers + modals) ----------
  let lastFocus = null;
  function openOverlay(id) {
    $$('.overlay').forEach(o => { if (o.id !== id && o.id !== 'checkout-modal') o.classList.add('hidden'); });
    lastFocus = document.activeElement;
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    document.body.classList.add('no-scroll');
    const focusable = el.querySelector('[data-close]');
    if (focusable) focusable.focus();
  }
  function closeOverlay(el) {
    el.classList.add('hidden');
    if (!$$('.overlay').some(o => !o.classList.contains('hidden'))) document.body.classList.remove('no-scroll');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    if (el.id === 'product-modal') currentProduct = null;
  }

  // ---------- Quick view ----------
  let currentProduct = null;
  function openProduct(id) {
    const s = byId(id);
    if (!s) return;
    currentProduct = id;
    delete $('#pm-image').dataset.fallback;
    $('#pm-image').src = s.image;
    $('#pm-image').alt = s.name;
    $('#pm-badge').textContent = s.badge;
    $('#pm-name').textContent = s.name;
    $('#pm-subtitle').textContent = `${s.subtitle} · ${s.weave}`;
    $('#pm-price').textContent = formatINR(s.price);
    $('#pm-description').textContent = s.description || '';
    syncModalWish();
    openOverlay('product-modal');
  }
  function syncModalWish() {
    const wished = wishlist.has(currentProduct);
    const btn = $('#pm-wish');
    btn.setAttribute('aria-pressed', String(wished));
    btn.querySelector('span').style.fontVariationSettings = `'FILL' ${wished ? 1 : 0}`;
  }

  // ---------- Checkout ----------
  function openCheckout() {
    if (bag.length === 0) return;
    $('#checkout-total').textContent = formatINR(bagTotal());
    $('#checkout-form').classList.remove('hidden');
    $('#order-success').classList.add('hidden');
    $('#order-success').classList.remove('flex');
    $('#checkout-error').classList.add('hidden');
    openOverlay('checkout-modal');
  }

  function submitCheckout(e) {
    e.preventDefault();
    const form = e.target;
    let firstBad = null;
    $$('input, textarea', form).forEach(f => {
      if (f.type === 'radio') return;
      f.value = f.value.trim();
      const ok = f.checkValidity();
      f.closest('.field').classList.toggle('invalid', !ok);
      if (!ok && !firstBad) firstBad = f;
    });
    const err = $('#checkout-error');
    if (firstBad) {
      err.textContent = 'Please check the highlighted fields (10-digit mobile number, 6-digit PIN code).';
      err.classList.remove('hidden');
      firstBad.focus();
      return;
    }
    err.classList.add('hidden');

    const data = Object.fromEntries(new FormData(form));
    const order = {
      id: 'VW' + Date.now().toString().slice(-8),
      placedAt: new Date().toISOString(),
      customer: data,
      items: bag.map(i => ({ ...i, name: byId(i.id).name, price: byId(i.id).price })),
      total: bagTotal(),
    };
    // Orders are kept in this browser until a backend / payment gateway is connected.
    const orders = store.get('vw-orders', []);
    orders.push(order);
    store.set('vw-orders', orders);

    bag = [];
    saveBag();
    updateBagUI();
    form.reset();
    form.classList.add('hidden');
    $('#order-id').textContent = '#' + order.id;
    $('#order-success').classList.remove('hidden');
    $('#order-success').classList.add('flex');
    $('#bag-drawer').classList.add('hidden');
  }

  // ---------- Toast ----------
  let toastTimer;
  function showToast(msg) {
    const toast = $('#toast');
    $('#toast-msg').textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  // ---------- Events ----------
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-add],[data-wish],[data-view],[data-qty],[data-remove],[data-close],[data-nav-filter],[data-occasion-filter]');
    if (t) {
      if (t.dataset.add) return addToBag(t.dataset.add);
      if (t.dataset.wish) return toggleWishlist(t.dataset.wish);
      if (t.dataset.view) return openProduct(t.dataset.view);
      if (t.dataset.qty) return updateQty(t.dataset.qty, Number(t.dataset.delta));
      if (t.dataset.remove) return updateQty(t.dataset.remove, -Infinity);
      if (t.hasAttribute('data-close')) return closeOverlay(t.closest('.overlay'));
      const f = t.dataset.navFilter || t.dataset.occasionFilter;
      if (f) {
        setSearch('');
        setFilter(f);
        const menu = t.closest('.overlay');
        if (menu) closeOverlay(menu);
        return; // default anchor navigation scrolls to the grid
      }
    }
    // click on dark backdrop closes overlay
    if (e.target.classList.contains('overlay')) closeOverlay(e.target);
    // plain links inside the mobile menu close it
    const link = e.target.closest('#mobile-menu a');
    if (link) closeOverlay($('#mobile-menu'));
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = $$('.overlay').filter(o => !o.classList.contains('hidden')).pop();
    if (open) closeOverlay(open);
  });

  $$('.filter-chip').forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));
  $('#reset-filters-btn').addEventListener('click', resetFilters);
  $('#sort-select').addEventListener('change', e => { sortBy = e.target.value; renderGrid(); });

  $$('[data-search-input]').forEach(input => input.addEventListener('input', e => setSearch(e.target.value)));
  ['#header-search-form', '#mobile-search-form'].forEach(sel => $(sel).addEventListener('submit', e => {
    e.preventDefault();
    $('#curated-edit').scrollIntoView({ behavior: 'smooth' });
    document.activeElement.blur();
  }));

  $('#toggle-mobile-search').addEventListener('click', e => {
    const box = $('#mobile-search');
    const nowOpen = box.classList.toggle('hidden') === false;
    e.currentTarget.setAttribute('aria-expanded', String(nowOpen));
    if (nowOpen) $('#mobile-search-input').focus();
  });

  $('#open-menu-btn').addEventListener('click', () => openOverlay('mobile-menu'));
  $('#open-bag-btn').addEventListener('click', () => { updateBagUI(); openOverlay('bag-drawer'); });
  $('#wishlist-btn').addEventListener('click', () => { updateWishlistUI(); openOverlay('wishlist-drawer'); });
  $('#checkout-btn').addEventListener('click', openCheckout);
  $('#checkout-form').addEventListener('submit', submitCheckout);
  $('#checkout-form').addEventListener('input', e => { const f = e.target.closest('.field'); if (f) f.classList.remove('invalid'); });
  $('#pm-add').addEventListener('click', () => currentProduct && addToBag(currentProduct));
  $('#pm-wish').addEventListener('click', () => currentProduct && toggleWishlist(currentProduct));
  $('#book-styling-btn').addEventListener('click', () => showToast('Thank you! Our stylist will reach out to schedule your video call.'));

  $('#newsletter-form').addEventListener('submit', e => {
    e.preventDefault();
    e.target.reset();
    showToast('Thank you for subscribing to Vastrika Waves.');
  });

  $('#year').textContent = new Date().getFullYear();

  // ---------- Image fallback ----------
  // The reference design's photos are hosted on a private Google URL that only
  // loads when signed in. If any photo fails, show a branded placeholder instead.
  const PALETTES = [['#4D1219', '#C89D48'], ['#7B5802', '#FDCD73'], ['#002D30', '#C89D48'], ['#92484C', '#FFEDEC']];
  function placeholder(label) {
    const [bg, fg] = PALETTES[[...label].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTES.length];
    const text = esc(label.length > 34 ? label.slice(0, 32) + '…' : label);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
      <defs><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M20 4 L36 20 L20 36 L4 20 Z" fill="none" stroke="${fg}" stroke-opacity=".22" stroke-width="1.2"/>
        <circle cx="20" cy="20" r="2.2" fill="${fg}" fill-opacity=".35"/></pattern></defs>
      <rect width="400" height="500" fill="${bg}"/><rect width="400" height="500" fill="url(#p)"/>
      <rect x="0" y="430" width="400" height="10" fill="${fg}" fill-opacity=".55"/>
      <rect x="0" y="446" width="400" height="3" fill="${fg}" fill-opacity=".55"/>
      <text x="200" y="240" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="${fg}">Vastrika Waves</text>
      <text x="200" y="272" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="${fg}" fill-opacity=".85">${text}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  document.addEventListener('error', e => {
    const img = e.target;
    if (img.tagName !== 'IMG' || !img.classList.contains('img-fallback') || img.dataset.fallback) return;
    img.dataset.fallback = '1';
    img.src = placeholder((img.alt || 'Saree').split(' with ')[0]);
  }, true);
  // Images that failed before this script ran
  $$('img.img-fallback').forEach(img => { if (img.complete && img.naturalWidth === 0 && img.src) img.dispatchEvent(new Event('error')); });

  // ---------- Init ----------
  setFilter('All');
  updateBagUI();
  updateWishlistUI();
})();
