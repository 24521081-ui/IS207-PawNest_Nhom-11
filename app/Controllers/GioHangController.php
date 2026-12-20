<?php
declare(strict_types=1);
require_once __DIR__ . '/DiaChiKhachHangController.php';
require_once __DIR__ . '/../Models/GioHang.php';
require_once __DIR__ . '/../Models/TonKho.php';
require_once __DIR__ . '/../Models/SanPham.php';
require_once __DIR__ . '/../Services/DinhViGeoapify.php';

function danhTinhKhachMuaHang(): array
{
    $khach = yeuCauVaiTro(['VT01']);
    if ($khach['Ma_KH'] === null) {
        throw new LoiXacThuc('Tài khoản chưa có hồ sơ khách hàng.', 403);
    }
    return $khach;
}

function khoaKhachMuaHang(array $khach): void
{
    if (timTaiKhoanTheoMa($khach['Ma_TK'], $_SESSION['credential_stamp'], true) === null
        || !khoaHoSoChuDiaChi($khach['Ma_KH'], $khach['Ma_TK'])) {
        throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
    }
}

function duLieuGioHang(PDO $pdo, string $maKH): array
{
    $cacDong = danhSachDongGioHang($pdo, $maKH);
    foreach ($cacDong as &$dong) {
        $dong['So_Luong'] = (int) $dong['So_Luong'];
        $dong['Gia_Ban'] = (string) $dong['Gia_Ban'];
        $dong['SL_Kha_Dung'] = (string) $dong['SL_Kha_Dung'];
        $dong['Dang_Ban'] = (bool) $dong['Dang_Ban'];
        $dong['Co_The_Dat'] = $dong['Dang_Ban'] && duSoLuongTonKho($dong['SL_Kha_Dung'], $dong['So_Luong']);
    }
    unset($dong);
    return ['items' => $cacDong, 'quantity' => array_sum(array_column($cacDong, 'So_Luong')),
        'subtotal' => tongTienGioHang($pdo, array_column(array_filter($cacDong, static fn (array $dong): bool => $dong['Co_The_Dat']), 'Thanh_Tien'))];
}

