<section class="panel" id="spa-section" hidden>
    <h2><span class="booking-step" id="booking-spa-step">4</span>Chọn dịch vụ Grooming</h2>
    <label class="field">Dịch vụ<select id="booking-service"></select></label>
    <p id="service-status" role="status"></p>
    <label class="field">Ngày chăm sóc<input type="date" id="booking-spa-date"></label>
    <p id="spa-date-error" class="error"></p>
    <?php if (!empty($laDemoDatLich)): ?>
        <label class="field">Khung giờ mẫu<select id="booking-slot"></select></label>
    <?php else: ?>
        <p class="hint">Khung giờ còn trống chưa được xác nhận.</p>
    <?php endif; ?>
</section>
