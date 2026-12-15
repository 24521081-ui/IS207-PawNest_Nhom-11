'use strict';

const isBookingDemo = source.bookingDemo === true;
const bookingLists = {
    branches: { key: '', rows: [], status: '' },
    services: { key: '', rows: [], status: '' },
    rooms: { key: '', rows: [], status: '' }
};
const bookingQuery = new URLSearchParams(location.search);
const modeFromUrl = bookingQuery.get('dich-vu');
let branchFromUrl = bookingQuery.get('cn');
let serviceFromUrl = bookingQuery.get('goi');
let branchLinkInvalid = false;
let serviceLinkInvalid = false;
const loginParams = Object.fromEntries(
    ['dich-vu', 'cn', 'goi'].filter(key => bookingQuery.has(key)).map(key => [key, bookingQuery.get(key)])
);
if (serviceFromUrl !== null) booking.service = '';
if (['spa', 'luu-tru', 'ket-hop'].includes(modeFromUrl) &&
    performance.getEntriesByType('navigation')[0]?.type !== 'reload') {
    booking.spa = modeFromUrl !== 'luu-tru';
    booking.stay = modeFromUrl !== 'spa';
}
if (!isBookingDemo) booking.slot = '';

function selectedRow(rows, field, value) {
    return rows.find(row => row[field] === value);
}

function resolveBookingLink(rows, idField, nameField, id, legacyName) {
    const direct = selectedRow(rows, idField, id);
    if (direct || !legacyName) return direct;
    // Tên cũ chỉ đủ để khôi phục khi khớp duy nhất với danh mục đang bán.
    const matches = rows.filter(row => row[nameField] === legacyName);
    return matches.length === 1 ? matches[0] : undefined;
}

function forgetBookingHint(...keys) {
    for (const key of keys) {
        bookingQuery.delete(key);
        delete loginParams[key];
    }
    const search = bookingQuery.toString();
    history.replaceState(history.state, '', location.pathname + (search ? '?' + search : '') + location.hash);
}

function roomWeightStatus(room, weight) {
    const limits = [room.Can_Nang_Toi_Da_Kg, room.Tong_Can_Nang_Toi_Da];
    if (limits.some(limit => limit !== null &&
        ((typeof limit !== 'number' && typeof limit !== 'string') || !Number.isFinite(Number(limit)) || Number(limit) <= 0))) {
        return 'unknown';
    }
    const restricted = limits.filter(limit => limit !== null);
    if (!restricted.length) return 'allowed';
    if (!(weight > 0)) return 'missing';
    return restricted.every(limit => weight <= Number(limit)) ? 'allowed' : 'over';
}

// Each request owns its list until a different pet or branch replaces it.
function readBookingList(name, path) {
    if (bookingLists[name].key === path) return;
    const list = { key: path, status: path ? 'loading' : '', rows: [] };
    bookingLists[name] = list;
    if (!path) return;
    if (isBookingDemo) {
        list.rows = bookingDemo.catalog(name, path);
        list.status = 'ready';
        return;
    }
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
    const pets = isBookingDemo ? bookingDemo.pets : state.pets;
    let content;
    if (!isBookingDemo && source.role !== 'VT01') content = 'Đặt lịch dành cho tài khoản khách hàng.';
    else if (!isBookingDemo && petListStatus === 'expired') content = 'Phiên đăng nhập đã hết hạn. <a class="link" href="' +
        esc(P.url('dang-nhap', { next: 'dat-lich', ...loginParams })) + '">Đăng nhập lại</a>';
    else if (!isBookingDemo && petListStatus === 'error') content = esc(petListError) +
        ' <button type="button" class="link" data-retry="pets">Tải lại danh sách thú</button>';
    else if (!isBookingDemo && petListStatus === 'loading') content = 'Đang tải danh sách thú cưng…';
    else content = pets.map(pet => `<button type="button" class="choice pet-choice ${pet.id === booking.pet ? 'active' : ''}"
        data-pet="${esc(pet.id)}" aria-pressed="${pet.id === booking.pet}"><img src="${esc(P.img(pet.img))}" alt="">
        <div><b>${esc(pet.name)}</b><span>${esc([pet.species, pet.weight && pet.weight + ' kg'].filter(Boolean).join(' · '))}</span></div></button>`).join('') || 'Chưa có thú cưng. Thêm hồ sơ để chọn thú cho lịch này.';
    P.mount('#booking-pets', content);
}

