<?php
declare(strict_types=1);
function dinhDangTienPhieu(string $soTien): string
{
    if (!preg_match('/\A([0-9]+)\.([0-9]{2})\z/', $soTien, $phan)) return 'Chưa xác định';
    return preg_replace('/\B(?=(\d{3})+(?!\d))/', '.', $phan[1]) . ($phan[2] === '00' ? '' : ',' . $phan[2]) . ' ₫';
}
$laDanhSach = $trang === 'danh-sach-phieu-ban-hang';
$khoIn = thamSo('kho_in') === '80' ? '80' : 'a4';
?>
<!doctype html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow">
    <title>Phiếu bán hàng nội bộ | PawNest</title>
    <link rel="icon" href="tainguyen/images/logo/dog.svg" type="image/svg+xml">
    <link rel="stylesheet" href="tainguyen/Chung.css">
    <link rel="stylesheet" href="tainguyen/ThanhPhan.css">
    <link rel="stylesheet" href="tainguyen/HoaDon.css">
    <script src="js/HoaDon.js" defer></script>
</head>
<body data-kho-in="<?= h($khoIn) ?>">
<nav class="phieu-cong-cu" aria-label="Công cụ phiếu">
    <a class="btn outline" href="<?= h(url('danh-sach-phieu-ban-hang')) ?>">Danh sách phiếu</a>
    <a class="btn outline" href="<?= h(url('trang-chu')) ?>">PawNest</a>
    <?php if ($phieuBanHang && !$laDanhSach): ?>
        <label>Khổ in <select id="phieu-kho-in"><option value="a4" <?= $khoIn === 'a4' ? 'selected' : '' ?>>A4</option><option value="80" <?= $khoIn === '80' ? 'selected' : '' ?>>80 mm</option></select></label>
        <button class="btn" id="phieu-in" type="button">In / Lưu PDF</button>
        <span>Chọn đúng khổ giấy trong hộp thoại in; tắt đầu trang và chân trang của trình duyệt.</span>
    <?php endif; ?>
</nav>
<main class="phieu-trang">
<?php if ($loiPhieuBanHang !== null): ?>
    <section class="panel" role="alert"><h1>Chưa thể xem phiếu</h1><p><?= h($loiPhieuBanHang) ?></p>
        <?php if (http_response_code() === 401): ?><a class="btn outline" href="<?= h(url('dang-nhap')) ?>">Đăng nhập</a><?php endif; ?>
    </section>
