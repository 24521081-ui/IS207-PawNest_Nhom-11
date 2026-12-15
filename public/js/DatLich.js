'use strict';

const bookingLists = {
    branches: { key: '', rows: [], status: '' },
    services: { key: '', rows: [], status: '' },
    rooms: { key: '', rows: [], status: '' }
};
const modeFromUrl = new URLSearchParams(location.search).get('dich-vu');
if (['spa', 'luu-tru', 'ket-hop'].includes(modeFromUrl) &&
    performance.getEntriesByType('navigation')[0]?.type !== 'reload') {
    booking.spa = modeFromUrl !== 'luu-tru';
    booking.stay = modeFromUrl !== 'spa';
}
booking.slot = '';

function selectedRow(rows, field, value) {
    return rows.find(row => row[field] === value);
}

// Each request owns its list until a different pet or branch replaces it.
function readBookingList(name, path) {
    if (bookingLists[name].key === path) return;
    const list = { key: path, status: path ? 'loading' : '', rows: [] };
    bookingLists[name] = list;
    if (!path) return;
    P.api(path).then(({ data }) => {
        if (!Array.isArray(data)) throw new Error('Danh sách trả về chưa hợp lệ.');
        list.rows = data;
        list.status = 'ready';
    }).catch(error => {
        list.status = 'error';
        list.message = error.message;
    }).finally(() => {
        if (bookingLists[name] === list) render();
    });
}

function listMessage(name, whenEmpty) {
    const list = bookingLists[name];
    if (list.status === 'loading') return 'Đang tải…';
    if (list.status === 'error') return esc(list.message) +
        ' <button type="button" class="link" data-retry="' + name + '">Thử lại</button>';
    if (list.status === 'ready' && !list.rows.length) return whenEmpty;
    return '';
}

function selectOptions(selector, rows, field, label, current, prompt) {
    const select = $(selector);
    select.replaceChildren(new Option(prompt, ''), ...rows.map(row => new Option(label(row), row[field])));
    select.value = current || '';
    select.disabled = !rows.length;
}

function renderBookingPets() {
    let content;
    if (source.role !== 'VT01') content = 'Đặt lịch dành cho tài khoản khách hàng.';
    else if (petListStatus === 'expired') content = 'Phiên đăng nhập đã hết hạn. <a class="link" href="' +
        esc(P.url('dang-nhap', { next: 'dat-lich' })) + '">Đăng nhập lại</a>';
    else if (petListStatus === 'error') content = esc(petListError) +
        ' <button type="button" class="link" data-retry="pets">Tải lại danh sách thú</button>';
    else if (petListStatus === 'loading') content = 'Đang tải danh sách thú cưng…';
    else content = state.pets.map(pet => `<button type="button" class="choice pet-choice ${pet.id === booking.pet ? 'active' : ''}"
        data-pet="${esc(pet.id)}" aria-pressed="${pet.id === booking.pet}"><img src="${esc(P.img(pet.img))}" alt="">
        <div><b>${esc(pet.name)}</b><span>${esc([pet.species, pet.weight && pet.weight + ' kg'].filter(Boolean).join(' · '))}</span></div></button>`).join('') || 'Chưa có thú cưng. Thêm hồ sơ để chọn thú cho lịch này.';
    P.mount('#booking-pets', content);
}

