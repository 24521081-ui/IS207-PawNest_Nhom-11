<?php
declare(strict_types=1);
require_once __DIR__ . '/GioHangController.php';
require_once __DIR__ . '/SanPhamController.php';
require_once __DIR__ . '/../Models/DonHang.php';
require_once __DIR__ . '/../Models/ThanhToanDonHang.php';
require_once __DIR__ . '/../Services/ThanhToanDemo.php';

function docTienDonHang(mixed $gia): int
{
    if (!is_string($gia) || !preg_match('/\A([0-9]{1,13})(?:\.([0-9]{1,2}))?\z/', $gia, $tach)) {
        throw new LoiXacThuc('Giá phải là chuỗi DECIMAL tiền hợp lệ.', 400);
    }
    return (int) ($tach[1] . str_pad($tach[2] ?? '', 2, '0'));
}

function tienDonHangTuSoNguyen(int $gia): string
{
    return intdiv($gia, 100) . '.' . str_pad((string) ($gia % 100), 2, '0', STR_PAD_LEFT);
}

function docYeuCauDatDon(array $body, bool $baoGia = false): array
{
    if (getenv('PAWNEST_DEMO') === '1' && !moiTruongDemo()) {
        throw new LoiXacThuc('Cấu hình database demo không hợp lệ.', 503);
    }
    $cacTruong = ['address_id', 'shipping_id', 'source', 'payment', 'request_key', 'note', 'lines', 'quote_id'];
    if (array_diff(array_keys($body), $cacTruong)
        || !in_array($body['source'] ?? null, ['gio-hang', 'mua-ngay'], true)
        || !is_string($body['request_key'] ?? null) || !preg_match('/\A[a-zA-Z0-9_-]{16,64}\z/', $body['request_key'])
        || !is_array($body['lines'] ?? null) || !array_is_list($body['lines']) || !$body['lines'] || count($body['lines']) > 50) {
        throw new LoiXacThuc('Dữ liệu xác nhận đặt hàng không hợp lệ.', 400);
    }
    if (!in_array($body['payment'] ?? null, ['COD', 'Trực Tuyến'], true)) {
        throw new LoiXacThuc('Phương thức thanh toán không hợp lệ.', 400);
    }
    if ($baoGia && $body['payment'] === 'Trực Tuyến' && !moiTruongDemo()) {
        throw new LoiXacThuc('Kênh thanh toán demo chưa sẵn sàng. Bạn có thể chọn COD.', 503);
    }
    $ghiChu = $body['note'] ?? '';
    if (!is_string($ghiChu) || mb_strlen($ghiChu) > 1000 || str_contains($ghiChu, "\0")) {
        throw new LoiXacThuc('Lời nhắn không hợp lệ.', 400);
    }
    if ($body['source'] === 'mua-ngay' && count($body['lines']) !== 1) {
        throw new LoiXacThuc('Mua ngay chỉ nhận một dòng sản phẩm.', 400);
    }
    $cacNhom = [];
    foreach ($body['lines'] as $dong) {
        if (!is_array($dong) || array_diff(array_keys($dong), ['sku_id', 'branch_id', 'quantity', 'price', 'version', 'voucher'])) {
            throw new LoiXacThuc('Dòng đặt hàng không hợp lệ.', 400);
        }
        $maCN = docMaDanhMucHoacSanPham($dong['branch_id'] ?? null, 'branch_id');
        $maSKU = docMaDanhMucHoacSanPham($dong['sku_id'] ?? null, 'sku_id');
        $maCNChuan = strtoupper($maCN);
        $maSKUChuan = strtoupper($maSKU);
        if (isset($cacNhom[$maCNChuan][$maSKUChuan])) {
            throw new LoiXacThuc('Không nhận trùng SKU tại cùng chi nhánh.', 400);
        }
        $maVoucher = $dong['voucher'] ?? null;
        if ($maVoucher !== null && (!is_string($maVoucher) || !preg_match('/\A[\p{L}\p{N}_-]{1,30}\z/u', $maVoucher))) {
            throw new LoiXacThuc('Mã voucher không hợp lệ.', 400);
        }
        $cacNhom[$maCNChuan][$maSKUChuan] = ['sku' => $maSKU, 'branch' => $maCN, 'quantity' => soLuongMuaTonKho($dong['quantity'] ?? null),
            'price' => $baoGia ? null : tienDonHangTuSoNguyen(docTienDonHang($dong['price'] ?? null)),
            'version' => docPhienBanDongGio($dong['version'] ?? null), 'voucher' => $maVoucher];
    }
    foreach ($cacNhom as &$nhom) {
        ksort($nhom, SORT_STRING);
        if (count(array_unique(array_column($nhom, 'voucher'), SORT_REGULAR)) !== 1) {
            throw new LoiXacThuc('Mỗi đơn theo chi nhánh chỉ nhận một voucher.', 400);
        }
    }
    unset($nhom);
    ksort($cacNhom, SORT_STRING);
    return [isset($body['address_id']) ? docMaDiaChi($body['address_id']) : null, docMaDanhMucHoacSanPham($body['shipping_id'] ?? null, 'shipping_id'),
        $cacNhom, trim($ghiChu)];
}

