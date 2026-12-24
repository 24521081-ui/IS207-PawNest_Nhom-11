'use strict';

const orderView = $('#history-view');
const orderParams = new URLSearchParams(location.search);

function customerOrderLine(item) {
    const productId = Object.keys(cartCatalog?.variants ?? {}).find(id =>
        cartCatalog.variants[id].some(variant => variant.id === item.Ma_SKU));
    const variant = cartCatalog?.variants?.[productId]?.find(row => row.id === item.Ma_SKU);
    const { image, illustrative } = catalogLineImage(productId, item.Ma_SKU, item.Duong_Dan_Anh);
    return `<div class="account-order-item">
        <div class="account-order-info">${image && !illustrative ? `<img src="${esc(image)}" alt="" loading="lazy">` : ''}
            <div><strong>${esc(item.Ten_Hang_Khi_Dat)}</strong><br>
                <small>${esc(variant?.name || item.Ma_SKU)} · ${item.So_Luong} × ${money(item.Don_Gia_Khi_Dat)}</small></div>
        </div><strong>${money(item.Don_Gia_Khi_Dat * item.So_Luong)}</strong></div>`;
}

const customerOrderDetail = id => P.api('api/don-hang.php?action=chi-tiet&id=' + encodeURIComponent(id ?? ''));

async function showCustomerOrders() {
    const id = orderParams.get('id');
    try {
        if (P.page === 'tai-khoan-chi-tiet-don-hang') {
            const { data } = await customerOrderDetail(id);
            orderView.innerHTML = `<div class="panel account-order">
                <a class="link" href="${P.url('tai-khoan-don-hang')}">← Về danh sách</a>
                <h2>${esc(data.Ma_DH)}</h2><p data-order-header-status>${esc(data.Trang_Thai)} · ${P.serviceTime(data.Ngay_Tao)}</p>
                <section class="account-section"><h3>Sản phẩm</h3>${data.items.map(customerOrderLine).join('')}</section>
                <section class="account-section"><h3>Giao hàng</h3>
                    <p>${esc(data.Ten_Nguoi_Nhan)} · ${esc(data.SDT_Nguoi_Nhan)}</p>
                    <p>${esc(data.Dia_Chi_Giao_Hang)}</p>
                    <p>Phương thức giao: ${esc(data.Ten_PTG || data.Ma_PTG)} · Chi nhánh: ${esc(data.Ma_CN)}</p>
                    ${data.Loi_Nhan ? `<p>Lời nhắn: ${esc(data.Loi_Nhan)}</p>` : ''}
                </section>
                <section class="account-section"><h3>Thanh toán</h3><p>${esc(data.Phuong_Thuc_TT)}${data.Ma_Voucher ? ' · Voucher ' + esc(data.Ma_Voucher) : ''}</p>
                    <p>Phí giao hàng: ${money(data.Phi_Giao)}</p>
                    <div class="row total"><span>Tổng cộng</span><b>${money(data.Tong_Tien)}</b></div></section></div>`;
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
        orderView.innerHTML = data.items.length ? data.items.map(item => `<article class="panel account-order">
            <header><div><strong>${P.serviceCode(item.Ma_DH)}</strong> · ${P.serviceTime(item.Ngay_Tao)}</div>
                <span>${esc(item.Trang_Thai)}</span></header>
            <div data-order-lines aria-live="polite"><small>Đang tải sản phẩm…</small></div>
            <p>Chi nhánh: ${esc(item.Ma_CN)}</p>
            <div class="account-section-head account-order-foot"><strong>Tổng tiền · ${money(item.Tong_Tien)}</strong>
                <a class="btn outline" href="${esc(P.url('tai-khoan-chi-tiet-don-hang', {id:item.Ma_DH}))}">Xem chi tiết</a>
            </div></article>`).join('') : empty('Bạn chưa có đơn hàng');
        orderView.querySelectorAll('[data-order-lines]').forEach(async (lines, index) => {
            try {
                const { data: detail } = await customerOrderDetail(data.items[index].Ma_DH);
                lines.innerHTML = detail.items.map(customerOrderLine).join('') || '<small>Chưa có thông tin sản phẩm.</small>';
            } catch {
                lines.textContent = 'Chưa tải được sản phẩm. Bạn có thể mở chi tiết đơn.';
            }
        });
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
        const nav = document.createElement('nav');
        nav.className = 'account-order-tabs';
        nav.setAttribute('aria-label', 'Trạng thái đơn hàng');
        for (const [key, label] of [['', 'Tất cả đơn'], ['dang-xu-ly', 'Đang xử lý']]) {
            const link = document.createElement('a');
            link.href = P.url('tai-khoan-don-hang', key ? {nhom:key} : {});
            link.textContent = label;
            if ((orderParams.get('nhom') || '') === key) link.setAttribute('aria-current', 'page');
            nav.append(link);
        }
        orderView.prepend(nav);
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
