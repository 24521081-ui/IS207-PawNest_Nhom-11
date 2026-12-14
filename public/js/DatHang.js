'use strict';
// Giữ ảnh chụp các món đã chọn trong trang thanh toán; không tính lại theo giỏ thay đổi giữa chừng.
const checkoutItems = Array.isArray(buyNow)
    ? buyNow.map(normalizeCartLine).filter(Boolean)
    : state.cart.filter(x => x.selected).map(x => ({ ...x }));
const checkoutDetails = checkoutItems.map(purchaseDetails);
const checkoutBlocked = checkoutItems.some((item, i) => item.qty > (checkoutDetails[i]?.limit ?? 0));
const checkoutSubtotal = checkoutItems.reduce((sum, x, i) => sum + (checkoutDetails[i]?.price ?? 0) * x.qty, 0);
if (!checkoutItems.length) {
    $('#checkout-form').hidden = true;
    $('#checkout-empty').hidden = false;
}
else {
    for (const key of ['name', 'phone', 'address'])
        $('#checkout-form').elements[key].value = state.profile[key];
    P.mount('#checkout-items', checkoutItems.map((item, i) => { const p = checkoutDetails[i]; return `<div class="row small"><span>${esc(p?.name ?? item.id)} × ${item.qty}<br><small>${esc(p?.variant ?? '')}</small></span><b>${p ? money(p.price * item.qty) : 'Chưa xác minh'}</b></div>`; }).join(''));
    if (checkoutBlocked) {
        const warning = document.createElement('p');
        warning.className = 'notice';
        warning.setAttribute('role', 'alert');
        warning.textContent = 'Có sản phẩm thiếu tồn hoặc chưa xác minh được tại chi nhánh. Quay lại giỏ hàng hoặc trang sản phẩm để điều chỉnh.';
        $('#checkout-items').after(warning);
        $('#checkout-form button[type="submit"]').disabled = true;
    }
    $('#checkout-subtotal').textContent = money(checkoutSubtotal);
    $('#checkout-total').textContent = money(checkoutSubtotal + 30000);
}
$('#checkout-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || !checkoutItems.length || checkoutBlocked || form.dataset.submitting)
        return;
    const values = Object.fromEntries(new FormData(form));
    if (!values.name.trim() || !values.address.trim()) {
        notify('Vui lòng nhập tên và địa chỉ nhận hàng.');
        return;
    }
    if (!['COD', 'Thanh toán trước'].includes(values.payment))
        return;
    const id = P.id('PN'), order = { id, name: values.name.trim(), phone: values.phone, address: values.address.trim(), note: values.note, payment: values.payment, items: checkoutItems.map((item, i) => ({ ...item, name: checkoutDetails[i].name, price: checkoutDetails[i].price, variant: checkoutDetails[i].variant })), subtotal: checkoutSubtotal, ship: 30000, total: checkoutSubtotal + 30000, date: P.date(), status: values.payment === 'COD' ? 'Chuẩn bị giao (demo)' : 'Chờ thanh toán (demo)' };
    const previousCart = state.cart;
    state.orders.unshift(order);
    if (!buyNow)
        state.cart = state.cart.filter(x => !checkoutItems.some(item => cartLineKey(item) === cartLineKey(x)));
    if (!save()) {
        state.orders.shift();
        state.cart = previousCart;
        return;
    }
    form.dataset.submitting = 'true';
    form.querySelector('[type="submit"]').disabled = true;
    try {
        sessionStorage.removeItem('pawnest-buy-now');
    }
    catch { }
    go('result/order/' + id);
});
