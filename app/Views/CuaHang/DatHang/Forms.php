<div class="container checkout-page">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / Thanh toán</div>
    <div id="checkout-empty" hidden>
        <div class="checkout-card empty">
            <h3>Chưa có sản phẩm được chọn</h3>
            <a class="btn" href="<?= h(url('gio-hang')) ?>">Về giỏ hàng</a>
        </div>
    </div>
    <form id="checkout-form" class="checkout-layout">
        <fieldset id="checkout-fields" disabled>
            <section class="checkout-card">
                <h2>Thông tin nhận hàng</h2>
                <label class="field">Cách nhận hàng
                    <select name="shipping_id" required><option value="">Chọn cách nhận hàng</option></select>
                </label>
                <div id="checkout-address-panel" hidden>
                    <div class="checkout-field-heading">
                        <label for="checkout-address-id">Địa chỉ nhận hàng</label>
                        <a class="link" href="<?= h(url('tai-khoan-dia-chi')) ?>">Sổ địa chỉ</a>
                    </div>
                    <div class="field">
                        <select id="checkout-address-id" name="address_id" aria-describedby="checkout-address">
                            <option value="">Chọn địa chỉ</option>
                        </select>
                    </div>
                    <p class="hint" id="checkout-address"></p>
                </div>
                <label class="field">Lời nhắn
                    <textarea name="note" maxlength="1000" placeholder="Điều bạn muốn PawNest lưu ý..."></textarea>
                </label>
            </section>
            <section class="checkout-card" aria-labelledby="checkout-payment-title">
                <h2 id="checkout-payment-title">Phương thức thanh toán</h2>
                <div class="checkout-payment-options">
                    <label class="checkout-payment-option">
                        <input type="radio" name="payment" value="COD" checked>
                        <span><strong>Thanh toán khi nhận hàng (COD)</strong><small>Thanh toán tiền mặt khi nhận hàng.</small></span>
                    </label>
                    <label class="checkout-payment-option">
                        <input type="radio" name="payment" value="Trực Tuyến" disabled aria-describedby="checkout-payment-hint">
                        <span><strong>Thanh toán chuyển khoản QR</strong><small class="checkout-payment-badge" id="checkout-payment-hint" role="status">Đang kiểm tra phương thức thanh toán trực tuyến…</small></span>
                    </label>
                </div>
            </section>
        </fieldset>
        <aside class="checkout-card checkout-summary">
            <h2>Đơn hàng của bạn</h2>
            <div id="checkout-items"></div>
            <fieldset id="checkout-voucher-fields" disabled>
                <legend>Mã giảm giá</legend>
                <div id="checkout-vouchers"></div>
            </fieldset>
            <dl class="checkout-totals">
                <div><dt>Tạm tính</dt><dd id="checkout-subtotal">Chưa xác định</dd></div>
                <div><dt>Phí giao</dt><dd id="checkout-shipping">Chưa xác định</dd></div>
                <div class="checkout-total"><dt>Tổng cộng</dt><dd id="checkout-total">Chưa xác định</dd></div>
            </dl>
            <div id="checkout-quotes"></div>
            <p class="hint" id="checkout-status" role="status">Đang tải thông tin thanh toán…</p>
            <div class="checkout-actions">
                <button class="btn outline wide" id="checkout-quote" type="button" disabled hidden>Thử tính lại báo giá</button>
                <button class="btn wide" type="submit" disabled>Xác nhận đặt đơn</button>
            </div>
            <a class="link" href="<?= h(url('gio-hang')) ?>">Quay lại giỏ hàng</a>
        </aside>
    </form>
</div>
