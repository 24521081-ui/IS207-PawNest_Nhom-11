'use strict';
(() => {
    const root = document.getElementById('vt06-branches');
    if (!root || !window.VT06Shared || !window.ReintegrationData) return;

    const S = window.VT06Shared;
    const RD = window.ReintegrationData;
    const tooltip = S.createTooltip();

    const els = {
        periodWrap: document.getElementById('vt06-br-period-wrap'),
        period: document.getElementById('vt06-br-period'),
        range: document.getElementById('vt06-br-range'),
        perfPanel: document.getElementById('vt06-br-panel-performance'),
        infoPanel: document.getElementById('vt06-br-panel-info'),
        perfKpis: document.getElementById('vt06-br-perf-kpis'),
        leftMode: document.getElementById('vt06-br-left-mode'),
        rightMode: document.getElementById('vt06-br-right-mode'),
        leftPlot: document.getElementById('vt06-br-left-plot'),
        rightPlot: document.getElementById('vt06-br-right-plot'),
        perfTable: document.getElementById('vt06-br-perf-table'),
        infoKpis: document.getElementById('vt06-br-info-kpis'),
        search: document.getElementById('vt06-br-search'),
        statusFilter: document.getElementById('vt06-br-status-filter'),
        addBtn: document.getElementById('vt06-br-add'),
        infoTableBody: document.querySelector('#vt06-br-info-table tbody'),
        status: document.getElementById('vt06-br-status'),
        drawer: document.getElementById('vt06-br-drawer'),
        drawerTitle: document.getElementById('vt06-br-drawer-title'),
        drawerBody: document.getElementById('vt06-br-drawer-body'),
        drawerFoot: document.getElementById('vt06-br-drawer-foot'),
        drawerClose: document.getElementById('vt06-br-drawer-close'),
        modal: document.getElementById('vt06-br-modal'),
        form: document.getElementById('vt06-br-form'),
        modalTitle: document.getElementById('vt06-br-modal-title'),
        modalClose: document.getElementById('vt06-br-modal-close'),
        modalCancel: document.getElementById('vt06-br-modal-cancel'),
        modalSave: document.getElementById('vt06-br-modal-save'),
        formError: document.getElementById('vt06-br-form-error'),
    };

    const state = {
        tab: root.dataset.initialTab || 'performance',
        period: root.dataset.initialPeriod || 'month',
        leftMode: 'profit',
        rightMode: 'pets',
        sortKey: 'revenue',
        sortDir: -1,
        selectedId: null,
        hoverId: null,
        search: '',
        statusFilter: '',
        branches: [],
        managersByBranch: new Map(),
        roomsByBranch: new Map(),
        totalRooms: null,
        perfRows: [],
        perfTotals: null,
        detailCache: new Map(),
        charts: { left: { tips: [] }, right: { tips: [] } },
        editingBranchId: null,
        addressPicker: null,
        loadEpoch: 0,
    };

    const showToast = msg => {
        if (typeof window.notify === 'function') window.notify(msg);
    };

    function syncUrl() {
        const u = new URL(location.href);
        if (state.tab !== 'performance') u.searchParams.set('tab', state.tab); else u.searchParams.delete('tab');
        if (state.period !== 'month') u.searchParams.set('period', state.period); else u.searchParams.delete('period');
        history.replaceState(null, '', u);
    }

    function setTab(nextTab, keepSelected = false) {
        tooltip.hide();
        state.tab = nextTab;
        if (!keepSelected) closeDrawer();
        els.perfPanel.hidden = nextTab !== 'performance';
        els.infoPanel.hidden = nextTab !== 'info';
        els.periodWrap.hidden = nextTab !== 'performance';
        els.range.hidden = nextTab !== 'performance';
        root.querySelectorAll('[data-br-tab]').forEach(btn => {
            btn.setAttribute('aria-selected', String(btn.dataset.brTab === nextTab));
        });
        syncUrl();
        if (nextTab === 'info') renderInfoTab();
        else renderPerfTab();
    }

    // Linked Highlight across both charts & table by Ma_CN
    function applyLinkedHighlight(maCN) {
        state.hoverId = maCN || null;
        const target = state.hoverId || state.selectedId;
        const nodes = root.querySelectorAll('#vt06-br-panel-performance [data-branch-id]');
        nodes.forEach(el => {
            if (!target) {
                el.classList.remove('is-dimmed', 'is-highlighted');
            } else if (el.dataset.branchId === target) {
                el.classList.add('is-highlighted');
                el.classList.remove('is-dimmed');
            } else {
                el.classList.add('is-dimmed');
                el.classList.remove('is-highlighted');
            }
        });
    }

    function leaderOf(rows, key) {
        const validRows = rows.filter(r => S.valid(r[key]?.current));
        if (!validRows.length) return null;
        return validRows.reduce((best, r) => (r[key].current > best[key].current ? r : best), validRows[0]);
    }

    function renderPerfKpis() {
        const specs = [
            { key: 'revenue', title: 'Doanh thu cao nhất', unit: 'tr.' },
            { key: 'profit', title: 'Lợi nhuận gộp cao nhất', unit: 'tr.' },
            { key: 'pets', title: 'Nhiều lượt thú cưng nhất', unit: 'lượt' },
            { key: 'orders', title: 'Nhiều đơn hàng nhất', unit: 'đơn' },
        ];
        els.perfKpis.innerHTML = specs.map(sp => {
            const top = leaderOf(state.perfRows, sp.key);
            if (!top) {
                return `<article><h3>${S.esc(sp.title)}</h3><div class="vt06-kpi-val">—</div><div class="vt06-kpi-sub">Chưa có dữ liệu kỳ này</div></article>`;
            }
            const m = top[sp.key];
            return `<article>
                <h3>${S.esc(sp.title)}</h3>
                <div class="vt06-kpi-val">${S.num(m.current, sp.unit === 'tr.' ? 1 : 0)}<small>${S.esc(sp.unit)}</small></div>
                <div class="vt06-kpi-sub"><strong>${S.esc(top.name)}</strong> ${S.trendHtml(m.current, m.previous)}</div>
            </article>`;
        }).join('');
    }

    function renderPerfCharts() {
        tooltip.hide();
        const rows = state.perfRows;
        if (state.leftMode === 'profit') {
            const items = rows.map(r => ({
                id: r.id,
                name: r.name.replace(/^PawNest\s+/i, ''),
                a: r.revenue.current,
                b: r.profit.current,
                extraRows: [['Biên gộp', S.valid(r.margin.current) ? S.num(r.margin.current, 1) + '%' : '—']],
            }));
            state.charts.left = S.groupedVertical(items, {
                seriesA: { label: 'Doanh thu', color: S.C.blue },
                seriesB: { label: 'Lợi nhuận gộp', color: S.C.teal },
                unit: ' tr.',
                entityAttr: 'data-branch-id',
            });
        } else {
            const items = rows.map(r => ({
                id: r.id,
                name: r.name.replace(/^PawNest\s+/i, ''),
                a: r.revenue.current,
                b: r.revenue.previous,
                extraRows: [['Biến động DT', S.changeText(r.revenue.current, r.revenue.previous)]],
            }));
            state.charts.left = S.groupedVertical(items, {
                seriesA: { label: 'Doanh thu kỳ này', color: S.C.blue },
                seriesB: { label: 'Doanh thu kỳ trước', color: S.C.gray },
                unit: ' tr.',
                entityAttr: 'data-branch-id',
            });
        }
        els.leftPlot.innerHTML = state.charts.left.html;

        const isPets = state.rightMode === 'pets';
        const rankItems = rows.map(r => ({
            id: r.id,
            name: r.name.replace(/^PawNest\s+/i, ''),
            current: isPets ? r.pets.current : r.orders.current,
            previous: isPets ? r.pets.previous : r.orders.previous,
        }));
        state.charts.right = S.horizontalRanking(rankItems, {
            unit: isPets ? ' lượt' : ' đơn',
            entityAttr: 'data-branch-id',
        });
        els.rightPlot.innerHTML = state.charts.right.html;
        applyLinkedHighlight(state.hoverId);
    }

    function sortedPerfRows() {
        const key = state.sortKey, dir = state.sortDir;
        return [...state.perfRows].sort((a, b) => {
            if (key === 'name') return dir * a.name.localeCompare(b.name, 'vi');
            const av = a[key]?.current, bv = b[key]?.current;
            if (!S.valid(av)) return S.valid(bv) ? 1 : a.name.localeCompare(b.name, 'vi');
            if (!S.valid(bv)) return -1;
            return dir * (av - bv) || a.name.localeCompare(b.name, 'vi');
        });
    }

    function renderPerfTable() {
        const cols = [
            { key: 'name', label: 'Chi nhánh', num: false },
            { key: 'revenue', label: 'Doanh thu (tr.)', num: true, frac: 1 },
            { key: 'cost', label: 'Giá vốn (tr.)', num: true, frac: 1 },
            { key: 'profit', label: 'Lợi nhuận gộp (tr.)', num: true, frac: 1 },
            { key: 'margin', label: 'Biên gộp (%)', num: true, frac: 1, pct: true },
            { key: 'orders', label: 'Đơn hàng', num: true, frac: 0 },
            { key: 'pets', label: 'Thú cưng', num: true, frac: 0 },
            { key: 'revDelta', label: 'Biến động DT', num: true, trend: true },
        ];
        els.perfTable.querySelector('thead').innerHTML = '<tr>' + cols.map(c => {
            const arrow = state.sortKey === c.key ? (state.sortDir === 1 ? '↑' : '↓') : '';
            if (c.trend) return `<th class="num">${S.esc(c.label)}</th>`;
            return `<th class="${c.num ? 'num' : ''}"><button type="button" data-perf-sort="${c.key}">${S.esc(c.label)} <span class="exec-sort">${arrow}</span></button></th>`;
        }).join('') + '</tr>';

        const rows = sortedPerfRows();
        els.perfTable.querySelector('tbody').innerHTML = rows.length ? rows.map(r => `<tr data-branch-id="${S.esc(r.id)}" aria-selected="${state.selectedId === r.id}">
            <td><span class="vt06-row-link">${S.esc(r.name)}</span></td>
            <td class="num">${S.num(r.revenue.current, 1)}</td>
            <td class="num">${S.num(r.cost.current, 1)}</td>
            <td class="num">${S.num(r.profit.current, 1)}</td>
            <td class="num">${S.valid(r.margin.current) ? S.num(r.margin.current, 1) + '%' : '—'}</td>
            <td class="num">${S.num(r.orders.current, 0)}</td>
            <td class="num">${S.num(r.pets.current, 0)}</td>
            <td class="num">${S.trendHtml(r.revenue.current, r.revenue.previous)}</td>
        </tr>`).join('') : '<tr><td colspan="8">Chưa có dữ liệu hoạt động chi nhánh trong kỳ.</td></tr>';

        const tot = state.perfTotals;
        els.perfTable.querySelector('tfoot').innerHTML = tot ? `<tr>
            <td>Tổng cộng (${rows.length} chi nhánh)</td>
            <td class="num">${S.num(tot.revenue.current, 1)}</td>
            <td class="num">${S.num(tot.cost.current, 1)}</td>
            <td class="num">${S.num(tot.profit.current, 1)}</td>
            <td class="num">${S.valid(tot.margin.current) ? S.num(tot.margin.current, 1) + '%' : '—'}</td>
            <td class="num">${S.num(tot.orders.current, 0)}</td>
            <td class="num">${S.num(tot.pets.current, 0)}</td>
            <td class="num">${S.trendHtml(tot.revenue.current, tot.revenue.previous)}</td>
        </tr>` : '';
        applyLinkedHighlight(state.hoverId);
    }

    function renderPerfTab() {
        renderPerfKpis();
        renderPerfCharts();
        renderPerfTable();
    }

    function renderInfoTab() {
        const total = state.branches.length;
        const active = state.branches.filter(b => b.Trang_Thai === 'Hoạt Động').length;
        els.infoKpis.innerHTML = `
            <article><h3>Tổng chi nhánh</h3><div class="vt06-kpi-val">${S.num(total, 0)}</div><div class="vt06-kpi-sub">Toàn hệ thống</div></article>
            <article><h3>Đang hoạt động</h3><div class="vt06-kpi-val">${S.num(active, 0)}</div><div class="vt06-kpi-sub">${total - active} ngừng hoạt động</div></article>
            <article><h3>Phòng lưu trú</h3><div class="vt06-kpi-val">${S.valid(state.totalRooms) ? S.num(state.totalRooms, 0) : '—'}</div><div class="vt06-kpi-sub">Tổng phòng vật lý</div></article>
            <article><h3>Vị trí Grooming</h3><div class="vt06-kpi-val">—</div><div class="vt06-kpi-sub">Chưa có dữ liệu năng lực bàn Grooming</div></article>
        `;
        const q = S.normVi(state.search);
        const filtered = state.branches.filter(b => {
            if (state.statusFilter && b.Trang_Thai !== state.statusFilter) return false;
            if (!q) return true;
            const hay = S.normVi([b.Ma_CN, b.Ten_CN, b.Dia_Chi, b.Phuong_Xa, b.Tinh_Thanh, b.SDT, b.Email].join(' '));
            return hay.includes(q);
        });
        els.infoTableBody.innerHTML = filtered.length ? filtered.map(b => {
            const mgrs = state.managersByBranch.get(b.Ma_CN) || [];
            const roomCount = state.roomsByBranch.has(b.Ma_CN) ? state.roomsByBranch.get(b.Ma_CN) : null;
            const activeCls = b.Trang_Thai === 'Hoạt Động' ? 'is-active' : 'is-inactive';
            const addr = [b.Dia_Chi, b.Phuong_Xa, b.Tinh_Thanh].filter(Boolean).join(', ');
            return `<tr data-info-branch="${S.esc(b.Ma_CN)}" aria-selected="${state.selectedId === b.Ma_CN}">
                <td><strong>${S.esc(b.Ma_CN)}</strong></td>
                <td><span class="vt06-row-link">${S.esc(b.Ten_CN)}</span></td>
                <td>${S.esc(addr || '—')}</td>
                <td>${mgrs.length ? S.esc(mgrs.map(m => m.Ho_Ten).join(', ')) : '—'}</td>
                <td>${S.esc(b.SDT || '—')}</td>
                <td class="num">${S.valid(roomCount) ? S.num(roomCount, 0) : '—'}</td>
                <td><span class="vt06-status-dot ${activeCls}"><i></i>${S.esc(b.Trang_Thai)}</span></td>
            </tr>`;
        }).join('') : '<tr><td colspan="7">Không tìm thấy chi nhánh phù hợp.</td></tr>';
    }

    function closeDrawer() {
        els.drawer.hidden = true;
        state.selectedId = null;
        applyLinkedHighlight(null);
        if (state.tab === 'performance') renderPerfTable();
        else renderInfoTab();
    }

    async function openPerfDrawer(maCN) {
        if (state.selectedId === maCN && !els.drawer.hidden) { closeDrawer(); return; }
        const row = state.perfRows.find(r => r.id === maCN);
        if (!row) return;
        state.selectedId = maCN;
        els.drawerTitle.textContent = row.name;
        els.drawerBody.innerHTML = `
            <div class="vt06-drawer-section">
                <h4>Kết quả kinh doanh trong kỳ</h4>
                <dl class="vt06-kv">
                    <dt>Doanh thu</dt><dd>${S.num(row.revenue.current, 1)} tr. ${S.trendHtml(row.revenue.current, row.revenue.previous)}</dd>
                    <dt>Giá vốn</dt><dd>${S.num(row.cost.current, 1)} tr.</dd>
                    <dt>Lợi nhuận gộp</dt><dd>${S.num(row.profit.current, 1)} tr. ${S.trendHtml(row.profit.current, row.profit.previous)}</dd>
                    <dt>Biên lợi nhuận gộp</dt><dd>${S.valid(row.margin.current) ? S.num(row.margin.current, 1) + '%' : '—'}</dd>
                </dl>
            </div>
            <div class="vt06-drawer-section">
                <h4>Kết quả phục vụ</h4>
                <dl class="vt06-kv">
                    <dt>Đơn hàng hoàn thành</dt><dd>${S.num(row.orders.current, 0)} đơn ${S.trendHtml(row.orders.current, row.orders.previous)}</dd>
                    <dt>Lượt thú cưng</dt><dd>${S.num(row.pets.current, 0)} lượt ${S.trendHtml(row.pets.current, row.pets.previous)}</dd>
                </dl>
            </div>
        `;
        els.drawerFoot.innerHTML = `<button type="button" class="vt06-btn vt06-btn-primary" id="vt06-br-jump-info">Xem thông tin chi nhánh</button>`;
        document.getElementById('vt06-br-jump-info').addEventListener('click', () => {
            setTab('info', true);
            void openInfoDrawer(maCN, true);
        });
        els.drawer.hidden = false;
        renderPerfTable();
        applyLinkedHighlight(maCN);
    }

    async function openInfoDrawer(maCN, forceOpen = false) {
        if (!forceOpen && state.selectedId === maCN && !els.drawer.hidden) { closeDrawer(); return; }
        const basic = state.branches.find(b => b.Ma_CN === maCN);
        if (!basic) return;
        state.selectedId = maCN;
        els.drawerTitle.textContent = basic.Ten_CN;
        els.drawerBody.innerHTML = '<p role="status">Đang tải thông tin chi tiết chi nhánh…</p>';
        els.drawerFoot.innerHTML = '';
        els.drawer.hidden = false;
        renderInfoTab();

        try {
            const detail = await RD.get('chi-nhanh.php?action=chi-tiet&ma_cn=' + encodeURIComponent(maCN));
            state.detailCache.set(maCN, detail);
            if (state.selectedId !== maCN) return;
            const mgrs = state.managersByBranch.get(maCN) || [];
            const roomCount = state.roomsByBranch.has(maCN) ? state.roomsByBranch.get(maCN) : null;
            const addr = [detail.Dia_Chi, detail.Phuong_Xa, detail.Tinh_Thanh].filter(Boolean).join(', ');
            const kho = detail.Kho || null;
            const isActive = detail.Trang_Thai === 'Hoạt Động';

            els.drawerBody.innerHTML = `
                <div class="vt06-drawer-section">
                    <h4>Thông tin chung</h4>
                    <dl class="vt06-kv">
                        <dt>Mã chi nhánh</dt><dd>${S.esc(detail.Ma_CN)}</dd>
                        <dt>Trạng thái</dt><dd><span class="vt06-status-dot ${isActive ? 'is-active' : 'is-inactive'}"><i></i>${S.esc(detail.Trang_Thai)}</span></dd>
                        <dt>Địa chỉ</dt><dd>${S.esc(addr || '—')}</dd>
                        <dt>Số điện thoại</dt><dd>${S.esc(detail.SDT || '—')}</dd>
                        <dt>Email</dt><dd>${S.esc(detail.Email || '—')}</dd>
                    </dl>
                </div>
                <div class="vt06-drawer-section">
                    <h4>Quản lý chi nhánh</h4>
                    <dl class="vt06-kv">
                        ${mgrs.length ? mgrs.map(m => `<dt>${S.esc(m.Ma_NV)}</dt><dd>${S.esc(m.Ho_Ten)} · ${S.esc(m.SDT || '—')}</dd>`).join('') : '<dt>Quản lý</dt><dd>Chưa phân công VT05</dd>'}
                    </dl>
                </div>
                <div class="vt06-drawer-section">
                    <h4>Kho liên kết</h4>
                    <dl class="vt06-kv">
                        <dt>Mã kho</dt><dd>${S.esc(kho?.Ma_Kho || '—')}</dd>
                        <dt>Tên kho</dt><dd>${S.esc(kho?.Ten_Kho || '—')}</dd>
                        <dt>Trạng thái kho</dt><dd>${S.esc(kho?.Trang_Thai || '—')}</dd>
                    </dl>
                </div>
                <div class="vt06-drawer-section">
                    <h4>Năng lực phục vụ</h4>
                    <dl class="vt06-kv">
                        <dt>Phòng lưu trú</dt><dd>${S.valid(roomCount) ? S.num(roomCount, 0) + ' phòng' : '—'}</dd>
                        <dt>Vị trí Grooming</dt><dd>— (DB chưa lưu)</dd>
                    </dl>
                </div>
            `;
            els.drawerFoot.innerHTML = `
                <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-br-edit-btn">Chỉnh sửa thông tin</button>
                <button type="button" class="vt06-btn ${isActive ? 'vt06-btn-danger' : ''}" id="vt06-br-toggle-status">${isActive ? 'Ngừng hoạt động' : 'Mở lại hoạt động'}</button>
            `;
            document.getElementById('vt06-br-edit-btn').addEventListener('click', () => openBranchModal(detail));
            document.getElementById('vt06-br-toggle-status').addEventListener('click', () => toggleBranchStatus(detail));
        } catch (err) {
            els.drawerBody.innerHTML = `<p class="vt06-form-error" role="alert">${S.esc(err.message || 'Không tải được chi tiết chi nhánh.')}</p>`;
        }
    }

    async function toggleBranchStatus(detail) {
        const nextStatus = detail.Trang_Thai === 'Hoạt Động' ? 'Ngừng Hoạt Động' : 'Hoạt Động';
        if (nextStatus === 'Ngừng Hoạt Động') {
            try {
                const check = await RD.get('chi-nhanh.php?action=kiem-tra-ngung-hoat-dong&ma_cn=' + encodeURIComponent(detail.Ma_CN));
                if (!check.can_deactivate) {
                    const reasons = (check.blockers || []).map(b => b.message || b.code).join('; ');
                    showToast('Chưa thể ngừng hoạt động: ' + (reasons || 'Chi nhánh còn dữ liệu đang hoạt động.'));
                    return;
                }
            } catch (err) {
                showToast(err.message || 'Không kiểm tra được điều kiện ngừng hoạt động.');
                return;
            }
        }
        if (!confirm(`${nextStatus === 'Ngừng Hoạt Động' ? 'Ngừng hoạt động' : 'Mở lại hoạt động'} chi nhánh ${detail.Ten_CN}?`)) return;
        try {
            const res = await P.api('api/chi-nhanh.php?action=cap-nhat-trang-thai', {
                method: 'POST',
                body: { Ma_CN: detail.Ma_CN, Trang_Thai: nextStatus },
            });
            showToast(res.message || 'Đã cập nhật trạng thái chi nhánh.');
            await loadAllData();
            await openInfoDrawer(detail.Ma_CN, true);
        } catch (err) {
            showToast(err.message || 'Không thể cập nhật trạng thái.');
        }
    }

    async function openBranchModal(record = null) {
        state.editingBranchId = record ? record.Ma_CN : null;
        state.addressPicker = null;
        els.modalTitle.textContent = record ? `Chỉnh sửa chi nhánh ${record.Ma_CN}` : 'Thêm chi nhánh mới';
        els.formError.textContent = '';
        // Rebuild inputs cleanly so DiaChiHanhChinh datalist re-binds without duplicates
        els.form.querySelector('.vt06-form-grid').innerHTML = `
            <label class="vt06-form-field full">Tên chi nhánh *<input type="text" name="Ten_CN" maxlength="96" required value="${S.esc(record?.Ten_CN || '')}"></label>
            <label class="vt06-form-field full">Địa chỉ cụ thể (số nhà, tên đường) *<input type="text" name="Dia_Chi" maxlength="255" required value="${S.esc(record?.Dia_Chi || '')}"></label>
            <label class="vt06-form-field">Tỉnh / Thành phố *<input type="text" name="Tinh_Thanh" maxlength="100" required value="${S.esc(record?.Tinh_Thanh || '')}"></label>
            <label class="vt06-form-field">Phường / Xã *<input type="text" name="Phuong_Xa" maxlength="100" required value="${S.esc(record?.Phuong_Xa || '')}"></label>
            <label class="vt06-form-field">Số điện thoại (10 số) *<input type="tel" name="SDT" pattern="0[0-9]{9}" maxlength="20" required value="${S.esc(record?.SDT || '')}"></label>
            <label class="vt06-form-field">Email *<input type="email" name="Email" maxlength="254" required value="${S.esc(record?.Email || '')}"></label>
        `;
        els.modalSave.disabled = true;
        els.formError.textContent = 'Đang tải danh mục địa chỉ hành chính…';
        els.modal.showModal();
        try {
            const { ganChonDiaChi } = await import('./DiaChiHanhChinh.js');
            state.addressPicker = await ganChonDiaChi(els.form, 'Tinh_Thanh', 'Phuong_Xa', 'Dia_Chi');
            els.formError.textContent = '';
            els.modalSave.disabled = false;
        } catch (err) {
            els.formError.textContent = err.message || 'Không tải được danh mục địa chỉ.';
        }
    }

    els.form.addEventListener('submit', async ev => {
        ev.preventDefault();
        if (!state.addressPicker || !state.addressPicker.kiemTra() || !els.form.reportValidity()) {
            els.form.reportValidity();
            return;
        }
        const fd = new FormData(els.form);
        const body = {
            Ten_CN: String(fd.get('Ten_CN') || '').trim(),
            Dia_Chi: String(fd.get('Dia_Chi') || '').trim(),
            Tinh_Thanh: String(fd.get('Tinh_Thanh') || '').trim(),
            Phuong_Xa: String(fd.get('Phuong_Xa') || '').trim(),
            SDT: String(fd.get('SDT') || '').trim(),
            Email: String(fd.get('Email') || '').trim(),
        };
        const isEdit = !!state.editingBranchId;
        if (isEdit) body.Ma_CN = state.editingBranchId;
        els.modalSave.disabled = true;
        els.formError.textContent = 'Đang lưu…';
        try {
            const res = await P.api('api/chi-nhanh.php?action=' + (isEdit ? 'cap-nhat' : 'them'), { method: 'POST', body });
            els.modal.close();
            showToast(res.message || 'Đã lưu thông tin chi nhánh.');
            await loadAllData();
            if (isEdit) await openInfoDrawer(state.editingBranchId, true);
        } catch (err) {
            els.formError.textContent = err.message || 'Không thể lưu chi nhánh.';
        } finally {
            els.modalSave.disabled = false;
        }
    });

    async function loadAllData() {
        const epoch = ++state.loadEpoch;
        const r = S.dateRanges(state.period);
        els.range.textContent = r.label;
        els.status.textContent = 'Đang tải dữ liệu mạng lưới chi nhánh…';
        try {
            const [execData, branches, managers, rooms] = await Promise.all([
                RD.executive({ branch: '', period: state.period }),
                RD.get('chi-nhanh.php?action=danh-sach'),
                RD.all('nhan-vien.php?action=danh-sach&role=VT05&work_status=' + encodeURIComponent('Đang Làm Việc')).catch(() => []),
                RD.get('phong.php?action=danh-sach').catch(() => null),
            ]);
            if (epoch !== state.loadEpoch) return;
            state.branches = Array.isArray(branches) ? branches : [];
            state.managersByBranch = new Map();
            for (const m of managers || []) {
                const list = state.managersByBranch.get(m.Ma_CN) || [];
                list.push(m);
                state.managersByBranch.set(m.Ma_CN, list);
            }
            state.roomsByBranch = new Map();
            if (Array.isArray(rooms)) {
                state.totalRooms = rooms.length;
                for (const rm of rooms) {
                    state.roomsByBranch.set(rm.Ma_CN, (state.roomsByBranch.get(rm.Ma_CN) || 0) + 1);
                }
            } else {
                state.totalRooms = null;
            }
            state.perfRows = execData.tabs?.summary?.rows || [];
            state.perfTotals = execData.tabs?.summary?.totals || null;
            els.status.textContent = 'Đã đồng bộ dữ liệu thực tế từ api/chi-nhanh.php, api/bao-cao.php, api/dich-vu-dat-lich.php và api/phong.php.';
            if (state.tab === 'performance') renderPerfTab();
            else renderInfoTab();
        } catch (err) {
            if (epoch !== state.loadEpoch) return;
            els.status.textContent = err.message || 'Không thể tải dữ liệu chi nhánh.';
            if (err.status === 401 && typeof P?.profileError === 'function') P.profileError(err);
        }
    }

    // Event bindings
    root.querySelectorAll('[data-br-tab]').forEach(btn => btn.addEventListener('click', () => setTab(btn.dataset.brTab)));
    els.period.addEventListener('change', () => { state.period = els.period.value; syncUrl(); closeDrawer(); void loadAllData(); });
    els.leftMode.addEventListener('change', () => { state.leftMode = els.leftMode.value; renderPerfCharts(); });
    els.rightMode.addEventListener('change', () => { state.rightMode = els.rightMode.value; renderPerfCharts(); });
    els.search.addEventListener('input', () => { state.search = els.search.value; renderInfoTab(); });
    els.statusFilter.addEventListener('change', () => { state.statusFilter = els.statusFilter.value; renderInfoTab(); });
    els.addBtn.addEventListener('click', () => openBranchModal(null));
    els.drawerClose.addEventListener('click', closeDrawer);
    els.modalClose.addEventListener('click', () => els.modal.close());
    els.modalCancel.addEventListener('click', () => els.modal.close());

    els.perfPanel.addEventListener('pointerover', ev => {
        const el = ev.target.closest('[data-branch-id]');
        if (el) applyLinkedHighlight(el.dataset.branchId);
    });
    els.perfPanel.addEventListener('pointerleave', () => applyLinkedHighlight(null), true);
    els.perfPanel.addEventListener('click', ev => {
        const sortBtn = ev.target.closest('[data-perf-sort]');
        if (sortBtn) {
            const k = sortBtn.dataset.perfSort;
            state.sortDir = state.sortKey === k ? -state.sortDir : (k === 'name' ? 1 : -1);
            state.sortKey = k;
            renderPerfTable();
            return;
        }
        const br = ev.target.closest('[data-branch-id]');
        if (br) void openPerfDrawer(br.dataset.branchId);
    });
    els.infoTableBody.addEventListener('click', ev => {
        const tr = ev.target.closest('[data-info-branch]');
        if (tr) void openInfoDrawer(tr.dataset.infoBranch);
    });

    S.bindPlotTooltips(els.perfPanel, plot => (plot?.id === 'vt06-br-left-plot' ? state.charts.left.tips : state.charts.right.tips), tooltip);
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { tooltip.hide(); if (!els.drawer.hidden) closeDrawer(); } });
    document.addEventListener('scroll', () => tooltip.hide(), true);

    setTab(state.tab);
    void loadAllData();
})();
