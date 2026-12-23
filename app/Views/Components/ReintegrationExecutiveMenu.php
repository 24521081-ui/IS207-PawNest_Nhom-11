<?php
/** VT06 flat 5-item sidebar reusing the VT02 DesktopSidebar component. */
$desktopRoleLabel = 'Tổng quản lý';
$execNavOverview = !empty($executiveOverview) || ($trang === 'system-dashboard' && thamSo('workspace') !== 'workforce');
$execNavBranches = in_array($trang, ['van-hanh-chi-nhanh', 'system-branches'], true);
$execNavWorkforce = !empty($workforcePage) || in_array($trang, ['van-hanh-nhan-vien', 'van-hanh-tai-khoan', 'system-employees'], true) || ($trang === 'system-dashboard' && thamSo('workspace') === 'workforce');
$execNavCatalog = in_array($trang, [
    'van-hanh-grooming', 'system-services',
    'van-hanh-loai-phong', 'van-hanh-phong', 'van-hanh-gia-phong', 'system-room-types', 'system-rooms',
    'van-hanh-san-pham', 'van-hanh-danh-muc', 'van-hanh-sku', 'system-products',
    'van-hanh-chinh-sach', 'system-donations',
], true);
$execNavSupply = in_array($trang, [
    'system-kho', 'system-orders', 'system-pos',
    'tong-quan-ly-tra-hang', 'tong-quan-ly-chi-tiet-tra-hang', 'system-returns',
], true);

$desktopMenu = [
    ['label' => 'Tổng quan', 'icon' => 'grid', 'route' => 'system-dashboard', 'active' => $execNavOverview],
    ['label' => 'Chi nhánh', 'icon' => 'house', 'route' => 'van-hanh-chi-nhanh', 'active' => $execNavBranches],
    ['label' => 'Nhân sự', 'icon' => 'users', 'route' => 'system-dashboard', 'params' => ['workspace' => 'workforce'], 'active' => $execNavWorkforce],
    ['label' => 'Danh mục & chính sách', 'icon' => 'doc', 'route' => 'van-hanh-grooming', 'active' => $execNavCatalog],
    ['label' => 'Hàng hóa & cung ứng', 'icon' => 'cube', 'route' => 'system-kho', 'active' => $execNavSupply],
];

require __DIR__ . '/DesktopSidebar.php';
