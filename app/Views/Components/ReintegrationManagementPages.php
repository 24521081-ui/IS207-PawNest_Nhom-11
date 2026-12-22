<?php
// Dùng lại các đường dẫn đã cấp cho vai trò.
$system = $roleCode === 'VT06';
$managementPages = $system ? [
    'dashboard' => ['Tổng quan hệ thống', '⌂'],
    'branches' => ['Chi nhánh', '◈'],
    'finance' => ['Doanh thu và lợi nhuận', '₫', 'reports'],
    'sales' => ['Thống kê bán hàng', '▤', 'reports'],
    'services' => ['Thống kê dịch vụ', '✦', 'reports'],
    'stays' => ['Thống kê lưu trú', '▦', 'reports'],
    'inventory' => ['Thống kê tồn kho', '▧', 'reports'],
    'donations' => ['Thống kê quyên góp', '♡', 'reports'],
    'reports' => ['So sánh chi nhánh', '⌁'],
] : [
    'dashboard' => ['Tổng quan', '⌂'],
    'employees' => ['Nhân viên', '♙'],
    'bookings' => ['Lịch hẹn', '▦'],
    'accounts' => ['Tài khoản nhân viên', '◎'],
    'services' => ['Dịch vụ', '✦', 'dashboard'],
    'materials' => ['Định mức vật tư', '≡', 'dashboard'],
    'rooms' => ['Phòng lưu trú', '▦'],
    'products' => ['Hàng hóa', '◈', 'dashboard'],
    'donations' => ['Quyên góp', '♡', 'dashboard'],
    'inventory' => ['Kho hàng', '▤', 'dashboard'],
    'approvals' => ['Phê duyệt phiếu kho', '✓'],
    'reports' => ['Báo cáo thống kê', '⌁'],
    'info' => ['Thông tin chi nhánh', '⌂'],
];
// V1.3: eight VT05 menu entries; legacy URLs remain registered and authorized as before.
if (!$system) {
    $legacyManagementPages = $managementPages;
    $managementPages = array_replace(array_fill_keys(['dashboard','employees','bookings','rooms','services','products','reports','info'], null), array_intersect_key($managementPages, array_flip(['dashboard','employees','bookings','rooms','services','products','reports','info'])));
}
$prefix = $system ? 'system-' : 'branch-';
$managementPage = null;
if (!$system) foreach ($legacyManagementPages as $key => $item) {
    $route = $prefix . ($item[2] ?? $key);
    if ($trang === $route && isset($item[2]) && thamSo('view') === $key) $managementPage = $key;
    if ($trang === $route && !isset($item[2]) && $route !== 'branch-dashboard') $managementPage = $key;
}
foreach ($managementPages as $key => $item) {
    $route = $prefix . ($item[2] ?? $key);
    $params = ['view' => isset($item[2]) ? $key : null];
    if ($system && $trang === 'system-branches') $params['id'] = null;
    $managementPages[$key]['url'] = $staffUrl($route, $params);
    if ($trang === $route && (isset($item[2]) ? thamSo('view') === $key : $managementPage === null)) $managementPage = $key;
}
if ($trang !== $prefix . 'profile') {
    $managementPage ??= 'dashboard';
    $tenTrang = ($managementPages[$managementPage] ?? $legacyManagementPages[$managementPage] ?? ['Tổng quan'])[0];
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
