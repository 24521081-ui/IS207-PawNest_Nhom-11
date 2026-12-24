'use strict';

window.DesktopApp = (() => {
    const root = document.querySelector('.desktop-app');
    const {notificationApi, notificationRoutes, logoutApi} = source.desktop;
    const zone = 'Asia/Ho_Chi_Minh';
    const clock = new Intl.DateTimeFormat('en-GB', {timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
    const day = new Intl.DateTimeFormat('sv-SE', {timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit'});
    const date = new Intl.DateTimeFormat('en-GB', {timeZone: zone, day: '2-digit', month: '2-digit', year: 'numeric'});
    const instant = value => value && new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(value) ? value : value.replace(' ', 'T') + '+07:00');
    const icon = name => root.querySelector(`template[data-icon="${name}"]`).content.cloneNode(true);
    let summary;
    let pendingSummary;
    let summaryTime = 0;
    async function readSummary(refresh = false) {
        if (!notificationApi) throw Error('Chưa có nguồn thông báo được kết nối.');
        if (pendingSummary) return pendingSummary;
        if (summary && !refresh && Date.now() - summaryTime < 60000) return summary;
        const path=notificationApi+'?action=tong-quan';
        if(refresh)viewCache.clear('overview');
        pendingSummary = viewCache.read('overview',path,async()=>{
            const {data}=await P.api(path);
            if (!Array.isArray(data?.Thong_Bao)) throw Error('Không tải được thông báo.');
            return data;
        },true).then(data => {
            summary = data;
            summaryTime = Date.now();
            return data;
        }).finally(() => { pendingSummary = null; });
        return pendingSummary;
    }

    const sidebar = root.querySelector('#staff-sidebar');
    const sidebarToggle = root.querySelector('#desktop-sidebar-toggle');
    const backdrop = document.getElementById('staff-sidebar-backdrop');
    const mobile = matchMedia('(max-width: 760px)');
    const storageKey = 'pawnest.desktop.sidebar';
    let collapsed = false;
    try { collapsed = sessionStorage.getItem(storageKey) === 'collapsed'; } catch {}
    function applySidebar(open = false) {
        root.classList.toggle('is-collapsed', !mobile.matches && collapsed);
        sidebar.classList.toggle('is-open', mobile.matches && open);
        backdrop.hidden = !(mobile.matches && open);
        sidebarToggle.setAttribute('aria-expanded', String(mobile.matches ? open : !collapsed));
        sidebarToggle.setAttribute('aria-label', (mobile.matches ? !open : collapsed)
            ? 'Mở thanh điều hướng' : 'Thu gọn thanh điều hướng');
    }
    applySidebar();
    mobile.addEventListener('change', () => applySidebar());
    sidebarToggle.addEventListener('click', () => {
        if (mobile.matches) {
            applySidebar(!sidebar.classList.contains('is-open'));
        } else {
            collapsed = !collapsed;
            try { sessionStorage.setItem(storageKey, collapsed ? 'collapsed' : 'expanded'); } catch {}
            applySidebar();
        }
    });
    backdrop.addEventListener('click', () => applySidebar(), {capture: true});

    const time = root.querySelector('#desktop-clock');
    function updateClock() {
        const now = new Date();
        time.dateTime = now.toISOString();
        time.textContent = clock.format(now) + '\u2003' + date.format(now);
    }
    updateClock();
    let ticker = setInterval(updateClock, 1000 * 15);
    window.addEventListener('pagehide', () => clearInterval(ticker));
    window.addEventListener('pageshow', event => {
        if (event.persisted) {
            updateClock();
            ticker = setInterval(updateClock, 1000 * 15);
        }
    });

    let popover;
    let popoverTrigger;
    function closePopover(restoreFocus = false) {
        if (!popover) return;
        popover.hidden = true;
        popoverTrigger.setAttribute('aria-expanded', 'false');
        if (restoreFocus) popoverTrigger.focus();
        popover = popoverTrigger = null;
    }
    root.querySelectorAll('[data-desktop-toggle]').forEach(button => {
        button.addEventListener('click', () => {
            const next = document.getElementById(button.dataset.desktopToggle);
            if (popover === next) return closePopover();
            closePopover();
            popover = next;
            popoverTrigger = button;
            popover.hidden = false;
            button.setAttribute('aria-expanded', 'true');
            if (next.id === 'desktop-notifications') loadNotifications();
        });
    });
    root.querySelector('[data-desktop-close-popover]').onclick = () => closePopover(true);
    document.addEventListener('pointerdown', event => {
        if (popover && !popover.contains(event.target) && !popoverTrigger.contains(event.target)) closePopover();
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || root.querySelector('dialog[open]')) return;
        if (popover) {
            event.stopImmediatePropagation();
            closePopover(true);
        } else if (sidebar.classList.contains('is-open')) {
            applySidebar();
            sidebarToggle.focus();
        }
    }, true);

    root.querySelectorAll('[data-desktop-open]').forEach(button => {
        button.addEventListener('click', () => {
            const trigger = popoverTrigger;
            closePopover(true);
            const dialog = document.getElementById(button.dataset.desktopOpen);
            dialog.addEventListener('close', () => trigger?.focus(), {once: true});
            dialog.showModal();
        });
    });
    root.querySelectorAll('.desktop-drawer, .desktop-confirmation').forEach(dialog => {
        function closeDialog() {
            if (dialog.hasAttribute('data-closing') || dialog.querySelector('[aria-busy="true"]')) return;
            if (!dialog.classList.contains('desktop-drawer') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
                dialog.close();
                return;
            }
            dialog.setAttribute('data-closing', '');
            Promise.allSettled(dialog.getAnimations().map(animation => animation.finished)).then(() => {
                dialog.removeAttribute('data-closing');
                dialog.close();
            });
        }
        dialog.querySelector('[data-desktop-close]').onclick = closeDialog;
        dialog.addEventListener('cancel', event => {
            event.preventDefault();
            closeDialog();
        });
    });
    const logout = root.querySelector('[data-desktop-logout]');
    if (logout) logout.onclick = async () => {
        const errorMessage = root.querySelector('[data-desktop-logout-error]');
        errorMessage.hidden = true;
        logout.disabled = true;
        logout.setAttribute('aria-busy', 'true');
        try {
            await P.api(logoutApi, {method: 'POST'});
            location.assign(P.url('dang-nhap'));
        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.hidden = false;
            logout.disabled = false;
            logout.removeAttribute('aria-busy');
        }
    };

    const list = root.querySelector('[data-desktop-notification-list]');
    const message = root.querySelector('[data-desktop-notification-status]');
    const markAll = root.querySelector('[data-desktop-read-all]');
    const unreadCount = root.querySelector('[data-desktop-unread-count]');
    const dot = root.querySelector('[data-desktop-unread]');
    const filters = root.querySelectorAll('[data-desktop-filter]');
    let unreadOnly = false;
    let loading = false;
    let writing = false;
    let notificationError = '';
    const bookingMetadata = new Map();
    function setBookingMetadata(rows) {
        for (const row of rows) bookingMetadata.set(row.Ma_DL, row);
        if (popover?.id === 'desktop-notifications') renderNotifications();
    }
    function notificationLink(note) {
        const key = Object.keys(notificationRoutes).find(field => note[field]);
        return key ? P.url(notificationRoutes[key], {id: note[key]}) : null;
    }
    function servingPets(details) {
        const pets = new Map();
        for (const detail of details) {
            const record = (id, service, active) => {
                if (!id) return;
                const pet = pets.get(id) ?? {grooming: false, stay: false, active: false};
                pet[service] = true;
                pet.active ||= active;
                pets.set(id, pet);
            };
            for (const line of detail.Chi_Tiet) {
                if (line.Trang_Thai !== 'Đã Hủy') record(line.Ma_TC, 'grooming', line.Trang_Thai === 'Đang Thực Hiện');
            }
            for (const room of detail.Phong) {
                if (room.Trang_Thai === 'Đã Hủy') continue;
                for (const pet of room.Thu_Cung) record(pet.Ma_TC, 'stay', room.Trang_Thai === 'Đang Lưu Trú');
            }
        }
        return [...pets].filter(([,pet]) => pet.active)
            .map(([id,pet]) => ({id, group: pet.grooming && pet.stay ? 'combined' : pet.grooming ? 'grooming' : 'stay'}));
    }
    function readyForHandover(row) {
        return row.Trang_Thai === 'Đang Thực Hiện' && [true,1,'1'].includes(row.Da_Xong)
            && row.Hoa_Don?.Trang_Thai === 'Đã Phát Hành' && /^0(?:\.0{1,2})?$/.test(String(row.Chi_Phi?.Con_Lai));
    }
    function renderNotifications() {
        const notes = summary?.Thong_Bao ?? [];
        const count = notes.filter(note => !note.Da_Doc).length;
        dot.hidden = !count;
        unreadCount.textContent = summary ? `(${count})` : '';
        markAll.disabled = !count || writing || loading;
        filters.forEach(button => button.setAttribute('aria-pressed', String((button.dataset.desktopFilter === 'unread') === unreadOnly)));
        const focused = document.activeElement?.dataset.notification;
        const scroll = list.scrollTop;
        list.replaceChildren();
        for (const note of notes) {
            if (unreadOnly && note.Da_Doc) continue;
            const row = document.createElement('li');
            const href = notificationLink(note);
            if (!href) continue;
            const link = document.createElement('a');
            const copy = document.createElement('span');
            const timeLabel = document.createElement('small');
            const when = instant(note.Thoi_Diem);
            if (when && Number.isFinite(+when)) {
                const minutes = Math.max(0, Math.floor((Date.now() - when) / 60000));
                timeLabel.textContent = minutes === 0 ? 'Vừa xong' : minutes < 60 ? `${minutes} phút trước`
                    : day.format(when) === day.format(new Date()) ? clock.format(when) : date.format(when);
            }
            row.toggleAttribute('data-unread', !note.Da_Doc);
            link.href = href;
            link.dataset.notification = note.Ma_Thong_Bao;
            copy.textContent = note.Noi_Dung;
            const metadata = document.createElement('small');
            const booking = bookingMetadata.get(note.Ma_DL);
            const service = {spa:'Grooming','luu-tru':'Lưu trú','ket-hop':'Kết hợp'}[booking?.Hinh_Thuc];
            metadata.textContent = booking
                ? [booking.Khach_Hang?.Ho_Ten, service, ...booking.Thu_Cung.map(pet => pet.Ten_TC)].filter(Boolean).join(' · ')
                : (note.Ma_DL || note.Ma_DH);
            copy.append(metadata);
            if (!note.Da_Doc) {
                const marker = document.createElement('i');
                marker.className = 'desktop-unread';
                marker.setAttribute('aria-label', 'Chưa đọc');
                copy.append(marker);
            }
            link.append(icon(note.Ma_DH ? 'orders' : note.Noi_Dung.startsWith('Đã hoàn tất') ? 'handover' : 'calendar'), copy, timeLabel);
            link.addEventListener('click', async event => {
                if (note.Da_Doc || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (writing) return;
                writing = true;
                markAll.disabled = true;
                try {
                    await markRead(note);
                    closePopover();
                    location.assign(href);
                } catch (error) {
                    notificationError = error.message;
                } finally {
                    writing = false;
                    renderNotifications();
                }
            });
            row.append(link);
            list.append(row);
            if (focused === note.Ma_Thong_Bao) link.focus({preventScroll: true});
        }
        list.scrollTop = scroll;
        message.textContent = notificationError || (loading ? 'Đang tải thông báo…' : !list.childElementCount
            ? (unreadOnly ? 'Không có thông báo chưa đọc.' : 'Chưa có thông báo.') : '');
    }
    async function loadNotifications(refresh = false) {
        if (loading || writing) return;
        if (!notificationApi) {
            notificationError = source.desktop.notificationUnavailable || 'Chưa có nguồn thông báo được kết nối.';
            renderNotifications();
            return;
        }
        if (source.admin.preview) {
            notificationError = source.desktop.previewNotificationMessage || 'Thông báo khả dụng trong phiên làm việc của lễ tân.';
            renderNotifications();
            return;
        }
        loading = true;
        notificationError = '';
        renderNotifications();
        try {
            await readSummary(refresh);
        } catch (error) {
            notificationError = error.message;
        } finally {
            loading = false;
            renderNotifications();
        }
    }
    async function markRead(note) {
        await P.api(notificationApi + '?action=danh-dau-da-doc', {
            method: 'POST', body: {ma_thong_bao: note.Ma_Thong_Bao},
        });
        note.Da_Doc = true;
    }
    markAll.onclick = async () => {
        if (writing || !summary) return;
        writing = true;
        markAll.disabled = true;
        notificationError = '';
        try {
            for (const note of summary.Thong_Bao.filter(item => !item.Da_Doc)) await markRead(note);
        } catch (error) {
            notificationError = error.message;
        } finally {
            writing = false;
            renderNotifications();
            if (markAll.disabled) filters[unreadOnly ? 1 : 0].focus();
        }
    };
    filters.forEach(button => button.onclick = () => {
        unreadOnly = button.dataset.desktopFilter === 'unread';
        renderNotifications();
    });
    loadNotifications();

    return {clock, day, instant, icon, readSummary, notificationLink, servingPets, setBookingMetadata, readyForHandover};
})();
