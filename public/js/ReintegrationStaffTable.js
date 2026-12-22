const StaffTable = (() => {
    let nextId = 0;
    const supportsPopover = 'showPopover' in HTMLElement.prototype;

    function code(value, label = esc(value)) {
        return `<span class="staff-code" title="${esc(value)}">${label}</span>`;
    }

    function pets(value) {
        const names = (Array.isArray(value) ? value : String(value ?? '').split(/[,;·]/))
            .map(name => name.trim()).filter(Boolean);
        if (!names.length) return '—';
        return esc(names.slice(0, 2).join(', ')) + (names.length > 2 ? ` +${names.length - 2}` : '');
    }

    function actions(detail, ...options) {
        const items = options.join('');
        if (!supportsPopover) return detail + items;
        const id = `staff-options-${++nextId}`;
        return `<div class="staff-row-actions">${detail}${items ? `
            <button type="button" class="staff-more" popovertarget="${id}" aria-label="Thao tác" title="Thao tác">•••</button>
            <div class="staff-options" id="${id}" popover>${items}</div>` : ''}</div>`;
    }

    if (!supportsPopover) return { code, pets, actions };

    // The popover stays inside the row for delegated handlers, above the scrolling table.
    document.addEventListener('beforetoggle', event => {
        const menu = event.target;
        if (!menu.matches('.staff-options') || event.newState !== 'open') return;
        position(menu);
    }, true);
    function reposition() {
        const menu = document.querySelector('.staff-options:popover-open');
        if (menu) position(menu);
    }
    document.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);

    function position(menu) {
        const rect = menu.previousElementSibling.getBoundingClientRect();
        menu.style.right = Math.max(8, innerWidth - rect.right) + 'px';
        const below = innerHeight - rect.bottom >= Math.min(160, rect.top);
        menu.style.top = below ? rect.bottom + 4 + 'px' : 'auto';
        menu.style.bottom = below ? 'auto' : innerHeight - rect.top + 4 + 'px';
        menu.style.maxHeight = (below ? innerHeight - rect.bottom : rect.top) - 12 + 'px';
    }
    document.addEventListener('click', event => {
        event.target.closest('.staff-options:popover-open')?.hidePopover();
    }, true);

    return { code, pets, actions };
})();
