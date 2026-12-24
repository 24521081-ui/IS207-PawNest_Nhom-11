'use strict';
(() => {
    const root = document.getElementById('vt05-warehouse-app');
    if (!root) return;

    const drawer = document.getElementById('vt05-wh-drawer');
    const drawerSub = document.getElementById('vt05-wh-drawer-sub');
    const drawerTitle = document.getElementById('vt05-wh-drawer-title');
    const drawerBody = document.getElementById('vt05-wh-drawer-body');
    const drawerFoot = document.getElementById('vt05-wh-drawer-foot');
    const drawerClose = document.getElementById('vt05-wh-drawer-close');

    const modalEl = document.getElementById('vt05-wh-modal');
    const modalTitle = document.getElementById('vt05-wh-modal-title');
    const modalBody = document.getElementById('vt05-wh-modal-body');
    const modalForm = document.getElementById('vt05-wh-form');
    const modalClose = document.getElementById('vt05-wh-modal-close');
    const modalCancel = document.getElementById('vt05-wh-modal-cancel');
    const modalSubmit = document.getElementById('vt05-wh-modal-submit');

    const pendingBadge = document.getElementById('vt05-wh-pending-badge');
    const PAGE_SIZE = 12;
    const SLIP_TYPES = {
        'nhap-kho': 'Nhập kho',
        'kiem-ke': 'Kiểm kê',
        'hao-hut': 'Hao hụt',
    };

    const MOVEMENT_LABELS = {
        RECEIPT: 'Nhập kho',
        IMPORT: 'Nhập kho',
        STOCK_IN: 'Nhập kho',
        EXPORT: 'Xuất kho',
        STOCK_OUT: 'Xuất kho',
        ORDER_HOLD: 'Giữ tồn',
        ORDER_RELEASE: 'Nhả tồn',
        ORDER_OUT: 'Xuất bán đơn',
        POS_OUT: 'Bán tại quầy',
        GROOMING_OUT: 'Tiêu hao Grooming',
        GROOMING: 'Tiêu hao Grooming',
        RETURN_IN: 'Nhập hàng trả',
        AUDIT: 'Điều chỉnh kiểm kê',
        CHECK: 'Điều chỉnh kiểm kê',
        ADJUST: 'Điều chỉnh kiểm kê',
        WASTE: 'Hao hụt / Thất thoát',
        LOSS: 'Thất thoát',
        DAMAGE: 'Thất thoát',
    };
    const movementLabel = code => MOVEMENT_LABELS[String(code || '').toUpperCase()] || String(code || '—');

    const urlParams = new URLSearchParams(location.search);
    const initInvState = urlParams.get('tinh_trang') === 'ton-thap' ? 'NEED_REPLENISHMENT' : (urlParams.get('inv_state') || '');
    const initDocType = ['nhap-kho', 'kiem-ke', 'hao-hut'].includes(urlParams.get('loai')) ? urlParams.get('loai') : '';
    const initDocStatus = urlParams.get('trang_thai') === 'cho-duyet' ? 'PENDING' : '';

    const state = {
        tab: root.dataset.initialTab || 'inventory',
        caps: null,
        branchCode: source.admin?.branchCode || '',
        categories: new Map(),
        staffById: new Map(),
        warehouseStaff: [],

        // Tab 1: Inventory
        invItems: [],
        skuMap: new Map(),
        invLoaded: false,
        invError: '',
        invUpdatedAt: null,
        invSearch: '',
        invCat: '',
        invState: initInvState,
        invPage: 1,

        // Tab 2: Slips
        slips: [],
        slipDetailCache: new Map(),
        skuSuppliers: new Map(),
        skuLastPrice: new Map(),
        docLoaded: false,
        docError: '',
        docPeriod: 'all',
        docKpi: '',
        docSearch: '',
        docType: initDocType,
        docStatus: initDocStatus,
        docPage: 1,

        // Tab 3: Movements & Dispatch
        otherMode: 'bien-dong',
        movItems: [],
        movPage: 1,
        movLoaded: false,
        movError: '',
        movSearch: '',
        movPeriod: 'all',
        movType: '',
        movSortDir: 'desc',

        disItems: [],
        disLoaded: false,
        disError: '',
        disSearch: '',
        disStatus: '',
        disPage: 1,

        // Active Drawer
        selectedKey: null, // 'inv:SKU' | 'doc:type:ID' | 'mov:ID' | 'dis:Ma_DH'
        activeDetail: null,
        rejectConfirm: false,
        busy: false,

        // Active Modal
        modalCtx: null,
        kkDiffOnly: false,
    };

    const normVi = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
    const numFmt = v => Number.isFinite(Number(v)) ? new Intl.NumberFormat('vi-VN').format(Number(v)) : '—';
    const vnd = v => Number.isFinite(Number(v)) ? new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Number(v)) + ' ₫' : '—';

    // Exact DECIMAL(16,3) BigInt parser & clean integer formatter (never shows .000 for integers)
    function parseQtyBig(val) {
        if (val === null || val === undefined || val === '') return null;
        const m = String(val).trim().match(/^(-?)(\d+)(?:\.(\d{1,3}))?$/);
        if (!m) return null;
        const sign = m[1] === '-' ? -1n : 1n;
        return sign * (BigInt(m[2]) * 1000n + BigInt((m[3] || '').padEnd(3, '0')));
    }

    function fmtQty(val, allowDash = true) {
        const q = typeof val === 'bigint' ? val : parseQtyBig(val);
        if (q === null) return allowDash ? '—' : '0';
        const neg = q < 0n;
        const abs = neg ? -q : q;
        const whole = (abs / 1000n).toLocaleString('vi-VN');
        const frac = String(abs % 1000n).padStart(3, '0').replace(/0+$/, '');
        return (neg ? '-' : '') + whole + (frac ? ',' + frac : '');
    }

    function fmtSignedQty(val) {
        const q = typeof val === 'bigint' ? val : parseQtyBig(val);
        if (q === null) return '—';
        if (q === 0n) return '0';
        return (q > 0n ? '+' : '') + fmtQty(q);
    }

    function classifyStock(row) {
        const avail = parseQtyBig(row.SL_Kha_Dung);
        const min = parseQtyBig(row.Dinh_Muc_Ton_Toi_Thieu);
        if (avail === null) return 'SAFE';
        if (avail <= 0n || (min !== null && avail <= min)) return 'NEED_REPLENISHMENT';
        if (min !== null && min > 0n && avail * 100n <= min * 140n) return 'WATCH';
        return 'SAFE';
    }

    const STOCK_META = {
        SAFE: { label: 'An toàn', tone: 'is-green' },
        WATCH: { label: 'Cần theo dõi', tone: 'is-amber' },
        NEED_REPLENISHMENT: { label: 'Cần bổ sung', tone: 'is-red' },
    };

    function statusDot(label, tone) {
        return `<span class="qlcn-dot ${esc(tone)}"><i aria-hidden="true"></i>${esc(label)}</span>`;
    }

    function parseInstant(raw) {
        if (!raw || typeof raw !== 'string') return null;
        const iso = raw.trim().replace(' ', 'T');
        const d = new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(iso) ? iso : iso + '+07:00');
        return Number.isFinite(d.getTime()) ? d : null;
    }

    function toVnYmd(d) {
        if (!d) return '';
        return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
    }

    function fmtTimeParts(raw) {
        const d = parseInstant(raw);
        if (!d) return { time: '—', date: '' };
        const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).formatToParts(d).map(p => [p.type, p.value]));
        return { time: `${parts.hour}:${parts.minute}`, date: `${parts.day}/${parts.month}/${parts.year}` };
    }

    function fmtTimeDotDate(raw) {
        const { time, date } = fmtTimeParts(raw);
        return date ? `${time} · ${date}` : '—';
    }

    function fmtHHmm(d) {
        return new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
    }

    async function khoApi(phanHe, action, query = {}, body = undefined) {
        const qs = new URLSearchParams({
            phan_he: phanHe,
            action,
            ...(state.branchCode ? { ma_cn: state.branchCode } : {}),
            ...query,
        });
        return (await P.api('api/kho.php?' + qs, body === undefined ? {} : { method: 'POST', body })).data;
    }

    async function fetchAllPages(phanHe, extraQuery = {}, maxPages = 25) {
        const first = await khoApi(phanHe, 'danh-sach', { ...extraQuery, page: '1' });
        let items = Array.isArray(first?.items) ? [...first.items] : [];
        let page = 1;
        let hasMore = Boolean(first?.has_more);
        while (hasMore && page < maxPages) {
            page++;
            const next = await khoApi(phanHe, 'danh-sach', { ...extraQuery, page: String(page) });
            if (Array.isArray(next?.items)) items = items.concat(next.items);
            hasMore = Boolean(next?.has_more);
        }
        return items;
    }

    function slipId(phanHe, row) {
        return row.Ma_PNH || row.Ma_PKK || row.Ma_HH || '';
    }

    function slipCreatorId(row) {
        return row.Ma_NV_Lap || row.Ma_NV || '';
    }

    function slipGroup(row) {
        if (row.Trang_Thai === 'Chờ Duyệt' || row.Trang_Thai === 'Nháp') return 'pending';
        if (row.Trang_Thai === 'Đã Duyệt') return 'approved';
        if (row.Trang_Thai === 'Từ Chối' || row.Trang_Thai === 'Đã Hủy') return 'rejected';
        return 'other';
    }

    function slipStatusBadge(row) {
        const grp = slipGroup(row);
        if (grp === 'pending') {
            const label = row.Trang_Thai === 'Nháp' ? 'Chờ duyệt' : 'Chờ duyệt';
            return statusDot(label, 'is-amber');
        }
        if (grp === 'approved') return statusDot('Đã duyệt', 'is-green');
        return statusDot(row.Trang_Thai === 'Từ Chối' ? 'Từ chối' : 'Đã hủy', 'is-red');
    }

    function resolvePerson(maNV) {
        if (!maNV) return null;
        return state.staffById.get(maNV) || { Ma_NV: maNV, Ho_Ten: maNV, Ten_VT: 'Nhân sự chi nhánh', SDT: '', Email: '' };
    }

    function updatePendingBadge() {
        const count = state.slips.filter(s => slipGroup(s) === 'pending').length;
        pendingBadge.hidden = !(count > 0);
        pendingBadge.textContent = numFmt(count);
    }

    // Load capabilities, staff, inventory & slips
    async function loadCapabilitiesAndStaff() {
        const caps = await khoApi('ton-kho', 'kha-nang');
        state.caps = caps;
        if (caps?.ma_cn) state.branchCode = caps.ma_cn;

        state.categories.clear();
        const catSelect = document.getElementById('vt05-inv-cat');
        catSelect.innerHTML = '<option value="">Tất cả danh mục</option>' + (caps?.danh_muc || []).map(c => {
            state.categories.set(c.Ma_DM_SP, c.Ten_DM_SP);
            return `<option value="${esc(c.Ma_DM_SP)}">${esc(c.Ten_DM_SP)}</option>`;
        }).join('');
        catSelect.value = state.invCat;

        document.getElementById('vt05-doc-create-group').hidden = !(caps?.lap_phieu && !source.admin?.preview);

        // Seed current VT05 manager into staff map
        if (source.admin?.employeeId) {
            state.staffById.set(source.admin.employeeId, {
                Ma_NV: source.admin.employeeId,
                Ho_Ten: source.reception?.staffName || 'Quản lý chi nhánh',
                Ten_VT: 'Quản lý chi nhánh',
                SDT: source.initial?.profile?.phone || '',
                Email: source.initial?.profile?.email || '',
                Ma_VT: 'VT05',
            });
        }

        try {
            const staffRes = (await P.api('api/nhan-vien.php?' + new URLSearchParams({ action: 'danh-sach', page_size: '100' }))).data;
            const list = Array.isArray(staffRes?.items) ? staffRes.items : [];
            for (const p of list) {
                if (p?.Ma_NV) state.staffById.set(p.Ma_NV, p);
            }
            state.warehouseStaff = list.filter(p => p.Ma_VT === 'VT04' && p.Trang_Thai_Lam_Viec === 'Đang Làm Việc');
        } catch {
            state.warehouseStaff = [];
        }
    }

    async function loadInventory() {
        state.invError = '';
        try {
            const rows = await fetchAllPages('ton-kho');
            state.invItems = rows.map(r => ({ ...r, _cls: classifyStock(r) }));
            state.skuMap.clear();
            for (const r of state.invItems) state.skuMap.set(r.Ma_SKU, r);
            state.invLoaded = true;
            state.invUpdatedAt = new Date();
            document.getElementById('vt05-inv-updated').textContent = `Cập nhật ${fmtHHmm(state.invUpdatedAt)}`;
            renderInventory();
        } catch (err) {
            state.invLoaded = false;
            state.invError = err.message || 'Không thể tải dữ liệu tồn kho.';
            if (err.status === 401) P.profileError(err);
            renderInventory();
        }
    }

    async function loadSlips() {
        state.docError = '';
        try {
            const [nhap, kiem, hao] = await Promise.all([
                fetchAllPages('nhap-kho'),
                fetchAllPages('kiem-ke'),
                fetchAllPages('hao-hut'),
            ]);
            const tag = (rows, phanHe) => rows.map(r => ({
                ...r,
                _phanHe: phanHe,
                _id: slipId(phanHe, r),
                _key: `doc:${phanHe}:${slipId(phanHe, r)}`,
                _creatorId: slipCreatorId(r),
                _itemCount: phanHe === 'hao-hut' ? 1 : (state.slipDetailCache.get(`${phanHe}:${slipId(phanHe, r)}`)?.items?.length ?? null),
            }));
            state.slips = [...tag(nhap, 'nhap-kho'), ...tag(kiem, 'kiem-ke'), ...tag(hao, 'hao-hut')]
                .sort((a, b) => {
                    const pa = slipGroup(a) === 'pending' ? 1 : 0;
                    const pb = slipGroup(b) === 'pending' ? 1 : 0;
                    if (pa !== pb) return pb - pa;
                    const ta = parseInstant(a.Ngay_Tao)?.getTime() || 0;
                    const tb = parseInstant(b.Ngay_Tao)?.getTime() || 0;
                    return tb - ta || String(b._id).localeCompare(String(a._id), 'vi');
                });
            state.docLoaded = true;
            updatePendingBadge();
            renderDocuments();
            void hydrateVisibleSlipCounts();
        } catch (err) {
            state.docLoaded = false;
            state.docError = err.message || 'Không thể tải danh sách phiếu kho.';
            if (err.status === 401) P.profileError(err);
            renderDocuments();
        }
    }

    async function hydrateVisibleSlipCounts() {
        const list = filteredSlips();
        const slice = list.slice((state.docPage - 1) * PAGE_SIZE, state.docPage * PAGE_SIZE);
        const targets = slice.filter(s => s._phanHe !== 'hao-hut' && !state.slipDetailCache.has(`${s._phanHe}:${s._id}`));
        if (!targets.length) return;
        await Promise.allSettled(targets.map(async s => {
            const detail = await khoApi(s._phanHe, 'chi-tiet', { id: s._id });
            state.slipDetailCache.set(`${s._phanHe}:${s._id}`, detail);
            s._itemCount = Array.isArray(detail?.items) ? detail.items.length : 0;
            if (s._phanHe === 'nhap-kho' && detail?.Nha_Cung_Cap && Array.isArray(detail.items)) {
                for (const line of detail.items) {
                    const set = state.skuSuppliers.get(line.Ma_SKU) || new Set();
                    set.add(detail.Nha_Cung_Cap);
                    state.skuSuppliers.set(line.Ma_SKU, set);
                }
            }
        }));
        if (state.tab === 'documents') renderDocumentsTableOnly();
    }

    async function loadMovements() {
        state.movError = '';
        try {
            state.movItems = await fetchAllPages('bien-dong', {}, 25);
            state.movLoaded = true;
            renderMovements();
        } catch (err) {
            state.movLoaded = false;
            state.movError = err.message || 'Không thể tải lịch sử biến động.';
            if (err.status === 401) P.profileError(err);
            renderMovements();
        }
    }

    async function loadDispatch() {
        state.disError = '';
        try {
            state.disItems = await fetchAllPages('xuat-hang');
            state.disLoaded = true;
            renderDispatch();
        } catch (err) {
            state.disLoaded = false;
            state.disError = err.message || 'Không thể tải danh sách đơn xuất kho.';
            renderDispatch();
        }
    }

    function renderPagination(container, totalItems, currentPage, noun) {
        if (totalItems === 0) {
            container.hidden = true;
            container.innerHTML = '';
            return;
        }
        const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
        const start = (currentPage - 1) * PAGE_SIZE + 1;
        const end = Math.min(currentPage * PAGE_SIZE, totalItems);
        const pages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
            .filter(p => p >= 1 && p <= totalPages)
            .sort((a, b) => a - b);

        container.hidden = false;
        container.innerHTML = `
            <span>Hiển thị ${numFmt(start)}–${numFmt(end)} / ${numFmt(totalItems)} ${esc(noun)}</span>
            <nav class="qlcn-page-nav" aria-label="Phân trang ${esc(noun)}">
                <button type="button" class="qlcn-page-btn" data-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''}>‹</button>
                ${pages.map(p => `<button type="button" class="qlcn-page-btn" data-page="${p}" ${p === currentPage ? 'aria-current="page"' : ''}>${p}</button>`).join('')}
                <button type="button" class="qlcn-page-btn" data-page="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''}>›</button>
            </nav>
        `;
    }

    // ==================== TAB 1: TỒN KHO ====================
    function filteredInventory() {
        const q = normVi(state.invSearch);
        const rank = { NEED_REPLENISHMENT: 0, WATCH: 1, SAFE: 2 };
        return state.invItems.filter(r => {
            if (state.invCat && r.Ma_DM_SP !== state.invCat) return false;
            if (state.invState === 'OUT') {
                if ((parseQtyBig(r.SL_Kha_Dung) ?? 0n) > 0n) return false;
            } else if (state.invState && r._cls !== state.invState) {
                return false;
            }
            if (q) {
                const hay = normVi([r.Ten_SP, r.Ten_Phan_Loai, r.Ma_SKU, r.Ma_SP, state.categories.get(r.Ma_DM_SP)].filter(Boolean).join(' '));
                if (!hay.includes(q)) return false;
            }
            return true;
        }).sort((a, b) => (rank[a._cls] ?? 3) - (rank[b._cls] ?? 3) || String(a.Ma_SKU).localeCompare(String(b.Ma_SKU), 'vi'));
    }

    function renderInventory() {
        const elKpis = document.getElementById('vt05-inv-kpis');
        const elTbody = document.getElementById('vt05-inv-tbody');
        const elEmpty = document.getElementById('vt05-inv-empty');
        const elPag = document.getElementById('vt05-inv-pagination');
        const elReset = document.getElementById('vt05-inv-reset');

        const total = state.invItems.length;
        const safe = state.invItems.filter(x => x._cls === 'SAFE').length;
        const watch = state.invItems.filter(x => x._cls === 'WATCH').length;
        const low = state.invItems.filter(x => x._cls === 'NEED_REPLENISHMENT').length;

        const kpiDefs = [
            { key: '', label: 'Mặt hàng (SKU)', val: state.invLoaded ? numFmt(total) : '—' },
            { key: 'SAFE', dot: 'is-green', label: 'An toàn', val: state.invLoaded ? numFmt(safe) : '—' },
            { key: 'WATCH', dot: 'is-amber', label: 'Cần theo dõi', val: state.invLoaded ? numFmt(watch) : '—' },
            { key: 'NEED_REPLENISHMENT', dot: 'is-red', label: 'Cần bổ sung', val: state.invLoaded ? numFmt(low) : '—' },
        ];
        elKpis.innerHTML = kpiDefs.map(k => `
            <button type="button" class="qlcn-kpi" data-inv-kpi="${esc(k.key)}" aria-pressed="${state.invState === k.key ? 'true' : 'false'}">
                <span class="qlcn-kpi-label">${k.dot ? statusDot(k.label, k.dot) : esc(k.label)}</span>
                <span class="qlcn-kpi-val">${esc(k.val)}</span>
            </button>
        `).join('');

        elReset.hidden = !(state.invSearch || state.invCat || state.invState);

        if (!state.invLoaded) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = state.invError || 'Đang tải dữ liệu tồn kho…';
            elPag.hidden = true;
            return;
        }

        const list = filteredInventory();
        const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        state.invPage = Math.max(1, Math.min(state.invPage, totalPages));

        if (!list.length) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = total ? 'Không có mặt hàng khớp điều kiện lọc.' : 'Chi nhánh chưa có danh mục tồn kho.';
            elPag.hidden = true;
            return;
        }

        elEmpty.hidden = true;
        const slice = list.slice((state.invPage - 1) * PAGE_SIZE, state.invPage * PAGE_SIZE);
        elTbody.innerHTML = slice.map(r => {
            const meta = STOCK_META[r._cls] || STOCK_META.SAFE;
            const inactive = r.Trang_Thai_SP !== 'Hoạt Động' || r.Trang_Thai_SKU !== 'Hoạt Động';
            const rowKey = `inv:${r.Ma_SKU}`;
            const prodTitle = r.Ten_Phan_Loai ? `${r.Ten_SP} · ${r.Ten_Phan_Loai}` : r.Ten_SP;
            const catName = state.categories.get(r.Ma_DM_SP);
            return `
                <tr tabindex="0" data-row-key="${esc(rowKey)}" aria-selected="${state.selectedKey === rowKey ? 'true' : 'false'}">
                    <td>
                        <span class="qlcn-cell-title">${esc(prodTitle)}</span>
                        <small class="qlcn-cell-sub">${esc(r.Ma_SKU)}${catName ? ` · ${esc(catName)}` : ''}${inactive ? ' · Ngừng KD' : ''}</small>
                    </td>
                    <td class="num">${esc(fmtQty(r.SL_Ton_Thuc_Te))}</td>
                    <td class="num">${esc(fmtQty(r.SL_Giu_Cho))}</td>
                    <td class="num"><strong class="qlcn-bold">${esc(fmtQty(r.SL_Kha_Dung))}</strong></td>
                    <td class="num">${r.Dinh_Muc_Ton_Toi_Thieu != null ? esc(fmtQty(r.Dinh_Muc_Ton_Toi_Thieu)) : '—'}</td>
                    <td>${inactive ? statusDot('Ngừng bán', 'is-gray') : statusDot(meta.label, meta.tone)}</td>
                </tr>
            `;
        }).join('');

        renderPagination(elPag, list.length, state.invPage, 'mặt hàng');
    }

    function renderPersonCard(person, subtitle) {
        if (!person) return '<p class="qlcn-cell-sub">Chưa xác định thông tin nhân sự.</p>';
        const initials = String(person.Ho_Ten || 'NV').split(/\s+/).filter(Boolean).slice(-2).map(w => w[0]).join('').toUpperCase();
        return `
            <div class="qlcn-person">
                <span class="qlcn-avatar">${esc(initials || 'NV')}</span>
                <div class="qlcn-person-info">
                    <strong>${esc(person.Ho_Ten || person.Ma_NV)}</strong>
                    <small>${esc(subtitle || person.Ten_VT || 'Nhân viên kho')}${person.Ma_NV ? ` · ${esc(person.Ma_NV)}` : ''}</small>
                    ${person.SDT ? `<small>SĐT: ${esc(person.SDT)} <button type="button" class="qlcn-copy-btn" data-copy="${esc(person.SDT)}">Sao chép</button></small>` : ''}
                    ${person.Email ? `<small>Email: ${esc(person.Email)} <button type="button" class="qlcn-copy-btn" data-copy="${esc(person.Email)}">Sao chép</button></small>` : ''}
                </div>
            </div>
        `;
    }

    async function openInventoryDrawer(sku) {
        const row = state.skuMap.get(sku);
        if (!row) return;
        const key = `inv:${sku}`;
        state.selectedKey = key;
        state.rejectConfirm = false;
        renderInventory();

        const meta = STOCK_META[row._cls] || STOCK_META.SAFE;
        const catName = state.categories.get(row.Ma_DM_SP) || '';
        const prodTitle = row.Ten_Phan_Loai ? `${row.Ten_SP} · ${row.Ten_Phan_Loai}` : row.Ten_SP;
        const avail = parseQtyBig(row.SL_Kha_Dung) ?? 0n;
        const min = parseQtyBig(row.Dinh_Muc_Ton_Toi_Thieu);
        const hasMin = min !== null && min > 0n;
        const ratio = hasMin ? Math.min(100, Math.max(0, Number((avail * 100n) / min))) : (avail > 0n ? 100 : 0);
        const shortage = hasMin && avail < min ? min - avail : null;
        const suppliers = [...(state.skuSuppliers.get(sku) || [])];

        drawer.hidden = false;
        drawerFoot.hidden = true;
        drawerFoot.innerHTML = '';
        drawerSub.textContent = `Chi tiết tồn kho · ${sku}${catName ? ` · ${catName}` : ''}`;
        drawerTitle.innerHTML = `<span>${esc(prodTitle)}</span>${statusDot(meta.label, meta.tone)}`;

        const renderBody = (movements = null) => {
            drawerBody.innerHTML = `
                <section class="qlcn-drawer-section">
                    <h3>Khả dụng vs Định mức</h3>
                    <div class="qlcn-stock-compare">
                        <div>
                            <small>Khả dụng</small>
                            <strong>${esc(fmtQty(row.SL_Kha_Dung))}</strong>
                        </div>
                        <div>
                            <small>Định mức tối thiểu</small>
                            <strong>${row.Dinh_Muc_Ton_Toi_Thieu != null ? esc(fmtQty(row.Dinh_Muc_Ton_Toi_Thieu)) : '—'}</strong>
                        </div>
                    </div>
                    <div class="qlcn-ratio-track" role="progressbar" aria-valuenow="${ratio}" aria-valuemin="0" aria-valuemax="100">
                        <i class="${esc(meta.tone)}" style="width:${ratio}%"></i>
                    </div>
                    <p class="qlcn-ratio-caption">
                        ${hasMin
                            ? (shortage ? `Thiếu ${fmtQty(shortage)} đơn vị so với định mức tối thiểu.` : `Đạt ${numFmt(Number((avail * 100n) / min))}% so với định mức tối thiểu.`)
                            : 'Mặt hàng chưa thiết lập ngưỡng định mức tối thiểu (> 0).'}
                    </p>
                    <dl class="qlcn-kv">
                        <div><dt>Tồn thực tế</dt><dd>${esc(fmtQty(row.SL_Ton_Thuc_Te))}</dd></div>
                        <div><dt>Đang giữ chỗ</dt><dd>${esc(fmtQty(row.SL_Giu_Cho))}</dd></div>
                        ${row.Gia_Ban != null ? `<div><dt>Giá bán niêm yết</dt><dd>${esc(vnd(row.Gia_Ban))}</dd></div>` : ''}
                    </dl>
                </section>

                <section class="qlcn-drawer-section">
                    <h3>Nhà cung cấp</h3>
                    ${suppliers.length
                        ? `<dl class="qlcn-kv">${suppliers.map(s => `<div><dt>Phiếu nhập gần nhất</dt><dd>${esc(s)}</dd></div>`).join('')}</dl>`
                        : '<p class="qlcn-cell-sub">Chưa ghi nhận nhà cung cấp trực tiếp trên danh mục tồn kho SKU này.</p>'}
                </section>

                <section class="qlcn-drawer-section">
                    <h3>Nhân viên kho chi nhánh (VT04)</h3>
                    ${state.warehouseStaff.length
                        ? state.warehouseStaff.map(p => renderPersonCard(p, 'Nhân viên kho')).join('')
                        : '<p class="qlcn-cell-sub">Chưa có nhân viên kho (VT04) đang làm việc tại chi nhánh.</p>'}
                </section>

                <section class="qlcn-drawer-section">
                    <h3>Biến động gần nhất</h3>
                    ${movements === null
                        ? '<p class="qlcn-cell-sub">Đang tải lịch sử biến động SKU…</p>'
                        : (movements.length
                            ? `<table class="qlcn-mini-table">
                                <thead><tr><th>Thời điểm</th><th>Loại</th><th class="num">Thực tế</th><th class="num">Giữ chỗ</th></tr></thead>
                                <tbody>
                                    ${movements.slice(0, 6).map(m => `
                                        <tr>
                                            <td>${esc(fmtTimeDotDate(m.Thoi_Diem_Phat_Sinh))}<small class="qlcn-cell-sub">${esc(m.Ma_Chung_Tu_Tham_Chieu || '')}</small></td>
                                            <td>${esc(movementLabel(m.Loai_Bien_Dong))}</td>
                                            <td class="num">${esc(fmtSignedQty(m.SL_Bien_Dong_Thuc_Te))}</td>
                                            <td class="num">${esc(fmtSignedQty(m.SL_Bien_Dong_Giu_Cho))}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                               </table>`
                            : '<p class="qlcn-cell-sub">Chưa có biến động tồn kho cho SKU này.</p>')}
                </section>
            `;
        };

        renderBody(null);
        try {
            const detail = await khoApi('ton-kho', 'chi-tiet', { id: sku });
            if (state.selectedKey === key) renderBody(detail?.lich_su?.items || []);
        } catch {
            if (state.selectedKey === key) renderBody([]);
        }
    }

    // ==================== TAB 2: PHIẾU KHO ====================
    function periodBounds(period) {
        if (period === 'all') return null;
        const todayYmd = toVnYmd(new Date());
        const [y, m, d] = todayYmd.split('-').map(Number);
        const fmt = (yy, mm, dd) => new Date(Date.UTC(yy, mm - 1, dd)).toISOString().slice(0, 10);
        if (period === 'today') return { start: todayYmd, end: todayYmd };
        if (period === 'last7') return { start: fmt(y, m, d - 6), end: todayYmd };
        if (period === 'month') return { start: fmt(y, m, 1), end: todayYmd };
        return null;
    }

    function slipsInPeriod() {
        const bounds = periodBounds(state.docPeriod);
        if (!bounds) return state.slips;
        return state.slips.filter(s => {
            const ymd = toVnYmd(parseInstant(s.Ngay_Tao));
            return ymd && ymd >= bounds.start && ymd <= bounds.end;
        });
    }

    function filteredSlips() {
        const base = slipsInPeriod();
        const q = normVi(state.docSearch);
        return base.filter(s => {
            const grp = slipGroup(s);
            if (state.docKpi && grp !== state.docKpi) return false;
            if (state.docType && s._phanHe !== state.docType) return false;
            if (state.docStatus && grp !== state.docStatus) return false;
            if (q) {
                const creator = resolvePerson(s._creatorId);
                const hay = normVi([s._id, SLIP_TYPES[s._phanHe], creator?.Ho_Ten, s._creatorId, s.Ghi_Chu, s.Ly_Do, s.Nha_Cung_Cap, s.Ma_SKU].filter(Boolean).join(' '));
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }

    function renderDocumentsTableOnly() {
        const elTbody = document.getElementById('vt05-doc-tbody');
        const elEmpty = document.getElementById('vt05-doc-empty');
        const elPag = document.getElementById('vt05-doc-pagination');
        const elReset = document.getElementById('vt05-doc-reset');

        elReset.hidden = !(state.docSearch || state.docType || state.docStatus || state.docKpi);

        if (!state.docLoaded) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = state.docError || 'Đang tải danh sách phiếu kho…';
            elPag.hidden = true;
            return;
        }

        const list = filteredSlips();
        const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        state.docPage = Math.max(1, Math.min(state.docPage, totalPages));

        if (!list.length) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = state.slips.length ? 'Không có phiếu kho khớp bộ lọc.' : 'Chưa có phiếu kho tại chi nhánh.';
            elPag.hidden = true;
            return;
        }

        elEmpty.hidden = true;
        const slice = list.slice((state.docPage - 1) * PAGE_SIZE, state.docPage * PAGE_SIZE);
        elTbody.innerHTML = slice.map(s => {
            const creator = resolvePerson(s._creatorId);
            const itemCountText = s._itemCount != null ? `${numFmt(s._itemCount)} SKU` : '…';
            return `
                <tr tabindex="0" data-row-key="${esc(s._key)}" aria-selected="${state.selectedKey === s._key ? 'true' : 'false'}">
                    <td><span class="qlcn-cell-primary">${esc(s._id)}</span></td>
                    <td>${esc(SLIP_TYPES[s._phanHe] || s._phanHe)}</td>
                    <td>
                        <span class="qlcn-cell-title">${esc(creator?.Ho_Ten || s._creatorId || '—')}</span>
                        ${s._creatorId ? `<small class="qlcn-cell-sub">${esc(s._creatorId)}</small>` : ''}
                    </td>
                    <td>${esc(fmtTimeDotDate(s.Ngay_Tao))}</td>
                    <td class="num">${esc(itemCountText)}</td>
                    <td>${slipStatusBadge(s)}</td>
                </tr>
            `;
        }).join('');

        renderPagination(elPag, list.length, state.docPage, 'phiếu kho');
    }

    function renderDocuments() {
        const elKpis = document.getElementById('vt05-doc-kpis');
        const list = slipsInPeriod();
        const total = list.length;
        const pending = list.filter(s => slipGroup(s) === 'pending').length;
        const approved = list.filter(s => slipGroup(s) === 'approved').length;
        const rejected = list.filter(s => slipGroup(s) === 'rejected').length;

        const kpis = [
            { key: '', label: 'Tổng phiếu', val: state.docLoaded ? numFmt(total) : '—', sub: '' },
            { key: 'pending', dot: 'is-amber', label: 'Chờ duyệt', val: state.docLoaded ? numFmt(pending) : '—', sub: '' },
            { key: 'approved', dot: 'is-green', label: 'Đã duyệt', val: state.docLoaded ? numFmt(approved) : '—', sub: state.docLoaded ? `/ ${numFmt(total)}` : '' },
            { key: 'rejected', dot: 'is-red', label: 'Từ chối', val: state.docLoaded ? numFmt(rejected) : '—', sub: '' },
        ];
        elKpis.innerHTML = kpis.map(k => `
            <button type="button" class="qlcn-kpi" data-doc-kpi="${esc(k.key)}" aria-pressed="${state.docKpi === k.key ? 'true' : 'false'}">
                <span class="qlcn-kpi-label">${k.dot ? statusDot(k.label, k.dot) : esc(k.label)}</span>
                <span class="qlcn-kpi-val">${esc(k.val)}${k.sub ? `<small>${esc(k.sub)}</small>` : ''}</span>
            </button>
        `).join('');

        renderDocumentsTableOnly();
    }

    function renderSlipDetailDrawer(phanHe, detail, errorMsg = '', is409 = false) {
        const id = slipId(phanHe, detail);
        const grp = slipGroup(detail);
        const creator = detail.Ten_NV_Lap
            ? { ...resolvePerson(slipCreatorId(detail)), Ho_Ten: detail.Ten_NV_Lap, Ma_NV: slipCreatorId(detail) }
            : resolvePerson(slipCreatorId(detail));
        const approver = detail.Ma_NV_Duyet ? resolvePerson(detail.Ma_NV_Duyet) : null;
        const isPending = grp === 'pending';
        const audit = phanHe === 'kiem-ke';
        const ownAuditDraft = detail.Trang_Thai === 'Nháp' && detail.Ma_NV_Lap === source.admin?.employeeId;
        const canApprove = Boolean(state.caps?.duyet_phieu && !source.admin?.preview && isPending
            && (!audit || detail.Trang_Thai === 'Chờ Duyệt' || ownAuditDraft));
        const canEdit = Boolean(state.caps?.lap_phieu && !source.admin?.preview && isPending && (!audit || ownAuditDraft));

        drawerSub.textContent = `${SLIP_TYPES[phanHe] || 'Phiếu kho'} · ${detail.Ma_CN || state.branchCode}`;
        drawerTitle.innerHTML = `<span>${esc(id)}</span>${slipStatusBadge(detail)}`;

        let linesHtml = '';
        if (phanHe === 'hao-hut') {
            const skuInfo = state.skuMap.get(detail.Ma_SKU);
            const name = skuInfo ? (skuInfo.Ten_Phan_Loai ? `${skuInfo.Ten_SP} · ${skuInfo.Ten_Phan_Loai}` : skuInfo.Ten_SP) : detail.Ma_SKU;
            const curAvail = skuInfo ? fmtQty(skuInfo.SL_Kha_Dung) : '—';
            linesHtml = `
                <table class="qlcn-mini-table">
                    <thead><tr><th>Sản phẩm</th><th class="num">Khả dụng hiện tại</th><th class="num">SL hao hụt</th></tr></thead>
                    <tbody>
                        <tr>
                            <td><span class="qlcn-cell-title">${esc(name)}</span><small class="qlcn-cell-sub">${esc(detail.Ma_SKU)}</small></td>
                            <td class="num">${esc(curAvail)}</td>
                            <td class="num"><strong class="qlcn-bold">${esc(fmtQty(detail.So_Luong))}</strong></td>
                        </tr>
                    </tbody>
                </table>
            `;
        } else if (phanHe === 'kiem-ke') {
            const items = detail.items || [];
            linesHtml = `
                <table class="qlcn-mini-table">
                    <thead><tr><th>Sản phẩm</th><th class="num">Hệ thống</th><th class="num">Thực đếm</th><th class="num">Lệch</th></tr></thead>
                    <tbody>
                        ${items.map(it => {
                            const sys = parseQtyBig(it.SL_He_Thong);
                            const act = parseQtyBig(it.SL_Thuc_Te);
                            const counted = it.Ly_Do != null && act !== null;
                            const diff = counted && sys !== null ? act - sys : null;
                            const name = it.Ten_Phan_Loai ? `${it.Ten_SP} · ${it.Ten_Phan_Loai}` : (it.Ten_SP || it.Ma_SKU);
                            return `
                                <tr>
                                    <td>
                                        <span class="qlcn-cell-title">${esc(name)}</span>
                                        <small class="qlcn-cell-sub">${[it.Ma_SKU,it.Don_Vi_Tinh,it.Ly_Do || (!counted ? 'Chưa ghi đếm' : '')].filter(Boolean).map(esc).join(' · ')}</small>
                                    </td>
                                    <td class="num">${esc(fmtQty(sys))}</td>
                                    <td class="num">${counted ? esc(fmtQty(act)) : '—'}</td>
                                    <td class="num"><strong class="qlcn-bold">${diff !== null ? esc(fmtSignedQty(diff)) : '—'}</strong></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;
        } else {
            const items = detail.items || [];
            linesHtml = `
                <table class="qlcn-mini-table">
                    <thead><tr><th>Sản phẩm</th><th class="num">Số lượng</th><th class="num">Đơn giá nhập</th></tr></thead>
                    <tbody>
                        ${items.map(it => {
                            const name = it.Ten_Phan_Loai ? `${it.Ten_SP} · ${it.Ten_Phan_Loai}` : (it.Ten_SP || it.Ma_SKU);
                            return `
                                <tr>
                                    <td><span class="qlcn-cell-title">${esc(name)}</span><small class="qlcn-cell-sub">${esc(it.Ma_SKU)}</small></td>
                                    <td class="num"><strong class="qlcn-bold">${esc(fmtQty(it.So_Luong))}</strong></td>
                                    <td class="num">${esc(vnd(it.Don_Gia_Nhap))}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;
        }

        const noteText = detail.Ly_Do || detail.Ghi_Chu || 'Không có ghi chú';
        const itemCount = phanHe === 'hao-hut' ? 1 : (detail.items?.length || 0);

        drawerBody.innerHTML = `
            ${errorMsg ? `
                <div class="qlcn-alert is-error" role="alert">
                    <strong>${is409 ? 'Không thể duyệt do xung đột tồn kho / chứng từ (409): ' : ''}</strong>${esc(errorMsg)}
                </div>
            ` : ''}

            <section class="qlcn-drawer-section">
                <h3>Thông tin phiếu</h3>
                <dl class="qlcn-kv">
                    <div><dt>Loại phiếu</dt><dd>${esc(SLIP_TYPES[phanHe] || phanHe)}</dd></div>
                    <div><dt>Ngày lập</dt><dd>${esc(fmtTimeDotDate(detail.Ngay_Tao))}</dd></div>
                    ${phanHe === 'nhap-kho' ? `<div><dt>Nhà cung cấp</dt><dd>${esc(detail.Nha_Cung_Cap || 'Chưa ghi nhận')}</dd></div>` : ''}
                    ${detail.Ma_CN_Gui && detail.Ma_CN_Nhan ? `<div><dt>Điều chuyển</dt><dd>${esc(detail.Ma_CN_Gui)} → ${esc(detail.Ma_CN_Nhan)}</dd></div>` : ''}
                    <div><dt>Lý do / Ghi chú</dt><dd>${esc(noteText)}</dd></div>
                    ${approver ? `<div><dt>Người xử lý</dt><dd>${esc(approver.Ho_Ten)} (${esc(detail.Ma_NV_Duyet)})</dd></div>` : ''}
                    ${detail.Ngay_Duyet ? `<div><dt>Thời điểm xử lý</dt><dd>${esc(fmtTimeDotDate(detail.Ngay_Duyet))}</dd></div>` : ''}
                </dl>
            </section>

            <section class="qlcn-drawer-section">
                <h3>
                    <span>Chi tiết hàng hóa <small>${numFmt(itemCount)} mặt hàng</small></span>
                    ${canEdit ? `<button type="button" class="qlcn-btn qlcn-btn-sm" data-slip-edit="1">${phanHe === 'kiem-ke' ? 'Ghi kết quả đếm' : 'Sửa phiếu'}</button>` : ''}
                </h3>
                ${linesHtml}
            </section>

            <section class="qlcn-drawer-section">
                <h3>Người lập phiếu</h3>
                ${renderPersonCard(creator, 'Người lập phiếu')}
            </section>

            ${state.rejectConfirm && canApprove ? `
                <section class="qlcn-reason-box">
                    <label for="vt05-doc-reject-note">${phanHe === 'hao-hut' ? 'Xác nhận từ chối phiếu hao hụt' : 'Xác nhận từ chối / hủy bản nháp phiếu kho'}</label>
                    <textarea id="vt05-doc-reject-note" maxlength="500" placeholder="Ghi chú kiểm soát nội bộ (tùy chọn)..."></textarea>
                </section>
            ` : ''}
        `;

        if (canApprove) {
            drawerFoot.hidden = false;
            if (state.rejectConfirm) {
                drawerFoot.innerHTML = `
                    <div class="qlcn-foot-equal">
                        <button type="button" class="qlcn-btn" data-doc-act="reject-back">Quay lại</button>
                        <button type="button" class="qlcn-btn qlcn-btn-danger" data-doc-act="reject-confirm">Xác nhận từ chối</button>
                    </div>
                `;
            } else {
                drawerFoot.innerHTML = `
                    <div class="qlcn-foot-equal">
                        <button type="button" class="qlcn-btn qlcn-btn-outline-navy" data-doc-act="reject-open">Từ chối</button>
                        <button type="button" class="qlcn-btn qlcn-btn-primary" data-doc-act="approve" ${audit && !detail.du_ket_qua ? 'disabled' : ''}>Phê duyệt</button>
                    </div>
                `;
            }
        } else {
            drawerFoot.hidden = true;
            drawerFoot.innerHTML = '';
        }
    }

    async function openSlipDrawer(phanHe, id, preserveError = '', is409 = false) {
        const key = `doc:${phanHe}:${id}`;
        state.selectedKey = key;
        if (!preserveError) state.rejectConfirm = false;
        if (state.tab === 'documents') renderDocumentsTableOnly();

        drawer.hidden = false;
        drawerSub.textContent = SLIP_TYPES[phanHe] || 'Phiếu kho';
        drawerTitle.textContent = id;
        if (!preserveError) {
            drawerBody.innerHTML = '<p class="qlcn-empty">Đang tải chi tiết phiếu kho…</p>';
            drawerFoot.hidden = true;
        }

        try {
            const detail = await khoApi(phanHe, 'chi-tiet', { id });
            state.slipDetailCache.set(`${phanHe}:${id}`, detail);
            const slipRow = state.slips.find(s => s._key === key);
            if (slipRow) {
                slipRow.Trang_Thai = detail.Trang_Thai;
                slipRow._itemCount = phanHe === 'hao-hut' ? 1 : (detail.items?.length || 0);
            }
            if (state.selectedKey !== key) return;
            state.activeDetail = { kind: 'doc', phanHe, id, data: detail };
            renderSlipDetailDrawer(phanHe, detail, preserveError, is409);
            if (state.tab === 'documents') renderDocuments();
            updatePendingBadge();
        } catch (err) {
            if (state.selectedKey !== key) return;
            drawerBody.innerHTML = `<div class="qlcn-alert is-error" role="alert">${esc(err.message || 'Không thể tải chi tiết phiếu kho.')}</div>`;
            if (err.status === 401) P.profileError(err);
        }
    }

    async function processSlipDecision(decision) {
        if (state.busy || state.activeDetail?.kind !== 'doc') return;
        const { phanHe, id, data } = state.activeDetail;
        const action = decision === 'approve' ? 'duyet' : (phanHe === 'hao-hut' ? 'tu-choi' : 'huy');
        state.busy = true;
        drawerFoot.querySelectorAll('button').forEach(b => { b.disabled = true; });
        try {
            await khoApi(phanHe, action, { id }, { phien: data.phien });
            state.rejectConfirm = false;
            if (typeof notify === 'function') {
                notify(decision === 'approve' ? `Đã phê duyệt phiếu ${id}.` : `Đã từ chối phiếu ${id}.`);
            }
            await Promise.all([loadSlips(), loadInventory()]);
            await openSlipDrawer(phanHe, id);
        } catch (err) {
            if (err.status === 401) {
                P.profileError(err);
                return;
            }
            const is409 = err.status === 409;
            state.rejectConfirm = false;
            await Promise.allSettled([loadInventory(), loadSlips()]);
            await openSlipDrawer(phanHe, id, err.message || 'Không thể xử lý phiếu kho.', is409);
        } finally {
            state.busy = false;
        }
    }

    // ==================== TAB 3: BIẾN ĐỘNG & BÀN GIAO ====================
    function filteredMovements() {
        const bounds = periodBounds(state.movPeriod);
        const q = normVi(state.movSearch);
        const list = state.movItems.filter(m => {
            if (state.movType && m.Loai_Bien_Dong !== state.movType) return false;
            if (bounds) {
                const ymd = toVnYmd(parseInstant(m.Thoi_Diem_Phat_Sinh));
                if (!ymd || ymd < bounds.start || ymd > bounds.end) return false;
            }
            if (q) {
                const skuInfo = state.skuMap.get(m.Ma_SKU);
                const staff = resolvePerson(m.Ma_NV_Ghi_Nhan);
                const hay = normVi([
                    m.Ma_SKU,
                    skuInfo?.Ten_SP,
                    skuInfo?.Ten_Phan_Loai,
                    m.Ma_Chung_Tu_Tham_Chieu,
                    movementLabel(m.Loai_Bien_Dong),
                    m.Loai_Bien_Dong,
                    staff?.Ho_Ten,
                    m.Ly_Do,
                ].filter(Boolean).join(' '));
                if (!hay.includes(q)) return false;
            }
            return true;
        });
        const dir = state.movSortDir === 'asc' ? 1 : -1;
        return list.sort((a, b) => {
            const ta = parseInstant(a.Thoi_Diem_Phat_Sinh)?.getTime() || 0;
            const tb = parseInstant(b.Thoi_Diem_Phat_Sinh)?.getTime() || 0;
            if (ta !== tb) return (ta - tb) * dir;
            return (Number(a.Ma_BD_TK || 0) - Number(b.Ma_BD_TK || 0)) * dir;
        });
    }

    function renderMovDeltaCell(m) {
        const real = parseQtyBig(m.SL_Bien_Dong_Thuc_Te) ?? 0n;
        const hold = parseQtyBig(m.SL_Bien_Dong_Giu_Cho) ?? 0n;
        if (real !== 0n) {
            const cls = real > 0n ? 'qlcn-diff-pos' : 'qlcn-diff-neg';
            const sub = hold !== 0n ? `<small class="qlcn-cell-sub">Giữ chỗ ${esc(fmtSignedQty(hold))}</small>` : '';
            return `<span class="${cls}">${esc(fmtSignedQty(real))}</span>${sub}`;
        }
        if (hold !== 0n) {
            const cls = hold > 0n ? 'qlcn-diff-pos' : 'qlcn-diff-neg';
            return `<span class="${cls}">${esc(fmtSignedQty(hold))}</span><small class="qlcn-cell-sub">Giữ chỗ</small>`;
        }
        return '<span class="qlcn-diff-zero">0</span>';
    }

    function renderMovements() {
        const elTbody = document.getElementById('vt05-mov-tbody');
        const elEmpty = document.getElementById('vt05-mov-empty');
        const elPag = document.getElementById('vt05-mov-pagination');
        const elReset = document.getElementById('vt05-mov-reset');
        const elSortIcon = document.getElementById('vt05-mov-sort-icon');

        if (elReset) elReset.hidden = !(state.movSearch || state.movType || state.movPeriod !== 'all');
        if (elSortIcon) elSortIcon.textContent = state.movSortDir === 'asc' ? '↑' : '↓';

        if (!state.movLoaded) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = state.movError || 'Đang tải lịch sử biến động…';
            elPag.hidden = true;
            return;
        }

        const list = filteredMovements();
        const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        state.movPage = Math.max(1, Math.min(state.movPage, totalPages));

        if (!list.length) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = state.movItems.length ? 'Không có biến động khớp điều kiện lọc.' : 'Chưa có lịch sử biến động tồn kho tại chi nhánh.';
            elPag.hidden = true;
            return;
        }

        elEmpty.hidden = true;
        const slice = list.slice((state.movPage - 1) * PAGE_SIZE, state.movPage * PAGE_SIZE);
        elTbody.innerHTML = slice.map(m => {
            const skuInfo = state.skuMap.get(m.Ma_SKU);
            const rowKey = `mov:${m.Ma_BD_TK}`;
            const tp = fmtTimeParts(m.Thoi_Diem_Phat_Sinh);
            const prodTitle = skuInfo?.Ten_SP || m.Ma_SKU;
            const prodSub = skuInfo?.Ten_Phan_Loai ? `${skuInfo.Ten_Phan_Loai} · ${m.Ma_SKU}` : m.Ma_SKU;
            const afterVal = m.Ton_Thuc_Te_Sau ?? m.SL_Ton_Sau ?? null;
            return `
                <tr tabindex="0" data-row-key="${esc(rowKey)}" aria-selected="${state.selectedKey === rowKey ? 'true' : 'false'}">
                    <td>
                        <span class="qlcn-mov-time">${esc(tp.time)}</span>
                        ${tp.date ? `<span class="qlcn-mov-date">${esc(tp.date)}</span>` : ''}
                    </td>
                    <td>
                        <span class="qlcn-cell-title">${esc(prodTitle)}</span>
                        <small class="qlcn-cell-sub">${esc(prodSub)}</small>
                    </td>
                    <td>${esc(movementLabel(m.Loai_Bien_Dong))}</td>
                    <td class="num">${renderMovDeltaCell(m)}</td>
                    <td class="num">${afterVal !== null && afterVal !== undefined ? esc(fmtQty(afterVal)) : '—'}</td>
                    <td><span class="qlcn-cell-primary">${esc(m.Ma_Chung_Tu_Tham_Chieu || '—')}</span></td>
                    <td class="qlcn-mov-chevron" aria-hidden="true">›</td>
                </tr>
            `;
        }).join('');

        renderPagination(elPag, list.length, state.movPage, 'biến động');
    }

    function openMovementDrawer(maBdTk) {
        const m = state.movItems.find(x => String(x.Ma_BD_TK) === String(maBdTk));
        if (!m) return;
        const key = `mov:${m.Ma_BD_TK}`;
        state.selectedKey = key;
        state.activeDetail = { kind: 'mov', id: String(m.Ma_BD_TK), data: m };
        renderMovements();

        const skuInfo = state.skuMap.get(m.Ma_SKU);
        const prodTitle = skuInfo ? (skuInfo.Ten_Phan_Loai ? `${skuInfo.Ten_SP} · ${skuInfo.Ten_Phan_Loai}` : skuInfo.Ten_SP) : m.Ma_SKU;
        const staff = resolvePerson(m.Ma_NV_Ghi_Nhan);
        const real = parseQtyBig(m.SL_Bien_Dong_Thuc_Te) ?? 0n;
        const hold = parseQtyBig(m.SL_Bien_Dong_Giu_Cho) ?? 0n;
        const realCls = real > 0n ? 'qlcn-diff-pos' : real < 0n ? 'qlcn-diff-neg' : 'qlcn-diff-zero';
        const holdCls = hold > 0n ? 'qlcn-diff-pos' : hold < 0n ? 'qlcn-diff-neg' : 'qlcn-diff-zero';
        const afterVal = m.Ton_Thuc_Te_Sau ?? m.SL_Ton_Sau ?? null;
        const refId = String(m.Ma_Chung_Tu_Tham_Chieu || '').trim();

        drawer.hidden = false;
        drawerSub.textContent = `Chi tiết biến động kho · #${m.Ma_BD_TK}`;
        drawerTitle.innerHTML = `<span>${esc(movementLabel(m.Loai_Bien_Dong))}</span>`;
        drawerBody.innerHTML = `
            <section class="qlcn-drawer-section">
                <h3>Thông tin biến động</h3>
                <dl class="qlcn-kv">
                    <div><dt>Thời điểm</dt><dd>${esc(fmtTimeDotDate(m.Thoi_Diem_Phat_Sinh))}</dd></div>
                    <div><dt>Sản phẩm</dt><dd>${esc(prodTitle)}</dd></div>
                    <div><dt>Mã SKU</dt><dd>${esc(m.Ma_SKU)}</dd></div>
                    <div><dt>Nghiệp vụ</dt><dd>${esc(movementLabel(m.Loai_Bien_Dong))}</dd></div>
                    <div><dt>Biến động thực tế</dt><dd class="${realCls}">${esc(fmtSignedQty(real))}</dd></div>
                    <div><dt>Biến động giữ chỗ</dt><dd class="${holdCls}">${esc(fmtSignedQty(hold))}</dd></div>
                    <div><dt>Tồn thực tế sau</dt><dd>${afterVal !== null && afterVal !== undefined ? esc(fmtQty(afterVal)) : '—'}</dd></div>
                    <div><dt>Mã chứng từ</dt><dd><span class="qlcn-cell-primary">${esc(refId || '—')}</span></dd></div>
                    <div><dt>Ghi chú</dt><dd>${esc(m.Ly_Do || 'Không có ghi chú')}</dd></div>
                </dl>
            </section>
            <section class="qlcn-drawer-section">
                <h3>Người thực hiện</h3>
                ${staff ? renderPersonCard(staff, 'Nhân sự ghi nhận') : '<p class="qlcn-cell-sub">Hệ thống tự động ghi nhận.</p>'}
            </section>
        `;

        if (refId) {
            drawerFoot.hidden = false;
            drawerFoot.innerHTML = `
                <div class="qlcn-foot-stack">
                    <button type="button" class="qlcn-btn qlcn-btn-primary" data-mov-open-ref="${esc(refId)}" data-mov-ref-kind="${esc(m.Loai_Bien_Dong)}">Xem chứng từ (${esc(refId)})</button>
                </div>
            `;
        } else {
            drawerFoot.hidden = true;
            drawerFoot.innerHTML = '';
        }
    }

    function openMovementReference(refId, kind) {
        if (!refId) return;
        const upperId = String(refId).toUpperCase();
        const slipKindMap = { RECEIPT: 'nhap-kho', AUDIT: 'kiem-ke', WASTE: 'hao-hut' };
        let slipType = slipKindMap[String(kind || '').toUpperCase()] || '';
        if (!slipType) {
            if (upperId.startsWith('PN')) slipType = 'nhap-kho';
            else if (upperId.startsWith('PK')) slipType = 'kiem-ke';
            else if (upperId.startsWith('HH')) slipType = 'hao-hut';
        }
        if (slipType) {
            switchTab('documents');
            void openSlipDrawer(slipType, refId);
            return;
        }
        if (upperId.startsWith('DH') || ['ORDER_HOLD', 'ORDER_RELEASE', 'ORDER_OUT', 'POS_OUT', 'RETURN_IN'].includes(String(kind || '').toUpperCase())) {
            const inDispatch = state.disItems.some(d => d.Ma_DH === refId);
            if (inDispatch) {
                state.otherMode = 'xuat-hang';
                root.querySelectorAll('[data-other-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.otherMode === 'xuat-hang')));
                document.getElementById('vt05-other-movements').hidden = true;
                document.getElementById('vt05-other-dispatch').hidden = false;
                void openDispatchDrawer(refId);
                return;
            }
            const ordersUrl = root.dataset.ordersUrl;
            if (ordersUrl) {
                const sep = ordersUrl.includes('?') ? '&' : '?';
                window.location.href = `${ordersUrl}${sep}ma_dh=${encodeURIComponent(refId)}`;
                return;
            }
            void openDispatchDrawer(refId);
        }
    }

    function renderDispatch() {
        const elTbody = document.getElementById('vt05-dis-tbody');
        const elEmpty = document.getElementById('vt05-dis-empty');
        const elPag = document.getElementById('vt05-dis-pagination');
        const elReset = document.getElementById('vt05-dis-reset');

        if (elReset) elReset.hidden = !(state.disSearch || state.disStatus);

        if (!state.disLoaded) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = state.disError || 'Đang tải danh sách đơn xuất kho…';
            elPag.hidden = true;
            return;
        }
        const q = normVi(state.disSearch);
        const list = state.disItems.filter(d => {
            if (state.disStatus && d.Trang_Thai !== state.disStatus) return false;
            if (q && !normVi([d.Ma_DH, d.Ten_Nguoi_Nhan, d.Trang_Thai, d.Phuong_Thuc_TT].filter(Boolean).join(' ')).includes(q)) return false;
            return true;
        });
        const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        state.disPage = Math.max(1, Math.min(state.disPage, totalPages));

        if (!list.length) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = state.disItems.length ? 'Không có đơn xuất kho khớp điều kiện lọc.' : 'Không có đơn hàng cần chuẩn bị / xuất kho.';
            elPag.hidden = true;
            return;
        }

        elEmpty.hidden = true;
        const slice = list.slice((state.disPage - 1) * PAGE_SIZE, state.disPage * PAGE_SIZE);
        elTbody.innerHTML = slice.map(d => {
            const key = `dis:${d.Ma_DH}`;
            const tone = d.Trang_Thai === 'Hoàn Thành' ? 'is-green' : 'is-blue';
            return `
                <tr tabindex="0" data-row-key="${esc(key)}" aria-selected="${state.selectedKey === key ? 'true' : 'false'}">
                    <td>
                        <span class="qlcn-cell-primary">${esc(d.Ma_DH)}</span>
                        <small class="qlcn-cell-sub">${esc(fmtTimeDotDate(d.Ngay_Tao))}</small>
                    </td>
                    <td>${esc(d.Ten_Nguoi_Nhan || '—')}</td>
                    <td>${esc(d.Ma_PTG === 'PTG03' ? 'Nhận tại quầy' : 'Giao vận chuyển')} · ${esc(d.Phuong_Thuc_TT || '')}</td>
                    <td class="num"><strong class="qlcn-bold">${esc(vnd(d.Tong_Tien))}</strong></td>
                    <td>${statusDot(d.Trang_Thai, tone)}</td>
                </tr>
            `;
        }).join('');

        renderPagination(elPag, list.length, state.disPage, 'đơn xuất kho');
    }

    async function openDispatchDrawer(maDH, errorMsg = '') {
        const key = `dis:${maDH}`;
        state.selectedKey = key;
        renderDispatch();

        drawer.hidden = false;
        drawerSub.textContent = 'Chuẩn bị & bàn giao đơn hàng';
        drawerTitle.textContent = maDH;
        if (!errorMsg) {
            drawerBody.innerHTML = '<p class="qlcn-empty">Đang tải chi tiết xuất kho…</p>';
            drawerFoot.hidden = true;
        }

        try {
            const d = await khoApi('xuat-hang', 'chi-tiet', { id: maDH });
            if (state.selectedKey !== key) return;
            state.activeDetail = { kind: 'dis', id: maDH, data: d };
            const tone = d.Trang_Thai === 'Hoàn Thành' ? 'is-green' : 'is-blue';
            drawerTitle.innerHTML = `<span>${esc(d.Ma_DH)}</span>${statusDot(d.Trang_Thai, tone)}`;
            drawerBody.innerHTML = `
                ${errorMsg ? `<div class="qlcn-alert is-error" role="alert">${esc(errorMsg)}</div>` : ''}
                ${d.bat_thuong ? `<div class="qlcn-alert is-error">${esc(d.bat_thuong)}</div>` : ''}
                ${d.tai_chinh?.thong_bao ? `<div class="qlcn-alert">${esc(d.tai_chinh.thong_bao)}</div>` : ''}
                <section class="qlcn-drawer-section">
                    <h3>Thông tin bàn giao</h3>
                    <dl class="qlcn-kv">
                        <div><dt>Người nhận</dt><dd>${esc(d.Ten_Nguoi_Nhan || '—')}</dd></div>
                        <div><dt>Hình thức</dt><dd>${esc(d.Ma_PTG === 'PTG03' ? 'Bàn giao trực tiếp khách nhận tại quầy' : 'Bàn giao cho đơn vị vận chuyển')}</dd></div>
                        <div><dt>Thanh toán</dt><dd>${esc(d.Phuong_Thuc_TT || '—')} · ${esc(vnd(d.Tong_Tien))}</dd></div>
                    </dl>
                </section>
                <section class="qlcn-drawer-section">
                    <h3>Hàng hóa xuất kho <small>${numFmt((d.items || []).length)} dòng</small></h3>
                    <table class="qlcn-mini-table">
                        <thead><tr><th>Sản phẩm</th><th class="num">SL xuất</th></tr></thead>
                        <tbody>
                            ${(d.items || []).map(it => `
                                <tr>
                                    <td><span class="qlcn-cell-title">${esc(it.Ten_Hang_Khi_Dat || it.Ma_SKU)}</span><small class="qlcn-cell-sub">${esc(it.Ma_SKU)}</small></td>
                                    <td class="num"><strong class="qlcn-bold">${esc(numFmt(it.So_Luong))}</strong></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </section>
            `;
            const canHandover = !source.admin?.preview && d.Trang_Thai === 'Đang Chuẩn Bị' && d.du_giu_ton !== false;
            if (canHandover) {
                drawerFoot.hidden = false;
                drawerFoot.innerHTML = `<div class="qlcn-foot-stack"><button type="button" class="qlcn-btn qlcn-btn-primary" data-dis-handover="1">Xác nhận xuất kho &amp; bàn giao toàn bộ</button></div>`;
            } else {
                drawerFoot.hidden = true;
                drawerFoot.innerHTML = '';
            }
        } catch (err) {
            drawerBody.innerHTML = `<div class="qlcn-alert is-error">${esc(err.message || 'Không thể tải đơn xuất kho.')}</div>`;
        }
    }

    // ==================== MODAL LẬP / SỬA PHIẾU & GHI KẾT QUẢ ĐẾM ====================
    function activeInvSkus() {
        return state.invItems.filter(s => s.Trang_Thai_SP === 'Hoạt Động' && s.Trang_Thai_SKU === 'Hoạt Động');
    }

    function collectKnownSuppliers() {
        const set = new Set();
        for (const s of state.slips) {
            if (s._phanHe === 'nhap-kho' && s.Nha_Cung_Cap) set.add(String(s.Nha_Cung_Cap).trim());
        }
        for (const d of state.slipDetailCache.values()) {
            if (d?.Nha_Cung_Cap) set.add(String(d.Nha_Cung_Cap).trim());
            for (const it of d?.items || []) {
                if (it.Ma_SKU && it.Don_Gia_Nhap != null && !state.skuLastPrice.has(it.Ma_SKU)) {
                    state.skuLastPrice.set(it.Ma_SKU, Number(it.Don_Gia_Nhap));
                }
            }
        }
        return [...set].filter(Boolean).sort((a, b) => a.localeCompare(b, 'vi'));
    }

    function skuSelectOptions(selectedSku = '', usedSet = new Set()) {
        const list = activeInvSkus();
        const opts = ['<option value="">-- Chọn hàng hóa (SKU) --</option>'];
        for (const s of list) {
            const disabled = s.Ma_SKU !== selectedSku && usedSet.has(s.Ma_SKU) ? ' disabled' : '';
            const label = `${s.Ma_SKU} · ${s.Ten_SP}${s.Ten_Phan_Loai ? ' (' + s.Ten_Phan_Loai + ')' : ''} · Tồn: ${fmtQty(s.SL_Ton_Thuc_Te)}`;
            opts.push(`<option value="${esc(s.Ma_SKU)}" ${s.Ma_SKU === selectedSku ? 'selected' : ''}${disabled}>${esc(label)}</option>`);
        }
        return opts.join('');
    }

    function nhapLineHtml(line = {}, usedSet = new Set()) {
        const sku = line.Ma_SKU || '';
        const qty = line.So_Luong != null && line.So_Luong !== ''
            ? (typeof line.So_Luong === 'number' ? String(line.So_Luong) : fmtQty(line.So_Luong).replace(/\./g, '').replace(',', '.'))
            : '';
        const price = line.Don_Gia_Nhap != null && line.Don_Gia_Nhap !== '' ? String(line.Don_Gia_Nhap) : '';
        const lineTotal = (Number(qty) > 0 && Number(price) >= 0 && price !== '') ? vnd(Number(qty) * Number(price)) : '0 ₫';
        return `
            <tr data-nhap-line>
                <td><select name="ma_sku" required>${skuSelectOptions(sku, usedSet)}</select></td>
                <td><input type="number" name="so_luong" required min="0.001" step="0.001" value="${esc(qty)}" placeholder="SL"></td>
                <td><input type="number" name="don_gia" required min="0" step="0.01" value="${esc(price)}" placeholder="Đơn giá"></td>
                <td class="num" data-line-total>${esc(lineTotal)}</td>
                <td class="num"><button type="button" class="qlcn-btn qlcn-btn-sm" data-remove-line aria-label="Xóa dòng">×</button></td>
            </tr>
        `;
    }

    function syncNhapTableState() {
        const tbody = document.getElementById('vt05-nhap-lines');
        if (!tbody) return;
        const rows = [...tbody.querySelectorAll('tr[data-nhap-line]')];
        const used = new Set(rows.map(r => r.querySelector('[name="ma_sku"]')?.value).filter(Boolean));
        let totalQty = 0, totalMoney = 0;
        for (const r of rows) {
            const sel = r.querySelector('[name="ma_sku"]');
            const curSku = sel?.value || '';
            if (sel) {
                for (const opt of sel.options) {
                    if (!opt.value) continue;
                    opt.disabled = opt.value !== curSku && used.has(opt.value);
                }
            }
            const q = Number(r.querySelector('[name="so_luong"]')?.value || 0);
            const p = Number(r.querySelector('[name="don_gia"]')?.value || 0);
            const sub = (q > 0 && p >= 0) ? q * p : 0;
            if (q > 0) totalQty += q;
            totalMoney += sub;
            const cell = r.querySelector('[data-line-total]');
            if (cell) cell.textContent = vnd(sub);
        }
        const sumQtyEl = document.getElementById('vt05-nhap-sum-qty');
        const sumAmtEl = document.getElementById('vt05-nhap-sum-amt');
        if (sumQtyEl) sumQtyEl.textContent = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 }).format(totalQty);
        if (sumAmtEl) sumAmtEl.textContent = vnd(totalMoney);
    }

    function updateKiemKeRowDiff(row) {
        const sys = Number(row.dataset.sys) || 0;
        const inp = row.querySelector('[name="so_thuc_te"]');
        const act = inp ? Number(inp.value) : sys;
        const cell = row.querySelector('[data-kk-diff]');
        const diff = Number.isFinite(act) ? act - sys : 0;
        row.dataset.hasDiff = Math.abs(diff) > 1e-9 ? '1' : '0';
        if (cell) {
            cell.className = 'num ' + (diff > 1e-9 ? 'qlcn-diff-pos' : diff < -1e-9 ? 'qlcn-diff-neg' : 'qlcn-diff-zero');
            cell.textContent = (diff > 1e-9 ? '+' : '') + new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 }).format(diff);
        }
        return diff;
    }

    function applyKiemKeFiltersAndSummary() {
        const rows = [...modalBody.querySelectorAll('tr[data-kiem-line]')];
        const q = normVi(document.getElementById('vt05-kk-search')?.value || '');
        let selectedCount = 0;
        let diffCount = 0;
        let visibleCount = 0;

        for (const row of rows) {
            const chk = row.querySelector('input[name="kk_sku"]');
            const isChecked = chk ? chk.checked : true;
            row.classList.toggle('is-unchecked', !isChecked);
            const qtyInp = row.querySelector('[name="so_thuc_te"]');
            const noteInp = row.querySelector('[name="ly_do"]');
            if (qtyInp) qtyInp.disabled = !isChecked;
            if (noteInp) noteInp.disabled = !isChecked;

            const diff = updateKiemKeRowDiff(row);
            if (isChecked) {
                selectedCount++;
                if (Math.abs(diff) > 1e-9) diffCount++;
            }

            const matchesQ = !q || (row.dataset.kkOpt || '').includes(q);
            const matchesDiff = !state.kkDiffOnly || (isChecked && Math.abs(diff) > 1e-9);
            const show = matchesQ && matchesDiff;
            row.hidden = !show;
            if (show) visibleCount++;
        }

        const allChk = modalForm.querySelector('[name="toan_kho"]');
        const headChk = document.getElementById('vt05-kk-check-all-th');
        if (rows.length) {
            const everyChecked = selectedCount === rows.length;
            if (allChk) allChk.checked = everyChecked;
            if (headChk) {
                headChk.checked = everyChecked;
                headChk.indeterminate = selectedCount > 0 && !everyChecked;
            }
        }

        const countEl = document.getElementById('vt05-kk-count');
        if (countEl) {
            countEl.innerHTML = `Đã chọn <strong>${numFmt(selectedCount)} / ${numFmt(rows.length)}</strong> SKU · Có chênh lệch: <strong class="${diffCount > 0 ? 'qlcn-diff-neg' : ''}">${numFmt(diffCount)}</strong> dòng`;
        }
        const emptyRow = document.getElementById('vt05-kk-empty-row');
        if (emptyRow) emptyRow.hidden = visibleCount > 0;
    }

    function openSlipModal(phanHe, editDetail = null) {
        const isEdit = Boolean(editDetail);
        const id = isEdit ? slipId(phanHe, editDetail) : '';
        state.modalCtx = { phanHe, isEdit, id, detail: editDetail, nccNewMode: false };
        state.kkDiffOnly = false;
        modalTitle.textContent = isEdit
            ? `${phanHe === 'kiem-ke' ? 'Ghi kết quả kiểm đếm' : 'Cập nhật'} ${SLIP_TYPES[phanHe]} · ${id}`
            : `Lập phiếu ${SLIP_TYPES[phanHe]}`;
        modalEl.classList.toggle('is-wide', phanHe === 'nhap-kho');
        modalEl.classList.toggle('is-xl', phanHe === 'kiem-ke');

        const skuOptions = activeInvSkus()
            .map(s => `<option value="${esc(s.Ma_SKU)}">${esc(s.Ten_SP)}${s.Ten_Phan_Loai ? ' · ' + esc(s.Ten_Phan_Loai) : ''}</option>`)
            .join('');

        let fields = `<div id="vt05-modal-err" class="qlcn-alert is-error" hidden role="alert"></div>`;
        if (phanHe === 'nhap-kho') {
            const suppliers = collectKnownSuppliers();
            const currentNcc = (editDetail?.Nha_Cung_Cap || '').trim();
            const hasInList = currentNcc && suppliers.includes(currentNcc);
            const startNew = !suppliers.length || (currentNcc && !hasInList);
            state.modalCtx.nccNewMode = Boolean(startNew);

            const lines = isEdit && editDetail.items?.length ? editDetail.items : [{}];
            const used = new Set(lines.map(l => l.Ma_SKU).filter(Boolean));
            fields += `
                <div class="qlcn-form-grid">
                    <div class="qlcn-field">
                        <span>Nhà cung cấp *</span>
                        <div class="qlcn-ncc-row">
                            <select name="nha_cung_cap_select" id="vt05-ncc-select" ${startNew ? 'hidden' : ''}>
                                <option value="">-- Chọn nhà cung cấp --</option>
                                ${suppliers.map(n => `<option value="${esc(n)}" ${n === currentNcc ? 'selected' : ''}>${esc(n)}</option>`).join('')}
                            </select>
                            <input type="text" name="nha_cung_cap_new" id="vt05-ncc-new" maxlength="150" value="${esc(startNew ? currentNcc : '')}" placeholder="Nhập tên nhà cung cấp mới" ${startNew ? '' : 'hidden'}>
                            <button type="button" class="qlcn-btn qlcn-btn-sm" id="vt05-toggle-ncc">${startNew ? 'Chọn có sẵn' : '+ Nhập NCC mới'}</button>
                        </div>
                    </div>
                    <label class="qlcn-field">Ghi chú chứng từ
                        <input type="text" name="ghi_chu" maxlength="1000" value="${esc(editDetail?.Ghi_Chu || '')}" placeholder="Số hóa đơn / chứng từ gốc">
                    </label>
                </div>
                <div class="qlcn-modal-toolbar">
                    <strong style="font-size:12px;color:#003959">Danh sách hàng hóa nhập kho</strong>
                    <div style="display:flex;gap:6px">
                        <button type="button" class="qlcn-btn qlcn-btn-sm qlcn-btn-outline-navy" id="vt05-load-low-stock">Nạp hàng dưới định mức</button>
                        <button type="button" class="qlcn-btn qlcn-btn-sm" id="vt05-add-line">+ Thêm dòng</button>
                    </div>
                </div>
                <table class="qlcn-modal-table">
                    <thead>
                        <tr>
                            <th style="width:43%">Hàng hóa (SKU)</th>
                            <th style="width:15%">Số lượng</th>
                            <th style="width:19%">Đơn giá (₫)</th>
                            <th class="num" style="width:17%">Thành tiền</th>
                            <th style="width:6%"></th>
                        </tr>
                    </thead>
                    <tbody id="vt05-nhap-lines">${lines.map(l => nhapLineHtml(l, used)).join('')}</tbody>
                </table>
                <div class="qlcn-modal-summary">
                    <span>Tổng SL: <strong id="vt05-nhap-sum-qty">0</strong></span>
                    <span>Tổng tiền phiếu nhập: <strong id="vt05-nhap-sum-amt">0 ₫</strong></span>
                </div>
            `;
        } else if (phanHe === 'hao-hut') {
            const parts = String(editDetail?.Ly_Do || '').split(': ');
            const cause = ['Hư hỏng', 'Mất mát', 'Hết hạn', 'Khác'].includes(parts[0]) ? parts[0] : 'Hư hỏng';
            const explain = parts.length > 1 ? parts.slice(1).join(': ') : '';
            fields += `
                <div class="qlcn-form-grid">
                    <label class="qlcn-field">Mã SKU
                        <input type="text" name="ma_sku" list="vt05-sku-datalist" required maxlength="20" value="${esc(editDetail?.Ma_SKU || '')}" ${isEdit ? 'readonly' : ''}>
                    </label>
                    <label class="qlcn-field">Số lượng hao hụt
                        <input type="number" name="so_luong" required min="0.001" step="0.001" value="${esc(editDetail?.So_Luong ? fmtQty(editDetail.So_Luong).replace(/\./g, '').replace(',', '.') : '')}">
                    </label>
                    <label class="qlcn-field full">Nguyên nhân
                        <select name="nguyen_nhan">
                            ${['Hư hỏng', 'Mất mát', 'Hết hạn', 'Khác'].map(c => `<option value="${c}" ${c === cause ? 'selected' : ''}>${c}</option>`).join('')}
                        </select>
                    </label>
                    <label class="qlcn-field full">Giải trình chi tiết
                        <textarea name="giai_trinh" required maxlength="1000" placeholder="Mô tả tình trạng và nguyên nhân hao hụt...">${esc(explain)}</textarea>
                    </label>
                </div>
            `;
        } else if (phanHe === 'kiem-ke') {
            const sourceRows = isEdit ? (editDetail.items || []) : state.invItems;
            const renderKiemKeRow = it => {
                const rawSys = isEdit ? it.SL_He_Thong : it.SL_Ton_Thuc_Te;
                const sysStr = fmtQty(rawSys, false).replace(/\./g, '').replace(',', '.');
                const sysNum = Number(sysStr) || 0;
                const hasRecorded = isEdit && it.Ly_Do != null && it.SL_Thuc_Te != null;
                const actStr = hasRecorded ? fmtQty(it.SL_Thuc_Te, false).replace(/\./g, '').replace(',', '.') : '';
                const diff = (Number(actStr) || 0) - sysNum;
                const diffCls = diff > 1e-9 ? 'qlcn-diff-pos' : diff < -1e-9 ? 'qlcn-diff-neg' : 'qlcn-diff-zero';
                const diffTxt = hasRecorded ? fmtSignedQty(parseQtyBig(actStr) - parseQtyBig(sysStr)) : '—';
                const searchKey = normVi([it.Ma_SKU, it.Ten_SP, it.Ten_Phan_Loai].filter(Boolean).join(' '));
                return `
                    <tr data-kiem-line data-sys="${esc(sysNum)}" data-kk-opt="${esc(searchKey)}" data-has-diff="${Math.abs(diff) > 1e-9 ? '1' : '0'}">
                        <td class="chk-col">
                            ${isEdit
                                ? `<input type="checkbox" checked disabled aria-label="SKU trong phiếu"><input type="hidden" name="ma_sku" value="${esc(it.Ma_SKU)}">`
                                : `<input type="checkbox" name="kk_sku" value="${esc(it.Ma_SKU)}" checked aria-label="Chọn ${esc(it.Ma_SKU)}"><input type="hidden" name="ma_sku" value="${esc(it.Ma_SKU)}">`}
                        </td>
                        <td>
                            <strong>${esc(it.Ma_SKU)}</strong>
                            <div class="qlcn-cell-sub">${esc(it.Ten_SP || '')}${it.Ten_Phan_Loai ? ' · ' + esc(it.Ten_Phan_Loai) : ''}</div>
                        </td>
                        <td class="num">${esc(fmtQty(rawSys, false))}</td>
                        <td><input type="number" name="so_thuc_te" min="0" step="any" value="${esc(actStr)}" aria-label="Thực đếm ${esc(it.Ma_SKU)}"></td>
                        <td class="num ${diffCls}" data-kk-diff>${esc(diffTxt)}</td>
                        <td><input type="text" name="ly_do" maxlength="1000" value="${esc(hasRecorded ? it.Ly_Do : '')}" placeholder="Khớp thực tế"></td>
                    </tr>
                `;
            };

            fields += `
                ${!isEdit ? `
                    <div class="qlcn-form-grid">
                        <label class="qlcn-field full">Ghi chú đợt kiểm kê
                            <input type="text" name="ghi_chu" maxlength="1000" placeholder="VD: Kiểm kê định kỳ cuối tuần">
                        </label>
                        <div class="qlcn-field full">
                            <label class="qlcn-kk-check-all">
                                <input type="checkbox" name="toan_kho" checked>
                                <span>Kiểm kê toàn bộ SKU đang có trong kho chi nhánh (${numFmt(state.invItems.length)} SKU)</span>
                            </label>
                        </div>
                    </div>
                ` : '<p class="qlcn-cell-sub" style="margin:0 0 8px">Cập nhật số lượng thực đếm và ghi chú cho từng SKU trước khi phê duyệt.</p>'}
                <div class="qlcn-kk-filter-bar">
                    <input type="search" id="vt05-kk-search" class="qlcn-search" placeholder="Tìm nhanh mã SKU hoặc tên sản phẩm..." aria-label="Tìm SKU trong bảng kiểm kê">
                    <button type="button" class="qlcn-btn" id="vt05-kk-diff-only" aria-pressed="false">Chỉ hiện dòng có chênh lệch</button>
                </div>
                <div class="qlcn-kk-table-wrap">
                    <table class="qlcn-modal-table">
                        <thead>
                            <tr>
                                <th class="chk-col" style="width:7%">
                                    ${isEdit ? 'Chọn' : '<input type="checkbox" id="vt05-kk-check-all-th" checked aria-label="Chọn tất cả SKU">'}
                                </th>
                                <th style="width:31%">SKU &amp; Sản phẩm</th>
                                <th class="num" style="width:15%">Tồn trước kiểm kê (Sổ sách)</th>
                                <th style="width:15%">Thực đếm (Sau kiểm kê)</th>
                                <th class="num" style="width:11%">Chênh lệch</th>
                                <th style="width:21%">Ghi chú</th>
                            </tr>
                        </thead>
                        <tbody id="vt05-kk-sku-rows">
                            ${sourceRows.map(renderKiemKeRow).join('')}
                            <tr id="vt05-kk-empty-row" hidden>
                                <td colspan="6" class="qlcn-empty" style="padding:18px 10px">Không có dòng SKU phù hợp với bộ lọc hiện tại.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="qlcn-modal-summary">
                    <span id="vt05-kk-count"></span>
                </div>
            `;
        }
        fields += `<datalist id="vt05-sku-datalist">${skuOptions}</datalist>`;
        modalBody.innerHTML = fields;
        if (phanHe === 'nhap-kho') syncNhapTableState();
        if (phanHe === 'kiem-ke') applyKiemKeFiltersAndSummary();
        modalEl.showModal();
    }

    function closeDrawer() {
        state.selectedKey = null;
        state.activeDetail = null;
        state.rejectConfirm = false;
        drawer.hidden = true;
        if (state.tab === 'inventory') renderInventory();
        else if (state.tab === 'documents') renderDocumentsTableOnly();
        else if (state.otherMode === 'bien-dong') renderMovements();
        else renderDispatch();
    }

    function switchTab(nextTab) {
        if (!['inventory', 'documents', 'movements'].includes(nextTab)) return;
        state.tab = nextTab;
        closeDrawer();
        document.querySelectorAll('[data-wh-tab]').forEach(btn => {
            const active = btn.dataset.whTab === nextTab;
            btn.setAttribute('aria-selected', String(active));
        });
        document.getElementById('vt05-wh-panel-inventory').hidden = nextTab !== 'inventory';
        document.getElementById('vt05-wh-panel-documents').hidden = nextTab !== 'documents';
        document.getElementById('vt05-wh-panel-movements').hidden = nextTab !== 'movements';

        if (nextTab === 'documents') {
            renderDocuments();
            void hydrateVisibleSlipCounts();
        } else if (nextTab === 'movements') {
            if (state.otherMode === 'bien-dong' && !state.movLoaded) void loadMovements();
            if (state.otherMode === 'xuat-hang' && !state.disLoaded) void loadDispatch();
        }
    }

    // ==================== EVENT LISTENERS ====================
    root.addEventListener('click', ev => {
        const tabBtn = ev.target.closest('[data-wh-tab]');
        if (tabBtn) {
            switchTab(tabBtn.dataset.whTab);
            return;
        }
        const invKpi = ev.target.closest('[data-inv-kpi]');
        if (invKpi) {
            const k = invKpi.dataset.invKpi || '';
            state.invState = state.invState === k ? '' : k;
            document.getElementById('vt05-inv-state').value = state.invState;
            state.invPage = 1;
            renderInventory();
            return;
        }
        const docKpi = ev.target.closest('[data-doc-kpi]');
        if (docKpi) {
            const k = docKpi.dataset.docKpi || '';
            state.docKpi = state.docKpi === k ? '' : k;
            if (state.docKpi) {
                state.docStatus = '';
                document.getElementById('vt05-doc-status').value = '';
            }
            state.docPage = 1;
            renderDocuments();
            void hydrateVisibleSlipCounts();
            return;
        }
        const createBtn = ev.target.closest('[data-create-slip]');
        if (createBtn) {
            openSlipModal(createBtn.dataset.createSlip);
            return;
        }
        const otherBtn = ev.target.closest('[data-other-mode]');
        if (otherBtn) {
            state.otherMode = otherBtn.dataset.otherMode;
            closeDrawer();
            root.querySelectorAll('[data-other-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === otherBtn)));
            document.getElementById('vt05-other-movements').hidden = state.otherMode !== 'bien-dong';
            document.getElementById('vt05-other-dispatch').hidden = state.otherMode !== 'xuat-hang';
            if (state.otherMode === 'bien-dong') {
                if (!state.movLoaded) void loadMovements();
                else renderMovements();
            }
            if (state.otherMode === 'xuat-hang') {
                if (!state.disLoaded) void loadDispatch();
                else renderDispatch();
            }
            return;
        }
        const sortBtn = ev.target.closest('#vt05-mov-sort');
        if (sortBtn) {
            state.movSortDir = state.movSortDir === 'desc' ? 'asc' : 'desc';
            state.movPage = 1;
            renderMovements();
            return;
        }
        const pageBtn = ev.target.closest('[data-page]');
        if (pageBtn && !pageBtn.disabled) {
            const p = Number(pageBtn.dataset.page) || 1;
            if (pageBtn.closest('#vt05-inv-pagination')) {
                state.invPage = p;
                renderInventory();
            } else if (pageBtn.closest('#vt05-doc-pagination')) {
                state.docPage = p;
                renderDocumentsTableOnly();
                void hydrateVisibleSlipCounts();
            } else if (pageBtn.closest('#vt05-mov-pagination')) {
                state.movPage = p;
                renderMovements();
            } else if (pageBtn.closest('#vt05-dis-pagination')) {
                state.disPage = p;
                renderDispatch();
            }
            return;
        }
        const row = ev.target.closest('tr[data-row-key]');
        if (row) {
            const key = row.dataset.rowKey;
            if (state.selectedKey === key && !drawer.hidden) {
                closeDrawer();
                return;
            }
            if (key.startsWith('inv:')) {
                void openInventoryDrawer(key.slice(4));
            } else if (key.startsWith('doc:')) {
                const [, phanHe, id] = key.split(':');
                void openSlipDrawer(phanHe, id);
            } else if (key.startsWith('mov:')) {
                openMovementDrawer(key.slice(4));
            } else if (key.startsWith('dis:')) {
                void openDispatchDrawer(key.slice(4));
            }
        }
    });

    root.addEventListener('keydown', ev => {
        if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('tr[data-row-key]')) {
            ev.preventDefault();
            ev.target.click();
        }
    });

    // Tab 1 controls
    document.getElementById('vt05-inv-search').addEventListener('input', ev => {
        state.invSearch = ev.target.value;
        state.invPage = 1;
        renderInventory();
    });
    document.getElementById('vt05-inv-cat').addEventListener('change', ev => {
        state.invCat = ev.target.value;
        state.invPage = 1;
        renderInventory();
    });
    document.getElementById('vt05-inv-state').addEventListener('change', ev => {
        state.invState = ev.target.value;
        state.invPage = 1;
        renderInventory();
    });
    document.getElementById('vt05-inv-reset').addEventListener('click', () => {
        state.invSearch = '';
        state.invCat = '';
        state.invState = '';
        document.getElementById('vt05-inv-search').value = '';
        document.getElementById('vt05-inv-cat').value = '';
        document.getElementById('vt05-inv-state').value = '';
        state.invPage = 1;
        renderInventory();
    });

    // Tab 2 controls
    document.getElementById('vt05-doc-period').addEventListener('change', ev => {
        state.docPeriod = ev.target.value;
        state.docPage = 1;
        renderDocuments();
        void hydrateVisibleSlipCounts();
    });
    document.getElementById('vt05-doc-search').addEventListener('input', ev => {
        state.docSearch = ev.target.value;
        state.docPage = 1;
        renderDocumentsTableOnly();
        void hydrateVisibleSlipCounts();
    });
    document.getElementById('vt05-doc-type').addEventListener('change', ev => {
        state.docType = ev.target.value;
        state.docPage = 1;
        renderDocumentsTableOnly();
        void hydrateVisibleSlipCounts();
    });
    document.getElementById('vt05-doc-status').addEventListener('change', ev => {
        state.docStatus = ev.target.value;
        if (state.docStatus) state.docKpi = '';
        state.docPage = 1;
        renderDocuments();
        void hydrateVisibleSlipCounts();
    });
    document.getElementById('vt05-doc-reset').addEventListener('click', () => {
        state.docSearch = '';
        state.docType = '';
        state.docStatus = '';
        state.docKpi = '';
        document.getElementById('vt05-doc-search').value = '';
        document.getElementById('vt05-doc-type').value = '';
        document.getElementById('vt05-doc-status').value = '';
        state.docPage = 1;
        renderDocuments();
        void hydrateVisibleSlipCounts();
    });

    // Tab 3 controls
    document.getElementById('vt05-mov-search')?.addEventListener('input', ev => {
        state.movSearch = ev.target.value;
        state.movPage = 1;
        renderMovements();
    });
    document.getElementById('vt05-mov-period')?.addEventListener('change', ev => {
        state.movPeriod = ev.target.value;
        state.movPage = 1;
        renderMovements();
    });
    document.getElementById('vt05-mov-type')?.addEventListener('change', ev => {
        state.movType = ev.target.value;
        state.movPage = 1;
        renderMovements();
    });
    document.getElementById('vt05-mov-reset')?.addEventListener('click', () => {
        state.movSearch = '';
        state.movPeriod = 'all';
        state.movType = '';
        const elS = document.getElementById('vt05-mov-search');
        const elP = document.getElementById('vt05-mov-period');
        const elT = document.getElementById('vt05-mov-type');
        if (elS) elS.value = '';
        if (elP) elP.value = 'all';
        if (elT) elT.value = '';
        state.movPage = 1;
        renderMovements();
    });
    document.getElementById('vt05-dis-search')?.addEventListener('input', ev => {
        state.disSearch = ev.target.value;
        state.disPage = 1;
        renderDispatch();
    });
    document.getElementById('vt05-dis-status')?.addEventListener('change', ev => {
        state.disStatus = ev.target.value;
        state.disPage = 1;
        renderDispatch();
    });
    document.getElementById('vt05-dis-reset')?.addEventListener('click', () => {
        state.disSearch = '';
        state.disStatus = '';
        const elS = document.getElementById('vt05-dis-search');
        const elSt = document.getElementById('vt05-dis-status');
        if (elS) elS.value = '';
        if (elSt) elSt.value = '';
        state.disPage = 1;
        renderDispatch();
    });

    // Drawer interactions
    drawerClose.addEventListener('click', closeDrawer);
    drawerBody.addEventListener('click', async ev => {
        const copyBtn = ev.target.closest('[data-copy]');
        if (copyBtn) {
            try {
                await navigator.clipboard.writeText(copyBtn.dataset.copy || '');
                const prev = copyBtn.textContent;
                copyBtn.textContent = 'Đã chép';
                setTimeout(() => { if (copyBtn.isConnected) copyBtn.textContent = prev; }, 1400);
            } catch {
                if (typeof notify === 'function') notify('Không thể sao chép tự động.');
            }
            return;
        }
        if (ev.target.closest('[data-slip-edit]') && state.activeDetail?.kind === 'doc') {
            openSlipModal(state.activeDetail.phanHe, state.activeDetail.data);
        }
    });

    drawerFoot.addEventListener('click', async ev => {
        const docAct = ev.target.closest('[data-doc-act]');
        if (docAct && state.activeDetail?.kind === 'doc') {
            const act = docAct.dataset.docAct;
            if (act === 'reject-open') {
                state.rejectConfirm = true;
                renderSlipDetailDrawer(state.activeDetail.phanHe, state.activeDetail.data);
                document.getElementById('vt05-doc-reject-note')?.focus();
            } else if (act === 'reject-back') {
                state.rejectConfirm = false;
                renderSlipDetailDrawer(state.activeDetail.phanHe, state.activeDetail.data);
            } else if (act === 'reject-confirm') {
                await processSlipDecision('reject');
            } else if (act === 'approve') {
                await processSlipDecision('approve');
            }
            return;
        }

        const movRefBtn = ev.target.closest('[data-mov-open-ref]');
        if (movRefBtn) {
            openMovementReference(movRefBtn.dataset.movOpenRef, movRefBtn.dataset.movRefKind);
            return;
        }

        if (ev.target.closest('[data-dis-handover]') && state.activeDetail?.kind === 'dis' && !state.busy) {
            const d = state.activeDetail.data;
            state.busy = true;
            drawerFoot.querySelectorAll('button').forEach(b => { b.disabled = true; });
            try {
                await khoApi('xuat-hang', 'ban-giao', { id: d.Ma_DH }, {
                    ban_giao: d.Ma_PTG === 'PTG03' ? 'khach' : 'van-chuyen',
                    hang_nguyen_ven: true,
                });
                if (typeof notify === 'function') notify(`Đã xuất kho & bàn giao đơn ${d.Ma_DH}.`);
                await Promise.all([loadDispatch(), loadInventory()]);
                await openDispatchDrawer(d.Ma_DH);
            } catch (err) {
                await openDispatchDrawer(d.Ma_DH, err.message || 'Không thể bàn giao đơn hàng.');
            } finally {
                state.busy = false;
            }
        }
    });

    // Modal interactions
    modalClose.addEventListener('click', () => modalEl.close());
    modalCancel.addEventListener('click', () => modalEl.close());
    modalBody.addEventListener('click', ev => {
        if (ev.target.id === 'vt05-toggle-ncc' && state.modalCtx) {
            state.modalCtx.nccNewMode = !state.modalCtx.nccNewMode;
            const sel = document.getElementById('vt05-ncc-select');
            const inp = document.getElementById('vt05-ncc-new');
            if (sel && inp) {
                sel.hidden = state.modalCtx.nccNewMode;
                inp.hidden = !state.modalCtx.nccNewMode;
                ev.target.textContent = state.modalCtx.nccNewMode ? 'Chọn có sẵn' : '+ Nhập NCC mới';
                if (state.modalCtx.nccNewMode) inp.focus();
            }
            return;
        }
        if (ev.target.id === 'vt05-add-line') {
            const tbody = document.getElementById('vt05-nhap-lines');
            if (tbody) {
                const used = new Set([...tbody.querySelectorAll('[name="ma_sku"]')].map(s => s.value).filter(Boolean));
                tbody.insertAdjacentHTML('beforeend', nhapLineHtml({}, used));
                syncNhapTableState();
            }
            return;
        }
        if (ev.target.id === 'vt05-load-low-stock') {
            const tbody = document.getElementById('vt05-nhap-lines');
            const errEl = document.getElementById('vt05-modal-err');
            const lowSkus = activeInvSkus().filter(s => {
                const avail = Number(s.SL_Kha_Dung) || 0;
                const min = Number(s.Dinh_Muc_Ton_Toi_Thieu) || 0;
                return avail <= min;
            });
            if (!lowSkus.length) {
                if (errEl) { errEl.hidden = false; errEl.textContent = 'Hiện không có SKU nào dưới định mức tối thiểu.'; }
                return;
            }
            if (errEl) errEl.hidden = true;
            const lines = lowSkus.slice(0, 50).map(s => {
                const deficit = Math.max(1, Math.ceil((Number(s.Dinh_Muc_Ton_Toi_Thieu) || 0) - (Number(s.SL_Kha_Dung) || 0)));
                return { Ma_SKU: s.Ma_SKU, So_Luong: deficit, Don_Gia_Nhap: state.skuLastPrice.get(s.Ma_SKU) ?? '' };
            });
            const used = new Set(lines.map(l => l.Ma_SKU));
            tbody.innerHTML = lines.map(l => nhapLineHtml(l, used)).join('');
            syncNhapTableState();
            return;
        }
        if (ev.target.id === 'vt05-kk-diff-only') {
            state.kkDiffOnly = !state.kkDiffOnly;
            ev.target.setAttribute('aria-pressed', String(state.kkDiffOnly));
            ev.target.classList.toggle('is-active-toggle', state.kkDiffOnly);
            applyKiemKeFiltersAndSummary();
            return;
        }
        if (ev.target.closest('[data-remove-line]')) {
            const lines = modalBody.querySelectorAll('tr[data-nhap-line]');
            if (lines.length > 1) {
                ev.target.closest('tr[data-nhap-line]').remove();
                syncNhapTableState();
            }
        }
    });

    modalBody.addEventListener('change', ev => {
        if (ev.target.matches('tr[data-nhap-line] [name="ma_sku"]')) {
            const row = ev.target.closest('tr[data-nhap-line]');
            const priceInput = row?.querySelector('[name="don_gia"]');
            const sku = ev.target.value;
            if (priceInput && !priceInput.value && sku && state.skuLastPrice.has(sku)) {
                priceInput.value = String(state.skuLastPrice.get(sku));
            }
            syncNhapTableState();
        } else if (ev.target.matches('[name="toan_kho"]') || ev.target.id === 'vt05-kk-check-all-th') {
            const checked = ev.target.checked;
            modalBody.querySelectorAll('input[name="kk_sku"]').forEach(chk => { chk.checked = checked; });
            applyKiemKeFiltersAndSummary();
        } else if (ev.target.matches('input[name="kk_sku"]')) {
            applyKiemKeFiltersAndSummary();
        }
    });

    modalBody.addEventListener('input', ev => {
        if (ev.target.matches('tr[data-nhap-line] input')) {
            syncNhapTableState();
        } else if (ev.target.id === 'vt05-kk-search') {
            applyKiemKeFiltersAndSummary();
        } else if (ev.target.matches('tr[data-kiem-line] [name="so_thuc_te"]')) {
            applyKiemKeFiltersAndSummary();
        }
    });

    modalForm.addEventListener('submit', async ev => {
        ev.preventDefault();
        if (!state.modalCtx || modalSubmit.disabled) return;
        const { phanHe, isEdit, id, detail } = state.modalCtx;
        const errEl = document.getElementById('vt05-modal-err');
        errEl.hidden = true;
        modalSubmit.disabled = true;

        try {
            const fd = Object.fromEntries(new FormData(modalForm));
            let action = isEdit ? 'cap-nhat' : 'tao';
            let body = isEdit ? { phien: detail.phien } : { ma_cn: state.branchCode };

            if (phanHe === 'nhap-kho') {
                const nccVal = state.modalCtx.nccNewMode
                    ? (document.getElementById('vt05-ncc-new')?.value || '').trim()
                    : (document.getElementById('vt05-ncc-select')?.value || '').trim();
                if (!nccVal) throw Error('Vui lòng chọn hoặc nhập tên nhà cung cấp.');
                const rows = [...modalBody.querySelectorAll('tr[data-nhap-line]')];
                if (!rows.length) throw Error('Phiếu nhập cần ít nhất 1 dòng hàng hóa.');
                const seen = new Set();
                const items = rows.map(row => {
                    const ma_sku = row.querySelector('[name="ma_sku"]').value.trim();
                    const so_luong = row.querySelector('[name="so_luong"]').value.trim();
                    const don_gia = row.querySelector('[name="don_gia"]').value.trim();
                    if (!ma_sku) throw Error('Vui lòng chọn SKU cho tất cả các dòng.');
                    if (seen.has(ma_sku)) throw Error(`SKU ${ma_sku} bị trùng lặp.`);
                    seen.add(ma_sku);
                    if (!(Number(so_luong) > 0)) throw Error(`Số lượng nhập của ${ma_sku} phải lớn hơn 0.`);
                    if (don_gia === '' || Number(don_gia) < 0) throw Error(`Đơn giá nhập của ${ma_sku} không hợp lệ.`);
                    return { ma_sku, so_luong, don_gia };
                });
                body = { ...body, nha_cung_cap: nccVal, ghi_chu: (fd.ghi_chu || '').trim(), items };
            } else if (phanHe === 'hao-hut') {
                body = {
                    ...body,
                    ...(isEdit ? {} : { ma_sku: (fd.ma_sku || '').trim() }),
                    so_luong: (fd.so_luong || '').trim(),
                    nguyen_nhan: fd.nguyen_nhan,
                    giai_trinh: (fd.giai_trinh || '').trim(),
                };
            } else if (phanHe === 'kiem-ke') {
                const collectCountItems = rows => {
                    let diffCount = 0;
                    const items = rows.map(row => {
                        const ma_sku = row.querySelector('[name="ma_sku"]').value.trim();
                        const rawVal = row.querySelector('[name="so_thuc_te"]').value.trim();
                        const numVal = Number(rawVal);
                        if (rawVal === '' || !Number.isFinite(numVal) || numVal < 0) {
                            throw Error(`Số lượng thực đếm của ${ma_sku} phải là số ≥ 0.`);
                        }
                        const sysNum = Number(row.dataset.sys) || 0;
                        const diff = numVal - sysNum;
                        if (Math.abs(diff) > 1e-9) diffCount++;
                        const note = (row.querySelector('[name="ly_do"]')?.value || '').trim();
                        const normalizedQty = String(Number(numVal.toFixed(3)));
                        return {
                            ma_sku,
                            so_thuc_te: normalizedQty,
                            ly_do: note || (Math.abs(diff) > 1e-9 ? 'Điều chỉnh chênh lệch kiểm kê' : 'Khớp thực tế'),
                        };
                    });
                    return { items, diffCount };
                };

                if (isEdit) {
                    const rows = [...modalBody.querySelectorAll('tr[data-kiem-line]')];
                    const { items, diffCount } = collectCountItems(rows);
                    await khoApi('kiem-ke', 'ghi-ket-qua', { id }, { phien: detail.phien, items });
                    modalEl.close();
                    if (typeof notify === 'function') notify(`Đã cập nhật số thực đếm phiếu ${id} (${items.length} SKU, ${diffCount} dòng chênh lệch).`);
                    await loadSlips();
                    await openSlipDrawer('kiem-ke', id);
                    return;
                }

                // 2-step flow: Step 1 create slip (tao) -> Step 2 immediately record counts (ghi-ket-qua)
                const allRows = [...modalBody.querySelectorAll('tr[data-kiem-line]')];
                const pickedRows = allRows.filter(r => r.querySelector('input[name="kk_sku"]')?.checked);
                if (!pickedRows.length) throw Error('Vui lòng chọn ít nhất 1 SKU để kiểm kê.');
                const { items: countItems, diffCount } = collectCountItems(pickedRows);
                const allChecked = Boolean(modalForm.querySelector('[name="toan_kho"]')?.checked) && pickedRows.length === state.invItems.length;
                const createBody = {
                    ma_cn: state.branchCode,
                    ghi_chu: (fd.ghi_chu || '').trim(),
                    ...(allChecked ? { toan_kho: true } : { ma_skus: countItems.map(x => x.ma_sku) }),
                };

                const created = await khoApi('kiem-ke', 'tao', {}, createBody);
                const createdId = slipId('kiem-ke', created);
                try {
                    await khoApi('kiem-ke', 'ghi-ket-qua', { id: createdId }, { phien: created.phien, items: countItems });
                } catch (step2Err) {
                    modalEl.close();
                    await loadSlips();
                    if (state.tab !== 'documents') switchTab('documents');
                    await openSlipDrawer('kiem-ke', createdId, `Đã tạo đợt kiểm kê ${createdId} nhưng ghi số thực đếm thất bại: ${step2Err.message || 'Lỗi không xác định'}`);
                    return;
                }

                modalEl.close();
                if (typeof notify === 'function') notify(`Đã lập phiếu kiểm kê ${createdId} (${countItems.length} SKU, ${diffCount} dòng chênh lệch).`);
                await loadSlips();
                if (state.tab !== 'documents') switchTab('documents');
                await openSlipDrawer('kiem-ke', createdId);
                return;
            }

            const saved = await khoApi(phanHe, action, isEdit ? { id } : {}, body);
            const savedId = isEdit ? id : slipId(phanHe, saved);
            modalEl.close();
            if (typeof notify === 'function') notify(`Đã lưu phiếu ${savedId}.`);
            await loadSlips();
            await openSlipDrawer(phanHe, savedId);
        } catch (err) {
            errEl.hidden = false;
            errEl.textContent = err.message || 'Không thể lưu phiếu kho.';
        } finally {
            modalSubmit.disabled = false;
        }
    });

    document.addEventListener('keydown', ev => {
        if (ev.key === 'Escape' && !drawer.hidden && !modalEl.open) {
            if (state.rejectConfirm && state.activeDetail?.kind === 'doc') {
                state.rejectConfirm = false;
                renderSlipDetailDrawer(state.activeDetail.phanHe, state.activeDetail.data);
            } else {
                closeDrawer();
            }
        }
    });

    // Bootstrap
    (async () => {
        try {
            const elInvState = document.getElementById('vt05-inv-state');
            if (elInvState && state.invState) elInvState.value = state.invState;
            const elDocType = document.getElementById('vt05-doc-type');
            if (elDocType && state.docType) elDocType.value = state.docType;
            const elDocStatus = document.getElementById('vt05-doc-status');
            if (elDocStatus && state.docStatus) elDocStatus.value = state.docStatus;
            await loadCapabilitiesAndStaff();
            await Promise.all([
                loadInventory(),
                loadSlips(),
                ...(state.tab === 'movements' ? [loadMovements()] : []),
            ]);
        } catch (err) {
            if (err.status === 401) P.profileError(err);
        }
    })();
})();
