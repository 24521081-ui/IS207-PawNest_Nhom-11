'use strict';

const orderView = $('#history-view');
const orderParams = new URLSearchParams(location.search);

async function showCustomerOrders() {
    const id = orderParams.get('id');
    try {
        if (P.page === 'tai-khoan-chi-tiet-don-hang') {
            const { data } = await P.api('api/don-hang.php?action=chi-tiet&id=' + encodeURIComponent(id ?? ''));
            orderView.innerHTML = `<div class="panel"><h2>${esc(data.Ma_DH)}</h2>
                <p data-order-header-status>${esc(data.Trang_Thai)} · ${esc(data.Ma_CN)} · ${esc(data.Phuong_Thuc_TT)}</p>
                <p>${esc(data.Ten_Nguoi_Nhan)} · ${esc(data.Dia_Chi_Giao_Hang)}</p>
                ${data.items.map(item => `<div class="row small"><span>${esc(item.Ten_Hang_Khi_Dat)} × ${item.So_Luong}</span><b>${money(item.Don_Gia_Khi_Dat * item.So_Luong)}</b></div>`).join('')}
                <div class="row total"><span>Tổng cộng</span><b>${money(data.Tong_Tien)}</b></div>
                <a class="btn outline" href="${P.url('tai-khoan-don-hang')}">Về danh sách</a></div>`;
            const cancel = data.Phuong_Thuc_TT === 'COD' && ['Chờ Thanh Toán', 'Chờ Xử Lý', 'Đang Chuẩn Bị'].includes(data.Trang_Thai);
            const returnAll = data.Trang_Thai === 'Hoàn Thành';
            if (cancel || returnAll) addOrderAction(data.Ma_DH, cancel);
            if (data.Phuong_Thuc_TT === 'Trực Tuyến' && data.Trang_Thai === 'Chờ Thanh Toán') {
                const panel = document.createElement('div');
                orderView.append(panel);
                await P.showOrderDemoPayment(panel, data.Ma_DH, capNhat => {
                    const dongTrangThai = orderView.querySelector('[data-order-header-status]');
                    if (dongTrangThai && capNhat?.Trang_Thai_Don) {
                        dongTrangThai.textContent = `${capNhat.Trang_Thai_Don} · ${data.Ma_CN} · ${data.Phuong_Thuc_TT}`;
                    }
                });
            }
            return;
        }
        const { data } = await P.api('api/don-hang.php?' + new URLSearchParams({ action: 'danh-sach', page: orderParams.get('page') || '1', nhom:orderParams.get('nhom') || '' }));
        orderView.innerHTML = data.items.length ? data.items.map(item => `<article class="panel"><div class="row">
            <h3><a href="${esc(P.url('tai-khoan-chi-tiet-don-hang', { id: item.Ma_DH }))}">${P.serviceCode(item.Ma_DH)}</a></h3>
            <b>${money(item.Tong_Tien)}</b></div><p>${esc(item.Ma_CN)} · ${esc(item.Trang_Thai)} · ${P.serviceTime(item.Ngay_Tao)}</p></article>`).join('')
            : empty('Bạn chưa có đơn hàng');
        const controls = document.createElement('div');
        controls.className = 'button-row';
        for (const [visible, page, label] of [[data.page > 1, data.page - 1, 'Trang trước'], [data.has_more, data.page + 1, 'Trang sau']]) {
            if (!visible) continue;
            const link = document.createElement('a');
            link.className = 'btn outline';
            link.href = P.url('tai-khoan-don-hang', { page, ...(orderParams.has('nhom') ? {nhom:orderParams.get('nhom')} : {}) });
            link.textContent = label;
            controls.append(link);
        }
        orderView.prepend(Object.assign(document.createElement('div'),{innerHTML:`<div class="button-row"><a class="btn outline sm" href="${P.url('tai-khoan-don-hang')}">Tất cả đơn</a><a class="btn outline sm" href="${P.url('tai-khoan-don-hang',{nhom:'dang-xu-ly'})}">Đang xử lý</a></div>`}));
        orderView.append(controls);
    } catch (error) {
        orderView.textContent = error.message;
        if (error.status === 401) P.profileError(error);
    }
}

function addOrderAction(id, cancel) {
    const button = document.createElement('button');
    const label = cancel ? 'Hủy đơn' : 'Yêu cầu trả toàn bộ đơn';
    button.className = 'btn outline';
    button.type = 'button';
    button.textContent = label;
    orderView.querySelector('.panel').append(button);
    button.addEventListener('click', () => {
        modal(`<h2>${label}</h2><form id="order-action"><label class="field">Lý do<textarea name="reason" required maxlength="1000"></textarea></label>
            <p class="error" role="status"></p><button class="btn" type="submit">Xác nhận</button></form>`);
        $('#order-action').addEventListener('submit', async event => {
            event.preventDefault();
            const form = event.currentTarget;
            const submit = form.querySelector('[type="submit"]');
            if (submit.disabled || !form.reportValidity()) return;
            submit.disabled = true;
            try {
                const query = new URLSearchParams({ action: cancel ? 'huy-don' : 'yeu-cau-tra-hang', id });
                const { message } = await P.api('api/don-hang.php?' + query, { method: 'POST', body: Object.fromEntries(new FormData(form)) });
                closeModal();
                notify(message);
                if (cancel) await showCustomerOrders();
                else button.disabled = true;
            } catch (error) {
                form.querySelector('[role="status"]').textContent = error.message;
                if (error.status === 401) P.profileError(error);
                submit.disabled = false;
            }
        });
    });
}
if (orderView) void showCustomerOrders();