<?php elseif ($laDanhSach): ?>
    <section class="panel"><h1>Phiếu bán hàng nội bộ</h1><p>Chỉ đơn đã bàn giao, hoàn tất và xác minh đủ tiền mới có phiếu. POS và COD đang chờ hợp đồng nghiệp vụ.</p>
    <form class="phieu-bo-loc" method="get">
        <input type="hidden" name="trang" value="danh-sach-phieu-ban-hang">
        <label>Mã đơn<input name="q" maxlength="100" value="<?= h(thamSo('q')) ?>"></label>
        <label>Từ ngày đặt<input type="date" name="tu_ngay" value="<?= h(thamSo('tu_ngay')) ?>"></label>
        <label>Đến ngày đặt<input type="date" name="den_ngay" value="<?= h(thamSo('den_ngay')) ?>"></label>
        <label>Chi nhánh<input name="ma_cn" maxlength="20" value="<?= h(thamSo('ma_cn')) ?>" placeholder="Trong phạm vi được cấp"></label>
        <label>Kênh<select name="kenh_ban"><?php foreach ([''=>'Tất cả','Trực Tuyến'=>'Trực tuyến','POS'=>'POS'] as $giaTri => $nhan): ?>
            <option value="<?= h($giaTri) ?>" <?= thamSo('kenh_ban') === $giaTri ? 'selected' : '' ?>><?= h($nhan) ?></option><?php endforeach; ?></select></label>
        <button class="btn outline">Lọc</button>
    </form>
    <div class="phieu-bang"><table><thead><tr><th>Đơn</th><th>Chi nhánh / Kênh</th><th>Ngày đặt</th><th>Tổng bán gốc</th><th>Phiếu</th></tr></thead><tbody>
    <?php foreach ($phieuBanHang['items'] as $dong): ?>
        <tr><td><?= h($dong['Ma_DH']) ?><br><?= h($dong['Trang_Thai']) ?></td><td><?= h($dong['Ma_CN'] . ' · ' . $dong['Kenh_Ban']) ?></td><td><?= h($dong['Ngay_Tao']) ?></td>
            <td><?= h(dinhDangTienPhieu($dong['Tong_Tien'])) ?></td><td><?php if ($dong['dieu_kien']['cho_phep']): ?>
                <a class="btn outline" href="<?= h(url('phieu-ban-hang', ['id'=>$dong['Ma_DH']])) ?>">Xem / In phiếu</a>
            <?php else: ?><?= h($dong['dieu_kien']['ly_do']) ?><?php endif; ?></td></tr>
    <?php endforeach; ?>
    <?php if (!$phieuBanHang['items']): ?><tr><td colspan="5">Chưa có dữ liệu phù hợp.</td></tr><?php endif; ?>
    </tbody></table></div>
    <div class="phieu-phan-trang"><?php foreach ([[$phieuBanHang['page']>1,-1,'Trang trước'],[$phieuBanHang['has_more'],1,'Trang sau']] as [$co,$buoc,$nhan]): ?>
        <?php if ($co): ?><a class="btn outline" href="<?= h(url('danh-sach-phieu-ban-hang', array_intersect_key($_GET, array_flip(['q','ma_cn','kenh_ban','tu_ngay','den_ngay'])) + ['page'=>$phieuBanHang['page']+$buoc])) ?>"><?= h($nhan) ?></a><?php endif; ?>
    <?php endforeach; ?></div></section>