function dauVanTayDon(?string $maDC, string $maPTG, array $nhom, string $ghiChu, string $nguon, string $phuongThuc): string
{
    return substr(hash('sha256', json_encode([$maDC, strtoupper($maPTG), $nhom, $ghiChu, $nguon, $phuongThuc], JSON_THROW_ON_ERROR)), 0, 32);
}

function taoBanChupNhanHang(array $khach, array $chiNhanh, ?array $diaChi, array $phuongThuc): array
{
    $nhanTaiCuaHang = laNhanTaiCuaHang($phuongThuc);
    $snapshot = [
        'Ten_Nguoi_Nhan' => $nhanTaiCuaHang ? $khach['Ho_Ten'] : $diaChi['Ten_Nguoi_Nhan'],
        'SDT_Nguoi_Nhan' => $nhanTaiCuaHang ? $khach['SDT'] : $diaChi['SDT'],
        'Dia_Chi_Giao_Hang' => noiDungDiaChiGiaoHang($nhanTaiCuaHang ? $chiNhanh : $diaChi),
    ];
    if (mb_strlen($snapshot['Dia_Chi_Giao_Hang'], 'UTF-8') > 400) {
        throw new LoiXacThuc('Địa chỉ đầy đủ vượt quá 400 ký tự.', 400);
    }
    return $snapshot;
}

function tongTienDatDon(string $tienHang, string $phiGiao, string $giamHang, string $giamGiao): string
{
    $tong = docTienDonHang($tienHang) + docTienDonHang($phiGiao) - docTienDonHang($giamHang) - docTienDonHang($giamGiao);
    if ($tong < 0 || $tong > 999999999999999) {
        throw new LoiXacThuc('Tổng tiền đơn vượt quá giới hạn.', 409);
    }
    return tienDonHangTuSoNguyen($tong);
}

