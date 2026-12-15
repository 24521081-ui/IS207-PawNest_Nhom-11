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
    let feedback = '';
    const detail = item => {
        const fields = [['Loại lịch', item.kind], ['Thú cưng', item.pet], ['Chi nhánh', item.branch]];
        if (item.stay) fields.push(['Kỳ lưu trú', item.checkin + ' 14:00 → ' + item.checkout + ' 12:00'],
            ['Phòng và gói', item.room + ' · ' + item.rate]);
        if (item.spa) fields.push(['Grooming', item.service + ' · ' + item.duration + ' phút'],
            ['Bắt đầu', item.spaDate + ' · ' + item.slot]);
        const action = (name, label) => `<button class="btn outline sm" type="button" data-booking-action="${name}" data-id="${esc(item.id)}">${label}</button>`;
        return `<div class="history-item"><h2>${esc(item.id)}</h2><p class="pill">${esc(bookingDemo.statuses[item.status])}</p>
            ${fields.map(([label, value]) => `<div class="row small"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}
            ${item.status === 'pending' ? `<div class="button-row">${staff
                ? action('confirmed', 'Duyệt lịch demo') + action('rejected', 'Từ chối lịch demo')
                : action('cancelled', 'Hủy yêu cầu demo')}</div>` : ''}</div>`;
    };
    function showRecords() {
        try {
            const records = bookingDemo.records().filter(item => !staff || item.branchId === activeBranch.Ma_CN);
            const item = records.find(row => row.id === detailId);
            const title = result && item ? '<h2>Đã gửi yêu cầu</h2><p>Yêu cầu demo đã chuyển vào hàng đợi của chi nhánh.</p>' : '';
            const branches = staff ? '<nav class="button-row" aria-label="Chi nhánh lễ tân mẫu">' + bookingDemo.branches.map(row =>
                `<a class="btn outline sm" ${row === activeBranch ? 'aria-current="page"' : ''} href="${esc(bookingDemo.url('le-tan', { cn: row.Ma_CN }))}">${esc(row.Ten_CN)}</a>`).join('') + '</nav>' : '';
            const content = staff ? records.map(detail).join('') : detailId
                ? item && detail(item)
                : records.map(row => `<div class="history-item"><b>${esc(row.id)} · ${esc(row.kind)}</b>
                    <p>${esc(row.pet)} · ${esc(row.branch)} · ${esc(bookingDemo.statuses[row.status])}</p>
                    <a class="link" href="${esc(bookingDemo.url('lich-su', { id: row.id }))}">Xem chi tiết</a></div>`).join('');
            P.mount('#booking-demo-records', branches + title + `<p role="status">${esc(feedback)}</p>` +
                (content || '<p>Chưa có lịch demo ở màn này.</p>') +
                (!staff && detailId ? `<a class="link" href="${esc(bookingDemo.url('lich-su'))}">Về lịch sử demo</a>` : ''));
        } catch {
            demoRecordsView.textContent = 'Chưa đọc được lịch demo trong trình duyệt.';
        }
    }
    demoRecordsView.addEventListener('click', async event => {
        const button = event.target.closest('[data-booking-action]');
        if (!button || button.disabled) return;
        const { id, bookingAction } = button.dataset;
        if (!((staff && ['confirmed', 'rejected'].includes(bookingAction)) || (!staff && bookingAction === 'cancelled'))) return;
        button.disabled = true;
        try {
            await bookingDemo.update(records => {
                const item = records.find(row => row.id === id && (!staff || row.branchId === activeBranch.Ma_CN));
                if (item?.status !== 'pending') throw new Error('Lịch này đã được xử lý.');
                item.status = bookingAction;
            });
            feedback = 'Đã cập nhật lịch demo.';
        } catch (error) {
            feedback = error.message === 'Lịch này đã được xử lý.' ? error.message : 'Chưa lưu được thay đổi demo.';
        }
        showRecords();
    });
    window.addEventListener('storage', event => { if (event.key === bookingDemo.key) showRecords(); });
    window.addEventListener('pageshow', showRecords);
    showRecords();
}
