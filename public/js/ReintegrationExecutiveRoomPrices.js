'use strict';

(() => {
    const root = document.getElementById('vt06-room-prices');
    if (!root || !window.VT06Shared) return;

    const { esc, num, vnd, normVi } = window.VT06Shared;

    const ALLOWED_HOURS = [1, 24, 72, 168];

    const state = {
        prices: [],
        roomTypes: [],
        roomTypeMap: new Map(),
        selectedId: null,
        editingPrice: null,
        loadingDetailVersion: 0,
        lastWarnings: [],
    };

    const el = {
        kpis: document.getElementById('vt06-prices-kpis'),
        count: document.getElementById('vt06-prices-count'),
        search: document.getElementById('vt06-prices-search'),
        typeFilter: document.getElementById('vt06-prices-type-filter'),
        statusFilter: document.getElementById('vt06-prices-status-filter'),
        addBtn: document.getElementById('vt06-prices-add-btn'),
        tbody: document.querySelector('#vt06-prices-table tbody'),
        drawer: document.getElementById('vt06-price-drawer'),
        drawerTitle: document.getElementById('vt06-price-drawer-title'),
        drawerBody: document.getElementById('vt06-price-drawer-body'),
        drawerFoot: document.getElementById('vt06-price-drawer-foot'),
        drawerClose: document.getElementById('vt06-price-drawer-close'),
        modal: document.getElementById('vt06-price-modal'),
        form: document.getElementById('vt06-price-form'),
        modalTitle: document.getElementById('vt06-price-modal-title'),
        modalClose: document.getElementById('vt06-price-modal-close'),
        modalCancel: document.getElementById('vt06-price-modal-cancel'),
        modalSave: document.getElementById('vt06-price-modal-save'),
        formError: document.getElementById('vt06-price-form-error'),
        fieldType: document.getElementById('vt06-price-type'),
        fieldName: document.getElementById('vt06-price-name'),
        fieldHours: document.getElementById('vt06-price-hours'),
        fieldAmount: document.getElementById('vt06-price-amount'),
    };

    function typeName(maLoai) {
        return state.roomTypeMap.get(maLoai)?.Ten_Loai_Phong || maLoai || '—';
    }

    function hoursLabel(hours) {
        const h = Number(hours);
        if (h === 1) return '1 giờ';
        if (h === 24) return '24 giờ (1 ngày)';
        if (h === 72) return '72 giờ (3 ngày)';
        if (h === 168) return '168 giờ (7 ngày)';
        return `${h} giờ`;
    }

    function statusHtml(active) {
        return active
            ? '<span class="vt06-status-dot is-active"><i></i>Đang áp dụng</span>'
            : '<span class="vt06-status-dot is-inactive"><i></i>Ngừng áp dụng</span>';
    }

    function showToast(msg) {
        if (typeof notify === 'function') notify(msg);
    }

    function populateTypeFilter() {
        const curType = el.typeFilter.value;
        el.typeFilter.innerHTML = '<option value="">Tất cả loại phòng</option>'
            + state.roomTypes.map(t => `<option value="${esc(t.Ma_Loai_Phong)}">${esc(t.Ten_Loai_Phong)} (${esc(t.Ma_Loai_Phong)})</option>`).join('');
        el.typeFilter.value = curType;
    }

    function renderKpis() {
        const total = state.prices.length;
        const active = state.prices.filter(p => Boolean(p.Dang_Hoat_Dong)).length;
        const inactive = total - active;
        const coveredTypes = new Set(state.prices.filter(p => Boolean(p.Dang_Hoat_Dong)).map(p => p.Ma_Loai_Phong)).size;

        el.kpis.innerHTML = `
            <article><h3>Tổng số gói giá</h3><div class="vt06-kpi-val">${num(total, 0)}</div></article>
            <article><h3>Đang áp dụng</h3><div class="vt06-kpi-val">${num(active, 0)}</div></article>
            <article><h3>Ngừng áp dụng</h3><div class="vt06-kpi-val">${num(inactive, 0)}</div></article>
            <article><h3>Loại phòng đang có giá</h3><div class="vt06-kpi-val">${num(coveredTypes, 0)}<small>/ ${num(state.roomTypes.length, 0)}</small></div></article>
        `;
    }

    function filteredPrices() {
        const q = normVi(el.search.value);
        const type = el.typeFilter.value;
        const status = el.statusFilter.value;

        return state.prices.filter(p => {
            if (type && p.Ma_Loai_Phong !== type) return false;
            if (status === '1' && !p.Dang_Hoat_Dong) return false;
            if (status === '0' && p.Dang_Hoat_Dong) return false;
            if (q) {
                const hay = normVi([p.Ma_BG, p.Ten_Goi, p.Ma_Loai_Phong, typeName(p.Ma_Loai_Phong), p.So_Gio, p.Don_Gia].join(' '));
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }

    function renderTable() {
        const rows = filteredPrices();
        el.count.textContent = `${num(rows.length, 0)} / ${num(state.prices.length, 0)} gói giá`;
        if (!rows.length) {
            el.tbody.innerHTML = '<tr><td colspan="7">Không tìm thấy gói giá phù hợp bộ lọc.</td></tr>';
            return;
        }
        el.tbody.innerHTML = rows.map(p => `
            <tr data-price-id="${esc(p.Ma_BG)}" aria-selected="${state.selectedId === p.Ma_BG ? 'true' : 'false'}">
                <td><span class="vt06-row-link">${esc(p.Ma_BG)}</span></td>
                <td>${esc(p.Ten_Goi)}</td>
                <td>${esc(typeName(p.Ma_Loai_Phong))}</td>
                <td class="num">${esc(hoursLabel(p.So_Gio))}</td>
                <td class="num">${esc(vnd(Number(p.Don_Gia)))}</td>
                <td>${statusHtml(Boolean(p.Dang_Hoat_Dong))}</td>
                <td class="num">
                    <button type="button" class="vt06-btn vt06-btn-sm" data-price-action="detail" data-price-id="${esc(p.Ma_BG)}">Chi tiết</button>
                    <button type="button" class="vt06-btn vt06-btn-sm" data-price-action="edit" data-price-id="${esc(p.Ma_BG)}">Sửa giá</button>
                </td>
            </tr>
        `).join('');
    }

    function renderDrawer(pkg, warnings = []) {
        const active = Boolean(pkg.Dang_Hoat_Dong);
        const avgPerHour = Number(pkg.So_Gio) > 0 ? Number(pkg.Don_Gia) / Number(pkg.So_Gio) : null;
        const warnHtml = Array.isArray(warnings) && warnings.length
            ? `<div class="vt06-notice-line">${warnings.map(w => `<div>• ${esc(w.message || w.code)}</div>`).join('')}</div>`
            : '';

        el.drawerTitle.textContent = `Gói giá ${pkg.Ma_BG}`;
        el.drawerBody.innerHTML = `
            <section class="vt06-drawer-section">
                <h4>Thông tin gói lưu trú</h4>
                <dl class="vt06-kv">
                    <dt>Mã bảng giá</dt><dd>${esc(pkg.Ma_BG)}</dd>
                    <dt>Tên gói</dt><dd>${esc(pkg.Ten_Goi)}</dd>
                    <dt>Loại phòng</dt><dd>${esc(typeName(pkg.Ma_Loai_Phong))} (${esc(pkg.Ma_Loai_Phong)})</dd>
                    <dt>Số giờ</dt><dd>${esc(hoursLabel(pkg.So_Gio))}</dd>
                    <dt>Đơn giá</dt><dd>${esc(vnd(Number(pkg.Don_Gia)))}</dd>
                    <dt>Bình quân / giờ</dt><dd>${avgPerHour !== null ? esc(vnd(Math.round(avgPerHour))) : '—'}</dd>
                    <dt>Trạng thái</dt><dd>${statusHtml(active)}</dd>
                </dl>
                ${warnHtml}
            </section>
            <section class="vt06-drawer-section">
                <h4>Trạng thái áp dụng</h4>
                <div class="vt06-toggle-row">
                    <div>
                        <strong>${active ? 'Đang áp dụng' : 'Đang ngừng áp dụng'}</strong>
                        <div style="font-size:11px;color:#7b8794;margin-top:2px;">Bật/tắt để áp dụng hoặc ngừng áp dụng gói giá này.</div>
                    </div>
                    <label class="vt06-switch" aria-label="Đổi trạng thái áp dụng gói giá">
                        <input type="checkbox" id="vt06-price-active-toggle" ${active ? 'checked' : ''}>
                        <span class="vt06-switch-track"></span>
                    </label>
                </div>
                <p class="vt06-form-error" id="vt06-price-status-error" role="alert"></p>
            </section>
        `;

        el.drawerFoot.innerHTML = `
            <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-price-drawer-edit">Sửa gói giá</button>
            <button type="button" class="vt06-btn" id="vt06-price-drawer-dismiss">Đóng</button>
        `;

        const toggleInput = document.getElementById('vt06-price-active-toggle');
        const statusErr = document.getElementById('vt06-price-status-error');

        toggleInput.addEventListener('change', async () => {
            const nextState = Boolean(toggleInput.checked);
            statusErr.textContent = '';
            toggleInput.disabled = true;
            try {
                const res = await P.api('api/bang-gia-luu-tru.php?action=cap-nhat-trang-thai', {
                    method: 'POST',
                    body: { Ma_BG: pkg.Ma_BG, Dang_Hoat_Dong: nextState },
                });
                const updated = res.data?.Goi_Gia || res.data;
                const nextWarnings = Array.isArray(res.data?.warnings) ? res.data.warnings : [];
                state.lastWarnings = nextWarnings;
                showToast(res.message || (nextState ? 'Đã kích hoạt gói giá.' : 'Đã ngừng áp dụng gói giá.'));
                await loadAll(false);
                if (updated?.Ma_BG) renderDrawer(updated, nextWarnings);
                else await openDetail(pkg.Ma_BG, nextWarnings);
            } catch (err) {
                toggleInput.checked = !nextState;
                statusErr.textContent = err.message || 'Không thể cập nhật trạng thái gói giá.';
                if (err.status === 401 && P.profileError) P.profileError(err);
            } finally {
                toggleInput.disabled = false;
            }
        });

        document.getElementById('vt06-price-drawer-edit').addEventListener('click', () => openModal(pkg));
        document.getElementById('vt06-price-drawer-dismiss').addEventListener('click', closeDrawer);
    }

    async function openDetail(priceId, warnings = []) {
        const version = ++state.loadingDetailVersion;
        state.selectedId = priceId;
        renderTable();
        el.drawer.hidden = false;
        const cached = state.prices.find(p => p.Ma_BG === priceId);
        if (cached) {
            renderDrawer(cached, warnings);
        } else {
            el.drawerTitle.textContent = `Gói giá ${priceId}`;
            el.drawerBody.innerHTML = '<p>Đang tải thông tin gói giá…</p>';
            el.drawerFoot.innerHTML = '';
        }
        try {
            const res = await P.api('api/bang-gia-luu-tru.php?' + new URLSearchParams({ action: 'chi-tiet', ma_bg: priceId }));
            if (version !== state.loadingDetailVersion || el.drawer.hidden) return;
            if (res.data) renderDrawer(res.data, warnings);
        } catch (err) {
            if (version !== state.loadingDetailVersion) return;
            el.drawerBody.innerHTML = `<p class="vt06-form-error">${esc(err.message || 'Không tải được chi tiết gói giá.')}</p>`;
            if (err.status === 401 && P.profileError) P.profileError(err);
        }
    }

    function closeDrawer() {
        state.selectedId = null;
        el.drawer.hidden = true;
        renderTable();
    }

    function openModal(pkg = null) {
        state.editingPrice = pkg;
        el.formError.textContent = '';
        el.modalTitle.textContent = pkg ? `Sửa gói giá ${pkg.Ma_BG}` : 'Thêm gói giá mới';
        el.modalSave.textContent = pkg ? 'Lưu thay đổi' : 'Tạo gói giá';

        el.fieldType.innerHTML = state.roomTypes.length
            ? state.roomTypes.map(t => `<option value="${esc(t.Ma_Loai_Phong)}">${esc(t.Ten_Loai_Phong)} (${esc(t.Ma_Loai_Phong)})</option>`).join('')
            : '<option value="">Chưa có loại phòng</option>';

        if (pkg) {
            el.fieldType.value = pkg.Ma_Loai_Phong;
            el.fieldType.disabled = true;
            el.fieldName.value = pkg.Ten_Goi || '';
            el.fieldHours.value = String(pkg.So_Gio);
            el.fieldAmount.value = String(Math.round(Number(pkg.Don_Gia || 0)));
        } else {
            el.fieldType.disabled = false;
            if (el.typeFilter.value && state.roomTypeMap.has(el.typeFilter.value)) {
                el.fieldType.value = el.typeFilter.value;
            }
            el.fieldName.value = '';
            el.fieldHours.value = '24';
            el.fieldAmount.value = '';
        }

        if (!el.modal.open) el.modal.showModal();
    }

    async function handleFormSubmit(event) {
        event.preventDefault();
        el.formError.textContent = '';

        const maLoaiPhong = el.fieldType.value.trim();
        const tenGoi = el.fieldName.value.trim();
        const soGio = Number(el.fieldHours.value);
        const donGiaRaw = String(el.fieldAmount.value ?? '').trim();
        const donGiaNum = Number(donGiaRaw);

        if (!tenGoi || !ALLOWED_HOURS.includes(soGio) || !donGiaRaw || !Number.isFinite(donGiaNum) || donGiaNum <= 0 || (!state.editingPrice && !maLoaiPhong)) {
            el.formError.textContent = 'Vui lòng nhập đầy đủ tên gói, số giờ hợp lệ (1/24/72/168) và đơn giá > 0.';
            return;
        }

        el.modalSave.disabled = true;
        try {
            let res;
            if (state.editingPrice) {
                res = await P.api('api/bang-gia-luu-tru.php?action=cap-nhat', {
                    method: 'POST',
                    body: {
                        Ma_BG: state.editingPrice.Ma_BG,
                        Ten_Goi: tenGoi,
                        So_Gio: soGio,
                        Don_Gia: donGiaRaw,
                    },
                });
            } else {
                res = await P.api('api/bang-gia-luu-tru.php?action=them', {
                    method: 'POST',
                    body: {
                        Ma_Loai_Phong: maLoaiPhong,
                        Ten_Goi: tenGoi,
                        So_Gio: soGio,
                        Don_Gia: donGiaRaw,
                    },
                });
            }
            const saved = res.data?.Goi_Gia || res.data;
            const warnings = Array.isArray(res.data?.warnings) ? res.data.warnings : [];
            el.modal.close();
            showToast(res.message || (state.editingPrice ? 'Đã cập nhật gói giá.' : 'Đã thêm gói giá mới.'));
            await loadAll(false);
            if (saved?.Ma_BG && (state.selectedId === saved.Ma_BG || !state.editingPrice || warnings.length)) {
                await openDetail(saved.Ma_BG, warnings);
            }
        } catch (err) {
            el.formError.textContent = err.message || 'Không thể lưu gói giá.';
            if (err.status === 401 && P.profileError) P.profileError(err);
        } finally {
            el.modalSave.disabled = false;
        }
    }

    async function loadAll(showLoading = true) {
        if (showLoading) {
            el.tbody.innerHTML = '<tr><td colspan="7">Đang tải bảng giá lưu trú…</td></tr>';
        }
        try {
            const [pricesRes, typesRes] = await Promise.all([
                P.api('api/bang-gia-luu-tru.php?action=danh-sach'),
                P.api('api/loai-phong.php?action=danh-sach'),
            ]);
            state.prices = Array.isArray(pricesRes.data) ? pricesRes.data : [];
            state.roomTypes = Array.isArray(typesRes.data) ? typesRes.data : [];
            state.roomTypeMap = new Map(state.roomTypes.map(t => [t.Ma_Loai_Phong, t]));
            populateTypeFilter();
            renderKpis();
            renderTable();
        } catch (err) {
            el.tbody.innerHTML = `<tr><td colspan="7">${esc(err.message || 'Không tải được dữ liệu bảng giá.')}</td></tr>`;
            if (err.status === 401 && P.profileError) P.profileError(err);
        }
    }

    el.search.addEventListener('input', renderTable);
    el.typeFilter.addEventListener('change', renderTable);
    el.statusFilter.addEventListener('change', renderTable);
    el.addBtn.addEventListener('click', () => openModal(null));
    el.drawerClose.addEventListener('click', closeDrawer);
    el.modalClose.addEventListener('click', () => el.modal.close());
    el.modalCancel.addEventListener('click', () => el.modal.close());
    el.form.addEventListener('submit', handleFormSubmit);

    el.tbody.addEventListener('click', event => {
        const btn = event.target.closest('[data-price-action]');
        if (btn) {
            event.stopPropagation();
            const id = btn.dataset.priceId;
            if (btn.dataset.priceAction === 'edit') {
                const found = state.prices.find(p => p.Ma_BG === id);
                if (found) openModal(found);
            } else {
                void openDetail(id);
            }
            return;
        }
        const tr = event.target.closest('tr[data-price-id]');
        if (tr) void openDetail(tr.dataset.priceId);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !el.drawer.hidden && !el.modal.open) closeDrawer();
    });

    void loadAll(true);
})();
