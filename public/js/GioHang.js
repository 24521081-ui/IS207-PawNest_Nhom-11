'use strict';
// View giữ cấu trúc HTML; module chỉ ghép dữ liệu vào từng dòng và tính lại tổng.
const cartTotal = () => state.cart.filter(x => x.selected).reduce((sum, x) => sum + (purchaseDetails(x)?.price ?? 0) * x.qty, 0);
let cartBusy = false;
async function writeCart(id, action, delta = 0) {
    const item = state.cart.find(x => cartLineKey(x) === id);
    if (cartBusy || !item) return;
    const body = { sku_id: item.sku, branch_id: item.branch, version: item.version };
    if (action === 'cap-nhat') {
        const quantity = delta < 0 ? Math.min(item.qty + delta, item.product.limit) : item.qty + delta;
        if (quantity < 1 || quantity > item.product.limit) return;
        body.quantity = quantity;
    }
    cartBusy = true;
    renderCart();
    try {
        const { data, message } = await P.api('api/gio-hang.php?action=' + action, { method: 'POST', body });
        applyServerCart(data);
        notify(message);
    } catch (error) {
        P.profileError(error);
        if (error.status === 409) await loadServerCart().catch(() => {});
    } finally {
        cartBusy = false;
        renderCart();
    }
}
function checkoutFromCart() {
    try {
        sessionStorage.removeItem('pawnest-buy-now');
        sessionStorage.setItem('pawnest-checkout-lines', JSON.stringify(state.cart.filter(item => item.selected)
            .map(item => [cartLineKey(item), item.version])));
        go('checkout');
    } catch {
        notify('Không lưu được lựa chọn cho trang thanh toán.');
    }
}
function renderCart() {
    $('#cart-panel').hidden = !state.cart.length;
    $('#cart-empty').hidden = !!state.cart.length;
    $('#cart-count').textContent = state.cart.length;
    $('#cart-all').checked = state.cart.length > 0 && state.cart.every(x => x.selected);
    $('#cart-all').indeterminate = state.cart.some(x => x.selected) && !state.cart.every(x => x.selected);
    const fragment = document.createDocumentFragment();
    for (const item of state.cart) {
        const product = purchaseDetails(item);
        const name = product?.name ?? source.catalogProducts?.find(p => p.id === item.id)?.name ?? item.id;
        const row = $('#cart-row').content.firstElementChild.cloneNode(true);
        row.dataset.id = cartLineKey(item);
        row.querySelector('[data-select]').checked = item.selected;
        row.querySelector('[data-select]').disabled = !item.available || cartBusy;
        row.querySelector('[data-select]').setAttribute('aria-label', 'Chọn ' + name);
        row.querySelectorAll('[data-product-link]').forEach(a => a.href = P.url('chi-tiet-san-pham', { id: item.id }));
        const photo = row.querySelector('img');
        if (product?.image) {
            photo.src = product.image;
            photo.alt = product.illustrative ? 'Ảnh minh họa' : '';
        } else {
            photo.hidden = true;
        }
        row.querySelector('[data-product-name]').textContent = name;
        row.querySelector('[data-variant]').textContent = product?.variant ?? [item.sku, item.branch].filter(Boolean).join(' · ');
        row.querySelector('[data-price]').textContent = product ? money(product.price) : 'Chưa có giá';
        row.querySelector('[data-quantity]').textContent = item.qty;
        row.querySelector('[data-qty="1"]').disabled = cartBusy || item.qty >= (product?.limit ?? 0);
        row.querySelector('[data-qty="-1"]').disabled = cartBusy || item.qty <= 1 || !product?.limit;
        row.querySelectorAll('[data-remove]').forEach(button => { button.disabled = cartBusy; });
        row.querySelector('[data-cart-image-credit]').hidden = !product?.illustrative;
        row.querySelector('[data-cart-stock]').textContent = !item.onSale ? 'Sản phẩm hoặc chi nhánh đã ngừng phục vụ.'
            : !product ? 'Chưa xác minh được sản phẩm hoặc tồn tại chi nhánh.'
            : item.qty > product.limit ? `Tồn khả dụng: ${product.limit}. Hãy giảm số lượng hoặc bỏ chọn món này.` : '';
        fragment.appendChild(row);
    }
    $('#cart-items').replaceChildren(fragment);
    $('#cart-selected-count').textContent = state.cart.filter(x => x.selected).reduce((sum, x) => sum + x.qty, 0);
    $('#cart-total').textContent = money(cartTotal());
    const selected = state.cart.filter(item => item.selected);
    $('#cart-checkout').disabled = cartBusy || !selected.length || selected.some(item => !item.available);
    $('#cart-all').disabled = cartBusy || !state.cart.some(item => item.available);
}
$('#cart-all').addEventListener('change', e => {
    state.cart.forEach(item => { item.selected = item.available && e.target.checked; });
    saveCartSelection();
    render();
});
$('#cart-items').addEventListener('change', e => { if (!e.target.matches('[data-select]'))
    return; const item = state.cart.find(x => cartLineKey(x) === e.target.closest('.cart-item').dataset.id); if (item) {
    item.selected = e.target.checked;
    saveCartSelection();
    render();
} });
$('#cart-items').addEventListener('click', e => { const row = e.target.closest('.cart-item'); if (!row)
    return; const id = row.dataset.id, qty = e.target.closest('[data-qty]'); if (qty)
    void writeCart(id, 'cap-nhat', Number(qty.dataset.qty)); if (e.target.closest('[data-remove]'))
    void writeCart(id, 'xoa'); });
$('#cart-checkout').addEventListener('click', checkoutFromCart);
P.pageRender = renderCart;
render();
if (source.role === 'VT01') {
    $('#cart-status').textContent = 'Đang tải giỏ hàng…';
    loadServerCart().then(() => { $('#cart-status').textContent = ''; render(); }).catch(error => {
        $('#cart-status').textContent = error.message;
        if (error.status === 401) P.profileError(error);
    });
} else if (!source.accountId) {
    const login = document.createElement('a');
    login.href = P.url('dang-nhap', { next: 'gio-hang' });
    login.textContent = 'Đăng nhập để xem giỏ hàng của bạn';
    $('#cart-status').append(login);
}
