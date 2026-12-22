<?php
$desktopRoleLabel = 'Lễ tân';
$desktopConfig = [
    'notificationApi'=>'api/dich-vu-dat-lich.php',
    'notificationRoutes'=>['Ma_DL'=>'le-tan-chi-tiet-lich-dat','Ma_DH'=>'le-tan-chi-tiet-don-hang'],
    'logoutApi'=>'api/xac-thuc.php?action=dang-xuat',
];
$desktopMenu = [
    ['label'=>'Tổng quan', 'icon'=>'overview', 'route'=>'le-tan-tong-quan', 'active'=>$receptionOverview],
    ['label'=>'Lịch hẹn', 'icon'=>'calendar', 'route'=>'le-tan-lich-dat',
        'active'=>!$roomMap && !$receptionAssignment && in_array($trang, ['le-tan-lich-dat','le-tan-chi-tiet-lich-dat'], true)],
    ['label'=>'Phân công', 'icon'=>'assignment', 'route'=>'le-tan-lich-dat', 'params'=>['tab'=>'assignments'],
        'active'=>$receptionAssignment || $trang === 'le-tan-phan-cong'],
    ['label'=>'Phòng lưu trú', 'icon'=>'rooms', 'route'=>'le-tan-lich-dat', 'params'=>['tab'=>'rooms'], 'active'=>$roomMap],
    ['label'=>'Đơn hàng', 'icon'=>'orders', 'route'=>'le-tan-don-hang',
        'active'=>in_array($trang, ['le-tan-don-hang','le-tan-chi-tiet-don-hang','le-tan-giao-hang'], true)],
    ['label'=>'Thanh toán', 'icon'=>'payment', 'route'=>'le-tan-tong-quan', 'params'=>['tab'=>'payment'],
        'active'=>$billingPage || in_array($trang, ['le-tan-thanh-toan','le-tan-pos'], true)],
    ['label'=>'Khách hàng', 'icon'=>'users', 'route'=>'le-tan-khach-hang',
        'active'=>in_array($trang, ['le-tan-khach-hang','le-tan-chi-tiet-khach-hang','van-hanh-khach-hang'], true)],
];
