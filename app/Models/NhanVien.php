<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

const STAFF_LIST_COLUMNS = 'n.Ma_NV, n.Ma_TK, n.Ma_CN, c.Ten_CN, t.Ho_Ten, t.Email, t.SDT,
    t.Ma_VT, v.Ten_VT, t.Trang_Thai AS Trang_Thai_Tai_Khoan, n.Trang_Thai AS Trang_Thai_Lam_Viec';
const STAFF_FROM = 'FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK = n.Ma_TK
    JOIN Vai_Tro v ON v.Ma_VT = t.Ma_VT LEFT JOIN Chi_Nhanh c ON c.Ma_CN = n.Ma_CN';
const STAFF_PROFILE_FIELDS = [
    'hire_date' => 'Ngay_Vao_Lam', 'birth_date' => 'Ngay_Sinh', 'address' => 'Dia_Chi',
    'notes' => 'Ghi_Chu', 'national_id' => 'CCCD',
];

function danhSachNhanVien(bool $global, ?string $branch, array $filters, int $page, int $size): array
{
    $where = $global ? "t.Ma_VT IN ('VT02','VT03','VT04','VT05')" : "t.Ma_VT IN ('VT02','VT03','VT04')";
    $params = [];
    foreach (['n.Ma_CN' => $branch, 't.Ma_VT' => $filters['role'],
        't.Trang_Thai' => $filters['status'], 'n.Trang_Thai' => $filters['work_status']] as $column => $value) {
        if ($value !== null) {
            $where .= " AND $column = ?";
            $params[] = $value;
        }
    }
    if ($filters['q'] !== '') {
        $needle = '%' . strtr($filters['q'], ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
        $where .= " AND (t.Ho_Ten LIKE ? ESCAPE '!' OR t.Email LIKE ? ESCAPE '!' OR t.SDT LIKE ? ESCAPE '!')";
        array_push($params, $needle, $needle, $needle);
    }
    $stmt = database()->prepare('WITH roster AS (SELECT ' . STAFF_LIST_COLUMNS . ' ' . STAFF_FROM . ' WHERE ' . $where . '),
        page_rows AS (SELECT * FROM roster ORDER BY Ho_Ten, Ma_NV LIMIT ? OFFSET ?)
        SELECT page_rows.*, counts.total_items FROM (SELECT COUNT(*) total_items FROM roster) counts
        LEFT JOIN page_rows ON TRUE ORDER BY Ho_Ten, Ma_NV');
    foreach ($params as $index => $value) {
        $stmt->bindValue($index + 1, $value, PDO::PARAM_STR);
    }
    $stmt->bindValue(count($params) + 1, $size, PDO::PARAM_INT);
    $stmt->bindValue(count($params) + 2, ($page - 1) * $size, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll();
    $total = (int) $rows[0]['total_items'];
    $items = [];
    foreach ($rows as $row) {
        if ($row['Ma_NV'] !== null) {
            unset($row['total_items']);
            $items[] = $row;
        }
    }
    return ['items' => $items, 'pagination' => ['page' => $page, 'page_size' => $size,
        'total_items' => $total, 'total_pages' => intdiv($total + $size - 1, $size)]];
}

function timHoSoNhanVien(string $maNV, bool $lock = false, bool $sensitive = false): ?array
{
    $stmt = database()->prepare('SELECT ' . STAFF_LIST_COLUMNS . ', n.Ngay_Vao_Lam, n.Ngay_Sinh,
        n.Dia_Chi, n.Ghi_Chu, n.Ngay_Nghi_Viec' . ($sensitive ? ', n.CCCD, n.Luong_Co_Ban' : '')
        . ' ' . STAFF_FROM . ' WHERE n.Ma_NV = ?' . ($lock ? ' FOR UPDATE OF t, n' : ''));
    $stmt->execute([$maNV]);
    return $stmt->fetch() ?: null;
}

function chuyenChiNhanhNhanVien(string $id, string $branch): void
{
    $stmt = database()->prepare('UPDATE Nhan_Vien SET Ma_CN = ? WHERE Ma_NV = ?');
    $stmt->execute([$branch, $id]);
}

function timChiNhanhDangHoatDong(string $maCN): ?string
{
    $stmt = database()->prepare("SELECT Ma_CN FROM Chi_Nhanh WHERE Ma_CN = ? AND Trang_Thai = 'Hoạt Động' FOR UPDATE");
    $stmt->execute([$maCN]);
    $id = $stmt->fetchColumn();
    return $id === false ? null : $id;
}

function themHoSoNhanVien(string $maTK, string $branch, array $profile): string
{
    $id = 'NV' . bin2hex(random_bytes(9));
    $stmt = database()->prepare('INSERT INTO Nhan_Vien (Ma_NV, Ma_TK, Ma_CN, Ngay_Vao_Lam, Ngay_Sinh, Dia_Chi, Ghi_Chu, CCCD)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $values = array_map(static fn (string $field) => $profile[$field] ?? null, array_keys(STAFF_PROFILE_FIELDS));
    $stmt->execute([$id, $maTK, $branch, ...$values]);
    return $id;
}

function capNhatHoSoNhanVien(string $id, array $profile): void
{
    $assignments = $params = [];
    foreach (STAFF_PROFILE_FIELDS as $field => $column) {
        if (array_key_exists($field, $profile)) {
            $assignments[] = "$column = ?";
            $params[] = $profile[$field];
        }
    }
    $stmt = database()->prepare('UPDATE Nhan_Vien SET ' . implode(', ', $assignments) . ' WHERE Ma_NV = ?');
    $stmt->execute([...$params, $id]);
}

function chiNhanhCoQuanLy(string $branch): bool
{
    $stmt = database()->prepare("SELECT n.Ma_NV FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK = n.Ma_TK
        WHERE n.Ma_CN = ? AND t.Ma_VT = 'VT05' LIMIT 1 FOR UPDATE");
    $stmt->execute([$branch]);
    return $stmt->fetchColumn() !== false;
}

function nhanVienCoViecDangXuLy(string $id): bool
{
    $stmt = database()->prepare("WITH employee AS (SELECT Ma_NV FROM Nhan_Vien WHERE Ma_NV = ?)
        SELECT EXISTS (SELECT 1 FROM employee e JOIN PC_DV p ON e.Ma_NV IN (p.Ma_NV_Giao, p.Ma_NV_Thuc_Hien)
                       WHERE p.Trang_Thai IN ('Đã Phân Công','Đang Thực Hiện'))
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
    $stmt->execute([$id]);
    return (bool) $stmt->fetchColumn();
}

// Tên PHP tương thích cho tích hợp phân công nhân viên.
function staffRecord(string $employeeId, bool $lock = false, bool $sensitive = false): ?array
{
    return timHoSoNhanVien($employeeId, $lock, $sensitive);
}
