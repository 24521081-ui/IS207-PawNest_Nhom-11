<?php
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
