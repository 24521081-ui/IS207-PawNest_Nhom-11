'use strict';

(() => {
    const root = document.querySelector('.desktop-overview');
    if (!root || source.admin.preview) return;
    const {day, clock, instant, icon, readSummary, notificationLink} = DesktopApp;
    const endpoint = 'api/dich-vu-dat-lich.php';
    const branch = source.reception.branchCode;
    const chart = root.querySelector('[data-overview-chart]');
    const activity = root.querySelector('[data-overview-activity]');
    const status = root.querySelector('[data-overview-status]');
    const retry = root.querySelector('[data-overview-retry]');
    const values = new Map([...root.querySelectorAll('[data-overview-value]')].map(node => [node.dataset.overviewValue, node]));
    const format = new Intl.NumberFormat('vi-VN', {maximumFractionDigits: 2});
    const panelHost = document.createElement('div');
    panelHost.id = 'reception-booking-panel';
    root.after(panelHost);
    const taskHost = document.createElement('div');
    taskHost.id = 'reception-overview-task';
    root.after(taskHost);
    let selectedEvent = null;
    let taskOpener = null;
    function closeTask() {
        taskHost.replaceChildren();
        selectActivity(null);
        taskOpener?.focus({preventScroll:true});
        taskOpener = null;
    }
    function selectActivity(key) {
        selectedEvent = key;
        for (const button of activity.querySelectorAll('[data-overview-event]')) {
            button.setAttribute('aria-pressed', String(button.dataset.overviewEvent === key));
        }
    }
    const bookingPanel = ReceptionCalendar.mount(panelHost, {
        panelOnly:true, loadState:'ready',
        onClose:()=>selectActivity(null),
        onSelectBooking:async id=>ReceptionLive.detailBooking(await ReceptionLive.loadDetail(id)),
        onOptions:ReceptionLive.groomingOptions,
        onReschedule:async (id,slot,requestId)=>{
            const message=await ReceptionLive.rescheduleGrooming(id,slot,requestId);
            void load();
            return message;
        },
        onAction:async (action,id,fields)=>{
            const message=await ReceptionLive.writeAction(action,id,fields);
            void load();
            return message;
        },
    });
    activity.addEventListener('click', event=>{
        const trigger=event.target.closest('[data-overview-booking]');
        if (!trigger) return;
        const key = trigger.dataset.overviewEvent;
        if (key === selectedEvent) {
            if (taskOpener) closeTask();
            else bookingPanel.close();
            return;
        }
        if (taskOpener) closeTask();
        if (trigger.dataset.overviewTask) {
            if (selectedEvent) bookingPanel.close();
            selectActivity(key);
            taskOpener = trigger;
            void ReceptionAssignment.showTask(taskHost,trigger.dataset.taskDay,trigger.dataset.overviewTask,closeTask);
            return;
        }
        selectActivity(key);
        bookingPanel.openBooking(trigger.dataset.overviewBooking,trigger);
    });
    document.addEventListener('keydown',event=>{ if (event.key==='Escape' && taskOpener) closeTask(); });
    const counts = rows => new Set(rows.flatMap(row => row.Thu_Cung.map(pet => pet.Ma_TC))).size;
    const kind = row => ({spa: 'Grooming', 'luu-tru': 'Lưu trú', 'ket-hop': 'Kết hợp'}[row?.Hinh_Thuc] ?? '');
    const readyToReceive = row => row.Trang_Thai === 'Đã Xác Nhận';
    const setValue = (key, value) => { values.get(key).textContent = format.format(value); };
    async function read(action, query = {}) {
        return (await P.api(endpoint + '?' + new URLSearchParams({action, ...query}))).data;
    }
    function scoped(rows) {
        if (!Array.isArray(rows) || rows.some(row => row.Ma_CN !== branch)) throw Error('Phản hồi chi nhánh không hợp lệ.');
        return rows;
    }
    async function allBookings(filter) {
        const rows = new Map();
        let page = 1;
        let pages;
        do {
            const result = await read('danh-sach', {page, page_size: 100, ...filter});
            pages = result.pagination?.total_pages;
            if (!Number.isInteger(pages) || pages < 0) throw Error('Phân trang lịch hẹn không hợp lệ.');
            for (const row of scoped(result.items)) rows.set(row.Ma_DL, row);
            page++;
        } while (page <= pages);
        return [...rows.values()];
    }
    async function bookingDetails(ids) {
        const details = new Map();
        const failed = new Set();
        for (let offset = 0; offset < ids.length; offset += 4) {
            await Promise.all(ids.slice(offset, offset + 4).map(async id => {
                try {
                    const item = await read('chi-tiet', {id});
                    if (item.Dat_Lich?.Ma_DL !== id || item.Dat_Lich?.Ma_CN !== branch) throw Error();
                    details.set(id, item);
                } catch {
                    failed.add(id);
                }
            }));
        }
        return {details, failed};
    }
    function renderServing(active, details) {
        const pets = DesktopApp.servingPets(active.map(row => details.get(row.Ma_DL)));
        const groups = {grooming: 0, stay: 0, combined: 0};
        for (const pet of pets) groups[pet.group]++;
        setValue('serving', pets.length);
        for (const [key, value] of Object.entries(groups)) {
            setValue(key, value);
            root.querySelector(`[data-overview-segment="${key}"]`).style.width = (pets.length ? value / pets.length * 100 : 0) + '%';
        }
    }
    function renderRooms(rows) {
        const totals = {ready: 0, occupied: 0, cleaning: 0, other: 0};
        for (const room of new Map(rows.map(row => [row.Ma_Phong, row])).values()) {
            const occupied = room.Lich.some(stay => stay.Trang_Thai === 'Đang Lưu Trú'
                || (stay.Nhan_Phong_Thuc_Te && !stay.Tra_Phong_Thuc_Te));
            const status = occupied ? 'occupied' : ({'Sẵn Sàng': 'ready', 'Đang Vệ Sinh': 'cleaning'}[room.Trang_Thai] ?? 'other');
            totals[status]++;
        }
        const total = Object.values(totals).reduce((sum, value) => sum + value, 0);
        setValue('rooms', total);
        let offset = 0;
        for (const [key, value] of Object.entries(totals)) {
            const portion = total ? value / total * 100 : 0;
            const segment = root.querySelector(`[data-room-segment="${key}"]`);
            segment.setAttribute('stroke-dasharray', `${portion} ${100 - portion}`);
            segment.setAttribute('stroke-dashoffset', String(-offset));
            setValue(key, value);
            offset += portion;
        }
        values.get('other').closest('a').hidden = totals.other === 0;
    }
    function renderSchedule(rows, now) {
        const groups = new Map();
        const minutes = value => Number(value.slice(0,2))*60+Number(value.slice(3));
        const {open,close} = source.reception.hours;
        for (const row of rows) {
            if (!readyToReceive(row) && row.Trang_Thai !== 'Đang Thực Hiện') continue;
            for (const [series, stamp] of [['receive', row.Gio_Giao], ['handover', row.Gio_Nhan]]) {
                if (series === 'receive' && !readyToReceive(row)) continue;
                const at = instant(stamp);
                if (!at || !(at >= now) || row.Thu_Cung.length === 0) continue;
                const minute = ReceptionCalendar.operatingMinute(at,series);
                if (minute<minutes(open) || minute>=minutes(close)) continue;
                const hour = String(Math.floor(minute/60)).padStart(2,'0');
                const date = day.format(at);
                const key = date + 'T' + hour;
                if (!groups.has(key)) groups.set(key, {date, hour, receive: new Set(), handover: new Set()});
                for (const pet of row.Thu_Cung) groups.get(key)[series].add(pet.Ma_TC);
            }
        }
        const slots = [...groups.keys()].sort().slice(0, 4).map(key => groups.get(key));
        chart.replaceChildren();
        if (!slots.length) {
            const empty = document.createElement('p');
            empty.textContent = 'Chưa có lịch trình sắp tới.';
            chart.append(empty);
            return;
        }
        const maximum = Math.max(...slots.flatMap(slot => [slot.receive.size, slot.handover.size]));
        const step = Math.max(1, Math.ceil(maximum / 4));
        const limit = step * 4;
        const ticks = document.createElement('div');
        const grid = document.createElement('div');
        const bars = document.createElement('div');
        const labels = document.createElement('div');
        ticks.className = 'overview-chart-ticks';
        grid.className = 'overview-chart-grid';
        bars.className = 'overview-chart-series';
        labels.className = 'overview-chart-labels';
        for (let value = 0; value <= limit; value += step) {
            const tick = document.createElement('span');
            const line = document.createElement('i');
            tick.className = 'overview-chart-tick';
            line.className = 'overview-chart-line';
            tick.textContent = value;
            tick.style.bottom = line.style.bottom = (value / limit * 100) + '%';
            ticks.append(tick);
            grid.append(line);
        }
        for (const slot of slots) {
            const hour = slot.hour + ':00';
            const params = {date: slot.date, slot: hour, view: 'list', upcoming: '1'};
            const group = document.createElement('div');
            const label = document.createElement('a');
            group.className = 'overview-chart-slot';
            label.href = P.url('le-tan-lich-dat', params);
            label.textContent = hour;
            if (slot.date !== day.format(now)) {
                const date = document.createElement('small');
                date.textContent = slot.date.slice(8) + '/' + slot.date.slice(5, 7);
                label.append(date);
            }
            for (const [series, title] of [['receive', 'Tiếp nhận'], ['handover', 'Bàn giao']]) {
                const count = slot[series].size;
                const bar = document.createElement(count ? 'a' : 'span');
                const number = document.createElement('span');
                bar.className = 'overview-chart-bar';
                bar.dataset.series = series;
                bar.style.height = (count / limit * 100) + '%';
                bar.title = `${hour} · ${title} · ${count} thú cưng`;
                if (count) {
                    bar.href = P.url('le-tan-lich-dat', {...params, queue: series});
                    bar.setAttribute('aria-label', bar.title);
                }
                number.textContent = count;
                bar.append(number);
                group.append(bar);
            }
            bars.append(group);
            labels.append(label);
        }
        chart.append(ticks, grid, bars, labels);
    }
    function renderActivity(bookings, notes, details, now) {
        const labels = {
            'lich-moi': ['calendar','Lịch hẹn mới'],
            'dat-coc': ['payment','Khách đã đặt cọc'],
            'thanh-toan': ['payment','Đã thanh toán'],
            'nhan-phong': ['receive','Nhận phòng lưu trú'],
            'tiep-nhan': ['receive','Đã tiếp nhận'],
            'tra-phong': ['handover','Trả phòng lưu trú'],
            'bat-dau-grooming': ['receive','Bắt đầu Grooming'],
            'hoan-thanh-grooming': ['check','Hoàn thành Grooming'],
            'hoan-thanh-ve-sinh': ['check','Hoàn thành dọn phòng'],
            'ban-giao': ['handover','Đã bàn giao thú cưng'],
        };
        const events = bookings.map(event => {
            const detail = details.get(event.Ma_DL);
            const [type, label] = labels[event.Loai];
            const room = detail?.Phong.find(line => line.Ma_CT_DP === event.Ma_Nguon);
            const service = detail?.Chi_Tiet.find(line => line.Ma_CT_DV === event.Ma_Nguon);
            const row = detail && {
                Khach_Hang: detail.Khach_Hang,
                Thu_Cung: ['tiep-nhan','ban-giao'].includes(event.Loai)
                    ? detail.Ho_So_Thu_Cung.filter(pet=>detail.Chi_Tiet.some(line=>line.Ma_TC===pet.Ma_TC && line.Trang_Thai!=='Đã Hủy')
                        || detail.Phong.some(room=>room.Trang_Thai!=='Đã Hủy' && room.Thu_Cung.some(item=>item.Ma_TC===pet.Ma_TC)))
                    : detail.Ho_So_Thu_Cung,
                Hinh_Thuc: detail.Phong.length ? (detail.Chi_Tiet.length ? 'ket-hop' : 'luu-tru') : 'spa',
            };
            const taskId = event.Ngay_Cong_Viec && (event.Loai==='hoan-thanh-ve-sinh'?'cleaning:':'grooming:')+event.Ma_Nguon;
            return {type, label, row, taskId, taskDay:event.Ngay_Cong_Viec, pets: room?.Thu_Cung ?? (service ? [service] : undefined),
                time: event.Thoi_Diem, ref: event.Ma_Nguon, bookingId: event.Ma_DL};
        });
        for (const note of notes) {
            const href = notificationLink(note);
            if (!href || !note.Ma_DH) continue;
            events.push({type:'orders', label:note.Noi_Dung, time:note.Thoi_Diem, href});
        }
        const scroll=activity.scrollTop;
        activity.replaceChildren();
        const unique = new Set();
        const sorted = events.filter(event => +instant(event.time) > 0 && instant(event.time) <= now)
            .sort((a, b) => instant(b.time) - instant(a.time));
        for (const event of sorted) {
            const key = JSON.stringify([event.bookingId || event.href, event.label, event.time, event.ref]);
            if (unique.has(key)) continue;
            unique.add(key);
            const li = document.createElement('li');
            const link = document.createElement(event.bookingId ? 'button' : 'a');
            const copy = document.createElement('span');
            const title = document.createElement('strong');
            const when = document.createElement('time');
            const at = instant(event.time);
            li.dataset.event = event.type;
            if (event.bookingId) {
                link.type='button';
                link.dataset.overviewBooking=event.bookingId;
                link.dataset.overviewEvent=key;
                if (event.taskId) {
                    link.dataset.overviewTask=event.taskId;
                    link.dataset.taskDay=event.taskDay;
                }
                link.setAttribute('aria-pressed', String(key === selectedEvent));
            } else link.href = event.href;
            title.textContent = event.label;
            copy.append(title);
            if (event.row) {
                copy.append(document.createTextNode(event.row.Khach_Hang?.Ho_Ten ?? ''));
                const metadata = document.createElement('small');
                metadata.textContent = [kind(event.row), ...(event.pets ?? event.row.Thu_Cung).map(pet => pet.Ten_TC)].filter(Boolean).join(' · ');
                copy.append(metadata);
            }
            when.dateTime = at.toISOString();
            when.textContent = day.format(at) === day.format(now) ? clock.format(at)
                : day.format(at).slice(5).split('-').reverse().join('/') + ' ' + clock.format(at);
            link.append(icon(event.type), copy, when);
            li.append(link);
            activity.append(li);
            if (activity.childElementCount === 8) break;
        }
        if (!activity.childElementCount) {
            const empty = document.createElement('li');
            empty.textContent = 'Chưa có hoạt động.';
            activity.append(empty);
        }
        activity.scrollTop=scroll;
    }
    let loading = false;
    async function load() {
        if (loading) return;
        loading = true;
        root.setAttribute('aria-busy', 'true');
        retry.hidden = true;
        status.textContent = 'Đang tải dữ liệu…';
        const now = new Date();
        const today = day.format(now);
        const limit = day.format(+now + 7 * 86400000);
        try {
            const [scheduled, active, roomData, cash, latest, summary, events] = await Promise.all([
                allBookings({ngay: 'dich-vu', tu_ngay: today, den_ngay: limit}),
                allBookings({nhom: 'dang-lam'}),
                read('phong'),
                read('danh-sach', {ngay: 'giao-dich', tu_ngay: today, den_ngay: today, page: 1, page_size: 8}),
                read('danh-sach', {page: 1, page_size: 20}),
                readSummary(),
                read('hoat-dong-le-tan'),
            ]);
            const rooms = scoped(roomData);
            const transactions = scoped(cash.items);
            const latestRows = scoped(latest.items);
            const cents = amount => {
                if (!/^\d+(?:\.\d{1,2})?$/.test(String(amount))) throw Error('Số tiền backend không hợp lệ.');
                const [whole, fraction = ''] = String(amount).split('.');
                return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
            };
            const money = cash.Tong_Giao_Dich;
            setValue('cash', Number(cents(money.Coc) + cents(money.Con_Lai) - cents(money.Hoan)) / 100);
            setValue('receive', counts(scheduled.filter(row => readyToReceive(row) && instant(row.Gio_Giao) && day.format(instant(row.Gio_Giao)) === today)));
            setValue('handover', counts(scheduled.filter(row => DesktopApp.readyForHandover(row) && instant(row.Gio_Nhan) && day.format(instant(row.Gio_Nhan)) === today)));
            renderRooms(rooms);
            renderSchedule(scheduled, now);
            const recentIds = [...new Set([...active, ...events].map(row => row.Ma_DL))];
            const {details, failed} = await bookingDetails(recentIds);
            if (!active.some(row => failed.has(row.Ma_DL))) renderServing(active, details);
            else {
                for (const key of ['serving','grooming','stay','combined']) values.get(key).textContent = '—';
                for (const segment of root.querySelectorAll('[data-overview-segment]')) segment.style.width = '0';
            }
            const metadata = [...new Map([...scheduled, ...active, ...transactions, ...latestRows].map(row => [row.Ma_DL, row])).values()];
            DesktopApp.setBookingMetadata(metadata);
            renderActivity(events, summary.Thong_Bao, details, new Date());
            status.textContent = failed.size ? 'Một số chi tiết dịch vụ chưa tải được.' : '';
            retry.hidden = !failed.size;
        } catch {
            status.textContent = 'Không tải được dữ liệu tổng quan.';
            retry.hidden = false;
        } finally {
            loading = false;
            root.setAttribute('aria-busy', 'false');
        }
    }
    window.VT06Shared?.bindChartTitles(chart, '.overview-chart-bar');
    retry.onclick = load;
    load();
})();