function renderBooking() {
    renderBookingPets();
    const pet = petListStatus === 'ready' && state.pets.find(item => item.id === booking.pet);
    readBookingList('branches', source.role === 'VT01' ? 'api/chi-nhanh.php?action=danh-sach-hoat-dong' : '');
    const branches = bookingLists.branches;
    const branch = selectedRow(branches.rows, 'Ma_CN', booking.branch);
    if (branches.status === 'ready' && !branch) booking.branch = null;
    P.mount('#booking-branches', listMessage('branches', 'Chưa có chi nhánh hoạt động.') ||
        branches.rows.map(row => `<button type="button" class="choice ${row === branch ? 'active' : ''}" data-branch="${esc(row.Ma_CN)}"
        aria-pressed="${row === branch}"><b>${esc(row.Ten_CN)}</b><span>${esc(row.Dia_Chi)}</span></button>`).join(''));

    const mode = booking.stay && booking.spa ? 'ket-hop' : booking.stay ? 'luu-tru' : booking.spa ? 'spa' : '';
    for (const radio of document.querySelectorAll('#booking-types input')) radio.checked = radio.value === mode;
    $('#booking-branch-hint').hidden = !mode || Boolean(pet && branch);
    $('#booking-branch-hint').textContent = 'Chọn thú cưng và chi nhánh để xem dịch vụ phù hợp.';
    $('#stay-section').hidden = !(pet && branch && booking.stay);
    $('#spa-section').hidden = !(pet && branch && booking.spa);
    $('#booking-spa-step').textContent = booking.stay ? '5' : '4';

    const query = new URLSearchParams({ action: 'danh-sach-cong-khai', ma_cn: booking.branch || '', loai_tc: pet?.species || '' });
    readBookingList('services', pet && branch && booking.spa ? 'api/dich-vu.php?' + query : '');
    query.set('so_luong_thu', '1');
    if (Number(pet?.weight) > 0) {
        query.set('can_nang_lon_nhat', pet.weight);
        query.set('tong_can_nang', pet.weight);
    }
    readBookingList('rooms', pet && branch && booking.stay ? 'api/loai-phong.php?' + query : '');
    const services = bookingLists.services, rooms = bookingLists.rooms;
    const service = selectedRow(services.rows, 'Ma_DV', booking.service);
    const room = selectedRow(rooms.rows, 'Ma_Loai_Phong', booking.room);
    const rates = room?.Goi_Gia || [];
    const rate = selectedRow(rates, 'Ma_BG', booking.packageId);
    if (services.status === 'ready' && !service) booking.service = '';
    if (rooms.status === 'ready' && !room) booking.room = '';
    if (rooms.status === 'ready' && !rate) booking.packageId = '';
    selectOptions('#booking-service', services.rows, 'Ma_DV', row =>
        row.Ten_DV + ' · ' + row.Thoi_Luong_Phut + ' phút · ' + money(row.Gia_DV), booking.service, 'Chọn dịch vụ');
    selectOptions('#booking-room', rooms.rows, 'Ma_Loai_Phong', row => row.Ten_Loai_Phong, booking.room, 'Chọn loại phòng');
    selectOptions('#booking-package', rates, 'Ma_BG', row => row.Ten_Goi + ' · ' + money(row.Don_Gia), booking.packageId, 'Chọn gói');
    P.mount('#service-status', listMessage('services', 'Chưa có dịch vụ phù hợp.'));
    P.mount('#room-status', listMessage('rooms', 'Chưa có loại phòng phù hợp.'));

    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    $('#booking-checkin').min = today;
    $('#booking-checkin').value = booking.checkin;
    $('#booking-checkout').min = booking.checkin || today;
    $('#booking-checkout').value = booking.checkout;
    $('#stay-error').hidden = !(booking.checkin && booking.checkout && booking.checkout <= booking.checkin);
    const date = $('#booking-spa-date');
    date.min = booking.stay && booking.checkin > today ? booking.checkin : today;
    date.max = booking.stay ? booking.checkout : '';
    date.value = booking.spaDate;
    $('#spa-date-error').textContent = date.validity.rangeUnderflow || date.validity.rangeOverflow
        ? 'Chọn ngày chăm sóc từ hôm nay và trong kỳ lưu trú nếu đặt kết hợp.' : '';

    const summary = [['Thú cưng', pet?.name], ['Chi nhánh', branch?.Ten_CN]];
    if (booking.stay) summary.push(['Ngày nhận', booking.checkin], ['Ngày trả', booking.checkout],
        ['Loại phòng', room?.Ten_Loai_Phong], ['Gói lưu trú', rate && rate.Ten_Goi + ' · ' + money(rate.Don_Gia)]);
    if (booking.spa) summary.push(['Ngày chăm sóc', booking.spaDate],
        ['Grooming', service && service.Ten_DV + ' · ' + money(service.Gia_DV)]);
    P.mount('#booking-summary', summary.map(([label, value]) =>
        `<div class="row small"><span>${esc(label)}</span><b>${esc(value || 'Chưa chọn')}</b></div>`).join(''));
    P.draft();
}

document.addEventListener('click', event => {
    const button = event.target.closest('[data-pet], #booking-branches [data-branch], [data-retry]');
    if (!button) return;
    const { pet, branch, retry } = button.dataset;
    if (retry === 'pets') {
        void refreshPets().catch(() => {});
        return;
    }
    if (Object.hasOwn(bookingLists, retry)) bookingLists[retry].key = '';
    if (pet && petListStatus === 'ready' && state.pets.some(item => item.id === pet)) booking.pet = pet;
    if (branch && selectedRow(bookingLists.branches.rows, 'Ma_CN', branch)) booking.branch = branch;
    render();
});
$('#booking-types').addEventListener('change', event => {
    booking.stay = event.target.value !== 'spa';
    booking.spa = event.target.value !== 'luu-tru';
    render();
});
for (const [id, key] of [['checkin','checkin'], ['checkout','checkout'], ['service','service'],
    ['spa-date','spaDate'], ['room','room'], ['package','packageId']]) {
    $('#booking-' + id).addEventListener('change', event => {
        booking[key] = event.target.value;
        render();
    });
}
P.pageRender = renderBooking;
render();
