'use strict';
// Lightweight shell init for #vt05-overview; live data is loaded by ReintegrationOverviewLive.js.
(() => {
    const root = document.getElementById('vt05-overview');
    if (!root) return;
    const menu = document.getElementById('staff-menu-toggle');
    if (menu && matchMedia('(min-width:761px)').matches) menu.setAttribute('aria-expanded', 'true');
})();
