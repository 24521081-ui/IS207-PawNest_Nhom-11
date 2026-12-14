'use strict';

const addressList = $('#address-list');

function renderAddresses() {
    P.mount('#address-list', state.addresses.length ? state.addresses.map(item => `
        <article class="panel">
            <h3>${esc(item.name)} ${item.primary ? '<span class="pill">Mặc định</span>' : ''}</h3>
            <p>${esc(item.phone)} · ${esc(item.address)}</p>
            <div class="button-row">
                <button class="btn outline sm" type="button" data-address-action="edit" data-id="${esc(item.id)}">Sửa</button>
                ${item.primary ? '' : `<button class="btn outline sm" type="button" data-address-action="default" data-id="${esc(item.id)}">Đặt mặc định</button>`}
                <button class="btn outline sm" type="button" data-address-action="delete" data-id="${esc(item.id)}">Xóa</button>
            </div>
        </article>`).join('') : '<p class="hint">Bạn chưa lưu địa chỉ nhận hàng.</p>');
}

function saveAddresses(items, preferred, message) {
    const primary = items.find(item => item.id === preferred) || items.find(item => item.primary) || items[0];
    const previous = state.addresses;
    const previousAddress = state.profile.address;
    state.addresses = items.map(item => ({ ...item, primary: item.id === primary?.id }));
    state.profile.address = primary?.address || '';
    if (!save()) {
        state.addresses = previous;
        state.profile.address = previousAddress;
        return;
    }
    closeModal();
    renderAddresses();
    notify(message);
}

function addressForm(item) {
    modal(`<h2>${item ? 'Sửa địa chỉ' : 'Thêm địa chỉ'}</h2>
        <form id="address-form">
            <label class="field">Người nhận<input name="name" value="${esc(item?.name)}" maxlength="100" required></label>
            <label class="field">Số điện thoại<input name="phone" type="tel" value="${esc(item?.phone)}" pattern="0[0-9]{9}" required></label>
            <label class="field">Địa chỉ<textarea name="address" maxlength="250" required>${esc(item?.address)}</textarea></label>
            <p class="error" role="alert" id="address-error"></p>
            <button class="btn" type="submit">Lưu địa chỉ mẫu</button>
        </form>`);
    $('#address-form').addEventListener('submit', event => {
        event.preventDefault();
        const { name, phone, address } = Object.fromEntries(new FormData(event.currentTarget));
        if (!name.trim() || !address.trim()) {
            $('#address-error').textContent = 'Nhập tên người nhận và địa chỉ.';
            return;
        }
        const next = { id: item?.id || P.id('DC'), name: name.trim(), phone, address: address.trim(), primary: !!item?.primary };
        saveAddresses(item ? state.addresses.map(row => row.id === next.id ? next : row) : [...state.addresses, next], null, 'Đã lưu địa chỉ mẫu.');
    });
}

$('#address-add').addEventListener('click', () => addressForm());
addressList.addEventListener('click', event => {
    const button = event.target.closest('[data-address-action]');
    const item = state.addresses.find(row => row.id === button?.dataset.id);
    if (!item) return;
    switch (button.dataset.addressAction) {
        case 'edit':
            addressForm(item);
            break;
        case 'default':
            saveAddresses(state.addresses, item.id, 'Đã đặt địa chỉ mặc định.');
            break;
        case 'delete':
            modal(`<h2>Xóa địa chỉ?</h2><p>${esc(item.address)}</p><div class="button-row"><button class="btn outline" type="button" onclick="closeModal()">Giữ lại</button><button class="btn" type="button" id="address-delete-confirm">Xóa địa chỉ</button></div>`);
            $('#address-delete-confirm').addEventListener('click', () => saveAddresses(state.addresses.filter(row => row.id !== item.id), null, 'Đã xóa địa chỉ mẫu.'));
            break;
    }
});
renderAddresses();
