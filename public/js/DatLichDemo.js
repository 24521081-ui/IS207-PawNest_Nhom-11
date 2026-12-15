'use strict';

const bookingDemo = {
    key: 'pawnest-appointment-preview-v1',
    pets: [
        { id: 'TC-DEMO-1', name: 'Mít', species: 'Chó', weight: 6, img: 'dog.jpg' },
        { id: 'TC-DEMO-2', name: 'Mun', species: 'Mèo', weight: null, img: 'cat.jpg' }
    ],
    branches: [
        { Ma_CN: 'CN01', Ten_CN: 'PawNest Thảo Điền', Dia_Chi: 'Chi nhánh mẫu' },
        { Ma_CN: 'CN02', Ten_CN: 'PawNest Phú Nhuận', Dia_Chi: 'Chi nhánh mẫu' }
    ],
    vouchers: {
        PAWDEMO: { discount: 30000, message: 'Đã áp dụng mã booking demo.' },
        HETHANDEMO: { message: 'Mã voucher demo đã hết hạn.' },
        SHOPDEMO: { message: 'Mã voucher demo này chỉ áp dụng cho đơn hàng.' }
    },
    depositLabels: { unpaid: 'Chưa thanh toán', waiting: 'Chờ xác nhận', paid: 'Đã xác nhận cọc', failed: 'Thanh toán thất bại' },
    quote(subtotal, code) {
        const discount = Math.min(subtotal, this.vouchers[code]?.discount ?? 0);
        return { subtotal, discount, total: subtotal - discount, code };
    },
    availabilityError(item, records) {
        const start = row => Date.parse(row.spaDate + 'T' + row.slot + ':00+07:00');
        const end = row => start(row) + row.duration * 60000;
        for (const other of records) {
            if (other.id === item.id || other.branchId !== item.branchId || other.status !== 'confirmed') continue;
            if (item.stay && other.stay && item.roomId && item.roomId === other.roomId &&
                item.checkin < other.checkout && other.checkin < item.checkout) return 'Phòng mẫu đã có lịch xác nhận trùng kỳ lưu trú.';
            if (item.spa && other.spa && start(item) < end(other) && start(other) < end(item)) {
                return 'Suất Grooming mẫu đã có lịch xác nhận trùng giờ.';
            }
        }
        return '';
    },
    statuses: { pending: 'Chờ duyệt', confirmed: 'Đã xác nhận', rejected: 'Đã từ chối', cancelled: 'Đã hủy' },
    url(page, params = {}) {
        return 'xem-truoc-fe.php?' + new URLSearchParams({ demo: 'dat-lich', man: page, ...params });
    },
    catalog(name, path) {
        if (name === 'branches') return this.branches;
        const { searchParams } = new URL(path, location.href);
        const branch = searchParams.get('ma_cn');
        if (!this.branches.some(row => row.Ma_CN === branch)) return [];
        if (name === 'services') {
            const cat = searchParams.get('loai_tc') === 'Mèo';
            return [{ Ma_DV: branch + (cat ? '-MEO' : '-CHO'), Ten_DV: cat ? 'Chải lông mèo' : 'Tắm và sấy',
                Thoi_Luong_Phut: cat ? 30 : 60, Gia_DV: cat ? 120000 : 180000 }];
        }
        return [
            { Ma_Loai_Phong: branch + '-A', Ten_Loai_Phong: 'Phòng tiêu chuẩn', Can_Nang_Toi_Da_Kg: null,
                Tong_Can_Nang_Toi_Da: null, Goi_Gia: [{ Ma_BG: 'DEM-A', Ten_Goi: 'Gói một đêm', Don_Gia: 250000 }] },
            { Ma_Loai_Phong: branch + '-B', Ten_Loai_Phong: 'Phòng nhỏ', Can_Nang_Toi_Da_Kg: 8,
                Tong_Can_Nang_Toi_Da: 8, Goi_Gia: [{ Ma_BG: 'DEM-B', Ten_Goi: 'Gói một đêm', Don_Gia: 180000 }] }
        ];
    },
    slots(day, minutes, arrival, departure) {
        if (!day) return [];
        return ['09:00', '11:30', '14:00', '16:00'].filter(time => {
            if (!arrival || !departure) return !arrival && !departure;
            const [hour, minute] = time.split(':').map(Number);
            const start = Date.parse(day + 'T00:00:00+07:00') + (hour * 60 + minute) * 60000;
            return start >= Date.parse(arrival + 'T14:00:00+07:00')
                && start + minutes * 60000 <= Date.parse(departure + 'T12:00:00+07:00');
        }).map(time => ({ time }));
    },
    records() {
        return JSON.parse(localStorage.getItem(this.key) ?? '[]');
    },
    async update(change) {
        const save = () => {
            const records = this.records();
            change(records);
            localStorage.setItem(this.key, JSON.stringify(records));
        };
        if (navigator.locks) await navigator.locks.request(this.key, save);
        else save();
    }
};

