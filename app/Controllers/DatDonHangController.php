<?php
declare(strict_types=1);
require_once __DIR__ . '/GioHangController.php';
require_once __DIR__ . '/SanPhamController.php';
require_once __DIR__ . '/../Models/DonHang.php';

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

function docYeuCauDatDon(array $body): array
{
    $cacTruong = ['address_id', 'shipping_id', 'source', 'payment', 'request_key', 'note', 'lines'];
    if (array_diff(array_keys($body), $cacTruong)
        || !in_array($body['source'] ?? null, ['gio-hang', 'mua-ngay'], true)
        || !is_string($body['request_key'] ?? null) || !preg_match('/\A[a-zA-Z0-9_-]{16,64}\z/', $body['request_key'])
        || !is_array($body['lines'] ?? null) || !array_is_list($body['lines']) || !$body['lines'] || count($body['lines']) > 50) {
        throw new LoiXacThuc('Dữ liệu xác nhận đặt hàng không hợp lệ.', 400);
    }
    if (($body['payment'] ?? null) !== 'COD') {
        throw new LoiXacThuc('Chưa có dịch vụ xác minh thanh toán trước.', 503);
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
            'price' => tienDonHangTuSoNguyen(docTienDonHang($dong['price'] ?? null)),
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
    return [docMaDiaChi($body['address_id'] ?? null), docMaDanhMucHoacSanPham($body['shipping_id'] ?? null, 'shipping_id'),
        $cacNhom, trim($ghiChu)];
}

function datDonNhieuChiNhanh(PDO $pdo, array $khach, array $body, ?DinhViDiaChi $dinhVi): array
{
    [$maDC, $maPTG, $cacNhom, $ghiChu] = docYeuCauDatDon($body);
    if ($dinhVi === null) {
        throw new LoiXacThuc('Chưa có dữ liệu khoảng cách và cấu hình phí giao đã duyệt.', 503);
    }
    $diaChi = timDiaChiCuaKhachHang($khach['Ma_KH'], $maDC) ?? throw new LoiXacThuc('Không tìm thấy địa chỉ.', 404);
    $noiDungDiaChi = noiDungDiaChiGiaoHang($diaChi);
    if (mb_strlen($noiDungDiaChi, 'UTF-8') > 400) {
        throw new LoiXacThuc('Địa chỉ đầy đủ vượt quá 400 ký tự.', 400);
    }
    $cacChiNhanh = [];
    foreach ($cacNhom as $nhom) {
        $dau = reset($nhom);
        $chiNhanh = chiTietChiNhanh($dau['branch'], $pdo);
        if ($chiNhanh !== null) {
            $cacChiNhanh[strtoupper($chiNhanh['Ma_CN'])] = $chiNhanh;
        }
    }
    // Tất cả thao tác định vị ở ngoài transaction. Adapter chỉ được cấp sau khi được duyệt.
    $khoangCach = layKhoangCachCacChiNhanh($dinhVi, $noiDungDiaChi, $cacChiNhanh);
    $ketQua = [];
    foreach ($cacNhom as $maCN => $nhom) {
        $chiNhanh = $cacChiNhanh[$maCN] ?? null;
        try {
            $ketQua[] = datDonMotChiNhanh($pdo, $khach, $chiNhanh, $diaChi, $maPTG, $nhom, $ghiChu,
                $body['source'], $body['request_key'], $khoangCach[$chiNhanh['Ma_CN'] ?? ''] ?? null);
        } catch (LoiXacThuc | LoiTonKho $e) {
            $ketQua[] = ['Ma_CN' => $chiNhanh['Ma_CN'] ?? $maCN, 'success' => false, 'status' => $e->getCode(), 'message' => $e->getMessage()];
        }
    }
    return ['branches' => $ketQua];
}

function datDonMotChiNhanh(PDO $pdo, array $khach, ?array $chiNhanh, array $diaChi, string $maPTG, array $nhom,
    string $ghiChu, string $nguon, string $requestKey, ?float $km): array
{
    if ($chiNhanh === null) {
        throw new LoiXacThuc('Không tìm thấy chi nhánh.', 404);
    }
    $maCN = $chiNhanh['Ma_CN'];
    $maKH = $khach['Ma_KH'];
    $maVoucher = reset($nhom)['voucher'];
    $khoaLap = hash('sha256', json_encode([$maKH, $maCN, $requestKey], JSON_THROW_ON_ERROR));
    $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    $pdo->beginTransaction();
    try {
        khoaKhachMuaHang($khach);
        $donCu = docDonMuaHang($pdo, 'Request_Key', $khoaLap, $maKH, true);
        if ($donCu !== null) {
            xacNhanDonGuiLai($pdo, $donCu, $diaChi, $maPTG, $nhom, $ghiChu, $maVoucher);
            $pdo->commit();
            return ['Ma_CN' => $maCN, 'success' => true, 'replayed' => true, 'order' => $donCu];
        }
        if ($km === null) {
            throw new LoiXacThuc('Chưa xác định được khoảng cách giao hàng.', 503);
        }
        if (timDiaChiCuaKhachHang($maKH, $diaChi['Ma_DC'], true) !== $diaChi) {
            throw new LoiXacThuc('Địa chỉ đã thay đổi. Hãy kiểm tra lại trước khi đặt.', 409);
        }
        $chiNhanhHienTai = chiTietChiNhanh($maCN, $pdo, true);
        $kho = layKhoTheoChiNhanh($maCN, $pdo, true);
        if ($chiNhanhHienTai !== $chiNhanh || $chiNhanhHienTai['Trang_Thai'] !== 'Hoạt Động'
            || ($kho['Trang_Thai'] ?? null) !== 'Hoạt Động') {
            throw new LoiXacThuc('Chi nhánh hoặc kho không còn đủ điều kiện nhận đơn.', 409);
        }
        $phuongThuc = timPhuongThucGiao($pdo, $maPTG, true) ?? throw new LoiXacThuc('Phương thức giao không khả dụng.', 409);
        $phiGiao = docPhiGiao($pdo, $phuongThuc, $km);
        $maGH = $nguon === 'gio-hang' ? khoaGioHang($pdo, $maKH, false)
            ?? throw new LoiXacThuc('Không tìm thấy giỏ hàng.', 409) : null;
        [$cacDong, $tienHang] = docDongDatDonDaKhoa($pdo, $nhom, $maGH, $maCN);
        [$maVoucher, $giamHang, $giamGiao] = apDungVoucherDonHang($pdo, $maVoucher, $maKH, $tienHang, $phiGiao);
        $maDH = ghiDonMuaHang($pdo, [$maKH, $maCN, $phuongThuc['Ma_PTG'], $maVoucher, $diaChi['Ten_Nguoi_Nhan'],
            $diaChi['SDT'], noiDungDiaChiGiaoHang($diaChi), $tienHang, $phiGiao, $giamHang, $giamGiao, $km, $ghiChu, $khoaLap], $cacDong);
        goiXuLyTonDonHang($pdo, $maDH);
        if ($maGH !== null) {
            foreach ($cacDong as $maSKU => $dong) {
                xoaDongGioHang($pdo, $maGH, $maSKU, $maCN, $dong['version']);
            }
        }
        $don = docDonMuaHang($pdo, 'Ma_DH', $maDH, $maKH, false);
        $pdo->commit();
        return ['Ma_CN' => $maCN, 'success' => true, 'replayed' => false, 'order' => $don];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        if ($e instanceof LoiXacThuc || $e instanceof LoiTonKho) throw $e;
        if ($e instanceof PDOException && ($e->getCode() === '45000' || in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213, 1062], true))) {
            throw new LoiXacThuc('Tồn, voucher hoặc dữ liệu đơn đã thay đổi. Hãy kiểm tra lại.', 409);
        }
        error_log('PawNest dat-don: ' . get_class($e) . ' ' . $e->getCode());
        throw new LoiXacThuc('Chi nhánh chưa thể xử lý đơn. Hãy thử lại với cùng mã yêu cầu.', 500);
    }
}

