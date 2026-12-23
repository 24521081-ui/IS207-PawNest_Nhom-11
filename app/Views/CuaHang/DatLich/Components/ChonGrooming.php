<?php
require_once dirname(__DIR__, 4) . '/Models/LichGrooming.php';
$groomingPolicy = chinhSachGrooming();
?>
<script type="application/json" id="grooming-policy"><?= json_encode($groomingPolicy, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE) ?></script>
<div id="grooming-recovery" role="status" hidden>
    <p id="grooming-receipt"></p>
    <p id="grooming-send-error" role="alert"></p>
    <button type="button" class="btn" id="grooming-retry">Kiểm tra kết quả gửi</button>
</div>
<div class="booking-grooming-flow" id="grooming-section" hidden>
<section class="panel booking-grooming-panel">
    <h2><span class="booking-step booking-grooming-service-number">6</span>Chọn dịch vụ Grooming</h2><span id="grooming-title" hidden></span>
    <p id="grooming-catalog-status" role="status"></p>
    <button type="button" class="link" id="grooming-reload" hidden>Thử lại</button>
    <div id="grooming-matrix"></div>
    <div id="grooming-pet-totals" class="booking-pet-totals"></div>
</section>
<section class="panel booking-grooming-time-panel" id="grooming-time-stage" hidden>
    <h2><span class="booking-step booking-grooming-time-number">7</span>Thời gian Grooming</h2>
    <div id="combined-day-row" hidden>
        <div class="booking-scheduling-options"><label><input type="radio" name="combined-scheduling" value="auto" checked>Tự động sắp xếp</label><label><input type="radio" name="combined-scheduling" value="manual">Tôi muốn chọn ngày và giờ Grooming</label></div>
        <label class="field" id="combined-day-field" hidden>Ngày Grooming<input type="date" id="combined-day"></label>
        <div id="combined-days" class="booking-day-list" hidden></div>
        <div id="combined-slots" class="booking-time-slots" hidden></div>
        <p id="combined-slot-status" role="status"></p>
        <button type="button" class="link" id="combined-schedule" hidden>Thử lại</button>
    </div>
    <div id="combined-plan"></div>
    <div id="grooming-standalone">
    <div class="booking-scheduling-options"><label><input type="radio" name="grooming-scheduling" value="auto" checked>Tự động sắp xếp</label><label><input type="radio" name="grooming-scheduling" value="manual">Tôi muốn chọn ngày và giờ Grooming</label></div>
    <label class="field">Ngày Grooming<input type="date" id="grooming-day"></label>
    <div id="grooming-days" class="booking-day-list" hidden></div>
    <input type="hidden" id="grooming-delivery">
    <p id="grooming-slots-status" role="status"></p>
    <div id="grooming-slots" class="booking-time-slots"></div>
    <button type="button" class="link" id="grooming-suggest" hidden>Thử lại</button>
    <button type="button" class="btn" id="grooming-propose" hidden>Tính giá và đề xuất lịch</button>
    <p id="grooming-status" role="status" aria-live="polite"></p>
    <p id="grooming-error" class="error" role="alert"></p>
    <div id="grooming-plan"></div>
    <label id="grooming-accept-row" hidden><input type="checkbox" id="grooming-accept"> Tôi xác nhận giờ giao và lịch đề xuất hiện tại.</label>
    <button type="button" class="btn" id="grooming-confirm" disabled hidden>Xác nhận và đặt cọc</button>
    </div>
</section>
</div>
