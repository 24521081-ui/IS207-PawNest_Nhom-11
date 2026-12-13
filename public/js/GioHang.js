'use strict';
// View giữ cấu trúc HTML; module chỉ ghép dữ liệu vào từng dòng và tính lại tổng.
const cartTotal = () => state.cart.filter(x => x.selected).reduce((sum, x) => sum + (purchaseDetails(x)?.price ?? 0) * x.qty, 0);
function cartQty(id, delta) {
    const item = state.cart.find(x => cartLineKey(x) === id);
    if (!item)
        return;
    const limit = purchaseDetails(item)?.limit ?? 0;
    if (delta > 0 && item.qty >= limit) return;
    item.qty = Math.max(1, item.qty + delta);
    save();
    render();
}
function removeCart(id) { state.cart = state.cart.filter(x => cartLineKey(x) !== id); save(); render(); notify('Đã xóa sản phẩm khỏi giỏ'); }
function checkoutFromCart() { try {
    sessionStorage.removeItem('pawnest-buy-now');
}
catch { } buyNow = null; go('checkout'); }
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
        row.querySelector('[data-select]').setAttribute('aria-label', 'Chọn ' + name);
        row.querySelectorAll('[data-product-link]').forEach(a => a.href = P.url('chi-tiet-san-pham', { id: item.id }));
        if (product?.image) row.querySelector('img').src = product.image;
        else row.querySelector('img').hidden = true;
        row.querySelector('[data-product-name]').textContent = name;
        row.querySelector('[data-variant]').textContent = product?.variant ?? [item.sku, item.branch].filter(Boolean).join(' · ');
        row.querySelector('[data-price]').textContent = product ? money(product.price) : 'Chưa có giá';
        row.querySelector('[data-quantity]').textContent = item.qty;
        row.querySelector('[data-qty="1"]').disabled = item.qty >= (product?.limit ?? 0);
        row.querySelector('[data-cart-stock]').textContent = !product ? 'Chưa xác minh được sản phẩm hoặc tồn tại chi nhánh.'
            : item.qty > product.limit ? `Tồn khả dụng: ${product.limit}. Hãy giảm số lượng hoặc bỏ chọn món này.` : '';
        fragment.appendChild(row);
    }
    $('#cart-items').replaceChildren(fragment);
    $('#cart-selected-count').textContent = state.cart.filter(x => x.selected).reduce((sum, x) => sum + x.qty, 0);
    $('#cart-total').textContent = money(cartTotal());
    const selected = state.cart.filter(item => item.selected);
    $('#cart-checkout').disabled = !selected.length || selected.some(item => item.qty > (purchaseDetails(item)?.limit ?? 0));
}
$('#cart-all').addEventListener('change', e => { state.cart.forEach(item => item.selected = e.target.checked); save(); render(); });
$('#cart-items').addEventListener('change', e => { if (!e.target.matches('[data-select]'))
    return; const item = state.cart.find(x => cartLineKey(x) === e.target.closest('.cart-item').dataset.id); if (item) {
    item.selected = e.target.checked;
    save();
    render();
} });
$('#cart-items').addEventListener('click', e => { const row = e.target.closest('.cart-item'); if (!row)
    return; const id = row.dataset.id, qty = e.target.closest('[data-qty]'); if (qty)
    cartQty(id, Number(qty.dataset.qty)); if (e.target.closest('[data-remove]'))
    removeCart(id); });
$('#cart-checkout').addEventListener('click', checkoutFromCart);
P.pageRender = renderCart;
render();
