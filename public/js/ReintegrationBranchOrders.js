'use strict';
(() => {
    const root = document.getElementById('vt05-orders-app');
    if (!root) return;

    const drawer = document.getElementById('vt05-ord-drawer');
    const drawerSub = document.getElementById('vt05-ord-drawer-sub');
    const drawerTitle = document.getElementById('vt05-ord-drawer-title');
    const drawerBody = document.getElementById('vt05-ord-drawer-body');
    const drawerFoot = document.getElementById('vt05-ord-drawer-foot');
    const drawerClose = document.getElementById('vt05-ord-drawer-close');

    const elPeriod = document.getElementById('vt05-ord-period');
    const elKpis = document.getElementById('vt05-ord-kpis');
    const elSearch = document.getElementById('vt05-ord-search');
    const elStatus = document.getElementById('vt05-ord-status');
    const elChannel = document.getElementById('vt05-ord-channel');
    const elReset = document.getElementById('vt05-ord-reset');
    const elTbody = document.getElementById('vt05-ord-tbody');
    const elEmpty = document.getElementById('vt05-ord-empty');
    const elPagination = document.getElementById('vt05-ord-pagination');

    const PAGE_SIZE = 12;
    const PROCESSING_STATES = new Set(['Chờ Thanh Toán', 'Chờ Xử Lý', 'Đang Chuẩn Bị', 'Đang Giao']);

    const state = {
        allOrders: [],
        loaded: false,
        loadError: '',
        period: 'all',
        kpiGroup: '', // '', 'processing', 'completed', 'cancelled'
        search: '',
        status: '',
        channel: '',
        page: 1,
        selectedId: null,
        detail: null,
        cancelMode: false,
        busy: false,
    };

    const normVi = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
    const vnd = v => {
        const n = Number(v);
        return Number.isFinite(n) ? new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(n) + ' ₫' : '—';
    };
    const numFmt = v => Number.isFinite(Number(v)) ? new Intl.NumberFormat('vi-VN').format(Number(v)) : '—';

    function parseInstant(raw) {
        if (!raw || typeof raw !== 'string') return null;
        const iso = raw.trim().replace(' ', 'T');
        const d = new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(iso) ? iso : iso + '+07:00');
        return Number.isFinite(d.getTime()) ? d : null;
    }

    function toVnYmd(dateObj) {
        if (!dateObj) return '';
        return new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'Asia/Ho_Chi_Minh',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).format(dateObj);
    }

    function fmtTimeDotDate(raw) {
        const d = parseInstant(raw);
        if (!d) return '—';
        const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Ho_Chi_Minh',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
        }).formatToParts(d).map(p => [p.type, p.value]));
        return `${parts.hour}:${parts.minute} · ${parts.day}/${parts.month}/${parts.year}`;
    }

    function statusTone(st) {
        if (st === 'Hoàn Thành') return 'is-green';
        if (st === 'Đã Hủy') return 'is-red';
        if (st === 'Chờ Thanh Toán' || st === 'Chờ Xử Lý') return 'is-amber';
        if (st === 'Đang Chuẩn Bị' || st === 'Đang Giao') return 'is-blue';
        return 'is-gray';
    }

    function statusDot(label, tone) {
        return `<span class="qlcn-dot ${esc(tone)}"><i aria-hidden="true"></i>${esc(label || '—')}</span>`;
    }

    function orderGroup(st) {
        if (PROCESSING_STATES.has(st)) return 'processing';
        if (st === 'Hoàn Thành') return 'completed';
        if (st === 'Đã Hủy') return 'cancelled';
        return 'other';
    }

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

    function ordersInPeriod() {
        const bounds = periodBounds(state.period);
        if (!bounds) return state.allOrders;
        return state.allOrders.filter(o => {
            const ymd = toVnYmd(parseInstant(o.Ngay_Tao));
            return ymd && ymd >= bounds.start && ymd <= bounds.end;
        });
    }

    function filteredOrders() {
        const base = ordersInPeriod();
        const q = normVi(state.search);
        return base.filter(o => {
            if (state.kpiGroup && orderGroup(o.Trang_Thai) !== state.kpiGroup) return false;
            if (state.status && o.Trang_Thai !== state.status) return false;
            if (state.channel === 'COD' && o.Phuong_Thuc_TT !== 'COD') return false;
            if (state.channel === 'Trực Tuyến' && o.Phuong_Thuc_TT !== 'Trực Tuyến') return false;
            if (state.channel === 'PTG03' && o.Ma_PTG !== 'PTG03') return false;
            if (state.channel === 'DELIVERY' && (o.Kenh_Ban === 'POS' || o.Ma_PTG === 'PTG03')) return false;
            if (q) {
                const hay = normVi([o.Ma_DH, o.Ten_Nguoi_Nhan, o.SDT_Nguoi_Nhan, o.Dia_Chi_Giao_Hang].filter(Boolean).join(' '));
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }

    function renderKpis() {
        const list = ordersInPeriod();
        const total = list.length;
        const processing = list.filter(o => PROCESSING_STATES.has(o.Trang_Thai)).length;
        const completed = list.filter(o => o.Trang_Thai === 'Hoàn Thành').length;
        const cancelled = list.filter(o => o.Trang_Thai === 'Đã Hủy').length;

        const items = [
            { key: '', label: 'Tổng đơn hàng', val: state.loaded ? numFmt(total) : '—', sub: '' },
            { key: 'processing', dot: 'is-blue', label: 'Đang xử lý', val: state.loaded ? numFmt(processing) : '—', sub: '' },
            { key: 'completed', dot: 'is-green', label: 'Hoàn thành', val: state.loaded ? numFmt(completed) : '—', sub: state.loaded ? `/ ${numFmt(total)}` : '' },
            { key: 'cancelled', dot: 'is-red', label: 'Đã hủy', val: state.loaded ? numFmt(cancelled) : '—', sub: '' },
        ];

        elKpis.innerHTML = items.map(k => `
            <button type="button" class="qlcn-kpi" data-kpi="${esc(k.key)}" aria-pressed="${state.kpiGroup === k.key ? 'true' : 'false'}">
                <span class="qlcn-kpi-label">${k.dot ? statusDot(k.label, k.dot) : esc(k.label)}</span>
                <span class="qlcn-kpi-val">${esc(k.val)}${k.sub ? `<small>${esc(k.sub)}</small>` : ''}</span>
            </button>
        `).join('');
    }

    function renderPagination(container, totalItems, currentPage) {
        if (!state.loaded || totalItems === 0) {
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
            <span>Hiển thị ${numFmt(start)}–${numFmt(end)} / ${numFmt(totalItems)} đơn hàng</span>
            <nav class="qlcn-page-nav" aria-label="Phân trang đơn hàng">
                <button type="button" class="qlcn-page-btn" data-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''} aria-label="Trang trước">‹</button>
                ${pages.map(p => `<button type="button" class="qlcn-page-btn" data-page="${p}" ${p === currentPage ? 'aria-current="page"' : ''}>${p}</button>`).join('')}
                <button type="button" class="qlcn-page-btn" data-page="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''} aria-label="Trang sau">›</button>
            </nav>
        `;
    }

    function renderTable() {
        const hasFilters = Boolean(state.search || state.status || state.channel || state.kpiGroup);
        elReset.hidden = !hasFilters;

        if (!state.loaded) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = state.loadError || 'Đang tải dữ liệu đơn hàng…';
            elPagination.hidden = true;
            return;
        }

        const list = filteredOrders();
        const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        state.page = Math.max(1, Math.min(state.page, totalPages));

        if (!list.length) {
            elTbody.innerHTML = '';
            elEmpty.hidden = false;
            elEmpty.textContent = state.allOrders.length ? 'Không có đơn hàng khớp bộ lọc hiện tại.' : 'Chi nhánh chưa có đơn hàng phát sinh.';
            elPagination.hidden = true;
            return;
        }

        elEmpty.hidden = true;
        const slice = list.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
        elTbody.innerHTML = slice.map(o => {
            const ptttLabel = o.Kenh_Ban === 'POS' ? `POS · ${o.Phuong_Thuc_TT}` : o.Phuong_Thuc_TT === 'Trực Tuyến' ? 'Trực tuyến · Online' : `Trực tuyến · ${o.Phuong_Thuc_TT || 'COD'}`;
            const deliverySub = o.Kenh_Ban === 'POS' ? 'Tại quầy' : o.Ma_PTG === 'PTG03' ? 'Nhận tại cửa hàng' : 'Giao tận nơi';
            const selected = state.selectedId === o.Ma_DH;
            return `
                <tr tabindex="0" data-row-key="${esc(o.Ma_DH)}" aria-selected="${selected ? 'true' : 'false'}">
                    <td>
                        <span class="qlcn-cell-primary">${esc(o.Ma_DH)}</span>
                        <small class="qlcn-cell-sub">${esc(fmtTimeDotDate(o.Ngay_Tao))}</small>
                    </td>
                    <td>
                        <span class="qlcn-cell-title">${esc(o.Ten_Nguoi_Nhan || 'Khách hàng')}</span>
                        <small class="qlcn-cell-sub">${esc(o.SDT_Nguoi_Nhan || '—')}</small>
                    </td>
                    <td>
                        <span>${esc(ptttLabel)}</span>
                        <small class="qlcn-cell-sub">${esc(deliverySub)}</small>
                    </td>
                    <td class="num"><span class="qlcn-bold">${esc(vnd(o.Tong_Tien))}</span></td>
                    <td>${statusDot(o.Trang_Thai, statusTone(o.Trang_Thai))}</td>
                </tr>
            `;
        }).join('');

        renderPagination(elPagination, list.length, state.page);
    }

    function renderAll() {
        renderKpis();
        renderTable();
    }

    async function fetchAllBranchOrders() {
        state.loadError = '';
        try {
            const first = (await P.api('api/don-hang.php?' + new URLSearchParams({ action: 'danh-sach-van-hanh', page: '1' }))).data;
            const totalPages = Number(first?.pagination?.total_pages || 1);
            let rows = Array.isArray(first?.items) ? [...first.items] : [];
            if (totalPages > 1) {
                const reqs = [];
                for (let p = 2; p <= totalPages; p++) {
                    reqs.push(P.api('api/don-hang.php?' + new URLSearchParams({ action: 'danh-sach-van-hanh', page: String(p) })).then(r => r.data?.items || []));
                }
                const pages = await Promise.all(reqs);
                for (const chunk of pages) rows = rows.concat(chunk);
            }
            const seen = new Set();
            state.allOrders = rows.filter(r => r?.Ma_DH && !seen.has(r.Ma_DH) && seen.add(r.Ma_DH));
            state.loaded = true;
            renderAll();
        } catch (err) {
            state.loaded = false;
            state.loadError = err.message || 'Không thể tải danh sách đơn hàng.';
            if (err.status === 401) P.profileError(err);
            renderAll();
        }
    }

    function buildTimeline(d) {
        const events = [];
        if (d.Ngay_Tao) {
            events.push({ label: d.Kenh_Ban === 'POS' ? 'Mua tại quầy' : 'Khách đặt đơn hàng', at: fmtTimeDotDate(d.Ngay_Tao), cls: 'is-done' });
        }
        const hold = (d.lich_su || []).find(x => x.Loai_Bien_Dong === 'ORDER_HOLD');
        if (hold?.Thoi_Diem) {
            events.push({ label: 'Hệ thống giữ chỗ tồn kho', at: fmtTimeDotDate(hold.Thoi_Diem), cls: 'is-done' });
        }
        for (const gd of (d.thanh_toan || [])) {
            if (gd.Trang_Thai === 'Thành Công') {
                const label = gd.Loai_GD === 'Hoàn Tiền' ? `Đã hoàn tiền (${vnd(gd.So_Tien)})` : `Thanh toán thành công (${vnd(gd.So_Tien)})`;
                events.push({ label, at: fmtTimeDotDate(gd.Thoi_Diem_TT || gd.Ngay_Tao), cls: 'is-done' });
            } else if (gd.Trang_Thai === 'Cần Hoàn Tiền') {
                events.push({ label: `Ghi nhận nghĩa vụ hoàn tiền (${vnd(gd.So_Tien)})`, at: fmtTimeDotDate(gd.Ngay_Tao), cls: 'is-muted' });
            }
        }
        if (d.Kenh_Ban !== 'POS' && ['Đang Chuẩn Bị', 'Đang Giao', 'Hoàn Thành'].includes(d.Trang_Thai)) {
            events.push({
                label: 'Chi nhánh tiếp nhận & chuẩn bị hàng' + (d.Ma_NV_Ho_Tro ? ` (${d.Ma_NV_Ho_Tro})` : ''),
                at: 'Đã tiếp nhận',
                cls: 'is-done',
            });
        }
        const out = (d.lich_su || []).find(x => x.Loai_Bien_Dong === 'ORDER_OUT');
        if (out?.Thoi_Diem) {
            events.push({
                label: d.Ma_PTG === 'PTG03' ? 'Xuất kho & bàn giao tại cửa hàng' : 'Xuất kho & bàn giao vận chuyển',
                at: fmtTimeDotDate(out.Thoi_Diem),
                cls: 'is-done',
            });
        }
        if (d.Trang_Thai === 'Hoàn Thành') {
            events.push({
                label: 'Đơn hàng hoàn thành',
                at: d.Ngay_Hoan_Thanh ? fmtTimeDotDate(d.Ngay_Hoan_Thanh) : 'Đã hoàn tất',
                cls: 'is-done',
            });
        }
        if (d.Trang_Thai === 'Đã Hủy') {
            const rel = (d.lich_su || []).find(x => x.Loai_Bien_Dong === 'ORDER_RELEASE');
            events.push({
                label: 'Đơn hàng đã hủy' + (d.Ly_Do_Huy ? ` · Lý do: ${d.Ly_Do_Huy}` : ''),
                at: rel?.Thoi_Diem ? fmtTimeDotDate(rel.Thoi_Diem) : 'Đã hủy & hoàn tồn giữ chỗ',
                cls: 'is-danger',
            });
        }
        if (!events.length) {
            return '<p class="qlcn-cell-sub">Chưa có mốc tiến trình được ghi nhận.</p>';
        }
        return `<ol class="qlcn-timeline">${events.map(ev => `<li class="${esc(ev.cls || '')}"><span>${esc(ev.label)}</span><small>${esc(ev.at)}</small></li>`).join('')}</ol>`;
    }

    function renderOrderDetailDrawer(d, errorMsg = '') {
        const isPreview = Boolean(source.admin?.preview) || d.Kenh_Ban === 'POS';
        const discount = Number(d.Giam_Tien_Hang || 0) + Number(d.Giam_Phi_Giao || 0);
        const latestPay = (d.thanh_toan || []).find(gd => gd.Trang_Thai === 'Cần Hoàn Tiền')?.Trang_Thai
            || (d.thanh_toan || []).at(-1)?.Trang_Thai
            || (d.Phuong_Thuc_TT === 'COD' ? 'Thu khi nhận hàng (COD)' : 'Chưa ghi nhận');
        const deliveryMethod = d.Ma_PTG === 'PTG03' ? 'Nhận tại cửa hàng' : 'Giao tận nơi';

        drawerSub.textContent = `Chi tiết đơn hàng · ${d.Ma_CN || source.admin?.branchCode || ''}`;
        drawerTitle.innerHTML = `<span>${esc(d.Ma_DH)}</span>${statusDot(d.Trang_Thai, statusTone(d.Trang_Thai))}`;

        const items = Array.isArray(d.items) ? d.items : [];
        const hasOrderOut = (d.lich_su || []).some(m => m.Loai_Bien_Dong === 'ORDER_OUT');
        const canAccept = !isPreview && d.Trang_Thai === 'Chờ Xử Lý';
        const canCancel = !isPreview && ['Chờ Thanh Toán', 'Chờ Xử Lý', 'Đang Chuẩn Bị'].includes(d.Trang_Thai) && !hasOrderOut;
        const canConfirmDelivery = !isPreview && d.Trang_Thai === 'Đang Giao' && d.giao_hang?.hoan_thanh?.cho_phep === true;
        const deliveryBlockedNote = !isPreview && d.Trang_Thai === 'Đang Giao' && d.giao_hang?.hoan_thanh && !d.giao_hang.hoan_thanh.cho_phep
            ? d.giao_hang.hoan_thanh.ly_do : '';

        const pendingDemo = !isPreview && d.demo === true && (d.thanh_toan || []).some(gd =>
            gd.Loai_GD === 'Thanh Toán' && gd.Cong_Thanh_Toan === 'PAWNEST_DEMO' && gd.Trang_Thai === 'Chờ Xác Nhận');
        const canConfirmDemo = pendingDemo && (
            (d.Phuong_Thuc_TT === 'Trực Tuyến' && d.Trang_Thai === 'Chờ Thanh Toán') ||
            (d.Phuong_Thuc_TT === 'COD' && (d.Trang_Thai === 'Đang Giao' || (d.Ma_PTG === 'PTG03' && d.Trang_Thai === 'Đang Chuẩn Bị')))
        );

        drawerBody.innerHTML = `
            ${errorMsg ? `<div class="qlcn-alert is-error" role="alert">${esc(errorMsg)}</div>` : ''}
            ${d.tai_chinh?.thong_bao ? `<div class="qlcn-alert">${esc(d.tai_chinh.thong_bao)}</div>` : ''}
            ${deliveryBlockedNote ? `<div class="qlcn-alert">${esc(deliveryBlockedNote)}</div>` : ''}

            <section class="qlcn-drawer-section">
                <h3>Thông tin khách hàng</h3>
                <dl class="qlcn-kv">
                    <div><dt>Người nhận</dt><dd>${esc(d.Ten_Nguoi_Nhan || '—')}</dd></div>
                    <div>
                        <dt>Số điện thoại</dt>
                        <dd>
                            <span>${esc(d.SDT_Nguoi_Nhan || '—')}</span>
                            ${d.SDT_Nguoi_Nhan ? `<button type="button" class="qlcn-copy-btn" data-copy="${esc(d.SDT_Nguoi_Nhan)}">Sao chép</button>` : ''}
                        </dd>
                    </div>
                    <div><dt>Địa chỉ</dt><dd>${esc(d.Dia_Chi_Giao_Hang || (d.Ma_PTG === 'PTG03' ? 'Nhận trực tiếp tại chi nhánh' : '—'))}</dd></div>
                    ${d.Loi_Nhan ? `<div><dt>Ghi chú khách</dt><dd>${esc(d.Loi_Nhan)}</dd></div>` : ''}
                </dl>
            </section>

            <section class="qlcn-drawer-section">
                <h3>Thông tin đơn hàng</h3>
                <dl class="qlcn-kv">
                    <div><dt>Thời điểm đặt</dt><dd>${esc(fmtTimeDotDate(d.Ngay_Tao))}</dd></div>
                    <div><dt>Kênh bán / Giao nhận</dt><dd>${d.Kenh_Ban === 'POS' ? 'POS · Tại quầy' : 'Trực tuyến · '+esc(deliveryMethod)}</dd></div>
                    <div><dt>Phương thức TT</dt><dd>${esc(d.Phuong_Thuc_TT || '—')} · ${esc(latestPay)}</dd></div>
                    <div><dt>Tiền hàng</dt><dd>${esc(vnd(d.Tien_Hang))}</dd></div>
                    <div><dt>Phí vận chuyển</dt><dd>${esc(vnd(d.Phi_Giao))}</dd></div>
                    ${discount > 0 || d.Ma_Voucher ? `<div><dt>Giảm giá${d.Ma_Voucher ? ` (${esc(d.Ma_Voucher)})` : ''}</dt><dd>-${esc(vnd(discount))}</dd></div>` : ''}
                    <div><dt>Tổng thanh toán</dt><dd class="is-total">${esc(vnd(d.Tong_Tien))}</dd></div>
                </dl>
            </section>

            <section class="qlcn-drawer-section">
                <h3>Sản phẩm trong đơn <small>${numFmt(items.length)} dòng</small></h3>
                ${items.length ? `
                    <table class="qlcn-mini-table">
                        <thead>
                            <tr>
                                <th>Sản phẩm</th>
                                <th class="num">SL</th>
                                <th class="num">Đơn giá</th>
                                <th class="num">Thành tiền</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${items.map(it => {
                                const qty = Number(it.So_Luong || 0);
                                const price = Number(it.Don_Gia_Khi_Dat || 0);
                                return `
                                    <tr>
                                        <td>
                                            <span class="qlcn-cell-title">${esc(it.Ten_Hang_Khi_Dat || it.Ma_SKU)}</span>
                                            <small class="qlcn-cell-sub">${esc(it.Ma_SKU || '')}</small>
                                        </td>
                                        <td class="num">${esc(numFmt(qty))}</td>
                                        <td class="num">${esc(vnd(price))}</td>
                                        <td class="num"><span class="qlcn-bold">${esc(vnd(qty * price))}</span></td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                ` : '<p class="qlcn-cell-sub">Không có chi tiết dòng sản phẩm.</p>'}
            </section>

            <section class="qlcn-drawer-section">
                <h3>Tiến trình đơn hàng</h3>
                ${buildTimeline(d)}
            </section>

            <div id="vt05-ord-invoice-slot" class="qlcn-drawer-section"></div>

            ${state.cancelMode && canCancel ? `
                <section class="qlcn-reason-box" id="vt05-ord-cancel-box">
                    <label for="vt05-ord-cancel-reason">Lý do hủy đơn hàng (bắt buộc)</label>
                    <textarea id="vt05-ord-cancel-reason" maxlength="1000" placeholder="Nhập lý do hủy đơn (tối đa 1000 ký tự)..."></textarea>
                </section>
            ` : ''}
        `;

        // Check sales receipt eligibility asynchronously using existing BE gate
        if (!isPreview && typeof hienNutPhieuBanHang === 'function') {
            const invoiceSlot = document.getElementById('vt05-ord-invoice-slot');
            if (invoiceSlot) void hienNutPhieuBanHang(invoiceSlot, d.Ma_DH, 'qlcn-btn');
        }

        // Render footer buttons based on allowed VT05 operations
        const buttons = [];
        if (state.cancelMode && canCancel) {
            buttons.push(`<button type="button" class="qlcn-btn" data-ord-act="cancel-back">Quay lại</button>`);
            buttons.push(`<button type="button" class="qlcn-btn qlcn-btn-danger" data-ord-act="cancel-submit">Xác nhận hủy đơn</button>`);
        } else {
            if (canCancel) {
                buttons.push(`<button type="button" class="qlcn-btn qlcn-btn-danger" data-ord-act="cancel-open">Hủy đơn</button>`);
            }
            if (canConfirmDemo) {
                buttons.push(`<button type="button" class="qlcn-btn" data-ord-act="confirm-demo">Xác nhận TT demo</button>`);
            }
            if (canAccept) {
                buttons.push(`<button type="button" class="qlcn-btn qlcn-btn-primary" data-ord-act="accept">Tiếp nhận đơn</button>`);
            }
            if (canConfirmDelivery) {
                buttons.push(`<button type="button" class="qlcn-btn qlcn-btn-primary" data-ord-act="confirm-delivery">Xác nhận đã giao</button>`);
            }
        }

        if (buttons.length) {
            drawerFoot.hidden = false;
            drawerFoot.innerHTML = `<div class="${buttons.length === 2 ? 'qlcn-foot-equal' : 'qlcn-foot-stack'}">${buttons.join('')}</div>`;
        } else {
            drawerFoot.hidden = true;
            drawerFoot.innerHTML = '';
        }
    }

    async function openOrderDrawer(orderId, preserveCancelMode = false) {
        if (!orderId) return;
        state.selectedId = orderId;
        if (!preserveCancelMode) state.cancelMode = false;
        renderTable();

        drawer.hidden = false;
        drawerSub.textContent = 'Chi tiết đơn hàng';
        drawerTitle.textContent = orderId;
        drawerBody.innerHTML = '<p class="qlcn-empty">Đang tải chi tiết đơn hàng…</p>';
        drawerFoot.hidden = true;

        try {
            const pos = state.allOrders.some(o => o.Ma_DH === orderId && o.Kenh_Ban === 'POS');
            const action = source.admin?.preview || pos ? 'chi-tiet-van-hanh' : 'van-hanh-chi-tiet';
            const { data } = await P.api('api/don-hang.php?' + new URLSearchParams({ action, id: orderId }));
            if (state.selectedId !== orderId) return;
            state.detail = data;
            renderOrderDetailDrawer(data);
        } catch (err) {
            if (state.selectedId !== orderId) return;
            drawerBody.innerHTML = `<div class="qlcn-alert is-error" role="alert">${esc(err.message || 'Không thể tải chi tiết đơn hàng.')}</div>`;
            if (err.status === 401) P.profileError(err);
        }
    }

    function closeDrawer() {
        const prevId = state.selectedId;
        state.selectedId = null;
        state.detail = null;
        state.cancelMode = false;
        drawer.hidden = true;
        renderTable();
        if (prevId) {
            elTbody.querySelector(`[data-row-key="${CSS.escape(prevId)}"]`)?.focus({ preventScroll: true });
        }
    }

    async function runOrderMutation(fn) {
        if (state.busy || !state.detail) return;
        state.busy = true;
        drawerFoot.querySelectorAll('button').forEach(b => { b.disabled = true; });
        try {
            await fn(state.detail);
            state.cancelMode = false;
            await Promise.all([
                fetchAllBranchOrders(),
                openOrderDrawer(state.detail.Ma_DH),
            ]);
        } catch (err) {
            renderOrderDetailDrawer(state.detail, err.message || 'Không thể cập nhật trạng thái đơn hàng.');
            if (err.status === 401) P.profileError(err);
        } finally {
            state.busy = false;
        }
    }

    // Event bindings
    elPeriod.addEventListener('change', () => {
        state.period = elPeriod.value;
        state.page = 1;
        renderAll();
    });

    elKpis.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-kpi]');
        if (!btn) return;
        const key = btn.dataset.kpi || '';
        state.kpiGroup = state.kpiGroup === key ? '' : key;
        if (state.kpiGroup) {
            state.status = '';
            elStatus.value = '';
        }
        state.page = 1;
        renderAll();
    });

    elSearch.addEventListener('input', () => {
        state.search = elSearch.value;
        state.page = 1;
        renderTable();
    });

    elStatus.addEventListener('change', () => {
        state.status = elStatus.value;
        if (state.status) state.kpiGroup = '';
        state.page = 1;
        renderAll();
    });

    elChannel.addEventListener('change', () => {
        state.channel = elChannel.value;
        state.page = 1;
        renderTable();
    });

    elReset.addEventListener('click', () => {
        state.search = '';
        state.status = '';
        state.channel = '';
        state.kpiGroup = '';
        elSearch.value = '';
        elStatus.value = '';
        elChannel.value = '';
        state.page = 1;
        renderAll();
    });

    elPagination.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-page]');
        if (!btn || btn.disabled) return;
        state.page = Number(btn.dataset.page) || 1;
        renderTable();
    });

    elTbody.addEventListener('click', ev => {
        const row = ev.target.closest('tr[data-row-key]');
        if (!row) return;
        const id = row.dataset.rowKey;
        if (state.selectedId === id && !drawer.hidden) closeDrawer();
        else void openOrderDrawer(id);
    });

    elTbody.addEventListener('keydown', ev => {
        if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('tr[data-row-key]')) {
            ev.preventDefault();
            ev.target.click();
        }
    });

    drawerClose.addEventListener('click', closeDrawer);

    drawerBody.addEventListener('click', async ev => {
        const copyBtn = ev.target.closest('[data-copy]');
        if (!copyBtn) return;
        try {
            await navigator.clipboard.writeText(copyBtn.dataset.copy || '');
            const prev = copyBtn.textContent;
            copyBtn.textContent = 'Đã chép';
            setTimeout(() => { if (copyBtn.isConnected) copyBtn.textContent = prev; }, 1400);
        } catch {
            if (typeof notify === 'function') notify('Không thể sao chép tự động.');
        }
    });

    drawerFoot.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-ord-act]');
        if (!btn || !state.detail) return;
        const act = btn.dataset.ordAct;
        const id = state.detail.Ma_DH;

        if (act === 'cancel-open') {
            state.cancelMode = true;
            renderOrderDetailDrawer(state.detail);
            document.getElementById('vt05-ord-cancel-reason')?.focus();
            return;
        }
        if (act === 'cancel-back') {
            state.cancelMode = false;
            renderOrderDetailDrawer(state.detail);
            return;
        }
        if (act === 'cancel-submit') {
            const reasonEl = document.getElementById('vt05-ord-cancel-reason');
            const reason = String(reasonEl?.value || '').trim();
            if (!reason) {
                renderOrderDetailDrawer(state.detail, 'Vui lòng nhập lý do hủy đơn hợp lệ.');
                document.getElementById('vt05-ord-cancel-reason')?.focus();
                return;
            }
            void runOrderMutation(async () => {
                await P.api('api/don-hang.php?' + new URLSearchParams({ action: 'van-hanh-huy', id }), {
                    method: 'POST',
                    body: { reason },
                });
                if (typeof notify === 'function') notify(`Đã hủy đơn ${id}.`);
            });
            return;
        }
        if (act === 'accept') {
            void runOrderMutation(async () => {
                await P.api('api/don-hang.php?' + new URLSearchParams({ action: 'tiep-nhan', id }), {
                    method: 'POST',
                    body: {},
                });
                if (typeof notify === 'function') notify(`Đã tiếp nhận đơn ${id}.`);
            });
            return;
        }
        if (act === 'confirm-delivery') {
            void runOrderMutation(async () => {
                await P.api('api/don-hang.php?' + new URLSearchParams({ action: 'xac-nhan-giao-hang', id }), {
                    method: 'POST',
                    body: { da_nhan_du_hang: true },
                });
                if (typeof notify === 'function') notify(`Đã xác nhận giao thành công đơn ${id}.`);
            });
            return;
        }
        if (act === 'confirm-demo') {
            void runOrderMutation(async () => {
                await P.api('api/thanh-toan.php?' + new URLSearchParams({ action: 'xac-nhan-demo', id }), {
                    method: 'POST',
                    body: {},
                });
                if (typeof notify === 'function') notify(`Đã xác nhận thanh toán mô phỏng cho đơn ${id}.`);
            });
        }
    });

    document.addEventListener('keydown', ev => {
        if (ev.key === 'Escape' && !drawer.hidden) {
            if (state.cancelMode && state.detail) {
                state.cancelMode = false;
                renderOrderDetailDrawer(state.detail);
            } else {
                closeDrawer();
            }
        }
    });

    // Initial load (+ open ?id= if present in URL)
    renderAll();
    void fetchAllBranchOrders().then(() => {
        const initId = new URLSearchParams(location.search).get('id');
        if (initId) void openOrderDrawer(initId);
    });
})();
