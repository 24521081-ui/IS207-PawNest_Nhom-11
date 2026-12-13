<?php
/**
 * Mục đích: Ghép menu, thanh đầu và vùng nội dung công việc nội bộ.
 * Người dùng: Nhân viên lễ tân, Nhân viên kho, Nhân viên chăm sóc, Quản lý chi nhánh, Quản lý tổng chi nhánh theo quyền, chi nhánh và nhiệm vụ.
 * Liên quan: app/Views/VanHanh; app/Views/Components/MenuVanHanh.php; public/tainguyen/VanHanh.css.
 * Hiện trạng: Sườn giao diện, chưa có nội dung hoặc xử lý nghiệp vụ.
 */
?>
<!doctype html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= h($pageTitle) ?> · <?= $laBanXemTruoc ? 'Xem trước PawNest' : 'PawNest' ?></title>
    <link rel="stylesheet" href="tainguyen/Chung.css">
    <link rel="stylesheet" href="tainguyen/ThanhPhan.css">
    <link rel="stylesheet" href="tainguyen/VanHanh.css">
</head>
<body class="van-hanh">
    <a href="#noi-dung" class="skip-link">Đến nội dung</a>
    <div class="vh-shell">
        <?php require THU_MUC_VIEWS . '/Components/MenuVanHanh.php'; ?>
        <div class="vh-main">
            <header id="header" class="vh-topbar">
                <div class="vh-topbar-label">
                    <button type="button" class="btn outline sm" id="vh-menu-toggle" aria-controls="vh-sidebar" aria-expanded="false">Menu</button>
                    <?php if ($laBanXemTruoc): ?>
                        <strong><?= h($roles[$role]) ?> · <?= $role === 'VT05' ? 'Thảo Điền' : 'Xem trước' ?></strong>
                    <?php else: ?>
                        <strong><?= h($user['Ho_Ten']) ?> · <?= h($roles[$role]) ?><?php if (!empty($user['Ma_CN'])): ?> · <?= h($user['Ma_CN']) ?><?php endif; ?></strong>
                    <?php endif; ?>
                </div>
                <?php if ($laBanXemTruoc): ?>
                <form method="get">
                    <label for="vh-role">Vai trò mẫu</label>
                    <select id="vh-role" name="vai-tro" data-vh-role>
                        <?php foreach ($roles as $key => $label): ?>
                            <option value="<?= h($key) ?>"<?= $key === $role ? ' selected' : '' ?>><?= h($label) ?></option>
                        <?php endforeach; ?>
                    </select>
                    <noscript><button type="submit">Đổi vai trò</button></noscript>
                </form>
                <?php else: ?>
                    <button class="btn outline sm" type="button" onclick="logout()">Đăng xuất</button>
                <?php endif; ?>
            </header>
            <main id="noi-dung" class="vh-content">
                <p class="breadcrumb">PawNest / <?= $laBanXemTruoc ? 'Bản xem trước / ' : '' ?><?= h($pageTitle) ?></p>
                <h1><?= h($pageTitle) ?></h1>
                <?php if (!$laBanXemTruoc): ?>
                    <?php require $fileVanHanh; ?>
                <?php else: ?>
                <p class="notice">Dữ liệu mẫu · Thao tác trong bản xem trước chỉ thay đổi dữ liệu trên trình duyệt.</p>
                <?php if (!$allowed): ?>
                    <section class="panel"><h2>Trang này nằm ngoài phạm vi vai trò mẫu</h2><p>Chọn vai trò có màn thuộc đợt bàn giao để xem trước. Các luồng lễ tân, chăm sóc và kho được giữ cho đợt riêng.</p></section>
                <?php elseif ($role === 'VT01'): ?>
                    <?php require THU_MUC_VIEWS . '/' . $customerScreens[$screen][1]; ?>
                <?php else: ?>
                    <?php require THU_MUC_VIEWS . '/VanHanh/QuanLyXemTruoc.php'; ?>
                <?php endif; ?>
                <?php endif; ?>
            </main>
        </div>
    </div>
    <div id="toast" role="status" aria-live="polite"></div>
    <script src="js/VanHanh.js" defer></script>
    <?php if (!$laBanXemTruoc): ?>
        <div id="modal"></div>
        <script id="pawnest-data" type="application/json"><?= json_encode(['page'=>$trang,'accountId'=>$user['Ma_TK'],'role'=>$role,'csrfToken'=>csrfToken(),'products'=>$products,'branches'=>$branches,'paths'=>$paths,'initial'=>$duLieuBanDau], JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?></script>
        <script src="js/Chung.js" defer></script>
        <script src="js/XacThuc.js" defer></script>
    <?php elseif ($allowed && $role === 'VT01'): ?>
        <div id="modal"></div>
        <?php $trangMau = ['ho-so'=>'tai-khoan-ho-so','dia-chi'=>'tai-khoan-dia-chi','thu-cung'=>'tai-khoan-thu-cung'][$screen]; ?>
        <script id="pawnest-data" type="application/json"><?= json_encode(['page'=>$trangMau, 'accountId'=>'fe-preview', 'role'=>'VT01', 'products'=>[], 'branches'=>[], 'paths'=>[], 'initial'=>['profile'=>['name'=>'Khách hàng mẫu','phone'=>'0900000001','email'=>'khach@example.invalid','address'=>''], 'pets'=>[], 'orders'=>[], 'bookings'=>[], 'donations'=>[], 'cart'=>[]]], JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?></script>
        <script src="js/Chung.js" defer></script>
        <script src="js/<?= h($customerScreens[$screen][2]) ?>.js" defer></script>
    <?php endif; ?>
</body>
</html>
