<section class="panel">
    <div class="row">
        <h2><span class="booking-step">1</span>Chọn thú cưng</h2>
        <?php if (empty($laDemoDatLich)): ?>
        <button type="button" class="link" onclick="petModal()">+ Thêm thú cưng</button>
        <?php endif; ?>
    </div>
    <div class="choice-grid" id="booking-pets" aria-live="polite"></div>
</section>
