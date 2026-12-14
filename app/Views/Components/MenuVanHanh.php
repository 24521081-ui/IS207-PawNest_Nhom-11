<?php
$menuLeTan = [
    ['label' => 'Lịch đặt dịch vụ', 'icon' => '▦', 'route' => 'le-tan-lich-dat', 'pages' => ['le-tan-lich-dat', 'le-tan-chi-tiet-lich-dat']],
    ['label' => 'Trạng thái phòng', 'icon' => '⌂', 'route' => 'le-tan-lich-dat', 'params' => ['tab'=>'rooms'], 'pages' => []],
    ['label' => 'Thanh toán', 'icon' => '▤', 'route' => 'le-tan-tong-quan', 'pages' => ['le-tan-tong-quan', 'le-tan-don-hang', 'le-tan-chi-tiet-don-hang']],
    ['label' => 'Bán hàng tại quầy', 'icon' => '＋', 'route' => 'le-tan-pos', 'pages' => ['le-tan-pos']],
    ['label' => 'Khách hàng & thú cưng', 'icon' => '♧', 'route' => 'le-tan-khach-hang', 'pages' => ['le-tan-khach-hang', 'le-tan-chi-tiet-khach-hang']],
];
?>
<div class="staff-brand">
    <span class="staff-brand-mark" aria-hidden="true">P</span>
    <span><strong>PawNest</strong><small>CARE & HOTEL</small></span>
</div>
<div class="staff-role-card">
    <span class="staff-role-icon" aria-hidden="true">✦</span>
    <span><strong>Nhân viên lễ tân</strong><?php if (empty($adminPreview)): ?><small>Không gian làm việc</small><?php endif; ?></span>
</div>
<nav class="staff-nav" aria-label="Menu nhân viên lễ tân">
    <span class="staff-nav-caption">CÔNG VIỆC</span>
    <?php foreach ($menuLeTan as $item): ?>
        <?php $active = $roomMap ? ($item['params']['tab'] ?? '') === 'rooms' : in_array($trang, $item['pages'], true); ?>
        <a class="staff-nav-link <?= $active ? 'is-active' : '' ?>" href="<?= h($staffUrl($item['route'], $item['params'] ?? [])) ?>" <?= $active ? 'aria-current="page"' : '' ?>>
            <span class="staff-nav-icon" aria-hidden="true"><?= h($item['icon']) ?></span>
            <span><?= h($item['label']) ?></span>
            <?php if ($active): ?><span class="staff-nav-indicator" aria-hidden="true"></span><?php endif; ?>
        </a>
    <?php endforeach; ?>
</nav>
<?php if (empty($adminPreview)): ?>
<div class="staff-sidebar-bottom"><a class="staff-back-link" href="<?= h(url('trang-chu')) ?>">← Quay về website PawNest</a></div>
<?php endif; ?>
