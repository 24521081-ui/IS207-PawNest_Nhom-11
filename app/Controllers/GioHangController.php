<?php
declare(strict_types=1);
require_once __DIR__ . '/DiaChiKhachHangController.php';
require_once __DIR__ . '/../Models/GioHang.php';
require_once __DIR__ . '/../Models/TonKho.php';
require_once __DIR__ . '/../Models/SanPham.php';
require_once __DIR__ . '/../Services/KhoangCachGiaoHang.php';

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
    return ['items' => $cacDong, 'quantity' => array_sum(array_column($cacDong, 'So_Luong'))];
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
    if (array_diff(array_keys($body), ['sku_id', 'quantity', 'address_id'])) {
        throw new LoiXacThuc('Yêu cầu chứa trường ngoài hợp đồng.', 400);
    }
    [$maSKU] = kiemTraSKUBanTonKho([maTonKho($body['sku_id'] ?? null)], $pdo);
    $soLuong = soLuongMuaTonKho($body['quantity'] ?? null);
    $diaChi = isset($body['address_id'])
        ? (timDiaChiCuaKhachHang($maKH, docMaDiaChi($body['address_id'])) ?? throw new LoiXacThuc('Không tìm thấy địa chỉ.', 404))
        : goiYDiaChiThanhToan($maKH);
    $cacCN = array_values(array_filter(layTonKhoTheoSKU($maSKU, $pdo),
        static fn (array $cn): bool => duSoLuongTonKho($cn['SL_Kha_Dung'], $soLuong)));
    if (!$cacCN) {
        throw new LoiXacThuc('Không có chi nhánh nào đủ số lượng yêu cầu.', 409);
    }
    $cacKhoangCach = [];
    if ($dinhVi !== null && $diaChi !== null) {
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
        'Tieu_Chi' => $bietKhoangCach ? 'khoang-cach' : 'ton-kho'];
}

function soSanhTonMuaNgay(string $a, string $b): int
{
    [$soA, $leA] = explode('.', $a . '.0', 3);
    [$soB, $leB] = explode('.', $b . '.0', 3);
    return (strlen($soA) <=> strlen($soB)) ?: strcmp($soA, $soB)
        ?: strcmp(str_pad($leA, 3, '0'), str_pad($leB, 3, '0'));
}
