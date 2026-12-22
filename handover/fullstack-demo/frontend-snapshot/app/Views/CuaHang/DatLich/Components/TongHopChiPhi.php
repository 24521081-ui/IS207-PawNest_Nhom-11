<section class="panel summary booking-summary-panel" aria-labelledby="booking-summary-title" hidden>
    <h2 id="booking-summary-title"><span class="booking-step">8</span>Tóm tắt lịch đặt</h2>
    <div id="booking-summary"></div>
    <label class="field booking-note">Ghi chú<textarea id="booking-note" maxlength="500" placeholder="Lưu ý cho lễ tân và nhân viên chăm sóc (không bắt buộc)"></textarea></label>
    <label id="booking-final-accept-row" class="booking-consent" hidden><input type="checkbox" id="booking-final-accept"><span>Tôi xác nhận thông tin, lịch và chi phí hiện tại.</span></label>
    <button type="button" class="btn wide" id="booking-final-confirm" disabled>Xác nhận và đặt cọc <?= icon('arrow') ?></button>
    <p id="booking-final-notice" class="hint" role="status">Bạn có thể thay đổi lựa chọn trước khi xác nhận.</p>
</section>
