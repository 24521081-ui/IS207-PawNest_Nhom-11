<?php
/** VT05 flat 9-item sidebar reusing the VT02 DesktopSidebar component. */
$desktopRoleLabel = 'Quản lý chi nhánh';
$ws = thamSo('workspace');
$view = thamSo('view');
$isOverview = !empty($branchOverview) || ($trang === 'branch-dashboard' && $ws === '' && $view === '');
$isEmployees = !empty($branchEmployees) || in_array($trang, ['branch-employees', 'branch-accounts', 'van-hanh-nhan-vien'], true) || ($trang === 'branch-dashboard' && $ws === 'employees');
$isBookings = !empty($branchBookings) || $trang === 'branch-bookings';
$isRooms = !empty($branchRooms) || $trang === 'branch-rooms';
$isServices = !empty($branchServices) || ($trang === 'branch-dashboard' && $view === 'services');
$isOrders = in_array($trang, ['quan-ly-don-mua', 'quan-ly-chi-tiet-don-mua', 'branch-orders'], true);
$isInventory = in_array($trang, ['branch-kho', 'branch-approvals'], true) || ($trang === 'branch-dashboard' && ($ws === 'inventory' || $view === 'inventory'));
$isReports = !empty($branchReports) || $trang === 'branch-reports';
$isInfo = !empty($branchInfo) || $trang === 'branch-info' || ($trang === 'branch-dashboard' && $ws === 'info');

$desktopMenu = [
    ['label' => 'Tổng quan', 'icon' => 'grid', 'route' => 'branch-dashboard', 'active' => $isOverview],
    ['label' => 'Nhân viên', 'icon' => 'users', 'route' => 'branch-dashboard', 'params' => ['workspace' => 'employees'], 'active' => $isEmployees],
    ['label' => 'Lịch hẹn', 'icon' => 'calendar', 'route' => 'branch-bookings', 'active' => $isBookings],
    ['label' => 'Phòng lưu trú', 'icon' => 'door', 'route' => 'branch-rooms', 'active' => $isRooms],
    ['label' => 'Dịch vụ', 'icon' => 'scissors', 'route' => 'branch-dashboard', 'params' => ['view' => 'services'], 'active' => $isServices],
    ['label' => 'Đơn hàng', 'icon' => 'bag', 'route' => empty($adminPreview) ? 'quan-ly-don-mua' : 'branch-orders', 'active' => $isOrders],
    ['label' => 'Kho hàng', 'icon' => 'cube', 'route' => 'branch-kho', 'active' => $isInventory],
    ['label' => 'Báo cáo thống kê', 'icon' => 'chart', 'route' => 'branch-reports', 'active' => $isReports],
    ['label' => 'Thông tin chi nhánh', 'icon' => 'store', 'route' => 'branch-dashboard', 'params' => ['workspace' => 'info'], 'active' => $isInfo],
];

require __DIR__ . '/DesktopSidebar.php';