function bookingPet(id) {
    if (isBookingDemo) return bookingDemo.pets.find(item => item.id === id);
    return petListStatus === 'ready' && state.pets.find(item => item.id === id);
}

let demoSelection;
let appliedVoucher = '';
let voucherMessage = '';
let savingDemo = false;
function updateBookingDemo({ pet, branch, room, rate, service, mode, today, summary }) {
    const validStay = booking.checkin >= today && booking.checkout > booking.checkin;
    const validSpaDate = booking.spaDate >= today;
    const slots = service && validSpaDate && (!booking.stay || validStay)
        ? bookingDemo.slots(booking.spaDate, Number(service.Thoi_Luong_Phut),
            booking.stay ? booking.checkin : '', booking.stay ? booking.checkout : '')
        : [];
    if (!slots.some(item => item.time === booking.slot)) booking.slot = '';
    selectOptions('#booking-slot', slots, 'time', row => row.time, booking.slot, 'Chọn khung giờ mẫu');
    if (booking.spa) {
        summary.push(['Giờ chăm sóc', booking.slot]);
        if (booking.stay && service && validSpaDate && validStay && !slots.length) {
            $('#spa-date-error').textContent = 'Không có suất mẫu nằm trọn trong kỳ lưu trú ngày này.';
        }
    }
    const problem = !pet || !branch || !mode ? 'Chọn thú cưng, loại lịch và chi nhánh.'
        : booking.stay && (!validStay || !room || !rate) ? 'Chọn kỳ lưu trú hợp lệ, loại phòng và gói.'
        : booking.spa && (!validSpaDate || !service || !booking.slot) ? 'Chọn dịch vụ, ngày và khung giờ chăm sóc mẫu.' : '';
    const nights = validStay ? (Date.parse(booking.checkout) - Date.parse(booking.checkin)) / 86400000 : 0;
    const subtotal = (booking.spa && service ? Number(service.Gia_DV) : 0)
        + (booking.stay && rate ? nights * Number(rate.Don_Gia) : 0);
    const quote = bookingDemo.quote(subtotal, appliedVoucher);
    summary.push(['Tạm tính demo', money(quote.subtotal)], ['Giảm giá demo', money(quote.discount)],
        ['Tổng demo', money(quote.total)]);
    $('#booking-voucher-status').textContent = voucherMessage;
    $('#remove-booking-voucher').disabled = !appliedVoucher;
    $('#booking-demo-status').textContent = savingDemo ? 'Đang lưu yêu cầu demo…' : problem || 'Thông tin đã sẵn sàng để gửi yêu cầu demo.';
    $('#booking-submit').disabled = Boolean(problem) || savingDemo;
    demoSelection = problem ? null : {
        kind: { spa: 'Grooming', 'luu-tru': 'Lưu trú', 'ket-hop': 'Kết hợp' }[mode],
        branchId: branch.Ma_CN, branch: branch.Ten_CN, pet: pet.name,
        quote, deposit: { required: Math.min(50000, quote.total), status: 'unpaid' },
        stay: booking.stay, checkin: booking.checkin, checkout: booking.checkout, roomId: room?.Ma_Loai_Phong,
        room: room?.Ten_Loai_Phong, rate: rate?.Ten_Goi,
        spa: booking.spa, service: service?.Ten_DV, duration: service?.Thoi_Luong_Phut,
        spaDate: booking.spaDate, slot: booking.slot
    };
}

async function submitBookingDemo() {
    render();
    if (savingDemo || !demoSelection) return;
    const record = { ...demoSelection, id: 'DL-DEMO-' + crypto.randomUUID(), status: 'pending' };
    savingDemo = true;
    render();
    try {
        await bookingDemo.update(records => records.unshift(record));
    } catch {
        savingDemo = false;
        render();
        $('#booking-demo-status').textContent = 'Chưa lưu được lịch demo. Vui lòng thử lại.';
        return;
    }
    try { sessionStorage.removeItem(bookingDraftKey); } catch { /* Lịch đã lưu trong localStorage. */ }
    location.assign(bookingDemo.url('ket-qua', { id: record.id }));
}

