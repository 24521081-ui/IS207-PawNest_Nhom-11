<?php if (!empty($receptionOverview)): ?>
    <?php require THU_MUC_VIEWS . '/VanHanh/TongQuanNguon.php'; ?>
<?php else: ?>
<section id="staff-app" data-view="billing" aria-live="polite"><p role="status">Đang tải dữ liệu…</p></section>
<?php endif; ?>
<noscript>Cần bật JavaScript để sử dụng giao diện lễ tân.</noscript>
