<section class="panel booking-payment" id="booking-payment" hidden aria-live="polite">
    <div class="booking-payment-heading"><span class="booking-payment-symbol" aria-hidden="true"><?= icon('paw') ?></span><div><div class="eyebrow">LỊCH ĐẶT CỦA BẠN</div><h2 id="booking-payment-title">Giữ chỗ và đặt cọc</h2></div></div>
    <div id="booking-payment-detail"></div>
    <p id="booking-payment-note" class="booking-recovery-note"></p>
    <p id="booking-countdown" class="booking-countdown" role="status"></p>
    <p id="booking-payment-error" class="error" role="alert"></p>
    <div id="booking-demo-pay" class="booking-method-card" hidden>
        <div class="booking-voucher-group">
            <label for="booking-voucher">Mã ưu đãi dịch vụ</label>
            <div class="booking-voucher-fields">
                <input id="booking-voucher" maxlength="30" autocomplete="off">
                <button type="button" class="btn secondary" id="booking-apply-voucher">Áp dụng ưu đãi</button>
            </div>
        </div>
        <div class="booking-demo-actions">
            <div>
                <h3>Thanh toán thử nghiệm</h3>
                <p class="hint">Mô phỏng đặt cọc, không thu tiền thật.</p>
            </div>
            <input type="hidden" id="booking-payment-scenario" value="thanh-cong">
            <button type="button" class="btn" id="booking-pay-demo">Thanh toán thử nghiệm</button>
        </div>
    </div>
    <div id="booking-expired-note" class="booking-recovery-note" hidden>Lượt giữ chỗ đã kết thúc. Các lựa chọn vẫn được giữ để bạn kiểm tra và đặt lại; tài nguyên chưa được giữ.</div>
    <div class="booking-payment-actions">
        <button type="button" class="link" id="booking-refresh-hold" hidden>Cập nhật trạng thái</button>
        <button type="button" class="link" id="booking-hold-cancel">Hủy giữ chỗ</button>
        <button type="button" class="btn" id="booking-rebook" hidden>Kiểm tra và đặt lại</button>
        <a class="link" id="booking-view-booking" href="#booking-payment" hidden>Xem lịch đặt của tôi</a>
        <button type="button" class="link" id="booking-new" hidden>Đặt lịch khác</button>
    </div>
</section>
