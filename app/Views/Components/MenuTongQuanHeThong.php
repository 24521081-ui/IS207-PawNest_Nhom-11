<?php /** VT06 overview navigation; use existing routes only. */ ?>
<div class="staff-brand exec-brand"><span aria-hidden="true"><?= icon('paw') ?></span><span><strong>PawNest</strong><small>Toàn hệ thống</small></span></div>
<nav class="staff-nav" aria-label="Menu Tổng quản lý">
    <a class="staff-nav-link <?= $executiveOverview ? 'is-active' : '' ?>" href="<?= h($staffUrl('system-dashboard')) ?>" <?= $executiveOverview ? 'aria-current="page"' : '' ?>><span class="staff-nav-icon"><?= icon('home') ?></span><span>Tổng quan</span></a>
    <a class="staff-nav-link" href="<?= h($staffUrl('system-branches')) ?>"><span class="staff-nav-icon"><?= icon('pin') ?></span><span>Chi nhánh</span></a>
    <a class="staff-nav-link <?= !empty($workforcePage) ? 'is-active' : '' ?>" href="<?= h($staffUrl('system-employees')) ?>" <?= !empty($workforcePage) ? 'aria-current="page"' : '' ?>><span class="staff-nav-icon"><?= icon('user') ?></span><span>Nhân sự</span></a>
    <details class="exec-nav-group"><summary>Danh mục &amp; chính sách</summary><a href="<?= h($staffUrl('system-services')) ?>">Dịch vụ</a><a href="<?= h($staffUrl('system-room-types')) ?>">Loại phòng</a></details>
    <details class="exec-nav-group"><summary>Hàng hóa &amp; cung ứng</summary><a href="<?= h($staffUrl('system-products')) ?>">Sản phẩm</a><a href="<?= h($staffUrl('system-returns')) ?>">Trả hàng</a></details>
</nav>
<div class="staff-sidebar-bottom exec-identity"><a href="<?= h($staffUrl('system-profile')) ?>"><strong><?= h($staffName) ?></strong><small>Tổng quản lý</small></a><?php if (empty($adminPreview)): ?><button type="button" id="staff-logout">Đăng xuất</button><?php endif; ?></div>
