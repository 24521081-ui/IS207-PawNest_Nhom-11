<?php
// Dùng lại các đường dẫn đã cấp cho vai trò.
$system = $roleCode === 'VT06';
$managementTabs = $system ? [] : [
    'employees' => ['Nhân sự', ['employees'=>'Nhân viên', 'accounts'=>'Tài khoản']],
    'services' => ['Dịch vụ', ['services'=>'Danh sách dịch vụ', 'materials'=>'Định mức vật tư']],
    'approvals' => ['Quản lý kho', ['products'=>'Sản phẩm', 'inventory'=>'Tồn kho',
        'movements'=>'Nhập xuất', 'counts'=>'Kiểm kê', 'approvals'=>'Phê duyệt']],
];
$managementPages = $system ? [
    'dashboard' => ['Tổng quan', '⌂'],
    'branches' => ['Chi nhánh', '◈'],
    'rooms' => ['Phòng lưu trú', '▦'],
    'customers' => ['Khách hàng', '♧'],
    'orders' => ['Đơn hàng', '▤'],
    'bookings' => ['Lịch dịch vụ', '▦', 'reports'],
    'inventory' => ['Thống kê tồn kho', '▧', 'reports'],
    'donations' => ['Thống kê quyên góp', '♡', 'reports'],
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
    'movements' => ['Nhập xuất', '↕', 'dashboard'],
    'counts' => ['Kiểm kê', '☷', 'dashboard'],
    'approvals' => ['Phê duyệt phiếu kho', '✓'],
];
$prefix = $system ? 'system-' : 'branch-';
$managementPage = null;
// Giữ liên kết đến từng lịch và nhóm công việc từ thông báo.
if ($trang === $prefix . 'reports') {
    $view = thamSo('view');
    $lookup = thamSo('id') !== '' || thamSo('nhom') !== '' || $view === 'bookings';
    if ($system && $lookup) {
        $managementPage = 'bookings';
    } elseif (!$system || !in_array($view, ['inventory','donations'], true)) {
        $target = $lookup ? 'branch-bookings' : $prefix . 'dashboard';
        $params = $lookup ? ['id'=>thamSo('id'), 'nhom'=>thamSo('nhom')] : ['scope'=>thamSo('scope')];
        header('Location: ' . $staffUrl($target, array_filter($params, 'strlen')));
        exit;
    }
}
foreach ($managementPages as $key => $item) {
    $route = $prefix . ($item[2] ?? $key);
    $managementPages[$key]['url'] = $staffUrl($route, ['view' => isset($item[2]) ? $key : null]);
    if ($trang === $route && (isset($item[2]) ? thamSo('view') === $key : $managementPage === null)) $managementPage = $key;
}
if ($trang !== $prefix . 'profile') {
    $managementPage ??= 'dashboard';
    $tenTrang = $managementPages[$managementPage][0];
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
