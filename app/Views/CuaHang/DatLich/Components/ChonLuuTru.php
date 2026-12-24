<div id="stay-recovery" role="status" hidden>
    <p id="stay-receipt"></p>
    <p id="stay-send-error" role="alert"></p>
    <button type="button" class="btn" id="stay-retry">Kiểm tra kết quả gửi</button>
</div>
<section class="panel booking-stay-panel" id="stay-section" hidden>
    <h2><span class="booking-step">4</span>Thời gian lưu trú</h2>
    <span id="stay-title" hidden></span>
    <div class="booking-dates">
    <fieldset class="booking-stay-date-card"><legend>Nhận phòng</legend><div class="booking-date-time"><label class="field">Ngày<input type="date" id="stay-start-date"></label><label class="field">Giờ (24h)<input type="text" inputmode="numeric" autocomplete="off" id="stay-start-time" placeholder="HH:MM" pattern="(0[89]|1[0-9]):[0-5][0-9]|20:00" maxlength="5"></label></div></fieldset>
    <fieldset class="booking-stay-date-card"><legend>Trả phòng</legend><div class="booking-date-time"><label class="field">Ngày<input type="date" id="stay-end-date"></label><label class="field">Giờ (24h)<input type="text" inputmode="numeric" autocomplete="off" id="stay-end-time" placeholder="HH:MM" pattern="(0[89]|1[0-9]):[0-5][0-9]|20:00" maxlength="5"></label></div></fieldset>
    <datalist id="stay-clock">
        <?php for ($minute=480; $minute<=1200; $minute+=30): ?>
            <option value="<?= sprintf('%02d:%02d', intdiv($minute,60), $minute%60) ?>"></option>
        <?php endfor; ?>
    </datalist>
    <input type="hidden" id="stay-start"><input type="hidden" id="stay-end">
    </div>
    <button type="button" class="link" id="stay-load" hidden>Thử lại</button>
    <p id="stay-status" role="status" aria-live="polite"></p>
    <p id="stay-error" role="alert"></p>
    <div id="stay-room-stage" hidden><h2><span class="booking-step">5</span>Chọn phòng</h2>
    <div id="stay-allocation-progress"></div>
    <div id="stay-types" class="booking-room-types"></div>
    <div id="stay-room-editor" hidden></div>
    <p id="stay-unassigned"></p>
    <div class="booking-cart-heading" id="stay-cart-heading" hidden><h3>Phòng của các bé</h3></div><div id="stay-groups"></div>
    <button type="button" class="btn" id="stay-preview" disabled hidden>Tính chi phí lưu trú</button>
    <div id="stay-quote"></div>
    </div>
    <label id="stay-accept-row" hidden><input type="checkbox" id="stay-accept"> Tôi xác nhận phòng, thời gian và chi phí của phương án hiện tại.</label>
    <button type="button" class="btn" id="stay-confirm" disabled hidden>Xác nhận và đặt cọc</button>
    <p id="stay-send-notice" class="hint" hidden></p>
</section>