function tongTienGioHang(PDO $pdo, array $cacGiaTri): string
{
    $lenh = $pdo->prepare("SELECT COALESCE(SUM(x.tien), 0.00)
        FROM JSON_TABLE(?, '$[*]' COLUMNS(tien DECIMAL(40,2) PATH '$')) x");
    $lenh->execute([json_encode(array_values($cacGiaTri), JSON_THROW_ON_ERROR)]);
    return (string) $lenh->fetchColumn();
}

function tamTinhDongGio(PDO $pdo, string $maKH, array $body): array
{
    $chon = $body['lines'] ?? null;
    if (array_keys($body) !== ['lines'] || !is_array($chon) || !array_is_list($chon) || count($chon) > 50) {
        throw new LoiXacThuc('Danh sách chọn tối đa 50 dòng giỏ.', 400);
    }
    $chiMuc = [];
    foreach (danhSachDongGioHang($pdo, $maKH) as $dong) {
        $chiMuc[strtoupper($dong['Ma_CN'])][strtoupper($dong['Ma_SKU'])] = $dong;
    }
    $giaTri = [];
    foreach ($chon as $dongChon) {
        if (!$dongChon instanceof stdClass || !property_exists($dongChon, 'version')) {
            throw new LoiXacThuc('Dòng giỏ không hợp lệ.', 400);
        }
        $cn = strtoupper(maTonKho($dongChon->branch_id ?? null));
        $sku = strtoupper(maTonKho($dongChon->sku_id ?? null));
        $phien = docPhienBanDongGio($dongChon->version);
        $dong = $chiMuc[$cn][$sku] ?? null;
        if (!$dong || $dong['Ma_Phien'] !== $phien || !$dong['Dang_Ban']
            || !duSoLuongTonKho($dong['SL_Kha_Dung'], (int) $dong['So_Luong'])) {
            throw new LoiXacThuc('Dòng giỏ đã thay đổi hoặc không còn đủ hàng.', 409);
        }
        $giaTri[json_encode([$cn, $sku], JSON_THROW_ON_ERROR)] = $dong['Thanh_Tien'];
    }
    return ['subtotal' => tongTienGioHang($pdo, $giaTri)];
}

function docPhienBanDongGio(mixed $phienBan): ?string
{
    if ($phienBan !== null && (!is_string($phienBan) || !preg_match('/\A[0-9a-f]{32}\z/', $phienBan))) {
        throw new LoiXacThuc('Phiên bản dòng giỏ không hợp lệ.', 400);
    }
    return $phienBan;
}

function xuLyGioHang(string $hanhDong, array $body, ?DinhViDiaChi $dinhVi = null): array
{
    $khach = danhTinhKhachMuaHang();
    $maKH = $khach['Ma_KH'];
    $pdo = database();
    if ($hanhDong === 'danh-sach') {
        return duLieuGioHang($pdo, $maKH);
    }
    if ($hanhDong === 'tam-tinh') {
        return tamTinhDongGio($pdo, $maKH, $body);
    }
    if ($hanhDong === 'mua-ngay') {
        return chonChiNhanhMuaNgay($pdo, $maKH, $body, $dinhVi);
    }
    $cacTruong = match ($hanhDong) {
        'them' => ['sku_id', 'branch_id', 'quantity'],
        'cap-nhat' => ['sku_id', 'branch_id', 'quantity', 'version'],
        'xoa' => ['sku_id', 'branch_id', 'version'],
    };
    if (array_diff(array_keys($body), $cacTruong) || array_diff($cacTruong, array_keys($body))) {
        throw new LoiXacThuc('Kiểm tra các trường của dòng giỏ hàng.', 400);
    }
    $maSKU = maTonKho($body['sku_id']);
    $maCN = maTonKho($body['branch_id']);
    $soLuong = $hanhDong === 'xoa' ? null : soLuongMuaTonKho($body['quantity']);
    $phienBan = docPhienBanDongGio($body['version'] ?? null);

    $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    $pdo->beginTransaction();
    try {
        khoaKhachMuaHang($khach);
        $maGH = khoaGioHang($pdo, $maKH, $hanhDong === 'them')
            ?? throw new LoiXacThuc('Không tìm thấy giỏ hàng.', 404);
        if ($hanhDong !== 'xoa') {
            $sku = timSkuSanPham($pdo, $maSKU) ?? throw new LoiXacThuc('Không tìm thấy SKU.', 404);
            timSanPhamTheoMa($pdo, $sku['Ma_SP'], true);
            timSkuSanPham($pdo, $sku['Ma_SKU'], true);
            [$maSKU] = kiemTraSKUBanTonKho([$sku['Ma_SKU']], $pdo);
            $kho = khoBanHangTonKho($maCN, $pdo);
            $maCN = $kho['Ma_CN'];
        }
        $dong = khoaDongGioHang($pdo, $maGH, $maSKU, $maCN);
        if ($hanhDong !== 'them') {
            if ($dong === null) {
                throw new LoiXacThuc('Dòng giỏ hàng không còn tồn tại.', 404);
            }
            if ($dong['Ma_Phien'] !== $phienBan) {
                throw new LoiXacThuc('Dòng giỏ đã thay đổi. Vui lòng tải lại giỏ hàng.', 409);
            }
        }
        if ($hanhDong === 'xoa') {
            xoaDongGioHang($pdo, $maGH, $maSKU, $maCN, $phienBan);
        } else {
            if ($hanhDong === 'them') {
                $soLuong = soLuongMuaTonKho($soLuong + (int) ($dong['So_Luong'] ?? 0));
            }
            if (!kiemTraDuTonKho($maSKU, $maCN, $soLuong, $pdo)) {
                throw new LoiXacThuc('Chi nhánh không còn đủ tồn khả dụng.', 409);
            }
            luuDongGioHang($pdo, $maGH, $maSKU, $maCN, $soLuong);
        }
        $duLieu = duLieuGioHang($pdo, $maKH);
        $pdo->commit();
        return $duLieu;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($e instanceof PDOException && in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213], true)) {
            throw new LoiXacThuc('Giỏ hàng đang thay đổi. Vui lòng kiểm tra lại.', 409);
        }
        throw $e;
    }
}

