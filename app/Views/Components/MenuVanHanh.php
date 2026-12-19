<?php
if (!isset($cauHinh['role'])) {
/**
 * Mục đích: Mảnh điều hướng các nhóm công việc nội bộ theo phạm vi được cấp.
 * Người dùng: Nhân viên lễ tân, Nhân viên kho, Nhân viên chăm sóc, Quản lý chi nhánh, Quản lý tổng chi nhánh trên trang được cấp quyền.
 * Liên quan: app/Views/layouts/KhungVanHanh.php; app/Views/VanHanh.
 * Menu chính dùng quyền của phiên đăng nhập. Bản xem trước dùng bộ chọn vai trò mẫu.
 */
?>
<aside id="vh-sidebar" class="vh-sidebar">
    <a class="vh-brand" href="<?= h($laBanXemTruoc ? xemTruoc($available[0] ?? '', $role) : url('khu-nhan-vien')) ?>">PawNest</a>
    <nav aria-label="<?= $laBanXemTruoc ? 'Điều hướng bản xem trước' : 'Điều hướng vận hành' ?>">
        <?php if (!$laBanXemTruoc): ?>
            <a href="<?= h(url('khu-nhan-vien')) ?>"<?= $trang === 'khu-nhan-vien' ? ' aria-current="page"' : '' ?>>Tổng quan</a>
            <?php foreach ($menuVanHanh as $route => $muc): ?>
                <?php if (isset($muc['thuoc'])) continue; ?>
                <a href="<?= h(url($route)) ?>"<?= $trang === $route || ($menuVanHanh[$trang]['thuoc'] ?? '') === $route ? ' aria-current="page"' : '' ?>><?= h($muc['ten']) ?></a>
            <?php endforeach; ?>
            <?php if ($role === 'VT05'): ?><a href="<?= h(url('quan-ly-don-mua')) ?>">Đơn hàng sản phẩm</a><?php endif; ?>
            <a href="<?= h(url('trang-chu')) ?>">Xem cửa hàng</a>
        <?php else: ?>
            <?php foreach ($available as $item): ?>
                <a href="<?= h(xemTruoc($item, $role)) ?>"<?= $item === $screen ? ' aria-current="page"' : '' ?>>
                    <?= h($customerScreens[$item][0] ?? $screens[$item]['title']) ?>
                </a>
            <?php endforeach; ?>
            <?php if (!$available): ?><p>Luồng công việc riêng đang được thực hiện ở đợt khác.</p><?php endif; ?>
        <?php endif; ?>
    </nav>
</aside>
<?php return;
}
$menuLeTan = [
    ['label'=>'Tổng quan','icon'=>'⌂','route'=>'le-tan-tong-quan','pages'=>['le-tan-tong-quan']],
    ['label'=>'Phân công','icon'=>'♙','route'=>'le-tan-phan-cong','pages'=>['le-tan-phan-cong']],
    ['label' => 'Lịch đặt dịch vụ', 'icon' => '▦', 'route' => 'le-tan-lich-dat', 'pages' => ['le-tan-lich-dat', 'le-tan-chi-tiet-lich-dat']],
    ['label' => 'Trạng thái phòng', 'icon' => '⌂', 'route' => 'le-tan-lich-dat', 'params' => ['tab'=>'rooms'], 'pages' => []],
    ['label' => 'Đơn hàng sản phẩm', 'icon' => '▤', 'route' => 'le-tan-don-hang', 'pages' => ['le-tan-don-hang', 'le-tan-chi-tiet-don-hang']],
    ['label' => 'Thanh toán', 'icon' => '▤', 'route' => 'le-tan-thanh-toan', 'pages' => ['le-tan-thanh-toan']],
    ['label' => 'Bán hàng tại quầy', 'icon' => '＋', 'route' => 'le-tan-pos', 'pages' => ['le-tan-pos']],
    ['label' => 'Khách hàng & thú cưng', 'icon' => '♧', 'route' => 'le-tan-khach-hang', 'pages' => ['le-tan-khach-hang', 'le-tan-chi-tiet-khach-hang','van-hanh-khach-hang']],
];
?>
<?php if (empty($adminPreview)) $menuLeTan[] = ['label'=>'Tồn kho chi nhánh','icon'=>'▤','route'=>'le-tan-ton-kho','pages'=>['le-tan-ton-kho']]; ?>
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
