<form class="panel" id="donation-form">
    <h2>Thông tin quyên góp mẫu</h2>
    <fieldset class="amounts">
        <legend>Chọn số tiền</legend>
        <?php foreach ([50000, 100000, 200000] as $amount): ?>
            <button type="button" data-donation-amount="<?= $amount ?>" aria-pressed="<?= $amount === 100000 ? 'true' : 'false' ?>"<?= $amount === 100000 ? ' class="active"' : '' ?>><?= number_format($amount, 0, ',', '.') ?> ₫</button>
        <?php endforeach; ?>
    </fieldset>
    <label class="field">Số tiền (VNĐ)<input name="amount" type="number" min="10000" max="100000000" step="1000" required value="100000"></label>
    <label class="field">Họ và tên<input name="name" required maxlength="100" autocomplete="name"></label>
    <label class="row small" style="justify-content:flex-start"><input name="anonymous" type="checkbox"> Hiển thị ẩn danh</label>
    <p class="error" id="donation-error" role="alert"></p>
    <button class="btn wide" type="submit">Tiếp tục quyên góp demo</button>
</form>
<section class="panel" id="donation-payment" aria-labelledby="donation-payment-title" hidden>
    <h2 id="donation-payment-title" tabindex="-1">Xác minh quyên góp demo</h2>
    <div class="donation-qr-demo"><img src="tainguyen/images/logo/quyen-gop-demo-qr.png" width="240" height="240" alt="Mã QR demo chỉ chứa văn bản PawNest Demo, không chuyển tiền"><div><strong>QR minh họa · Không chuyển tiền</strong><p id="donation-payment-summary"></p><p>Quét mã chỉ để xem nội dung mẫu. Chọn kết quả bên dưới để thử bước xác minh.</p></div></div>
    <p id="donation-payment-status" role="status"></p>
    <div class="button-row">
        <button type="button" class="btn" id="donation-verify">Mô phỏng xác minh thành công</button>
        <button type="button" class="btn outline" id="donation-fail">Mô phỏng thất bại</button>
        <button type="button" class="link" id="donation-back">Quay lại thông tin quyên góp</button>
    </div>
</section>
