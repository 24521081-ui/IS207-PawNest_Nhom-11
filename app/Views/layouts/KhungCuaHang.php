<?php
/** Khung dùng chung cho cửa hàng, tài khoản và xác thực. */
$hienTrangChu = $fileNoiDung === THU_MUC_VIEWS . '/CuaHang/TrangChu.php';
$trangDongBoGiaoDien = !$hienTrangChu && in_array($trang, ['san-pham', 'dich-vu', 'luu-tru', 'quyen-gop', 'chi-nhanh'], true);
$dungDauTrangDongBo = $hienTrangChu || $trangDongBoGiaoDien || in_array($trang, ['dat-lich', 'gio-hang', 'chi-tiet-san-pham'], true) || $laTaiKhoan;
$batHieuUngTuyet = false;
$hienTuyetGiangSinh = $batHieuUngTuyet && (in_array($trang, ['trang-chu', 'dich-vu', 'luu-tru', 'quyen-gop', 'chi-nhanh'], true)
    || $trang === 'san-pham');
$khuKhachHang = !in_array($trang, ['trang-chu', 'dang-nhap', 'dang-ky', 'quen-mat-khau'], true);
$coTieuDeRieng = in_array($trang, [
    'dich-vu', 'chi-tiet-dich-vu', 'luu-tru', 'chi-tiet-luu-tru',
    'chi-nhanh', 'chi-tiet-chi-nhanh', 'san-pham', 'chi-tiet-san-pham', 'quyen-gop',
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
    <meta name="description" content="PawNest – sản phẩm, spa và nơi lưu trú dành cho chó mèo.">
    <link rel="stylesheet" href="tainguyen/Chung.css">
    <link rel="stylesheet" href="tainguyen/ThanhPhan.css">
    <link rel="stylesheet" href="tainguyen/CuaHang.css">
    <?php if ($laTaiKhoan): ?><link rel="stylesheet" href="tainguyen/TaiKhoan.css?v=<?= filemtime(dirname(__DIR__, 3) . '/public/tainguyen/TaiKhoan.css') ?>"><link rel="stylesheet" href="tainguyen/ServiceWorkspace.css"><?php endif; ?>
    <?php if ($khuKhachHang): ?><link rel="stylesheet" href="tainguyen/KhachHang.css"><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/Storefront.css">
    <?php if ($buocMua === 'Thanh toán'): ?><link rel="stylesheet" href="tainguyen/DatHang.css?v=<?= filemtime(dirname(__DIR__, 3) . '/public/tainguyen/DatHang.css') ?>"><?php endif; ?>
    <?php if ($trangDongBoGiaoDien): ?>
        <link rel="stylesheet" href="tainguyen/TrangConCuaHang.css?v=<?= filemtime(dirname(__DIR__, 3) . '/public/tainguyen/TrangConCuaHang.css') ?>">
    <?php endif; ?>
    <?php if (in_array($trang, ['dich-vu', 'luu-tru'], true) || ($trang === 'san-pham' && in_array($loaiDanhMuc ?? '', ['cho', 'meo'], true))): ?>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600<?= in_array($trang, ['dich-vu', 'luu-tru'], true) ? ';700' : '' ?>&amp;display=swap">
    <?php endif; ?>
    <?php if ($dungDauTrangDongBo): ?>
        <link rel="stylesheet" href="tainguyen/DauTrangCuaHang.css?v=<?= filemtime(dirname(__DIR__, 3) . '/public/tainguyen/DauTrangCuaHang.css') ?>">
    <?php endif; ?>
    <?php if ($hienTrangChu): ?>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&amp;display=swap">
        <link rel="stylesheet" href="tainguyen/TrangChuNoel.css">
        <link rel="stylesheet" href="tainguyen/TrangChuDichVu.css?v=<?= filemtime(dirname(__DIR__, 3) . '/public/tainguyen/TrangChuDichVu.css') ?>">
    <?php endif; ?>
</head>
<body class="storefront<?= $dungDauTrangDongBo ? ' storefront-header-modern' : '' ?><?= $hienTrangChu ? ' storefront-christmas' : '' ?><?= $trangDongBoGiaoDien ? ' storefront-subpage subpage-' . h($trang) : '' ?>">
    <a class="skip-link" href="#noi-dung-chinh">Đến nội dung chính</a>
    <?php if ($hienTuyetGiangSinh): ?>
        <?php require THU_MUC_VIEWS . '/Components/TuyetGiangSinh.php'; ?>
    <?php endif; ?>
    <?php require THU_MUC_VIEWS . '/Components/DauTrang.php'; ?>
    <main id="noi-dung-chinh" class="<?= $khuKhachHang ? 'customer-page' : '' ?>">
        <?php if ($trang === 'dat-lich'): ?>
        <div class="customer-paw-layer" aria-hidden="true">
            <?php for ($paw = 0; $paw < 4; ++$paw): ?>
                <span class="paw-watermark"><?= icon('paw') ?></span>
            <?php endfor; ?>
        </div>
        <?php endif; ?>
        <?php if ($khuKhachHang && !$coTieuDeRieng): ?>
        <div class="container customer-heading<?= $laTaiKhoan ? ' account-heading' : '' ?>">
            <?php if ($buocMua !== ''): ?>
                <ol class="customer-progress" aria-label="Tiến trình mua hàng">
                    <?php foreach (['Giỏ hàng', 'Thanh toán', 'Kết quả'] as $buoc): ?>
                        <li<?= $buoc === $buocMua ? ' aria-current="step"' : '' ?>><?= h($buoc) ?></li>
                    <?php endforeach; ?>
                </ol>
            <?php endif; ?>
            <?php if ($laTaiKhoan): ?>
                <nav class="breadcrumb" aria-label="Đường dẫn"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <?php if ($trang !== 'tai-khoan'): ?><a href="<?= h(url('tai-khoan')) ?>">Tài khoản</a> / <?php endif; ?><span aria-current="page"><?= h($trang === 'tai-khoan-ho-so' ? 'Thông tin cá nhân' : ($trang === 'tai-khoan' ? 'Tài khoản' : $tenTrang)) ?></span></nav>
            <?php endif; ?>
            <h1><?= h($trang === 'tai-khoan-ho-so' ? 'Thông tin cá nhân' : $tenTrang) ?></h1>
        </div>
        <?php endif; ?>
        <?php if ($laTaiKhoan): ?>
        <div class="container">
            <?php if (in_array($trang, ['tai-khoan-lich-dat', 'tai-khoan-chi-tiet-lich-dat', 'tai-khoan-quyen-gop', 'tai-khoan-chi-tiet-quyen-gop'], true)): ?>
                <?php if (in_array($trang,['tai-khoan-lich-dat','tai-khoan-chi-tiet-lich-dat'],true)): ?>
                <div class="notice" id="account-notice">Lịch đặt và tiến độ được cập nhật từ chi nhánh.</div>
                <?php else: ?><div class="notice" id="account-notice">Màn này đang sử dụng dữ liệu demo.</div><?php endif; ?>
            <?php endif; ?>
            <div class="account-layout">
                <?php require THU_MUC_VIEWS . '/Components/MenuTaiKhoan.php'; ?>
                <div class="account-content"><?php require $fileNoiDung; ?></div>
            </div>
        </div>
        <?php else: require $fileNoiDung; endif; ?>
    </main>
    <?php require THU_MUC_VIEWS . '/Components/ChanTrang.php'; ?>
    <?php if ($canDocGioHang): ?>
        <template id="catalog-quick-template">
            <h2 id="catalog-quick-title">Chọn sản phẩm</h2>
            <?php $muaNhanh = true; require THU_MUC_VIEWS . '/CuaHang/SanPham/ChonMua.php'; ?>
        </template>
    <?php endif; ?>
    <div id="modal"></div><div id="toast" role="status" aria-live="polite"></div>
    <?php if ($canDocGioHang): ?>
        <script id="cart-catalog-data" type="application/json"><?= json_encode(['variants'=>$bienTheGioHang, 'branches'=>$danhMucChiNhanh], JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?></script>
    <?php endif; ?>
    <script id="pawnest-data" type="application/json"><?= json_encode(['products'=>$products,'catalogProducts'=>$danhMucSanPham === null ? null : array_map(static fn(array $p) => ['id'=>$p['id'], 'name'=>$p['name'], 'price'=>$p['price'], 'image'=>$p['image'], 'variantImage'=>$p['variantImage'], 'fallbackImage'=>$p['fallbackImage'], 'species'=>$phanLoaiDanhMuc[$p['id']][0] ?? null], $danhMucSanPham),'groups'=>$groups,'branches'=>$branches,'addresses'=>$addresses,'services'=>$services,'rooms'=>$rooms,'initial'=>$duLieuBanDau,'paths'=>$paths,'page'=>$trang,'accountId'=>$user['Ma_TK'] ?? null,'role'=>$user['Ma_VT'] ?? null,'csrfToken'=>layCsrfToken(),'authReturn'=>$authReturn], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
    <script src="js/Chung.js" defer></script>
    <script src="js/XacThuc.js" defer></script>
    <?php if ($laTaiKhoan): ?><script src="js/MenuTaiKhoan.js" defer></script><?php endif; ?>
    <?php if (in_array($trang, ['tai-khoan', 'tai-khoan-lich-dat', 'tai-khoan-chi-tiet-lich-dat'], true)): ?><script src="js/ChiTietLichDat.js" defer></script><?php endif; ?>
    <?php foreach ($cauHinh['js'] as $module): ?><script src="js/<?= h($module) ?>.js" defer></script><?php endforeach; ?>
    <noscript><p class="container notice">Bật JavaScript để sử dụng giỏ hàng, đặt lịch và dữ liệu demo lưu trong trình duyệt.</p></noscript>
</body>
</html>
