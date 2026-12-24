'use strict';
/* VT05 Quản lý dịch vụ chi nhánh — nối dữ liệu thật từ api/dich-vu.php, api/loai-phong.php, api/phong.php, api/bang-gia-luu-tru.php & api/dich-vu-dat-lich.php */
window.BranchServices = (() => {
    const mounts = new WeakMap();
    const groups = { grooming: 'Grooming', boarding: 'Lưu trú' };
    const periods = { today: 'Hôm nay', week: 'Tuần này', month: 'Tháng này', previousMonth: 'Tháng trước' };
    const offerings = { active: 'Đang cung cấp', paused: 'Tạm ngừng', unknown: 'Chưa xác định' };
    const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const normalize = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLocaleLowerCase('vi').trim();
    const known = v => Number.isSafeInteger(v) && v >= 0;
    const num = v => known(v) ? v.toLocaleString('vi-VN') : '—';
    const growth = (current, previous) => known(current) && known(previous) && previous > 0 ? (current - previous) / previous * 100 : null;
    const percent = v => Number.isFinite(v) ? (v > 0 ? '+' : '') + new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(Object.is(v, -0) ? 0 : v) + '%' : '—';
    const zigzagUp = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>';
    const zigzagDown = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>';
    const delta = (current, previous) => {
        if (known(current) && previous === 0 && current > 0) {
            return `<span class="bs-delta bs-positive">${zigzagUp}Phát sinh mới</span>`;
        }
        const v = growth(current, previous);
        if (v === null) return '<span class="bs-delta bs-neutral">—</span>';
        if (v === 0) return '<span class="bs-delta bs-neutral">0%</span>';
        return `<span class="bs-delta ${v > 0 ? 'bs-positive' : 'bs-negative'}">${v > 0 ? zigzagUp : zigzagDown}${percent(v)}</span>`;
    };
    const key = r => r.group + ':' + r.id;
    const button = (label, action, attributes = '') => `<button type="button" data-action="${action}" ${attributes}>${label}</button>`;
    const localIso = d => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
    const addDays = (iso, deltaDays) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + deltaDays); return d.toISOString().slice(0, 10); };
    const dateFmt = iso => iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—';

    function periodWindows(periodId, todayIso) {
        if (periodId === 'today') {
            const y = addDays(todayIso, -1);
            return {
                cur: { start: todayIso, end: todayIso, label: 'Hôm nay' },
                prev: { start: y, end: y, label: 'Hôm qua' },
                comparisonLabel: 'so với hôm qua',
                rangeLabel: `${dateFmt(todayIso)} (đối chiếu ${dateFmt(y)})`
            };
        }
        if (periodId === 'week') {
            const d = new Date(todayIso + 'T12:00:00Z');
            const s = addDays(todayIso, -((d.getUTCDay() + 6) % 7));
            const ps = addDays(s, -7), pe = addDays(s, -1);
            return {
                cur: { start: s, end: todayIso, label: 'Tuần này' },
                prev: { start: ps, end: pe, label: 'Tuần trước' },
                comparisonLabel: 'so với tuần trước',
                rangeLabel: `${dateFmt(s)} – ${dateFmt(todayIso)}`
            };
        }
        if (periodId === 'previousMonth') {
            const firstThis = new Date(todayIso.slice(0, 7) + '-01T12:00:00Z');
            const endPrev = new Date(firstThis.getTime() - 86400000).toISOString().slice(0, 10);
            const startPrev = endPrev.slice(0, 7) + '-01';
            const endPrev2 = new Date(new Date(startPrev + 'T12:00:00Z').getTime() - 86400000).toISOString().slice(0, 10);
            const startPrev2 = endPrev2.slice(0, 7) + '-01';
            return {
                cur: { start: startPrev, end: endPrev, label: 'Tháng trước' },
                prev: { start: startPrev2, end: endPrev2, label: 'Tháng trước nữa' },
                comparisonLabel: 'so với tháng trước nữa',
                rangeLabel: `${dateFmt(startPrev)} – ${dateFmt(endPrev)}`
            };
        }
        const s = todayIso.slice(0, 7) + '-01';
        const endPrev = new Date(new Date(s + 'T12:00:00Z').getTime() - 86400000).toISOString().slice(0, 10);
        const startPrev = endPrev.slice(0, 7) + '-01';
        return {
            cur: { start: s, end: todayIso, label: 'Tháng này' },
            prev: { start: startPrev, end: endPrev, label: 'Tháng trước' },
            comparisonLabel: 'so với tháng trước',
            rangeLabel: `${dateFmt(s)} – ${dateFmt(todayIso)}`
        };
    }

    async function fetchBookingDetailsInRange(start, end, branchCode, detailCache) {
        const ids = [];
        for (let page = 1; page <= 20; page++) {
            const qs = new URLSearchParams({ action: 'danh-sach', ngay: 'dich-vu', tu_ngay: start, den_ngay: end, page: String(page), page_size: '100' });
            if (branchCode) qs.set('ma_cn', branchCode);
            const res = await P.api('api/dich-vu-dat-lich.php?' + qs.toString());
            const chunk = Array.isArray(res.data?.items) ? res.data.items : [];
            for (const b of chunk) {
                if (!['Đã Hủy', 'Từ Chối'].includes(b.Trang_Thai)) ids.push(b.Ma_DL);
            }
            const totalPages = res.data?.pagination?.total_pages || 1;
            if (page >= totalPages || !chunk.length) break;
        }
        const missing = ids.filter(id => !detailCache.has(id));
        for (let i = 0; i < missing.length; i += 6) {
            await Promise.all(missing.slice(i, i + 6).map(async id => {
                try {
                    const r = await P.api('api/dich-vu-dat-lich.php?action=chi-tiet&id=' + encodeURIComponent(id));
                    detailCache.set(id, r.data);
                } catch {
                    detailCache.set(id, null);
                }
            }));
        }
        return ids.map(id => detailCache.get(id)).filter(Boolean);
    }

    function countUsage(details, roomTypeByRoomId) {
        const counts = new Map();
        const inc = k => counts.set(k, (counts.get(k) || 0) + 1);
        for (const d of details) {
            for (const s of (d.Chi_Tiet || [])) {
                if (s.Trang_Thai !== 'Đã Hủy' && s.Ma_DV) inc('grooming:' + s.Ma_DV);
            }
            for (const r of (d.Phong || [])) {
                if (r.Trang_Thai !== 'Đã Hủy') {
                    const typeId = r.Ma_Loai_Phong || roomTypeByRoomId.get(r.Ma_Phong);
                    if (typeId) inc('boarding:' + typeId);
                }
            }
        }
        return counts;
    }

    function mount(root, initial = null) {
        mounts.get(root)?.destroy();
        const controller = new AbortController(), signal = controller.signal;
        const branchCode = (typeof source !== 'undefined' && (source.admin?.branchCode || source.reception?.branchCode)) || '';
        const branchName = (typeof source !== 'undefined' && (source.admin?.branchName || source.reception?.branchName)) || branchCode;
        const isLive = !initial && !(typeof source !== 'undefined' && source.admin?.preview);
        const paths = typeof source === 'undefined' ? {} : source.paths || {};
        const icon = name => { const path = paths[name === 'calendar' ? 'clock' : name]; return path ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${e(path)}"/></svg>` : ''; };

        const state = { period: 'month', tab: 'grooming', search: '', filter: '', sort: 'current', direction: -1, selected: null };
        let model = initial || null;
        let sourceState = isLive ? 'loading' : (initial?.status || 'blocked');
        let lastError = '';
        let panelAlert = '';
        const detailCache = new Map();
        const roomTypeByRoomId = new Map();
        const periodCache = new Map();

        const reason = st => ({
            blocked: 'Chưa kết nối dữ liệu dịch vụ.',
            loading: 'Đang tải dữ liệu dịch vụ…',
            error: lastError || 'Không tải được dữ liệu dịch vụ.',
            forbidden: 'Bạn không có quyền truy cập dữ liệu dịch vụ.',
            expired: 'Phiên đăng nhập đã hết hạn.'
        }[st] || 'Chưa có dữ liệu dịch vụ.');

        const services = () => model?.services || [];
        const period = () => model?.periods?.[state.period];
        const ready = () => period()?.status === 'ready';
        const metric = row => ready() ? period().metrics.find(m => key(m) === key(row)) : null;
        const unit = row => metric(row)?.unit || period()?.units?.[row.group] || 'lượt';
        const value = row => metric(row)?.current ?? null;
        const previous = row => metric(row)?.previous ?? null;
        const selected = () => services().find(r => key(r) === state.selected);

        function aggregate(group, field) {
            if (!ready()) return null;
            const list = services().filter(r => r.group === group);
            if (!list.length) return 0;
            return list.reduce((sum, r) => sum + (metric(r)?.[field] ?? 0), 0);
        }
        const common = () => ready();
        function total(field) {
            if (!ready()) return null;
            return Object.keys(groups).reduce((s, g) => s + (aggregate(g, field) || 0), 0);
        }
        function filtered() {
            const query = normalize(state.search);
            return services().filter(r => r.group === state.tab && (!state.filter || r.offering === state.filter) && normalize(r.id + ' ' + r.name).includes(query)).sort((a, b) => {
                const av = state.sort === 'current' ? value(a) : state.sort === 'growth' ? growth(value(a), previous(a)) : a.id;
                const bv = state.sort === 'current' ? value(b) : state.sort === 'growth' ? growth(value(b), previous(b)) : b.id;
                if (av == null || bv == null) return av == null && bv == null ? a.id.localeCompare(b.id, 'vi', { numeric: true }) : av == null ? 1 : -1;
                const compare = state.sort === 'id' ? av.localeCompare(bv, 'vi', { numeric: true }) : av - bv;
                return compare * state.direction || a.id.localeCompare(b.id, 'vi', { numeric: true });
            });
        }

        root.innerHTML = `<section class="bs-overview" aria-labelledby="bs-overview-title"><div class="vt05-section-heading"><h2 id="bs-overview-title">Tổng quan dịch vụ</h2><label class="bs-period">${icon('calendar')}<span class="be-sr">Kỳ thống kê</span><select aria-label="Kỳ thống kê">${Object.entries(periods).map(([id, label]) => `<option value="${id}" ${id === state.period ? 'selected' : ''}>${label}</option>`).join('')}</select></label></div><div class="bs-summary"></div></section><section class="bs-list" aria-labelledby="bs-list-title"><div class="bs-toolbar"><h2 id="bs-list-title">Danh sách dịch vụ</h2><div class="bs-tools"><label class="be-search">${icon('search')}<input type="search" placeholder="Tìm dịch vụ…" aria-label="Tìm dịch vụ"></label><details class="be-dropdown bs-filter"><summary aria-label="Lọc trạng thái dịch vụ">${icon('menu')}<span class="bs-filter-mark" hidden></span></summary><div class="be-options">${Object.entries({ '': 'Tất cả trạng thái', active: 'Đang cung cấp', paused: 'Tạm ngừng' }).map(([id, label]) => button(label, 'filter', `data-filter="${id}" aria-pressed="false"`)).join('')}</div></details></div></div><div class="bs-tabs" role="tablist" aria-label="Nhóm dịch vụ">${Object.entries(groups).map(([id, label]) => button(`${label} <small>—</small>`, 'tab', `role="tab" id="bs-tab-${id}" data-group="${id}" aria-controls="bs-table-region"`)).join('')}<i class="bs-tab-indicator" aria-hidden="true"></i></div><div class="bs-chips"></div><div class="be-table-scroll bs-table-region" id="bs-table-region" role="tabpanel"><table class="be-table bs-table"><colgroup><col style="width:12%"><col style="width:27%"><col style="width:31%"><col style="width:14%"><col style="width:16%"></colgroup><thead><tr><th scope="col" data-sort-head="id">${button('Mã DV <span></span>', 'sort', 'data-sort="id"')}</th><th scope="col">Tên dịch vụ</th><th scope="col" data-sort-head="current">${button('Lượt sử dụng <span></span>', 'sort', 'data-sort="current"')}</th><th scope="col" data-sort-head="growth">${button('Biến động <span></span>', 'sort', 'data-sort="growth"')}</th><th scope="col">Trạng thái</th></tr></thead><tbody></tbody></table><p class="be-empty bs-message" role="status"></p></div><footer class="be-footer bs-footer" aria-live="polite"></footer></section><aside class="be-panel bs-panel" role="dialog" aria-modal="false" aria-labelledby="bs-panel-title" hidden><header><span>Chi tiết dịch vụ</span>${button('×', 'close', 'aria-label="Đóng chi tiết dịch vụ"')}</header><div class="be-panel-body"></div></aside>`;

        const panel = root.querySelector('.bs-panel');
        const tableBody = root.querySelector('tbody');
        const search = root.querySelector('input[type=search]');
        const filter = root.querySelector('.bs-filter');

        async function loadCatalog() {
            if (!isLive) return;
            sourceState = 'loading';
            draw();
            try {
                const [dvRes, lpRes, pRes, bgRes] = await Promise.all([
                    P.api('api/dich-vu.php?action=theo-chi-nhanh'),
                    P.api('api/loai-phong.php?action=danh-sach'),
                    P.api('api/phong.php?action=danh-sach'),
                    P.api('api/bang-gia-luu-tru.php?action=danh-sach&dang_hoat_dong=1')
                ]);

                const branchRooms = pRes.data || [];
                const activeRoomTypes = new Set();
                const allRoomTypesInBranch = new Set();
                for (const r of branchRooms) {
                    roomTypeByRoomId.set(r.Ma_Phong, r.Ma_Loai_Phong);
                    allRoomTypesInBranch.add(r.Ma_Loai_Phong);
                    if (r.Trang_Thai !== 'Ngừng Hoạt Động') activeRoomTypes.add(r.Ma_Loai_Phong);
                }

                const pricesByType = new Map();
                for (const g of (bgRes.data || [])) {
                    if (!pricesByType.has(g.Ma_Loai_Phong)) pricesByType.set(g.Ma_Loai_Phong, []);
                    pricesByType.get(g.Ma_Loai_Phong).push({
                        label: g.Ten_Goi || `Gói ${g.So_Gio} giờ`,
                        amount: Number(g.Don_Gia || 0),
                        unit: Number(g.So_Gio) === 1 ? 'giờ' : `${g.So_Gio} giờ`
                    });
                }

                const groomingRows = (dvRes.data?.Danh_Sach_Dich_Vu || []).map(dv => ({
                    id: dv.Ma_DV,
                    group: 'grooming',
                    branch: branchCode,
                    name: dv.Ten_DV,
                    category: dv.Ten_DM_DV,
                    duration: dv.Thoi_Luong_Phut,
                    species: dv.Loai_TC_Tiep_Nhan,
                    description: dv.Mo_Ta,
                    systemActive: dv.Trang_Thai === 'Hoạt Động' && dv.Danh_Muc_Trang_Thai === 'Hoạt Động',
                    dangMo: Boolean(dv.Dang_Mo),
                    offering: dv.Du_Dieu_Kien_Cung_Cap ? 'active' : 'paused',
                    prices: [{ label: 'Giá niêm yết', amount: Number(dv.Gia_DV || 0), unit: 'lượt' }]
                }));

                const boardingRows = (lpRes.data || []).filter(lp => allRoomTypesInBranch.has(lp.Ma_Loai_Phong)).map(lp => ({
                    id: lp.Ma_Loai_Phong,
                    group: 'boarding',
                    branch: branchCode,
                    name: lp.Ten_Loai_Phong,
                    species: lp.Loai_TC_Tiep_Nhan,
                    capacity: lp.Suc_Chua_Toi_Da,
                    maxWeight: lp.Can_Nang_Toi_Da_Kg,
                    description: lp.Mo_Ta,
                    offering: activeRoomTypes.has(lp.Ma_Loai_Phong) ? 'active' : 'paused',
                    prices: pricesByType.get(lp.Ma_Loai_Phong) || []
                }));

                model = {
                    status: 'ready',
                    branch: branchCode,
                    branchName,
                    services: [...groomingRows, ...boardingRows],
                    periods: {}
                };
                sourceState = 'ready';
                draw();
                await loadPeriodMetrics(state.period);
            } catch (err) {
                lastError = err.message;
                sourceState = err.status === 403 ? 'forbidden' : err.status === 401 ? 'expired' : 'error';
                draw();
            }
        }

        async function loadPeriodMetrics(periodId) {
            if (!isLive || !model) return;
            if (periodCache.has(periodId)) {
                model.periods[periodId] = periodCache.get(periodId);
                draw();
                return;
            }
            model.periods[periodId] = { status: 'loading', metrics: [] };
            draw();
            try {
                const win = periodWindows(periodId, localIso(new Date()));
                const [curDetails, prevDetails] = await Promise.all([
                    fetchBookingDetailsInRange(win.cur.start, win.cur.end, branchCode, detailCache),
                    fetchBookingDetailsInRange(win.prev.start, win.prev.end, branchCode, detailCache)
                ]);
                const curCounts = countUsage(curDetails, roomTypeByRoomId);
                const prevCounts = countUsage(prevDetails, roomTypeByRoomId);
                const metrics = model.services.map(s => {
                    const k = key(s);
                    return { id: s.id, group: s.group, current: curCounts.get(k) || 0, previous: prevCounts.get(k) || 0, unit: 'lượt' };
                });
                const periodObj = {
                    status: 'ready',
                    currentLabel: win.cur.label,
                    previousLabel: win.prev.label,
                    comparisonLabel: win.comparisonLabel,
                    rangeLabel: win.rangeLabel,
                    commonUnit: 'lượt',
                    units: { grooming: 'lượt', boarding: 'lượt' },
                    metrics
                };
                periodCache.set(periodId, periodObj);
                model.periods[periodId] = periodObj;
            } catch (err) {
                lastError = err.message;
                model.periods[periodId] = { status: 'error', metrics: [] };
            }
            draw();
        }

        function renderSummary() {
            const all = services();
            const active = !model ? null : all.filter(r => r.offering === 'active').length;
            const usage = total('current'), old = total('previous');
            const canCompose = common() && usage > 0;
            const composition = `${canCompose ? `<div class="bs-stacked" aria-label="Cơ cấu sử dụng">${Object.entries(groups).map(([id, label]) => {
                const n = aggregate(id, 'current'), ratio = n / usage * 100;
                return n > 0 ? button('', 'tab', `class="bs-segment bs-${id}" data-group="${id}" style="width:${ratio}%" aria-label="${label}: ${num(n)} lượt, ${ratio.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%" title="${label}: ${num(n)} lượt, ${ratio.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%"`) : '';
            }).join('')}</div>` : '<div class="bs-composition-empty">' + (ready() ? 'Chưa có lượt sử dụng trong kỳ.' : 'Đang tải cơ cấu sử dụng…') + '</div>'}<div class="bs-composition-rows">${Object.entries(groups).map(([id, label]) => {
                const n = aggregate(id, 'current');
                return `<div><span class="bs-group-label"><i class="bs-${id}" aria-hidden="true"></i>${label}</span><span>${num(n)} lượt</span><span>${canCompose ? (n / usage * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%' : '—'}</span></div>`;
            }).join('')}</div>`;
            root.querySelector('.bs-summary').innerHTML = `<article><h3>Dịch vụ đang cung cấp</h3><div class="bs-value">${num(active)}<small>/ ${model ? num(all.length) : '—'} dịch vụ</small></div></article><article><h3>Lượt sử dụng</h3><div class="bs-value">${num(usage)}<small>lượt</small></div><p class="bs-comparison">${delta(usage, old)} <span>${e(period()?.comparisonLabel || 'Đang đối chiếu kỳ trước')}</span></p></article><article><h3>Cơ cấu sử dụng</h3>${composition}</article>`;
            root.querySelector('.bs-source-state')?.remove();
            if (model && !ready() && period()?.status === 'error') {
                const message = document.createElement('p');
                message.className = 'bs-source-state';
                message.setAttribute('role', 'status');
                message.textContent = reason('error');
                root.querySelector('.bs-summary').after(message);
            }
        }

        function renderTable() {
            const rows = filtered(), groupRows = services().filter(r => r.group === state.tab);
            const max = ready() ? Math.max(0, ...groupRows.map(r => value(r) || 0)) : null;
            tableBody.innerHTML = rows.map(row => `<tr tabindex="0" data-key="${e(key(row))}" aria-selected="${state.selected === key(row)}" aria-expanded="${state.selected === key(row)}" aria-controls="bs-panel-title" class="${state.selected === key(row) ? 'is-selected' : ''}"><td>${e(row.id)}</td><td>${e(row.name)}</td><td><div class="bs-data-cell">${known(value(row)) && max !== null ? `<span class="bs-track" aria-hidden="true"><i style="width:${max ? value(row) / max * 100 : 0}%"></i></span>` : '<span class="bs-track-missing"></span>'}<span class="bs-use-value" title="${e(unit(row))}">${num(value(row))}</span></div></td><td>${delta(value(row), previous(row))}</td><td><span class="bs-offering bs-${row.offering}">${offerings[row.offering]}</span></td></tr>`).join('');
            const message = root.querySelector('.bs-message');
            message.hidden = !!model && rows.length > 0;
            message.textContent = !model ? reason(sourceState) : !groupRows.length ? 'Không có dịch vụ trong nhóm này.' : 'Không có dịch vụ phù hợp.';
            root.querySelector('.bs-footer').innerHTML = `<span>${model ? rows.length + '/' + groupRows.length : '—/—'} dịch vụ</span><span>${e(period()?.rangeLabel || '')}</span>`;
            for (const head of root.querySelectorAll('[data-sort-head]')) {
                const sorted = head.dataset.sortHead === state.sort;
                head.setAttribute('aria-sort', sorted ? (state.direction === 1 ? 'ascending' : 'descending') : 'none');
                head.querySelector('button span').textContent = sorted ? (state.direction === 1 ? '↑' : '↓') : '';
            }
        }

        const pair = (label, val) => `<div><dt>${e(label)}</dt><dd>${val}</dd></div>`;
        function renderPanel() {
            const row = selected();
            panel.hidden = !row;
            if (!row) return;
            const current = value(row), old = previous(row), max = known(current) && known(old) ? Math.max(current, old) : null;
            const chart = max === null
                ? '<p class="bs-missing">Đang tải dữ liệu so sánh hai kỳ…</p>'
                : `<div class="bs-columns" role="img" aria-label="${e(period()?.previousLabel || 'Kỳ trước')}: ${num(old)}; ${e(period()?.currentLabel || 'Kỳ hiện tại')}: ${num(current)} lượt">${[[old, 'previous', period()?.previousLabel || 'Kỳ trước'], [current, 'current', period()?.currentLabel || 'Kỳ hiện tại']].map(([n, id, label]) => `<div class="bs-column"><div class="bs-column-plot"><div class="bs-column-value" style="height:${max ? n / max * 100 : 0}%"><span>${num(n)}</span><i class="bs-column-${id}"></i></div></div><span class="bs-column-label">${e(label)}</span></div>`).join('')}</div>`;
            const prices = row.prices?.length
                ? row.prices.map(price => pair(price.label, `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(price.amount)} ₫${price.unit ? ' / ' + e(price.unit) : ''}`)).join('')
                : pair('Giá tham khảo', 'Chưa có thông tin giá');

            const toggleHtml = row.group === 'grooming'
                ? `<div class="bs-toggle-card"><div><strong>Cung cấp tại chi nhánh</strong><small>${row.offering === 'active' ? 'Đang mở đặt lịch tại ' + e(branchName) : 'Đang tạm ngừng tại ' + e(branchName)}</small></div><label class="bs-switch" aria-label="Bật tắt cung cấp dịch vụ tại chi nhánh"><input type="checkbox" data-toggle-service="${e(row.id)}" ${row.dangMo ? 'checked' : ''}><span class="bs-switch-slider"></span></label></div>`
                : '';

            const extraMeta = row.group === 'grooming'
                ? `${row.category ? pair('Danh mục', e(row.category)) : ''}${row.duration ? pair('Thời lượng', e(row.duration + ' phút')) : ''}${row.species ? pair('Loài tiếp nhận', e(row.species)) : ''}`
                : `${row.capacity ? pair('Sức chứa tối đa', e(row.capacity + ' bé')) : ''}${row.maxWeight ? pair('Cân nặng tối đa', e(row.maxWeight + ' kg/bé')) : ''}${row.species ? pair('Loài tiếp nhận', e(row.species)) : ''}`;

            panel.querySelector('.be-panel-body').innerHTML = `<div class="bs-identity"><p>${e(row.id)} · ${groups[row.group]}</p><h2 id="bs-panel-title">${e(row.name)}</h2><span class="bs-offering bs-${row.offering}">${offerings[row.offering]}</span></div>${panelAlert}${toggleHtml}<section class="bs-panel-section"><h3>Thông tin dịch vụ niêm yết</h3><dl>${pair('Chi nhánh', e(model.branchName || model.branch))}${extraMeta}${prices}${row.description ? pair('Mô tả', e(row.description)) : ''}</dl></section><section class="bs-panel-section"><h3>Mức độ sử dụng</h3><dl>${pair(period()?.currentLabel || periods[state.period], num(current) + ' lượt')}${pair(period()?.previousLabel || 'Kỳ trước', num(old) + ' lượt')}${pair('Biến động', delta(current, old))}</dl>${period()?.rangeLabel ? `<p class="bs-range">${e(period().rangeLabel)}</p>` : ''}${chart}</section>`;
        }

        function indicator() {
            const active = root.querySelector('[role=tab][aria-selected=true]'), tabsEl = root.querySelector('.bs-tabs'), line = tabsEl.querySelector('.bs-tab-indicator');
            if (!active) return;
            line.style.width = active.offsetWidth + 'px';
            line.style.transform = `translateX(${active.offsetLeft}px)`;
        }

        function draw() {
            if (state.selected && !filtered().some(r => key(r) === state.selected)) state.selected = null;
            root.dataset.state = model ? 'ready' : sourceState;
            root.setAttribute('aria-busy', String(sourceState === 'loading' || period()?.status === 'loading'));
            renderSummary(); renderTable(); renderPanel();
            for (const tab of root.querySelectorAll('[role=tab]')) {
                const active = tab.dataset.group === state.tab;
                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;
                tab.querySelector('small').textContent = model ? services().filter(r => r.group === tab.dataset.group).length : '—';
            }
            root.querySelector('#bs-table-region').setAttribute('aria-labelledby', 'bs-tab-' + state.tab);
            root.querySelectorAll('[data-action=filter]').forEach(b => b.setAttribute('aria-pressed', String(state.filter === b.dataset.filter)));
            root.querySelector('.bs-filter-mark').hidden = !state.filter;
            root.querySelector('.bs-chips').innerHTML = state.filter ? button(`${offerings[state.filter]} ×`, 'filter', 'data-filter="" aria-label="Bỏ lọc trạng thái"') : '';
            root.querySelector('select').value = state.period;
            search.value = state.search;
            indicator();
        }

        function closePanel(restore = true) {
            const id = state.selected;
            state.selected = null;
            panelAlert = '';
            draw();
            if (restore && id) root.querySelector(`[data-key="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
        }

        function chooseTab(group) {
            if (!Object.hasOwn(groups, group) || state.tab === group) return;
            state.tab = group; state.search = ''; state.filter = ''; state.sort = 'current'; state.direction = -1; state.selected = null; panelAlert = ''; filter.open = false;
            draw();
        }

        root.addEventListener('click', event => {
            const b = event.target.closest('[data-action]');
            if (b) {
                switch (b.dataset.action) {
                    case 'tab': chooseTab(b.dataset.group); break;
                    case 'sort': state.direction = state.sort === b.dataset.sort ? -state.direction : b.dataset.sort === 'id' ? 1 : -1; state.sort = b.dataset.sort; draw(); break;
                    case 'filter': state.filter = b.dataset.filter; filter.open = false; draw(); filter.querySelector('summary')?.focus(); break;
                    case 'close': closePanel(); break;
                }
                return;
            }
            const row = event.target.closest('[data-key]');
            if (!row) return;
            if (state.selected === row.dataset.key) { closePanel(); return; }
            state.selected = row.dataset.key;
            panelAlert = '';
            draw();
            panel.querySelector('[data-action=close]')?.focus({ preventScroll: true });
        }, { signal });

        root.addEventListener('change', async event => {
            if (event.target.matches('[data-toggle-service]')) {
                const checkbox = event.target;
                const maDv = checkbox.dataset.toggleService;
                const nextOpen = checkbox.checked;
                const row = services().find(r => r.group === 'grooming' && r.id === maDv);
                if (!row) return;
                checkbox.disabled = true;
                panelAlert = '';
                try {
                    const res = await P.api('api/dich-vu.php?action=cap-nhat-dich-vu-chi-nhanh', {
                        method: 'POST',
                        body: { Ma_CN: branchCode, Ma_DV: maDv, Dang_Mo: nextOpen }
                    });
                    const updated = res.data || {};
                    row.dangMo = Boolean(updated.Dang_Mo);
                    row.offering = updated.Du_Dieu_Kien_Cung_Cap ? 'active' : 'paused';
                    panelAlert = `<div class="be-alert success">Đã ${row.dangMo ? 'bật' : 'tắt'} cung cấp dịch vụ tại chi nhánh.</div>`;
                } catch (err) {
                    checkbox.checked = !nextOpen;
                    panelAlert = `<div class="be-alert error">${e(err.message)}</div>`;
                }
                draw();
            }
        }, { signal });

        search.addEventListener('input', () => { state.search = search.value; draw(); }, { signal });
        root.querySelector('select').addEventListener('change', event => {
            state.period = event.target.value;
            draw();
            loadPeriodMetrics(state.period);
        }, { signal });
        document.addEventListener('click', event => { if (filter.open && !filter.contains(event.target)) filter.open = false; }, { signal });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') { if (filter.open) { filter.open = false; filter.querySelector('summary')?.focus(); } else if (state.selected) closePanel(); }
            if (!root.contains(event.target)) return;
            if (event.target.matches('[role=tab]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
                event.preventDefault();
                const group = event.key === 'Home' ? 'grooming' : event.key === 'End' ? 'boarding' : state.tab === 'grooming' ? 'boarding' : 'grooming';
                chooseTab(group);
                root.querySelector('#bs-tab-' + group)?.focus();
            } else if (event.target.matches('[data-key]') && ['Enter', ' '].includes(event.key)) {
                event.preventDefault();
                event.target.click();
            }
        }, { signal });

        const observer = new ResizeObserver(indicator);
        observer.observe(root);
        const api = { update(value) { model = value; sourceState = value?.status || 'ready'; draw(); }, destroy() { controller.abort(); observer.disconnect(); root.replaceChildren(); mounts.delete(root); } };
        mounts.set(root, api);
        draw();
        if (isLive) loadCatalog();
        return api;
    }

    document.addEventListener('DOMContentLoaded', () => { const root = document.getElementById('branch-services'); if (root) mount(root); }, { once: true });
    return { mount, growth };
})();