function baoGiaDatDon(PDO $pdo, array $khach, array $body, ?DinhViDiaChi $dinhVi): array
{
    [$maDC, $maPTG, $cacNhom, $ghiChu] = docYeuCauDatDon($body, true);
    if (moiTruongDemo() && !duLieuDemoChoPhep($khach['Ma_KH'])) throw new LoiXacThuc('Khách không thuộc dữ liệu demo.',403);
    $phuongThuc = timPhuongThucGiao($pdo, $maPTG, false) ?? throw new LoiXacThuc('Phương thức giao không khả dụng.', 409);
    $diaChi = $maDC === null ? null : (timDiaChiCuaKhachHang($khach['Ma_KH'], $maDC)
        ?? throw new LoiXacThuc('Không tìm thấy địa chỉ.', 404));
    if ($diaChi === null && !laNhanTaiCuaHang($phuongThuc)) {
        throw new LoiXacThuc('Chọn địa chỉ nhận hàng hoặc nhận tại cửa hàng.', 400);
    }
    $cacChiNhanh = [];
    foreach ($cacNhom as $maCN => $nhom) {
        $cacChiNhanh[$maCN] = chiTietChiNhanh(reset($nhom)['branch'], $pdo);
    }
    $khoangCach = [];
    if (!laNhanTaiCuaHang($phuongThuc)) {
        $chiNhanhHoatDong = array_filter($cacChiNhanh, static fn (?array $cn): bool => ($cn['Trang_Thai'] ?? '') === 'Hoạt Động');
        $duLieuKhoangCachDemo = trim((string) getenv('PAWNEST_DEMO_DISTANCES'));
        if (moiTruongDemo() && $duLieuKhoangCachDemo !== '') {
            $fixture = json_decode($duLieuKhoangCachDemo, true);
            if (is_array($fixture)) {
                foreach ($cacChiNhanh as $cn) {
                    if (!$cn) continue;
                    $km = $fixture[$khach['Ma_KH'] . ':' . $maDC . ':' . $cn['Ma_CN'] . ':' . hash('sha256', noiDungDiaChiGiaoHang($diaChi))] ?? null;
                    if ((is_int($km) || is_float($km)) && is_finite((float) $km) && $km >= 0) $khoangCach[$cn['Ma_CN']] = (float) $km;
                }
            }
        } else {
            $boDinhVi = $dinhVi;
            if ($boDinhVi === null && function_exists('curl_init')) {
                $khoaGeoapify = trim((string) getenv('PAWNEST_GEOAPIFY_API_KEY'));
                if ($khoaGeoapify !== '') {
                    $boDinhVi = new DinhViGeoapify($khoaGeoapify);
                }
            }
            $khoangCach = layKhoangCachCacChiNhanh($boDinhVi, noiDungDiaChiGiaoHang($diaChi), $chiNhanhHoatDong);
        }
    }
    $dongGio = $body['source'] === 'gio-hang' ? danhSachDongGioHang($pdo, $khach['Ma_KH']) : [];
    $chiMucGio = [];
    foreach ($dongGio as $dong) {
        $chiMucGio[strtoupper($dong['Ma_CN'])][strtoupper($dong['Ma_SKU'])] = $dong;
    }
    $ketQua = $snapshot = [];
    foreach ($cacNhom as $maCN => $nhom) {
        $chiNhanh = $cacChiNhanh[$maCN];
        $thongTin = ['Ma_CN' => $maCN, 'Ten_CN' => $chiNhanh['Ten_CN'] ?? $maCN];
        try {
            khoBanHangTonKho($maCN, $pdo);
            $nhanHang = taoBanChupNhanHang($khach, $chiNhanh, $diaChi, $phuongThuc);
            $km = $khoangCach[$chiNhanh['Ma_CN']] ?? null;
            $phi = docPhiGiao($pdo, $phuongThuc, $km);
            foreach ($nhom as $maSKU => $dong) {
                if ($body['source'] === 'gio-hang') {
                    $gio = $chiMucGio[$maCN][$maSKU] ?? null;
                    if (!$gio || $gio['Ma_Phien'] !== $dong['version'] || (int) $gio['So_Luong'] !== $dong['quantity']) {
                        throw new LoiXacThuc('Dòng giỏ đã thay đổi hoặc hết hạn. Hãy kiểm tra lại giỏ.', 409);
                    }
                }
            }
            [$dongDat, $tien] = docDongDatDonDaKhoa($pdo, $nhom, null, $maCN, true);
            $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
            $pdo->beginTransaction();
            try {
                [, $giamHang, $giamGiao] = apDungVoucherDonHang($pdo, reset($nhom)['voucher'], $khach['Ma_KH'], $tien, $phi);
            } finally {
                $pdo->rollBack();
            }
            $tong = tongTienDatDon($tien, $phi, $giamHang, $giamGiao);
            if ($body['payment'] === 'Trực Tuyến') soTienThanhToanVND($tong);
            foreach ($nhom as $maSKU => &$dong) {
                $dong['price'] = $dongDat[$maSKU]['price'];
            }
            unset($dong);
            $snapshot[$maCN] = ['fingerprint' => dauVanTayDon($maDC, $maPTG, $nhom, $ghiChu, $body['source'], $body['payment']),
                'branch' => $chiNhanh, 'address' => $diaChi, 'receiver' => $nhanHang, 'km' => $km,
                'demo' => moiTruongDemo(), 'shipping' => $phi, 'discount_goods' => $giamHang, 'discount_shipping' => $giamGiao];
            $ketQua[] = $thongTin + ['success' => true, 'items' => array_values($dongDat),
                'Dia_Chi_Giao_Hang' => $nhanHang['Dia_Chi_Giao_Hang'], 'SDT_Chi_Nhanh' => $chiNhanh['SDT'],
                'Khoang_Cach' => $km, 'demo' => moiTruongDemo(), 'Tien_Hang' => $tien, 'Phi_Giao' => $phi,
                'Giam_Tien_Hang' => $giamHang, 'Giam_Phi_Giao' => $giamGiao, 'Tong_Tien' => $tong];
        } catch (LoiXacThuc | LoiTonKho $e) {
            $ketQua[] = $thongTin + ['success' => false, 'status' => $e->getCode(), 'message' => $e->getMessage()];
        }
    }
    $maBaoGia = bin2hex(random_bytes(16));
    $baoGiaCu = array_filter($_SESSION['bao_gia_dat_don'] ?? [], static fn (array $baoGia): bool => $baoGia['expires'] > time());
    $_SESSION['bao_gia_dat_don'] = array_slice($baoGiaCu, -7, null, true) + [$maBaoGia => [
        'expires' => time() + 600, 'request_key' => $body['request_key'], 'customer' => $khach['Ma_KH'], 'branches' => $snapshot,
    ]];
    return ['quote_id' => $maBaoGia, 'branches' => $ketQua,
        'total' => tongTienGioHang($pdo, array_column($ketQua, 'Tong_Tien')),
        'subtotal' => tongTienGioHang($pdo, array_column($ketQua, 'Tien_Hang')),
        'shipping' => tongTienGioHang($pdo, array_column($ketQua, 'Phi_Giao'))];
}

