'use strict';

(() => {
    const root = document.getElementById('vt06-rooms');
    if (!root || !window.VT06Shared) return;

    const { esc, num, normVi } = window.VT06Shared;

    const STATUS_TRANSITIONS = {
        'Sẵn Sàng': ['Đang Vệ Sinh', 'Bảo Trì', 'Ngừng Hoạt Động'],
        'Đang Vệ Sinh': ['Sẵn Sàng', 'Bảo Trì', 'Ngừng Hoạt Động'],
        'Bảo Trì': ['Sẵn Sàng', 'Ngừng Hoạt Động'],
        'Ngừng Hoạt Động': ['Sẵn Sàng'],
    };

    const state = {
        rooms: [],
        roomTypes: [],
        activeBranches: [],
        selectedId: null,
        editingRoom: null,
        loadingDetailVersion: 0,
    };

    const el = {
        kpis: document.getElementById('vt06-rooms-kpis'),
        count: document.getElementById('vt06-rooms-count'),
        search: document.getElementById('vt06-rooms-search'),
        branchFilter: document.getElementById('vt06-rooms-branch-filter'),
        typeFilter: document.getElementById('vt06-rooms-type-filter'),
        statusFilter: document.getElementById('vt06-rooms-status-filter'),
        addBtn: document.getElementById('vt06-rooms-add-btn'),
        tbody: document.querySelector('#vt06-rooms-table tbody'),
        drawer: document.getElementById('vt06-room-drawer'),
        drawerTitle: document.getElementById('vt06-room-drawer-title'),
        drawerBody: document.getElementById('vt06-room-drawer-body'),
        drawerFoot: document.getElementById('vt06-room-drawer-foot'),
        drawerClose: document.getElementById('vt06-room-drawer-close'),
        modal: document.getElementById('vt06-room-modal'),
        form: document.getElementById('vt06-room-form'),
        modalTitle: document.getElementById('vt06-room-modal-title'),
        modalClose: document.getElementById('vt06-room-modal-close'),
        modalCancel: document.getElementById('vt06-room-modal-cancel'),
        modalSave: document.getElementById('vt06-room-modal-save'),
        formError: document.getElementById('vt06-room-form-error'),
        fieldBranch: document.getElementById('vt06-room-branch'),
        fieldType: document.getElementById('vt06-room-type'),
        fieldName: document.getElementById('vt06-room-name'),
        fieldZone: document.getElementById('vt06-room-zone'),
    };

    function statusClass(status) {
        if (status === 'Sẵn Sàng') return 'is-active';
        if (status === 'Ngừng Hoạt Động') return 'is-inactive';
        return '';
    }

    function statusHtml(status) {
        return `<span class="vt06-status-dot ${statusClass(status)}"><i></i>${esc(status || '—')}</span>`;
    }

    function showToast(msg) {
        if (typeof notify === 'function') notify(msg);
    }

    function populateFilterSelects() {
        const curBranch = el.branchFilter.value;
        const curType = el.typeFilter.value;

        const branchMap = new Map();
        for (const b of state.activeBranches) {
            if (b?.Ma_CN) branchMap.set(b.Ma_CN, b.Ten_CN || b.Ma_CN);
        }
        for (const r of state.rooms) {
            if (r?.Ma_CN && !branchMap.has(r.Ma_CN)) branchMap.set(r.Ma_CN, r.Ten_CN || r.Ma_CN);
        }
        el.branchFilter.innerHTML = '<option value="">Tất cả chi nhánh</option>'
            + [...branchMap.entries()].map(([id, name]) => `<option value="${esc(id)}">${esc(name)} (${esc(id)})</option>`).join('');
        el.branchFilter.value = curBranch;

        const typeMap = new Map();
        for (const t of state.roomTypes) {
            if (t?.Ma_Loai_Phong) typeMap.set(t.Ma_Loai_Phong, t.Ten_Loai_Phong || t.Ma_Loai_Phong);
        }
        for (const r of state.rooms) {
            if (r?.Ma_Loai_Phong && !typeMap.has(r.Ma_Loai_Phong)) typeMap.set(r.Ma_Loai_Phong, r.Ten_Loai_Phong || r.Ma_Loai_Phong);
        }
        el.typeFilter.innerHTML = '<option value="">Tất cả loại phòng</option>'
            + [...typeMap.entries()].map(([id, name]) => `<option value="${esc(id)}">${esc(name)}</option>`).join('');
        el.typeFilter.value = curType;
    }

    function renderKpis() {
        const total = state.rooms.length;
        const ready = state.rooms.filter(r => r.Trang_Thai === 'Sẵn Sàng').length;
        const cleaningOrMaint = state.rooms.filter(r => r.Trang_Thai === 'Đang Vệ Sinh' || r.Trang_Thai === 'Bảo Trì').length;
        const inactive = state.rooms.filter(r => r.Trang_Thai === 'Ngừng Hoạt Động').length;
        el.kpis.innerHTML = `
            <article><h3>Tổng số phòng</h3><div class="vt06-kpi-val">${num(total, 0)}</div></article>
            <article><h3>Sẵn sàng</h3><div class="vt06-kpi-val">${num(ready, 0)}</div></article>
            <article><h3>Đang vệ sinh / Bảo trì</h3><div class="vt06-kpi-val">${num(cleaningOrMaint, 0)}</div></article>
            <article><h3>Ngừng hoạt động</h3><div class="vt06-kpi-val">${num(inactive, 0)}</div></article>
        `;
    }

    function filteredRooms() {
        const q = normVi(el.search.value);
        const branch = el.branchFilter.value;
        const type = el.typeFilter.value;
        const status = el.statusFilter.value;

        return state.rooms.filter(r => {
            if (branch && r.Ma_CN !== branch) return false;
            if (type && r.Ma_Loai_Phong !== type) return false;
            if (status && r.Trang_Thai !== status) return false;
            if (q) {
                const hay = normVi([r.Ma_Phong, r.Ten_Phong, r.Khu_Vuc, r.Ten_CN, r.Ten_Loai_Phong, r.Trang_Thai].join(' '));
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }

    function renderTable() {
        const rows = filteredRooms();
        el.count.textContent = `${num(rows.length, 0)} / ${num(state.rooms.length, 0)} phòng`;
        if (!rows.length) {
            el.tbody.innerHTML = '<tr><td colspan="7">Không tìm thấy phòng phù hợp bộ lọc.</td></tr>';
            return;
        }
        el.tbody.innerHTML = rows.map(r => `
            <tr data-room-id="${esc(r.Ma_Phong)}" aria-selected="${state.selectedId === r.Ma_Phong ? 'true' : 'false'}">
                <td><span class="vt06-row-link">${esc(r.Ma_Phong)}</span></td>
                <td>${esc(r.Ten_Phong)}</td>
                <td>${esc(r.Ten_CN || r.Ma_CN)}</td>
                <td>${esc(r.Ten_Loai_Phong || r.Ma_Loai_Phong)}</td>
                <td>${esc(r.Khu_Vuc || '—')}</td>
                <td>${statusHtml(r.Trang_Thai)}</td>
                <td class="num">
                    <button type="button" class="vt06-btn vt06-btn-sm" data-room-action="detail" data-room-id="${esc(r.Ma_Phong)}">Chi tiết</button>
                    <button type="button" class="vt06-btn vt06-btn-sm" data-room-action="edit" data-room-id="${esc(r.Ma_Phong)}">Sửa</button>
                </td>
            </tr>
        `).join('');
    }

    function renderDrawer(room) {
        el.drawerTitle.textContent = `Phòng ${room.Ma_Phong} · ${room.Ten_Phong || ''}`;
        const allowedNext = STATUS_TRANSITIONS[room.Trang_Thai] || [];
        const weightPerPet = room.Can_Nang_Toi_Da_Kg != null ? `${room.Can_Nang_Toi_Da_Kg} kg` : 'Không giới hạn';
        const totalWeight = room.Tong_Can_Nang_Toi_Da != null ? `${room.Tong_Can_Nang_Toi_Da} kg` : 'Không giới hạn';

        el.drawerBody.innerHTML = `
            <section class="vt06-drawer-section">
                <h4>Thông tin phòng</h4>
                <dl class="vt06-kv">
                    <dt>Mã phòng</dt><dd>${esc(room.Ma_Phong)}</dd>
                    <dt>Tên phòng</dt><dd>${esc(room.Ten_Phong)}</dd>
                    <dt>Chi nhánh</dt><dd>${esc(room.Ten_CN || room.Ma_CN)} (${esc(room.Ma_CN)})</dd>
                    <dt>Trạng thái CN</dt><dd>${esc(room.Chi_Nhanh_Trang_Thai || '—')}</dd>
                    <dt>Loại phòng</dt><dd>${esc(room.Ten_Loai_Phong || room.Ma_Loai_Phong)}</dd>
                    <dt>Khu vực</dt><dd>${esc(room.Khu_Vuc || '—')}</dd>
                    <dt>Trạng thái phòng</dt><dd>${statusHtml(room.Trang_Thai)}</dd>
                    <dt>Ngày tạo</dt><dd>${esc(room.Ngay_Tao || '—')}</dd>
                    <dt>Cập nhật gần nhất</dt><dd>${esc(room.Ngay_Cap_Nhat || '—')}</dd>
                </dl>
            </section>
            <section class="vt06-drawer-section">
                <h4>Tiêu chuẩn loại phòng</h4>
                <dl class="vt06-kv">
                    <dt>Thú cưng tiếp nhận</dt><dd>${esc(room.Loai_TC_Tiep_Nhan || 'Chó & Mèo')}</dd>
                    <dt>Sức chứa tối đa</dt><dd>${room.Suc_Chua_Toi_Da != null ? esc(room.Suc_Chua_Toi_Da) + ' bé' : '—'}</dd>
                    <dt>Cân nặng / bé</dt><dd>${esc(weightPerPet)}</dd>
                    <dt>Tổng cân nặng</dt><dd>${esc(totalWeight)}</dd>
                    <dt>Mô tả</dt><dd>${esc(room.Mo_Ta || '—')}</dd>
                </dl>
            </section>
            <section class="vt06-drawer-section">
                <h4>Cập nhật trạng thái phòng</h4>
                <div style="display:flex;gap:8px;align-items:center;margin-top:6px;">
                    <select id="vt06-room-status-select" style="flex:1;height:36px;" aria-label="Trạng thái mới">
                        <option value="${esc(room.Trang_Thai)}" selected>${esc(room.Trang_Thai)} (hiện tại)</option>
                        ${allowedNext.map(st => `<option value="${esc(st)}">${esc(st)}</option>`).join('')}
                    </select>
                    <button type="button" class="vt06-btn" id="vt06-room-status-save">Cập nhật</button>
                </div>
                <p class="vt06-form-error" id="vt06-room-status-error" role="alert"></p>
            </section>
        `;

        el.drawerFoot.innerHTML = `
            <button type="button" class="vt06-btn vt06-btn-primary" id="vt06-room-drawer-edit">Chỉnh sửa thông tin</button>
            <button type="button" class="vt06-btn" id="vt06-room-drawer-dismiss">Đóng</button>
        `;

        const statusSelect = document.getElementById('vt06-room-status-select');
        const statusBtn = document.getElementById('vt06-room-status-save');
        const statusErr = document.getElementById('vt06-room-status-error');

        statusBtn.addEventListener('click', async () => {
            const nextStatus = statusSelect.value;
            if (!nextStatus || nextStatus === room.Trang_Thai) {
                statusErr.textContent = 'Vui lòng chọn trạng thái mới khác trạng thái hiện tại.';
                return;
            }
            statusErr.textContent = '';
            statusBtn.disabled = true;
            try {
                const res = await P.api('api/phong.php?action=cap-nhat-trang-thai', {
                    method: 'POST',
                    body: { Ma_Phong: room.Ma_Phong, Trang_Thai: nextStatus },
                });
                const updated = res.data;
                showToast(res.message || 'Đã cập nhật trạng thái phòng.');
                await loadAll(false);
                if (updated?.Ma_Phong) renderDrawer(updated);
                else await openDetail(room.Ma_Phong);
            } catch (err) {
                statusErr.textContent = err.message || 'Không thể cập nhật trạng thái phòng.';
                if (err.status === 401 && P.profileError) P.profileError(err);
            } finally {
                statusBtn.disabled = false;
            }
        });

        document.getElementById('vt06-room-drawer-edit').addEventListener('click', () => openModal(room));
        document.getElementById('vt06-room-drawer-dismiss').addEventListener('click', closeDrawer);
    }

    async function openDetail(roomId) {
        const version = ++state.loadingDetailVersion;
        state.selectedId = roomId;
        renderTable();
        el.drawer.hidden = false;
        const cached = state.rooms.find(r => r.Ma_Phong === roomId);
        if (cached) {
            renderDrawer(cached);
        } else {
            el.drawerTitle.textContent = `Phòng ${roomId}`;
            el.drawerBody.innerHTML = '<p>Đang tải thông tin phòng…</p>';
            el.drawerFoot.innerHTML = '';
        }
        try {
            const res = await P.api('api/phong.php?' + new URLSearchParams({ action: 'chi-tiet', ma_phong: roomId }));
            if (version !== state.loadingDetailVersion || el.drawer.hidden) return;
            if (res.data) renderDrawer(res.data);
        } catch (err) {
            if (version !== state.loadingDetailVersion) return;
            el.drawerBody.innerHTML = `<p class="vt06-form-error">${esc(err.message || 'Không tải được chi tiết phòng.')}</p>`;
            if (err.status === 401 && P.profileError) P.profileError(err);
        }
    }

    function closeDrawer() {
        state.selectedId = null;
        el.drawer.hidden = true;
        renderTable();
    }

    function openModal(room = null) {
        state.editingRoom = room;
        el.formError.textContent = '';
        el.modalTitle.textContent = room ? `Chỉnh sửa phòng ${room.Ma_Phong}` : 'Thêm phòng mới';
        el.modalSave.textContent = room ? 'Lưu thay đổi' : 'Tạo phòng';

        if (room) {
            el.fieldBranch.innerHTML = `<option value="${esc(room.Ma_CN)}">${esc(room.Ten_CN || room.Ma_CN)} (${esc(room.Ma_CN)})</option>`;
            el.fieldBranch.value = room.Ma_CN;
            el.fieldBranch.disabled = true;
        } else {
            el.fieldBranch.disabled = false;
            el.fieldBranch.innerHTML = state.activeBranches.length
                ? state.activeBranches.map(b => `<option value="${esc(b.Ma_CN)}">${esc(b.Ten_CN)} (${esc(b.Ma_CN)})</option>`).join('')
                : '<option value="">Chưa có chi nhánh hoạt động</option>';
        }

        el.fieldType.innerHTML = state.roomTypes.length
            ? state.roomTypes.map(t => `<option value="${esc(t.Ma_Loai_Phong)}">${esc(t.Ten_Loai_Phong)} (${esc(t.Ma_Loai_Phong)})</option>`).join('')
            : '<option value="">Chưa có loại phòng</option>';

        if (room) {
            el.fieldType.value = room.Ma_Loai_Phong;
            el.fieldName.value = room.Ten_Phong || '';
            el.fieldZone.value = room.Khu_Vuc || '';
        } else {
            el.fieldName.value = '';
            el.fieldZone.value = '';
            if (el.branchFilter.value && state.activeBranches.some(b => b.Ma_CN === el.branchFilter.value)) {
                el.fieldBranch.value = el.branchFilter.value;
            }
            if (el.typeFilter.value && state.roomTypes.some(t => t.Ma_Loai_Phong === el.typeFilter.value)) {
                el.fieldType.value = el.typeFilter.value;
            }
        }

        if (!el.modal.open) el.modal.showModal();
    }

    async function handleFormSubmit(event) {
        event.preventDefault();
        el.formError.textContent = '';

        const tenPhong = el.fieldName.value.trim();
        const khuVuc = el.fieldZone.value.trim();
        const maLoaiPhong = el.fieldType.value.trim();
        const maCn = el.fieldBranch.value.trim();

        if (!tenPhong || !khuVuc || !maLoaiPhong || (!state.editingRoom && !maCn)) {
            el.formError.textContent = 'Vui lòng điền đầy đủ thông tin bắt buộc.';
            return;
        }
        if (khuVuc.length > 10) {
            el.formError.textContent = 'Khu vực tối đa 10 ký tự.';
            return;
        }

        el.modalSave.disabled = true;
        try {
            let res;
            if (state.editingRoom) {
                res = await P.api('api/phong.php?action=cap-nhat', {
                    method: 'POST',
                    body: {
                        Ma_Phong: state.editingRoom.Ma_Phong,
                        Ten_Phong: tenPhong,
                        Khu_Vuc: khuVuc,
                        Ma_Loai_Phong: maLoaiPhong,
                    },
                });
            } else {
                res = await P.api('api/phong.php?action=them', {
                    method: 'POST',
                    body: {
                        Ma_CN: maCn,
                        Ma_Loai_Phong: maLoaiPhong,
                        Ten_Phong: tenPhong,
                        Khu_Vuc: khuVuc,
                    },
                });
            }
            const saved = res.data;
            el.modal.close();
            showToast(res.message || (state.editingRoom ? 'Đã cập nhật thông tin phòng.' : 'Đã thêm phòng mới.'));
            await loadAll(false);
            if (saved?.Ma_Phong && (state.selectedId === saved.Ma_Phong || !state.editingRoom)) {
                await openDetail(saved.Ma_Phong);
            }
        } catch (err) {
            el.formError.textContent = err.message || 'Không thể lưu thông tin phòng.';
            if (err.status === 401 && P.profileError) P.profileError(err);
        } finally {
            el.modalSave.disabled = false;
        }
    }

    async function loadAll(showLoading = true) {
        if (showLoading) {
            el.tbody.innerHTML = '<tr><td colspan="7">Đang tải danh sách phòng…</td></tr>';
        }
        try {
            const [roomsRes, typesRes, branchesRes] = await Promise.all([
                P.api('api/phong.php?action=danh-sach'),
                P.api('api/loai-phong.php?action=danh-sach'),
                P.api('api/chi-nhanh.php?action=danh-sach-hoat-dong'),
            ]);
            state.rooms = Array.isArray(roomsRes.data) ? roomsRes.data : [];
            state.roomTypes = Array.isArray(typesRes.data) ? typesRes.data : [];
            state.activeBranches = Array.isArray(branchesRes.data) ? branchesRes.data : [];
            populateFilterSelects();
            renderKpis();
            renderTable();
        } catch (err) {
            el.tbody.innerHTML = `<tr><td colspan="7">${esc(err.message || 'Không tải được dữ liệu phòng.')}</td></tr>`;
            if (err.status === 401 && P.profileError) P.profileError(err);
        }
    }

    el.search.addEventListener('input', renderTable);
    el.branchFilter.addEventListener('change', renderTable);
    el.typeFilter.addEventListener('change', renderTable);
    el.statusFilter.addEventListener('change', renderTable);
    el.addBtn.addEventListener('click', () => openModal(null));
    el.drawerClose.addEventListener('click', closeDrawer);
    el.modalClose.addEventListener('click', () => el.modal.close());
    el.modalCancel.addEventListener('click', () => el.modal.close());
    el.form.addEventListener('submit', handleFormSubmit);

    el.tbody.addEventListener('click', event => {
        const btn = event.target.closest('[data-room-action]');
        if (btn) {
            event.stopPropagation();
            const id = btn.dataset.roomId;
            if (btn.dataset.roomAction === 'edit') {
                const found = state.rooms.find(r => r.Ma_Phong === id);
                if (found) openModal(found);
            } else {
                void openDetail(id);
            }
            return;
        }
        const tr = event.target.closest('tr[data-room-id]');
        if (tr) void openDetail(tr.dataset.roomId);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !el.drawer.hidden && !el.modal.open) closeDrawer();
    });

    void loadAll(true);
})();
