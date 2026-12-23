<?php
declare(strict_types=1);
require_once __DIR__ . '/MaDinhDanh.php';
require_once __DIR__ . '/../../Config/database.php';
require_once __DIR__ . '/GiuChoDatLich.php';

const COT_THU_CUNG_KHACH_HANG = 'Ma_TC, Ten_TC, Loai, Giong, Gioi_Tinh, Ngay_Sinh, Can_Nang_Kg,
    Ghi_Chu_Suc_Khoe, Duong_Dan_Anh, Dang_Hoat_Dong';
const COT_THU_CUNG_DUOC_SUA = ['Ten_TC', 'Loai', 'Giong', 'Gioi_Tinh', 'Ngay_Sinh', 'Can_Nang_Kg', 'Ghi_Chu_Suc_Khoe'];
function dieuKienThuCungCoLichMo(): string
{
    $lichConHieuLuc = dieuKienGiuChoDatLich('d');
    return "EXISTS (
    SELECT 1 FROM CT_Dat_DV c JOIN Dat_Lich d ON d.Ma_DL = c.Ma_DL
    LEFT JOIN PC_DV p ON p.Ma_CT_DV = c.Ma_CT_DV
    WHERE c.Ma_TC = pet.Ma_TC AND (p.Trang_Thai IN ('Đã Phân Công','Đang Thực Hiện')
        OR c.Trang_Thai = 'Đang Thực Hiện'
        OR (c.Trang_Thai IN ('Chờ Xác Nhận','Đã Giữ Chỗ')
            AND $lichConHieuLuc)))
    OR EXISTS (
        SELECT 1 FROM CT_TC_Dat_Phong t JOIN CT_Dat_Phong c ON c.Ma_CT_DP = t.Ma_CT_DP
        JOIN Dat_Lich d ON d.Ma_DL = c.Ma_DL
        WHERE t.Ma_TC = pet.Ma_TC AND (c.Trang_Thai = 'Đang Lưu Trú'
            OR (c.Nhan_Phong_Thuc_Te IS NOT NULL AND c.Tra_Phong_Thuc_Te IS NULL)
            OR (c.Trang_Thai IN ('Chờ Xác Nhận','Đã Giữ Chỗ')
                AND $lichConHieuLuc)))";
}

function chuanHoaDuLieuThuCung(array $row): array
{
    $row['Can_Nang_Kg'] = $row['Can_Nang_Kg'] === null ? null : (string) $row['Can_Nang_Kg'];
    $row['Dang_Hoat_Dong'] = (bool) $row['Dang_Hoat_Dong'];
    return $row;
}

function danhSachThuCungCuaKhachHang(string $maKH, bool $active = true): array
{
    $cauLenh = database()->prepare('SELECT ' . COT_THU_CUNG_KHACH_HANG . ' FROM Thu_Cung pet
        WHERE Ma_KH = ? AND Dang_Hoat_Dong = ?'
        . ($active ? '' : ' AND NOT (' . dieuKienThuCungCoLichMo() . ')') . ' ORDER BY Ngay_Tao DESC, Ma_TC DESC');
    $cauLenh->execute([$maKH, (int) $active]);
    return array_map('chuanHoaDuLieuThuCung', $cauLenh->fetchAll());
}

function timThuCungCuaKhachHang(string $maKH, string $maTC, bool $lock = false): ?array
{
    $cauSql = 'SELECT ' . COT_THU_CUNG_KHACH_HANG . ' FROM Thu_Cung WHERE Ma_KH = ? AND Ma_TC = ?';
    $cauLenh = database()->prepare($cauSql . ($lock ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$maKH, $maTC]);
    $row = $cauLenh->fetch();
    return $row === false ? null : chuanHoaDuLieuThuCung($row);
}

function themThuCungCuaKhachHang(string $maKH, array $fields): string
{
    $maTC = capMaDinhDanh(database(),'TC');
    $cauLenh = database()->prepare('INSERT INTO Thu_Cung
        (Ma_TC, Ma_KH, Ten_TC, Loai, Giong, Gioi_Tinh, Ngay_Sinh, Can_Nang_Kg, Ghi_Chu_Suc_Khoe)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $cacGiaTri = array_map(static fn (string $column) => $fields[$column] ?? null, COT_THU_CUNG_DUOC_SUA);
    $cauLenh->execute([$maTC, $maKH, ...$cacGiaTri]);
    return $maTC;
}

function capNhatThuCungCuaKhachHang(string $maKH, string $maTC, array $fields): void
{
    $fields = array_intersect_key($fields, array_flip(COT_THU_CUNG_DUOC_SUA));
    $assignments = implode(' = ?, ', array_keys($fields)) . ' = ?';
    $cauLenh = database()->prepare('UPDATE Thu_Cung SET ' . $assignments . '
        WHERE Ma_KH = ? AND Ma_TC = ? AND Dang_Hoat_Dong = 1');
    $cauLenh->execute([...array_values($fields), $maKH, $maTC]);
}

function layTrangThaiLichDatCuaThuCung(string $maTC): array
{
    $cauLenh = database()->prepare('SELECT
        EXISTS (SELECT 1 FROM CT_Dat_DV c WHERE c.Ma_TC = pet.Ma_TC)
            OR EXISTS (SELECT 1 FROM CT_TC_Dat_Phong t WHERE t.Ma_TC = pet.Ma_TC) AS has_history,
        (' . dieuKienThuCungCoLichMo() . ') AS has_open_work FROM Thu_Cung pet WHERE pet.Ma_TC = ?');
    $cauLenh->execute([$maTC]);
    return $cauLenh->fetch();
}

function capNhatTrangThaiThuCung(string $maKH, string $maTC, bool $active): void
{
    $cauLenh = database()->prepare('UPDATE Thu_Cung SET Dang_Hoat_Dong = ? WHERE Ma_KH = ? AND Ma_TC = ?');
    $cauLenh->execute([(int) $active, $maKH, $maTC]);
}

function xoaThuCungCuaKhachHang(string $maKH, string $maTC): void
{
    $cauLenh = database()->prepare('DELETE FROM Thu_Cung WHERE Ma_KH = ? AND Ma_TC = ?');
    $cauLenh->execute([$maKH, $maTC]);
}