function datDonNhieuChiNhanh(PDO $pdo, array $khach, array $body): array
{
    [$maDC, $maPTG, $cacNhom, $ghiChu] = docYeuCauDatDon($body);
    $maBaoGia = $body['quote_id'] ?? null;
    $baoGia = is_string($maBaoGia) ? ($_SESSION['bao_gia_dat_don'][$maBaoGia] ?? null) : null;
    if ($baoGia !== null && ($baoGia['expires'] <= time() || $baoGia['customer'] !== $khach['Ma_KH']
        || $baoGia['request_key'] !== $body['request_key'])) {
        $baoGia = null;
    }
    $ketQua = [];
    foreach ($cacNhom as $maCN => $nhom) {
        try {
            $dauVanTay = dauVanTayDon($maDC, $maPTG, $nhom, $ghiChu, $body['source'], $body['payment']);
            $ketQua[] = datDonMotChiNhanh($pdo, $khach, $maCN, $maDC, $maPTG, $nhom, $ghiChu,
                $body['source'], $body['payment'], $body['request_key'], $dauVanTay, $baoGia['branches'][$maCN] ?? null);
        } catch (LoiXacThuc | LoiTonKho $e) {
            $ketQua[] = ['Ma_CN' => $maCN, 'success' => false, 'status' => $e->getCode(), 'message' => $e->getMessage()];
        }
    }
    return ['branches' => $ketQua];
}

