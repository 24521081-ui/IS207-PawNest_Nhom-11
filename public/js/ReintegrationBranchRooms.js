'use strict';
/* VT05 Quản lý phòng lưu trú — nối dữ liệu thật từ api/phong.php, api/loai-phong.php, api/bang-gia-luu-tru.php & api/dich-vu-dat-lich.php */
window.BranchRooms = (() => {
    const mounts = new WeakMap(), zone = 'Asia/Ho_Chi_Minh';
    const labels = { occupied: 'Đang sử dụng', ready: 'Sẵn sàng', cleaning: 'Đang vệ sinh', maintenance: 'Bảo trì', inactive: 'Ngừng hoạt động' };
    const kpis = { '': 'Tổng số phòng', occupied: 'Đang sử dụng', ready: 'Sẵn sàng', unavailable: 'Không khả dụng' };
    const dbToState = { 'Sẵn Sàng': 'ready', 'Đang Vệ Sinh': 'cleaning', 'Bảo Trì': 'maintenance', 'Ngừng Hoạt Động': 'inactive' };
    const transitions = {
        'Sẵn Sàng': ['Đang Vệ Sinh', 'Bảo Trì', 'Ngừng Hoạt Động'],
        'Đang Vệ Sinh': ['Sẵn Sàng', 'Bảo Trì', 'Ngừng Hoạt Động'],
        'Bảo Trì': ['Sẵn Sàng', 'Ngừng Hoạt Động'],
        'Ngừng Hoạt Động': ['Sẵn Sàng']
    };
    const unavailable = r => ['cleaning', 'maintenance', 'inactive'].includes(r.state);
    const normalize = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLocaleLowerCase('vi');
    const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const parseVn = v => {
        if (!v) return NaN;
        const s = String(v).trim().replace(' ', 'T');
        return Date.parse(/(?:Z|[+-]\d\d:\d\d)$/.test(s) ? s : s + '+07:00');
    };
    const stamp = v => {
        const ms = parseVn(v);
        if (!Number.isFinite(ms)) return '—';
        const d = new Date(ms);
        return new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d)
            + ' · ' + new Intl.DateTimeFormat('en-GB', { timeZone: zone, day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
    };
    const moneyFmt = v => {
        const n = Number(v);
        return Number.isFinite(n) && n > 0 ? Math.round(n).toLocaleString('vi-VN') + ' ₫' : null;
    };
    const message = t => `<p class="rm-empty" role="status">${e(t)}</p>`;
    const field = (k, v) => `<div><dt>${e(k)}</dt><dd>${e(v ?? '—')}</dd></div>`;

    function tierIconSvg(name) {
        const low = normalize(name);
        if (low.includes('suite') || low.includes('vip')) {
            return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 18h18M4 15l2-8 6 4 6-4 2 8H4z"/></svg>';
        }
        if (low.includes('nest') || low.includes('standard')) {
            return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9z"/><path d="M9 21v-7h6v7"/></svg>';
        }
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="8" width="18" height="11" rx="2"/><path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2M3 14h18"/></svg>';
    }

    function roomPhotoPlaceholderHtml(label) {
        return `<div class="rm-photo-placeholder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 16-5-5-6 6-2-2-5 5"/></svg><span>${e(label)}</span></div>`;
    }

    function roomPhotoCard(t) {
        const label = 'Ảnh phòng ' + (t.name || '');
        const imgSrc = typeof t.image === 'string' ? t.image.trim() : '';
        if (!imgSrc) {
            return `<div class="rm-photo-box" data-room-label="${e(label)}">${roomPhotoPlaceholderHtml(label)}</div>`;
        }
        return `<div class="rm-photo-box" data-room-label="${e(label)}"><img src="${e(imgSrc)}" alt="${e(label)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'rm-photo-placeholder',innerHTML:'<svg viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'1.5\\' aria-hidden=\\'true\\'><rect x=\\'3\\' y=\\'5\\' width=\\'18\\' height=\\'14\\' rx=\\'2\\'/><circle cx=\\'8.5\\' cy=\\'10\\' r=\\'1.5\\'/><path d=\\'m21 16-5-5-6 6-2-2-5 5\\'/></svg><span>'+this.alt+'</span>'}))"></div>`;
    }

    function typeSummaryCard(t) {
        const cap = t.capacity ? `Tối đa ${t.capacity} bé` : null;
        const sp = t.species ? (t.species === 'Cả Hai' ? 'Chó & Mèo' : t.species) : null;
        const w1 = t.maxWeight ? `≤ ${t.maxWeight} kg/bé` : null;
        const wAll = t.maxTotalWeight ? `Tổng ≤ ${t.maxTotalWeight} kg` : null;
        const priceParts = [];
        if (t.price1h) priceParts.push(`${moneyFmt(t.price1h)}/giờ`);
        if (t.price24h) priceParts.push(`${moneyFmt(t.price24h)}/ngày`);
        const priceLine = priceParts.length ? priceParts.join(' · ') : (t.minPrice ? `Từ ${moneyFmt(t.minPrice)}` : 'Chưa có bảng giá');

        return `<div class="rm-type-card">
            <div class="rm-type-head"><span class="rm-type-icon">${tierIconSvg(t.name)}</span><span>${e(t.name)}</span></div>
            <div class="rm-type-meta">
                ${cap || sp ? `<span>${e([cap, sp].filter(Boolean).join(' · '))}</span>` : ''}
                ${w1 || wAll ? `<span>${e([w1, wAll].filter(Boolean).join(' · '))}</span>` : '<span>Không giới hạn cân nặng</span>'}
            </div>
            <div class="rm-type-price">${e(priceLine)}</div>
        </div>`;
    }

    function buildLiveSnapshot(branchCode, phongList, loaiList, giaList, lichPhongList) {
        const pricesByType = new Map();
        for (const g of giaList) {
            if (!pricesByType.has(g.Ma_Loai_Phong)) pricesByType.set(g.Ma_Loai_Phong, []);
            pricesByType.get(g.Ma_Loai_Phong).push(g);
        }

        const lichByRoom = new Map();
        for (const r of lichPhongList) {
            lichByRoom.set(r.Ma_Phong, Array.isArray(r.Lich) ? r.Lich : []);
        }

        const typeIdsInBranch = new Set(phongList.map(r => r.Ma_Loai_Phong));
        const types = loaiList.filter(l => typeIdsInBranch.has(l.Ma_Loai_Phong)).map(l => {
            const pList = pricesByType.get(l.Ma_Loai_Phong) || [];
            const p1 = pList.find(x => Number(x.So_Gio) === 1);
            const p24 = pList.find(x => Number(x.So_Gio) === 24);
            const minPrice = pList.length ? Math.min(...pList.map(x => Number(x.Don_Gia || 0)).filter(x => x > 0)) : null;
            return {
                id: l.Ma_Loai_Phong,
                name: l.Ten_Loai_Phong,
                image: l.Duong_Dan_Anh || l.Hinh_Anh || l.Anh || null,
                species: l.Loai_TC_Tiep_Nhan,
                capacity: l.Suc_Chua_Toi_Da,
                maxWeight: l.Can_Nang_Toi_Da_Kg,
                maxTotalWeight: l.Tong_Can_Nang_Toi_Da,
                description: l.Mo_Ta,
                price1h: p1?.Don_Gia || null,
                price24h: p24?.Don_Gia || null,
                minPrice: Number.isFinite(minPrice) ? minPrice : null
            };
        });

        const rooms = phongList.map(p => {
            const lich = lichByRoom.get(p.Ma_Phong) || [];
            const activeStay = lich.find(v => v.Trang_Thai === 'Đang Lưu Trú' || (v.Nhan_Phong_Thuc_Te && !v.Tra_Phong_Thuc_Te)) || null;
            const upcoming = lich.filter(v => v.Trang_Thai === 'Đã Giữ Chỗ' && !v.Nhan_Phong_Thuc_Te).sort((a, b) => String(a.Nhan_Phong_Du_Kien).localeCompare(String(b.Nhan_Phong_Du_Kien)))[0] || null;
            const physState = dbToState[p.Trang_Thai] || 'unknown';
            const state = activeStay ? 'occupied' : physState;
            return {
                id: p.Ma_Phong,
                name: p.Ten_Phong,
                area: p.Khu_Vuc,
                branch: p.Ma_CN,
                typeId: p.Ma_Loai_Phong,
                dbState: p.Trang_Thai,
                state,
                current: activeStay ? {
                    id: activeStay.Ma_DL,
                    petsText: activeStay.Thu_Cung || 'Thú cưng',
                    expectedStart: activeStay.Nhan_Phong_Du_Kien,
                    actualStart: activeStay.Nhan_Phong_Thuc_Te,
                    expectedEnd: activeStay.Tra_Phong_Du_Kien,
                    staff: activeStay.Ho_Ten || null,
                    status: activeStay.Trang_Thai
                } : null,
                next: upcoming ? {
                    id: upcoming.Ma_DL,
                    petsText: upcoming.Thu_Cung || 'Thú cưng',
                    expectedStart: upcoming.Nhan_Phong_Du_Kien,
                    expectedEnd: upcoming.Tra_Phong_Du_Kien,
                    staff: upcoming.Ho_Ten || null
                } : null
            };
        });

        return { branch: branchCode, types, rooms };
    }

    function mount(root, { snapshot = null, now = () => new Date(), loadState = null } = {}) {
        mounts.get(root)?.destroy();
        const controller = new AbortController(), signal = controller.signal;
        const branchCode = (typeof source !== 'undefined' && (source.admin?.branchCode || source.reception?.branchCode)) || '';
        const isLive = !snapshot && !(typeof source !== 'undefined' && source.admin?.preview);

        let data = snapshot, failed = false, selected = null, filter = '', popover = false, query = '';
        let sourceState = loadState || (isLive ? 'loading' : 'unconnected');
        let loading = sourceState === 'loading';
        let panelAlert = '';
        let lastError = '';

        const room = () => data?.rooms.find(r => r.id === selected);
        const cardStamp = v => {
            const ms = parseVn(v);
            if (!Number.isFinite(ms)) return '';
            const d = new Date(ms);
            const parts = new Intl.DateTimeFormat('en-GB', { timeZone: zone, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
            const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
            const nowParts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: zone, day: '2-digit', month: '2-digit' }).formatToParts(now()).map(p => [p.type, p.value]));
            if (map.day === nowParts.day && map.month === nowParts.month) return `${map.hour}:${map.minute}`;
            return `${map.day}/${map.month}`;
        };
        const matches = r => !filter || (filter === 'unavailable' ? unavailable(r) : r.state === filter);
        const searchable = r => normalize([r.id, r.name, r.area, data.types.find(t => t.id === r.typeId)?.name, r.current?.petsText].join(' ')).includes(normalize(query));
        const visible = () => data ? data.rooms.filter(r => matches(r) && searchable(r)) : [];
        const count = key => !data ? '—' : key === '' ? data.rooms.length : data.rooms.filter(r => key === 'unavailable' ? unavailable(r) : r.state === key).length;
        const context = r => {
            if (r.state === 'occupied' && r.current) {
                const endStr = cardStamp(r.current.expectedEnd);
                return [r.current.petsText, endStr].filter(Boolean).join(' · ');
            }
            if (r.state === 'ready' && r.next) {
                const startStr = cardStamp(r.next.expectedStart);
                return startStr ? 'Nhận ' + startStr : '';
            }
            if (r.state === 'cleaning' && r.cleaningSince) {
                const since = cardStamp(r.cleaningSince);
                return since ? 'Từ ' + since : '';
            }
            if (r.state === 'maintenance' && r.maintenanceReason) {
                return String(r.maintenanceReason);
            }
            return '';
        };
        const overdue = r => r.state === 'occupied' && r.current && Number.isFinite(parseVn(r.current.expectedEnd)) && parseVn(r.current.expectedEnd) < now().getTime();
        const status = r => `<span class="rm-status rm-${e(r.state)}">${e(labels[r.state] || r.dbState || 'Chưa rõ')}</span>`;

        async function loadLive() {
            if (!isLive) return;
            loading = true; sourceState = 'loading'; failed = false;
            render();
            try {
                const [phongRes, loaiRes, giaRes, lichRes] = await Promise.all([
                    P.api('api/phong.php?action=danh-sach'),
                    P.api('api/loai-phong.php?action=danh-sach'),
                    P.api('api/bang-gia-luu-tru.php?action=danh-sach&dang_hoat_dong=1'),
                    P.api('api/dich-vu-dat-lich.php?action=phong')
                ]);
                data = buildLiveSnapshot(branchCode, phongRes.data || [], loaiRes.data || [], giaRes.data || [], lichRes.data || []);
                sourceState = 'ready';
                loading = false;
            } catch (err) {
                lastError = err.message;
                failed = true;
                sourceState = err.status === 403 ? 'forbidden' : err.status === 401 ? 'expired' : 'error';
                loading = false;
            }
            render();
        }

        function mainDetails(r) {
            const typeObj = data.types.find(t => t.id === r.typeId);
            const infoDl = `<dl>${field('Mã phòng', r.id)}${field('Khu vực', r.area)}${field('Hạng phòng', typeObj?.name)}${field('Trạng thái vật lý', r.dbState)}</dl>`;
            let stayHtml = '';
            if (r.state === 'occupied' && r.current) {
                stayHtml = `<h3>Thú cưng đang lưu trú</h3><dl>${field('Mã lịch đặt', r.current.id)}${field('Thú cưng', r.current.petsText)}${field('Nhận phòng dự kiến', stamp(r.current.expectedStart))}${field('Nhận phòng thực tế', stamp(r.current.actualStart))}${field('Trả phòng dự kiến', stamp(r.current.expectedEnd))}${field('Nhân viên chăm sóc', r.current.staff || 'Chưa phân công')}</dl>${overdue(r) ? '<p class="rm-exception">Quá giờ trả phòng dự kiến</p>' : ''}`;
            } else if (r.next) {
                stayHtml = `<h3>Lượt đặt tiếp theo</h3><dl>${field('Mã lịch đặt', r.next.id)}${field('Thú cưng', r.next.petsText)}${field('Nhận phòng dự kiến', stamp(r.next.expectedStart))}${field('Trả phòng dự kiến', stamp(r.next.expectedEnd))}</dl>`;
            } else {
                stayHtml = '<h3>Lượt lưu trú</h3>' + message('Hiện chưa có thú cưng lưu trú hoặc lịch giữ chỗ sắp tới.');
            }

            const allowedNext = transitions[r.dbState] || [];
            const allStatuses = ['Sẵn Sàng', 'Đang Vệ Sinh', 'Bảo Trì', 'Ngừng Hoạt Động'];
            const statusBox = `<div class="rm-status-box"><h3>Cập nhật trạng thái phòng</h3>${panelAlert}${r.state === 'occupied' ? '<p class="rm-empty" style="padding:4px 0">Phòng đang có thú cưng lưu trú — không thể đổi trạng thái vật lý.</p>' : `<div class="rm-status-actions">${allStatuses.map(st => {
                const isCurr = r.dbState === st;
                const canClick = !isCurr && allowedNext.includes(st);
                return `<button type="button" class="rm-status-btn ${isCurr ? 'is-current' : ''}" data-set-status="${e(st)}" ${isCurr || !canClick ? 'disabled' : ''}>${e(st)}</button>`;
            }).join('')}</div>`}</div>`;

            return (typeObj ? typeSummaryCard(typeObj) : '') + `<div style="margin-top:14px">${infoDl}</div>` + stayHtml + statusBox;
        }

        function panel() {
            const r = room();
            if (!r) return '';
            const typeName = data.types.find(t => t.id === r.typeId)?.name || '';
            return `<aside id="rm-room-panel" class="rm-panel" aria-label="Chi tiết phòng ${e(r.name || r.id)}"><header><div><h2>${e(r.name || r.id)}</h2><p>${e(typeName)}${r.area ? ' · Khu ' + e(r.area) : ''}</p>${status(r)}</div><button type="button" data-close aria-label="Đóng chi tiết phòng">×</button></header><div class="rm-panel-content">${mainDetails(r)}</div></aside>`;
        }

        function groups() {
            const rooms = visible();
            if (!rooms.length) return message(data.rooms.length ? 'Không có phòng phù hợp với bộ lọc.' : 'Chi nhánh chưa có dữ liệu phòng.');
            return data.types.map(t => {
                const list = rooms.filter(r => r.typeId === t.id);
                if (!list.length) return '';
                return `<section class="rm-group"><h3>${e(t.name)} <small>· ${data.rooms.filter(r => r.typeId === t.id).length} phòng</small></h3><div class="rm-group-layout">${roomPhotoCard(t)}<div class="rm-grid">${list.map(r => `<button type="button" class="rm-tile" data-room="${e(r.id)}" aria-pressed="${selected === r.id}" aria-controls="rm-room-panel"><strong>${e(r.name || r.id)}</strong>${status(r)}<small title="${e(context(r))}">${e(context(r)) || '&nbsp;'}</small></button>`).join('')}</div></div></section>`;
            }).join('');
        }

        function render({ focus = null } = {}) {
            const active = root.contains(document.activeElement) ? document.activeElement : null;
            if (!focus && active?.matches('input[type=search]')) focus = 'input[type=search]';
            const hadPanel = !!root.querySelector('.rm-panel');
            const scroll = root.querySelector('.rm-viewport'), left = scroll?.scrollLeft || 0, top = scroll?.scrollTop || 0;
            const panelTop = root.querySelector('.rm-panel-content')?.scrollTop || 0;
            const sourceMessage = failed ? (lastError || 'Không tải được dữ liệu phòng.') : ({ loading: 'Đang tải phòng lưu trú…', forbidden: 'Bạn không có quyền truy cập dữ liệu phòng.', expired: 'Phiên đăng nhập đã hết hạn.', unconnected: 'Chưa kết nối dữ liệu phòng.' }[sourceState] || 'Chưa kết nối dữ liệu phòng.');

            root.innerHTML = `<div class="rm-counts" aria-label="Trạng thái phòng">${Object.entries(kpis).map(([key, label]) => {
                const isActive = key !== '' && filter === key;
                return `<button type="button" data-filter="${key}" class="${isActive ? 'is-active-filter' : ''}" aria-pressed="${isActive}"><span>${label}</span><div><strong>${count(key)}</strong><small>${key ? '/ ' + (data ? data.rooms.length : '—') + ' ' : ''}phòng</small></div></button>`;
            }).join('')}</div><header class="rm-toolbar"><h2>Danh sách phòng</h2><label class="rm-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input type="search" aria-label="Tìm phòng" placeholder="Tìm phòng, khu, thú cưng…" value="${e(query)}"></label><button type="button" data-popover aria-label="Lọc trạng thái phòng" aria-expanded="${popover}" aria-controls="rm-filter-menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 6h16M7 12h10m-7 6h4"/></svg>${filter ? '<span class="rm-filter-dot"></span>' : ''}</button><div id="rm-filter-menu" class="rm-popover" ${popover ? '' : 'hidden'} role="group" aria-label="Trạng thái phòng">${Object.entries({ '': 'Tất cả trạng thái', ...labels, unavailable: 'Không khả dụng' }).map(([key, label]) => `<button type="button" data-choice="${key}" aria-pressed="${filter === key}">${label}<span>${filter === key ? '✓' : ''}</span></button>`).join('')}</div></header>${filter ? `<div class="rm-active-filter"><button type="button" data-choice="">Đang lọc: ${e(labels[filter] || kpis[filter])} ×</button></div>` : ''}<div class="rm-viewport ${selected ? 'rm-with-panel' : ''}"><div class="rm-canvas">${data ? groups() : message(sourceMessage)}</div></div><footer class="rm-footer" aria-live="polite"><span>${data ? visible().length + '/' + data.rooms.length : '—/—'} phòng</span><div>${Object.entries(labels).map(([key, label]) => `<button type="button" class="rm-legend-btn" data-filter="${key}" aria-pressed="${filter === key}"><i class="rm-${key}" aria-hidden="true"></i>${label}</button>`).join('')}</div></footer>${panel()}`;

            if (loading) root.querySelector('.rm-canvas').innerHTML = message('Đang tải phòng lưu trú…');
            root.setAttribute('aria-busy', String(loading));
            if (!hadPanel) root.querySelector('.rm-panel')?.classList.add('rm-enter');
            root.querySelector('.rm-viewport')?.scrollTo(left, top);
            const content = root.querySelector('.rm-panel-content');
            if (content) content.scrollTop = panelTop;
            if (focus) root.querySelector(focus)?.focus({ preventScroll: true });
        }

        function close() { const id = selected; selected = null; panelAlert = ''; render({ focus: `[data-room="${CSS.escape(id || '')}"]` }); }

        root.addEventListener('click', async event => {
            const b = event.target.closest('button');
            if (!b || !root.contains(b)) return;
            if (b.hasAttribute('data-filter') || b.hasAttribute('data-choice')) {
                const isFilter = b.hasAttribute('data-filter');
                const key = isFilter ? b.dataset.filter : b.dataset.choice;
                filter = (isFilter && filter === key) ? '' : key;
                popover = false;
                if (selected && filter && !matches(room())) { selected = null; panelAlert = ''; }
                render();
            } else if (b.hasAttribute('data-popover')) {
                popover = !popover;
                render({ focus: popover ? '[data-choice][aria-pressed="true"]' : '[data-popover]' });
            } else if (b.hasAttribute('data-room')) {
                if (selected === b.dataset.room) { close(); return; }
                selected = b.dataset.room;
                panelAlert = '';
                render();
                root.querySelector(`[data-room="${CSS.escape(selected)}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                root.querySelector('[data-close]')?.focus({ preventScroll: true });
            } else if (b.hasAttribute('data-close')) {
                close();
            } else if (b.hasAttribute('data-set-status')) {
                const r = room();
                if (!r) return;
                const nextStatus = b.dataset.setStatus;
                b.disabled = true;
                panelAlert = '';
                try {
                    await P.api('api/phong.php?action=cap-nhat-trang-thai', {
                        method: 'POST',
                        body: { Ma_Phong: r.id, Trang_Thai: nextStatus }
                    });
                    panelAlert = `<div class="rm-alert success">Đã cập nhật trạng thái phòng sang "${e(nextStatus)}".</div>`;
                    await loadLive();
                } catch (err) {
                    panelAlert = `<div class="rm-alert error">${e(err.message)}</div>`;
                    render();
                }
            }
        }, { signal });

        root.addEventListener('input', event => {
            if (event.target.matches('input[type=search]')) {
                query = event.target.value;
                if (selected && !searchable(room())) { selected = null; panelAlert = ''; }
                render();
                root.querySelector('input[type=search]')?.focus({ preventScroll: true });
            }
        }, { signal });
        document.addEventListener('click', event => { if (popover && !event.target.closest('.rm-toolbar')) { popover = false; render(); } }, { signal });
        document.addEventListener('keydown', event => { if (event.key === 'Escape') { if (popover) { popover = false; render({ focus: '[data-popover]' }); } else if (selected) close(); } }, { signal });

        render();
        if (isLive) loadLive();

        const api = {
            update(value, { state = 'ready' } = {}) { sourceState = state; loading = state === 'loading'; data = value; render(); },
            destroy() { controller.abort(); root.replaceChildren(); mounts.delete(root); }
        };
        mounts.set(root, api);
        return api;
    }

    document.addEventListener('DOMContentLoaded', () => { const root = document.getElementById('branch-rooms'); if (root) mount(root); }, { once: true });
    return { mount };
})();
