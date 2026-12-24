'use strict';
(() => {
    const root = document.getElementById('vt06-catalog');
    if (!root || !window.VT06Shared || !window.ReintegrationData) return;

    const S = window.VT06Shared;
    const RD = window.ReintegrationData;
    const tooltip = S.createTooltip();

    const els = {
        status: document.getElementById('vt06-cat-status'),
        drawer: document.getElementById('vt06-cat-drawer'),
        drawerTitle: document.getElementById('vt06-cat-drawer-title'),
        drawerBody: document.getElementById('vt06-cat-drawer-body'),
        drawerFoot: document.getElementById('vt06-cat-drawer-foot'),
        drawerClose: document.getElementById('vt06-cat-drawer-close'),
        modal: document.getElementById('vt06-cat-modal'),
        modalTitle: document.getElementById('vt06-cat-modal-title'),
        modalBody: document.getElementById('vt06-cat-modal-body'),
        modalFoot: document.getElementById('vt06-cat-modal-foot'),
        modalClose: document.getElementById('vt06-cat-modal-close'),
    };

    // Operational reference policies (read-only until DB adds Chinh_Sach table)
    const POLICIES = [
        {
            id: 'POL-01',
            code: 'CS-DV-01',
            title: 'Chính sách đặt lịch & cung cấp dịch vụ Grooming',
            group: 'Dịch vụ',
            status: 'Tài liệu tham chiếu (Đang áp dụng)',
            effective: 'Hiệu lực theo quy chuẩn vận hành hiện hành',
            sections: [
                { heading: 'Điều kiện mở dịch vụ tại chi nhánh', items: ['Dịch vụ chỉ được đặt khi cả chi nhánh, danh mục dịch vụ và bản ghi dịch vụ đều ở trạng thái Hoạt Động.', 'Cấu hình bật/tắt theo chi nhánh được quản lý trực tiếp qua bảng Dich_Vu_Chi_Nhanh (công tắc Dang_Mo).'] },
                { heading: 'Tiếp nhận theo loại thú cưng', items: ['Mỗi dịch vụ khai báo rõ đối tượng tiếp nhận: Chó, Mèo hoặc Cả Hai.', 'Thời lượng thực hiện tính theo phút nguyên dương để xếp khung giờ chăm sóc.'] },
            ],
        },
        {
            id: 'POL-02',
            code: 'CS-LT-02',
            title: 'Tiêu chuẩn phòng lưu trú & bảng giá gói giờ',
            group: 'Lưu trú',
            status: 'Tài liệu tham chiếu (Đang áp dụng)',
            effective: 'Hiệu lực theo quy chuẩn F19 hiện hành',
            sections: [
                { heading: 'Tiêu chuẩn sức chứa & cân nặng', items: ['Tổng giới hạn cân nặng không được nhỏ hơn giới hạn cân nặng của từng thú cưng.', 'Các thú cưng ở chung một phòng phải cùng chủ sở hữu và cùng loài phù hợp loại phòng.'] },
                { heading: 'Cấu trúc gói giá lưu trú', items: ['Hệ thống hỗ trợ 4 mốc gói chuẩn: 1 giờ, 24 giờ (1 ngày), 72 giờ (3 ngày) và 168 giờ (7 ngày).', 'Loại phòng chỉ đủ điều kiện công khai khi có ít nhất 1 phòng hoạt động và gói 1 giờ đang kích hoạt.'] },
            ],
        },
        {
            id: 'POL-03',
            code: 'CS-SP-03',
            title: 'Quản trị danh mục sản phẩm, SKU & quy tắc xóa có điều kiện',
            group: 'Sản phẩm',
            status: 'Tài liệu tham chiếu (Đang áp dụng)',
            effective: 'Hiệu lực theo quy chuẩn quản trị sản phẩm VT06',
            sections: [
                { heading: 'Khởi tạo SKU & tồn kho', items: ['SKU mới chỉ được tạo trên sản phẩm đang Hoạt Động và tự động khởi tạo bản ghi tồn kho tại các kho chi nhánh đang hoạt động.', 'Tổ hợp (Tên phân loại, Kích thước, Màu sắc) phải duy nhất trong cùng một sản phẩm.'] },
                { heading: 'Quy tắc xóa & ngừng bán', items: ['Hệ thống chặn ngừng bán/xóa (HTTP 409) khi còn tồn kho, hàng giữ, nghiệp vụ mở hoặc định mức vật tư dịch vụ tham chiếu.', 'Sản phẩm/SKU chưa phát sinh lịch sử giao dịch sẽ được xóa cứng (disposition: deleted); đã có lịch sử giao dịch sẽ chuyển sang Ngừng Hoạt Động (disposition: deactivated).'] },
            ],
        },
        {
            id: 'POL-04',
            code: 'CS-CN-04',
            title: 'Quy chuẩn vận hành chi nhánh & kho liên kết',
            group: 'Chi nhánh',
            status: 'Tài liệu tham chiếu (Đang áp dụng)',
            effective: 'Hiệu lực theo quy chuẩn F12 hiện hành',
            sections: [
                { heading: 'Đồng bộ chi nhánh và kho', items: ['Mỗi chi nhánh tạo mới tự động đi kèm 1 kho chi nhánh tương ứng và đồng bộ trạng thái Hoạt Động / Ngừng Hoạt Động.', 'Địa chỉ chi nhánh bắt buộc chuẩn hóa theo danh mục hành chính Tỉnh/Thành — Phường/Xã.'] },
                { heading: 'Điều kiện ngừng hoạt động chi nhánh', items: ['Trước khi chuyển chi nhánh sang Ngừng Hoạt Động, hệ thống kiểm tra tự động các ràng buộc tồn kho, đơn hàng và lịch dịch vụ đang mở.'] },
            ],
        },
    ];

    const state = {
        tab: root.dataset.initialTab || 'services',
        selected: { tab: null, id: null },
        charts: {},
        // Shared
        branches: [],
        execData: null,
        curReport: null,
        prevReport: null,
        // Services
        svcCategories: [],
        services: [],
        svcSearch: '',
        svcCatFilter: '',
        svcStatusFilter: '',
        // Room Types
        roomTypes: [],
        rooms: [],
        physicalRooms: [],
        rtSearch: '',
        // Products
        prdCategories: [],
        products: [],
        prdSearch: '',
        prdCatFilter: '',
        prdTypeFilter: '',
        prdStatusFilter: '',
        // Policies
        polSearch: '',
        polSelectedId: POLICIES[0].id,
        loaded: { services: false, 'room-types': false, products: false, shared: false },
    };

    const showToast = msg => { if (typeof window.notify === 'function') window.notify(msg); };
    const formatPriceInput = v => {
        if (v === null || v === undefined || v === '') return '';
        const n = Number(v);
        if (!Number.isFinite(n)) return String(v);
        return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
    };

    function syncUrl() {
        const u = new URL(location.href);
        u.searchParams.set('tab', state.tab);
        history.replaceState(null, '', u);
    }

    function closeDrawer() {
        els.drawer.hidden = true;
        state.selected = { tab: null, id: null };
        root.querySelectorAll('tbody tr[aria-selected="true"]').forEach(tr => tr.setAttribute('aria-selected', 'false'));
    }

    function openModal(title, bodyHtml, footHtml) {
        els.modalTitle.textContent = title;
        els.modalBody.innerHTML = bodyHtml;
        els.modalFoot.innerHTML = footHtml;
        els.modal.showModal();
    }

    async function ensureSharedData() {
        if (state.loaded.shared) return;
        const r = S.dateRanges('month');
        const [branches, execData, curRep, prevRep] = await Promise.all([
            RD.get('chi-nhanh.php?action=danh-sach').catch(() => []),
            RD.executive({ branch: '', period: 'month' }).catch(() => null),
            RD.get(`bao-cao.php?action=tong-quan-he-thong&tu_ngay=${r.curStart}&den_ngay=${r.curEnd}`).catch(() => null),
            RD.get(`bao-cao.php?action=tong-quan-he-thong&tu_ngay=${r.prevStart}&den_ngay=${r.prevEnd}`).catch(() => null),
        ]);
        state.branches = Array.isArray(branches) ? branches : [];
        state.execData = execData;
        state.curReport = curRep;
        state.prevReport = prevRep;
        state.loaded.shared = true;
    }

    // ==================== TAB 1: DỊCH VỤ ====================
    async function loadServicesTab() {
        els.status.textContent = 'Đang tải danh mục & dịch vụ…';
        await ensureSharedData();
        const [cats, svcs] = await Promise.all([
            RD.get('danh-muc-dich-vu.php?action=danh-sach'),
            RD.get('dich-vu.php?action=danh-sach'),
        ]);
        state.svcCategories = Array.isArray(cats) ? cats : [];
        state.services = Array.isArray(svcs) ? svcs : [];
        state.loaded.services = true;
        renderServicesTab();
        els.status.textContent = 'Đã kết nối api/danh-muc-dich-vu.php, api/dich-vu.php và thống kê lịch dịch vụ tháng hiện tại.';
    }

    function renderServicesTab() {
        const svcTab = state.execData?.tabs?.services;
        const activeBranches = state.branches.filter(b => b.Trang_Thai === 'Hoạt Động').length;
        const curUses = svcTab ? (Number(svcTab.kpis?.grooming?.current || 0) + Number(svcTab.kpis?.combined?.current || 0)) : null;
        const prevUses = svcTab ? (Number(svcTab.kpis?.grooming?.previous || 0) + Number(svcTab.kpis?.combined?.previous || 0)) : null;
        const curRev = svcTab?.kpis?.revenue?.current ?? null;
        const prevRev = svcTab?.kpis?.revenue?.previous ?? null;

        document.getElementById('vt06-svc-kpis').innerHTML = `
            <article><h3>Danh mục dịch vụ</h3><div class="vt06-kpi-val">${S.num(state.svcCategories.length, 0)}</div><div class="vt06-kpi-sub">${state.services.length} dịch vụ đang quản lý</div></article>
            <article><h3>Lượt sử dụng (tháng)</h3><div class="vt06-kpi-val">${S.valid(curUses) ? S.num(curUses, 0) : '—'}<small>lượt</small></div><div class="vt06-kpi-sub">${S.trendHtml(curUses, prevUses)}</div></article>
            <article><h3>Doanh thu dịch vụ (tháng)</h3><div class="vt06-kpi-val">${S.valid(curRev) ? S.num(curRev, 1) : '—'}<small>tr.</small></div><div class="vt06-kpi-sub">${S.trendHtml(curRev, prevRev)}</div></article>
            <article><h3>Chi nhánh cung cấp</h3><div class="vt06-kpi-val">${S.num(activeBranches, 0)}<small>/ ${state.branches.length}</small></div><div class="vt06-kpi-sub">Chi nhánh đang hoạt động</div></article>
        `;

        // Charts: Left = Grouped Horizontal Bar (Grooming / Lưu trú / Kết hợp usage current vs previous)
        const usageItems = svcTab ? [
            { id: 'grooming', name: 'Grooming lẻ', a: svcTab.kpis?.grooming?.current, b: svcTab.kpis?.grooming?.previous },
            { id: 'stays', name: 'Lưu trú', a: svcTab.kpis?.stays?.current, b: svcTab.kpis?.stays?.previous },
            { id: 'combined', name: 'Grooming + Lưu trú', a: svcTab.kpis?.combined?.current, b: svcTab.kpis?.combined?.previous },
        ] : [];
        state.charts['vt06-svc-left-plot'] = S.groupedHorizontal(usageItems, {
            seriesA: { label: 'Tháng này', color: S.C.blue },
            seriesB: { label: 'Tháng trước', color: S.C.gray },
            unit: ' lượt',
            emptyMsg: 'Chưa có lượt sử dụng dịch vụ trong kỳ',
        });
        document.getElementById('vt06-svc-left-plot').innerHTML = state.charts['vt06-svc-left-plot'].html;

        // Right = Heatmap (Service group x Branch)
        const heatRows = [
            { id: 'grooming', name: 'Grooming' },
            { id: 'stays', name: 'Lưu trú' },
            { id: 'combined', name: 'Kết hợp' },
        ];
        const heatCols = (svcTab?.rows || []).map(r => ({ id: r.id, name: r.name }));
        const heatMap = new Map();
        for (const r of svcTab?.rows || []) {
            heatMap.set('grooming|' + r.id, r.grooming?.current ?? 0);
            heatMap.set('stays|' + r.id, r.stays?.current ?? 0);
            heatMap.set('combined|' + r.id, r.combined?.current ?? 0);
        }
        state.charts['vt06-svc-right-plot'] = S.matrixHeatmap(heatRows, heatCols, heatMap, {
            unit: ' lượt',
            emptyMsg: 'Chưa có ma trận lượt sử dụng theo chi nhánh',
        });
        document.getElementById('vt06-svc-right-plot').innerHTML = state.charts['vt06-svc-right-plot'].html;

        // Category filter dropdown
        const catSel = document.getElementById('vt06-svc-cat-filter');
        catSel.innerHTML = '<option value="">Tất cả danh mục</option>' + state.svcCategories.map(c => `<option value="${S.esc(c.Ma_DM_DV)}" ${state.svcCatFilter === c.Ma_DM_DV ? 'selected' : ''}>${S.esc(c.Ten_DM_DV)}</option>`).join('');

        // Table
        const q = S.normVi(state.svcSearch);
        const filtered = state.services.filter(d => {
            if (state.svcCatFilter && d.Ma_DM_DV !== state.svcCatFilter) return false;
            if (state.svcStatusFilter && d.Trang_Thai !== state.svcStatusFilter) return false;
            if (!q) return true;
            return S.normVi([d.Ma_DV, d.Ten_DV, d.Ten_DM_DV, d.Loai_TC_Tiep_Nhan].join(' ')).includes(q);
        });
        document.querySelector('#vt06-svc-table tbody').innerHTML = filtered.length ? filtered.map(d => {
            const active = d.Trang_Thai === 'Hoạt Động';
            return `<tr data-svc-id="${S.esc(d.Ma_DV)}" aria-selected="${state.selected.tab === 'services' && state.selected.id === d.Ma_DV}">
                <td><strong>${S.esc(d.Ma_DV)}</strong></td>
                <td><span class="vt06-row-link">${S.esc(d.Ten_DV)}</span></td>
                <td>${S.esc(d.Ten_DM_DV || '—')}</td>
                <td>${S.esc(d.Loai_TC_Tiep_Nhan || '—')}</td>
                <td class="num">${S.num(Number(d.Thoi_Luong_Phut), 0)} phút</td>
                <td class="num">${S.vnd(d.Gia_DV)}</td>
                <td><span class="vt06-status-dot ${active ? 'is-active' : 'is-inactive'}"><i></i>${S.esc(d.Trang_Thai)}</span></td>
            </tr>`;
        }).join('') : '<tr><td colspan="7">Không có dịch vụ phù hợp.</td></tr>';
    }

    async function openServiceDrawer(maDV, force = false) {
        if (!force && state.selected.tab === 'services' && state.selected.id === maDV && !els.drawer.hidden) { closeDrawer(); return; }
        const svc = state.services.find(s => s.Ma_DV === maDV);
        if (!svc) return;
        state.selected = { tab: 'services', id: maDV };
        renderServicesTab();
        els.drawerTitle.textContent = svc.Ten_DV;
        els.drawerBody.innerHTML = '<p role="status">Đang tải cấu hình chi nhánh cung cấp…</p>';
        els.drawerFoot.innerHTML = '';
        els.drawer.hidden = false;

        try {
            const cfg = await RD.get('dich-vu.php?action=chi-nhanh-theo-dich-vu&ma_dv=' + encodeURIComponent(maDV));
            if (state.selected.id !== maDV) return;
            const active = svc.Trang_Thai === 'Hoạt Động';
            const branches = Array.isArray(cfg?.Chi_Nhanh) ? cfg.Chi_Nhanh : [];

            els.drawerBody.innerHTML = `
                <div class="vt06-drawer-section">
                    <h4>Thông tin dịch vụ</h4>
                    <dl class="vt06-kv">
                        <dt>Mã dịch vụ</dt><dd>${S.esc(svc.Ma_DV)}</dd>
                        <dt>Danh mục</dt><dd>${S.esc(svc.Ten_DM_DV)} (${S.esc(svc.Danh_Muc_Trang_Thai)})</dd>
                        <dt>Loại thú cưng</dt><dd>${S.esc(svc.Loai_TC_Tiep_Nhan)}</dd>
                        <dt>Thời lượng</dt><dd>${S.num(Number(svc.Thoi_Luong_Phut), 0)} phút</dd>
                        <dt>Giá dịch vụ</dt><dd>${S.vnd(svc.Gia_DV)}</dd>
                        <dt>Trạng thái</dt><dd><span class="vt06-status-dot ${active ? 'is-active' : 'is-inactive'}"><i></i>${S.esc(svc.Trang_Thai)}</span></dd>
                        <dt>Mô tả</dt><dd>${S.esc(svc.Mo_Ta || '—')}</dd>
                    </dl>
                </div>
                <div class="vt06-drawer-section">
                    <h4>Cung cấp theo chi nhánh</h4>
                    <div id="vt06-svc-branch-toggles">
                        ${branches.length ? branches.map(b => {
                            const canOpen = active && svc.Danh_Muc_Trang_Thai === 'Hoạt Động' && b.Chi_Nhanh_Trang_Thai === 'Hoạt Động';
                            return `<div class="vt06-toggle-row">
                                <div>
                                    <strong>${S.esc(b.Ten_CN)}</strong>
                                    <div class="vt06-sku-meta">${S.esc(b.Ma_CN)} · ${b.Du_Dieu_Kien_Cung_Cap ? 'Đang cung cấp' : (b.Dang_Mo ? 'Đang bật (chưa đủ điều kiện)' : 'Đang tắt')}</div>
                                </div>
                                <label class="vt06-switch" title="${canOpen || b.Dang_Mo ? 'Bật/tắt cung cấp dịch vụ tại chi nhánh' : 'Chi nhánh/dịch vụ/danh mục đang ngừng hoạt động'}">
                                    <input type="checkbox" data-svc-cn-toggle="${S.esc(b.Ma_CN)}" ${b.Dang_Mo ? 'checked' : ''} ${(!canOpen && !b.Dang_Mo) ? 'disabled' : ''}>
                                    <span class="vt06-switch-track"></span>
                                </label>
                            </div>`;
                        }).join('') : '<p class="vt06-sku-meta">Chưa có chi nhánh nào.</p>'}
                    </div>
                </div>
            `;
            els.drawerFoot.innerHTML = `
                <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-svc-edit-btn">Chỉnh sửa</button>
                <button type="button" class="vt06-btn ${active ? 'vt06-btn-danger' : ''}" id="vt06-svc-status-btn">${active ? 'Ngừng hoạt động' : 'Mở lại hoạt động'}</button>
            `;
            document.getElementById('vt06-svc-edit-btn').addEventListener('click', () => openServiceModal(svc));
            document.getElementById('vt06-svc-status-btn').addEventListener('click', async () => {
                const next = active ? 'Ngừng Hoạt Động' : 'Hoạt Động';
                if (!confirm(`Chuyển dịch vụ "${svc.Ten_DV}" sang ${next}?`)) return;
                try {
                    const res = await P.api('api/dich-vu.php?action=cap-nhat-trang-thai', { method: 'POST', body: { Ma_DV: svc.Ma_DV, Trang_Thai: next } });
                    showToast(res.message || 'Đã cập nhật trạng thái dịch vụ.');
                    await loadServicesTab();
                    await openServiceDrawer(svc.Ma_DV, true);
                } catch (err) { showToast(err.message || 'Không thể cập nhật trạng thái.'); }
            });
            document.getElementById('vt06-svc-branch-toggles')?.addEventListener('change', async ev => {
                const cb = ev.target.closest('[data-svc-cn-toggle]');
                if (!cb) return;
                const maCN = cb.dataset.svcCnToggle;
                const nextOpen = cb.checked;
                cb.disabled = true;
                try {
                    const res = await P.api('api/dich-vu.php?action=cap-nhat-dich-vu-chi-nhanh', {
                        method: 'POST',
                        body: { Ma_CN: maCN, Ma_DV: maDV, Dang_Mo: nextOpen },
                    });
                    showToast(res.message || `Đã ${nextOpen ? 'mở' : 'tắt'} dịch vụ tại ${maCN}.`);
                    await openServiceDrawer(maDV, true);
                } catch (err) {
                    cb.checked = !nextOpen;
                    cb.disabled = false;
                    showToast(err.message || 'Không thể cập nhật cấu hình chi nhánh.');
                }
            });
        } catch (err) {
            els.drawerBody.innerHTML = `<p class="vt06-form-error" role="alert">${S.esc(err.message || 'Không tải được cấu hình chi nhánh.')}</p>`;
        }
    }

    function openServiceModal(record = null) {
        const activeCats = state.svcCategories.filter(c => c.Trang_Thai === 'Hoạt Động' || c.Ma_DM_DV === record?.Ma_DM_DV);
        openModal(
            record ? `Chỉnh sửa dịch vụ ${record.Ma_DV}` : 'Thêm dịch vụ mới',
            `<form id="vt06-svc-form" class="vt06-form-grid">
                <label class="vt06-form-field full">Tên dịch vụ *<input type="text" name="Ten_DV" maxlength="150" required value="${S.esc(record?.Ten_DV || '')}"></label>
                <label class="vt06-form-field">Danh mục dịch vụ *
                    <select name="Ma_DM_DV" required>
                        ${activeCats.map(c => `<option value="${S.esc(c.Ma_DM_DV)}" ${c.Ma_DM_DV === record?.Ma_DM_DV ? 'selected' : ''}>${S.esc(c.Ten_DM_DV)}</option>`).join('')}
                    </select>
                </label>
                <label class="vt06-form-field">Loại thú cưng *
                    <select name="Loai_TC_Tiep_Nhan" required>
                        ${['Chó', 'Mèo', 'Cả Hai'].map(v => `<option value="${v}" ${v === (record?.Loai_TC_Tiep_Nhan || 'Cả Hai') ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                </label>
                <label class="vt06-form-field">Giá dịch vụ (VNĐ) *<input type="text" name="Gia_DV" required pattern="[0-9]+(\\.[0-9]{1,2})?" value="${S.esc(formatPriceInput(record?.Gia_DV))}"></label>
                <label class="vt06-form-field">Thời lượng (phút) *<input type="number" name="Thoi_Luong_Phut" min="1" step="1" required value="${S.esc(record?.Thoi_Luong_Phut ?? 60)}"></label>
                <label class="vt06-form-field full">Mô tả<textarea name="Mo_Ta">${S.esc(record?.Mo_Ta || '')}</textarea></label>
            </form><p class="vt06-form-error" id="vt06-modal-err" role="alert"></p>`,
            `<button type="button" class="vt06-btn" id="vt06-m-cancel">Hủy</button>
             <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-m-save">Lưu dịch vụ</button>`
        );
        document.getElementById('vt06-m-cancel').addEventListener('click', () => els.modal.close());
        document.getElementById('vt06-m-save').addEventListener('click', async () => {
            const form = document.getElementById('vt06-svc-form');
            const errEl = document.getElementById('vt06-modal-err');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const moTa = String(fd.get('Mo_Ta') || '').trim();
            const body = {
                Ma_DM_DV: String(fd.get('Ma_DM_DV') || ''),
                Ten_DV: String(fd.get('Ten_DV') || '').trim(),
                Gia_DV: String(fd.get('Gia_DV') || '').trim(),
                Thoi_Luong_Phut: Number(fd.get('Thoi_Luong_Phut')),
                Loai_TC_Tiep_Nhan: String(fd.get('Loai_TC_Tiep_Nhan') || ''),
                Mo_Ta: moTa === '' ? null : moTa,
            };
            if (record) body.Ma_DV = record.Ma_DV;
            errEl.textContent = 'Đang lưu…';
            try {
                const res = await P.api('api/dich-vu.php?action=' + (record ? 'cap-nhat' : 'them'), { method: 'POST', body });
                els.modal.close();
                showToast(res.message || 'Đã lưu dịch vụ.');
                await loadServicesTab();
                if (record) await openServiceDrawer(record.Ma_DV, true);
            } catch (err) { errEl.textContent = err.message || 'Không thể lưu dịch vụ.'; }
        });
    }

    function openServiceCategoriesModal() {
        const renderBody = (editCat = null) => {
            openModal(
                'Quản lý danh mục dịch vụ',
                `<div class="vt06-cat-list">
                    ${state.svcCategories.length ? state.svcCategories.map(c => {
                        const active = c.Trang_Thai === 'Hoạt Động';
                        return `<div class="vt06-cat-row">
                            <div class="vt06-cat-row-info">
                                <strong>${S.esc(c.Ten_DM_DV)} (${S.esc(c.Ma_DM_DV)})</strong>
                                <small>${S.esc(c.Trang_Thai)}${c.Mo_Ta ? ' · ' + S.esc(c.Mo_Ta) : ''}</small>
                            </div>
                            <div class="vt06-cat-row-actions">
                                <button type="button" class="vt06-btn vt06-btn-sm" data-svccat-edit="${S.esc(c.Ma_DM_DV)}">Sửa</button>
                                <button type="button" class="vt06-btn vt06-btn-sm ${active ? 'vt06-btn-danger' : ''}" data-svccat-toggle="${S.esc(c.Ma_DM_DV)}">${active ? 'Ngừng' : 'Mở lại'}</button>
                            </div>
                        </div>`;
                    }).join('') : '<p class="vt06-sku-meta">Chưa có danh mục dịch vụ.</p>'}
                </div>
                <form id="vt06-svccat-form" class="vt06-form-grid">
                    <label class="vt06-form-field full">${editCat ? `Sửa danh mục ${editCat.Ma_DM_DV}` : 'Thêm danh mục mới'} *<input type="text" name="Ten_DM_DV" maxlength="100" required value="${S.esc(editCat?.Ten_DM_DV || '')}"></label>
                    <label class="vt06-form-field full">Mô tả<textarea name="Mo_Ta">${S.esc(editCat?.Mo_Ta || '')}</textarea></label>
                </form>
                <p class="vt06-form-error" id="vt06-modal-err" role="alert"></p>`,
                `${editCat ? '<button type="button" class="vt06-btn" id="vt06-m-reset">Thêm mới</button>' : ''}
                 <button type="button" class="vt06-btn" id="vt06-m-cancel">Đóng</button>
                 <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-m-save">${editCat ? 'Cập nhật' : 'Thêm danh mục'}</button>`
            );
            document.getElementById('vt06-m-cancel').addEventListener('click', () => els.modal.close());
            document.getElementById('vt06-m-reset')?.addEventListener('click', () => renderBody(null));
            els.modalBody.querySelectorAll('[data-svccat-edit]').forEach(btn => btn.addEventListener('click', () => {
                renderBody(state.svcCategories.find(c => c.Ma_DM_DV === btn.dataset.svccatEdit));
            }));
            els.modalBody.querySelectorAll('[data-svccat-toggle]').forEach(btn => btn.addEventListener('click', async () => {
                const c = state.svcCategories.find(x => x.Ma_DM_DV === btn.dataset.svccatToggle);
                if (!c) return;
                const next = c.Trang_Thai === 'Hoạt Động' ? 'Ngừng Hoạt Động' : 'Hoạt Động';
                try {
                    const res = await P.api('api/danh-muc-dich-vu.php?action=cap-nhat-trang-thai', { method: 'POST', body: { Ma_DM_DV: c.Ma_DM_DV, Trang_Thai: next } });
                    showToast(res.message || 'Đã cập nhật trạng thái danh mục.');
                    await loadServicesTab();
                    renderBody(null);
                } catch (err) { document.getElementById('vt06-modal-err').textContent = err.message; }
            }));
            document.getElementById('vt06-m-save').addEventListener('click', async () => {
                const form = document.getElementById('vt06-svccat-form');
                const errEl = document.getElementById('vt06-modal-err');
                if (!form.reportValidity()) return;
                const fd = new FormData(form);
                const moTa = String(fd.get('Mo_Ta') || '').trim();
                const body = { Ten_DM_DV: String(fd.get('Ten_DM_DV') || '').trim(), Mo_Ta: moTa === '' ? null : moTa };
                if (editCat) body.Ma_DM_DV = editCat.Ma_DM_DV;
                try {
                    const res = await P.api('api/danh-muc-dich-vu.php?action=' + (editCat ? 'cap-nhat' : 'them'), { method: 'POST', body });
                    showToast(res.message || 'Đã lưu danh mục dịch vụ.');
                    await loadServicesTab();
                    renderBody(null);
                } catch (err) { errEl.textContent = err.message; }
            });
        };
        renderBody(null);
    }

    // ==================== TAB 2: LOẠI PHÒNG ====================
    async function loadRoomTypesTab() {
        els.status.textContent = 'Đang tải danh mục loại phòng & dữ liệu lưu trú…';
        await ensureSharedData();
        const [rts, rooms, physical] = await Promise.all([
            RD.get('loai-phong.php?action=danh-sach'),
            RD.get('phong.php?action=danh-sach').catch(() => []),
            RD.get('dich-vu-dat-lich.php?action=phong').catch(() => []),
        ]);
        state.roomTypes = Array.isArray(rts) ? rts : [];
        state.rooms = Array.isArray(rooms) ? rooms : [];
        state.physicalRooms = Array.isArray(physical) ? physical : [];
        state.loaded['room-types'] = true;
        renderRoomTypesTab();
        els.status.textContent = 'Đã kết nối api/loai-phong.php, api/phong.php và lịch lưu trú từ api/dich-vu-dat-lich.php.';
    }

    function computeRoomTypeStats() {
        const r = S.dateRanges('month');
        const overlaps = (a1, a2, b1, b2) => a1 <= b2 && a2 >= b1;
        const roomCount = new Map(), curStays = new Map(), prevStays = new Map(), branchesWithRoom = new Set();
        for (const rm of state.rooms) {
            roomCount.set(rm.Ma_Loai_Phong, (roomCount.get(rm.Ma_Loai_Phong) || 0) + 1);
            if (rm.Ma_CN) branchesWithRoom.add(rm.Ma_CN);
        }
        const typeByName = new Map(state.roomTypes.map(t => [t.Ten_Loai_Phong, t.Ma_Loai_Phong]));
        for (const pr of state.physicalRooms) {
            const id = pr.Ma_Loai_Phong || typeByName.get(pr.Ten_Loai_Phong);
            if (!id) continue;
            for (const st of pr.Lich || []) {
                const s1 = String(st.Nhan_Phong_Du_Kien || '').slice(0, 10);
                const s2 = String(st.Tra_Phong_Du_Kien || s1).slice(0, 10);
                if (!s1) continue;
                if (overlaps(s1, s2, r.curStart, r.curEnd)) curStays.set(id, (curStays.get(id) || 0) + 1);
                if (overlaps(s1, s2, r.prevStart, r.prevEnd)) prevStays.set(id, (prevStays.get(id) || 0) + 1);
            }
        }
        return { roomCount, curStays, prevStays, branchesWithRoom };
    }

    function renderRoomTypesTab() {
        const stats = computeRoomTypeStats();
        const totalCurStays = [...stats.curStays.values()].reduce((a, b) => a + b, 0);
        const totalPrevStays = [...stats.prevStays.values()].reduce((a, b) => a + b, 0);

        document.getElementById('vt06-rt-kpis').innerHTML = `
            <article><h3>Loại phòng</h3><div class="vt06-kpi-val">${S.num(state.roomTypes.length, 0)}</div><div class="vt06-kpi-sub">Hạng phòng toàn hệ thống</div></article>
            <article><h3>Tổng số phòng</h3><div class="vt06-kpi-val">${S.num(state.rooms.length, 0)}</div><div class="vt06-kpi-sub">Phòng vật lý hiện có</div></article>
            <article><h3>Lượt lưu trú (tháng)</h3><div class="vt06-kpi-val">${S.num(totalCurStays, 0)}<small>lượt</small></div><div class="vt06-kpi-sub">${S.trendHtml(totalCurStays, totalPrevStays)}</div></article>
            <article><h3>Chi nhánh có phòng</h3><div class="vt06-kpi-val">${S.num(stats.branchesWithRoom.size, 0)}<small>/ ${state.branches.length}</small></div><div class="vt06-kpi-sub">Chi nhánh vận hành lưu trú</div></article>
        `;

        const leftItems = state.roomTypes.map(t => ({
            id: t.Ma_Loai_Phong,
            name: t.Ten_Loai_Phong,
            a: stats.roomCount.get(t.Ma_Loai_Phong) || 0,
            b: stats.curStays.get(t.Ma_Loai_Phong) || 0,
        }));
        state.charts['vt06-rt-left-plot'] = S.groupedVertical(leftItems, {
            seriesA: { label: 'Số phòng', color: S.C.blue },
            seriesB: { label: 'Lượt lưu trú (tháng)', color: S.C.teal },
            emptyMsg: 'Chưa có dữ liệu cơ cấu loại phòng',
        });
        document.getElementById('vt06-rt-left-plot').innerHTML = state.charts['vt06-rt-left-plot'].html;

        const rightItems = state.roomTypes.map(t => ({
            id: t.Ma_Loai_Phong,
            name: t.Ten_Loai_Phong,
            a: stats.curStays.get(t.Ma_Loai_Phong) || 0,
            b: stats.prevStays.get(t.Ma_Loai_Phong) || 0,
        }));
        state.charts['vt06-rt-right-plot'] = S.groupedHorizontal(rightItems, {
            seriesA: { label: 'Tháng này', color: S.C.blue },
            seriesB: { label: 'Tháng trước', color: S.C.gray },
            unit: ' lượt',
            emptyMsg: 'Chưa có lượt lưu trú theo loại phòng',
        });
        document.getElementById('vt06-rt-right-plot').innerHTML = state.charts['vt06-rt-right-plot'].html;

        const q = S.normVi(state.rtSearch);
        const filtered = state.roomTypes.filter(t => !q || S.normVi([t.Ma_Loai_Phong, t.Ten_Loai_Phong, t.Loai_TC_Tiep_Nhan || 'Cả hai'].join(' ')).includes(q));
        document.querySelector('#vt06-rt-table tbody').innerHTML = filtered.length ? filtered.map(t => {
            const wText = t.Can_Nang_Toi_Da_Kg ? `${S.num(Number(t.Can_Nang_Toi_Da_Kg), 1)} kg/bé` : 'Không giới hạn';
            return `<tr data-rt-id="${S.esc(t.Ma_Loai_Phong)}" aria-selected="${state.selected.tab === 'room-types' && state.selected.id === t.Ma_Loai_Phong}">
                <td><strong>${S.esc(t.Ma_Loai_Phong)}</strong></td>
                <td><span class="vt06-row-link">${S.esc(t.Ten_Loai_Phong)}</span></td>
                <td>${S.esc(t.Loai_TC_Tiep_Nhan || 'Cả hai')}</td>
                <td class="num">${S.num(Number(t.Suc_Chua_Toi_Da), 0)} bé</td>
                <td class="num">${S.esc(wText)}</td>
                <td class="num">${S.num(stats.roomCount.get(t.Ma_Loai_Phong) || 0, 0)}</td>
                <td class="num">${S.num(stats.curStays.get(t.Ma_Loai_Phong) || 0, 0)}</td>
            </tr>`;
        }).join('') : '<tr><td colspan="7">Không có loại phòng phù hợp.</td></tr>';
    }

    async function openRoomTypeDrawer(maLP, force = false) {
        if (!force && state.selected.tab === 'room-types' && state.selected.id === maLP && !els.drawer.hidden) { closeDrawer(); return; }
        const rt = state.roomTypes.find(t => t.Ma_Loai_Phong === maLP);
        if (!rt) return;
        state.selected = { tab: 'room-types', id: maLP };
        renderRoomTypesTab();
        els.drawerTitle.textContent = rt.Ten_Loai_Phong;
        els.drawerBody.innerHTML = '<p role="status">Đang tải bảng giá gói lưu trú &amp; danh sách phòng…</p>';
        els.drawerFoot.innerHTML = '';
        els.drawer.hidden = false;

        const [rawPrices, rawRooms] = await Promise.all([
            RD.get('bang-gia-luu-tru.php?action=danh-sach&ma_loai_phong=' + encodeURIComponent(maLP)).catch(() => []),
            RD.get('phong.php?action=danh-sach&ma_loai_phong=' + encodeURIComponent(maLP)).catch(() => state.rooms.filter(r => r.Ma_Loai_Phong === maLP)),
        ]);
        if (state.selected.id !== maLP) return;
        const prices = (Array.isArray(rawPrices) ? rawPrices : []).slice().sort((a, b) => Number(a.So_Gio) - Number(b.So_Gio));
        const roomsOfType = Array.isArray(rawRooms) ? rawRooms : [];
        const branchNameById = new Map(state.branches.map(b => [b.Ma_CN, b.Ten_CN]));

        // Group physical rooms by branch
        const roomsByBranch = new Map();
        for (const rm of roomsOfType) {
            const key = rm.Ma_CN || 'KHAC';
            if (!roomsByBranch.has(key)) roomsByBranch.set(key, []);
            roomsByBranch.get(key).push(rm);
        }

        els.drawerBody.innerHTML = `
            <div class="vt06-drawer-section">
                <h4>Tiêu chuẩn loại phòng</h4>
                <dl class="vt06-kv">
                    <dt>Mã loại phòng</dt><dd>${S.esc(rt.Ma_Loai_Phong)}</dd>
                    <dt>Loại thú cưng</dt><dd>${S.esc(rt.Loai_TC_Tiep_Nhan || 'Cả hai (Chó & Mèo)')}</dd>
                    <dt>Sức chứa tối đa</dt><dd>${S.num(Number(rt.Suc_Chua_Toi_Da), 0)} bé</dd>
                    <dt>Cân nặng tối đa/bé</dt><dd>${rt.Can_Nang_Toi_Da_Kg ? S.num(Number(rt.Can_Nang_Toi_Da_Kg), 1) + ' kg' : 'Không giới hạn'}</dd>
                    <dt>Tổng cân nặng tối đa</dt><dd>${rt.Tong_Can_Nang_Toi_Da ? S.num(Number(rt.Tong_Can_Nang_Toi_Da), 1) + ' kg' : 'Không giới hạn'}</dd>
                    <dt>Số phòng vật lý</dt><dd>${S.num(roomsOfType.length, 0)} phòng</dd>
                    <dt>Mô tả</dt><dd>${S.esc(rt.Mo_Ta || '—')}</dd>
                </dl>
            </div>
            <div class="vt06-drawer-section">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                    <h4 style="margin:0">Bảng giá lưu trú (${prices.length})</h4>
                    <button type="button" class="vt06-btn vt06-btn-sm" id="vt06-rt-price-add-btn">+ Thêm gói giá</button>
                </div>
                <div id="vt06-rt-price-list">
                    ${prices.length ? prices.map(p => {
                        const isActive = p.Dang_Hoat_Dong === true || Number(p.Dang_Hoat_Dong) === 1;
                        return `<div class="vt06-sku-item">
                            <div class="vt06-sku-top">
                                <strong>${S.esc(p.Ten_Goi)} (${S.num(Number(p.So_Gio), 0)}h)</strong>
                                <strong>${S.vnd(p.Don_Gia)}</strong>
                            </div>
                            <div class="vt06-sku-meta">${S.esc(p.Ma_BG)} · ${isActive ? 'Đang áp dụng' : 'Ngừng áp dụng'}</div>
                            <div class="vt06-sku-actions">
                                <button type="button" class="vt06-btn vt06-btn-sm" data-price-edit="${S.esc(p.Ma_BG)}">Sửa giá</button>
                                <button type="button" class="vt06-btn vt06-btn-sm ${isActive ? 'vt06-btn-danger' : ''}" data-price-toggle="${S.esc(p.Ma_BG)}">${isActive ? 'Ngừng áp dụng' : 'Áp dụng'}</button>
                            </div>
                        </div>`;
                    }).join('') : '<p class="vt06-sku-meta">Chưa có gói giá nào (1h / 24h / 72h / 168h).</p>'}
                </div>
            </div>
            <div class="vt06-drawer-section">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                    <h4 style="margin:0">Phòng vật lý theo chi nhánh (${roomsOfType.length})</h4>
                    <button type="button" class="vt06-btn vt06-btn-sm" id="vt06-rt-room-add-btn">+ Thêm phòng</button>
                </div>
                <div id="vt06-rt-room-list">
                    ${roomsOfType.length ? [...roomsByBranch.entries()].map(([maCN, list]) => {
                        const bName = branchNameById.get(maCN) || list[0]?.Ten_CN || maCN;
                        return `<div style="margin-bottom:10px">
                            <div class="vt06-sku-meta" style="font-weight:600;margin-bottom:4px">${S.esc(bName)} (${S.esc(maCN)}) · ${list.length} phòng</div>
                            ${list.map(rm => {
                                const ready = rm.Trang_Thai === 'Sẵn Sàng';
                                return `<div class="vt06-sku-item">
                                    <div class="vt06-sku-top">
                                        <strong>${S.esc(rm.Ten_Phong)}</strong>
                                        <span class="vt06-status-dot ${ready ? 'is-active' : 'is-inactive'}"><i></i>${S.esc(rm.Trang_Thai)}</span>
                                    </div>
                                    <div class="vt06-sku-meta">${S.esc(rm.Ma_Phong)} · Khu vực: ${S.esc(rm.Khu_Vuc || '—')}</div>
                                    <div class="vt06-sku-actions">
                                        <button type="button" class="vt06-btn vt06-btn-sm" data-room-edit="${S.esc(rm.Ma_Phong)}">Sửa phòng / trạng thái</button>
                                    </div>
                                </div>`;
                            }).join('')}
                        </div>`;
                    }).join('') : '<p class="vt06-sku-meta">Chưa có phòng vật lý nào thuộc loại phòng này.</p>'}
                </div>
            </div>
        `;
        els.drawerFoot.innerHTML = `
            <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-rt-edit-btn">Chỉnh sửa</button>
            <button type="button" class="vt06-btn" id="vt06-rt-prices-btn">+ Gói giá</button>
            <button type="button" class="vt06-btn" id="vt06-rt-rooms-btn">+ Phòng</button>
        `;
        document.getElementById('vt06-rt-edit-btn').addEventListener('click', () => openRoomTypeModal(rt));
        document.getElementById('vt06-rt-prices-btn').addEventListener('click', () => openRoomPriceModal(rt, null));
        document.getElementById('vt06-rt-rooms-btn').addEventListener('click', () => openRoomModal(rt, null));
        document.getElementById('vt06-rt-price-add-btn')?.addEventListener('click', () => openRoomPriceModal(rt, null));
        document.getElementById('vt06-rt-room-add-btn')?.addEventListener('click', () => openRoomModal(rt, null));

        document.getElementById('vt06-rt-price-list')?.addEventListener('click', async ev => {
            const editBtn = ev.target.closest('[data-price-edit]');
            const toggleBtn = ev.target.closest('[data-price-toggle]');
            if (editBtn) {
                const p = prices.find(x => x.Ma_BG === editBtn.dataset.priceEdit);
                if (p) openRoomPriceModal(rt, p);
            } else if (toggleBtn) {
                const p = prices.find(x => x.Ma_BG === toggleBtn.dataset.priceToggle);
                if (!p) return;
                const nextActive = !(p.Dang_Hoat_Dong === true || Number(p.Dang_Hoat_Dong) === 1);
                try {
                    const res = await P.api('api/bang-gia-luu-tru.php?action=cap-nhat-trang-thai', {
                        method: 'POST',
                        body: { Ma_BG: p.Ma_BG, Dang_Hoat_Dong: nextActive },
                    });
                    const warn = Array.isArray(res?.data?.warnings) && res.data.warnings.length ? ' (' + res.data.warnings.join('; ') + ')' : '';
                    showToast((res.message || 'Đã cập nhật trạng thái gói giá.') + warn);
                    await openRoomTypeDrawer(maLP, true);
                } catch (err) { showToast(err.message || 'Không thể cập nhật trạng thái gói giá.'); }
            }
        });

        document.getElementById('vt06-rt-room-list')?.addEventListener('click', ev => {
            const editBtn = ev.target.closest('[data-room-edit]');
            if (!editBtn) return;
            const rm = roomsOfType.find(x => x.Ma_Phong === editBtn.dataset.roomEdit);
            if (rm) openRoomModal(rt, rm);
        });
    }

    function openRoomPriceModal(rt, price = null) {
        const HOURS = [
            { h: 1, label: '1 giờ (theo giờ)', defName: 'Gói 1 giờ' },
            { h: 24, label: '24 giờ (1 ngày)', defName: 'Gói 1 ngày (24h)' },
            { h: 72, label: '72 giờ (3 ngày)', defName: 'Gói 3 ngày (72h)' },
            { h: 168, label: '168 giờ (7 ngày)', defName: 'Gói 7 ngày (168h)' },
        ];
        const initHour = Number(price?.So_Gio || 1);
        const initName = price?.Ten_Goi || (HOURS.find(x => x.h === initHour)?.defName || 'Gói 1 giờ');
        openModal(
            price ? `Sửa gói giá ${price.Ma_BG} (${rt.Ten_Loai_Phong})` : `Thêm gói giá — ${rt.Ten_Loai_Phong}`,
            `<form id="vt06-rt-price-form" class="vt06-form-grid">
                <label class="vt06-form-field">Mốc gói giờ *
                    <select name="So_Gio" required>
                        ${HOURS.map(o => `<option value="${o.h}" ${o.h === initHour ? 'selected' : ''}>${o.label}</option>`).join('')}
                    </select>
                </label>
                <label class="vt06-form-field">Đơn giá (VNĐ) *<input type="text" name="Don_Gia" required pattern="[0-9]+(\\.[0-9]{1,2})?" value="${S.esc(formatPriceInput(price?.Don_Gia))}"></label>
                <label class="vt06-form-field full">Tên gói *<input type="text" name="Ten_Goi" maxlength="100" required value="${S.esc(initName)}"></label>
            </form><p class="vt06-form-error" id="vt06-modal-err" role="alert"></p>`,
            `<button type="button" class="vt06-btn" id="vt06-m-cancel">Hủy</button>
             <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-m-save">Lưu gói giá</button>`
        );
        if (!price) {
            const formEl = document.getElementById('vt06-rt-price-form');
            const hourSel = formEl.querySelector('[name="So_Gio"]');
            const nameInp = formEl.querySelector('[name="Ten_Goi"]');
            const defaultNames = new Set(HOURS.map(x => x.defName));
            hourSel.addEventListener('change', () => {
                if (!nameInp.value.trim() || defaultNames.has(nameInp.value.trim())) {
                    nameInp.value = HOURS.find(x => x.h === Number(hourSel.value))?.defName || '';
                }
            });
        }
        document.getElementById('vt06-m-cancel').addEventListener('click', () => els.modal.close());
        document.getElementById('vt06-m-save').addEventListener('click', async () => {
            const form = document.getElementById('vt06-rt-price-form');
            const errEl = document.getElementById('vt06-modal-err');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const body = {
                Ten_Goi: String(fd.get('Ten_Goi') || '').trim(),
                So_Gio: Number(fd.get('So_Gio')),
                Don_Gia: String(fd.get('Don_Gia') || '').trim(),
            };
            if (price) body.Ma_BG = price.Ma_BG;
            else body.Ma_Loai_Phong = rt.Ma_Loai_Phong;
            errEl.textContent = 'Đang lưu…';
            try {
                const res = await P.api('api/bang-gia-luu-tru.php?action=' + (price ? 'cap-nhat' : 'them'), { method: 'POST', body });
                els.modal.close();
                const warn = Array.isArray(res?.data?.warnings) && res.data.warnings.length ? ' (' + res.data.warnings.join('; ') + ')' : '';
                showToast((res.message || 'Đã lưu gói giá lưu trú.') + warn);
                await openRoomTypeDrawer(rt.Ma_Loai_Phong, true);
            } catch (err) { errEl.textContent = err.message || 'Không thể lưu gói giá.'; }
        });
    }

    function openRoomModal(rt, room = null) {
        const activeBranches = state.branches.filter(b => b.Trang_Thai === 'Hoạt Động');
        const branchName = maCN => state.branches.find(b => b.Ma_CN === maCN)?.Ten_CN || maCN;
        const STATUS_NEXT = {
            'Sẵn Sàng': ['Sẵn Sàng', 'Đang Vệ Sinh', 'Bảo Trì', 'Ngừng Hoạt Động'],
            'Đang Vệ Sinh': ['Đang Vệ Sinh', 'Sẵn Sàng', 'Bảo Trì', 'Ngừng Hoạt Động'],
            'Bảo Trì': ['Bảo Trì', 'Sẵn Sàng', 'Ngừng Hoạt Động'],
            'Ngừng Hoạt Động': ['Ngừng Hoạt Động', 'Sẵn Sàng'],
        };
        const statusOpts = room ? (STATUS_NEXT[room.Trang_Thai] || ['Sẵn Sàng', 'Đang Vệ Sinh', 'Bảo Trì', 'Ngừng Hoạt Động']) : [];
        openModal(
            room ? `Sửa phòng ${room.Ma_Phong}` : `Thêm phòng — ${rt.Ten_Loai_Phong}`,
            `<form id="vt06-rt-room-form" class="vt06-form-grid">
                ${room
                    ? `<label class="vt06-form-field">Chi nhánh<input type="text" value="${S.esc(branchName(room.Ma_CN) + ' (' + room.Ma_CN + ')')}" disabled></label>`
                    : `<label class="vt06-form-field">Chi nhánh *
                        <select name="Ma_CN" required>
                            ${activeBranches.map(b => `<option value="${S.esc(b.Ma_CN)}">${S.esc(b.Ten_CN)} (${S.esc(b.Ma_CN)})</option>`).join('')}
                        </select>
                    </label>`}
                <label class="vt06-form-field">Loại phòng *
                    <select name="Ma_Loai_Phong" required>
                        ${state.roomTypes.map(t => `<option value="${S.esc(t.Ma_Loai_Phong)}" ${t.Ma_Loai_Phong === (room?.Ma_Loai_Phong || rt.Ma_Loai_Phong) ? 'selected' : ''}>${S.esc(t.Ten_Loai_Phong)}</option>`).join('')}
                    </select>
                </label>
                <label class="vt06-form-field">Tên phòng *<input type="text" name="Ten_Phong" maxlength="100" required value="${S.esc(room?.Ten_Phong || '')}" placeholder="VD: P101"></label>
                <label class="vt06-form-field">Khu vực (tối đa 10 ký tự) *<input type="text" name="Khu_Vuc" maxlength="10" required value="${S.esc(room?.Khu_Vuc || '')}" placeholder="VD: T1-A"></label>
                ${room ? `<label class="vt06-form-field full">Trạng thái phòng *
                    <select name="Trang_Thai" required>
                        ${statusOpts.map(st => `<option value="${S.esc(st)}" ${st === room.Trang_Thai ? 'selected' : ''}>${S.esc(st)}</option>`).join('')}
                    </select>
                </label>` : ''}
            </form><p class="vt06-form-error" id="vt06-modal-err" role="alert"></p>`,
            `<button type="button" class="vt06-btn" id="vt06-m-cancel">Hủy</button>
             <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-m-save">Lưu phòng</button>`
        );
        document.getElementById('vt06-m-cancel').addEventListener('click', () => els.modal.close());
        document.getElementById('vt06-m-save').addEventListener('click', async () => {
            const form = document.getElementById('vt06-rt-room-form');
            const errEl = document.getElementById('vt06-modal-err');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const tenPhong = String(fd.get('Ten_Phong') || '').trim();
            const khuVuc = String(fd.get('Khu_Vuc') || '').trim();
            const maLoai = String(fd.get('Ma_Loai_Phong') || '');
            errEl.textContent = 'Đang lưu…';
            try {
                if (!room) {
                    const res = await P.api('api/phong.php?action=them', {
                        method: 'POST',
                        body: {
                            Ma_CN: String(fd.get('Ma_CN') || ''),
                            Ma_Loai_Phong: maLoai,
                            Ten_Phong: tenPhong,
                            Khu_Vuc: khuVuc,
                        },
                    });
                    els.modal.close();
                    showToast(res.message || 'Đã thêm phòng mới.');
                } else {
                    const infoChanged = tenPhong !== room.Ten_Phong || khuVuc !== (room.Khu_Vuc || '') || maLoai !== room.Ma_Loai_Phong;
                    const nextStatus = String(fd.get('Trang_Thai') || room.Trang_Thai);
                    const statusChanged = nextStatus !== room.Trang_Thai;
                    if (infoChanged) {
                        await P.api('api/phong.php?action=cap-nhat', {
                            method: 'POST',
                            body: { Ma_Phong: room.Ma_Phong, Ten_Phong: tenPhong, Khu_Vuc: khuVuc, Ma_Loai_Phong: maLoai },
                        });
                    }
                    if (statusChanged) {
                        await P.api('api/phong.php?action=cap-nhat-trang-thai', {
                            method: 'POST',
                            body: { Ma_Phong: room.Ma_Phong, Trang_Thai: nextStatus },
                        });
                    }
                    els.modal.close();
                    showToast(infoChanged || statusChanged ? 'Đã cập nhật thông tin phòng.' : 'Không có thay đổi nào.');
                }
                await loadRoomTypesTab();
                await openRoomTypeDrawer(rt.Ma_Loai_Phong, true);
            } catch (err) { errEl.textContent = err.message || 'Không thể lưu phòng.'; }
        });
    }

    function openRoomTypeModal(record = null) {
        openModal(
            record ? `Chỉnh sửa loại phòng ${record.Ma_Loai_Phong}` : 'Thêm loại phòng mới',
            `<form id="vt06-rt-form" class="vt06-form-grid">
                <label class="vt06-form-field full">Tên loại phòng *<input type="text" name="Ten_Loai_Phong" maxlength="100" required value="${S.esc(record?.Ten_Loai_Phong || '')}"></label>
                <label class="vt06-form-field">Tiếp nhận thú cưng
                    <select name="Loai_TC_Tiep_Nhan">
                        <option value="" ${!record?.Loai_TC_Tiep_Nhan ? 'selected' : ''}>Cả hai (Chó &amp; Mèo)</option>
                        <option value="Chó" ${record?.Loai_TC_Tiep_Nhan === 'Chó' ? 'selected' : ''}>Chỉ Chó</option>
                        <option value="Mèo" ${record?.Loai_TC_Tiep_Nhan === 'Mèo' ? 'selected' : ''}>Chỉ Mèo</option>
                    </select>
                </label>
                <label class="vt06-form-field">Sức chứa tối đa (bé) *<input type="number" name="Suc_Chua_Toi_Da" min="1" step="1" required value="${S.esc(record?.Suc_Chua_Toi_Da ?? 1)}"></label>
                <label class="vt06-form-field">Cân nặng tối đa/bé (kg)<input type="text" name="Can_Nang_Toi_Da_Kg" pattern="[0-9]+(\\.[0-9]{1,2})?" value="${S.esc(formatPriceInput(record?.Can_Nang_Toi_Da_Kg))}"></label>
                <label class="vt06-form-field">Tổng cân nặng tối đa (kg)<input type="text" name="Tong_Can_Nang_Toi_Da" pattern="[0-9]+(\\.[0-9]{1,2})?" value="${S.esc(formatPriceInput(record?.Tong_Can_Nang_Toi_Da))}"></label>
                <label class="vt06-form-field full">Mô tả<textarea name="Mo_Ta">${S.esc(record?.Mo_Ta || '')}</textarea></label>
            </form><p class="vt06-form-error" id="vt06-modal-err" role="alert"></p>`,
            `<button type="button" class="vt06-btn" id="vt06-m-cancel">Hủy</button>
             <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-m-save">Lưu loại phòng</button>`
        );
        document.getElementById('vt06-m-cancel').addEventListener('click', () => els.modal.close());
        document.getElementById('vt06-m-save').addEventListener('click', async () => {
            const form = document.getElementById('vt06-rt-form');
            const errEl = document.getElementById('vt06-modal-err');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const loai = String(fd.get('Loai_TC_Tiep_Nhan') || '');
            const w1 = String(fd.get('Can_Nang_Toi_Da_Kg') || '').trim();
            const w2 = String(fd.get('Tong_Can_Nang_Toi_Da') || '').trim();
            const moTa = String(fd.get('Mo_Ta') || '').trim();
            const body = {
                Ten_Loai_Phong: String(fd.get('Ten_Loai_Phong') || '').trim(),
                Loai_TC_Tiep_Nhan: loai === '' ? null : loai,
                Suc_Chua_Toi_Da: Number(fd.get('Suc_Chua_Toi_Da')),
                Can_Nang_Toi_Da_Kg: w1 === '' ? null : w1,
                Tong_Can_Nang_Toi_Da: w2 === '' ? null : w2,
                Mo_Ta: moTa === '' ? null : moTa,
            };
            if (record) body.Ma_Loai_Phong = record.Ma_Loai_Phong;
            errEl.textContent = 'Đang lưu…';
            try {
                const res = await P.api('api/loai-phong.php?action=' + (record ? 'cap-nhat' : 'them'), { method: 'POST', body });
                els.modal.close();
                showToast(res.message || 'Đã lưu loại phòng.');
                await loadRoomTypesTab();
                if (record) await openRoomTypeDrawer(record.Ma_Loai_Phong, true);
            } catch (err) { errEl.textContent = err.message || 'Không thể lưu loại phòng.'; }
        });
    }

    // ==================== TAB 3: SẢN PHẨM ====================
    async function loadProductsTab() {
        els.status.textContent = 'Đang tải danh mục & sản phẩm quản trị…';
        await ensureSharedData();
        const [cats, prods, suppliers] = await Promise.all([
            RD.get('quan-tri-san-pham.php?action=nha-cung-cap'),
            RD.get('quan-tri-san-pham.php?action=danh-muc'),
            RD.all('quan-tri-san-pham.php?action=danh-sach'),
        ]);
        state.suppliers = suppliers;
        state.prdCategories = Array.isArray(cats) ? cats : [];
        state.products = Array.isArray(prods) ? prods : [];
        state.loaded.products = true;
        renderProductsTab();
        els.status.textContent = 'Đã kết nối api/quan-tri-san-pham.php và thống kê bán hàng tháng hiện tại.';
    }

    function renderProductsTab() {
        const curBan = state.curReport?.ban_hang?.tong || {};
        const prevBan = state.prevReport?.ban_hang?.tong || {};
        const curHang = state.curReport?.hang_hoa?.tong || {};
        const prevHang = state.prevReport?.hang_hoa?.tong || {};
        const toM = v => (v === null || v === undefined ? null : Number(v) / 1e6);

        const curQty = Number(curHang.so_san_pham_ban ?? 0), prevQty = Number(prevHang.so_san_pham_ban ?? 0);
        const curRev = toM(curBan.tien_hang_sau_giam), prevRev = toM(prevBan.tien_hang_sau_giam);
        const curProfit = toM(curBan.lai_gop_hang_truoc_hoan), prevProfit = toM(prevBan.lai_gop_hang_truoc_hoan);

        document.getElementById('vt06-prd-kpis').innerHTML = `
            <article><h3>Mặt hàng</h3><div class="vt06-kpi-val">${S.num(state.products.length, 0)}</div><div class="vt06-kpi-sub">${state.prdCategories.length} danh mục sản phẩm</div></article>
            <article><h3>Số lượng bán (tháng)</h3><div class="vt06-kpi-val">${S.num(curQty, 0)}<small>sp</small></div><div class="vt06-kpi-sub">${S.trendHtml(curQty, prevQty)}</div></article>
            <article><h3>Doanh thu (tháng)</h3><div class="vt06-kpi-val">${S.valid(curRev) ? S.num(curRev, 1) : '—'}<small>tr.</small></div><div class="vt06-kpi-sub">${S.trendHtml(curRev, prevRev)}</div></article>
            <article><h3>Lợi nhuận gộp (tháng)</h3><div class="vt06-kpi-val">${S.valid(curProfit) ? S.num(curProfit, 1) : '—'}<small>tr.</small></div><div class="vt06-kpi-sub">${S.trendHtml(curProfit, prevProfit)}</div></article>
        `;

        // Left Chart: Grouped Vertical Bar by Category (click cross-filters table)
        const curByCat = new Map(), prevByCat = new Map();
        for (const r of state.curReport?.hang_hoa?.theo_chi_nhanh_va_danh_muc || []) {
            curByCat.set(r.Ma_DM_SP, (curByCat.get(r.Ma_DM_SP) || 0) + (Number(r.doanh_so_hang_hoa) || 0) / 1e6);
        }
        for (const r of state.prevReport?.hang_hoa?.theo_chi_nhanh_va_danh_muc || []) {
            prevByCat.set(r.Ma_DM_SP, (prevByCat.get(r.Ma_DM_SP) || 0) + (Number(r.doanh_so_hang_hoa) || 0) / 1e6);
        }
        const catItems = state.prdCategories.map(c => ({
            id: c.Ma_DM_SP,
            name: c.Ten_DM_SP,
            a: curByCat.get(c.Ma_DM_SP) || 0,
            b: prevByCat.get(c.Ma_DM_SP) || 0,
            extraRows: [['Thao tác', 'Click cột để lọc chéo bảng']],
        }));
        state.charts['vt06-prd-left-plot'] = S.groupedVertical(catItems, {
            seriesA: { label: 'Tháng này', color: S.C.blue },
            seriesB: { label: 'Tháng trước', color: S.C.gray },
            unit: ' tr.',
            entityAttr: 'data-cross-cat',
            emptyMsg: 'Chưa có doanh thu theo nhóm hàng trong kỳ',
        });
        document.getElementById('vt06-prd-left-plot').innerHTML = state.charts['vt06-prd-left-plot'].html;

        // Cross-filter chip indicator
        const activeCatObj = state.prdCategories.find(c => c.Ma_DM_SP === state.prdCatFilter);
        document.getElementById('vt06-prd-cross-chip').innerHTML = activeCatObj
            ? `<span class="vt06-chip-filter">Nhóm: ${S.esc(activeCatObj.Ten_DM_SP)} <button type="button" id="vt06-prd-clear-cat" aria-label="Bỏ lọc nhóm hàng">×</button></span>`
            : '';
        document.getElementById('vt06-prd-clear-cat')?.addEventListener('click', () => { state.prdCatFilter = ''; renderProductsTab(); });

        // Right Chart: Top Selling Products (Grouped Horizontal Bar)
        const curProdMap = new Map((state.curReport?.hang_hoa?.theo_san_pham || []).map(p => [p.Ma_SP, p]));
        const prevProdMap = new Map((state.prevReport?.hang_hoa?.theo_san_pham || []).map(p => [p.Ma_SP, p]));
        const topIds = [...new Set([...curProdMap.keys(), ...prevProdMap.keys()])];
        const topItems = topIds.map(id => {
            const c = curProdMap.get(id), p = prevProdMap.get(id);
            return {
                id,
                name: c?.Ten_SP || p?.Ten_SP || id,
                a: c ? Number(c.doanh_so_hang_hoa) / 1e6 : 0,
                b: p ? Number(p.doanh_so_hang_hoa) / 1e6 : 0,
                extraRows: [['SL bán tháng này', S.num(Number(c?.so_luong_ban || 0), 0) + ' sp']],
            };
        });
        state.charts['vt06-prd-right-plot'] = S.groupedHorizontal(topItems, {
            seriesA: { label: 'Tháng này', color: S.C.teal },
            seriesB: { label: 'Tháng trước', color: S.C.gray },
            unit: ' tr.',
            entityAttr: 'data-prd-id',
            emptyMsg: 'Chưa có dữ liệu sản phẩm bán chạy trong kỳ',
        });
        document.getElementById('vt06-prd-right-plot').innerHTML = state.charts['vt06-prd-right-plot'].html;

        // Category dropdown sync
        const catSel = document.getElementById('vt06-prd-cat-filter');
        catSel.innerHTML = '<option value="">Tất cả danh mục</option>' + state.prdCategories.map(c => `<option value="${S.esc(c.Ma_DM_SP)}" ${state.prdCatFilter === c.Ma_DM_SP ? 'selected' : ''}>${S.esc(c.Ten_DM_SP)}</option>`).join('');
        const catNameById = new Map(state.prdCategories.map(c => [c.Ma_DM_SP, c.Ten_DM_SP]));

        // Table
        const q = S.normVi(state.prdSearch);
        const filtered = state.products.filter(p => {
            if (state.prdCatFilter && p.Ma_DM_SP !== state.prdCatFilter) return false;
            if (state.prdTypeFilter && p.Loai_SP !== state.prdTypeFilter) return false;
            if (state.prdStatusFilter && p.Trang_Thai !== state.prdStatusFilter) return false;
            if (!q) return true;
            return S.normVi([p.Ma_SP, p.Ten_SP, catNameById.get(p.Ma_DM_SP) || '', p.Loai_SP].join(' ')).includes(q);
        });
        document.querySelector('#vt06-prd-table tbody').innerHTML = filtered.length ? filtered.map(p => {
            const active = p.Trang_Thai === 'Hoạt Động';
            const stat = curProdMap.get(p.Ma_SP);
            return `<tr data-prd-id="${S.esc(p.Ma_SP)}" aria-selected="${state.selected.tab === 'products' && state.selected.id === p.Ma_SP}">
                <td><strong>${S.esc(p.Ma_SP)}</strong></td>
                <td><span class="vt06-row-link">${S.esc(p.Ten_SP)}</span></td>
                <td>${S.esc(catNameById.get(p.Ma_DM_SP) || p.Ma_DM_SP)}</td>
                <td>${S.esc(p.Loai_SP)}</td>
                <td>${S.esc(p.Don_Vi_Tinh)}</td>
                <td class="num">${stat ? S.num(Number(stat.so_luong_ban), 0) : '0'}</td>
                <td class="num">${stat ? S.vnd(stat.doanh_so_hang_hoa) : '0 ₫'}</td>
                <td><span class="vt06-status-dot ${active ? 'is-active' : 'is-inactive'}"><i></i>${S.esc(p.Trang_Thai)}</span></td>
            </tr>`;
        }).join('') : '<tr><td colspan="8">Không có sản phẩm phù hợp.</td></tr>';
    }

    function dispositionMessage(res, fallback) {
        const disp = res?.data?.disposition;
        if (disp === 'deleted') return 'Đã xóa vĩnh viễn bản ghi chưa phát sinh lịch sử giao dịch.';
        if (disp === 'deactivated') return 'Bản ghi đã có lịch sử giao dịch nên đã chuyển sang Ngừng Hoạt Động.';
        if (disp === 'restored') return 'Đã khôi phục bản ghi sang trạng thái Hoạt Động.';
        return res?.message || fallback;
    }

    async function openProductDrawer(maSP, force = false, noticeMsg = '') {
        if (!force && state.selected.tab === 'products' && state.selected.id === maSP && !els.drawer.hidden) { closeDrawer(); return; }
        state.selected = { tab: 'products', id: maSP };
        renderProductsTab();
        els.drawerTitle.textContent = 'Chi tiết sản phẩm ' + maSP;
        els.drawerBody.innerHTML = '<p role="status">Đang tải chi tiết sản phẩm &amp; danh sách SKU…</p>';
        els.drawerFoot.innerHTML = '';
        els.drawer.hidden = false;

        try {
            const detail = await RD.get('quan-tri-san-pham.php?action=chi-tiet&id=' + encodeURIComponent(maSP));
            if (state.selected.id !== maSP) return;
            const active = detail.Trang_Thai === 'Hoạt Động';
            const catName = state.prdCategories.find(c => c.Ma_DM_SP === detail.Ma_DM_SP)?.Ten_DM_SP || detail.Ma_DM_SP;
            const skus = Array.isArray(detail.skus) ? detail.skus : [];
            els.drawerTitle.textContent = detail.Ten_SP;

            els.drawerBody.innerHTML = `
                ${noticeMsg ? `<p class="vt06-form-error" role="alert" style="margin:0 0 12px">${S.esc(noticeMsg)}</p>` : ''}
                <div class="vt06-drawer-section">
                    <h4>Thông tin sản phẩm</h4>
                    <dl class="vt06-kv">
                        <dt>Mã sản phẩm</dt><dd>${S.esc(detail.Ma_SP)}</dd>
                        <dt>Danh mục</dt><dd>${S.esc(catName)}</dd>
                        <dt>Loại sản phẩm</dt><dd>${S.esc(detail.Loai_SP)}</dd>
                        <dt>Đơn vị tính</dt><dd>${S.esc(detail.Don_Vi_Tinh)}</dd>
                        <dt>Trạng thái</dt><dd><span class="vt06-status-dot ${active ? 'is-active' : 'is-inactive'}"><i></i>${S.esc(detail.Trang_Thai)}</span></dd>
                        <dt>Mô tả</dt><dd>${S.esc(detail.Mo_Ta || '—')}</dd>
                    </dl>
                </div>
                <div class="vt06-drawer-section" style="border:1px solid var(--border,#d8dee6);border-radius:10px;padding:12px;background:rgba(37,99,235,.04)">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
                        <h4 style="margin:0">SKU &amp; Giá bán (${skus.length})</h4>
                        <button type="button" class="vt06-btn vt06-btn-sm vt06-btn-primary" id="vt06-sku-add-btn" ${active ? '' : 'disabled'}>+ Thêm SKU / giá bán</button>
                    </div>
                    <div id="vt06-sku-list">
                        ${skus.length ? skus.map(sk => {
                            const skAct = sk.Trang_Thai === 'Hoạt Động';
                            const meta = [sk.Ma_SKU, sk.Kich_Thuoc, sk.Mau_Sac, sk.Trang_Thai].filter(Boolean).join(' · ');
                            return `<div class="vt06-sku-item">
                                <div class="vt06-sku-top">
                                    <strong>${S.esc(sk.Ten_Phan_Loai)}</strong>
                                    <strong>${S.vnd(sk.Gia_Ban)}</strong>
                                </div>
                                <div class="vt06-sku-meta">${S.esc(meta)}</div>
                                <div class="vt06-sku-actions">
                                    <button type="button" class="vt06-btn vt06-btn-sm" data-sku-edit="${S.esc(sk.Ma_SKU)}">Sửa giá</button>
                                    <button type="button" class="vt06-btn vt06-btn-sm" data-sku-state="${S.esc(sk.Ma_SKU)}">${skAct ? 'Ngừng bán' : 'Khôi phục'}</button>
                                    <button type="button" class="vt06-btn vt06-btn-sm vt06-btn-danger" data-sku-del="${S.esc(sk.Ma_SKU)}">Xóa SKU</button>
                                </div>
                            </div>`;
                        }).join('') : '<p class="vt06-sku-meta">Chưa có phân loại SKU nào. Bấm "+ Thêm SKU / giá bán" để thiết lập giá.</p>'}
                    </div>
                </div>
            `;
            els.drawerFoot.innerHTML = `
                <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-prd-edit-btn">Sửa SP</button>
                <button type="button" class="vt06-btn" id="vt06-prd-state-btn">${active ? 'Ngừng bán' : 'Khôi phục'}</button>
                <button type="button" class="vt06-btn vt06-btn-danger" id="vt06-prd-del-btn">Xóa SP</button>
            `;

            document.getElementById('vt06-prd-edit-btn').addEventListener('click', () => openProductModal(detail));
            document.getElementById('vt06-prd-state-btn').addEventListener('click', async () => {
                const act = active ? 'ngung-hoat-dong-san-pham' : 'khoi-phuc-san-pham';
                if (!confirm(`${active ? 'Ngừng hoạt động' : 'Khôi phục'} sản phẩm "${detail.Ten_SP}"?`)) return;
                try {
                    const res = await P.api(`api/quan-tri-san-pham.php?action=${act}&id=${encodeURIComponent(maSP)}`, { method: 'POST', body: {} });
                    showToast(dispositionMessage(res, 'Đã cập nhật trạng thái sản phẩm.'));
                    await loadProductsTab();
                    await openProductDrawer(maSP, true);
                } catch (err) { showToast(err.message || 'Không thể cập nhật trạng thái sản phẩm.'); }
            });
            document.getElementById('vt06-prd-del-btn').addEventListener('click', async () => {
                if (!confirm(`Xóa sản phẩm "${detail.Ten_SP}"?\n(Nếu chưa có lịch sử giao dịch sẽ xóa cứng; nếu đã có lịch sử sẽ chuyển Ngừng Hoạt Động.)`)) return;
                try {
                    const res = await P.api(`api/quan-tri-san-pham.php?action=xoa-san-pham&id=${encodeURIComponent(maSP)}`, { method: 'POST', body: {} });
                    showToast(dispositionMessage(res, 'Đã xử lý xóa sản phẩm.'));
                    await loadProductsTab();
                    if (res?.data?.disposition === 'deleted') closeDrawer();
                    else await openProductDrawer(maSP, true);
                } catch (err) { showToast(err.message || 'Không thể xóa sản phẩm (còn tồn kho hoặc tham chiếu).'); }
            });

            document.getElementById('vt06-sku-add-btn')?.addEventListener('click', () => openSkuModal(detail, null));
            document.getElementById('vt06-sku-list')?.addEventListener('click', async ev => {
                const editBtn = ev.target.closest('[data-sku-edit]');
                const stateBtn = ev.target.closest('[data-sku-state]');
                const delBtn = ev.target.closest('[data-sku-del]');
                if (editBtn) {
                    const sku = skus.find(x => x.Ma_SKU === editBtn.dataset.skuEdit);
                    if (sku) openSkuModal(detail, sku);
                } else if (stateBtn) {
                    const sku = skus.find(x => x.Ma_SKU === stateBtn.dataset.skuState);
                    if (!sku) return;
                    const act = sku.Trang_Thai === 'Hoạt Động' ? 'ngung-hoat-dong-sku' : 'khoi-phuc-sku';
                    try {
                        const res = await P.api(`api/quan-tri-san-pham.php?action=${act}&id=${encodeURIComponent(sku.Ma_SKU)}`, { method: 'POST', body: {} });
                        showToast(dispositionMessage(res, 'Đã cập nhật trạng thái SKU.'));
                        await loadProductsTab();
                        await openProductDrawer(maSP, true);
                    } catch (err) { showToast(err.message || 'Không thể cập nhật trạng thái SKU.'); }
                } else if (delBtn) {
                    const sku = skus.find(x => x.Ma_SKU === delBtn.dataset.skuDel);
                    if (!sku || !confirm(`Xóa SKU "${sku.Ten_Phan_Loai}" (${sku.Ma_SKU})?`)) return;
                    try {
                        const res = await P.api(`api/quan-tri-san-pham.php?action=xoa-sku&id=${encodeURIComponent(sku.Ma_SKU)}`, { method: 'POST', body: {} });
                        showToast(dispositionMessage(res, 'Đã xử lý xóa SKU.'));
                        await loadProductsTab();
                        await openProductDrawer(maSP, true);
                    } catch (err) { showToast(err.message || 'Không thể xóa SKU (còn tồn kho hoặc tham chiếu).'); }
                }
            });
        } catch (err) {
            els.drawerBody.innerHTML = `<p class="vt06-form-error" role="alert">${S.esc(err.message || 'Không tải được chi tiết sản phẩm.')}</p>`;
        }
    }

    function openProductModal(record = null) {
        openModal(
            record ? `Chỉnh sửa sản phẩm ${record.Ma_SP}` : 'Thêm sản phẩm mới',
            `<form id="vt06-prd-form" class="vt06-form-grid">
                <label class="vt06-form-field full">Tên sản phẩm *<input type="text" name="name" maxlength="150" required value="${S.esc(record?.Ten_SP || '')}"></label>
                <label class="vt06-form-field">${record ? 'Danh mục' : 'Danh mục và nhãn hàng'} *
                    <select name="category_id" required>
                        ${record ? state.prdCategories.map(c => `<option value="${S.esc(c.Ma_DM_SP)}" ${c.Ma_DM_SP === record.Ma_DM_SP ? 'selected' : ''}>${S.esc(c.Ten_DM_SP)}</option>`).join('') :
                            '<option value="">Chọn danh mục và nhãn hàng</option>' + state.prdCategories.map(c =>
                                `<optgroup label="${S.esc(c.Ten_DM_SP)}">${state.suppliers.map(n =>
                                    `<option value="${S.esc(c.Ma_DM_SP)}" data-ncc="${S.esc(n.Ma_NCC)}">${S.esc(c.Ten_DM_SP)} · ${S.esc(n.Ten_NCC)}</option>`).join('')}</optgroup>`).join('')}
                    </select>
                </label>
                <label class="vt06-form-field">Loại sản phẩm *
                    <select name="type" required>
                        ${['Bán Hàng', 'Vật Tư', 'Cả Hai'].map(v => `<option value="${v}" ${v === (record?.Loai_SP || 'Bán Hàng') ? 'selected' : ''}>${v}</option>`).join('')}
                    </select>
                </label>
                <label class="vt06-form-field full">Đơn vị tính *<input type="text" name="unit" maxlength="30" required value="${S.esc(record?.Don_Vi_Tinh || '')}"></label>
                <label class="vt06-form-field full">Mô tả<textarea name="description">${S.esc(record?.Mo_Ta || '')}</textarea></label>
                ${!record ? `
                <div class="vt06-form-field full" style="margin-top:6px;padding-top:10px;border-top:1px solid var(--border,#d8dee6)">
                    <strong>Phiên bản mặc định &amp; Giá bán (SKU đầu tiên)</strong>
                    <small class="vt06-sku-meta">Nhập Giá bán để tự động khởi tạo SKU đầu tiên ngay sau khi tạo sản phẩm (để trống nếu thêm sau).</small>
                </div>
                <label class="vt06-form-field">Tên phân loại<input type="text" name="sku_name" maxlength="100" value="Mặc định"></label>
                <label class="vt06-form-field">Giá bán (đ)<input type="text" name="sku_price" pattern="[0-9]+(\\.[0-9]{1,2})?" placeholder="VD: 150000"></label>
                <label class="vt06-form-field">Kích thước<input type="text" name="sku_size" maxlength="50" placeholder="VD: 1kg / M"></label>
                <label class="vt06-form-field">Màu sắc<input type="text" name="sku_color" maxlength="50" placeholder="VD: Xanh"></label>
                ` : ''}
            </form><p class="vt06-form-error" id="vt06-modal-err" role="alert"></p>`,
            `<button type="button" class="vt06-btn" id="vt06-m-cancel">Hủy</button>
             <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-m-save">Lưu sản phẩm</button>`
        );
        document.getElementById('vt06-m-cancel').addEventListener('click', () => els.modal.close());
        document.getElementById('vt06-m-save').addEventListener('click', async () => {
            const form = document.getElementById('vt06-prd-form');
            const errEl = document.getElementById('vt06-modal-err');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const desc = String(fd.get('description') || '').trim();
            const body = {
                name: String(fd.get('name') || '').trim(),
                category_id: String(fd.get('category_id') || ''),
                ...(!record ? {ma_ncc: form.elements.category_id.selectedOptions[0].dataset.ncc} : {}),
                type: String(fd.get('type') || ''),
                unit: String(fd.get('unit') || '').trim(),
                description: desc === '' ? null : desc,
            };
            const url = record
                ? `api/quan-tri-san-pham.php?action=cap-nhat-san-pham&id=${encodeURIComponent(record.Ma_SP)}`
                : 'api/quan-tri-san-pham.php?action=them-san-pham';
            errEl.textContent = 'Đang lưu…';
            try {
                const res = await P.api(url, { method: 'POST', body });
                if (record) {
                    els.modal.close();
                    showToast(res.message || 'Đã lưu sản phẩm.');
                    await loadProductsTab();
                    await openProductDrawer(record.Ma_SP, true);
                    return;
                }
                const newMaSP = res?.data?.Ma_SP || res?.data?.product?.Ma_SP || res?.data?.san_pham?.Ma_SP || null;
                const skuPrice = String(fd.get('sku_price') || '').trim();
                let skuNotice = '';
                if (skuPrice !== '' && newMaSP) {
                    const skuName = String(fd.get('sku_name') || '').trim() || 'Mặc định';
                    const skuSize = String(fd.get('sku_size') || '').trim();
                    const skuColor = String(fd.get('sku_color') || '').trim();
                    errEl.textContent = 'Đang tạo SKU đầu tiên…';
                    try {
                        await P.api('api/quan-tri-san-pham.php?action=them-sku', {
                            method: 'POST',
                            body: {
                                product_id: newMaSP,
                                name: skuName,
                                price: skuPrice,
                                size: skuSize === '' ? null : skuSize,
                                color: skuColor === '' ? null : skuColor,
                            },
                        });
                        showToast('Đã tạo sản phẩm và SKU mặc định thành công.');
                    } catch (skuErr) {
                        const codeTag = skuErr?.status === 409 ? ' (409)' : (skuErr?.status ? ` (${skuErr.status})` : '');
                        skuNotice = `Đã tạo sản phẩm ${newMaSP}, nhưng tạo SKU mặc định thất bại${codeTag}: ${skuErr?.message || 'Không thể khởi tạo SKU (kiểm tra kho chi nhánh).'}`;
                        showToast(skuNotice);
                    }
                } else {
                    showToast(res.message || 'Đã lưu sản phẩm.');
                }
                els.modal.close();
                await loadProductsTab();
                if (newMaSP) await openProductDrawer(newMaSP, true, skuNotice);
            } catch (err) { errEl.textContent = err.message || 'Không thể lưu sản phẩm.'; }
        });
    }

    function openSkuModal(product, sku = null) {
        openModal(
            sku ? `Sửa giá & SKU ${sku.Ma_SKU}` : `Thêm SKU / giá bán — ${product.Ten_SP}`,
            `<form id="vt06-sku-form" class="vt06-form-grid">
                <label class="vt06-form-field full">Tên phân loại *<input type="text" name="name" maxlength="100" required value="${S.esc(sku?.Ten_Phan_Loai || '')}"></label>
                <label class="vt06-form-field">Kích thước<input type="text" name="size" maxlength="50" value="${S.esc(sku?.Kich_Thuoc || '')}"></label>
                <label class="vt06-form-field">Màu sắc<input type="text" name="color" maxlength="50" value="${S.esc(sku?.Mau_Sac || '')}"></label>
                <label class="vt06-form-field full">Giá bán (VNĐ) *<input type="text" name="price" required pattern="[0-9]+(\\.[0-9]{1,2})?" value="${S.esc(formatPriceInput(sku?.Gia_Ban))}"></label>
            </form><p class="vt06-form-error" id="vt06-modal-err" role="alert"></p>`,
            `<button type="button" class="vt06-btn" id="vt06-m-cancel">Hủy</button>
             <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-m-save">Lưu SKU</button>`
        );
        document.getElementById('vt06-m-cancel').addEventListener('click', () => els.modal.close());
        document.getElementById('vt06-m-save').addEventListener('click', async () => {
            const form = document.getElementById('vt06-sku-form');
            const errEl = document.getElementById('vt06-modal-err');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            const size = String(fd.get('size') || '').trim();
            const color = String(fd.get('color') || '').trim();
            const body = {
                name: String(fd.get('name') || '').trim(),
                price: String(fd.get('price') || '').trim(),
                size: size === '' ? null : size,
                color: color === '' ? null : color,
            };
            if (!sku) body.product_id = product.Ma_SP;
            const url = sku
                ? `api/quan-tri-san-pham.php?action=cap-nhat-sku&id=${encodeURIComponent(sku.Ma_SKU)}`
                : 'api/quan-tri-san-pham.php?action=them-sku';
            errEl.textContent = 'Đang lưu…';
            try {
                const res = await P.api(url, { method: 'POST', body });
                els.modal.close();
                showToast(res.message || 'Đã lưu SKU.');
                await loadProductsTab();
                await openProductDrawer(product.Ma_SP, true);
            } catch (err) { errEl.textContent = err.message || 'Không thể lưu SKU.'; }
        });
    }

    function openProductCategoriesModal() {
        const renderBody = (editCat = null) => {
            openModal(
                'Quản lý danh mục sản phẩm',
                `<div class="vt06-cat-list">
                    ${state.prdCategories.length ? state.prdCategories.map(c => `<div class="vt06-cat-row">
                        <div class="vt06-cat-row-info">
                            <strong>${S.esc(c.Ten_DM_SP)} (${S.esc(c.Ma_DM_SP)})</strong>
                            <small>${c.Bien_Loi_Nhuan_Muc_Tieu != null ? `Biên mục tiêu: ${S.esc(c.Bien_Loi_Nhuan_Muc_Tieu)}%` : 'Chưa đặt biên mục tiêu'}${c.Mo_Ta ? ' · ' + S.esc(c.Mo_Ta) : ''}</small>
                        </div>
                        <div class="vt06-cat-row-actions">
                            <button type="button" class="vt06-btn vt06-btn-sm" data-prdcat-edit="${S.esc(c.Ma_DM_SP)}">Sửa</button>
                            <button type="button" class="vt06-btn vt06-btn-sm vt06-btn-danger" data-prdcat-del="${S.esc(c.Ma_DM_SP)}">Xóa</button>
                        </div>
                    </div>`).join('') : '<p class="vt06-sku-meta">Chưa có danh mục sản phẩm.</p>'}
                </div>
                <form id="vt06-prdcat-form" class="vt06-form-grid">
                    <label class="vt06-form-field full">${editCat ? `Sửa danh mục ${editCat.Ma_DM_SP}` : 'Thêm danh mục mới'} *<input type="text" name="name" maxlength="100" required value="${S.esc(editCat?.Ten_DM_SP || '')}"></label>
                    <label class="vt06-form-field full">Biên lợi nhuận mục tiêu (%)<input type="text" name="target_margin" pattern="[0-9]{1,2}(\\.[0-9]{1,2})?" value="${S.esc(formatPriceInput(editCat?.Bien_Loi_Nhuan_Muc_Tieu))}"></label>
                    <label class="vt06-form-field full">Mô tả<textarea name="description">${S.esc(editCat?.Mo_Ta || '')}</textarea></label>
                </form>
                <p class="vt06-form-error" id="vt06-modal-err" role="alert"></p>`,
                `${editCat ? '<button type="button" class="vt06-btn" id="vt06-m-reset">Thêm mới</button>' : ''}
                 <button type="button" class="vt06-btn" id="vt06-m-cancel">Đóng</button>
                 <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-m-save">${editCat ? 'Cập nhật' : 'Thêm danh mục'}</button>`
            );
            document.getElementById('vt06-m-cancel').addEventListener('click', () => els.modal.close());
            document.getElementById('vt06-m-reset')?.addEventListener('click', () => renderBody(null));
            els.modalBody.querySelectorAll('[data-prdcat-edit]').forEach(btn => btn.addEventListener('click', () => {
                renderBody(state.prdCategories.find(c => c.Ma_DM_SP === btn.dataset.prdcatEdit));
            }));
            els.modalBody.querySelectorAll('[data-prdcat-del]').forEach(btn => btn.addEventListener('click', async () => {
                const c = state.prdCategories.find(x => x.Ma_DM_SP === btn.dataset.prdcatDel);
                if (!c || !confirm(`Xóa danh mục "${c.Ten_DM_SP}"? (Chỉ xóa được khi không còn sản phẩm tham chiếu.)`)) return;
                try {
                    const res = await P.api(`api/quan-tri-san-pham.php?action=xoa-danh-muc&id=${encodeURIComponent(c.Ma_DM_SP)}`, { method: 'POST', body: {} });
                    showToast(dispositionMessage(res, 'Đã xóa danh mục sản phẩm.'));
                    await loadProductsTab();
                    renderBody(null);
                } catch (err) { document.getElementById('vt06-modal-err').textContent = err.message || 'Không thể xóa danh mục (còn sản phẩm tham chiếu).'; }
            }));
            document.getElementById('vt06-m-save').addEventListener('click', async () => {
                const form = document.getElementById('vt06-prdcat-form');
                const errEl = document.getElementById('vt06-modal-err');
                if (!form.reportValidity()) return;
                const fd = new FormData(form);
                const desc = String(fd.get('description') || '').trim();
                const margin = String(fd.get('target_margin') || '').trim();
                const body = {
                    name: String(fd.get('name') || '').trim(),
                    description: desc === '' ? null : desc,
                    target_margin: margin === '' ? null : margin,
                };
                const url = editCat
                    ? `api/quan-tri-san-pham.php?action=cap-nhat-danh-muc&id=${encodeURIComponent(editCat.Ma_DM_SP)}`
                    : 'api/quan-tri-san-pham.php?action=them-danh-muc';
                try {
                    const res = await P.api(url, { method: 'POST', body });
                    showToast(res.message || 'Đã lưu danh mục sản phẩm.');
                    await loadProductsTab();
                    renderBody(null);
                } catch (err) { errEl.textContent = err.message; }
            });
        };
        renderBody(null);
    }

    // ==================== TAB 4: CHÍNH SÁCH ====================
    function renderPoliciesTab() {
        const q = S.normVi(state.polSearch);
        const filtered = POLICIES.filter(p => {
            if (!q) return true;
            const text = [p.code, p.title, p.group, ...p.sections.flatMap(s => [s.heading, ...s.items])].join(' ');
            return S.normVi(text).includes(q);
        });
        const listEl = document.getElementById('vt06-pol-items');
        listEl.innerHTML = filtered.length ? filtered.map(p => `<button type="button" class="vt06-policy-item" data-pol-id="${S.esc(p.id)}" aria-current="${state.polSelectedId === p.id}">
            <strong>${S.esc(p.title)}</strong>
            <span>${S.esc(p.code)} · ${S.esc(p.group)}</span>
        </button>`).join('') : '<p class="vt06-sku-meta">Không tìm thấy chính sách phù hợp.</p>';

        const active = filtered.find(p => p.id === state.polSelectedId) || filtered[0] || null;
        if (active) state.polSelectedId = active.id;
        const docEl = document.getElementById('vt06-pol-doc');
        if (!active) {
            docEl.innerHTML = '<p class="vt06-sku-meta">Chọn một chính sách ở cột bên trái để xem điều khoản.</p>';
            return;
        }
        docEl.innerHTML = `
            <div class="vt06-section-head">
                <h3>${S.esc(active.title)}</h3>
                <div class="vt06-section-actions">
                    <button type="button" class="vt06-btn" disabled title="Chưa hỗ trợ lưu chỉnh sửa vì DB chưa có bảng Chinh_Sach">Chỉnh sửa</button>
                    <button type="button" class="vt06-btn" disabled title="Chưa hỗ trợ bật/tắt vì DB chưa có bảng Chinh_Sach">Áp dụng / Ngừng áp dụng</button>
                </div>
            </div>
            <div class="vt06-policy-meta">
                <span>Mã tài liệu: <strong>${S.esc(active.code)}</strong></span>
                <span>Phân nhóm: <strong>${S.esc(active.group)}</strong></span>
                <span>Trạng thái: <strong>${S.esc(active.status)}</strong></span>
            </div>
            <div class="vt06-policy-body">
                ${active.sections.map(sec => `<h4>${S.esc(sec.heading)}</h4><ul>${sec.items.map(it => `<li>${S.esc(it)}</li>`).join('')}</ul>`).join('')}
            </div>
        `;
        els.status.textContent = 'Tab Chính sách đang hiển thị tài liệu tham chiếu nghiệp vụ hiện hành (DB chưa có bảng Chinh_Sach).';
    }

    // ==================== TAB SWITCHING & EVENTS ====================
    function setTab(nextTab) {
        tooltip.hide();
        closeDrawer();
        state.tab = nextTab;
        ['services', 'room-types', 'products', 'policies'].forEach(t => {
            document.getElementById('vt06-cat-panel-' + t).hidden = t !== nextTab;
            document.getElementById('vt06-cat-tab-' + t).setAttribute('aria-selected', String(t === nextTab));
        });
        syncUrl();
        if (nextTab === 'services') void loadServicesTab();
        else if (nextTab === 'room-types') void loadRoomTypesTab();
        else if (nextTab === 'products') void loadProductsTab();
        else renderPoliciesTab();
    }

    root.querySelectorAll('[data-cat-tab]').forEach(btn => btn.addEventListener('click', () => setTab(btn.dataset.catTab)));
    els.drawerClose.addEventListener('click', closeDrawer);
    els.modalClose.addEventListener('click', () => els.modal.close());

    // Services events
    document.getElementById('vt06-svc-search').addEventListener('input', ev => { state.svcSearch = ev.target.value; renderServicesTab(); });
    document.getElementById('vt06-svc-cat-filter').addEventListener('change', ev => { state.svcCatFilter = ev.target.value; renderServicesTab(); });
    document.getElementById('vt06-svc-status-filter').addEventListener('change', ev => { state.svcStatusFilter = ev.target.value; renderServicesTab(); });
    document.getElementById('vt06-svc-add-btn').addEventListener('click', () => openServiceModal(null));
    document.getElementById('vt06-svc-cat-btn').addEventListener('click', () => openServiceCategoriesModal());
    document.querySelector('#vt06-svc-table tbody').addEventListener('click', ev => {
        const tr = ev.target.closest('[data-svc-id]');
        if (tr) void openServiceDrawer(tr.dataset.svcId);
    });

    // Room types events
    document.getElementById('vt06-rt-search').addEventListener('input', ev => { state.rtSearch = ev.target.value; renderRoomTypesTab(); });
    document.getElementById('vt06-rt-add-btn').addEventListener('click', () => openRoomTypeModal(null));
    document.querySelector('#vt06-rt-table tbody').addEventListener('click', ev => {
        const tr = ev.target.closest('[data-rt-id]');
        if (tr) void openRoomTypeDrawer(tr.dataset.rtId);
    });

    // Products events
    document.getElementById('vt06-prd-search').addEventListener('input', ev => { state.prdSearch = ev.target.value; renderProductsTab(); });
    document.getElementById('vt06-prd-cat-filter').addEventListener('change', ev => { state.prdCatFilter = ev.target.value; renderProductsTab(); });
    document.getElementById('vt06-prd-type-filter').addEventListener('change', ev => { state.prdTypeFilter = ev.target.value; renderProductsTab(); });
    document.getElementById('vt06-prd-status-filter').addEventListener('change', ev => { state.prdStatusFilter = ev.target.value; renderProductsTab(); });
    document.getElementById('vt06-prd-add-btn').addEventListener('click', () => openProductModal(null));
    document.getElementById('vt06-prd-cat-btn').addEventListener('click', () => openProductCategoriesModal());
    document.getElementById('vt06-prd-left-plot').addEventListener('click', ev => {
        const bar = ev.target.closest('[data-cross-cat]');
        if (!bar) return;
        const catId = bar.dataset.crossCat;
        state.prdCatFilter = state.prdCatFilter === catId ? '' : catId;
        renderProductsTab();
    });
    document.getElementById('vt06-prd-right-plot').addEventListener('click', ev => {
        const bar = ev.target.closest('[data-prd-id]');
        if (bar) void openProductDrawer(bar.dataset.prdId);
    });
    document.querySelector('#vt06-prd-table tbody').addEventListener('click', ev => {
        const tr = ev.target.closest('[data-prd-id]');
        if (tr) void openProductDrawer(tr.dataset.prdId);
    });

    // Policies events
    document.getElementById('vt06-pol-search').addEventListener('input', ev => { state.polSearch = ev.target.value; renderPoliciesTab(); });
    document.getElementById('vt06-pol-items').addEventListener('click', ev => {
        const item = ev.target.closest('[data-pol-id]');
        if (item) { state.polSelectedId = item.dataset.polId; renderPoliciesTab(); }
    });

    S.bindPlotTooltips(root, plot => state.charts[plot?.id]?.tips || [], tooltip);
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { tooltip.hide(); if (!els.drawer.hidden) closeDrawer(); } });
    document.addEventListener('scroll', () => tooltip.hide(), true);

    setTab(state.tab);
})();
