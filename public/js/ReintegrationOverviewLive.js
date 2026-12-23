
'use strict';
// Existing HTTP contracts only. No StaffDemo/fixture/storage as business source.
(() => {
const get = async endpoint => (await P.api('api/' + endpoint)).data;

async function all(endpoint) {
    const rows = [];
    for (let page = 1; page <= 1000; page++) {
        const sep = endpoint.includes('?') ? '&' : '?';
        const response = await get(endpoint + sep + 'page=' + page + '&page_size=100');
        const items = Array.isArray(response?.items) ? response.items : [];
        rows.push(...items);
        if (!(response?.has_more || page < (response?.pagination?.total_pages || 1))) return rows;
    }
    throw Error('Danh sách vượt giới hạn tải.');
}

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

const backendLink = (route, label) => {
    const a = document.createElement('a');
    a.href = 'index.php?' + new URLSearchParams({ trang: route, backend: '1' });
    a.textContent = label;
    a.style.cssText = 'display:inline-block;padding:9px 12px;margin:0 8px 14px 0;border:1px solid #d6dce1;border-radius:4px;font-size:12px';
    return a;
};

async function warehouse() {
    const host = document.getElementById('warehouse-workspace');
    if (!host) return;

    const controls = document.createElement('div');
    controls.className = 'warehouse-load-state';
    controls.setAttribute('role', 'status');
    controls.textContent = 'Đang tải dữ liệu kho…';
    host.before(controls);

    try {
        const [stock, receipts, counts, ledger, capabilities] = await Promise.all([
            all('kho.php?phan_he=ton-kho&action=danh-sach'),
            all('kho.php?phan_he=nhap-kho&action=danh-sach'),
            all('kho.php?phan_he=kiem-ke&action=danh-sach'),
            all('kho.php?phan_he=bien-dong&action=danh-sach'),
            get('kho.php?phan_he=ton-kho&action=kha-nang')
        ]);

        const categories = new Map(
            capabilities.danh_muc.map(r => [r.Ma_DM_SP, r.Ten_DM_SP])
        );

        const units = new Map(
            stock.map(r => [r.Ma_SKU, r.Don_Vi_Tinh])
        );

        window.warehouseCapabilities = capabilities;

        window.warehouseServerWarnings = new Map(
            stock.map(r => [r.Ma_SKU, r.Canh_Bao])
        );

        window.warehouseOverviewLive = {
            live: true,
            inventory: stock.map(r => ({
                sku: r.Ma_SKU,
                name: r.Ten_SP,
                variant: r.Ten_Phan_Loai,
                actual: r.SL_Ton_Thuc_Te,
                reserved: r.SL_Giu_Cho,
                available: r.SL_Kha_Dung,
                minimum: r.Dinh_Muc_Ton_Toi_Thieu,
                unit: r.Don_Vi_Tinh,
                category: categories.get(r.Ma_DM_SP) || r.Ma_DM_SP
            })),
            documents: [],
            events: ledger.slice(0, 6).map(r => [
                r.Thoi_Diem_Phat_Sinh,
                r.Loai_Bien_Dong,
                r.Ma_SKU + ' · ' + r.Ma_Chung_Tu_Tham_Chieu
            ])
        };

        const details = await Promise.all(
            receipts.map(r => get(
                'kho.php?phan_he=nhap-kho&action=chi-tiet&id='
                + encodeURIComponent(r.Ma_PNH)
            ))
        );

        const countDetails = await Promise.all(
            counts.map(r => get(
                'kho.php?phan_he=kiem-ke&action=chi-tiet&id='
                + encodeURIComponent(r.Ma_PKK)
            ))
        );

        window.warehouseReceiptLive = {
            branch: source.admin.branchCode,
            warehouse: stock[0]?.Ma_Kho,
            suppliers: [...new Set(
                details.map(r => r.Nha_Cung_Cap).filter(Boolean)
            )].map(name => ({
                id: name,
                name,
                active: true
            })),
            assignments: {},
            receipts: details.map(r => ({
                id: r.Ma_PNH,
                supplier: r.Nha_Cung_Cap,
                created: r.Ngay_Tao,
                approved: r.Ngay_Nhap,
                creator: r.Ma_NV_Lap,
                creatorName: r.Ten_NV_Lap,
                status: r.Trang_Thai,
                branch: r.Ma_CN,
                warehouse: r.Ma_Kho,
                note: r.Ghi_Chu,
                lines: r.items.map(l => ({
                    sku: l.Ma_SKU,
                    name: l.Ten_SP,
                    variant: l.Ten_Phan_Loai,
                    quantity: l.So_Luong,
                    unit: units.get(l.Ma_SKU)
                }))
            }))
        };

        window.warehouseCountLive = countDetails.map(r => ({
            id: r.Ma_PKK,
            created: r.Ngay_Tao?.slice(0, 10).split('-').reverse().join('/'),
            time: r.Ngay_Tao?.slice(11, 16),
            creator: r.Ma_NV_Lap,
            status: r.Trang_Thai,
            lines: r.items.map(l => ({
                sku: l.Ma_SKU,
                name: l.Ten_SP,
                variant: l.Ten_Phan_Loai,
                unit: units.get(l.Ma_SKU),
                system: l.SL_He_Thong,
                count: l.Ly_Do == null ? null : l.SL_Thuc_Te,
                reason: l.Ly_Do
            }))
        }));

        window.warehouseOverviewLive.documents = [
            {
                title: 'Phiếu nhập kho',
                route: 'warehouse-inbound',
                state: 'Nháp',
                count: details.filter(r => r.Trang_Thai === 'Nháp').length,
                rows: details.filter(r => r.Trang_Thai === 'Nháp').map(r => [
                    r.Ma_PNH,
                    r.Nha_Cung_Cap || 'Chưa có nhà cung cấp',
                    r.items.length + ' mặt hàng'
                ])
            },
            {
                title: 'Phiếu kiểm kê',
                route: 'warehouse-stocktake',
                state: 'Nháp',
                count: counts.filter(r => r.Trang_Thai === 'Nháp').length,
                rows: counts.filter(r => r.Trang_Thai === 'Nháp').map(r => [
                    r.Ma_PKK,
                    r.Ghi_Chu || '',
                    r.Ngay_Tao
                ])
            }
        ];

        await mountWarehouse();

        window.dispatchEvent(new Event('warehouse-ready'));

        host.querySelectorAll('*').forEach(node => {
            if (
                node.childNodes.length === 1
                && node.firstChild.nodeType === Node.TEXT_NODE
                && node.textContent.includes('Ngày mẫu')
            ) {
                node.textContent = node.textContent.replace(
                    'Ngày mẫu',
                    'Cập nhật'
                );
            }
        });

        controls.remove();

    } catch (error) {
        const p = document.createElement('p');
        p.setAttribute('role', 'alert');
        p.textContent = 'Không tải được dữ liệu kho: ' + error.message;

        const retry = document.createElement('button');
        retry.type = 'button';
        retry.textContent = 'Thử lại';
        retry.onclick = () => location.reload();

        p.append(' ', retry);
        controls.append(p);

        // Mount the same tables, filters and draft editors with no business data.
        // A failed read must never remove the approved workspace or become a zero-stock snapshot.
        await mountWarehouse();
    }
}

let warehouseMounted = false;

async function mountWarehouse() {
    if (warehouseMounted) return;
    warehouseMounted = true;

    for (const name of [
        'WarehouseReceiptDraft',
        'WarehouseCountDraft',
        'WarehouseOverview',
        'WarehouseInventory',
        'WarehouseReceipts',
        'WarehouseCount'
    ]) {
        await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'js/Reintegration' + name + '.js';
            script.onload = resolve;
            script.onerror = () => reject(
                Error('Không tải được thành phần giao diện kho.')
            );
            document.body.append(script);
        });
    }
}

