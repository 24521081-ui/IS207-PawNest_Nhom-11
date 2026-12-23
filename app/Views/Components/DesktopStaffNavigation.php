<?php
// Role routes only; presentation configuration for the shared a9ca441 desktop shell.
$desktopRoleLabel = $roleCode === 'VT03' ? 'Nhân viên chăm sóc' : 'Nhân viên kho';
$desktopConfig = [
    'notificationApi' => $roleCode === 'VT03' ? 'api/dich-vu-dat-lich.php' : null,
    'notificationRoutes' => $roleCode === 'VT03' ? ['Ma_DL' => 'care-assignments'] : [],
    'notificationUnavailable' => 'Chưa có nguồn thông báo được kết nối cho nhân viên kho.',
    'previewNotificationMessage' => 'Đăng nhập để xem thông báo trong phạm vi công việc được giao.',
    'logoutApi' => 'api/xac-thuc.php?action=dang-xuat',
];
$mucMenu = $roleCode === 'VT03' ? [
    ['Lịch làm việc', 'calendar', 'care-assignments'],
    ['Chăm sóc lưu trú', 'rooms', 'care-stays'],
] : [
    ['Tổng quan', 'overview', 'warehouse-dashboard'],
    ['Tồn kho', 'orders', 'warehouse-inventory'],
    ['Phiếu nhập kho', 'receive', 'warehouse-inbound'],
    ['Kiểm kê', 'check', 'warehouse-stocktake'],
    ['Biến động kho', 'assignment', 'warehouse-movements'],
];
$desktopMenu = [];
foreach ($mucMenu as [$label, $icon, $route]) {
    // This route has always required a real session; keep it out of the unauthenticated preview.
    if ($route === 'care-ton-kho' && !empty($adminPreview)) continue;
    $desktopMenu[] = ['label' => $label, 'icon' => $icon, 'route' => $route,
        'active' => $trang === $route || ($trang === 'care-dashboard' && $route === 'care-assignments')];
}
