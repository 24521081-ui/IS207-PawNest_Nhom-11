'use strict';

const checkoutForm = $('#checkout-form');
const checkoutStatus = $('#checkout-status');

async function renderCheckout() {
    if (source.role !== 'VT01') {
        if (!source.accountId) location.assign(P.url('dang-nhap', { next: 'dat-hang' }));
        else checkoutStatus.textContent = 'Thanh toán dành cho tài khoản khách hàng.';
        return;
    }
    try {
        const [{ data: addresses }, { data: suggested }] = await Promise.all([
            P.api('api/dia-chi.php?action=danh-sach'),
            P.api('api/dia-chi.php?action=goi-y-thanh-toan')
        ]);
        const select = checkoutForm.elements.address_id;
        const label = a => [a.Dia_Chi, a.Phuong_Xa, a.Tinh_Thanh].join(', ');
        select.append(...addresses.map(address => new Option(label(address), address.Ma_DC)));
        select.value = addresses.some(address => address.Ma_DC === suggested?.Ma_DC) ? suggested.Ma_DC : '';
        function showAddress() {
            const address = addresses.find(row => row.Ma_DC === select.value);
            $('#checkout-address').textContent = address ? address.Ten_Nguoi_Nhan + ' · ' + address.SDT
                : addresses.length ? 'Chọn địa chỉ nhận hàng.' : 'Thêm địa chỉ nhận hàng trong sổ địa chỉ.';
        }
        select.addEventListener('change', showAddress);
        showAddress();

        let items;
        if (Array.isArray(buyNow) && buyNow[0]?.price != null) {
            const choice = buyNow[0];
            const { data } = await P.api('api/gio-hang.php?action=mua-ngay', {
                method: 'POST', body: { sku_id: choice.sku, quantity: choice.qty, ...(select.value ? { address_id: select.value } : {}) }
            });
            const name = source.catalogProducts?.find(p => p.id === data.Ma_SP)?.name ?? data.Ma_SKU;
            items = [{ qty: data.So_Luong, name, variant: data.Ma_SKU + ' · ' + data.Ten_CN, price: data.Gia_Ban }];
        } else {
            await loadServerCart();
            const selected = new Map(JSON.parse(sessionStorage.getItem('pawnest-checkout-lines') || '[]'));
            items = state.cart.filter(item => item.available && selected.has(cartLineKey(item))
                && selected.get(cartLineKey(item)) === item.version).map(item => ({ ...item.product, qty: item.qty }));
            if (items.length !== selected.size) {
                checkoutStatus.textContent = 'Giỏ hàng đã thay đổi. Quay lại giỏ để xác nhận sản phẩm.';
                return;
            }
        }
        if (!items.length) {
            checkoutForm.hidden = true;
            $('#checkout-empty').hidden = false;
            return;
        }
        P.mount('#checkout-items', items.map(item => `<div class="row small"><span>${esc(item.name)} × ${item.qty}<br><small>${esc(item.variant)}</small></span><b>${money(item.price * item.qty)}</b></div>`).join(''));
        $('#checkout-subtotal').textContent = money(items.reduce((sum, item) => sum + item.price * item.qty, 0));
        checkoutStatus.textContent = 'Chưa thể đặt đơn khi chưa có khoảng cách và phí giao được cấu hình.';
    } catch (error) {
        checkoutStatus.textContent = error.message;
        if (error.status === 401) P.profileError(error);
    }
}
checkoutForm.addEventListener('submit', event => event.preventDefault());
void renderCheckout();
