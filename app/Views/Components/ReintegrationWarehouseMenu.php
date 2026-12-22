<?php
$warehouseMenu = [
    ['Tổng quan','warehouse-dashboard','M3 10l9-7 9 7v11h-7v-7h-4v7H3z'],
    ['Tồn kho','warehouse-inventory','M3 6l9-4 9 4v12l-9 4-9-4zM3 6l9 4 9-4M12 10v12'],
    ['Phiếu nhập kho','warehouse-inbound','M5 3h10l4 4v14H5zM12 9v8m-3-3 3 3 3-3'],
    ['Kiểm kê','warehouse-stocktake','M8 4H4v18h16V4h-4M8 2h8v5H8zM8 12h8M8 17h8'],
    ['Biến động kho','warehouse-movements','M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2'],
];
?>
<div class="staff-brand reception-brand"><span class="reception-brand-symbol" aria-hidden="true"><?= icon('paw') ?></span><span><strong>PawNest</strong><small><?= h(preg_replace('/^PawNest\s+/u', '', $branchName)) ?></small></span></div>
<nav class="staff-nav" aria-label="Menu nhân viên kho">
<?php foreach ($warehouseMenu as [$label,$route,$path]): ?>
<a class="staff-nav-link <?= $trang === $route ? 'is-active' : '' ?>" title="<?= h($label) ?>" href="<?= h($staffUrl($route)) ?>" <?= $trang === $route ? 'aria-current="page"' : '' ?>><span class="staff-nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="<?= h($path) ?>"/></svg></span><span><?= h($label) ?></span></a>
<?php endforeach; ?>
</nav>
<details class="exec-nav-group"><summary>Nghiệp vụ khác</summary><a href="<?= h($staffUrl('warehouse-outbound')) ?>">Phiếu xuất kho</a><a href="<?= h($staffUrl('warehouse-orders')) ?>">Xử lý đơn</a><a href="<?= h($staffUrl('warehouse-profile')) ?>">Hồ sơ cá nhân</a></details>
<div class="staff-sidebar-bottom reception-identity"><span class="staff-avatar" aria-hidden="true"><?= h(mb_substr($staffName,0,1)) ?></span><span><strong><?= h($staffName) ?></strong><small>Nhân viên kho</small></span></div>
