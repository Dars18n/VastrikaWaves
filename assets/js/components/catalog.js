/* Filterable product grid used by the home page ("Curated Edit") and the shop page.
 * VW.mountCatalog({ withUrlParams, extraFilters }) wires chips, sort, search and the grid. */
(function () {
  'use strict';
  const VW = window.VW;
  const { $, $$ } = VW;

  VW.mountCatalog = function ({ withUrlParams = false, limit = 0 } = {}) {
    const state = { weave: 'All', occasion: 'All', price: 'All', sort: 'featured', q: '' };
    const PRICE_BANDS = { 'under-10000': [0, 10000], '10000-20000': [10000, 20000], 'above-20000': [20000, Infinity] };

    if (withUrlParams) {
      const p = new URLSearchParams(location.search);
      state.weave = p.get('weave') || 'All';
      state.occasion = p.get('occasion') || 'All';
      state.q = p.get('q') || '';
      state.price = p.get('price') || 'All';
      $$('[data-search-input]').forEach(i => (i.value = state.q));
    }

    function list() {
      const q = state.q.trim().toLowerCase();
      const out = VW.SAREES.filter(s => {
        if (state.weave !== 'All' && s.weave !== state.weave) return false;
        if (state.occasion !== 'All' && s.occasion !== state.occasion) return false;
        if (state.price !== 'All') { const [lo, hi] = PRICE_BANDS[state.price] || [0, Infinity]; if (s.price < lo || s.price >= hi) return false; }
        const hay = [s.name, s.weave, s.subtitle, s.occasion, s.badge].join(' ').toLowerCase();
        return !q || q.split(/\s+/).every(w => hay.includes(w));
      });
      if (state.sort === 'price-asc') out.sort((a, b) => a.price - b.price);
      if (state.sort === 'price-desc') out.sort((a, b) => b.price - a.price);
      if (state.sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name));
      return limit ? out.slice(0, limit) : out;
    }

    function render() {
      const grid = $('#product-grid'), empty = $('#empty-state');
      const items = list();
      const count = $('#result-count');
      if (count) count.textContent = `${items.length} saree${items.length === 1 ? '' : 's'}`;
      empty.classList.toggle('hidden', items.length > 0);
      grid.classList.toggle('hidden', items.length === 0);
      grid.innerHTML = items.map(VW.cardHTML).join('');
      $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === state.weave)));
      $$('[data-occasion]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.occasion === state.occasion)));
      const sel = $('#sort-select'); if (sel) sel.value = state.sort;
      const pr = $('#price-select'); if (pr) pr.value = state.price;
      VW.fixBrokenImages(grid);
      if (withUrlParams) {
        const p = new URLSearchParams();
        if (state.weave !== 'All') p.set('weave', state.weave);
        if (state.occasion !== 'All') p.set('occasion', state.occasion);
        if (state.price !== 'All') p.set('price', state.price);
        if (state.q) p.set('q', state.q);
        history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
      }
    }

    $$('[data-filter]').forEach(b => b.addEventListener('click', () => { state.weave = b.dataset.filter; render(); }));
    $$('[data-occasion]').forEach(b => b.addEventListener('click', () => { state.occasion = b.dataset.occasion; render(); }));
    const sort = $('#sort-select'); if (sort) sort.addEventListener('change', e => { state.sort = e.target.value; render(); });
    const price = $('#price-select'); if (price) price.addEventListener('change', e => { state.price = e.target.value; render(); });
    const reset = $('#reset-filters-btn');
    if (reset) reset.addEventListener('click', () => { Object.assign(state, { weave: 'All', occasion: 'All', price: 'All', q: '' }); $$('[data-search-input]').forEach(i => (i.value = '')); render(); });
    VW.onSearch = v => { state.q = v; render(); };
    VW.onChange(render);
    render();
  };
})();
