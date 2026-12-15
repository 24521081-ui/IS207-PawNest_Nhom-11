<section class="panel" id="stay-section" hidden>
    <h2><span class="booking-step">4</span>Chọn ngày và phòng lưu trú</h2>
    <div class="two"><label class="field">Ngày nhận phòng<input type="date" id="booking-checkin"></label><label class="field">Ngày trả phòng<input type="date" id="booking-checkout"></label></div>
    <p class="error" id="stay-error" hidden>Ngày trả phải sau ngày nhận, tối thiểu một đêm.</p>
    <label class="field">Loại phòng<select id="booking-room"></select></label>
    <label class="field">Gói lưu trú<select id="booking-package"></select></label>
    <p id="room-status" role="status"></p>
    <?php if (empty($laDemoDatLich)): ?>
        <p class="hint">Giá theo gói niêm yết. Phòng trống theo ngày chưa được xác nhận.</p>
    <?php endif; ?>
</section>
