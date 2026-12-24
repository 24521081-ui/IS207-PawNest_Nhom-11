'use strict';

(() => {
    const badge = document.querySelector('[data-account-upcoming]');
    if (!badge || source.role !== 'VT01') return;

    const updateBadge = async () => {
        try {
            const {data} = await fetchCustomerOverview();
            const count = Number(data.Nhom?.['sap-toi']);
            badge.hidden = !(count > 0);
            badge.textContent = count > 0 ? count : '';
            badge.setAttribute('aria-label', count > 0 ? count + ' lịch sắp tới' : '');
        } catch {
            badge.hidden = true;
        }
    };
    void updateBadge();
    window.addEventListener('pageshow', event => { if (event.persisted) void updateBadge(); });
})();
