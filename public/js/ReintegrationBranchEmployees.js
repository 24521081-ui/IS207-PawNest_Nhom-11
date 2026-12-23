'use strict';
/* VT05 Quản lý nhân viên (3 tab: Danh sách, Lịch ca, Kết quả làm việc) — nối dữ liệu thật từ api/nhan-vien.php & api/dich-vu-dat-lich.php */
(() => {
    const roles = { VT03: 'Chăm sóc', VT02: 'Lễ tân', VT04: 'Nhân viên kho' };
    const columns = {
        VT03: [['grooming', 'Grooming'], ['boarding', 'Lưu trú'], ['cleaning', 'Vệ sinh'], ['onTime', 'Đúng giờ']],
        VT02: [['appointments', 'Lịch hẹn đã xử lý'], ['intake', 'Tiếp nhận'], ['handover', 'Bàn giao'], ['invoices', 'Hóa đơn']],
        VT04: [['receipts', 'Phiếu nhập đã lập'], ['counts', 'Phiếu kiểm kê đã lập'], ['approved', 'Chứng từ được duyệt'], ['rejected', 'Chứng từ bị từ chối']]
    };
    const issues = {
        late: ['Công việc hoàn thành trễ', 'Đã hoàn tất nhưng vượt giờ dự kiến'],
        overdue: ['Công việc quá hạn', 'Chưa hoàn thành và đã qua giờ dự kiến'],
        loss: ['Hao hụt vật tư', 'CSDL chưa lưu định mức thực tế theo NV']
    };
    const HOURS = Array.from({ length: 13 }, (_, i) => i + 8); // 8h..20h
    const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const normalize = value => String(value ?? '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
    const number = value => value === null || value === undefined ? '—' : typeof value === 'number' ? value.toLocaleString('vi-VN') : e(value);
    const moneyFmt = value => value === null || value === undefined ? '—' : Math.round(Number(value)).toLocaleString('vi-VN') + ' ₫';
    const localIso = d => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
    const date = value => value ? String(value).slice(0, 10).split('-').reverse().join('/') : '—';
    const dtLabel = value => value ? `${date(value)} ${String(value).slice(11, 16)}` : '—';
    const addDays = (value, days) => { const d = new Date(value + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
    const weekStart = value => { const d = new Date(value + 'T12:00:00Z'); return addDays(value, -((d.getUTCDay() + 6) % 7)); };
    const parseVnDt = str => {
        if (!str) return NaN;
        const clean = String(str).trim().replace(' ', 'T');
        return Date.parse(/(?:Z|[+-]\d\d:\d\d)$/.test(clean) ? clean : clean + '+07:00');
    };
    const section = (title, body) => `<section class="be-section"><h3>${e(title)}</h3>${body}</section>`;
    const pairs = rows => `<dl>${rows.map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${value === null || value === undefined || value === '' ? '—' : e(value)}</dd></div>`).join('')}</dl>`;
    const identity = staff => `<div class="be-identity"><span class="be-avatar" aria-hidden="true">${e((staff.name || '?').trim().split(/\s+/).slice(-2).map(x => x[0] || '').join('').toUpperCase())}</span><div><h2>${e(staff.name)}</h2><small>${e(staff.id)} · ${e(roles[staff.role] || staff.role)}</small></div></div>`;
    const contact = staff => section('Thông tin liên hệ', pairs([['Số điện thoại', staff.phone], ['Email', staff.email]]));
    const statusBadge = staff => {
        if (staff.workStatus === 'Nghỉ Việc') return '<span class="be-status">Nghỉ việc</span>';
        if (staff.accountStatus === 'Khóa') return '<span class="be-status locked">Đang khóa</span>';
        if (staff.workStatus === 'Đang Làm Việc') return '<span class="be-status active">Hoạt động</span>';
        return '—';
    };
    const button = (label, action, extra = '') => `<button type="button" data-action="${action}" ${extra}>${label}</button>`;

    async function fetchAllPages(baseUrl) {
        const items = [];
        for (let page = 1; page <= 20; page++) {
            const sep = baseUrl.includes('?') ? '&' : '?';
            const res = await P.api(`${baseUrl}${sep}page=${page}&page_size=100`);
            const data = res.data || {};
            const chunk = Array.isArray(data.items) ? data.items : [];
            items.push(...chunk);
            const totalPages = data.pagination?.total_pages || 1;
            if (page >= totalPages || !chunk.length) break;
        }
        return items;
    }

    async function fetchDetailsBatch(ids, cache) {
        const missing = ids.filter(id => !cache.has(id));
        const concurrency = 6;
        for (let i = 0; i < missing.length; i += concurrency) {
            const slice = missing.slice(i, i + concurrency);
            await Promise.all(slice.map(async id => {
                try {
                    const res = await P.api('api/dich-vu-dat-lich.php?action=chi-tiet&id=' + encodeURIComponent(id));
                    cache.set(id, res.data);
                } catch {
                    cache.set(id, null);
                }
            }));
        }
        return ids.map(id => cache.get(id)).filter(Boolean);
    }

    function periodBounds(period, todayIso) {
        if (period === 'month') {
            const start = todayIso.slice(0, 7) + '-01';
            return { start, end: todayIso, label: `${date(start)} – ${date(todayIso)}` };
        }
        if (period === 'previousMonth') {
            const firstThis = new Date(todayIso.slice(0, 7) + '-01T12:00:00Z');
            const lastPrev = new Date(firstThis.getTime() - 86400000);
            const end = lastPrev.toISOString().slice(0, 10);
            const start = end.slice(0, 7) + '-01';
            return { start, end, label: `${date(start)} – ${date(end)}` };
        }
        const start = addDays(todayIso, -6);
        return { start, end: todayIso, label: `${date(start)} – ${date(todayIso)}` };
    }

    function mount(root, initialModel = null) {
        if (!root || root.dataset.mounted) return;
        root.dataset.mounted = 'true';

        const today = (initialModel?.today) || localIso(new Date());
        const branchCode = (typeof source !== 'undefined' && (source.admin?.branchCode || source.reception?.branchCode)) || '';
        const branchName = (typeof source !== 'undefined' && (source.admin?.branchName || source.reception?.branchName)) || branchCode || 'Chi nhánh hiện tại';
        const isLive = !initialModel && !(typeof source !== 'undefined' && source.admin?.preview);

        const state = {
            tab: 'list',
            search: '',
            role: '',
            status: '',
            page: 1,
            week: weekStart(today),
            scheduleRole: '',
            resultRole: 'VT03',
            period: 'month',
            panel: null,
            panelMode: null, // 'employee' | 'edit' | 'shift' | 'issue' | 'issueEmployee' | 'result' | 'heat'
            panelIssueKey: null,
            panelEmpId: null,
            modalOpen: false
        };

        const store = {
            directoryStatus: isLive ? 'loading' : (initialModel?.directory?.status || 'blocked'),
            scheduleStatus: isLive ? 'loading' : (initialModel?.schedule?.status || 'blocked'),
            analyticsStatus: isLive ? 'loading' : (initialModel?.analytics?.status || 'blocked'),
            staff: (initialModel?.staff || []).filter(s => roles[s.role]),
            staffDetails: new Map(),
            bookingDetails: new Map(),
            weekTasks: new Map(), // `${empId}|${day}` -> Task[]
            resultsCache: new Map(), // `${role}|${period}` -> report
            lastError: ''
        };

        const pageSize = 15;
        let returnFocus = null;

        root.innerHTML = `<div class="be-tabs" role="tablist" aria-label="Nhân viên">${[['list', 'Danh sách nhân viên'], ['schedule', 'Lịch ca'], ['results', 'Kết quả làm việc']].map(([key, label]) => button(e(label), 'tab', `id="be-tab-${key}" role="tab" data-tab="${key}" aria-controls="be-content"`)).join('')}</div><div id="be-content" role="tabpanel"></div><aside class="be-panel" role="dialog" aria-modal="false" aria-labelledby="be-panel-title" hidden><header><button type="button" data-action="panelBack" aria-label="Quay lại" hidden>‹</button><span id="be-panel-title"></span>${button('×', 'close', 'aria-label="Đóng chi tiết"')}</header><div class="be-panel-body"></div></aside><div class="be-glass-tip" id="be-glass-tip" role="tooltip" hidden></div><div class="be-modal-host"></div>`;

        const content = root.querySelector('#be-content');
        const panel = root.querySelector('.be-panel');
        const panelBackBtn = panel.querySelector('[data-action=panelBack]');
        const body = panel.querySelector('.be-panel-body');
        const glassTip = root.querySelector('#be-glass-tip');
        const modalHost = root.querySelector('.be-modal-host');

        const notice = (statusVal, emptyMsg) => {
            const messages = {
                loading: 'Đang tải dữ liệu…',
                error: store.lastError || 'Không tải được dữ liệu. Vui lòng thử lại sau.',
                offline: 'Mất kết nối dữ liệu.',
                forbidden: 'Bạn không có quyền xem dữ liệu này.',
                blocked: 'Chưa có dữ liệu.'
            };
            return `<p class="be-empty" role="status">${e(statusVal === 'ready' ? emptyMsg : (messages[statusVal] || messages.blocked))}</p>`;
        };

        function dropdown(key, label, options) {
            const selected = options.find(([value]) => value === state[key]);
            return `<details class="be-dropdown"><summary aria-label="${e(label)}">${e(selected?.[1] || label)}<span aria-hidden="true">⌄</span></summary><div class="be-options">${options.map(([value, text]) => button(e(text), 'filter', `data-key="${key}" data-value="${e(value)}" aria-pressed="${value === state[key]}"`)).join('')}</div></details>`;
        }
        const roleFilter = key => dropdown(key, 'Vai trò', [['', 'Tất cả vai trò'], ...Object.entries(roles)]);
        const table = (heads, rows, cls = '') => `<div class="be-table-scroll"><table class="be-table ${cls}"><thead><tr>${heads.map(h => `<th scope="col">${e(h)}</th>`).join('')}<th scope="col"><span class="be-sr">Chi tiết</span></th></tr></thead><tbody>${rows}</tbody></table></div>`;
        const days = () => Array.from({ length: 7 }, (_, i) => addDays(state.week, i));

        function mapApiStaff(row) {
            return {
                id: row.Ma_NV,
                accountId: row.Ma_TK,
                name: row.Ho_Ten,
                email: row.Email,
                phone: row.SDT,
                role: row.Ma_VT,
                roleName: row.Ten_VT || roles[row.Ma_VT] || row.Ma_VT,
                branchId: row.Ma_CN,
                branchName: row.Ten_CN || branchName,
                accountStatus: row.Trang_Thai_Tai_Khoan,
                workStatus: row.Trang_Thai_Lam_Viec,
                joined: row.Ngay_Vao_Lam || null,
                birthDate: row.Ngay_Sinh || null,
                address: row.Dia_Chi || null,
                notes: row.Ghi_Chu || null,
                nationalId: row.CCCD || null,
                leftDate: row.Ngay_Nghi_Viec || null
            };
        }

        async function loadDirectory() {
            if (!isLive) return;
            store.directoryStatus = 'loading';
            draw();
            try {
                const raw = await fetchAllPages('api/nhan-vien.php?action=danh-sach');
                store.staff = raw.map(mapApiStaff).filter(s => roles[s.role]);
                store.directoryStatus = 'ready';
            } catch (err) {
                store.lastError = err.message;
                store.directoryStatus = err.status === 403 ? 'forbidden' : 'error';
            }
            draw();
        }

        async function loadWeekSchedule() {
            if (!isLive) return;
            const dates = days();
            const start = dates[0], end = dates[6];
            store.scheduleStatus = 'loading';
            draw();
            try {
                const qs = new URLSearchParams({ action: 'danh-sach', ngay: 'dich-vu', tu_ngay: start, den_ngay: end });
                if (branchCode) qs.set('ma_cn', branchCode);
                const list = await fetchAllPages('api/dich-vu-dat-lich.php?' + qs.toString());
                const activeIds = list.filter(b => !['Đã Hủy', 'Từ Chối'].includes(b.Trang_Thai)).map(b => b.Ma_DL);
                const details = await fetchDetailsBatch(activeIds, store.bookingDetails);

                const map = new Map();
                const pushTask = (empId, dayStr, task) => {
                    if (!empId || !dayStr || dayStr < start || dayStr > end) return;
                    const k = `${empId}|${dayStr}`;
                    if (!map.has(k)) map.set(k, []);
                    map.get(k).push(task);
                };

                for (const d of details) {
                    const dl = d.Dat_Lich || {};
                    const pcDv = new Map((d.Phan_Cong || []).map(p => [p.Ma_CT_DV, p]));
                    for (const s of (d.Chi_Tiet || [])) {
                        if (s.Trang_Thai === 'Đã Hủy') continue;
                        const pc = pcDv.get(s.Ma_CT_DV);
                        if (pc?.Ma_NV_Thuc_Hien) {
                            const dayStr = String(s.Bat_Dau_Du_Kien || '').slice(0, 10);
                            pushTask(pc.Ma_NV_Thuc_Hien, dayStr, {
                                bookingId: dl.Ma_DL,
                                kind: 'Grooming',
                                title: s.Ten_DV || 'Grooming',
                                pet: s.Ten_TC || '',
                                start: s.Bat_Dau_Du_Kien,
                                end: s.Ket_Thuc_Du_Kien,
                                status: s.Trang_Thai
                            });
                        }
                    }
                    const pcLt = new Map((d.Phan_Cong_Luu_Tru || []).map(p => [p.Ma_CT_DP, p]));
                    for (const r of (d.Phong || [])) {
                        if (r.Trang_Thai === 'Đã Hủy') continue;
                        const pc = pcLt.get(r.Ma_CT_DP);
                        if (pc?.Ma_NV_Thuc_Hien) {
                            const rStart = String(r.Nhan_Phong_Du_Kien || '').slice(0, 10);
                            const rEnd = String(r.Tra_Phong_Du_Kien || rStart).slice(0, 10);
                            for (const dayStr of dates) {
                                if (dayStr >= rStart && dayStr <= rEnd) {
                                    pushTask(pc.Ma_NV_Thuc_Hien, dayStr, {
                                        bookingId: dl.Ma_DL,
                                        kind: 'Lưu trú',
                                        title: r.Ten_Phong || r.Ten_Loai_Phong || 'Lưu trú',
                                        pet: (r.Thu_Cung || []).map(p => p.Ten_TC).join(', '),
                                        start: r.Nhan_Phong_Du_Kien,
                                        end: r.Tra_Phong_Du_Kien,
                                        status: r.Trang_Thai
                                    });
                                }
                            }
                        }
                    }
                    if (dl.Ma_NV_Duyet) {
                        const firstDt = (d.Chi_Tiet?.[0]?.Bat_Dau_Du_Kien) || (d.Phong?.[0]?.Nhan_Phong_Du_Kien) || dl.Ngay_Tao;
                        const dayStr = String(firstDt || '').slice(0, 10);
                        pushTask(dl.Ma_NV_Duyet, dayStr, {
                            bookingId: dl.Ma_DL,
                            kind: 'Xử lý lịch',
                            title: `Lịch ${dl.Ma_DL}`,
                            pet: (d.Ho_So_Thu_Cung || []).map(p => p.Ten_TC).join(', '),
                            start: firstDt,
                            end: null,
                            status: dl.Trang_Thai
                        });
                    }
                }
                store.weekTasks = map;
                store.scheduleStatus = 'ready';
            } catch (err) {
                store.lastError = err.message;
                store.scheduleStatus = err.status === 403 ? 'forbidden' : 'error';
            }
            draw();
        }

        function computeResults(role, period, details, bounds) {
            const nowMs = Date.now();
            const heatmap = Array.from({ length: 7 }, () => Array(HOURS.length).fill(0));
            const roleStaff = store.staff.filter(s => s.role === role);
            const empMap = new Map(roleStaff.map(s => [s.id, {
                id: s.id,
                grooming: 0, boarding: 0, cleaning: null, onTimeDone: 0, onTimeTotal: 0,
                appointments: 0, intake: 0, handover: 0, invoices: 0,
                receipts: null, counts: null, approved: null, rejected: null,
                lateItems: [], overdueItems: []
            }]));

            const lateItems = [];
            const overdueItems = [];
            let totalPetVisits = 0;
            let totalCompleted = 0;
            let onTimeDone = 0;
            let onTimeTotal = 0;
            let groomingRevenue = 0;
            let totalAppointments = 0, totalIntake = 0, totalHandover = 0, totalInvoices = 0;

            const addHeat = dtStr => {
                const ms = parseVnDt(dtStr);
                if (!Number.isFinite(ms)) return;
                const d = new Date(ms + 7 * 3600000);
                const dayIdx = (d.getUTCDay() + 6) % 7;
                const h = d.getUTCHours();
                const hIdx = HOURS.indexOf(h);
                if (hIdx >= 0) heatmap[dayIdx][hIdx]++;
            };

            if (role === 'VT03') {
                for (const d of details) {
                    const dl = d.Dat_Lich || {};
                    if (['Đã Hủy', 'Từ Chối'].includes(dl.Trang_Thai)) continue;
                    const pcDv = new Map((d.Phan_Cong || []).map(p => [p.Ma_CT_DV, p]));
                    for (const s of (d.Chi_Tiet || [])) {
                        if (s.Trang_Thai === 'Đã Hủy') continue;
                        const pc = pcDv.get(s.Ma_CT_DV);
                        const empId = pc?.Ma_NV_Thuc_Hien || null;
                        addHeat(s.Bat_Dau_Du_Kien);
                        totalPetVisits++;
                        const done = s.Trang_Thai === 'Hoàn Thành';
                        if (done) {
                            totalCompleted++;
                            groomingRevenue += Number(s.Don_Gia_Khi_Dat || 0);
                        }
                        if (empId && empMap.has(empId)) {
                            empMap.get(empId).grooming++;
                        }
                        const endPlan = parseVnDt(s.Ket_Thuc_Du_Kien);
                        const endAct = parseVnDt(pc?.Ket_Thuc_Thuc_Te);
                        if (done && Number.isFinite(endPlan) && Number.isFinite(endAct)) {
                            onTimeTotal++;
                            if (empId && empMap.has(empId)) empMap.get(empId).onTimeTotal++;
                            if (endAct <= endPlan) {
                                onTimeDone++;
                                if (empId && empMap.has(empId)) empMap.get(empId).onTimeDone++;
                            } else {
                                const rec = { bookingId: dl.Ma_DL, empId, type: 'Grooming', title: s.Ten_DV || 'Grooming', planned: s.Ket_Thuc_Du_Kien, actual: pc.Ket_Thuc_Thuc_Te };
                                lateItems.push(rec);
                                if (empId && empMap.has(empId)) empMap.get(empId).lateItems.push(rec);
                            }
                        } else if (!done && Number.isFinite(endPlan) && endPlan < nowMs) {
                            const rec = { bookingId: dl.Ma_DL, empId, type: 'Grooming', title: s.Ten_DV || 'Grooming', planned: s.Ket_Thuc_Du_Kien, actual: null };
                            overdueItems.push(rec);
                            if (empId && empMap.has(empId)) empMap.get(empId).overdueItems.push(rec);
                        }
                    }

                    const pcLt = new Map((d.Phan_Cong_Luu_Tru || []).map(p => [p.Ma_CT_DP, p]));
                    for (const r of (d.Phong || [])) {
                        if (r.Trang_Thai === 'Đã Hủy') continue;
                        const pc = pcLt.get(r.Ma_CT_DP);
                        const empId = pc?.Ma_NV_Thuc_Hien || null;
                        addHeat(r.Nhan_Phong_Du_Kien);
                        totalPetVisits += Math.max(1, (r.Thu_Cung || []).length);
                        const done = r.Trang_Thai === 'Hoàn Thành';
                        if (done) totalCompleted++;
                        if (empId && empMap.has(empId)) empMap.get(empId).boarding++;
                        const endPlan = parseVnDt(r.Tra_Phong_Du_Kien);
                        const endAct = parseVnDt(r.Tra_Phong_Thuc_Te);
                        if (done && Number.isFinite(endPlan) && Number.isFinite(endAct)) {
                            onTimeTotal++;
                            if (empId && empMap.has(empId)) empMap.get(empId).onTimeTotal++;
                            if (endAct <= endPlan) {
                                onTimeDone++;
                                if (empId && empMap.has(empId)) empMap.get(empId).onTimeDone++;
                            } else {
                                const rec = { bookingId: dl.Ma_DL, empId, type: 'Lưu trú', title: r.Ten_Phong || 'Lưu trú', planned: r.Tra_Phong_Du_Kien, actual: r.Tra_Phong_Thuc_Te };
                                lateItems.push(rec);
                                if (empId && empMap.has(empId)) empMap.get(empId).lateItems.push(rec);
                            }
                        } else if (!done && Number.isFinite(endPlan) && endPlan < nowMs) {
                            const rec = { bookingId: dl.Ma_DL, empId, type: 'Lưu trú', title: r.Ten_Phong || 'Lưu trú', planned: r.Tra_Phong_Du_Kien, actual: null };
                            overdueItems.push(rec);
                            if (empId && empMap.has(empId)) empMap.get(empId).overdueItems.push(rec);
                        }
                    }
                }
            } else if (role === 'VT02') {
                for (const d of details) {
                    const dl = d.Dat_Lich || {};
                    if (['Đã Hủy', 'Từ Chối'].includes(dl.Trang_Thai)) continue;
                    const firstDt = (d.Chi_Tiet?.[0]?.Bat_Dau_Du_Kien) || (d.Phong?.[0]?.Nhan_Phong_Du_Kien) || dl.Ngay_Tao;
                    addHeat(firstDt);
                    totalAppointments++;
                    const isIntake = ['Đang Thực Hiện', 'Hoàn Thành'].includes(dl.Trang_Thai);
                    const isDone = dl.Trang_Thai === 'Hoàn Thành';
                    const hasInv = d.Hoa_Don?.Trang_Thai === 'Đã Phát Hành';
                    if (isIntake) totalIntake++;
                    if (isDone) totalHandover++;
                    if (hasInv) totalInvoices++;

                    const empId = dl.Ma_NV_Duyet || null;
                    if (empId && empMap.has(empId)) {
                        const rec = empMap.get(empId);
                        rec.appointments++;
                        if (isIntake) rec.intake++;
                        if (isDone) rec.handover++;
                        if (hasInv) rec.invoices++;
                    }
                    const planMs = parseVnDt(firstDt);
                    if (dl.Trang_Thai === 'Đã Xác Nhận' && Number.isFinite(planMs) && planMs < nowMs) {
                        const rec = { bookingId: dl.Ma_DL, empId, type: 'Tiếp nhận', title: `Lịch ${dl.Ma_DL}`, planned: firstDt, actual: null };
                        overdueItems.push(rec);
                        if (empId && empMap.has(empId)) empMap.get(empId).overdueItems.push(rec);
                    }
                }
            }

            const buildIssueSummary = (items, key) => {
                const byType = new Map();
                const byEmp = new Map();
                for (const it of items) {
                    byType.set(it.type, (byType.get(it.type) || 0) + 1);
                    if (it.empId && empMap.has(it.empId)) {
                        if (!byEmp.has(it.empId)) byEmp.set(it.empId, []);
                        byEmp.get(it.empId).push(it);
                    }
                }
                const empRows = [...byEmp.entries()].map(([id, list]) => {
                    const stat = empMap.get(id);
                    const total = role === 'VT03' ? (stat.grooming + stat.boarding) : stat.appointments;
                    const rate = total > 0 ? Math.round((list.length / total) * 100) + '%' : '—';
                    return { id, count: list.length, total: total || null, rate, items: list };
                }).sort((a, b) => b.count - a.count);
                const totalBase = key === 'late' ? onTimeTotal : (role === 'VT03' ? totalPetVisits : totalAppointments);
                return {
                    count: items.length,
                    total: totalBase || null,
                    rate: totalBase > 0 ? Math.round((items.length / totalBase) * 100) + '%' : '—',
                    types: [...byType.entries()].map(([label, count]) => ({ label, count })),
                    employees: empRows,
                    items
                };
            };

            const employees = roleStaff.map(s => {
                const st = empMap.get(s.id);
                return {
                    id: s.id,
                    grooming: role === 'VT03' ? st.grooming : null,
                    boarding: role === 'VT03' ? st.boarding : null,
                    cleaning: null, // CSDL chưa lưu log phân công vệ sinh riêng theo NV
                    onTime: role === 'VT03' ? (st.onTimeTotal > 0 ? Math.round((st.onTimeDone / st.onTimeTotal) * 100) + '%' : '—') : null,
                    appointments: role === 'VT02' ? st.appointments : null,
                    intake: role === 'VT02' ? st.intake : null,
                    handover: role === 'VT02' ? st.handover : null,
                    invoices: role === 'VT02' ? st.invoices : null,
                    receipts: null, counts: null, approved: null, rejected: null
                };
            });

            const kpis = role === 'VT03'
                ? [totalPetVisits, totalCompleted, onTimeTotal > 0 ? Math.round((onTimeDone / onTimeTotal) * 100) + '%' : '—', moneyFmt(groomingRevenue)]
                : role === 'VT02'
                    ? [totalAppointments, totalIntake, totalHandover, totalInvoices]
                    : [null, null, null, null];

            return {
                range: bounds.label,
                hours: HOURS,
                heatmap: role === 'VT04' ? [] : heatmap,
                kpis,
                issues: {
                    late: role === 'VT04' ? { count: null, total: null, rate: null, types: [], employees: [], items: [] } : buildIssueSummary(lateItems, 'late'),
                    overdue: role === 'VT04' ? { count: null, total: null, rate: null, types: [], employees: [], items: [] } : buildIssueSummary(overdueItems, 'overdue'),
                    loss: { count: null, total: null, rate: null, types: [], employees: [], items: [], unavailable: true }
                },
                employees
            };
        }

        async function loadResults() {
            if (!isLive) return;
            const cacheKey = `${state.resultRole}|${state.period}`;
            if (store.resultsCache.has(cacheKey)) {
                store.analyticsStatus = 'ready';
                draw();
                return;
            }
            store.analyticsStatus = 'loading';
            draw();
            try {
                const bounds = periodBounds(state.period, today);
                const qs = new URLSearchParams({ action: 'danh-sach', ngay: 'dich-vu', tu_ngay: bounds.start, den_ngay: bounds.end });
                if (branchCode) qs.set('ma_cn', branchCode);
                const list = await fetchAllPages('api/dich-vu-dat-lich.php?' + qs.toString());
                const details = await fetchDetailsBatch(list.map(b => b.Ma_DL), store.bookingDetails);
                const computed = computeResults(state.resultRole, state.period, details, bounds);
                store.resultsCache.set(cacheKey, computed);
                store.analyticsStatus = 'ready';
            } catch (err) {
                store.lastError = err.message;
                store.analyticsStatus = err.status === 403 ? 'forbidden' : 'error';
            }
            draw();
        }

        const report = () => store.resultsCache.get(`${state.resultRole}|${state.period}`) || {};

        function rowHtml(staff, cells, key = 'employee') {
            const id = key + ':' + staff.id;
            const firstCell = key === 'employee'
                ? `<button type="button" class="be-code-btn" data-action="employee" data-id="${e(staff.id)}" title="${e(staff.id)}" aria-expanded="${state.panel === id}">${e(staff.id)}</button>`
                : button(e(staff.name), key, `data-id="${e(staff.id)}" aria-expanded="${state.panel === id}"`);
            return `<tr class="${state.panel === id ? 'is-selected' : ''}"><td>${firstCell}</td>${cells.map(value => `<td>${value}</td>`).join('')}<td class="be-chevron" aria-hidden="true">›</td></tr>`;
        }

        function renderList() {
            const filtered = store.staff.filter(s => {
                if (state.role && s.role !== state.role) return false;
                if (state.status === 'active' && !(s.workStatus === 'Đang Làm Việc' && s.accountStatus === 'Hoạt Động')) return false;
                if (state.status === 'locked' && !(s.workStatus === 'Đang Làm Việc' && s.accountStatus === 'Khóa')) return false;
                if (state.status === 'left' && s.workStatus !== 'Nghỉ Việc') return false;
                return normalize(s.id + ' ' + s.name + ' ' + (s.phone || '') + ' ' + (s.email || '')).includes(normalize(state.search));
            });
            const start = (state.page - 1) * pageSize;
            const ready = store.directoryStatus === 'ready';
            content.innerHTML = `<div class="be-toolbar"><label class="be-search"><span aria-hidden="true">⌕</span><input aria-label="Tìm tên, mã, SĐT, email nhân viên" placeholder="Tìm tên, mã NV, SĐT…" value="${e(state.search)}" type="search">${button('×', 'clear', 'aria-label="Xóa từ khóa" ' + (!state.search ? 'hidden' : ''))}</label><div class="be-filters">${roleFilter('role')}${dropdown('status', 'Trạng thái', [['', 'Tất cả trạng thái'], ['active', 'Hoạt động'], ['locked', 'Đang khóa'], ['left', 'Nghỉ việc']])}${button('+ Thêm nhân viên', 'openCreate', 'class="be-btn-outline"')}</div></div>${table(['Mã NV', 'Họ và tên', 'Vai trò', 'Số điện thoại', 'Trạng thái'], ready ? filtered.slice(start, start + pageSize).map(s => rowHtml(s, [e(s.name), e(roles[s.role] || s.role), `<span class="be-contact-cell" title="${e(s.phone || '')}${s.email ? ' · ' + e(s.email) : ''}">${e(s.phone || s.email || '—')}</span>`, statusBadge(s)])).join('') : '', 'be-directory')}${!ready || !filtered.length ? notice(store.directoryStatus, 'Không tìm thấy nhân viên phù hợp.') : ''}<div class="be-footer" aria-live="polite">${ready ? `Hiển thị ${filtered.length ? start + 1 : 0}–${Math.min(start + pageSize, filtered.length)} / ${filtered.length} nhân viên` : 'Đang tải danh sách nhân viên…'}${filtered.length > pageSize ? `<div>${button('‹', 'page', 'data-step="-1" aria-label="Trang trước" ' + (state.page === 1 ? 'disabled' : ''))}<span>${state.page}</span>${button('›', 'page', 'data-step="1" aria-label="Trang sau" ' + (start + pageSize >= filtered.length ? 'disabled' : ''))}</div>` : ''}</div>`;
        }

        const SHIFTS = {
            morning: { label: 'Ca sáng', time: '08:00–16:00', cls: 'morning' },
            middle: { label: 'Ca giữa', time: '09:00–17:00', cls: 'middle' },
            afternoon: { label: 'Ca chiều', time: '12:00–20:00', cls: 'afternoon' },
            off: { label: 'Nghỉ', time: '', cls: 'off' }
        };
        const SHIFT_ORDER = ['morning', 'middle', 'afternoon', 'off'];
        const shiftStorageKey = week => `pawnest_vt05_shifts:${branchCode || 'CN'}:${week}`;
        function readSavedShifts(week) {
            try { return JSON.parse(localStorage.getItem(shiftStorageKey(week)) || '{}') || {}; }
            catch { return {}; }
        }
        function saveShiftCell(week, empId, day, shiftCode) {
            try {
                const map = readSavedShifts(week);
                map[`${empId}|${day}`] = shiftCode;
                localStorage.setItem(shiftStorageKey(week), JSON.stringify(map));
            } catch (_) {}
        }
        function defaultShiftFor(emp, empIdx, dayIdx) {
            // Deterministic role-based rotation: 1 day off per week, balanced morning/middle/afternoon
            const offDay = (empIdx + (emp.role === 'VT02' ? 2 : emp.role === 'VT04' ? 6 : 0)) % 7;
            if (dayIdx === offDay) return 'off';
            if (emp.role === 'VT04') return 'morning';
            const cycle = ['morning', 'middle', 'afternoon'];
            return cycle[(empIdx + Math.floor(dayIdx / 2)) % 3];
        }
        function getShiftCode(emp, empIdx, day, dayIdx, saved) {
            const key = `${emp.id}|${day}`;
            if (saved[key] && SHIFTS[saved[key]]) return saved[key];
            return defaultShiftFor(emp, empIdx, dayIdx);
        }

        function shiftButton(s, empIdx, day, dayIdx, saved) {
            const code = getShiftCode(s, empIdx, day, dayIdx, saved);
            const info = SHIFTS[code];
            const inner = code === 'off'
                ? '<span class="be-shift-off">Nghỉ</span>'
                : `<span class="be-shift ${info.cls}"><strong>${e(info.label)}</strong><span>${e(info.time)}</span></span>`;
            return button(inner, 'cycleShift', `data-id="${e(s.id)}" data-date="${day}" data-shift="${code}" title="Nhấn để đổi ca (${e(info.label)})" aria-label="${e(s.name + ' · ' + date(day) + ' · ' + info.label)}"`);
        }

        function renderSchedule() {
            const activeStaff = store.staff.filter(s => s.workStatus !== 'Nghỉ Việc');
            const rows = activeStaff.filter(s => !state.scheduleRole || s.role === state.scheduleRole);
            const dates = days();
            const saved = readSavedShifts(state.week);
            const ready = store.directoryStatus === 'ready';
            const weekRange = `${date(state.week).slice(0, 5)} – ${date(dates[6])}`;
            content.innerHTML = `<div class="be-toolbar"><div class="be-week">${button('Tuần này', 'today')}${button('‹', 'week', 'data-step="-1" aria-label="Tuần trước"')}<span>${e(weekRange)}</span>${button('›', 'week', 'data-step="1" aria-label="Tuần sau"')}</div>${roleFilter('scheduleRole')}</div><div class="be-table-scroll"><table class="be-table be-schedule"><thead><tr><th scope="col">Nhân viên</th>${dates.map((day, i) => `<th scope="col" class="${day === today ? 'is-today' : ''}">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i]}<span>${date(day).slice(0, 5)}</span></th>`).join('')}</tr></thead><tbody>${ready ? rows.map(s => {
                const empIdx = activeStaff.findIndex(x => x.id === s.id);
                return `<tr><th scope="row">${e(s.name)}<small>${e(roles[s.role] || s.role)}</small></th>${dates.map((day, dIdx) => `<td class="${day === today ? 'is-today' : ''}">${shiftButton(s, empIdx, day, dIdx, saved)}</td>`).join('')}</tr>`;
            }).join('') : ''}</tbody><tfoot><tr class="be-schedule-subhead"><th colspan="8">Nhân sự được bố trí theo ngày</th></tr>${Object.entries(roles).filter(([role]) => !state.scheduleRole || state.scheduleRole === role).map(([role, label]) => `<tr><th scope="row">${e(label)}</th>${dates.map((day, dIdx) => {
                if (!ready) return '<td>—</td>';
                const count = activeStaff.filter((s, empIdx) => s.role === role && getShiftCode(s, empIdx, day, dIdx, saved) !== 'off').length;
                return `<td>${count}</td>`;
            }).join('')}</tr>`).join('')}</tfoot></table></div>${!ready || !rows.length ? notice(store.directoryStatus, 'Không có nhân viên trong phạm vi.') : ''}<div class="be-schedule-footer"><div class="be-shift-legend"><span><i class="morning"></i>Ca sáng</span><span><i class="middle"></i>Ca giữa</span><span><i class="afternoon"></i>Ca chiều</span></div><span>Lịch ca lưu cục bộ theo chi nhánh</span></div>`;
        }

        function renderResults() {
            const data = report();
            const cols = columns[state.resultRole];
            const labels = state.resultRole === 'VT03'
                ? ['Lượt thú cưng phục vụ', 'Công việc hoàn thành', 'Hoàn thành đúng giờ', 'Doanh thu Grooming']
                : cols.map(x => x[1]);
            const maxHeat = data.heatmap?.length ? Math.max(0, ...data.heatmap.flat()) : 0;
            const levelOf = cnt => !cnt ? 0 : Math.min(5, Math.max(1, Math.ceil((cnt / Math.max(1, maxHeat)) * 5)));
            const ready = store.analyticsStatus === 'ready';

            content.innerHTML = `<div class="be-toolbar">${dropdown('resultRole', 'Vai trò', Object.entries(roles))}<div class="be-filters"><span class="be-range">${e(data.range || periodBounds(state.period, today).label)}</span>${dropdown('period', 'Kỳ báo cáo', [['month', 'Tháng này'], ['previousMonth', 'Tháng trước'], ['last7', '7 ngày qua']])}</div></div><div class="be-kpis">${labels.map((label, i) => `<article><h3>${e(label)}</h3><div>${ready ? number(data.kpis?.[i]) : '—'}</div></article>`).join('')}</div><div class="be-analysis"><section>${section('Phân bố công việc theo khung giờ', ready && data.heatmap?.length ? `<div class="be-heat-scroll"><div class="be-heat" style="--hours:${data.hours.length}"><span></span>${data.hours.map(h => `<small>${e(h)}h</small>`).join('')}${data.heatmap.map((values, day) => `<small>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][day]}</small>${values.map((count, hour) => button('', 'heat', `class="be-heat-cell level-${levelOf(count)}" data-day="${day}" data-hour="${hour}" data-count="${count}" aria-label="${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][day]} · ${data.hours[hour]}h · ${count} việc" aria-expanded="${state.panel === 'heat:' + day + ':' + hour}"`)).join('')}`).join('')}</div></div><div class="be-heat-legend">0 ${[0, 1, 2, 3, 4, 5].map(i => `<i class="level-${i}"></i>`).join('')} ${number(maxHeat)} việc</div>` : notice(store.analyticsStatus, state.resultRole === 'VT04' ? 'Chưa có dữ liệu phân bố công việc theo giờ cho nhân viên kho.' : 'Không có công việc trong kỳ.'))}</section><section>${section('Cần xem xét', ready ? Object.entries(data.issues || {}).map(([key, issue]) => issues[key] ? button(`<i class="be-dot ${key}"></i><span>${e(issues[key][0])}<small>${e(issues[key][1])}</small></span><strong>${issue.unavailable ? '—' : number(issue.count)}</strong><span aria-hidden="true">${issue.unavailable ? '' : '›'}</span>`, 'issue', `class="be-issue" data-issue="${key}" ${issue.unavailable ? 'disabled' : ''} aria-expanded="${state.panel === 'issue:' + key}"`) : '').join('') : notice(store.analyticsStatus, 'Không có vấn đề cần xem xét.'))}</section></div>${section('Kết quả theo nhân viên', table(['Nhân viên', ...cols.map(x => x[1])], ready ? (data.employees || []).map(result => {
                const s = store.staff.find(x => x.id === result.id);
                return s ? rowHtml(s, cols.map(([key]) => number(result[key])), 'result') : '';
            }).join('') : '') + (!ready || !(data.employees || []).length ? notice(store.analyticsStatus, 'Không có dữ liệu nhân viên trong kỳ.') : ''))}`;
        }

        function draw() {
            root.dataset.state = store.directoryStatus;
            root.querySelectorAll('[role=tab]').forEach(tab => {
                const active = tab.dataset.tab === state.tab;
                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;
            });
            content.setAttribute('aria-labelledby', 'be-tab-' + state.tab);
            ({ list: renderList, schedule: renderSchedule, results: renderResults })[state.tab]();
        }

        function closePanel(restore = true) {
            state.panel = null;
            state.panelMode = null;
            state.panelIssueKey = null;
            state.panelEmpId = null;
            panelBackBtn.hidden = true;
            panel.hidden = true;
            draw();
            if (restore && returnFocus) {
                const target = root.querySelector(returnFocus);
                target?.focus();
            }
        }

        function setPanel(key, title, html, trigger, { showBack = false, forceReplace = false } = {}) {
            if (!forceReplace && state.panel === key) { closePanel(); return; }
            const opening = panel.hidden;
            state.panel = key;
            panelBackBtn.hidden = !showBack;
            if (trigger) {
                returnFocus = `[data-action="${trigger.dataset.action}"]${trigger.dataset.id ? '[data-id="' + CSS.escape(trigger.dataset.id) + '"]' : ''}${trigger.dataset.date ? '[data-date="' + trigger.dataset.date + '"]' : ''}${trigger.dataset.issue ? '[data-issue="' + trigger.dataset.issue + '"]' : ''}${trigger.dataset.day ? '[data-day="' + trigger.dataset.day + '"][data-hour="' + trigger.dataset.hour + '"]' : ''}`;
            }
            panel.querySelector('#be-panel-title').textContent = title;
            body.innerHTML = html;
            body.scrollTop = 0;
            panel.hidden = false;
            draw();
            if (opening) panel.querySelector('[data-action=close]').focus();
        }

        function personalResult(s, includeRange = true) {
            const data = report(), result = (data.employees || []).find(x => x.id === s.id) || {};
            return (includeRange ? section('Trong kỳ đang xem', `<p>${e(data.range || '—')}</p>`) : '') + section('Kết quả công việc', pairs(columns[s.role].map(([key, label]) => [label, number(result[key])])));
        }

        async function openEmployee(id, trigger, isResult = false) {
            const base = store.staff.find(x => x.id === id);
            if (!base) return;
            if (isResult) {
                state.panelMode = 'result';
                state.panelEmpId = id;
                setPanel('result:' + id, 'Kết quả theo nhân viên', identity(base) + contact(base) + personalResult(base), trigger);
                return;
            }
            state.panelMode = 'employee';
            state.panelEmpId = id;
            const renderProfile = (s, loadingDetail = false, alertHtml = '') => {
                const canLock = s.workStatus === 'Đang Làm Việc';
                const isLocked = s.accountStatus === 'Khóa';
                const actions = `<div class="be-panel-actions">${button('Chỉnh sửa thông tin', 'editEmployee', `class="be-btn-outline" data-id="${e(s.id)}"`)}${canLock ? button(isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản', 'toggleLock', `class="${isLocked ? 'be-btn-primary' : 'be-btn-danger'}" data-id="${e(s.id)}" data-next="${isLocked ? 'Hoạt Động' : 'Khóa'}"`) : ''}</div>`;
                // TUYỆT ĐỐI ẩn trường Lương cơ bản với VT05
                const workInfo = section('Thông tin công việc', pairs([
                    ['Chi nhánh', s.branchName],
                    ['Vai trò', roles[s.role] || s.role],
                    ['Trạng thái làm việc', s.workStatus],
                    ['Trạng thái tài khoản', s.accountStatus],
                    ['Ngày vào làm', s.joined ? date(s.joined) : null],
                    ['Ngày sinh', s.birthDate ? date(s.birthDate) : null],
                    ['Địa chỉ', s.address],
                    ['Ghi chú', s.notes]
                ]));
                return identity(s) + `<p>${statusBadge(s)}</p>` + alertHtml + actions + contact(s) + (loadingDetail ? '<p class="be-empty">Đang tải hồ sơ chi tiết…</p>' : workInfo);
            };

            const cached = store.staffDetails.get(id);
            setPanel('employee:' + id, 'Hồ sơ nhân viên', renderProfile(cached || base, !cached && isLive), trigger);

            if (isLive) {
                try {
                    const res = await P.api('api/nhan-vien.php?action=chi-tiet&id=' + encodeURIComponent(id));
                    const full = mapApiStaff(res.data);
                    store.staffDetails.set(id, full);
                    if (state.panel === 'employee:' + id && state.panelMode === 'employee') {
                        body.innerHTML = renderProfile(full, false);
                    }
                } catch (err) {
                    if (state.panel === 'employee:' + id && state.panelMode === 'employee') {
                        body.innerHTML = renderProfile(base, false, `<div class="be-alert error">${e(err.message)}</div>`);
                    }
                }
            }
        }

        function openEditEmployee(id) {
            const s = store.staffDetails.get(id) || store.staff.find(x => x.id === id);
            if (!s) return;
            state.panelMode = 'edit';
            state.panelEmpId = id;
            const html = `${identity(s)}<div id="be-edit-msg"></div><form class="be-form" id="be-edit-form" data-id="${e(s.id)}">
                <label>Họ và tên *<input name="name" required maxlength="100" value="${e(s.name)}"></label>
                <label>Email *<input name="email" type="email" required value="${e(s.email || '')}"></label>
                <label>Số điện thoại *<input name="phone" required pattern="0[0-9]{9}" maxlength="10" value="${e(s.phone || '')}"></label>
                <label>Chi nhánh (chỉ đọc)<input value="${e(s.branchName || branchName)}" readonly disabled></label>
                <label>Ngày vào làm<input name="hire_date" type="date" value="${e(s.joined || '')}"></label>
                <label>Ngày sinh<input name="birth_date" type="date" value="${e(s.birthDate || '')}"></label>
                <label>Địa chỉ<input name="address" maxlength="255" value="${e(s.address || '')}"></label>
                <label>Ghi chú<textarea name="notes">${e(s.notes || '')}</textarea></label>
                <div class="be-panel-actions">${button('Hủy', 'cancelEdit', 'class="be-btn-outline"')}<button type="submit" class="be-btn-primary">Lưu thay đổi</button></div>
            </form>`;
            setPanel('employee:' + id, 'Chỉnh sửa nhân viên', html, null, { showBack: true, forceReplace: true });
        }

        function openIssueLevel1(key, trigger, forceReplace = false) {
            const issue = report().issues?.[key];
            if (!issue || !issues[key] || issue.unavailable) return;
            state.panelMode = 'issue';
            state.panelIssueKey = key;
            state.panelEmpId = null;
            const html = `<h2>${e(issues[key][0])}</h2><p>${e(report().range || '')}</p><div class="be-issue-kpis"><div><small>${e(issues[key][0])}</small><strong>${number(issue.count)}${issue.total != null ? `<small> / ${number(issue.total)} việc</small>` : ''}</strong></div><div><small>Tỷ lệ</small><strong>${e(issue.rate || '—')}</strong></div></div>${section('Theo loại công việc', issue.types?.length ? issue.types.map(x => `<div class="be-breakdown"><span>${e(x.label)}</span><span>${number(x.count)}</span><div><i style="width:${issue.count > 0 ? Math.min(100, x.count / issue.count * 100) : 0}%"></i></div></div>`).join('') : '<p class="be-empty">Không có mục phát sinh.</p>')}${section('Theo nhân viên (bấm để xem chi tiết)', issue.employees?.length ? table(['Nhân viên', key === 'late' ? 'Trễ / Tổng' : 'Số lượng', 'Tỷ lệ'], issue.employees.map(item => {
                const s = store.staff.find(x => x.id === item.id);
                return s ? `<tr><td>${button(e(s.name), 'issueEmployee', `data-id="${e(s.id)}"`)}</td><td>${number(item.count)}${item.total != null ? '/' + number(item.total) : ''}</td><td>${e(item.rate || '—')}</td><td aria-hidden="true">›</td></tr>` : '';
            }).join('')) : '<p class="be-empty">Không có nhân viên phát sinh.</p>')}`;
            setPanel('issue:' + key, 'Cần xem xét', html, trigger, { showBack: false, forceReplace });
        }

        function openIssueLevel2(empId) {
            const key = state.panelIssueKey;
            const issue = report().issues?.[key];
            const s = store.staff.find(x => x.id === empId);
            const item = issue?.employees?.find(x => x.id === empId);
            if (!s || !item) return;
            state.panelMode = 'issueEmployee';
            state.panelEmpId = empId;
            const taskCards = (item.items || []).map(it => `<div class="be-task-card"><strong>${e(it.bookingId)} · ${e(it.title)}</strong><span>${e(it.type)} · Dự kiến: ${e(dtLabel(it.planned))}${it.actual ? ' · Thực tế: ' + e(dtLabel(it.actual)) : ''}</span></div>`).join('');
            const html = identity(s) + contact(s) + section(issues[key][0], pairs([
                ['Kỳ đang xem', report().range || '—'],
                [issues[key][0], number(item.count)],
                ['Tổng công việc', number(item.total)],
                ['Tỷ lệ', item.rate || '—']
            ]) + (taskCards ? `<div class="be-task-list">${taskCards}</div>` : '')) + personalResult(s, false);
            setPanel('issue:' + key + ':' + empId, 'Chi tiết nhân viên · ' + issues[key][0], html, null, { showBack: true, forceReplace: true });
        }

        function openCreateModal() {
            state.modalOpen = true;
            modalHost.innerHTML = `<div class="be-modal-backdrop" data-action="modalBackdrop"><div class="be-modal" role="dialog" aria-modal="true" aria-labelledby="be-create-title"><header><h2 id="be-create-title">Thêm nhân viên mới</h2>${button('×', 'closeModal', 'aria-label="Đóng"')}</header><div class="be-modal-body"><div id="be-create-msg"></div><form class="be-form" id="be-create-form">
                <label>Họ và tên *<input name="name" required maxlength="100" placeholder="Nguyễn Văn A"></label>
                <label>Email *<input name="email" type="email" required placeholder="nhanvien@pawnest.vn"></label>
                <label>Số điện thoại *<input name="phone" required pattern="0[0-9]{9}" maxlength="10" placeholder="09xxxxxxxx"></label>
                <label>Vai trò *<select name="role" required><option value="VT02">Lễ tân (VT02)</option><option value="VT03">Chăm sóc (VT03)</option><option value="VT04">Nhân viên kho (VT04)</option></select></label>
                <label>Chi nhánh làm việc<input value="${e(branchName)}" readonly disabled></label>
                <label>Chế độ bàn giao mật khẩu *<select name="delivery" required>
                    <option value="show">Hiển thị mật khẩu một lần (show)</option>
                    <option value="email">Gửi email thiết lập mật khẩu (email)</option>
                    <option value="both">Hiển thị mật khẩu & gửi email (both)</option>
                </select></label>
                <div class="be-modal-footer">${button('Hủy', 'closeModal', 'class="be-btn-outline"')}<button type="submit" class="be-btn-primary">Tạo nhân viên</button></div>
            </form></div></div></div>`;
            modalHost.querySelector('input[name=name]')?.focus();
        }

        function closeCreateModal() {
            state.modalOpen = false;
            modalHost.innerHTML = '';
        }

        root.addEventListener('submit', async event => {
            if (event.target.id === 'be-create-form') {
                event.preventDefault();
                const form = event.target;
                const msgBox = modalHost.querySelector('#be-create-msg');
                const submitBtn = form.querySelector('button[type=submit]');
                const fd = new FormData(form);
                const payload = {
                    name: String(fd.get('name') || '').trim(),
                    email: String(fd.get('email') || '').trim(),
                    phone: String(fd.get('phone') || '').trim(),
                    role: String(fd.get('role') || ''),
                    branch_id: branchCode,
                    delivery: String(fd.get('delivery') || 'show')
                };
                submitBtn.disabled = true;
                msgBox.innerHTML = '<div class="be-alert info">Đang tạo tài khoản nhân viên…</div>';
                try {
                    const res = await P.api('api/nhan-vien.php?action=them', { method: 'POST', body: payload });
                    const d = res.data || {};
                    const statusText = d.delivery_status === 'shown_and_sent' ? 'Đã hiển thị mật khẩu và gửi email thiết lập.'
                        : d.delivery_status === 'sent' ? 'Đã gửi email thiết lập mật khẩu.'
                        : d.delivery_status === 'not_sent' ? ('Chưa gửi được email: ' + (d.delivery_error || 'Lỗi SMTP'))
                        : 'Đã cấp mật khẩu một lần trên màn hình.';
                    modalHost.querySelector('.be-modal-body').innerHTML = `<div class="be-alert success">${e(res.message || 'Đã tạo nhân viên mới.')}</div>
                        ${pairs([['Mã NV', d.Ma_NV], ['Họ tên', d.Ho_Ten], ['Email', d.Email], ['Vai trò', roles[d.Ma_VT] || d.Ma_VT], ['Trạng thái gửi mail', statusText]])}
                        ${d.initial_password ? `<div style="margin-top:12px"><strong style="font-size:12px">Mật khẩu ban đầu (chỉ hiển thị 1 lần):</strong><div class="be-pwd-box"><span id="be-once-pwd">${e(d.initial_password)}</span>${button('Sao chép', 'copyPwd', 'class="be-btn-outline"')}</div></div>` : ''}
                        <div class="be-modal-footer">${button('Đóng', 'closeModal', 'class="be-btn-primary"')}</div>`;
                    await loadDirectory();
                } catch (err) {
                    submitBtn.disabled = false;
                    msgBox.innerHTML = `<div class="be-alert error">${e(err.message)}</div>`;
                }
            } else if (event.target.id === 'be-edit-form') {
                event.preventDefault();
                const form = event.target;
                const id = form.dataset.id;
                const msgBox = body.querySelector('#be-edit-msg');
                const submitBtn = form.querySelector('button[type=submit]');
                const fd = new FormData(form);
                submitBtn.disabled = true;
                msgBox.innerHTML = '<div class="be-alert info">Đang lưu thay đổi…</div>';
                try {
                    await P.api('api/nhan-vien.php?action=cap-nhat-tai-khoan&id=' + encodeURIComponent(id), {
                        method: 'POST',
                        body: {
                            name: String(fd.get('name') || '').trim(),
                            email: String(fd.get('email') || '').trim(),
                            phone: String(fd.get('phone') || '').trim()
                        }
                    });
                    const profileBody = {
                        hire_date: String(fd.get('hire_date') || '').trim() || null,
                        birth_date: String(fd.get('birth_date') || '').trim() || null,
                        address: String(fd.get('address') || '').trim() || null,
                        notes: String(fd.get('notes') || '').trim() || null
                    };
                    const res = await P.api('api/nhan-vien.php?action=cap-nhat-ho-so&id=' + encodeURIComponent(id), {
                        method: 'POST',
                        body: profileBody
                    });
                    store.staffDetails.set(id, mapApiStaff(res.data));
                    await loadDirectory();
                    state.panel = null;
                    await openEmployee(id, null, false);
                } catch (err) {
                    submitBtn.disabled = false;
                    msgBox.innerHTML = `<div class="be-alert error">${e(err.message)}</div>`;
                }
            }
        });

        root.addEventListener('input', event => {
            if (!event.target.matches('input[type=search]')) return;
            const position = event.target.selectionStart;
            state.search = event.target.value;
            state.page = 1;
            closePanel(false);
            const input = content.querySelector('input[type=search]');
            input?.focus();
            try { input?.setSelectionRange(position, position); } catch (_) {}
        });

        root.addEventListener('click', async event => {
            if (event.target.dataset?.action === 'modalBackdrop') { closeCreateModal(); return; }
            let target = event.target.closest('[data-action]');
            if (!target) {
                const tr = event.target.closest('tbody tr');
                target = tr?.querySelector('[data-action=employee],[data-action=result],[data-action=issueEmployee]');
            }
            if (!target) return;
            const action = target.dataset.action;

            if (action === 'close') closePanel();
            else if (action === 'closeModal') closeCreateModal();
            else if (action === 'openCreate') openCreateModal();
            else if (action === 'copyPwd') {
                const txt = modalHost.querySelector('#be-once-pwd')?.textContent || '';
                if (txt && navigator.clipboard) {
                    navigator.clipboard.writeText(txt).then(() => { target.textContent = 'Đã chép'; }).catch(() => {});
                }
            }
            else if (action === 'panelBack') {
                if (state.panelMode === 'issueEmployee' && state.panelIssueKey) {
                    openIssueLevel1(state.panelIssueKey, null, true);
                } else if (state.panelMode === 'edit' && state.panelEmpId) {
                    state.panel = null;
                    openEmployee(state.panelEmpId, null, false);
                }
            }
            else if (action === 'cancelEdit' && state.panelEmpId) {
                state.panel = null;
                openEmployee(state.panelEmpId, null, false);
            }
            else if (action === 'editEmployee') openEditEmployee(target.dataset.id);
            else if (action === 'toggleLock') {
                const id = target.dataset.id, nextStatus = target.dataset.next;
                target.disabled = true;
                try {
                    const res = await P.api('api/nhan-vien.php?action=cap-nhat-trang-thai&id=' + encodeURIComponent(id), {
                        method: 'POST',
                        body: { status: nextStatus }
                    });
                    store.staffDetails.set(id, mapApiStaff(res.data));
                    await loadDirectory();
                    state.panel = null;
                    await openEmployee(id, null, false);
                } catch (err) {
                    target.disabled = false;
                    const existing = body.querySelector('.be-alert.error');
                    if (existing) existing.remove();
                    body.querySelector('.be-panel-actions')?.insertAdjacentHTML('beforebegin', `<div class="be-alert error">${e(err.message)}</div>`);
                }
            }
            else if (action === 'tab') {
                state.tab = target.dataset.tab;
                closePanel(false);
                root.querySelector('#be-tab-' + state.tab)?.focus();
                if (state.tab === 'schedule') loadWeekSchedule();
                if (state.tab === 'results') loadResults();
            }
            else if (action === 'clear') { state.search = ''; state.page = 1; closePanel(false); content.querySelector('input[type=search]')?.focus(); }
            else if (action === 'filter') {
                const k = target.dataset.key, v = target.dataset.value;
                state[k] = v;
                state.page = 1;
                closePanel(false);
                if (state.tab === 'results' && (k === 'resultRole' || k === 'period')) loadResults();
            }
            else if (action === 'week' || action === 'today') {
                state.week = action === 'today' ? weekStart(today) : addDays(state.week, Number(target.dataset.step) * 7);
                closePanel(false);
                loadWeekSchedule();
            }
            else if (action === 'page') { state.page += Number(target.dataset.step); closePanel(false); }
            else if (action === 'employee' || action === 'result') openEmployee(target.dataset.id, target, action === 'result');
            else if (action === 'cycleShift') {
                const empId = target.dataset.id, day = target.dataset.date, curr = target.dataset.shift || 'morning';
                const next = SHIFT_ORDER[(SHIFT_ORDER.indexOf(curr) + 1) % SHIFT_ORDER.length];
                saveShiftCell(state.week, empId, day, next);
                draw();
            }
            else if (action === 'shift') {
                const s = store.staff.find(x => x.id === target.dataset.id), day = target.dataset.date;
                if (!s) return;
                const tasks = store.weekTasks.get(`${s.id}|${day}`) || [];
                const weeklyCount = days().reduce((sum, d) => sum + (store.weekTasks.get(`${s.id}|${d}`)?.length || 0), 0);
                const listHtml = tasks.length
                    ? `<div class="be-task-list">${tasks.map(t => `<div class="be-task-card"><strong>${e(t.bookingId)} · ${e(t.title)}</strong><span>${e(t.kind)}${t.pet ? ' · ' + e(t.pet) : ''} · ${e(t.status)}</span><div><small>${e(dtLabel(t.start))}${t.end ? ' → ' + e(dtLabel(t.end)) : ''}</small></div></div>`).join('')}</div>`
                    : '<p class="be-empty">Không có công việc được phân công ngày này.</p>';
                setPanel('shift:' + s.id + ':' + day, 'Phân công · ' + date(day), identity(s) + section('Công việc trong ngày', pairs([['Ngày', date(day)], ['Số công việc', tasks.length], ['Tổng công việc trong tuần', weeklyCount]]) + listHtml) + contact(s), target);
            }
            else if (action === 'issue') openIssueLevel1(target.dataset.issue, target);
            else if (action === 'issueEmployee') openIssueLevel2(target.dataset.id);
            else if (action === 'heat') {
                const data = report(), day = Number(target.dataset.day), hour = Number(target.dataset.hour);
                setPanel('heat:' + day + ':' + hour, 'Phân bố công việc', pairs([
                    ['Ngày trong tuần', ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'][day]],
                    ['Khung giờ', data.hours[hour] + ':00 – ' + (Number(data.hours[hour]) + 1) + ':00'],
                    ['Số công việc', data.heatmap[day][hour]],
                    ['Kỳ', data.range]
                ]), target);
            }
        });

        // Clear Liquid Glass tooltip for heatmap cells
        function showGlassTip(cell) {
            const data = report();
            const day = Number(cell.dataset.day), hour = Number(cell.dataset.hour), count = Number(cell.dataset.count || 0);
            const dayName = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'][day];
            glassTip.innerHTML = `<strong>${dayName} · ${data.hours?.[hour]}:00–${Number(data.hours?.[hour]) + 1}:00</strong><br>${count.toLocaleString('vi-VN')} công việc`;
            glassTip.hidden = false;
            const r = cell.getBoundingClientRect();
            const left = Math.max(8, Math.min(r.left + r.width / 2 - glassTip.offsetWidth / 2, window.innerWidth - glassTip.offsetWidth - 8));
            const top = r.top - glassTip.offsetHeight - 8 > 8 ? r.top - glassTip.offsetHeight - 8 : r.bottom + 8;
            glassTip.style.left = left + 'px';
            glassTip.style.top = top + 'px';
        }
        root.addEventListener('pointerover', event => {
            const cell = event.target.closest('.be-heat-cell');
            if (cell) showGlassTip(cell);
        });
        root.addEventListener('pointerout', event => {
            if (event.target.closest('.be-heat-cell')) glassTip.hidden = true;
        });
        root.addEventListener('focusin', event => {
            const cell = event.target.closest('.be-heat-cell');
            if (cell) showGlassTip(cell);
        });
        root.addEventListener('focusout', event => {
            if (event.target.closest('.be-heat-cell')) glassTip.hidden = true;
        });

        root.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                if (state.modalOpen) { closeCreateModal(); return; }
                const opened = root.querySelector('details[open]');
                if (opened) { opened.open = false; opened.querySelector('summary')?.focus(); }
                else if (!panel.hidden) closePanel();
            }
            if (event.target.matches('[role=tab]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
                event.preventDefault();
                const tabs = ['list', 'schedule', 'results'];
                let i = tabs.indexOf(state.tab);
                i = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (i + (event.key === 'ArrowRight' ? 1 : 2)) % 3;
                state.tab = tabs[i];
                closePanel(false);
                root.querySelector('#be-tab-' + state.tab)?.focus();
                if (state.tab === 'schedule') loadWeekSchedule();
                if (state.tab === 'results') loadResults();
            }
        });

        root.addEventListener('toggle', event => {
            if (event.target.matches('details[open]')) {
                root.querySelectorAll('details[open]').forEach(item => { if (item !== event.target) item.open = false; });
            }
        }, true);
        document.addEventListener('click', event => root.querySelectorAll('details[open]').forEach(item => { if (!item.contains(event.target)) item.open = false; }));

        draw();
        if (isLive) loadDirectory();
    }

    window.BranchEmployees = Object.freeze({ mount, normalize, weekStart });
    document.addEventListener('DOMContentLoaded', () => {
        const el = document.getElementById('branch-employees');
        if (el) mount(el);
    }, { once: true });
})();
