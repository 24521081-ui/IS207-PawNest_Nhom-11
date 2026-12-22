<?php
$menusByRole = [
    'VT03' => [
        ['Tổng quan', 'care-dashboard', []],
        ['Công việc của tôi', 'care-assignments', ['care-services', 'care-stays']],
        ['Vệ sinh phòng', 'care-rooms', []],
    ],
    'VT04' => [
        ['Tồn kho', 'warehouse-inventory', []],
        ['Nhập xuất kho', 'warehouse-inbound', ['warehouse-outbound']],
        ['Kiểm kê', 'warehouse-stocktake', []],
        ['Biến động kho', 'warehouse-movements', []],
        ['Xử lý đơn hàng', 'warehouse-orders', []],
    ],
];
if (empty($adminPreview)) $menusByRole['VT03'][] = ['Tồn kho chi nhánh', 'care-ton-kho', []];
$items = [];
if (in_array($roleCode, ['VT05', 'VT06'], true)) {
    $menuLabels = $roleCode === 'VT06'
        ? ['dashboard' => 'Tổng quan', 'branches' => 'Chi nhánh']
        : ['dashboard' => 'Tổng quan', 'employees' => 'Nhân sự', 'services' => 'Dịch vụ',
            'rooms' => 'Phòng lưu trú', 'approvals' => 'Quản lý kho', 'donations' => 'Quyên góp'];
    foreach ($menuLabels as $key => $label) {
        $pages = isset($managementTabs[$key]) ? array_keys($managementTabs[$key][1]) : [$key];
        $items[] = [$label, $key, $managementPages[$key]['url'], in_array($managementPage, $pages, true)];
    }
    if (empty($adminPreview)) {
        if ($roleCode === 'VT06') $items[] = ['Kho và chứng từ', 'inventory', $staffUrl('system-kho'), $trang === 'system-kho'];
        $posRoute = $roleCode === 'VT06' ? 'system-pos' : 'branch-pos';
        $items[] = ['Bán hàng tại quầy', 'pos', $staffUrl($posRoute), $trang === $posRoute];
    }
} else {
    foreach ($menusByRole[$roleCode] ?? [] as [$label, $route, $related]) {
        $items[] = [$label, $route, $staffUrl($route), $trang === $route || in_array($trang, $related, true)];
    }
}
?>
<nav class="staff-nav" aria-label="Menu <?= h($roleTitle) ?>">
    <?php foreach ($items as [$label, $key, $href, $active]): ?>
        <a class="staff-nav-link<?= $active ? ' is-active' : '' ?>" data-work="<?= h($key) ?>" title="<?= h($label) ?>" href="<?= h($href) ?>"<?= $active ? ' aria-current="page"' : '' ?>>
            <span><?= h($label) ?></span>
        </a>
    <?php endforeach; ?>
</nav>
