'use strict';

(() => {
    const clock = document.querySelector('.staff-clock');
    if (!clock) return;

    const date = clock.querySelector('.staff-clock-date');
    const time = clock.querySelector('time');
    const timeZone = 'Asia/Ho_Chi_Minh';
    const calendar = new Intl.DateTimeFormat('vi-VN', {
        timeZone, weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
    });
    const hours = new Intl.DateTimeFormat('vi-VN', {
        timeZone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit'
    });

    function updateClock() {
        const now = new Date();
        const label = calendar.format(now);
        if (date.textContent !== label) date.textContent = label;
        time.textContent = hours.format(now);
    }

    updateClock();
    clock.hidden = false;
    setInterval(updateClock, 1000);
    document.addEventListener('visibilitychange', updateClock);
})();
