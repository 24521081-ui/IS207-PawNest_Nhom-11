<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

const CUSTOMER_PET_COLUMNS = 'Ma_TC, Ten_TC, Loai, Giong, Gioi_Tinh, Ngay_Sinh, Can_Nang_Kg,
    Ghi_Chu_Suc_Khoe, Duong_Dan_Anh, Dang_Hoat_Dong';
const CUSTOMER_PET_EDITABLE_COLUMNS = ['Ten_TC', 'Loai', 'Giong', 'Gioi_Tinh', 'Ngay_Sinh', 'Can_Nang_Kg', 'Ghi_Chu_Suc_Khoe'];
const CUSTOMER_PET_OPEN_BOOKING = "EXISTS (
    SELECT 1 FROM CT_Dat_DV c JOIN Dat_Lich d ON d.Ma_DL = c.Ma_DL
    LEFT JOIN PC_DV p ON p.Ma_CT_DV = c.Ma_CT_DV
    WHERE c.Ma_TC = pet.Ma_TC AND (p.Trang_Thai IN ('Đã Phân Công','Đang Thực Hiện')
        OR c.Trang_Thai = 'Đang Thực Hiện'
        OR (c.Trang_Thai IN ('Chờ Xác Nhận','Đã Giữ Chỗ')
            AND d.Trang_Thai IN ('Chờ Duyệt','Đã Xác Nhận','Đang Thực Hiện'))))
    OR EXISTS (
        SELECT 1 FROM CT_TC_Dat_Phong t JOIN CT_Dat_Phong c ON c.Ma_CT_DP = t.Ma_CT_DP
        JOIN Dat_Lich d ON d.Ma_DL = c.Ma_DL
        WHERE t.Ma_TC = pet.Ma_TC AND (c.Trang_Thai = 'Đang Lưu Trú'
            OR (c.Trang_Thai IN ('Chờ Xác Nhận','Đã Giữ Chỗ')
                AND d.Trang_Thai IN ('Chờ Duyệt','Đã Xác Nhận','Đang Thực Hiện'))))";

function chuanHoaDuLieuThuCung(array $row): array
{
    $row['Can_Nang_Kg'] = $row['Can_Nang_Kg'] === null ? null : (string) $row['Can_Nang_Kg'];
    $row['Dang_Hoat_Dong'] = (bool) $row['Dang_Hoat_Dong'];
    return $row;
}

function danhSachThuCungCuaKhachHang(string $maKH, bool $active = true): array
{
    $stmt = database()->prepare('SELECT ' . CUSTOMER_PET_COLUMNS . ' FROM Thu_Cung pet
        WHERE Ma_KH = ? AND Dang_Hoat_Dong = ?'
        . ($active ? '' : ' AND NOT (' . CUSTOMER_PET_OPEN_BOOKING . ')') . ' ORDER BY Ngay_Tao DESC, Ma_TC DESC');
    $stmt->execute([$maKH, (int) $active]);
    return array_map('chuanHoaDuLieuThuCung', $stmt->fetchAll());
}

function timThuCungCuaKhachHang(string $maKH, string $maTC, bool $lock = false): ?array
{
    $sql = 'SELECT ' . CUSTOMER_PET_COLUMNS . ' FROM Thu_Cung WHERE Ma_KH = ? AND Ma_TC = ?';
    $stmt = database()->prepare($sql . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$maKH, $maTC]);
    $row = $stmt->fetch();
    return $row === false ? null : chuanHoaDuLieuThuCung($row);
}

function themThuCungCuaKhachHang(string $maKH, array $fields): string
{
    $maTC = 'TC' . bin2hex(random_bytes(9));
    $stmt = database()->prepare('INSERT INTO Thu_Cung
        (Ma_TC, Ma_KH, Ten_TC, Loai, Giong, Gioi_Tinh, Ngay_Sinh, Can_Nang_Kg, Ghi_Chu_Suc_Khoe)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $values = array_map(static fn (string $column) => $fields[$column] ?? null, CUSTOMER_PET_EDITABLE_COLUMNS);
    $stmt->execute([$maTC, $maKH, ...$values]);
    return $maTC;
}

function capNhatThuCungCuaKhachHang(string $maKH, string $maTC, array $fields): void
{
    $fields = array_intersect_key($fields, array_flip(CUSTOMER_PET_EDITABLE_COLUMNS));
    $assignments = implode(' = ?, ', array_keys($fields)) . ' = ?';
    $stmt = database()->prepare('UPDATE Thu_Cung SET ' . $assignments . '
        WHERE Ma_KH = ? AND Ma_TC = ? AND Dang_Hoat_Dong = 1');
    $stmt->execute([...array_values($fields), $maKH, $maTC]);
}

function layTrangThaiLichDatCuaThuCung(string $maTC): array
{
    $stmt = database()->prepare('SELECT
        EXISTS (SELECT 1 FROM CT_Dat_DV c WHERE c.Ma_TC = pet.Ma_TC)
            OR EXISTS (SELECT 1 FROM CT_TC_Dat_Phong t WHERE t.Ma_TC = pet.Ma_TC) AS has_history,
        (' . CUSTOMER_PET_OPEN_BOOKING . ') AS has_open_work FROM Thu_Cung pet WHERE pet.Ma_TC = ?');
    $stmt->execute([$maTC]);
    return $stmt->fetch();
}

function capNhatTrangThaiThuCung(string $maKH, string $maTC, bool $active): void
{
    $stmt = database()->prepare('UPDATE Thu_Cung SET Dang_Hoat_Dong = ? WHERE Ma_KH = ? AND Ma_TC = ?');
    $stmt->execute([(int) $active, $maKH, $maTC]);
}

function xoaThuCungCuaKhachHang(string $maKH, string $maTC): void
{
    $stmt = database()->prepare('DELETE FROM Thu_Cung WHERE Ma_KH = ? AND Ma_TC = ?');
    $stmt->execute([$maKH, $maTC]);
}

// Tên PHP tương thích cho tích hợp đặt lịch.
function customerPet(string $customerId, string $petId, bool $lock = false): ?array
{
    return timThuCungCuaKhachHang($customerId, $petId, $lock);
}
