'use strict';

const addressList = $('#address-list');
const addressStatus = $('#address-status');
let addressItems = [];
let addressBusy = false;

async function loadAddresses() {
    addressStatus.textContent = 'Đang tải địa chỉ…';
    try {
        const { data } = await P.api('api/dia-chi.php?action=danh-sach');
        addressItems = data;
        P.mount('#address-list', addressItems.length ? addressItems.map(item => `
            <article class="panel">
                <h3>${esc(item.Ten_Nguoi_Nhan)} ${item.Mac_Dinh ? '<span class="pill">Mặc định</span>' : ''}</h3>
                <p>${esc([item.SDT, item.Dia_Chi, item.Phuong_Xa, item.Tinh_Thanh].join(' · '))}</p>
                <div class="button-row">
                    <button class="btn outline sm" type="button" data-address-action="edit" data-id="${esc(item.Ma_DC)}">Sửa</button>
                    <button class="btn outline sm" type="button" data-address-action="${item.Mac_Dinh ? 'bo-mac-dinh' : 'dat-mac-dinh'}" data-id="${esc(item.Ma_DC)}">${item.Mac_Dinh ? 'Bỏ mặc định' : 'Đặt mặc định'}</button>
                    <button class="btn outline sm" type="button" data-address-action="xoa" data-id="${esc(item.Ma_DC)}">Xóa</button>
                </div>
            </article>`).join('') : '<p class="hint">Bạn chưa lưu địa chỉ nhận hàng.</p>');
        addressStatus.textContent = '';
    } catch (error) {
        addressStatus.textContent = error.message;
        if (error.status === 401) P.profileError(error);
    }
}

async function writeAddress(action, id, body, feedback = addressStatus) {
    if (addressBusy) return;
    addressBusy = true;
    feedback.textContent = 'Đang lưu…';
    try {
        const params = new URLSearchParams({ action });
        if (id) params.set('id', id);
        const result = await P.api('api/dia-chi.php?' + params, { method: 'POST', body });
        closeModal();
        await loadAddresses();
        notify(result.message);
    } catch (error) {
        feedback.textContent = error.message;
        if (error.status === 401) P.profileError(error);
    } finally {
        addressBusy = false;
    }
}

async function addressForm(item) {
    modal(`<h2>${item ? 'Sửa địa chỉ' : 'Thêm địa chỉ'}</h2>
        <form id="address-form">
            <label class="field">Người nhận<input name="recipient_name" value="${esc(item?.Ten_Nguoi_Nhan)}" maxlength="100" required></label>
            <label class="field">Số điện thoại<input name="phone" type="tel" value="${esc(item?.SDT)}" pattern="0[0-9]{9}" required></label>
            <label class="field">Địa chỉ cụ thể<input name="address" value="${esc(item?.Dia_Chi)}" placeholder="Số nhà, tên đường" maxlength="255" required></label>
            <div class="two">
                <label class="field">Tỉnh / thành phố<input name="province" value="${esc(item?.Tinh_Thanh)}" maxlength="100" required></label>
                <label class="field">Phường / xã<input name="ward" value="${esc(item?.Phuong_Xa)}" maxlength="100" required></label>
            </div>
            <p class="error" role="status" id="address-error"></p>
            <button class="btn" type="submit">Lưu địa chỉ</button>
        </form>`);
    const form = $('#address-form');
    const nutLuu = form.querySelector('[type="submit"]');
    const thongBao = form.querySelector('#address-error');
    let boChon;
    nutLuu.disabled = true;
    thongBao.textContent = 'Đang tải danh mục địa chỉ…';
    form.addEventListener('submit', event => {
        event.preventDefault();
        if (!boChon || !boChon.kiemTra()) { form.reportValidity(); return; }
        if (!event.currentTarget.reportValidity()) return;
        const body = Object.fromEntries(new FormData(event.currentTarget));
        void writeAddress(item ? 'cap-nhat' : 'them', item?.Ma_DC, body, thongBao);
    });
    try {
        const { ganChonDiaChi } = await import('./DiaChiHanhChinh.js');
        boChon = await ganChonDiaChi(form);
        thongBao.textContent = '';
        nutLuu.disabled = false;
    } catch (loi) {
        thongBao.textContent = loi.message;
    }
}

$('#address-add').addEventListener('click', () => addressForm());
addressList.addEventListener('click', event => {
    const button = event.target.closest('[data-address-action]');
    const item = addressItems.find(row => row.Ma_DC === button?.dataset.id);
    if (!item || addressBusy) return;
    const action = button.dataset.addressAction;
    if (action === 'edit') addressForm(item);
    else if (action === 'xoa') {
        modal(`<h2>Xóa địa chỉ?</h2><p>${esc(item.Dia_Chi)}</p><div class="button-row"><button class="btn outline" type="button" onclick="closeModal()">Giữ lại</button><button class="btn" type="button" id="address-delete-confirm">Xóa địa chỉ</button></div><p id="address-delete-error" role="status"></p>`);
        $('#address-delete-confirm').addEventListener('click', () => writeAddress(action, item.Ma_DC, {}, $('#address-delete-error')));
    } else {
        void writeAddress(action, action === 'bo-mac-dinh' ? null : item.Ma_DC, {});
    }
});
void loadAddresses();
