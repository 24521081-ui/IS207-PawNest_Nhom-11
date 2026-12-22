<div class="container">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / Thanh toán</div>
    <div id="checkout-empty" class="section" hidden><div class="empty"><h3>Chưa có sản phẩm được chọn</h3><a class="btn" href="<?= h(url('gio-hang')) ?>">Về giỏ hàng</a></div></div>
    <form id="checkout-form" class="layout">
        <fieldset id="checkout-fields" style="border:0;margin:0;padding:0;min-width:0" disabled>
            <div class="panel"><img class="form-decoration cartoon-peek" src="<?= h(anh('art/dog.svg')) ?>" alt=""><h2>Thông tin nhận hàng</h2>
                <label class="field">Cách nhận hàng<select name="shipping_id" required><option value="">Chọn cách nhận hàng</option></select></label>
                <div id="checkout-address-panel" hidden>
                    <label class="field">Địa chỉ nhận hàng<select name="address_id"><option value="">Chọn địa chỉ</option></select></label>
                    <p class="hint" id="checkout-address"></p>
                    <a class="btn outline sm" href="<?= h(url('tai-khoan-dia-chi')) ?>">Sổ địa chỉ</a>
                </div>
                <label class="field">Lời nhắn<textarea name="note" maxlength="1000" placeholder="Điều bạn muốn PawNest lưu ý..."></textarea></label>
            </div>
            <div class="panel"><h2>Phương thức thanh toán</h2>
                <label class="row"><span>Thanh toán khi nhận hàng (COD)</span><input type="radio" name="payment" value="COD" checked></label>
                <label class="row"><span>Thanh toán trước bằng QR demo</span><input type="radio" name="payment" value="Trực Tuyến" disabled aria-describedby="checkout-payment-hint"></label>
                <p class="hint" id="checkout-payment-hint" role="status">Đang kiểm tra điều kiện QR demo…</p>
            </div>
            <div id="checkout-vouchers"></div>
        </fieldset>
        <aside class="summary"><h2>Đơn hàng của bạn</h2><div id="checkout-items"></div><div class="row small"><span>Tạm tính</span><span id="checkout-subtotal">Chưa xác định</span></div><div class="row small"><span>Phí giao</span><span id="checkout-shipping">Chưa xác định</span></div><div class="row total"><span>Tổng cộng</span><span id="checkout-total">Chưa xác định</span></div><div id="checkout-quotes"></div><button class="btn outline wide" id="checkout-quote" type="button" disabled>Lấy báo giá</button><button class="btn wide" type="submit" disabled>Xác nhận đơn</button><p class="hint" id="checkout-status" role="status">Đang tải thông tin thanh toán…</p><a class="link" href="<?= h(url('gio-hang')) ?>">Quay lại giỏ hàng</a></aside>
    </form>
</div>
