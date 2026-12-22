<?php
/**
 * Mục đích: Hiển thị tổng quan công việc theo vai trò, chi nhánh và nhiệm vụ được giao.
 * Người dùng: Nhân viên lễ tân, Nhân viên kho, Nhân viên chăm sóc, Quản lý chi nhánh, Quản lý tổng chi nhánh; nội dung theo quyền.
 * Liên quan: app/Views/layouts/KhungVanHanh.php; app/Views/Components/MenuVanHanh.php; app/Views/VanHanh/BaoCao.
 * Hiện trạng: Sườn giao diện, chưa có nội dung hoặc xử lý nghiệp vụ.
 */
?>
<section class="panel">
    <h2><?= h($user['Ten_VT']) ?></h2>
    <?php if ($menuVanHanh): ?>
        <p>Phạm vi: <?= $scopeBranch === null ? 'Toàn hệ thống' : 'Chi nhánh ' . h($scopeBranch) ?>.</p>
        <div class="button-row">
            <?php foreach ($menuVanHanh as $route => $muc): ?>
                <?php if (isset($muc['thuoc'])) continue; ?>
                <a class="btn outline" href="<?= h(url($route)) ?>"><?= h($muc['ten']) ?></a>
            <?php endforeach; ?>
        </div>
    <?php else: ?>
        <p>Tài khoản chưa được gắn chi nhánh. Liên hệ quản lý để kiểm tra phạm vi làm việc.</p>
    <?php endif; ?>
</section>
