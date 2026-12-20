<?php
/** Khung dùng chung cho cửa hàng, tài khoản và xác thực. */
$khuKhachHang = !in_array($trang, ['trang-chu', 'dang-nhap', 'dang-ky', 'quen-mat-khau'], true);
$coTieuDeRieng = in_array($trang, [
    'dich-vu', 'chi-tiet-dich-vu', 'luu-tru', 'chi-tiet-luu-tru',
    'chi-nhanh', 'chi-tiet-chi-nhanh', 'chi-tiet-san-pham', 'quyen-gop',
], true);
$buocMua = match ($trang) {
    'gio-hang' => 'Giỏ hàng',
    'dat-hang', 'thanh-toan' => 'Thanh toán',
    'ket-qua-dat-hang', 'ket-qua-thanh-toan' => 'Kết quả',
    default => '',
};
?>
<!doctype html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= h($tieuDeTrang) ?></title>
    <link rel="icon" href="tainguyen/images/logo/dog.svg" type="image/svg+xml">
    <link rel="icon" href="tainguyen/images/logo/dog.svg" type="image/svg+xml">
    <meta name="description" content="PawNest – sản phẩm, spa và nơi lưu trú dành cho người bạn nhỏ. Prototype tương tác.">
    <link rel="stylesheet" href="tainguyen/Chung.css">
    <link rel="stylesheet" href="tainguyen/ThanhPhan.css">
    <link rel="stylesheet" href="tainguyen/CuaHang.css">
    <?php if ($laTaiKhoan): ?><link rel="stylesheet" href="tainguyen/TaiKhoan.css"><link rel="stylesheet" href="tainguyen/ServiceWorkspace.css"><?php endif; ?>
    <?php if ($khuKhachHang): ?><link rel="stylesheet" href="tainguyen/KhachHang.css"><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/Storefront.css">
</head>
<body class="storefront">
    <a class="skip-link" href="#noi-dung-chinh">Đến nội dung chính</a>
    <?php require THU_MUC_VIEWS . '/Components/DauTrang.php'; ?>
    <main id="noi-dung-chinh" class="<?= $khuKhachHang ? 'customer-page' : '' ?>">
        <?php if ($khuKhachHang && !$coTieuDeRieng): ?>
        <div class="container customer-heading">
            <?php if ($buocMua !== ''): ?>
                <ol class="customer-progress" aria-label="Tiến trình mua hàng">
                    <?php foreach (['Giỏ hàng', 'Thanh toán', 'Kết quả'] as $buoc): ?>
                        <li<?= $buoc === $buocMua ? ' aria-current="step"' : '' ?>><?= h($buoc) ?></li>
                    <?php endforeach; ?>
                </ol>
            <?php endif; ?>
            <h1><?= h($tenTrang) ?></h1>
        </div>
        <?php endif; ?>
        <?php if ($laTaiKhoan): ?>
        <div class="container">
            <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / Tài khoản</div>
            <?php if (in_array($trang, ['tai-khoan-lich-dat', 'tai-khoan-chi-tiet-lich-dat', 'tai-khoan-quyen-gop', 'tai-khoan-chi-tiet-quyen-gop'], true)): ?>
                <?php if (in_array($trang,['tai-khoan-lich-dat','tai-khoan-chi-tiet-lich-dat'],true)): ?>
                <div class="notice" id="account-notice">Lịch đặt và tiến độ được cập nhật từ chi nhánh.</div>
                <?php else: ?><div class="notice" id="account-notice">Màn này đang sử dụng dữ liệu demo.</div><?php endif; ?>
            <?php endif; ?>
            <div class="account-layout">
                <?php require THU_MUC_VIEWS . '/Components/MenuTaiKhoan.php'; ?>
                <div><?php require $fileNoiDung; ?></div>
            </div>
        </div>
        <?php else: require $fileNoiDung; endif; ?>
    </main>
    <?php require THU_MUC_VIEWS . '/Components/ChanTrang.php'; ?>
    <div id="modal"></div><div id="toast" role="status" aria-live="polite"></div>
    <?php if ($laTrangMuaHang): ?>
        <script id="cart-catalog-data" type="application/json"><?= json_encode(['variants'=>$bienTheGioHang, 'branches'=>$danhMucChiNhanh], JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?></script>
    <?php endif; ?>
    <script id="pawnest-data" type="application/json"><?= json_encode(['products'=>$products,'catalogProducts'=>$danhMucSanPham === null ? null : array_map(static fn($p) => ['id'=>$p['id'], 'name'=>$p['name'], 'price'=>$p['price'], 'image'=>$p['image'], 'illustrative'=>$p['illustrative']], $danhMucSanPham),'groups'=>$groups,'branches'=>$branches,'addresses'=>$addresses,'services'=>$services,'rooms'=>$rooms,'initial'=>$duLieuBanDau,'paths'=>$paths,'page'=>$trang,'accountId'=>$user['Ma_TK'] ?? null,'role'=>$user['Ma_VT'] ?? null,'csrfToken'=>layCsrfToken(),'authReturn'=>$authReturn], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
    <script src="js/Chung.js" defer></script>
    <script src="js/XacThuc.js" defer></script>
    <?php foreach ($cauHinh['js'] as $module): ?><script src="js/<?= h($module) ?>.js" defer></script><?php endforeach; ?>
    <noscript><p class="container notice">Bật JavaScript để sử dụng giỏ hàng, đặt lịch và dữ liệu demo lưu trong trình duyệt.</p></noscript>
</body>
</html>
