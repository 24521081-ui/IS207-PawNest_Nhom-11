<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/XacThuc.php';

const COT_DOC_KHACH_HANG = 'k.Ma_KH, k.Ho_Ten, k.SDT, k.Email, t.Ma_TK, t.Trang_Thai AS Trang_Thai_Tai_Khoan';
const NGUON_DOC_KHACH_HANG = "FROM Khach_Hang k LEFT JOIN Tai_Khoan t ON t.Ma_TK = k.Ma_TK AND t.Ma_VT = 'VT01'";
const DIEU_KIEN_LIEN_KET_KHACH_HANG = '(k.Ma_TK IS NULL OR t.Ma_TK IS NOT NULL)';
const PHAM_VI_KHACH_HANG_THEO_CHI_NHANH = '(EXISTS (SELECT 1 FROM Don_Hang dh WHERE dh.Ma_KH = k.Ma_KH AND dh.Ma_CN = ?)
    OR EXISTS (SELECT 1 FROM Dat_Lich dl WHERE dl.Ma_KH = k.Ma_KH AND dl.Ma_CN = ?))';
const PHAM_VI_THU_CUNG_THEO_CHI_NHANH = "(EXISTS (
    SELECT 1 FROM CT_Dat_DV s JOIN Dat_Lich d USING(Ma_DL) WHERE s.Ma_TC=c.Ma_TC AND d.Ma_KH=c.Ma_KH AND d.Ma_CN=?)
    OR EXISTS (SELECT 1 FROM CT_TC_Dat_Phong x JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN Dat_Lich d USING(Ma_DL)
        WHERE x.Ma_TC=c.Ma_TC AND d.Ma_KH=c.Ma_KH AND d.Ma_CN=?))";
const SAP_XEP_DANH_SACH_KHACH_HANG = [
    'name_asc' => 'Ho_Ten ASC, Ma_KH ASC',
    'name_desc' => 'Ho_Ten DESC, Ma_KH ASC',
    'code_asc' => 'Ma_KH ASC',
    'code_desc' => 'Ma_KH DESC',
];

// Chi nhánh và quyền phải được caller xác định trước. Hàm đọc dùng PDO của caller.
function timHoSoKhachHang(PDO $pdo, string $maKH, ?string $maCN = null, bool $lock = false): ?array
{
    $cauSql = 'SELECT ' . COT_DOC_KHACH_HANG . ', k.Dia_Chi, k.Ghi_Chu ' . NGUON_DOC_KHACH_HANG
        . ' WHERE k.Ma_KH = ? AND ' . DIEU_KIEN_LIEN_KET_KHACH_HANG;
    $thamSoTruyVan = [$maKH];
    if ($maCN !== null) {
        $cauSql .= ' AND ' . PHAM_VI_KHACH_HANG_THEO_CHI_NHANH;
        array_push($thamSoTruyVan, $maCN, $maCN);
    }
    $cauLenh = $pdo->prepare($cauSql . ($lock ? ' FOR UPDATE OF k' : ''));
    $cauLenh->execute($thamSoTruyVan);
    return $cauLenh->fetch() ?: null;
}

function themHoSoKhachTaiQuay(PDO $pdo, string $id, array $fields): void
{
    $cacCot = implode(', ', array_keys($fields));
    $cacGiaTri = implode(', ', array_fill(0, count($fields), '?'));
    $cauLenh = $pdo->prepare("INSERT INTO Khach_Hang (Ma_KH, $cacCot) VALUES (?, $cacGiaTri)");
    $cauLenh->execute([$id, ...array_values($fields)]);
}

function capNhatHoSoKhachTaiQuay(PDO $pdo, string $id, array $fields): void
{
    $assignments = implode(' = ?, ', array_keys($fields)) . ' = ?';
    $cauLenh = $pdo->prepare("UPDATE Khach_Hang SET $assignments WHERE Ma_KH = ?");
    $cauLenh->execute([...array_values($fields), $id]);
}

