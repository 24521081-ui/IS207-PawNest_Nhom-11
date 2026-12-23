'use strict';
// Adapt the existing VT03/VT04 content to the shared desktop shell; no business-data ownership.
(() => {
    const root = document.querySelector('.desktop-app');
    if (!root || !['VT03','VT04'].includes(source.role)) return;
    root.querySelectorAll('.desktop-nav a').forEach(link => link.addEventListener('click', () => {
        if (matchMedia('(max-width:760px)').matches && !document.getElementById('staff-sidebar-backdrop').hidden) {
            document.getElementById('desktop-sidebar-toggle').click();
        }
    }));
})();
