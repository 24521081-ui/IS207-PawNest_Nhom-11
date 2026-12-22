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
    const bookingUrl = id => P.url('le-tan-chi-tiet-lich-dat', {id});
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
        for (const row of rows) {
            if (!readyToReceive(row) && row.Trang_Thai !== 'Đang Thực Hiện') continue;
            for (const [series, stamp] of [['receive', row.Gio_Giao], ['handover', row.Gio_Nhan]]) {
                if (series === 'receive' && !readyToReceive(row)) continue;
                const at = instant(stamp);
                if (!at || !(at >= now) || row.Thu_Cung.length === 0) continue;
                const hour = clock.format(at).slice(0, 2);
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
    function renderActivity(latest, notes, details, now, metadata) {
        const recent = new Map(metadata.map(row => [row.Ma_DL, row]));
        const events = [];
        for (const row of latest) {
            events.push({type: 'calendar', label: 'Lịch hẹn mới', time: row.Ngay_Tao, row, href: bookingUrl(row.Ma_DL)});
        }
        for (const note of notes) {
            const href = notificationLink(note);
            if (!href) continue;
            const type = note.Ma_DH ? 'orders' : note.Noi_Dung.startsWith('Đã hoàn tất') ? 'handover' : 'calendar';
            events.push({type, label: note.Noi_Dung, time: note.Thoi_Diem, row: recent.get(note.Ma_DL), href});
        }
        for (const [id, detail] of details) {
            const row = recent.get(id);
            const href = bookingUrl(id);
            const starts = [
                ...detail.Phong.map(line => line.Nhan_Phong_Thuc_Te),
                ...detail.Phan_Cong.map(line => line.Bat_Dau_Thuc_Te),
            ].filter(Boolean).sort();
            if (starts.length) events.push({type: 'receive', label: 'Đã tiếp nhận dịch vụ', time: starts[0], row, href});
            for (const task of detail.Phan_Cong) {
                if (task.Ket_Thuc_Thuc_Te && task.Trang_Thai === 'Hoàn Thành') {
                    events.push({type: 'check', label: 'Hoàn thành Grooming', time: task.Ket_Thuc_Thuc_Te, row, href});
                }
            }
            for (const payment of detail.Thanh_Toan) {
                if (payment.Trang_Thai !== 'Thành Công' || payment.Loai_GD !== 'Thanh Toán') continue;
                events.push({type: 'payment', label: 'Đã thanh toán', time: payment.Thoi_Diem_TT || payment.Ngay_Tao, row,
                    href: P.url('le-tan-thanh-toan', {id})});
            }
        }
        activity.replaceChildren();
        const unique = new Set();
        const sorted = events.filter(event => +instant(event.time) > 0 && instant(event.time) <= now)
            .sort((a, b) => instant(b.time) - instant(a.time));
        for (const event of sorted) {
            const key = [event.href, event.label, event.time].join('|');
            if (unique.has(key)) continue;
            unique.add(key);
            const li = document.createElement('li');
            const link = document.createElement('a');
            const copy = document.createElement('span');
            const title = document.createElement('strong');
            const when = document.createElement('time');
            const at = instant(event.time);
            li.dataset.event = event.type;
            link.href = event.href;
            title.textContent = event.label;
            copy.append(title);
            if (event.row) {
                copy.append(document.createTextNode(event.row.Khach_Hang?.Ho_Ten ?? ''));
                const metadata = document.createElement('small');
                metadata.textContent = [kind(event.row), ...event.row.Thu_Cung.map(pet => pet.Ten_TC)].filter(Boolean).join(' · ');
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
            const [scheduled, active, roomData, cash, latest, summary] = await Promise.all([
                allBookings({ngay: 'dich-vu', tu_ngay: today, den_ngay: limit}),
                allBookings({nhom: 'dang-lam'}),
                read('phong'),
                read('danh-sach', {ngay: 'giao-dich', tu_ngay: today, den_ngay: today, page: 1, page_size: 8}),
                read('danh-sach', {page: 1, page_size: 20}),
                readSummary(),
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
            const recentIds = [...new Set([...active, ...transactions, ...latestRows.slice(0, 8)].map(row => row.Ma_DL))];
            const {details, failed} = await bookingDetails(recentIds);
            if (!active.some(row => failed.has(row.Ma_DL))) renderServing(active, details);
            else {
                for (const key of ['serving','grooming','stay','combined']) values.get(key).textContent = '—';
                for (const segment of root.querySelectorAll('[data-overview-segment]')) segment.style.width = '0';
            }
            const metadata = [...new Map([...scheduled, ...active, ...transactions, ...latestRows].map(row => [row.Ma_DL, row])).values()];
            DesktopApp.setBookingMetadata(metadata);
            renderActivity(latestRows, summary.Thong_Bao, details, now, metadata);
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
    retry.onclick = load;
    load();
})();
