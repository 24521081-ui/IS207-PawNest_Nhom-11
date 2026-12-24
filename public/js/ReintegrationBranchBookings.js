'use strict';
/* VT05 Quản lý lịch hẹn chi nhánh — nối dữ liệu thật từ api/dich-vu-dat-lich.php */
(() => {
    const services = { all: 'Tất cả', grooming: 'Grooming', boarding: 'Lưu trú', combined: 'Kết hợp' };
    const warningLabels = { intake: 'Quá giờ tiếp nhận', handover: 'Quá giờ bàn giao' };
    const periods = {
        today: 'Hôm nay',
        last7: '7 ngày qua',
        month: 'Tháng này',
        yesterday: 'Hôm qua',
        week: 'Tuần này',
        date: 'Chọn ngày'
    };
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const normalize = v => String(v ?? '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
    const num = v => typeof v === 'number' && Number.isFinite(v) ? v.toLocaleString('vi-VN') : '—';
    const moneyFmt = v => {
        const n = Number(v);
        return Number.isFinite(n) ? Math.round(n).toLocaleString('vi-VN') + ' ₫' : '—';
    };
    const localDate = d => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
    const addDays = (iso, delta) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + delta); return d.toISOString().slice(0, 10); };
    const dateLabel = v => v ? String(v).slice(0, 10).split('-').reverse().join('/') : '—';
    const timeLabel = (v, multiple = true) => v ? `${multiple ? dateLabel(v) + ' · ' : ''}${String(v).slice(11, 16)}` : '—';
    const parseVnDt = str => {
        if (!str) return NaN;
        const clean = String(str).trim().replace(' ', 'T');
        return Date.parse(/(?:Z|[+-]\d\d:\d\d)$/.test(clean) ? clean : clean + '+07:00');
    };
    const button = (label, action, attrs = '') => `<button type="button" data-action="${action}" ${attrs}>${label}</button>`;

    function periodRange(period, selectedDate, todayIso) {
        if (period === 'today') return { tu_ngay: todayIso, den_ngay: todayIso };
        if (period === 'yesterday') { const y = addDays(todayIso, -1); return { tu_ngay: y, den_ngay: y }; }
        if (period === 'last7') return { tu_ngay: addDays(todayIso, -6), den_ngay: todayIso };
        if (period === 'week') {
            const d = new Date(todayIso + 'T12:00:00Z');
            const start = addDays(todayIso, -((d.getUTCDay() + 6) % 7));
            return { tu_ngay: start, den_ngay: addDays(start, 6) };
        }
        if (period === 'month') return { tu_ngay: todayIso.slice(0, 7) + '-01', den_ngay: todayIso };
        return { tu_ngay: selectedDate, den_ngay: selectedDate };
    }

    function mapServiceType(hinhThuc) {
        if (hinhThuc === 'spa') return 'grooming';
        if (hinhThuc === 'luu-tru') return 'boarding';
        if (hinhThuc === 'ket-hop') return 'combined';
        return 'grooming';
    }

    function priorityGroupOf(status) {
        if (status === 'Đang Thực Hiện') return 'serving';
        if (status === 'Hoàn Thành') return 'completed';
        if (status === 'Đã Hủy' || status === 'Từ Chối') return 'cancelled';
        return 'pending';
    }

    function computeWarnings(row, nowMs) {
        const list = [];
        const intakeMs = parseVnDt(row.Gio_Giao);
        const handoverMs = parseVnDt(row.Gio_Nhan);
        if ((row.Trang_Thai === 'Đã Xác Nhận' || row.Trang_Thai === 'Chờ Duyệt') && Number.isFinite(intakeMs) && intakeMs < nowMs) {
            list.push({ kind: 'intake', overdueMinutes: Math.max(1, Math.round((nowMs - intakeMs) / 60000)) });
        }
        if (!row.Gio_Ban_Giao_Thuc_Te && row.Trang_Thai === 'Đang Thực Hiện' && Number.isFinite(handoverMs) && handoverMs < nowMs) {
            list.push({ kind: 'handover', overdueMinutes: Math.max(1, Math.round((nowMs - handoverMs) / 60000)) });
        }
        return list;
    }

    function buildSnapshot(apiItems) {
        const nowMs = Date.now();
        const rows = apiItems.map(item => {
            const svc = mapServiceType(item.Hinh_Thuc);
            const pg = priorityGroupOf(item.Trang_Thai);
            const warns = computeWarnings(item, nowMs);
            return {
                id: item.Ma_DL,
                customer: { name: item.Khach_Hang?.Ho_Ten || 'Khách lẻ', phone: item.Khach_Hang?.SDT || '' },
                pets: (item.Thu_Cung || []).map(p => ({ id: p.Ma_TC, name: p.Ten_TC, species: p.Loai })),
                service: svc,
                plannedIntake: item.Gio_Giao || item.Ngay_Tao,
                plannedHandover: item.Gio_Nhan || null,
                status: item.Trang_Thai === 'Đang Thực Hiện' && Number(item.Da_Xong) ? P.bookingStage(item) : item.Trang_Thai,
                priorityGroup: pg,
                warnings: warns,
                raw: item
            };
        });

        const eligible = rows.filter(r => r.priorityGroup !== 'cancelled');
        const summary = {
            total: rows.length,
            petVisits: eligible.reduce((s, r) => s + Math.max(r.pets.length, 0), 0),
            completed: rows.filter(r => r.priorityGroup === 'completed').length,
            eligible: eligible.length,
            attention: rows.filter(r => r.warnings.length > 0).length
        };

        const groups = {};
        for (const key of ['grooming', 'boarding', 'combined']) {
            const sub = rows.filter(r => r.service === key);
            groups[key] = {
                total: sub.length,
                completed: sub.filter(r => r.priorityGroup === 'completed').length,
                serving: sub.filter(r => r.priorityGroup === 'serving').length,
                pending: sub.filter(r => r.priorityGroup === 'pending').length
            };
        }

        const statusOptions = [...new Set(rows.map(r => r.status).filter(Boolean))];
        return { status: 'ready', summary, groups, rows, statusOptions };
    }

    async function fetchBookingsForRange(range, branchCode) {
        const items = [];
        for (let page = 1; page <= 20; page++) {
            const qs = new URLSearchParams({
                action: 'danh-sach',
                ngay: 'dich-vu',
                tu_ngay: range.tu_ngay,
                den_ngay: range.den_ngay,
                page: String(page),
                page_size: '100'
            });
            if (branchCode) qs.set('ma_cn', branchCode);
            const res = await P.api('api/dich-vu-dat-lich.php?' + qs.toString());
            const chunk = Array.isArray(res.data?.items) ? res.data.items : [];
            items.push(...chunk);
            const totalPages = res.data?.pagination?.total_pages || 1;
            if (page >= totalPages || !chunk.length) break;
        }
        return items;
    }

    function mount(root, model = null) {
        if (!root || root.dataset.mounted) return;
        root.dataset.mounted = 'true';

        const paths = typeof source === 'undefined' ? {} : source.paths || {};
        const branchCode = (typeof source !== 'undefined' && (source.admin?.branchCode || source.reception?.branchCode)) || '';
        const isLive = !model && !(typeof source !== 'undefined' && source.admin?.preview);
        const icon = name => paths[name] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${esc(paths[name])}"/></svg>` : '';
        const todayIso = model?.today || localDate(new Date());

        const state = {
            period: 'today',
            date: todayIso,
            service: 'all',
            search: '',
            status: '',
            warning: '',
            sort: 'priority',
            attention: false,
            page: 1,
            selected: null,
            revision: 0
        };

        const key = () => state.period === 'date' ? 'date:' + state.date : state.period;
        let snapshot = model?.snapshots?.[key()] || { status: isLive ? 'loading' : 'blocked' };
        let opener = null, tooltipDismissed = false, lastError = '';
        let detailCache = new Map();
        let staffCache = new Map();

        const ready = () => snapshot.status === 'ready';
        const rows = () => ready() ? (snapshot.rows || []) : [];
        const warnings = row => (row.warnings || []).filter(w => warningLabels[w.kind]);
        const reason = st => ({
            loading: 'Đang tải lịch hẹn…',
            blocked: 'Chưa kết nối dữ liệu lịch hẹn.',
            error: lastError || 'Không tải được lịch hẹn. Vui lòng thử lại sau.',
            offline: 'Mất kết nối dữ liệu.',
            expired: 'Phiên đăng nhập đã hết hạn.',
            forbidden: 'Bạn không có quyền xem lịch hẹn này.',
            empty: 'Không có lịch hẹn trong khoảng thời gian này.'
        }[st] || 'Chưa có dữ liệu.');

        root.innerHTML = `<section class="bb-overview" aria-labelledby="bb-overview-title"><div class="vt05-section-heading"><h2 id="bb-overview-title">Tổng quan lịch hẹn</h2><div class="bb-period"></div></div><div class="be-kpis bb-kpis"></div></section><section class="bb-list" aria-labelledby="bb-list-title"><div class="vt05-section-heading"><h2 id="bb-list-title">Danh sách lịch hẹn</h2><div class="bb-tools"><label class="be-search">${icon('search')}<input type="search" placeholder="Tìm lịch hẹn…" aria-label="Tìm lịch hẹn"><button type="button" data-action="clearSearch" aria-label="Xóa từ khóa" hidden>×</button></label><details class="be-dropdown bb-filter"><summary>${icon('menu')}Bộ lọc</summary><div class="be-options bb-filter-body"></div></details></div></div><div class="bb-tabs" role="tablist" aria-label="Loại dịch vụ">${Object.entries(services).map(([k, label]) => button(`<span>${esc(label)} <small data-count="${k}">—</small></span>${k !== 'all' ? '<span class="bb-micro" aria-hidden="true"></span>' : ''}`, 'service', `id="bb-tab-${k}" class="bb-tab" role="tab" data-service="${k}" aria-controls="bb-table-region"`)).join('')}<span class="bb-indicator" aria-hidden="true"></span></div><div class="bb-chips" aria-live="polite"></div><div class="be-table-scroll bb-table-region" id="bb-table-region" role="tabpanel"><table class="be-table bb-table"><colgroup><col style="width:12%"><col style="width:20%"><col style="width:15%"><col style="width:11%"><col style="width:13%"><col style="width:14%"><col style="width:15%"></colgroup><thead><tr><th scope="col" id="bb-code-head">${button('Mã lịch <span aria-hidden="true">↕</span>', 'sortCode')}</th>${['Khách hàng', 'Thú cưng', 'Dịch vụ', 'Tiếp nhận', 'Trạng thái', 'Cảnh báo'].map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody></tbody></table><p class="be-empty bb-message" role="status"></p></div><div class="be-footer bb-footer" aria-live="polite"></div></section><aside class="be-panel bb-panel" role="dialog" aria-modal="false" aria-labelledby="bb-panel-title" hidden><header><span id="bb-panel-title">Chi tiết lịch hẹn</span>${button('×', 'close', 'aria-label="Đóng chi tiết"')}</header><div class="be-panel-body"></div></aside><div class="bb-tooltip" role="tooltip" id="bb-micro-tip" hidden></div>`;

        const periodNode = root.querySelector('.bb-period');
        const kpis = root.querySelector('.bb-kpis');
        const tableBody = root.querySelector('tbody');
        const panel = root.querySelector('.bb-panel');
        const panelBody = panel.querySelector('.be-panel-body');
        const tip = root.querySelector('.bb-tooltip');
        const search = root.querySelector('input[type=search]');
        const tabs = root.querySelector('.bb-tabs');
        let pageSize = 7;

        const section = (title, bodyHtml) => `<section class="be-section"><h3>${esc(title)}</h3>${bodyHtml}</section>`;
        const pairs = list => `<dl>${list.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value == null || value === '' ? '—' : value)}</dd></div>`).join('')}</dl>`;

        function renderPeriod() {
            const quick = [['today', 'Hôm nay'], ['last7', '7 ngày qua'], ['month', 'Tháng này']];
            periodNode.innerHTML = `<div class="bb-period-wrap"><div class="bb-quick-pills" role="group" aria-label="Chọn nhanh khoảng ngày">${quick.map(([val, lbl]) => button(lbl, 'period', `class="bb-quick-pill" data-period="${val}" aria-pressed="${state.period === val}"`)).join('')}</div><details class="be-dropdown bb-period-picker"><summary>${icon('clock')}<span>${esc(periods[state.period])}${state.period === 'date' ? ', ' + dateLabel(state.date) : state.period === 'today' ? ', ' + dateLabel(todayIso).slice(0, 5) : ''}</span><span aria-hidden="true">⌄</span></summary><div class="be-options">${Object.entries(periods).map(([value, label]) => button(label, 'period', `data-period="${value}" aria-pressed="${state.period === value}"`)).join('')}<label class="bb-date-label">Chọn ngày<input type="date" aria-label="Chọn ngày lịch hẹn" value="${esc(state.date)}"></label></div></details></div>`;
        }

        function renderSummary() {
            const summary = ready() ? snapshot.summary || {} : {};
            kpis.innerHTML = `<article><h3>Lịch hẹn</h3><div>${num(summary.total)}</div></article><article><h3>Lượt thú cưng</h3><div>${num(summary.petVisits)}</div></article><article><h3>Hoàn thành</h3><div>${num(summary.completed)}<small>/${num(summary.eligible)}</small></div></article><article><button type="button" data-action="attention" aria-pressed="${state.attention}" ${!(summary.attention > 0) ? 'disabled' : ''} class="${summary.attention > 0 ? 'has-attention' : ''}"><h3>Cần xử lý</h3><span>${num(summary.attention)}</span></button></article>`;
            Object.keys(services).forEach(service => {
                const tab = root.querySelector('#bb-tab-' + service), group = service === 'all' ? null : snapshot.groups?.[service];
                tab.querySelector('small').textContent = num(ready() ? (service === 'all' ? summary.total : group?.total) : null);
                const micro = tab.querySelector('.bb-micro');
                if (micro) {
                    const counts = [group?.completed, group?.serving, group?.pending];
                    const known = ready() && counts.every(n => typeof n === 'number' && n >= 0);
                    const total = known ? counts.reduce((a, b) => a + b, 0) : 0;
                    micro.innerHTML = known && total > 0 ? counts.map((n, i) => `<i class="bb-segment-${i}" style="width:${n / total * 100}%"></i>`).join('') : '';
                    tab.dataset.tooltip = known ? `Hoàn thành: ${counts[0]}\nĐang phục vụ: ${counts[1]}\nChưa thực hiện: ${counts[2]}` : 'Chưa có dữ liệu trạng thái.';
                    tab.setAttribute('aria-label', `${services[service]} · ${num(ready() ? group?.total : null)} lịch. ${tab.dataset.tooltip}`);
                }
            });
        }

        const sortOptions = [['priority', 'Ưu tiên cần xử lý'], ['codeAsc', 'Mã lịch tăng dần'], ['codeDesc', 'Mã lịch giảm dần'], ['intake', 'Thời gian tiếp nhận']];
        const warningOptions = [['', 'Tất cả'], ['attention', 'Cần xử lý'], ['intake', 'Quá giờ tiếp nhận'], ['handover', 'Quá giờ bàn giao']];
        function renderFilters() {
            const select = (name, label, options, value) => `<label>${label}<select data-filter="${name}" aria-label="${label}">${options.map(([v, text]) => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select></label>`;
            root.querySelector('.bb-filter-body').innerHTML = select('status', 'Trạng thái', [['', 'Tất cả'], ...(snapshot.statusOptions || []).map(value => [value, value])], state.status) + select('warning', 'Cảnh báo', warningOptions, state.warning) + select('sort', 'Sắp xếp', sortOptions, state.sort) + button('Đặt lại', 'reset');
            const chips = [];
            if (state.attention) chips.push(['attention', 'Cần xử lý']);
            if (state.status) chips.push(['status', state.status]);
            if (state.warning && !state.attention) chips.push(['warning', warningOptions.find(([v]) => v === state.warning)?.[1] || state.warning]);
            root.querySelector('.bb-chips').innerHTML = chips.map(([k, label]) => button(`${esc(label)} <span aria-hidden="true">×</span>`, 'chip', `data-chip="${k}" aria-label="Xóa bộ lọc ${esc(label)}"`)).join('');
        }

        const overdue = row => warnings(row).reduce((max, w) => Math.max(max, typeof w.overdueMinutes === 'number' ? w.overdueMinutes : 0), 0);
        function filtered() {
            const query = normalize(state.search);
            return rows().filter(row => (state.service === 'all' || row.service === state.service) && (!state.status || row.status === state.status) && (!state.warning || (state.warning === 'attention' ? warnings(row).length : warnings(row).some(w => w.kind === state.warning))) && (!state.attention || warnings(row).length) && normalize([row.id, row.customer?.name, row.customer?.phone, ...(row.pets || []).map(p => p.name)].join(' ')).includes(query)).sort((a, b) => {
                const id = () => String(a.id).localeCompare(String(b.id), 'vi', { numeric: true });
                const intake = () => String(a.plannedIntake || '9999').localeCompare(String(b.plannedIntake || '9999'));
                if (state.sort === 'codeAsc') return id();
                if (state.sort === 'codeDesc') return -id();
                if (state.sort === 'intake') return intake() || id();
                const priority = row => warnings(row).length ? 0 : ({ serving: 1, pending: 2, completed: 3, cancelled: 4 }[row.priorityGroup] ?? 5);
                return priority(a) - priority(b) || (warnings(a).length && warnings(b).length ? overdue(b) - overdue(a) : 0) || intake() || id();
            });
        }

        const warningText = row => warnings(row).map(w => warningLabels[w.kind]).join(' · ');
        function renderTable() {
            const items = filtered();
            state.page = Math.min(state.page, Math.max(1, Math.ceil(items.length / pageSize)));
            const start = (state.page - 1) * pageSize;
            const multiple = ['last7', 'week', 'month'].includes(state.period);
            tableBody.innerHTML = items.slice(start, start + pageSize).map(row => `<tr data-id="${esc(row.id)}" class="${state.selected === row.id ? 'is-selected' : ''}"><td>${button(esc(row.id), 'booking', `data-id="${esc(row.id)}" aria-expanded="${state.selected === row.id}" aria-controls="bb-panel-title"`)}</td><td>${esc(row.customer?.name || '—')}</td><td title="${esc((row.pets || []).map(p => p.name).join(', '))}">${esc((row.pets || []).map(p => p.name).join(', ') || '—')}</td><td>${esc(services[row.service] || '—')}</td><td>${esc(timeLabel(row.plannedIntake, multiple))}</td><td><span class="bb-status ${['serving', 'pending', 'completed', 'cancelled'].includes(row.priorityGroup) ? row.priorityGroup : ''}">${esc(row.status || '—')}</span></td><td>${warnings(row).length ? `<span class="bb-warning"><span aria-hidden="true">!</span>${esc(warningText(row))}</span>` : '<span class="bb-muted">—</span>'}</td></tr>`).join('');
            const message = root.querySelector('.bb-message');
            message.hidden = ready() && items.length > 0;
            message.textContent = !ready() ? reason(snapshot.status) : !rows().length ? reason('empty') : state.attention || state.warning === 'attention' ? 'Không có lịch cần xử lý.' : 'Không tìm thấy lịch hẹn phù hợp.';
            const footer = root.querySelector('.bb-footer');
            footer.innerHTML = `<span>${ready() ? `Hiển thị ${items.length ? start + 1 : 0}–${Math.min(start + pageSize, items.length)} / ${items.length} lịch hẹn` : 'Đang tải lịch hẹn…'}</span><div>${button('‹', 'page', `data-step="-1" aria-label="Trang trước" ${state.page <= 1 ? 'disabled' : ''}`)}<span>${state.page} / ${Math.max(1, Math.ceil(items.length / pageSize))}</span>${button('›', 'page', `data-step="1" aria-label="Trang sau" ${start + pageSize >= items.length ? 'disabled' : ''}`)}</div>`;
            root.querySelector('#bb-code-head').setAttribute('aria-sort', state.sort === 'codeAsc' ? 'ascending' : state.sort === 'codeDesc' ? 'descending' : 'none');
            root.querySelector('#bb-code-head button span').textContent = state.sort === 'codeAsc' ? '↑' : state.sort === 'codeDesc' ? '↓' : '↕';
            search.value = state.search;
            root.querySelector('[data-action=clearSearch]').hidden = !state.search;
        }

        function positionIndicator() {
            const selected = tabs.querySelector('[aria-selected=true]');
            if (!selected) return;
            const rect = selected.getBoundingClientRect(), container = tabs.getBoundingClientRect();
            tabs.querySelector('.bb-indicator').style.transform = `translateX(${rect.left - container.left + tabs.scrollLeft}px)`;
        }

        function draw() {
            root.dataset.state = snapshot.status || 'blocked';
            renderSummary();
            renderFilters();
            renderTable();
            tabs.querySelectorAll('[role=tab]').forEach(tab => {
                const active = tab.dataset.service === state.service;
                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;
            });
            root.querySelector('#bb-table-region').setAttribute('aria-labelledby', 'bb-tab-' + state.service);
            requestAnimationFrame(positionIndicator);
        }

        function hideTip() { tip.hidden = true; tabs.querySelectorAll('[aria-describedby]').forEach(t => t.removeAttribute('aria-describedby')); }
        function showTip(tab) {
            if (!tab?.dataset.tooltip || tooltipDismissed) return;
            tip.textContent = tab.dataset.tooltip;
            tip.hidden = false;
            tab.setAttribute('aria-describedby', 'bb-micro-tip');
            const rect = tab.getBoundingClientRect();
            tip.style.left = Math.max(8, Math.min(rect.left, innerWidth - tip.offsetWidth - 8)) + 'px';
            tip.style.top = (rect.bottom + 8 + tip.offsetHeight > innerHeight ? rect.top - tip.offsetHeight - 8 : rect.bottom + 8) + 'px';
        }

        function closePanel(restore = false) {
            state.selected = null;
            panel.hidden = true;
            renderTable();
            if (restore && opener) root.querySelector(`[data-action=booking][data-id="${CSS.escape(opener)}"]`)?.focus();
        }

        function renderDetailPanel(row, detail, careStaff = [], alertHtml = '') {
            const dl = detail.Dat_Lich || {};
            const cp = detail.Chi_Phi || {};
            const hd = detail.Hoa_Don || null;
            const pcDv = new Map((detail.Phan_Cong || []).map(p => [p.Ma_CT_DV, p]));
            const pcLt = new Map((detail.Phan_Cong_Luu_Tru || []).map(p => [p.Ma_CT_DP, p]));
            const allItemsDone = (detail.Chi_Tiet || []).every(s => ['Hoàn Thành', 'Đã Hủy'].includes(s.Trang_Thai))
                && (detail.Phong || []).every(r => ['Hoàn Thành', 'Đã Hủy'].includes(r.Trang_Thai));
            const conLai = Number(cp.Con_Lai || 0);
            const canAssign = ['Đã Xác Nhận', 'Đang Thực Hiện'].includes(dl.Trang_Thai);

            // VT05 allowed lifecycle actions per VongDoiDichVuController.php
            const actions = [];
            if (dl.Trang_Thai === 'Chờ Duyệt') actions.push(button('Xác nhận lịch', 'lifecycle', `class="be-btn-primary" data-op="xac-nhan-lich" data-id="${esc(dl.Ma_DL)}"`));
            if (dl.Trang_Thai === 'Đã Xác Nhận') actions.push(button('Tiếp nhận (Check-in)', 'lifecycle', `class="be-btn-primary" data-op="check-in" data-id="${esc(dl.Ma_DL)}"`));
            if (dl.Trang_Thai === 'Đang Thực Hiện' && allItemsDone && (!hd || hd.Trang_Thai !== 'Đã Phát Hành')) {
                actions.push(button('Lập hóa đơn', 'lifecycle', `class="be-btn-outline" data-op="lap-hoa-don" data-id="${esc(dl.Ma_DL)}"`));
            }
            if (dl.Trang_Thai === 'Đang Thực Hiện' && hd?.Trang_Thai === 'Đã Phát Hành' && conLai > 0) {
                actions.push(button('Thu phần còn lại', 'lifecycle', `class="be-btn-primary" data-op="thanh-toan-con-lai-thu" data-id="${esc(dl.Ma_DL)}"`));
            }
            if (!detail.Ban_Giao?.Thoi_Diem && dl.Trang_Thai === 'Đang Thực Hiện' && allItemsDone && hd?.Trang_Thai === 'Đã Phát Hành' && conLai <= 0) {
                actions.push(button('Bàn giao thú cưng', 'lifecycle', `class="be-btn-primary" data-op="ban-giao" data-id="${esc(dl.Ma_DL)}"`));
            }

            const staffOptions = currentId => `<option value="">— Chọn NV chăm sóc —</option>` + careStaff.map(st => `<option value="${esc(st.Ma_NV)}" ${st.Ma_NV === currentId ? 'selected' : ''}>${esc(st.Ho_Ten)} (${st.Viec_Hom_Nay || 0} việc)</option>`).join('');

            const groomingHtml = (detail.Chi_Tiet || []).length ? (detail.Chi_Tiet || []).map(s => {
                const pc = pcDv.get(s.Ma_CT_DV);
                const allowAssign = canAssign && s.Trang_Thai === 'Đã Giữ Chỗ' && careStaff.length > 0;
                return `<div class="bb-item-card"><strong>${esc(s.Ten_DV)} · ${esc(s.Ten_TC)}</strong><div>${esc(s.Trang_Thai)} · ${esc(timeLabel(s.Bat_Dau_Du_Kien))} – ${esc(timeLabel(s.Ket_Thuc_Du_Kien, false))}</div><div>Phụ trách: ${esc(pc?.Ho_Ten || 'Chưa phân công')}</div>${allowAssign ? `<div class="bb-assign-row"><select data-assign-select="${esc(s.Ma_CT_DV)}">${staffOptions(pc?.Ma_NV_Thuc_Hien)}</select>${button('Phân công', 'assign', `class="be-btn-outline" data-op="phan-cong-grooming" data-id="${esc(dl.Ma_DL)}" data-ct="${esc(s.Ma_CT_DV)}" data-prev="${esc(pc?.Ma_NV_Thuc_Hien || '')}"`)}</div>` : ''}</div>`;
            }).join('') : '';

            const roomHtml = (detail.Phong || []).length ? (detail.Phong || []).map(r => {
                const pc = pcLt.get(r.Ma_CT_DP);
                const petsStr = (r.Thu_Cung || []).map(p => p.Ten_TC).join(', ');
                const allowAssign = canAssign && ['Đã Giữ Chỗ', 'Đang Lưu Trú'].includes(r.Trang_Thai) && careStaff.length > 0;
                const allowFinish = dl.Trang_Thai === 'Đang Thực Hiện' && r.Trang_Thai === 'Đang Lưu Trú';
                return `<div class="bb-item-card"><strong>${esc(r.Ten_Phong)} (${esc(r.Ten_Loai_Phong)})</strong><div>Thú cưng: ${esc(petsStr || '—')} · ${esc(r.Trang_Thai)}</div><div>${esc(timeLabel(r.Nhan_Phong_Du_Kien))} → ${esc(timeLabel(r.Tra_Phong_Du_Kien))}</div><div>Phụ trách: ${esc(pc?.Ho_Ten || 'Chưa phân công')}</div>${allowAssign ? `<div class="bb-assign-row"><select data-assign-select="${esc(r.Ma_CT_DP)}">${staffOptions(pc?.Ma_NV_Thuc_Hien)}</select>${button('Phân công', 'assign', `class="be-btn-outline" data-op="phan-cong-luu-tru" data-id="${esc(dl.Ma_DL)}" data-ct="${esc(r.Ma_CT_DP)}" data-prev="${esc(pc?.Ma_NV_Thuc_Hien || '')}"`)}</div>` : ''}${allowFinish ? `<div style="margin-top:8px">${button('Hoàn thành lưu trú', 'finishRoom', `class="be-btn-outline" data-id="${esc(dl.Ma_DL)}" data-ct="${esc(r.Ma_CT_DP)}"`)}</div>` : ''}</div>`;
            }).join('') : '';

            const petsHtml = (detail.Ho_So_Thu_Cung || []).length
                ? pairs(detail.Ho_So_Thu_Cung.map(p => [p.Ten_TC, `${p.Loai || ''}${p.Giong ? ' · ' + p.Giong : ''}${p.Can_Nang_Kg ? ' · ' + p.Can_Nang_Kg + ' kg' : ''}`]))
                : '<p>Chưa có thông tin thú cưng.</p>';

            return `<h2>${esc(dl.Ma_DL || row.id)}</h2><p>${esc(dl.Trang_Thai === 'Đang Thực Hiện' && allItemsDone ? P.bookingStage({...dl,Da_Xong:true,Hoa_Don:hd,Chi_Phi:cp}) : dl.Trang_Thai || row.status)} · ${esc(timeLabel(row.plannedIntake))}</p>${alertHtml}${actions.length ? `<div class="bb-action-bar">${actions.join('')}</div>` : ''}${warnings(row).length ? section('Cảnh báo', warnings(row).map(w => `<p class="bb-warning"><span aria-hidden="true">!</span>${esc(warningLabels[w.kind])}</p>`).join('')) : ''}${section('Thông tin khách hàng', pairs([['Họ tên', row.customer?.name], ['Số điện thoại', row.customer?.phone]]))}${section('Thú cưng', petsHtml)}${groomingHtml ? section('Dịch vụ Grooming', groomingHtml) : ''}${roomHtml ? section('Phòng lưu trú', roomHtml) : ''}${section('Thanh toán & Đặt cọc', pairs([['Tổng trước giảm', moneyFmt(cp.Truoc_Giam)], ['Giảm giá', moneyFmt(cp.Giam_Gia)], ['Phụ thu đã xác nhận', moneyFmt(cp.Phu_Thu)], ['Tiền cọc yêu cầu', moneyFmt(dl.Tien_Coc_Yeu_Cau)], ['Đã thanh toán', moneyFmt(cp.Da_Thanh_Toan)], ['Còn lại', moneyFmt(cp.Con_Lai)], ['Hóa đơn', hd ? `${hd.Ma_HD} (${hd.Trang_Thai})` : 'Chưa lập']]))}`;
        }

        async function openRow(id, forceReload = false) {
            if (!forceReload && state.selected === id) { closePanel(true); return; }
            const row = rows().find(x => x.id === id);
            if (!row) return;
            const opening = panel.hidden;
            state.selected = id;
            opener = id;
            panel.hidden = false;
            panelBody.innerHTML = `<h2>${esc(row.id)}</h2><p role="status">Đang tải chi tiết lịch hẹn…</p>`;
            panelBody.scrollTop = 0;
            renderTable();
            if (opening) panel.querySelector('[data-action=close]')?.focus();

            if (!isLive) return;
            try {
                if (forceReload) { detailCache.delete(id); staffCache.delete(id); }
                const [detRes, staffRes] = await Promise.all([
                    detailCache.has(id) ? Promise.resolve({ data: detailCache.get(id) }) : P.api('api/dich-vu-dat-lich.php?action=chi-tiet&id=' + encodeURIComponent(id)),
                    staffCache.has(id) ? Promise.resolve({ data: staffCache.get(id) }) : P.api('api/dich-vu-dat-lich.php?action=nhan-vien&ma_dl=' + encodeURIComponent(id)).catch(() => ({ data: [] }))
                ]);
                detailCache.set(id, detRes.data);
                staffCache.set(id, Array.isArray(staffRes.data) ? staffRes.data : []);
                if (state.selected === id) {
                    panelBody.innerHTML = renderDetailPanel(row, detRes.data, staffCache.get(id));
                }
            } catch (err) {
                if (state.selected === id) {
                    panelBody.innerHTML = `<h2>${esc(row.id)}</h2><div class="be-alert error">${esc(err.message)}</div>`;
                }
            }
        }

        async function loadCurrentPeriod() {
            if (!isLive) return;
            const rev = ++state.revision;
            snapshot = { status: 'loading' };
            draw();
            try {
                const range = periodRange(state.period, state.date, todayIso);
                const items = await fetchBookingsForRange(range, branchCode);
                if (rev !== state.revision) return;
                snapshot = buildSnapshot(items);
            } catch (err) {
                if (rev !== state.revision) return;
                lastError = err.message;
                snapshot = { status: err.status === 403 ? 'forbidden' : err.status === 401 ? 'expired' : 'error' };
            }
            draw();
        }

        function resetLocal() { state.search = ''; state.status = ''; state.warning = ''; state.attention = false; state.sort = 'priority'; state.page = 1; }
        function changePeriod(value) {
            state.period = value;
            state.page = 1;
            state.selected = null;
            panel.hidden = true;
            hideTip();
            renderPeriod();
            if (isLive) loadCurrentPeriod();
            else { snapshot = model?.snapshots?.[key()] || { status: 'blocked' }; draw(); }
        }

        async function runLifecycleAction(op, bodyPayload, bookingId, btn) {
            if (btn) btn.disabled = true;
            try {
                await P.api('api/dich-vu-dat-lich.php?action=' + encodeURIComponent(op), { method: 'POST', body: bodyPayload });
                await loadCurrentPeriod();
                await openRow(bookingId, true);
            } catch (err) {
                if (btn) btn.disabled = false;
                const row = rows().find(x => x.id === bookingId);
                const det = detailCache.get(bookingId);
                if (row && det) {
                    panelBody.innerHTML = renderDetailPanel(row, det, staffCache.get(bookingId) || [], `<div class="be-alert error">${esc(err.message)}</div>`);
                }
            }
        }

        root.addEventListener('click', event => {
            let target = event.target.closest('[data-action]');
            if (!target) { const tr = event.target.closest('tbody tr[data-id]'); if (tr) target = tr.querySelector('[data-action=booking]'); }
            if (!target) return;
            switch (target.dataset.action) {
                case 'period':
                    if (target.dataset.period === 'date') { periodNode.querySelector('input[type=date]')?.focus(); return; }
                    changePeriod(target.dataset.period); break;
                case 'attention':
                    if (!ready() || !(snapshot.summary?.attention > 0)) return;
                    if (state.attention) { state.attention = false; state.warning = ''; state.sort = 'priority'; }
                    else { resetLocal(); state.attention = true; state.service = 'all'; state.warning = 'attention'; }
                    closePanel(); draw(); break;
                case 'service':
                    state.service = target.dataset.service;
                    if (state.attention && state.warning === 'attention') state.warning = '';
                    state.attention = false; state.page = 1; hideTip(); closePanel(); draw();
                    root.querySelector('#bb-tab-' + state.service)?.focus(); break;
                case 'clearSearch': state.search = ''; state.page = 1; closePanel(); draw(); search.focus(); break;
                case 'reset': resetLocal(); closePanel(); draw(); break;
                case 'chip':
                    if (target.dataset.chip === 'attention') { state.attention = false; state.warning = ''; state.sort = 'priority'; }
                    else state[target.dataset.chip] = '';
                    state.page = 1; closePanel(); draw(); break;
                case 'sortCode': state.sort = state.sort === 'codeAsc' ? 'codeDesc' : 'codeAsc'; state.page = 1; closePanel(); draw(); break;
                case 'page': state.page += Number(target.dataset.step); closePanel(); draw(); break;
                case 'booking': openRow(target.dataset.id); break;
                case 'close': closePanel(true); break;
                case 'lifecycle':
                    runLifecycleAction(target.dataset.op, { ma_dl: target.dataset.id }, target.dataset.id, target);
                    break;
                case 'finishRoom':
                    runLifecycleAction('hoan-thanh-luu-tru', { ma_dl: target.dataset.id, ma_ct: target.dataset.ct }, target.dataset.id, target);
                    break;
                case 'assign': {
                    const sel = panelBody.querySelector(`[data-assign-select="${CSS.escape(target.dataset.ct)}"]`);
                    const maNv = sel?.value || '';
                    if (!maNv) return;
                    const payload = { ma_dl: target.dataset.id, ma_ct: target.dataset.ct, ma_nv: maNv };
                    if (target.dataset.prev) payload.ma_nv_truoc = target.dataset.prev;
                    runLifecycleAction(target.dataset.op, payload, target.dataset.id, target);
                    break;
                }
            }
        });

        search.addEventListener('input', () => { state.search = search.value; state.page = 1; closePanel(); draw(); });
        root.addEventListener('change', event => {
            if (event.target.matches('input[type=date]')) { if (!event.target.value) return; state.date = event.target.value; changePeriod('date'); }
            if (event.target.matches('[data-filter]')) { state[event.target.dataset.filter] = event.target.value; state.attention = false; state.page = 1; closePanel(); draw(); }
        });
        root.addEventListener('toggle', event => { if (event.target.matches('details[open]')) root.querySelectorAll('details[open]').forEach(item => { if (item !== event.target) item.open = false; }); }, true);
        const outside = event => root.querySelectorAll('details[open]').forEach(item => { if (!item.contains(event.target)) item.open = false; });
        document.addEventListener('click', outside);
        const handleKey = event => {
            if (!root.isConnected) return;
            if (event.key === 'Escape') {
                hideTip(); tooltipDismissed = true;
                const dropdown = root.querySelector('details[open]');
                if (dropdown) { dropdown.open = false; dropdown.querySelector('summary')?.focus(); }
                else if (!panel.hidden) closePanel(true);
            }
            if (event.target.matches('[role=tab]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
                event.preventDefault();
                const keys = Object.keys(services), i = keys.indexOf(state.service);
                const next = event.key === 'Home' ? 0 : event.key === 'End' ? 3 : (i + (event.key === 'ArrowRight' ? 1 : 3)) % 4;
                root.querySelector('#bb-tab-' + keys[next])?.click();
            }
        };
        document.addEventListener('keydown', handleKey);
        tabs.addEventListener('pointerover', event => { const tab = event.target.closest('[role=tab]'); tooltipDismissed = false; showTip(tab); });
        tabs.addEventListener('pointerout', event => { if (!event.relatedTarget || !event.target.closest('[role=tab]')?.contains(event.relatedTarget)) hideTip(); });
        tabs.addEventListener('focusin', event => { tooltipDismissed = false; showTip(event.target.closest('[role=tab]')); });
        tabs.addEventListener('focusout', hideTip);
        const layout = () => {
            if (!root.isConnected) return;
            hideTip(); positionIndicator();
            const region = root.querySelector('.bb-table-region');
            const computed = Math.max(1, Math.floor((region.clientHeight - 42) / 48));
            if (computed !== pageSize) { pageSize = computed; state.page = 1; renderTable(); }
        };
        const observer = new ResizeObserver(layout);
        observer.observe(root.querySelector('.bb-table-region'));
        observer.observe(tabs);

        renderPeriod();
        draw();
        requestAnimationFrame(layout);
        if (isLive) loadCurrentPeriod();

        return {
            query: () => ({ key: key(), revision: state.revision }),
            update(next, token) {
                if (token?.key !== key() || token?.revision !== state.revision) return false;
                snapshot = next; hideTip(); draw(); return true;
            },
            destroy() { observer.disconnect(); document.removeEventListener('click', outside); document.removeEventListener('keydown', handleKey); }
        };
    }

    window.BranchBookings = Object.freeze({ mount, normalize });
    document.addEventListener('DOMContentLoaded', () => {
        const el = document.getElementById('branch-bookings');
        if (el) window.branchBookingsView = mount(el);
    }, { once: true });
})();