function chonChiNhanhMuaNgay(PDO $pdo, string $maKH, array $body, ?DinhViDiaChi $dinhVi): array
{
    if (array_diff(array_keys($body), ['sku_id', 'quantity', 'address_id', 'branch_id'])) {
        throw new LoiXacThuc('Yêu cầu chứa trường ngoài hợp đồng.', 400);
    }
    [$maSKU] = kiemTraSKUBanTonKho([maTonKho($body['sku_id'] ?? null)], $pdo);
    $soLuong = soLuongMuaTonKho($body['quantity'] ?? null);
    $diaChi = isset($body['address_id'])
        ? (timDiaChiCuaKhachHang($maKH, docMaDiaChi($body['address_id'])) ?? throw new LoiXacThuc('Không tìm thấy địa chỉ.', 404))
        : goiYDiaChiThanhToan($maKH);
    $maCN = isset($body['branch_id']) ? khoBanHangTonKho(maTonKho($body['branch_id']), $pdo)['Ma_CN'] : null;
    $cacCN = array_values(array_filter(layTonKhoTheoSKU($maSKU, $pdo),
        static fn (array $cn): bool => ($maCN === null || $maCN === $cn['Ma_CN']) && duSoLuongTonKho($cn['SL_Kha_Dung'], $soLuong)));
    if (!$cacCN) {
        throw new LoiXacThuc($maCN === null ? 'Không có chi nhánh nào đủ số lượng yêu cầu.' : 'Chi nhánh đã chọn không đủ hàng.', 409);
    }
    $cacKhoangCach = [];
    if ($maCN === null && $dinhVi !== null && $diaChi !== null) {
        $cacKhoangCach = layKhoangCachCacChiNhanh($dinhVi, noiDungDiaChiGiaoHang($diaChi),
            array_map(static fn (array $cn): array => chiTietChiNhanh($cn['Ma_CN'], $pdo), $cacCN));
    }
    $bietKhoangCach = count($cacKhoangCach) === count($cacCN);
    usort($cacCN, static function (array $a, array $b) use ($cacKhoangCach, $bietKhoangCach): int {
        $uuTien = $bietKhoangCach
            ? ($cacKhoangCach[$a['Ma_CN']] <=> $cacKhoangCach[$b['Ma_CN']])
            : (soSanhTonMuaNgay($b['SL_Kha_Dung'], $a['SL_Kha_Dung']));
        return $uuTien ?: strcmp($a['Ma_CN'], $b['Ma_CN']);
    });
    $sku = timSkuSanPham($pdo, $maSKU) ?? throw new LoiXacThuc('Không tìm thấy SKU.', 404);
    return $cacCN[0] + ['Ma_SKU' => $maSKU, 'Ma_SP' => $sku['Ma_SP'], 'So_Luong' => $soLuong,
        'Gia_Ban' => (string) $sku['Gia_Ban'], 'Khoang_Cach' => $bietKhoangCach ? $cacKhoangCach[$cacCN[0]['Ma_CN']] : null,
        'Tieu_Chi' => $maCN !== null ? 'da-chon' : ($bietKhoangCach ? 'khoang-cach' : 'ton-kho')];
}

function soSanhTonMuaNgay(string $a, string $b): int
{
    [$soA, $leA] = explode('.', $a . '.0', 3);
    [$soB, $leB] = explode('.', $b . '.0', 3);
    return (strlen($soA) <=> strlen($soB)) ?: strcmp($soA, $soB)
        ?: strcmp(str_pad($leA, 3, '0'), str_pad($leB, 3, '0'));
}
