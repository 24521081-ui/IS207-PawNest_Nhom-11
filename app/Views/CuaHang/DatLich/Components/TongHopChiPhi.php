<aside class="summary">
    <h2>Lịch đặt của bạn</h2>
    <div id="booking-summary"></div>
    <?php if (!empty($laDemoDatLich)): ?>
        <label class="field">Mã voucher demo<input id="booking-voucher" maxlength="32" autocomplete="off" aria-describedby="booking-voucher-help booking-voucher-status"></label>
        <p class="hint" id="booking-voucher-help">Mã mẫu PAWDEMO giảm 30.000 ₫. HETHANDEMO đã hết hạn. SHOPDEMO chỉ dành cho đơn hàng.</p>
        <div class="button-row">
            <button class="btn outline sm" id="apply-booking-voucher" type="button">Áp dụng</button>
            <button class="btn outline sm" id="remove-booking-voucher" type="button" disabled>Gỡ voucher</button>
        </div>
        <p id="booking-voucher-status" role="status"></p>
        <p class="hint" id="booking-demo-status" role="status"></p>
        <button class="btn wide" id="booking-submit" type="button" disabled>Gửi yêu cầu demo</button>
    <?php else: ?>
        <p class="hint">PawNest chưa thể tiếp nhận yêu cầu đặt lịch trực tuyến.</p>
        <button class="btn wide" id="booking-submit" type="button" disabled>Gửi yêu cầu đặt lịch</button>
    <?php endif; ?>
</aside>
