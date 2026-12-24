<section class="panel booking-payment" id="booking-payment" hidden aria-labelledby="booking-payment-title">
    <header class="booking-payment-heading">
        <span class="booking-payment-symbol" aria-hidden="true">
            <span class="booking-symbol-paw"><?= icon('paw') ?></span>
            <svg class="booking-symbol-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="m8 12 3 3 5-6"></path></svg>
        </span>
        <div><div class="eyebrow">LỊCH ĐẶT CỦA BẠN</div><h2 id="booking-payment-title" tabindex="-1">Giữ chỗ và đặt cọc</h2></div>
        <div class="booking-hold-meta">
            <button type="button" class="booking-hold-badge" data-copy-hold="" aria-label="Sao chép mã lịch"></button>
            <span class="booking-hold-badge booking-hold-branch"></span>
        </div>
    </header>
    <div class="booking-countdown" id="booking-countdown" role="timer" aria-label="Thời gian giữ chỗ còn lại" hidden>
        <span class="booking-clock-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"></circle><path d="M12 7.5V12l3 2"></path></svg></span>
        <div class="booking-clock-track"><span>Thời gian giữ chỗ còn lại</span><div class="booking-clock-progress" aria-hidden="true"></div></div>
        <strong class="booking-clock-value"></strong>
    </div>
    <div class="booking-paid-banner" role="status" hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="m8 12 3 3 5-6"></path></svg>
        <p></p>
        <strong class="booking-paid-status"></strong>
    </div>
    <p id="booking-payment-note" class="booking-recovery-note"></p>
    <p id="booking-payment-error" class="error" role="alert"></p>
    <div class="booking-payment-grid">
        <div class="booking-payment-services">
            <div id="booking-payment-detail"></div>
            <div class="booking-voucher-group booking-payment-card" hidden>
                <label for="booking-voucher">Mã ưu đãi dịch vụ</label>
                <div class="booking-voucher-fields">
                    <input id="booking-voucher" maxlength="30" autocomplete="off">
                    <button type="button" class="btn secondary" id="booking-apply-voucher">Áp dụng</button>
                </div>
            </div>
        </div>
        <section class="booking-payment-card booking-payment-totals" aria-label="Tóm tắt thanh toán">
            <h3>Tóm tắt thanh toán</h3>
            <div class="booking-payment-amounts"></div>
            <div id="booking-demo-pay" hidden>
                <div class="booking-required-deposit"></div>
                <div id="booking-qr-box" class="booking-qr-panel" hidden>
                    <h4 id="booking-qr-title">Thanh toán chuyển khoản QR</h4>
                    <p class="booking-qr-notice">Quét mã QR để thanh toán tiền cọc trực tuyến và xác nhận trong thời gian giữ chỗ.</p>
                    <div class="booking-qr-body">
                        <div id="booking-qr-meta" class="booking-qr-meta"></div>
                        <div id="booking-qr-media" class="booking-qr-media"></div>
                    </div>
                </div>
                <input type="hidden" id="booking-payment-scenario" value="thanh-cong">
                <button type="button" class="btn" id="booking-pay-demo">Xác nhận đã thanh toán</button>
                <p class="hint">Mô phỏng đặt cọc, không thu tiền thật.</p>
            </div>
            <a class="btn" id="booking-view-booking" href="#booking-payment" hidden>Xem lịch đặt của tôi</a>
            <div id="booking-expired-note" class="booking-recovery-note" hidden>Lượt giữ chỗ đã kết thúc. Các lựa chọn vẫn được giữ để bạn kiểm tra và đặt lại; tài nguyên chưa được giữ.</div>
            <div class="booking-payment-actions">
                <button type="button" class="link" id="booking-refresh-hold" hidden>Cập nhật trạng thái</button>
                <button type="button" class="link" id="booking-hold-cancel">Hủy giữ chỗ</button>
                <button type="button" class="btn" id="booking-rebook" hidden>Kiểm tra và đặt lại</button>
                <button type="button" class="link" id="booking-new" hidden>Đặt lịch khác</button>
            </div>
        </section>
    </div>
</section>
