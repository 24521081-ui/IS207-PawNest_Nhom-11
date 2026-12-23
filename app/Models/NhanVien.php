<?php
declare(strict_types=1);
require_once __DIR__ . '/MaDinhDanh.php';
require_once __DIR__ . '/../../Config/database.php';
require_once __DIR__ . '/GiuChoDatLich.php';

const COT_DANH_SACH_NHAN_VIEN = 'n.Ma_NV, n.Ma_TK, n.Ma_CN, c.Ten_CN, t.Ho_Ten, t.Email, t.SDT,
    t.Ma_VT, v.Ten_VT, t.Trang_Thai AS Trang_Thai_Tai_Khoan, n.Trang_Thai AS Trang_Thai_Lam_Viec';
const NGUON_DOC_NHAN_VIEN = 'FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK = n.Ma_TK
    JOIN Vai_Tro v ON v.Ma_VT = t.Ma_VT LEFT JOIN Chi_Nhanh c ON c.Ma_CN = n.Ma_CN';
const TRUONG_HO_SO_NHAN_VIEN = [
    'hire_date' => 'Ngay_Vao_Lam', 'birth_date' => 'Ngay_Sinh', 'address' => 'Dia_Chi',
    'notes' => 'Ghi_Chu', 'national_id' => 'CCCD',
];