const demoRecordsView = $('#booking-demo-records');
if (demoRecordsView) {
    const staff = P.page === 'le-tan';
    const result = P.page === 'ket-qua';
    const params = new URLSearchParams(location.search);
    const activeBranch = bookingDemo.branches.find(row => row.Ma_CN === params.get('cn')) ?? bookingDemo.branches[0];
    const detailId = params.get('id');
    const date = params.get('ngay') ?? '';
    const pendingOnly = params.get('cho-duyet') === '1';
    const filters = { ngay: date, 'cho-duyet': pendingOnly ? '1' : '0' };
    let feedback = '';
    const detail = item => {
        const fields = [['Loại lịch', item.kind], ['Thú cưng', item.pet], ['Chi nhánh', item.branch]];
        if (item.stay) fields.push(['Kỳ lưu trú', item.checkin + ' 14:00 → ' + item.checkout + ' 12:00'],
            ['Phòng và gói', item.room + ' · ' + item.rate]);
        if (item.spa) fields.push(['Grooming', item.service + ' · ' + item.duration + ' phút'],
            ['Bắt đầu', item.spaDate + ' · ' + item.slot]);
        if (item.quote) fields.push(['Tạm tính demo', money(item.quote.subtotal)],
            ['Voucher demo', item.quote.code || 'Chưa áp dụng'], ['Giảm giá demo', money(item.quote.discount)],
            ['Tổng demo', money(item.quote.total)]);
        const deposit = item.deposit;
        if (deposit) {
            const paid = deposit.status === 'paid' ? deposit.required : 0;
            fields.push(['Cọc yêu cầu demo', money(deposit.required)], ['Đã cọc demo', money(paid)],
                ['Cọc còn thiếu demo', money(deposit.required - paid)],
                ['Trạng thái cọc demo', bookingDemo.depositLabels[deposit.status]]);
        }
        if (item.reason) fields.push(['Lý do từ chối', item.reason]);
        const action = (name, label) => `<button class="btn outline sm" type="button" data-booking-action="${name}" data-id="${esc(item.id)}">${label}</button>`;
        return `<div class="history-item"><h2>${esc(item.id)}</h2><p class="pill">${esc(bookingDemo.statuses[item.status])}</p>
            ${fields.map(([label, value]) => `<div class="row small"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}
            ${item.status === 'pending' ? `<div class="button-row">${staff
                ? `<div><label class="field">Lý do từ chối<textarea data-booking-reason maxlength="500"></textarea></label>
                    ${action('confirmed', 'Duyệt lịch demo')} ${action('rejected', 'Từ chối lịch demo')}</div>`
                    : action('cancelled', 'Hủy yêu cầu demo')}</div>
                ${!staff && deposit && deposit.status !== 'paid' ? `<div class="button-row">${deposit.status === 'waiting'
                    ? action('paid', 'Mô phỏng xác nhận cọc') + action('failed', 'Mô phỏng thanh toán thất bại')
                    : action('waiting', 'Thanh toán cọc mô phỏng')}</div>` : ''}` : ''}</div>`;

    };
    function showRecords() {
        try {
            const records = bookingDemo.records().filter(item => !staff || item.branchId === activeBranch.Ma_CN);
            const item = records.find(row => row.id === detailId);
            const title = result && item ? '<h2>Đã gửi yêu cầu</h2><p>Yêu cầu demo đã chuyển vào hàng đợi của chi nhánh.</p>' : '';
            const branches = staff ? '<nav class="button-row" aria-label="Chi nhánh lễ tân mẫu">' + bookingDemo.branches.map(row =>
                `<a class="btn outline sm" ${row === activeBranch ? 'aria-current="page"' : ''} href="${esc(bookingDemo.url('le-tan', { cn: row.Ma_CN, ...filters }))}">${esc(row.Ten_CN)}</a>`).join('') + '</nav>' : '';
            const visible = records.filter(row => (!pendingOnly || row.status === 'pending') &&
                (!date || (row.stay ? row.checkin : row.spaDate) === date));
            const staffList = `<form method="get" class="button-row">
                <input type="hidden" name="demo" value="dat-lich"><input type="hidden" name="man" value="le-tan">
                <input type="hidden" name="cn" value="${esc(activeBranch.Ma_CN)}">
                <label class="field">Ngày bắt đầu<input type="date" name="ngay" value="${esc(date)}"></label>
                <label><input type="checkbox" name="cho-duyet" value="1" ${pendingOnly ? 'checked' : ''}> Chỉ lịch chờ duyệt</label>
                <button class="btn outline sm" type="submit">Lọc lịch</button></form>
                ${visible.length ? `<div style="overflow-x:auto"><table><caption>Lịch demo theo chi nhánh</caption>
                <thead><tr><th scope="col">Lịch</th><th scope="col">Thú cưng</th><th scope="col">Ngày bắt đầu</th>
                <th scope="col">Dịch vụ / phòng</th><th scope="col">Cọc demo</th><th scope="col">Trạng thái lịch</th></tr></thead>
                <tbody>${visible.map(row => `<tr><td><a class="link" href="${esc(bookingDemo.url('le-tan', { cn: activeBranch.Ma_CN, ...filters, id: row.id }))}">Chi tiết ${esc(row.id.slice(-8))}</a></td>
                <td>${esc(row.pet)}</td><td>${esc(row.stay ? row.checkin : row.spaDate)}</td>
                <td>${esc([row.service, row.room].filter(Boolean).join(' · '))}</td>
                <td>${esc(bookingDemo.depositLabels[row.deposit?.status] ?? 'Chưa mô phỏng')}</td>
                <td>${esc(bookingDemo.statuses[row.status])}</td></tr>`).join('')}</tbody></table></div>` : '<p>Chưa có lịch demo phù hợp.</p>'}`;
            const content = staff ? (detailId ? item && detail(item) : staffList) : detailId
                ? item && detail(item)
                : records.map(row => `<div class="history-item"><b>${esc(row.id)} · ${esc(row.kind)}</b>
                    <p>${esc(row.pet)} · ${esc(row.branch)} · ${esc(bookingDemo.statuses[row.status])}</p>
                    <a class="link" href="${esc(bookingDemo.url('lich-su', { id: row.id }))}">Xem chi tiết</a></div>`).join('');
            P.mount('#booking-demo-records', branches + title + `<p role="status">${esc(feedback)}</p>` +
                (content || '<p>Chưa có lịch demo ở màn này.</p>') +
                (detailId ? `<a class="link" href="${esc(staff
                    ? bookingDemo.url('le-tan', { cn: activeBranch.Ma_CN, ...filters })
                    : bookingDemo.url('lich-su'))}">${staff ? 'Về danh sách lễ tân' : 'Về lịch sử demo'}</a>` : ''));
        } catch {
            demoRecordsView.textContent = 'Chưa đọc được lịch demo trong trình duyệt.';
        }
    }
    demoRecordsView.addEventListener('click', async event => {
        const button = event.target.closest('[data-booking-action]');
        if (!button || button.disabled) return;
        const { id, bookingAction } = button.dataset;
        const isDepositAction = ['waiting', 'paid', 'failed'].includes(bookingAction);
        if (!(staff ? ['confirmed', 'rejected'].includes(bookingAction) : isDepositAction || bookingAction === 'cancelled')) return;
        const reason = button.closest('.history-item')?.querySelector('[data-booking-reason]')?.value.trim() ?? '';
        if (bookingAction === 'rejected' && !reason) {
            demoRecordsView.querySelector('[role="status"]').textContent = 'Nhập lý do từ chối lịch demo.';
            button.closest('.history-item').querySelector('[data-booking-reason]').focus();
            return;
        }
        button.disabled = true;
        try {
            await bookingDemo.update(records => {
                const item = records.find(row => row.id === id && (!staff || row.branchId === activeBranch.Ma_CN));
                if (item?.status !== 'pending') {
                    feedback = 'Lịch này đã được xử lý.';
                    return;
                }
                if (isDepositAction) {
                    const from = item.deposit?.status;
                    const canUpdate = bookingAction === 'waiting' ? ['unpaid', 'failed'].includes(from) : from === 'waiting';
                    if (!canUpdate) {
                        feedback = 'Trạng thái cọc đã thay đổi. Vui lòng kiểm tra lại.';
                        return;
                    }
                    item.deposit.status = bookingAction;
                } else {
                    if (bookingAction === 'confirmed') {
                        feedback = item.deposit?.required && item.deposit.status !== 'paid'
                            ? 'Cọc demo chưa được xác nhận.'
                            : bookingDemo.availabilityError(item, records);
                        if (feedback) return;
                    }
                    item.status = bookingAction;
                    if (bookingAction === 'rejected') item.reason = reason;
                }
                feedback = 'Đã cập nhật lịch demo.';
            });
        } catch {
            feedback = 'Chưa lưu được thay đổi demo.';
        }
        showRecords();
    });
    window.addEventListener('storage', event => { if (event.key === bookingDemo.key) showRecords(); });
    window.addEventListener('pageshow', showRecords);
    showRecords();
}
