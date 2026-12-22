'use strict';
// The exact Calendar QA fixture from fe/my@1200da8, explicitly selected by the user.
document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('reception-calendar');
    if (!root) return;
    try {
        const response = await fetch('fixtures/reception-calendar.json');
        if (!response.ok) throw Error('Không tải được lịch mẫu.');
        const snapshot = await response.json();
        window.calendarPreview = ReceptionCalendar.mount(root, {
            snapshot, loadState: 'ready', now: () => new Date('2026-12-20T11:05:00+07:00')
        });
        const clock = document.getElementById('reception-clock');
        if (clock) clock.textContent = '11:05 · 20/12/2026';
    } catch (error) {
        ReceptionCalendar.mount(root, {loadState: 'error'}).update(null, {state: 'error', error: error.message});
    }
}, {once: true});