// ==================== VT05 BRANCH OVERVIEW ====================

function parseYmd(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    return { y, m, d };
}

function fmtYmd(y, m, d) {
    return new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
}

function addDays(ymd, delta) {
    const { y, m, d } = parseYmd(ymd);
    return fmtYmd(y, m, d + delta);
}

function dim(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function listDays(start, end) {
    const out = [];
    for (let d = start; d <= end; d = addDays(d, 1)) {
        out.push(d);
    }
    return out;
}

function periodRanges(period) {
    const today = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Ho_Chi_Minh',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());

    const { y, m, d } = parseYmd(today);

    let curStart = today;
    let curEnd = today;
    let prevStart = today;
    let prevEnd = today;

    if (period === 'today') {
        prevStart = prevEnd = addDays(today, -1);

    } else if (period === 'last7') {
        curStart = addDays(today, -6);
        curEnd = today;
        prevStart = addDays(today, -13);
        prevEnd = addDays(today, -7);

    } else if (period === 'previousMonth') {
        const py = m === 1 ? y - 1 : y;
        const pm = m === 1 ? 12 : m - 1;
        const p2y = pm === 1 ? py - 1 : py;
        const p2m = pm === 1 ? 12 : pm - 1;

        curStart = fmtYmd(py, pm, 1);
        curEnd = fmtYmd(py, pm, dim(py, pm));
        prevStart = fmtYmd(p2y, p2m, 1);
        prevEnd = fmtYmd(p2y, p2m, dim(p2y, p2m));

    } else {
        curStart = fmtYmd(y, m, 1);
        curEnd = today;

        const py = m === 1 ? y - 1 : y;
        const pm = m === 1 ? 12 : m - 1;

        prevStart = fmtYmd(py, pm, 1);
        prevEnd = fmtYmd(py, pm, Math.min(d, dim(py, pm)));
    }

    const shortStart = curStart.slice(8, 10)
        + '/' + curStart.slice(5, 7);

    const fullEnd = curEnd.slice(8, 10)
        + '/' + curEnd.slice(5, 7)
        + '/' + curEnd.slice(0, 4);

    return {
        today,
        curStart,
        curEnd,
        prevStart,
        prevEnd,
        rangeLabel: `${shortStart} – ${fullEnd} · So với kỳ trước`
    };
}

function trendHtml(cur, prev) {
    if (
        typeof cur !== 'number'
        || !Number.isFinite(cur)
        || typeof prev !== 'number'
        || !Number.isFinite(prev)
    ) {
        return '<span class="vt05-trend">—</span>';
    }

    const upSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>';

    const downSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>';

    if (prev === 0 && cur > 0) {
        return `<span class="vt05-trend is-up">${upSvg}Phát sinh mới</span>`;
    }

    if (cur === 0 && prev === 0) {
        return '<span class="vt05-trend">Không đổi</span>';
    }

    const pct = ((cur - prev) / prev) * 100;

    const text = (pct > 0 ? '+' : '')
        + new Intl.NumberFormat('vi-VN', {
            maximumFractionDigits: 1
        }).format(pct) + '%';

    if (pct > 0) {
        return `<span class="vt05-trend is-up">${upSvg}${esc(text)}</span>`;
    }

    if (pct < 0) {
        return `<span class="vt05-trend is-down">${downSvg}${esc(text)}</span>`;
    }

    return '<span class="vt05-trend">0%</span>';
}

function parseVnMs(dt) {
    if (!dt || typeof dt !== 'string') return NaN;
    return Date.parse(dt.replace(' ', 'T') + '+07:00');
}

function activeBookings(items, branchCode) {
    if (!Array.isArray(items)) return [];

    return items.filter(row => {
        if (branchCode && row.Ma_CN && row.Ma_CN !== branchCode) {
            return false;
        }

        if (['Đã Hủy', 'Từ Chối'].includes(row.Trang_Thai)) {
            return false;
        }

        if (
            row.Trang_Thai === 'Chờ Duyệt'
            && row.Trang_Thai_Giu === 'HET_HAN'
        ) {
            return false;
        }

        return true;
    });
}

function summarizeSvc(items, branchCode) {
    const valid = activeBookings(items, branchCode);

    let pets = 0;
    let groomingRev = 0;
    let boardingRev = 0;

    const dailyRev = new Map();

    for (const row of valid) {
        const petCount = Array.isArray(row.Thu_Cung)
            && row.Thu_Cung.length
            ? row.Thu_Cung.length
            : 1;

        pets += petCount;

        if (row.Hoa_Don?.Trang_Thai === 'Đã Phát Hành') {
            const inv = Number(row.Hoa_Don.Tong_Tien) || 0;

            const ymd = String(
                row.Gio_Giao || row.Ngay_Tao || ''
            ).slice(0, 10);

            if (ymd) {
                dailyRev.set(
                    ymd,
                    (dailyRev.get(ymd) || 0) + inv
                );
            }

            if (row.Hinh_Thuc === 'spa') {
                groomingRev += inv;
            } else if (row.Hinh_Thuc === 'luu-tru') {
                boardingRev += inv;
            } else if (row.Hinh_Thuc === 'ket-hop') {
                groomingRev += inv / 2;
                boardingRev += inv / 2;
            }
        }
    }

    return {
        valid,
        pets,
        groomingRev,
        boardingRev,
        totalSvcRev: groomingRev + boardingRev,
        dailyRev
    };
}

async function branch() {
    const root = document.getElementById('vt05-overview');
    if (!root) return;

    const branchCode = source.admin?.branchCode
        || source.reception?.branchCode
        || '';

    let revision = 0;
    let donutHandle = null;

    // Static / today operational data (independent of reporting period)
    let opsLoaded = false;

    async function loadTodayOps() {
        if (opsLoaded) return;

        const today = new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'Asia/Ho_Chi_Minh',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(new Date());

        const [
            stockLow,
            nhapSlips,
            haoHutSlips,
            kiemKeSlips,
            todayBookings,
            recentBookings,
            physical,
            staffAll
        ] = await Promise.all([
            all('kho.php?phan_he=ton-kho&action=danh-sach&tinh_trang=ton-thap').catch(() => []),
            all('kho.php?phan_he=nhap-kho&action=danh-sach').catch(() => []),
            all('kho.php?phan_he=hao-hut&action=danh-sach').catch(() => []),
            all('kho.php?phan_he=kiem-ke&action=danh-sach').catch(() => []),
            all('dich-vu-dat-lich.php?action=danh-sach&ngay=dich-vu&tu_ngay=' + today + '&den_ngay=' + today).catch(() => []),
            all('dich-vu-dat-lich.php?action=danh-sach&ngay=dich-vu&tu_ngay=' + addDays(today, -6) + '&den_ngay=' + today).catch(() => []),
            get('dich-vu-dat-lich.php?action=phong').catch(() => []),
            all('nhan-vien.php?action=danh-sach').catch(() => [])
        ]);

        opsLoaded = true;

        // 1. Cần xử lý counts

        const pendingReceipts = nhapSlips.filter(
            s => s.Trang_Thai === 'Chờ Duyệt'
        ).length + haoHutSlips.filter(
            s => s.Trang_Thai === 'Chờ Duyệt'
        ).length;

        const pendingCounts = kiemKeSlips.filter(
            s => s.Trang_Thai === 'Chờ Duyệt'
        ).length;

        const nowMs = Date.now();

        const lateCount = activeBookings(
            recentBookings,
            branchCode
        ).filter(r =>
            (
                r.Trang_Thai === 'Chờ Duyệt'
                || r.Trang_Thai === 'Đã Xác Nhận'
            )
            && parseVnMs(r.Gio_Giao) < nowMs
        ).length;

        const lowStockCount = new Set(
            stockLow.map(r => r.Ma_SKU)
        ).size;

        const setCount = (key, val) => {
            const el = root.querySelector(
                `[data-action-item="${key}"] .vt05-count`
            );

            if (el) {
                el.textContent = Number(val).toLocaleString('vi-VN');
            }
        };

        setCount('receipts', pendingReceipts);
        setCount('counts', pendingCounts);
        setCount('late', lateCount);
        setCount('stock', lowStockCount);

        // 2. Grooming hôm nay

        const todayGrooming = activeBookings(
            todayBookings,
            branchCode
        ).filter(r =>
            r.Hinh_Thuc === 'spa'
            || r.Hinh_Thuc === 'ket-hop'
        );

        let gDone = 0;
        let gActive = 0;
        let gPending = 0;

        for (const r of todayGrooming) {
            const c = Array.isArray(r.Thu_Cung)
                && r.Thu_Cung.length
                ? r.Thu_Cung.length
                : 1;

            if (r.Trang_Thai === 'Hoàn Thành') {
                gDone += c;
            } else if (r.Trang_Thai === 'Đang Thực Hiện') {
                gActive += c;
            } else {
                gPending += c;
            }
        }

        const gTotal = gDone + gActive + gPending;
        const groomNode = root.querySelector('[data-ops="grooming"]');

        if (groomNode) {
            groomNode.querySelector('.vt05-operation-value').innerHTML =
                `${gTotal.toLocaleString('vi-VN')} <small>lượt thú cưng</small>`;

            groomNode.querySelectorAll('dd').forEach((dd, i) => {
                dd.textContent = [
                    gDone,
                    gActive,
                    gPending
                ][i].toLocaleString('vi-VN');
            });

            const track = groomNode.querySelector('.vt05-track');
            track.replaceChildren();

            if (gTotal > 0) {
                [gDone, gActive, gPending].forEach((cnt, i) => {
                    if (!cnt) return;

                    const seg = document.createElement('span');
                    seg.style.width = (cnt / gTotal * 100) + '%';
                    seg.style.background = [
                        '#13847E',
                        '#255B98',
                        '#93C5FD'
                    ][i];

                    track.append(seg);
                });
            }
        }

        // 3. Phòng lưu trú

        const rooms = Array.isArray(physical)
            ? physical.filter(r => !branchCode || r.Ma_CN === branchCode)
            : [];

        const isOccupied = r => (r.Lich || []).some(v =>
            v.Trang_Thai === 'Đang Lưu Trú'
            && v.Nhan_Phong_Thuc_Te
            && !v.Tra_Phong_Thuc_Te
        );

        const occupied = rooms.filter(isOccupied).length;

        const cleaning = rooms.filter(r =>
            r.Trang_Thai === 'Đang Vệ Sinh'
            && !isOccupied(r)
        ).length;

        const ready = rooms.filter(r =>
            r.Trang_Thai === 'Sẵn Sàng'
            && !isOccupied(r)
        ).length;

        const roomNode = root.querySelector('[data-ops="rooms"]');

        if (roomNode) {
            const totalRooms = rooms.length;

            if (totalRooms > 0) {
                const pct = (100 * occupied / totalRooms).toLocaleString(
                    'vi-VN',
                    { maximumFractionDigits: 1 }
                );

                roomNode.querySelector('.vt05-operation-value').innerHTML =
                    `${pct}% <small>· ${occupied}/${totalRooms} phòng</small>`;

                roomNode.querySelectorAll('dd').forEach((dd, i) => {
                    dd.textContent = [
                        occupied,
                        ready,
                        cleaning
                    ][i].toLocaleString('vi-VN');
                });

                const track = roomNode.querySelector('.vt05-track');
                track.replaceChildren();

                [occupied, ready, cleaning].forEach((cnt, i) => {
                    if (!cnt) return;

                    const seg = document.createElement('span');
                    seg.style.width = (cnt / totalRooms * 100) + '%';
                    seg.style.background = [
                        '#8B5CF6',
                        '#34D399',
                        '#F59E0B'
                    ][i];

                    track.append(seg);
                });

            } else {
                roomNode.querySelector('.vt05-operation-value').innerHTML =
                    '0% <small>· 0 phòng</small>';

                roomNode.querySelectorAll('dd').forEach(dd => {
                    dd.textContent = '0';
                });
            }
        }

        // 4. Khối lượng nhân viên (VT03 chăm sóc của chi nhánh)

        const careStaff = staffAll.filter(s =>
            s.Ma_VT === 'VT03'
            && (!branchCode || s.Ma_CN === branchCode)
            && s.Trang_Thai_Lam_Viec === 'Đang Làm Việc'
        );

        const countsByStaff = new Map(
            careStaff.map(s => [s.Ma_NV, 0])
        );

        const candidates = activeBookings(
            todayBookings.length ? todayBookings : recentBookings,
            branchCode
        ).slice(0, 20);

        if (careStaff.length && candidates.length) {
            const details = await Promise.all(
                candidates.map(b => get(
                    'dich-vu-dat-lich.php?action=chi-tiet&id='
                    + encodeURIComponent(b.Ma_DL)
                ).catch(() => null))
            );

            for (const d of details) {
                if (!d) continue;

                for (const ct of d.Chi_Tiet || []) {
                    const nv = ct.Phan_Cong?.Ma_NV_Thuc_Hien;

                    if (nv && countsByStaff.has(nv)) {
                        countsByStaff.set(
                            nv,
                            countsByStaff.get(nv) + 1
                        );
                    }
                }

                for (const rm of d.Phong || []) {
                    const nv = rm.Phan_Cong?.Ma_NV_Thuc_Hien;

                    if (nv && countsByStaff.has(nv)) {
                        countsByStaff.set(
                            nv,
                            countsByStaff.get(nv) + 1
                        );
                    }
                }
            }
        }

        const workloadHost = root.querySelector('#vt05-workload-list');

        if (workloadHost) {
            if (!careStaff.length) {
                workloadHost.innerHTML =
                    '<p>Chưa có nhân viên chăm sóc đang hoạt động tại chi nhánh.</p>';

            } else {
                const rows = careStaff.map(s => ({
                    id: s.Ma_NV,
                    name: s.Ho_Ten,
                    count: countsByStaff.get(s.Ma_NV) || 0
                })).sort((a, b) =>
                    b.count - a.count
                    || a.name.localeCompare(b.name, 'vi')
                );

                const maxVal = Math.max(
                    1,
                    ...rows.map(r => r.count)
                );

                workloadHost.innerHTML = rows.map(r => `
                    <div class="vt05-workload-row">
                        <span class="vt05-workload-name" title="${esc(r.name)}">${esc(r.name)}</span>
                        <div class="vt05-workload-bar">
                            <span style="width:${r.count ? Math.max(6, r.count / maxVal * 100) : 0}%"></span>
                        </div>
                        <span class="vt05-workload-val">${r.count}</span>
                    </div>
                `).join('');
            }
        }
    }

    async function refresh() {
        const version = ++revision;
        root.dataset.state = 'LOADING';

        const period = root.querySelector('#vt05-period').value;
        const r = periodRanges(period);

        root.querySelector('#vt05-range').textContent = r.rangeLabel;

        try {
            const reportQ = (tu, den) =>
                'bao-cao.php?' + new URLSearchParams({
                    action: 'tong-quan-chi-nhanh',
                    tu_ngay: tu,
                    den_ngay: den,
                    ...(branchCode ? { ma_cn: branchCode } : {})
                });

            const svcQ = (tu, den) =>
                'dich-vu-dat-lich.php?' + new URLSearchParams({
                    action: 'danh-sach',
                    ngay: 'dich-vu',
                    tu_ngay: tu,
                    den_ngay: den,
                    ...(branchCode ? { ma_cn: branchCode } : {})
                });

            const [
                curReport,
                prevReport,
                curBookings,
                prevBookings
            ] = await Promise.all([
                get(reportQ(r.curStart, r.curEnd)),
                get(reportQ(r.prevStart, r.prevEnd)),
                all(svcQ(r.curStart, r.curEnd)).catch(() => []),
                all(svcQ(r.prevStart, r.prevEnd)).catch(() => []),
                loadTodayOps()
            ]);

            if (version !== revision) return;

            const curBan = curReport.ban_hang?.tong || {};
            const prevBan = prevReport.ban_hang?.tong || {};

            const curSvc = summarizeSvc(curBookings, branchCode);
            const prevSvc = summarizeSvc(prevBookings, branchCode);

            const curGoodsRev = Number(curBan.doanh_so_truoc_hoan) || 0;
            const prevGoodsRev = Number(prevBan.doanh_so_truoc_hoan) || 0;

            const curTotalRev = curGoodsRev + curSvc.totalSvcRev;
            const prevTotalRev = prevGoodsRev + prevSvc.totalSvcRev;

            const curGoodsProfit = curBan.lai_gop_hang_truoc_hoan != null
                ? Number(curBan.lai_gop_hang_truoc_hoan)
                : null;

            const prevGoodsProfit = prevBan.lai_gop_hang_truoc_hoan != null
                ? Number(prevBan.lai_gop_hang_truoc_hoan)
                : null;

            const curTotalProfit = curGoodsProfit !== null
                ? curGoodsProfit + curSvc.totalSvcRev
                : null;

            const prevTotalProfit = prevGoodsProfit !== null
                ? prevGoodsProfit + prevSvc.totalSvcRev
                : null;

            const curOrders = Number(curBan.so_don_hoan_thanh) || 0;
            const prevOrders = Number(prevBan.so_don_hoan_thanh) || 0;

            const fmtMil = v => v === null
                ? '—'
                : new Intl.NumberFormat('vi-VN', {
                    maximumFractionDigits: 1
                }).format(v / 1e6);

            const setKpi = (key, valStr, unit, curVal, prevVal) => {
                const card = root.querySelector(`[data-kpi="${key}"]`);
                if (!card) return;

                card.querySelector('.vt05-value').innerHTML =
                    `${esc(valStr)}${unit ? ` <small>${esc(unit)}</small>` : ''}`;

                card.querySelector('.vt05-kpi-delta').innerHTML =
                    trendHtml(curVal, prevVal);
            };

            setKpi(
                'revenue',
                fmtMil(curTotalRev),
                'tr.',
                curTotalRev,
                prevTotalRev
            );

            setKpi(
                'profit',
                fmtMil(curTotalProfit),
                'tr.',
                curTotalProfit,
                prevTotalProfit
            );

            setKpi(
                'orders',
                curOrders.toLocaleString('vi-VN'),
                '',
                curOrders,
                prevOrders
            );

            setKpi(
                'pets',
                curSvc.pets.toLocaleString('vi-VN'),
                '',
                curSvc.pets,
                prevSvc.pets
            );

            // Cumulative daily revenue line chart

            const curDays = listDays(r.curStart, r.curEnd);
            const prevDays = listDays(r.prevStart, r.prevEnd);

            const curDailyMap = new Map(
                (curReport.ban_hang?.theo_ngay || []).map(x => [
                    x.Ngay,
                    Number(x.doanh_so_truoc_hoan) || 0
                ])
            );

            const prevDailyMap = new Map(
                (prevReport.ban_hang?.theo_ngay || []).map(x => [
                    x.Ngay,
                    Number(x.doanh_so_truoc_hoan) || 0
                ])
            );

            let accCur = 0;
            let accPrev = 0;

            const points = curDays.map((ymd, idx) => {
                accCur += (curDailyMap.get(ymd) || 0)
                    + (curSvc.dailyRev.get(ymd) || 0);

                const pYmd = prevDays[idx];

                if (pYmd) {
                    accPrev += (prevDailyMap.get(pYmd) || 0)
                        + (prevSvc.dailyRev.get(pYmd) || 0);
                }

                return {
                    label: ymd.slice(8, 10) + '/' + ymd.slice(5, 7),
                    current: accCur,
                    previous: pYmd ? accPrev : null
                };
            });

            if (window.BranchAnalytics) {
                window.BranchAnalytics.line(
                    root.querySelector('#vt05-line'),
                    points
                );

                if (donutHandle) {
                    donutHandle.destroy();
                }

                donutHandle = window.BranchAnalytics.donut(root, [
                    {
                        key: 'blue',
                        label: 'Sản phẩm',
                        value: curGoodsRev
                    },
                    {
                        key: 'mint',
                        label: 'Grooming',
                        value: curSvc.groomingRev
                    },
                    {
                        key: 'violet',
                        label: 'Lưu trú',
                        value: curSvc.boardingRev
                    }
                ]);
            }

            root.dataset.state = 'READY';

            const st = root.querySelector('.vt05-status');
            if (st) st.hidden = true;

        } catch (error) {
            if (version !== revision) return;

            root.dataset.state = 'ERROR';

            const st = root.querySelector('.vt05-status');

            if (st) {
                st.hidden = false;
                st.textContent =
                    'Không tải được dữ liệu tổng quan: ' + error.message;
            }
        }
    }

    root.querySelector('#vt05-period').addEventListener(
        'change',
        refresh
    );

    await refresh();
}

if (source.admin?.preview) {
    mountWarehouse();
} else {
    warehouse();
    branch();
}

})();
