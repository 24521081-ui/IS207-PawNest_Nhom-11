<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

const COT_DIA_CHI_KHACH_HANG = 'Ma_DC, Ten_Nguoi_Nhan, SDT, Dia_Chi, Tinh_Thanh, Phuong_Xa, Loai_Dia_Chi, Mac_Dinh';

function chuanHoaDuLieuDiaChi(array $row): array
{
    $row['Ma_DC'] = (string) $row['Ma_DC'];
    $row['Mac_Dinh'] = (bool) $row['Mac_Dinh'];
    return $row;
}

function danhSachDiaChiKhachHang(string $maKH): array
{
    $cauLenh = database()->prepare('SELECT ' . COT_DIA_CHI_KHACH_HANG . ' FROM Dia_Chi_KH
        WHERE Ma_KH = ? ORDER BY Mac_Dinh DESC, Ma_DC DESC');
    $cauLenh->execute([$maKH]);
    return array_map('chuanHoaDuLieuDiaChi', $cauLenh->fetchAll());
}

function timDiaChiCuaKhachHang(string $maKH, string $maDC, bool $lock = false): ?array
{
    // Giữ tham số ở dạng chuỗi đến khi MySQL chuyển sang BIGINT UNSIGNED.
    $cauSql = 'SELECT ' . COT_DIA_CHI_KHACH_HANG . ' FROM Dia_Chi_KH
        WHERE Ma_KH = ? AND Ma_DC = CAST(CAST(? AS CHAR) AS UNSIGNED)';
    $cauLenh = database()->prepare($cauSql . ($lock ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$maKH, $maDC]);
    $row = $cauLenh->fetch();
    return $row === false ? null : chuanHoaDuLieuDiaChi($row);
}

function khoaHoSoChuDiaChi(string $maKH, string $maTK): bool
{
    $cauLenh = database()->prepare('SELECT Ma_KH FROM Khach_Hang WHERE Ma_KH = ? AND Ma_TK = ? FOR UPDATE');
    $cauLenh->execute([$maKH, $maTK]);
    return $cauLenh->fetchColumn() !== false;
}

function noiDungDiaChiGiaoHang(array $diaChi): string
{
    return implode(', ', [$diaChi['Dia_Chi'], $diaChi['Phuong_Xa'], $diaChi['Tinh_Thanh']]);
}

function chuanHoaNoiDungDiaChi(string $noiDung): string
{
    $noiDung = preg_replace('/[\p{Z}\s]+/u', ' ', $noiDung) ?? $noiDung;
    return mb_strtolower(preg_replace('/ *, */u', ', ', trim($noiDung)) ?? trim($noiDung), 'UTF-8');
}

function goiYDiaChiThanhToan(string $maKH): ?array
{
    $cacDiaChi = danhSachDiaChiKhachHang($maKH);
    if (!$cacDiaChi) {
        return null;
    }
    if ($cacDiaChi[0]['Mac_Dinh']) {
        return $cacDiaChi[0];
    }
    $cauLenh = database()->prepare("SELECT Dia_Chi_Giao_Hang FROM Don_Hang
        WHERE Ma_KH = ? AND Kenh_Ban = 'Trực Tuyến' AND Dia_Chi_Giao_Hang IS NOT NULL
        ORDER BY Ngay_Tao DESC, Ma_DH DESC LIMIT 1");
    $cauLenh->execute([$maKH]);
    $noiDungDaLuu = $cauLenh->fetchColumn();
    if (!is_string($noiDungDaLuu) || trim($noiDungDaLuu) === '') {
        return null;
    }
    $noiDung = chuanHoaNoiDungDiaChi($noiDungDaLuu);
    $cacDiaChiKhop = array_values(array_filter($cacDiaChi, static function (array $diaChi) use ($noiDung): bool {
        // Một số đơn cũ chỉ chép địa chỉ đường, hoặc chép đường và tỉnh.
        return in_array($noiDung, array_map('chuanHoaNoiDungDiaChi', [
            noiDungDiaChiGiaoHang($diaChi), $diaChi['Dia_Chi'] . ', ' . $diaChi['Tinh_Thanh'], $diaChi['Dia_Chi'],
        ]), true);
    }));
    return count($cacDiaChiKhop) === 1 ? $cacDiaChiKhop[0] : null;
}

function themDiaChiKhachHang(string $maKH, array $fields): string
{
    $db = database();
    $cauLenh = $db->prepare('INSERT INTO Dia_Chi_KH
        (Ma_KH, Ten_Nguoi_Nhan, SDT, Dia_Chi, Tinh_Thanh, Phuong_Xa, Loai_Dia_Chi)
        VALUES (?, ?, ?, ?, ?, ?, IF(?, ?, DEFAULT(Loai_Dia_Chi)))');
    $cauLenh->execute([$maKH, $fields['recipient_name'], $fields['phone'], $fields['address'],
        $fields['province'], $fields['ward'], array_key_exists('address_type', $fields) ? 1 : 0,
        $fields['address_type'] ?? null]);
    return $db->lastInsertId();
}

function capNhatDiaChiKhachHang(string $maKH, string $maDC, array $fields): void
{
    $cauLenh = database()->prepare('UPDATE Dia_Chi_KH SET Ten_Nguoi_Nhan = ?, SDT = ?, Dia_Chi = ?,
        Tinh_Thanh = ?, Phuong_Xa = ?, Loai_Dia_Chi = IF(?, ?, Loai_Dia_Chi)
        WHERE Ma_KH = ? AND Ma_DC = CAST(CAST(? AS CHAR) AS UNSIGNED)');
    $cauLenh->execute([$fields['recipient_name'], $fields['phone'], $fields['address'], $fields['province'],
        $fields['ward'], array_key_exists('address_type', $fields) ? 1 : 0, $fields['address_type'] ?? null,
        $maKH, $maDC]);
}

function xoaDiaChiKhachHang(string $maKH, string $maDC): void
{
    $cauLenh = database()->prepare('DELETE FROM Dia_Chi_KH WHERE Ma_KH = ? AND Ma_DC = CAST(CAST(? AS CHAR) AS UNSIGNED)');
    $cauLenh->execute([$maKH, $maDC]);
}

function datDiaChiMacDinh(string $maKH, string $maDC): void
{
    $db = database();
    boDiaChiMacDinh($maKH);
    $cauLenh = $db->prepare('UPDATE Dia_Chi_KH SET Mac_Dinh = 1 WHERE Ma_KH = ? AND Ma_DC = CAST(CAST(? AS CHAR) AS UNSIGNED)');
    $cauLenh->execute([$maKH, $maDC]);
}

function boDiaChiMacDinh(string $maKH): void
{
    database()->prepare('UPDATE Dia_Chi_KH SET Mac_Dinh = 0 WHERE Ma_KH_Mac_Dinh = ?')->execute([$maKH]);
}
