'use strict';

(() => {
    const shell = document.querySelector('.staff-shell');
    const sidebar = document.getElementById('staff-sidebar');
    const show = document.getElementById('staff-menu-toggle');
    const hide = document.getElementById('staff-menu-close');
    const backdrop = document.getElementById('staff-sidebar-backdrop');
    const desktop = matchMedia('(min-width: 901px)');
    let collapsed = false;

    function render(open) {
        shell.classList.toggle('is-collapsed', desktop.matches && !open);
        sidebar.classList.toggle('is-open', !desktop.matches && open);
        backdrop.hidden = desktop.matches || !open;
        show.closest('.staff-main-column').inert = !backdrop.hidden;
        show.setAttribute('aria-expanded', String(open));
        if (!open) sidebar.querySelectorAll('details[open]').forEach(panel => panel.open = false);
    }

    function toggle(open) {
        if (desktop.matches) collapsed = !open;
        render(open);
        (open ? hide : show).focus({preventScroll: true});
    }

    show.addEventListener('click', () => toggle(true));
    hide.addEventListener('click', () => toggle(false));
    backdrop.addEventListener('click', () => toggle(false));
    sidebar.addEventListener('click', event => {
        if (!backdrop.hidden && event.target.closest('a, [data-staff-profile], .counter-bell')) toggle(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const panel = sidebar.querySelector('details[open]');
        if (panel) {
            panel.open = false;
            panel.querySelector('summary').focus();
        } else if (!backdrop.hidden) toggle(false);
    }, true);
    desktop.addEventListener('change', () => render(desktop.matches && !collapsed));
    render(desktop.matches);
})();