function renderBooking() {
    renderBookingPets();
    const pet = bookingPet(booking.pet);
    readBookingList('branches', (isBookingDemo || source.role === 'VT01') ? 'api/chi-nhanh.php?action=danh-sach-hoat-dong' : '');
    const branches = bookingLists.branches;
    if (branches.status === 'ready' && branchFromUrl !== null) {
        const legacyName = /^\d+$/.test(branchFromUrl) ? source.branches[Number(branchFromUrl)] : undefined;
        const linkedBranch = resolveBookingLink(branches.rows, 'Ma_CN', 'Ten_CN', branchFromUrl, legacyName);
        const linkedBranchId = linkedBranch?.Ma_CN ?? null;
        if (linkedBranchId !== booking.branch) {
            booking.service = '';
            booking.room = '';
            booking.packageId = '';
        }
        booking.branch = linkedBranchId;
        branchLinkInvalid = !linkedBranch;
        branchFromUrl = null;
    }
    const branch = selectedRow(branches.rows, 'Ma_CN', booking.branch);
    if (branches.status === 'ready' && !branch) booking.branch = null;
    P.mount('#booking-branches', listMessage('branches', 'Chưa có chi nhánh hoạt động.') ||
        branches.rows.map(row => `<button type="button" class="choice ${row === branch ? 'active' : ''}" data-branch="${esc(row.Ma_CN)}"
        aria-pressed="${row === branch}"><b>${esc(row.Ten_CN)}</b><span>${esc(row.Dia_Chi)}</span></button>`).join(''));

    const mode = booking.stay && booking.spa ? 'ket-hop' : booking.stay ? 'luu-tru' : booking.spa ? 'spa' : '';
    for (const radio of document.querySelectorAll('#booking-types input')) radio.checked = radio.value === mode;
    $('#booking-branch-hint').hidden = !branchLinkInvalid && (!mode || Boolean(pet && branch));
    $('#booking-branch-hint').textContent = branchLinkInvalid
        ? 'Chi nhánh trong liên kết không còn khớp. Vui lòng chọn lại chi nhánh.'
        : 'Chọn thú cưng và chi nhánh để xem dịch vụ phù hợp.';
    $('#stay-section').hidden = !(pet && branch && booking.stay);
    $('#spa-section').hidden = !(pet && branch && booking.spa);
    $('#booking-spa-step').textContent = booking.stay ? '5' : '4';

    const query = new URLSearchParams({ action: 'danh-sach-cong-khai', ma_cn: booking.branch || '', loai_tc: pet?.species || '' });
    readBookingList('services', pet && branch && booking.spa ? 'api/dich-vu.php?' + query : '');
    query.set('so_luong_thu', '1');
    const weight = Number(pet?.weight);
    if (weight > 0) {
        query.set('can_nang_lon_nhat', pet.weight);
        query.set('tong_can_nang', pet.weight);
    }
    readBookingList('rooms', pet && branch && booking.stay ? 'api/loai-phong.php?' + query : '');
    const services = bookingLists.services, rooms = bookingLists.rooms;
    if (services.status === 'ready' && serviceFromUrl !== null) {
        const legacyName = source.services.find(item => item.id === serviceFromUrl)?.name;
        const linkedService = resolveBookingLink(services.rows, 'Ma_DV', 'Ten_DV', serviceFromUrl, legacyName);
        booking.service = linkedService?.Ma_DV ?? '';
        serviceLinkInvalid = !linkedService;
        serviceFromUrl = null;
    }
    const service = selectedRow(services.rows, 'Ma_DV', booking.service);
    const roomStatuses = rooms.rows.map(row => ({ row, status: roomWeightStatus(row, weight) }));
    const eligibleRooms = roomStatuses.filter(item => item.status === 'allowed').map(item => item.row);
    const room = selectedRow(eligibleRooms, 'Ma_Loai_Phong', booking.room);
    const rates = room?.Goi_Gia || [];
    const rate = selectedRow(rates, 'Ma_BG', booking.packageId);
    if (services.status === 'ready' && !service) booking.service = '';
    if (rooms.status === 'ready' && !room) booking.room = '';
    if (rooms.status === 'ready' && !rate) booking.packageId = '';
    selectOptions('#booking-service', services.rows, 'Ma_DV', row =>
        row.Ten_DV + ' · ' + row.Thoi_Luong_Phut + ' phút · ' + money(row.Gia_DV), booking.service, 'Chọn dịch vụ');
    selectOptions('#booking-room', eligibleRooms, 'Ma_Loai_Phong', row => row.Ten_Loai_Phong, booking.room, 'Chọn loại phòng');
    selectOptions('#booking-package', rates, 'Ma_BG', row => row.Ten_Goi + ' · ' + money(row.Don_Gia), booking.packageId, 'Chọn gói');
    const serviceMessage = listMessage('services', 'Chưa có dịch vụ phù hợp.');
    P.mount('#service-status', [serviceMessage, serviceLinkInvalid
        ? 'Dịch vụ trong liên kết không còn khớp. Vui lòng chọn lại dịch vụ.' : ''].filter(Boolean).join(' '));
    const roomMessages = [listMessage('rooms', 'Chưa có loại phòng phù hợp.')];
    if (roomStatuses.some(item => item.status === 'missing')) {
        const profileUrl = P.url('tai-khoan-sua-thu-cung', { id: pet.id });
        if (isBookingDemo) roomMessages.push('Thú mẫu thiếu cân nặng. Hãy chọn phòng không giới hạn hoặc chọn thú mẫu có cân nặng.');
        else roomMessages.push('Để chọn loại phòng có giới hạn cân nặng, hãy bổ sung cân nặng trong <a class="link" href="' +
            esc(profileUrl) + '">Hồ sơ thú cưng</a>.');
    }
    if (roomStatuses.some(item => item.status === 'unknown')) {
        roomMessages.push('Một số loại phòng chưa có đủ thông tin về giới hạn cân nặng.');
    }
    P.mount('#room-status', roomMessages.filter(Boolean).join(' '));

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
    if (isBookingDemo) updateBookingDemo({ pet, branch, room, rate, service, mode, today, summary });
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
    if (pet && bookingPet(pet)) booking.pet = pet;
    if (branch && selectedRow(bookingLists.branches.rows, 'Ma_CN', branch)) {
        if (booking.branch !== branch) {
            booking.service = '';
            booking.room = '';
            booking.packageId = '';
        }
        booking.branch = branch;
        branchLinkInvalid = false;
        if (serviceFromUrl === null) {
            serviceLinkInvalid = false;
            forgetBookingHint('cn', 'goi');
        } else {
            forgetBookingHint('cn');
        }
    }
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
        if (key === 'service') {
            serviceLinkInvalid = false;
            forgetBookingHint('goi');
        }
        render();
    });
}
if (isBookingDemo) {
    const voucherInput = $('#booking-voucher');
    const applyVoucher = () => {
        const code = voucherInput.value.trim().toUpperCase();
        const voucher = bookingDemo.vouchers[code];
        appliedVoucher = voucher?.discount ? code : '';
        voucherMessage = voucher?.message || (code ? 'Mã voucher demo không hợp lệ.' : 'Nhập mã voucher demo.');
        voucherInput.setAttribute('aria-invalid', String(!appliedVoucher));
        render();
    };
    $('#apply-booking-voucher').addEventListener('click', applyVoucher);
    voucherInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            applyVoucher();
        }
    });
    voucherInput.addEventListener('input', () => {
        appliedVoucher = '';
        voucherMessage = '';
        voucherInput.removeAttribute('aria-invalid');
        render();
    });
    $('#remove-booking-voucher').addEventListener('click', () => {
        voucherInput.value = '';
        voucherInput.dispatchEvent(new Event('input'));
        voucherInput.focus();
    });
    $('#booking-slot').addEventListener('change', event => {
        booking.slot = event.target.value;
        render();
    });
    $('#booking-submit').addEventListener('click', submitBookingDemo);
}
P.pageRender = renderBooking;
render();