function danhSachKhachHang(?string $maCN, bool $supportOnly, array $filters, int $page, int $size): array
{
    $dieuKienLoc = DIEU_KIEN_LIEN_KET_KHACH_HANG;
    $thamSoTruyVan = [];
    if ($maCN !== null) {
        $dieuKienLoc .= ' AND ' . PHAM_VI_KHACH_HANG_THEO_CHI_NHANH;
        array_push($thamSoTruyVan, $maCN, $maCN);
    }
    if ($filters['account'] === 'linked') {
        $dieuKienLoc .= ' AND t.Ma_TK IS NOT NULL';
    } elseif ($filters['account'] === 'unlinked') {
        $dieuKienLoc .= ' AND k.Ma_TK IS NULL';
    }
    if (($filters['status'] ?? null) !== null) {
        $dieuKienLoc .= ' AND t.Trang_Thai = ?';
        $thamSoTruyVan[] = $filters['status'];
    }
    if ($filters['q'] !== '') {
        $needle = '%' . strtr($filters['q'], ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
        $dieuKienLoc .= " AND (k.Ma_KH LIKE ? ESCAPE '!' OR k.Ho_Ten LIKE ? ESCAPE '!' OR k.SDT LIKE ? ESCAPE '!'";
        array_push($thamSoTruyVan, $needle, $needle, $needle);
        if (!$supportOnly) {
            $dieuKienLoc .= " OR k.Email LIKE ? ESCAPE '!'";
            $thamSoTruyVan[] = $needle;
        }
        $dieuKienLoc .= ')';
    }

    $cacCot = $supportOnly ? 'k.Ma_KH, k.Ho_Ten, k.SDT' : COT_DOC_KHACH_HANG;
    $thuTuSapXep = SAP_XEP_DANH_SACH_KHACH_HANG[$filters['sort']];
    $cauLenh = database()->prepare('WITH directory AS (SELECT ' . $cacCot . ' ' . NGUON_DOC_KHACH_HANG . ' WHERE ' . $dieuKienLoc . '),
        page_rows AS (SELECT * FROM directory ORDER BY ' . $thuTuSapXep . ' LIMIT ? OFFSET ?)
        SELECT page_rows.*, totals.total_items FROM (SELECT COUNT(*) AS total_items FROM directory) totals
        LEFT JOIN page_rows ON TRUE ORDER BY ' . $thuTuSapXep);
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
        if ($dong['Ma_KH'] !== null) {
            unset($dong['total_items']);
            $ketQuaTrang[] = $dong;
        }
    }
    return ['items' => $ketQuaTrang, 'pagination' => ['page' => $page, 'page_size' => $size,
        'total_items' => $tongSo, 'total_pages' => intdiv($tongSo + $size - 1, $size)]];
}

function khoaTaiKhoanKhachHang(PDO $pdo, string $maTK): ?string
{
    $cauLenh = $pdo->prepare("SELECT Trang_Thai FROM Tai_Khoan WHERE Ma_TK = ? AND Ma_VT = 'VT01' FOR UPDATE");
    $cauLenh->execute([$maTK]);
    $trangThai = $cauLenh->fetchColumn();
    return $trangThai === false ? null : $trangThai;
}

function khachHangCoGiaoDichMo(PDO $pdo, string $maKH): bool
{
    foreach ([
        "SELECT Ma_DH FROM Don_Hang WHERE Ma_KH = ? AND Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy') LIMIT 1 FOR UPDATE",
        "SELECT Ma_DL FROM Dat_Lich WHERE Ma_KH = ? AND Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy','Từ Chối') LIMIT 1 FOR UPDATE",
        "SELECT p.Ma_CT_DP FROM CT_Dat_Phong p JOIN Dat_Lich d ON d.Ma_DL = p.Ma_DL
            WHERE d.Ma_KH = ? AND p.Trang_Thai = 'Đang Lưu Trú' LIMIT 1 FOR UPDATE OF p",
        "SELECT v.Ma_CT_DV FROM CT_Dat_DV v JOIN Dat_Lich d ON d.Ma_DL = v.Ma_DL
            WHERE d.Ma_KH = ? AND v.Trang_Thai = 'Đang Thực Hiện' LIMIT 1 FOR UPDATE OF v",
    ] as $sql) {
        $cauLenh = $pdo->prepare($sql);
        $cauLenh->execute([$maKH]);
        if ($cauLenh->fetchColumn() !== false) {
            return true;
        }
    }
    return false;
}

function traCuuKhachTheoSoDienThoai(string $sdt): array
{
    $lenh = database()->prepare('SELECT k.Ma_KH, k.Ho_Ten, k.SDT ' . NGUON_DOC_KHACH_HANG
        . ' WHERE k.SDT = ? AND ' . DIEU_KIEN_LIEN_KET_KHACH_HANG . ' LIMIT 2');
    $lenh->execute([$sdt]);
    return $lenh->fetchAll();
}

function docThuCungTrongPhamViKhach(string $maKH, ?string $maCN): array
{
    $sql = 'SELECT c.Ma_TC, c.Ten_TC, c.Loai, c.Giong FROM Thu_Cung c
        JOIN Khach_Hang k ON k.Ma_KH = c.Ma_KH WHERE k.Ma_KH = ? AND c.Dang_Hoat_Dong = 1';
    $lenh = database()->prepare($sql . ($maCN === null ? '' : ' AND ' . PHAM_VI_KHACH_HANG_THEO_CHI_NHANH)
        . ' ORDER BY c.Ten_TC, c.Ma_TC');
    $lenh->execute($maCN === null ? [$maKH] : [$maKH, $maCN, $maCN]);
    return $lenh->fetchAll();
}

// Consumer chăm sóc truyền mã phân công, danh tính và chi nhánh lấy từ phiên.
function docThuCungTheoPhanCong(string $maPC): ?array
{
    $actor = yeuCauVaiTroNhanVien(['VT03']);
    $lenh = database()->prepare("SELECT c.Ma_TC, c.Ten_TC, c.Loai, c.Giong, c.Ghi_Chu_Suc_Khoe
        FROM PC_DV p JOIN CT_Dat_DV v ON v.Ma_CT_DV = p.Ma_CT_DV
        JOIN Dat_Lich d ON d.Ma_DL = v.Ma_DL JOIN Thu_Cung c ON c.Ma_TC = v.Ma_TC AND c.Ma_KH = d.Ma_KH
        WHERE p.Ma_PC_DV = ? AND p.Ma_NV_Thuc_Hien = ? AND d.Ma_CN = ?
        AND v.Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy')
        AND p.Trang_Thai IN ('Đã Phân Công','Đang Thực Hiện')
        AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện')");
    $lenh->execute([$maPC, $actor['Ma_NV'], $actor['Ma_CN']]);
    return $lenh->fetch() ?: null;
}

function docDiaChiDonDangXuLy(string $maDH): ?string
{
    $actor = yeuCauVaiTroNhanVien(['VT02', 'VT04', 'VT05', 'VT06']);
    $sql = "SELECT Dia_Chi_Giao_Hang FROM Don_Hang WHERE Ma_DH = ? AND Kenh_Ban = 'Trực Tuyến'
        AND Trang_Thai IN ('Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao')";
    $thamSo = [$maDH];
    if ($actor['Ma_VT'] !== 'VT06') {
        $sql .= ' AND Ma_CN = ?';
        $thamSo[] = $actor['Ma_CN'];
    }
    if (in_array($actor['Ma_VT'], ['VT02', 'VT04'], true)) {
        $sql .= ' AND Ma_NV_Ho_Tro = ?';
        $thamSo[] = $actor['Ma_NV'];
    }
    $lenh = database()->prepare($sql);
    $lenh->execute($thamSo);
    return $lenh->fetchColumn() ?: null;
}