function danhSachNhanVien(bool $global, ?string $branch, array $filters, int $page, int $size): array
{
    $dieuKienLoc = $global ? "t.Ma_VT IN ('VT02','VT03','VT04','VT05')" : "t.Ma_VT IN ('VT02','VT03','VT04')";
    $thamSoTruyVan = [];
    foreach (['n.Ma_CN' => $branch, 't.Ma_VT' => $filters['role'],
        't.Trang_Thai' => $filters['status'], 'n.Trang_Thai' => $filters['work_status']] as $cot => $giaTri) {
        if ($giaTri !== null) {
            $dieuKienLoc .= " AND $cot = ?";
            $thamSoTruyVan[] = $giaTri;
        }
    }
    if ($filters['q'] !== '') {
        $needle = '%' . strtr($filters['q'], ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
        $dieuKienLoc .= " AND (t.Ho_Ten LIKE ? ESCAPE '!' OR t.Email LIKE ? ESCAPE '!' OR t.SDT LIKE ? ESCAPE '!')";
        array_push($thamSoTruyVan, $needle, $needle, $needle);
    }
    $cauLenh = database()->prepare('WITH roster AS (SELECT ' . COT_DANH_SACH_NHAN_VIEN . ' ' . NGUON_DOC_NHAN_VIEN . ' WHERE ' . $dieuKienLoc . '),
        page_rows AS (SELECT * FROM roster ORDER BY Ho_Ten, Ma_NV LIMIT ? OFFSET ?)
        SELECT page_rows.*, counts.total_items FROM (SELECT COUNT(*) total_items FROM roster) counts
        LEFT JOIN page_rows ON TRUE ORDER BY Ho_Ten, Ma_NV');
    foreach ($thamSoTruyVan as $chiSo => $giaTri) {
        $cauLenh->bindValue($chiSo + 1, $giaTri, PDO::PARAM_STR);
    }
    $cauLenh->bindValue(count($thamSoTruyVan) + 1, $size, PDO::PARAM_INT);
    $cauLenh->bindValue(count($thamSoTruyVan) + 2, ($page - 1) * $size, PDO::PARAM_INT);
    $cauLenh->execute();
    $cacDong = $cauLenh->fetchAll();
    $tongSo = (int) $cacDong[0]['total_items'];
    $ketQuaTrang = [];
    foreach ($cacDong as $dong) {
        if ($dong['Ma_NV'] !== null) {
            unset($dong['total_items']);
            $ketQuaTrang[] = $dong;
        }
    }
    return ['items' => $ketQuaTrang, 'pagination' => ['page' => $page, 'page_size' => $size,
        'total_items' => $tongSo, 'total_pages' => intdiv($tongSo + $size - 1, $size)]];
}

function timHoSoNhanVien(string $maNV, bool $lock = false, bool $sensitive = false): ?array
{
    $cauLenh = database()->prepare('SELECT ' . COT_DANH_SACH_NHAN_VIEN . ', n.Ngay_Vao_Lam, n.Ngay_Sinh,
        n.Dia_Chi, n.Ghi_Chu, n.Ngay_Nghi_Viec' . ($sensitive ? ', n.CCCD, n.Luong_Co_Ban' : '')
        . ' ' . NGUON_DOC_NHAN_VIEN . ' WHERE n.Ma_NV = ?' . ($lock ? ' FOR UPDATE OF t, n' : ''));
    $cauLenh->execute([$maNV]);
    return $cauLenh->fetch() ?: null;
}

function chuyenChiNhanhNhanVien(string $id, string $branch): void
{
    $cauLenh = database()->prepare('UPDATE Nhan_Vien SET Ma_CN = ? WHERE Ma_NV = ?');
    $cauLenh->execute([$branch, $id]);
}

function timChiNhanhDangHoatDong(string $maCN): ?string
{
    $cauLenh = database()->prepare("SELECT Ma_CN FROM Chi_Nhanh WHERE Ma_CN = ? AND Trang_Thai = 'Hoạt Động' FOR UPDATE");
    $cauLenh->execute([$maCN]);
    $id = $cauLenh->fetchColumn();
    return $id === false ? null : $id;
}

function themHoSoNhanVien(string $maTK, string $branch, array $profile): string
{
    $id = capMaDinhDanh(database(),'NV');
    $cauLenh = database()->prepare('INSERT INTO Nhan_Vien (Ma_NV, Ma_TK, Ma_CN, Ngay_Vao_Lam, Ngay_Sinh, Dia_Chi, Ghi_Chu, CCCD)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $cacGiaTri = array_map(static fn (string $field) => $profile[$field] ?? null, array_keys(TRUONG_HO_SO_NHAN_VIEN));
    $cauLenh->execute([$id, $maTK, $branch, ...$cacGiaTri]);
    return $id;
}

function capNhatHoSoNhanVien(string $id, array $profile): void
{
    $assignments = $thamSoTruyVan = [];
    foreach (TRUONG_HO_SO_NHAN_VIEN as $field => $cot) {
        if (array_key_exists($field, $profile)) {
            $assignments[] = "$cot = ?";
            $thamSoTruyVan[] = $profile[$field];
        }
    }
    $cauLenh = database()->prepare('UPDATE Nhan_Vien SET ' . implode(', ', $assignments) . ' WHERE Ma_NV = ?');
    $cauLenh->execute([...$thamSoTruyVan, $id]);
}

function chiNhanhCoQuanLy(string $branch, ?string $ngoaiTruMaNV = null): bool
{
    $cauLenh = database()->prepare("SELECT n.Ma_NV FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK = n.Ma_TK
        WHERE n.Ma_CN = ? AND t.Ma_VT = 'VT05' AND (? IS NULL OR n.Ma_NV <> ?) LIMIT 1 FOR UPDATE");
    $cauLenh->execute([$branch, $ngoaiTruMaNV, $ngoaiTruMaNV]);
    return $cauLenh->fetchColumn() !== false;
}

function nhanVienCoViecDangXuLy(string $id): bool
{
    $lichConHieuLuc = dieuKienGiuChoDatLich('d');
    $cauLenh = database()->prepare("WITH employee AS (SELECT Ma_NV FROM Nhan_Vien WHERE Ma_NV = ?)
        SELECT EXISTS (SELECT 1 FROM employee e JOIN PC_DV p ON e.Ma_NV IN (p.Ma_NV_Giao, p.Ma_NV_Thuc_Hien)
                       WHERE p.Trang_Thai IN ('Đã Phân Công','Đang Thực Hiện'))
            OR EXISTS (SELECT 1 FROM employee e JOIN PC_Luu_Tru p ON p.Ma_NV_Thuc_Hien = e.Ma_NV
                       JOIN CT_Dat_Phong c ON c.Ma_CT_DP = p.Ma_CT_DP JOIN Dat_Lich d ON d.Ma_DL = c.Ma_DL
                       WHERE c.Trang_Thai = 'Đang Lưu Trú'
                           OR (c.Nhan_Phong_Thuc_Te IS NOT NULL AND c.Tra_Phong_Thuc_Te IS NULL)
                           OR (c.Trang_Thai IN ('Chờ Xác Nhận','Đã Giữ Chỗ') AND $lichConHieuLuc))
            OR EXISTS (SELECT 1 FROM employee e JOIN Dat_Lich d ON d.Ma_NV_Duyet = e.Ma_NV
                       WHERE d.Trang_Thai IN ('Chờ Duyệt','Đã Xác Nhận','Đang Thực Hiện'))
            OR EXISTS (SELECT 1 FROM employee e JOIN Nhat_Ky_Luu_Tru n ON n.Ma_NV = e.Ma_NV
                       JOIN CT_Dat_Phong c ON c.Ma_CT_DP = n.Ma_CT_DP WHERE c.Trang_Thai = 'Đang Lưu Trú')
            OR EXISTS (SELECT 1 FROM employee e JOIN Phieu_NH p ON e.Ma_NV IN (p.Ma_NV_Lap,p.Ma_NV_Duyet) WHERE p.Trang_Thai = 'Nháp')
            OR EXISTS (SELECT 1 FROM employee e JOIN Phieu_Kiem_Ke p ON e.Ma_NV IN (p.Ma_NV_Lap,p.Ma_NV_Duyet) WHERE p.Trang_Thai = 'Nháp')
            OR EXISTS (SELECT 1 FROM employee e JOIN Hao_Hut_Vat_Tu h ON e.Ma_NV IN (h.Ma_NV,h.Ma_NV_Duyet) WHERE h.Trang_Thai = 'Chờ Duyệt')
            OR EXISTS (SELECT 1 FROM employee e JOIN Phu_Thu_Dat_Lich p ON p.Ma_NV_De_Xuat = e.Ma_NV WHERE p.Trang_Thai = 'Chờ Xác Nhận')
            OR EXISTS (SELECT 1 FROM employee e JOIN Don_Hang d ON d.Ma_NV_Ho_Tro = e.Ma_NV
                       WHERE d.Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy'))
            OR EXISTS (SELECT 1 FROM employee e JOIN Tra_Hang t ON e.Ma_NV IN (t.Ma_NV_Duyet,t.Ma_NV_Nhan)
                       WHERE t.Trang_Thai IN ('Chờ Duyệt','Đã Duyệt','Đã Nhận Hàng'))
            OR EXISTS (SELECT 1 FROM employee e JOIN Thanh_Toan t ON t.Ma_NV_Duyet = e.Ma_NV
                       WHERE t.Trang_Thai IN ('Chờ Xác Nhận','Chưa Rõ','Thanh Toán Muộn','Cần Hoàn Tiền'))");
    $cauLenh->execute([$id]);
    return (bool) $cauLenh->fetchColumn();
}

function capNhatLuongCoBanNhanVien(string $id, string $luong): void
{
    database()->prepare('UPDATE Nhan_Vien SET Luong_Co_Ban = ? WHERE Ma_NV = ?')->execute([$luong, $id]);
}

function khoiPhucHoSoNhanVien(string $id, string $maCN): void
{
    // Giữ ngày vào làm, ngày nghỉ gần nhất và các chứng từ cũ.
    database()->prepare("UPDATE Nhan_Vien SET Ma_CN = ?, Trang_Thai = 'Đang Làm Việc' WHERE Ma_NV = ?")->execute([$maCN, $id]);
}

function capNhatNhanVienNghiViec(string $maNV, string $ngay): void
{
    $cauLenh = database()->prepare("UPDATE Nhan_Vien SET Trang_Thai = 'Nghỉ Việc', Ngay_Nghi_Viec = ? WHERE Ma_NV = ?");
    $cauLenh->execute([$ngay, $maNV]);
}
