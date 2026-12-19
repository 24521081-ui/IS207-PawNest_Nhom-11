<?php
// Dùng lại các đường dẫn đã cấp cho vai trò.
$system = $roleCode === 'VT06';
$managementPages = $system ? [
    'dashboard' => ['Tổng quan hệ thống', '⌂'],
    'branches' => ['Chi nhánh', '◈'],
    'rooms' => ['Phòng lưu trú', '▦'],
    'customers' => ['Khách hàng', '♧'],
    'orders' => ['Đơn hàng', '▤'],
    'finance' => ['Doanh thu và lợi nhuận', '₫', 'reports'],
    'sales' => ['Thống kê bán hàng', '▤', 'reports'],
    'services' => ['Thống kê dịch vụ', '✦', 'reports'],
    'stays' => ['Thống kê lưu trú', '▦', 'reports'],
    'inventory' => ['Thống kê tồn kho', '▧', 'reports'],
    'donations' => ['Thống kê quyên góp', '♡', 'reports'],
    'reports' => ['So sánh chi nhánh', '⌁'],
] : [
    'dashboard' => ['Tổng quan', '⌂'],
    'bookings' => ['Lịch đặt', '▦'],
    'customers' => ['Khách hàng', '♧'],
    'orders' => ['Đơn hàng', '▤'],
    'employees' => ['Nhân viên', '♙'],
    'accounts' => ['Tài khoản nhân viên', '◎'],
    'services' => ['Dịch vụ', '✦', 'dashboard'],
    'materials' => ['Định mức vật tư', '≡', 'dashboard'],
    'rooms' => ['Phòng lưu trú', '▦'],
    'products' => ['Sản phẩm', '◈', 'dashboard'],
    'donations' => ['Quyên góp', '♡', 'dashboard'],
    'inventory' => ['Kho hàng', '▤', 'dashboard'],
    'orders' => ['Đơn hàng sản phẩm', '▧'],
    'approvals' => ['Phê duyệt phiếu kho', '✓'],
    'reports' => ['Thống kê chi nhánh', '⌁'],
];
if (!$system && !empty($adminPreview)) unset($managementPages['orders']);
$prefix = $system ? 'system-' : 'branch-';
$managementPage = null;
foreach ($managementPages as $key => $item) {
    $route = $prefix . ($item[2] ?? $key);
    if (!$system && empty($adminPreview)) {
        if ($key === 'inventory') $route = 'branch-kho';
        if ($key === 'orders') $route = 'quan-ly-don-mua';
    }
    $dungTrangThat = !$system && empty($adminPreview) && in_array($key, ['inventory','orders'], true);
    $managementPages[$key]['url'] = $staffUrl($route, ['view' => isset($item[2]) && !$dungTrangThat ? $key : null]);
    if ($trang === $route && (isset($item[2]) ? thamSo('view') === $key : $managementPage === null)) $managementPage = $key;
    if ($dungTrangThat && $key === 'inventory' && $trang === 'branch-kho') $managementPage = 'inventory';
    if (!$system && empty($adminPreview) && $key === 'orders'
        && in_array($trang, ['quan-ly-don-mua','quan-ly-chi-tiet-don-mua'], true)) $managementPage = 'orders';
}
if ($trang !== $prefix . 'profile') {
    $managementPage ??= 'dashboard';
    $tenTrang = $managementPages[$managementPage][0];
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