function datDonMotChiNhanh(PDO $pdo, array $khach, string $maCN, ?string $maDC, string $maPTG, array $nhom,
    string $ghiChu, string $nguon, string $thanhToan, string $requestKey, string $dauVanTay, ?array $baoGia): array
{
    $maKH = $khach['Ma_KH'];
    $maVoucher = reset($nhom)['voucher'];
    $khoaLap = substr(hash('sha256', json_encode([$maKH, $maCN, $requestKey], JSON_THROW_ON_ERROR)), 0, 32);
    $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    $pdo->beginTransaction();
    try {
        khoaKhachMuaHang($khach);
        $donCu = docDonCheckout($pdo, $maKH, $khoaLap);
        if ($donCu !== null) {
            $khoaCODCu = $khoaLap . substr(hash('sha256', json_encode([$maDC, strtoupper($maPTG), $nhom, $ghiChu, $nguon],
                JSON_THROW_ON_ERROR)), 0, 32);
            if (!hash_equals($khoaLap . $dauVanTay, $donCu['Request_Key'])
                && !($thanhToan === 'COD' && hash_equals($khoaCODCu, $donCu['Request_Key']))) {
                throw new LoiXacThuc('Mã yêu cầu đã dùng cho nội dung đơn khác.', 409);
            }
            unset($donCu['Request_Key']);
            $pdo->commit();
            return ['Ma_CN' => $maCN, 'success' => true, 'replayed' => true, 'order' => $donCu];
        }
        if ($baoGia === null || !hash_equals($baoGia['fingerprint'], $dauVanTay)) {
            throw new LoiXacThuc('Hãy lấy và xác nhận báo giá mới cho chi nhánh này.', 409);
        }
        $diaChi = $maDC === null ? null : timDiaChiCuaKhachHang($maKH, $maDC, true);
        if ($diaChi !== $baoGia['address']) {
            throw new LoiXacThuc('Địa chỉ đã thay đổi. Hãy kiểm tra lại trước khi đặt.', 409);
        }
        $chiNhanh = chiTietChiNhanh($maCN, $pdo, true);
        $kho = layKhoTheoChiNhanh($maCN, $pdo, true);
        if ($chiNhanh !== $baoGia['branch'] || $chiNhanh['Trang_Thai'] !== 'Hoạt Động'
            || ($kho['Trang_Thai'] ?? null) !== 'Hoạt Động') {
            throw new LoiXacThuc('Chi nhánh hoặc kho không còn đủ điều kiện nhận đơn.', 409);
        }
        $phuongThuc = timPhuongThucGiao($pdo, $maPTG, true) ?? throw new LoiXacThuc('Phương thức giao không khả dụng.', 409);
        $nhanHang = taoBanChupNhanHang($khach, $chiNhanh, $diaChi, $phuongThuc);
        if ($nhanHang !== $baoGia['receiver']) {
            throw new LoiXacThuc('Thông tin nhận hàng đã thay đổi. Hãy lấy báo giá mới.', 409);
        }
        if (($baoGia['demo'] ?? false) !== moiTruongDemo()) throw new LoiXacThuc('Môi trường báo giá đã thay đổi.',409);
        $km = $baoGia['km'];
        $phiGiao = docPhiGiao($pdo, $phuongThuc, $km);
        $maGH = $nguon === 'gio-hang' ? khoaGioHang($pdo, $maKH, false)
            ?? throw new LoiXacThuc('Không tìm thấy giỏ hàng.', 409) : null;
        [$cacDong, $tienHang] = docDongDatDonDaKhoa($pdo, $nhom, $maGH, $maCN);
        if ($maGH !== null) {
            $maDonDangCho = timDonDangChoTheoDongGio($pdo, $maKH, $maCN, $maGH, $cacDong);
            if ($maDonDangCho !== null) {
                throw new LoiXacThuc('Dòng giỏ đã có trong đơn chờ thanh toán ' . $maDonDangCho
                    . '. Mở đơn trong tài khoản để thanh toán hoặc hủy trước.', 409);
            }
        }
        [$maVoucher, $giamHang, $giamGiao] = apDungVoucherDonHang($pdo, $maVoucher, $maKH, $tienHang, $phiGiao);
        if ([$phiGiao, $giamHang, $giamGiao] !== [$baoGia['shipping'], $baoGia['discount_goods'], $baoGia['discount_shipping']]) {
            throw new LoiXacThuc('Phí giao hoặc mức giảm đã thay đổi. Hãy xác nhận báo giá mới.', 409);
        }
        $tongTien = tongTienDatDon($tienHang, $phiGiao, $giamHang, $giamGiao);
        if (($thanhToan === 'Trực Tuyến' || moiTruongDemo()) && !duLieuDemoChoPhep($maKH)) {
            throw new LoiXacThuc('Kênh thanh toán demo chưa sẵn sàng.', 503);
        }
        $maDH = ghiDonMuaHang($pdo, [$maKH, $chiNhanh['Ma_CN'], $phuongThuc['Ma_PTG'], $maVoucher, $nhanHang['Ten_Nguoi_Nhan'],
            $nhanHang['SDT_Nguoi_Nhan'], $nhanHang['Dia_Chi_Giao_Hang'], $tienHang, $phiGiao, $giamHang, $giamGiao,
            $km, $ghiChu, $khoaLap . $dauVanTay], $cacDong, $thanhToan);
        goiXuLyTonDonHang($pdo, $maDH);
        if ($thanhToan === 'Trực Tuyến') {
            ghiYeuCauThanhToanDemo($pdo, $maDH, $tongTien, $maGH, $cacDong);
        } else {
            if (moiTruongDemo()) ghiYeuCauThanhToanDemo($pdo,$maDH,$tongTien,null,[],'COD');
            if ($maGH !== null) foreach ($cacDong as $maSKU => $dong) {
                xoaDongGioHang($pdo, $maGH, $maSKU, $chiNhanh['Ma_CN'], $dong['version']);
            }
        }
        $don = docDonMuaHang($pdo, 'Ma_DH', $maDH, $maKH, false);
        $pdo->commit();
        return ['Ma_CN' => $maCN, 'success' => true, 'replayed' => false, 'order' => $don];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        if ($e instanceof LoiXacThuc || $e instanceof LoiTonKho) throw $e;
        if ($e instanceof PDOException && (in_array($e->getCode(), ['45000', '22003'], true) || in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213, 1062], true))) {
            throw new LoiXacThuc('Tồn, voucher hoặc dữ liệu đơn đã thay đổi. Hãy kiểm tra lại.', 409);
        }
        error_log('PawNest dat-don: ' . get_class($e) . ' ' . $e->getCode());
        throw new LoiXacThuc('Chi nhánh chưa thể xử lý đơn. Hãy thử lại với cùng mã yêu cầu.', 500);
    }
}