<?php else:
    $don = $phieuBanHang['don_hang']; $chiNhanh = $phieuBanHang['chi_nhanh'];
    $khach = $phieuBanHang['khach_hang']; $thanhToan = $phieuBanHang['thanh_toan']; ?>
    <article class="phieu-noi-dung" id="phieu-ban-hang">
        <header class="phieu-dau"><img src="tainguyen/images/logo/pawnest-logo.svg" alt="PawNest" width="142" height="50">
            <strong>PawNest</strong>
            <h1>PHIẾU BÁN HÀNG NỘI BỘ</h1><p>Không phải hóa đơn điện tử</p>
            <strong><?= h($chiNhanh['Ten_CN']) ?> · <?= h($chiNhanh['Ma_CN']) ?></strong>
            <p><?= h(implode(', ', array_filter([$chiNhanh['Dia_Chi'],$chiNhanh['Phuong_Xa'],$chiNhanh['Tinh_Thanh']]))) ?><br>
                <?= h(implode(' · ', array_filter([$chiNhanh['SDT'],$chiNhanh['Email']]))) ?></p>
        </header>
        <section class="phieu-thong-tin">
            <p>Mã phiếu: <strong><?= h($phieuBanHang['ma_phieu']) ?></strong> · Đơn: <?= h($don['Ma_DH']) ?> · <?= h($don['Kenh_Ban']) ?></p>
            <p>Ngày đặt: <?= h($don['Ngay_Tao']) ?><br>Hoàn tất nhận hàng: <?= h($don['Ngay_Hoan_Thanh']) ?></p>
            <p>Khách / Người nhận: <?= h($khach['Ten_Nguoi_Nhan'] ?? 'Chưa lưu tên người nhận') ?><br>
                SĐT: <?= h($khach['SDT_Nguoi_Nhan'] ?? 'Chưa lưu') ?><br>Địa chỉ giao: <?= h($khach['Dia_Chi_Giao_Hang'] ?? 'Chưa lưu') ?></p>
        </section>
        <table class="phieu-dong-hang"><colgroup><col class="phieu-cot-hang"><col class="phieu-cot-sl"><col class="phieu-cot-tien"><col class="phieu-cot-tien"></colgroup>
            <thead><tr><th>Sản phẩm / SKU</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>
            <?php foreach ($phieuBanHang['items'] as $dong): ?><tr>
                <td><span><?= h($dong['Ten_Hang_Khi_Dat']) ?></span><small><?= h($dong['Ma_SKU']) ?></small></td>
                <td><?= h($dong['So_Luong']) ?></td><td><?= h(dinhDangTienPhieu($dong['Don_Gia_Khi_Dat'])) ?></td><td><?= h(dinhDangTienPhieu($dong['Thanh_Tien'])) ?></td>
            </tr><?php endforeach; ?></tbody>
        </table>
        <section class="phieu-tong">
            <?php foreach (['Tien_Hang'=>'Tiền hàng','Phi_Giao'=>'Phí giao','Giam_Tien_Hang'=>'Giảm tiền hàng','Giam_Phi_Giao'=>'Giảm phí giao','Tong_Tien'=>'TỔNG BÁN GỐC'] as $cot=>$nhan): ?>
                <p><span><?= h($nhan) ?></span><strong><?= h(dinhDangTienPhieu($don[$cot])) ?></strong></p><?php endforeach; ?>
            <p><span>Voucher</span><span><?= h($don['Ma_Voucher'] ?? 'Không áp dụng') ?></span></p>
        </section>
        <section class="phieu-tai-chinh"><h2>Thanh toán giao dịch gốc</h2>
            <p><?= h($thanhToan['Phuong_Thuc_TT'] . ' · ' . $thanhToan['Trang_Thai']) ?> · <?= h($thanhToan['Ma_TT']) ?><br><?= h($thanhToan['Thoi_Diem_TT']) ?></p>
            <?php foreach (['tien_thanh_toan_goc'=>'Đã thanh toán cho đơn gốc','tien_thuc_nhan'=>'Thực nhận đã đối soát','tien_thua'=>'Tiền thừa ngoài giá trị đơn','da_hoan'=>'ĐÃ HOÀN có xác nhận','cho_hoan'=>'CHỜ HOÀN, chưa chi trả'] as $cot=>$nhan): ?>
                <p><span><?= h($nhan) ?></span><strong><?= h(dinhDangTienPhieu($thanhToan[$cot])) ?></strong></p><?php endforeach; ?>
        </section>
        <?php if ($phieuBanHang['tra_hang'] || $phieuBanHang['hoan_tien']): ?>
        <section class="phieu-hoan-tra"><h2>Trả hàng và hoàn tiền riêng</h2>
            <?php foreach ($phieuBanHang['tra_hang'] as $yeuCau): ?><p>Yêu cầu <?= h($yeuCau['Ma_TH']) ?> · <?= h($yeuCau['Trang_Thai']) ?> · <?= h($yeuCau['Ngay_Tao']) ?></p><?php endforeach; ?>
            <?php foreach ($phieuBanHang['hoan_tien'] as $hoan): ?><p><?= h($hoan['loai'] === 'tra-hang' ? 'Hoàn do trả hàng' : 'Hoàn tiền thừa') ?> · <?= h($hoan['Ma_TT']) ?>
                <?= $hoan['Ma_TH'] ? ' · ' . h($hoan['Ma_TH']) : '' ?><br><?= h($hoan['Trang_Thai']) ?>: <strong><?= h(dinhDangTienPhieu($hoan['So_Tien'])) ?></strong>
                <?= $hoan['Trang_Thai'] === 'Đã Hoàn Tiền' ? ' · ' . h($hoan['Thoi_Diem_TT']) : ' · Chưa xác nhận chi trả' ?></p><?php endforeach; ?>
        </section><?php endif; ?>
        <footer class="phieu-cuoi"><?php foreach ($phieuBanHang['ghi_chu'] as $ghiChu): ?><p><?= h($ghiChu) ?></p><?php endforeach; ?>
            <p>Tra cứu: <?= h($chiNhanh['Thoi_Diem_Doc']) ?>. Phiếu xem/in lặp không tạo giao dịch mới.</p>
        </footer>
    </article>
<?php endif; ?>
</main>
</body>
</html>
