/* Wishlist page: pages/wishlist.html */
(function () {
  'use strict';
  const VW = window.VW;
  function render() {
    const ids = VW.wishlist.ids();
    VW.$('#wishlist-empty').classList.toggle('hidden', ids.length > 0);
    const grid = VW.$('#product-grid');
    grid.classList.toggle('hidden', ids.length === 0);
    grid.innerHTML = ids.map(VW.byId).map(VW.cardHTML).join('');
    VW.fixBrokenImages(grid);
  }
  render();
  VW.onChange(render);
})();