function docDongDatDonDaKhoa(PDO $pdo, array $nhom, ?string $maGH, string $maCN, bool $baoGia = false): array
{
    $cacDong = [];
    $tongCong = 0;
    foreach ($nhom as $dong) {
        $sku = timSkuSanPham($pdo, $dong['sku']) ?? throw new LoiXacThuc('Không tìm thấy SKU.', 404);
        $sanPham = timSanPhamTheoMa($pdo, $sku['Ma_SP'], !$baoGia) ?? throw new LoiXacThuc('Không tìm thấy sản phẩm.', 404);
        $sku = timSkuSanPham($pdo, $sku['Ma_SKU'], !$baoGia) ?? throw new LoiXacThuc('Không tìm thấy SKU.', 404);
        $maSKU = $sku['Ma_SKU'];
        $gia = docTienDonHang((string) $sku['Gia_Ban']);
        if (!$baoGia && $dong['price'] !== tienDonHangTuSoNguyen($gia)) {
            throw new LoiXacThuc('Giá sản phẩm đã thay đổi. Hãy xác nhận giá hiện hành trước khi đặt.', 409);
        }
        if ($maGH !== null) {
            $dongGio = khoaDongGioHang($pdo, $maGH, $maSKU, $maCN);
            if (!$dongGio || $dongGio['Ma_Phien'] !== $dong['version'] || (int) $dongGio['So_Luong'] !== $dong['quantity']) {
                throw new LoiXacThuc('Dòng giỏ hàng đã thay đổi hoặc hết hạn.', 409);
            }
        }
        if (!kiemTraDuTonKho($maSKU, $maCN, $dong['quantity'], $pdo)) {
            throw new LoiXacThuc('Chi nhánh không đủ tồn khả dụng.', 409);
        }
        if ($gia > intdiv(999999999999999 - $tongCong, $dong['quantity'])) {
            throw new LoiXacThuc('Tổng tiền đơn vượt quá giới hạn.', 409);
        }
        $tongCong += $gia * $dong['quantity'];
        $dong['price'] = tienDonHangTuSoNguyen($gia);
        $cacDong[$baoGia ? strtoupper($maSKU) : $maSKU] = $dong + ['name' => mb_substr($sanPham['Ten_SP'] . ' · ' . $sku['Ten_Phan_Loai'], 0, 200)];
    }
    return [$cacDong, tienDonHangTuSoNguyen($tongCong)];
}
