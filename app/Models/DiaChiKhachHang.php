<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

const CUSTOMER_ADDRESS_COLUMNS = 'Ma_DC, Ten_Nguoi_Nhan, SDT, Dia_Chi, Tinh_Thanh, Phuong_Xa, Loai_Dia_Chi, Mac_Dinh';

function chuanHoaDuLieuDiaChi(array $row): array
{
    $row['Ma_DC'] = (string) $row['Ma_DC'];
    $row['Mac_Dinh'] = (bool) $row['Mac_Dinh'];
    return $row;
}

function danhSachDiaChiKhachHang(string $maKH): array
{
    $stmt = database()->prepare('SELECT ' . CUSTOMER_ADDRESS_COLUMNS . ' FROM Dia_Chi_KH
        WHERE Ma_KH = ? ORDER BY Mac_Dinh DESC, Ma_DC DESC');
    $stmt->execute([$maKH]);
    return array_map('chuanHoaDuLieuDiaChi', $stmt->fetchAll());
}

function timDiaChiCuaKhachHang(string $maKH, string $maDC, bool $lock = false): ?array
{
    // Giữ tham số ở dạng chuỗi đến khi MySQL chuyển sang BIGINT UNSIGNED.
    $sql = 'SELECT ' . CUSTOMER_ADDRESS_COLUMNS . ' FROM Dia_Chi_KH
        WHERE Ma_KH = ? AND Ma_DC = CAST(CAST(? AS CHAR) AS UNSIGNED)';
    $stmt = database()->prepare($sql . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$maKH, $maDC]);
    $row = $stmt->fetch();
    return $row === false ? null : chuanHoaDuLieuDiaChi($row);
}

function khoaHoSoChuDiaChi(string $maKH, string $maTK): bool
{
    $stmt = database()->prepare('SELECT Ma_KH FROM Khach_Hang WHERE Ma_KH = ? AND Ma_TK = ? FOR UPDATE');
    $stmt->execute([$maKH, $maTK]);
    return $stmt->fetchColumn() !== false;
}

function khachHangCoDiaChi(string $maKH): bool
{
    $stmt = database()->prepare('SELECT 1 FROM Dia_Chi_KH WHERE Ma_KH = ? LIMIT 1');
    $stmt->execute([$maKH]);
    return $stmt->fetchColumn() !== false;
}

function themDiaChiKhachHang(string $maKH, array $fields): string
{
    $db = database();
    $stmt = $db->prepare('INSERT INTO Dia_Chi_KH
        (Ma_KH, Ten_Nguoi_Nhan, SDT, Dia_Chi, Tinh_Thanh, Phuong_Xa, Loai_Dia_Chi)
        VALUES (?, ?, ?, ?, ?, ?, IF(?, ?, DEFAULT(Loai_Dia_Chi)))');
    $stmt->execute([$maKH, $fields['recipient_name'], $fields['phone'], $fields['address'],
        $fields['province'], $fields['ward'], array_key_exists('address_type', $fields) ? 1 : 0,
        $fields['address_type'] ?? null]);
    return $db->lastInsertId();
}

function capNhatDiaChiKhachHang(string $maKH, string $maDC, array $fields): void
{
    $stmt = database()->prepare('UPDATE Dia_Chi_KH SET Ten_Nguoi_Nhan = ?, SDT = ?, Dia_Chi = ?,
        Tinh_Thanh = ?, Phuong_Xa = ?, Loai_Dia_Chi = IF(?, ?, Loai_Dia_Chi)
        WHERE Ma_KH = ? AND Ma_DC = CAST(CAST(? AS CHAR) AS UNSIGNED)');
    $stmt->execute([$fields['recipient_name'], $fields['phone'], $fields['address'], $fields['province'],
        $fields['ward'], array_key_exists('address_type', $fields) ? 1 : 0, $fields['address_type'] ?? null,
        $maKH, $maDC]);
}

function xoaDiaChiKhachHang(string $maKH, string $maDC): void
{
    $stmt = database()->prepare('DELETE FROM Dia_Chi_KH WHERE Ma_KH = ? AND Ma_DC = CAST(CAST(? AS CHAR) AS UNSIGNED)');
    $stmt->execute([$maKH, $maDC]);
}

function datDiaChiMacDinh(string $maKH, string $maDC): void
{
    $db = database();
    $stmt = $db->prepare('UPDATE Dia_Chi_KH SET Mac_Dinh = 0 WHERE Ma_KH_Mac_Dinh = ?');
    $stmt->execute([$maKH]);
    $stmt = $db->prepare('UPDATE Dia_Chi_KH SET Mac_Dinh = 1 WHERE Ma_KH = ? AND Ma_DC = CAST(CAST(? AS CHAR) AS UNSIGNED)');
    $stmt->execute([$maKH, $maDC]);
}
