<aside class="summary">
    <h2>Lịch đặt của bạn</h2>
    <div id="booking-summary"></div>
    <?php if (!empty($laDemoDatLich)): ?>
        <p class="hint" id="booking-demo-status" role="status"></p>
        <button class="btn wide" id="booking-submit" type="button" disabled>Gửi yêu cầu demo</button>
    <?php else: ?>
        <p class="hint">PawNest chưa thể tiếp nhận yêu cầu đặt lịch trực tuyến.</p>
        <button class="btn wide" id="booking-submit" type="button" disabled>Gửi yêu cầu đặt lịch</button>
    <?php endif; ?>
</aside>