function docDongDatDonDaKhoa(PDO $pdo, array $nhom, ?string $maGH, string $maCN): array
{
    $cacDong = [];
    $tongCong = 0;
    foreach ($nhom as $dong) {
        $sku = timSkuSanPham($pdo, $dong['sku']) ?? throw new LoiXacThuc('Không tìm thấy SKU.', 404);
        $sanPham = timSanPhamTheoMa($pdo, $sku['Ma_SP'], true) ?? throw new LoiXacThuc('Không tìm thấy sản phẩm.', 404);
        $sku = timSkuSanPham($pdo, $sku['Ma_SKU'], true) ?? throw new LoiXacThuc('Không tìm thấy SKU.', 404);
        $maSKU = $sku['Ma_SKU'];
        $gia = docTienDonHang((string) $sku['Gia_Ban']);
        if ($dong['price'] !== tienDonHangTuSoNguyen($gia)) {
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
        $cacDong[$maSKU] = $dong + ['name' => mb_substr($sanPham['Ten_SP'] . ' · ' . $sku['Ten_Phan_Loai'], 0, 200)];
    }
    return [$cacDong, tienDonHangTuSoNguyen($tongCong)];
}

function xacNhanDonGuiLai(PDO $pdo, array $don, array $diaChi, string $maPTG, array $nhom, string $ghiChu, ?string $voucher): void
{
    $cacDong = docCacDongDonHang($pdo, $don['Ma_DH']);
    $khop = $don['Phuong_Thuc_TT'] === 'COD' && strcasecmp($don['Ma_PTG'], $maPTG) === 0
        && $don['Dia_Chi_Giao_Hang'] === noiDungDiaChiGiaoHang($diaChi)
        && $don['Ten_Nguoi_Nhan'] === $diaChi['Ten_Nguoi_Nhan'] && $don['SDT_Nguoi_Nhan'] === $diaChi['SDT']
        && $don['Loi_Nhan'] === $ghiChu && strcasecmp($don['Ma_Voucher'] ?? '', $voucher ?? '') === 0
        && count($cacDong) === count($nhom);
    foreach ($cacDong as $dong) {
        $daGui = $nhom[strtoupper($dong['Ma_SKU'])] ?? null;
        $khop = $khop && $daGui !== null && $daGui['quantity'] === (int) $dong['So_Luong']
            && $daGui['price'] === (string) $dong['Don_Gia_Khi_Dat'];
    }
    if (!$khop) {
        throw new LoiXacThuc('Mã yêu cầu đã dùng cho nội dung đơn khác.', 409);
    }
}
