<?php
declare(strict_types=1);
require_once __DIR__ . '/MaDinhDanh.php';
require_once __DIR__ . '/../../Config/database.php';

// Cả hai nhóm dùng phiên bản đơn điệu để phiên cũ không sống lại sau khi mở khóa.
const SQL_DAU_XAC_THUC_KHACH_HANG = 'SHA2(JSON_ARRAY(t.Mat_Khau_Bam, t.Ngay_Cap_Nhat), 256)';
const SQL_DAU_XAC_THUC_TAI_KHOAN = "CASE WHEN t.Ma_VT = 'VT01' THEN " . SQL_DAU_XAC_THUC_KHACH_HANG . "
    ELSE SHA2(JSON_ARRAY(t.Mat_Khau_Bam, t.Ma_VT, t.Trang_Thai, t.Ngay_Cap_Nhat,
        n.Ma_NV, n.Ma_CN, n.Trang_Thai), 256) END";
const SQL_LIEN_KET_TAI_KHOAN_NHAN_VIEN = "LEFT JOIN Nhan_Vien n ON n.Ma_TK = t.Ma_TK AND t.Ma_VT <> 'VT01'";
const SQL_PHIEN_BAN_TAI_KHOAN_KE_TIEP = 'GREATEST(CURRENT_TIMESTAMP, Ngay_Cap_Nhat + INTERVAL 1 SECOND)';

function timTaiKhoanTheoMa(string $id, string $credentialStamp, bool $lock = false): ?array
{
    $cauLenh = database()->prepare("SELECT t.Ma_TK, t.Email, t.Ho_Ten, t.SDT, v.Ma_VT, v.Ten_VT,
            k.Ma_KH, n.Ma_NV, c.Ma_CN
        FROM Tai_Khoan t JOIN Vai_Tro v ON v.Ma_VT = t.Ma_VT
        LEFT JOIN Khach_Hang k ON k.Ma_TK = t.Ma_TK AND v.Ma_VT = 'VT01'
        " . SQL_LIEN_KET_TAI_KHOAN_NHAN_VIEN . "
        LEFT JOIN Chi_Nhanh c ON c.Ma_CN = n.Ma_CN
        WHERE t.Ma_TK = ? AND (" . SQL_DAU_XAC_THUC_TAI_KHOAN . ") = ? AND t.Trang_Thai = 'Hoạt Động'
          AND (n.Ma_NV IS NULL OR n.Trang_Thai = 'Đang Làm Việc')" . ($lock ? ' FOR UPDATE OF t, n' : ''));
    $cauLenh->execute([$id, $credentialStamp]);
    return $cauLenh->fetch() ?: null;
}

function timThongTinDangNhap(string $identifier, bool $isEmail): ?array
{
    $cot = $isEmail ? 'Email' : 'SDT';
    $cauLenh = database()->prepare('SELECT t.Ma_TK, t.Mat_Khau_Bam, ' . SQL_DAU_XAC_THUC_TAI_KHOAN . ' AS Credential_Stamp
        FROM Tai_Khoan t ' . SQL_LIEN_KET_TAI_KHOAN_NHAN_VIEN . " WHERE t.$cot = ?");
    $cauLenh->execute([$identifier]);
    return $cauLenh->fetch() ?: null;
}

function timTaiKhoanDuDieuKienDatLaiMatKhau(string $identifier, bool $byEmail): ?array
{
    $cot = $byEmail ? 'Email' : 'Ma_TK';
    $cauLenh = database()->prepare('SELECT t.Ma_TK, t.Ma_VT, t.Email, t.Mat_Khau_Bam, ' . SQL_DAU_XAC_THUC_TAI_KHOAN . ' AS Credential_Stamp
        FROM Tai_Khoan t ' . SQL_LIEN_KET_TAI_KHOAN_NHAN_VIEN . " WHERE t.$cot = ? AND t.Trang_Thai = 'Hoạt Động'
          AND (n.Ma_NV IS NULL OR n.Trang_Thai = 'Đang Làm Việc')");
    $cauLenh->execute([$identifier]);
    return $cauLenh->fetch() ?: null;
}

function capNhatMatKhauKhiDatLai(array $account, string $newHash, int $expiresAt): bool
{
    // So sánh theo byte vì email và hash là một phần dữ liệu đã ký.
    $cauLenh = database()->prepare('UPDATE Tai_Khoan t ' . SQL_LIEN_KET_TAI_KHOAN_NHAN_VIEN . " SET t.Mat_Khau_Bam = ?
        WHERE t.Ma_TK = ? AND t.Trang_Thai = 'Hoạt Động' AND UNIX_TIMESTAMP() < ?
          AND CAST(t.Email AS BINARY) = ? AND CAST(t.Mat_Khau_Bam AS BINARY) = ?
          AND (" . SQL_DAU_XAC_THUC_TAI_KHOAN . ") = ?");
    $cauLenh->execute([$newHash, $account['Ma_TK'], $expiresAt, $account['Email'], $account['Mat_Khau_Bam'],
        $account['Credential_Stamp']]);
    return $cauLenh->rowCount() === 1;
}

function capNhatMatKhauTaiKhoan(string $id, string $oldHash, string $newHash, string $credentialStamp): bool
{
    $cauLenh = database()->prepare('UPDATE Tai_Khoan t ' . SQL_LIEN_KET_TAI_KHOAN_NHAN_VIEN . " SET t.Mat_Khau_Bam = ?
        WHERE t.Ma_TK = ? AND t.Trang_Thai = 'Hoạt Động' AND CAST(t.Mat_Khau_Bam AS BINARY) = ?
          AND (n.Ma_NV IS NULL OR n.Trang_Thai = 'Đang Làm Việc') AND (" . SQL_DAU_XAC_THUC_TAI_KHOAN . ') = ?');
    $cauLenh->execute([$newHash, $id, $oldHash, $credentialStamp]);
    return $cauLenh->rowCount() === 1;
}

function capNhatHoSoKhachHang(
    string $maTK,
    string $maKH,
    string $credentialStamp,
    string $name,
    string $email,
    string $phone
): ?array {
    $db = database();
    $db->beginTransaction();
    try {
        $cauLenh = $db->prepare("SELECT k.Ma_KH FROM Tai_Khoan t JOIN Khach_Hang k ON k.Ma_TK = t.Ma_TK
            WHERE t.Ma_TK = ? AND k.Ma_KH = ? AND t.Ma_VT = 'VT01' AND t.Trang_Thai = 'Hoạt Động'
              AND " . SQL_DAU_XAC_THUC_KHACH_HANG . " = ? FOR UPDATE");
        $cauLenh->execute([$maTK, $maKH, $credentialStamp]);
        if ($cauLenh->fetchColumn() === false) {
            $db->rollBack();
            return null;
        }

        $cauLenh = $db->prepare('UPDATE Tai_Khoan SET Ho_Ten = ?, Email = ?, SDT = ?, Ngay_Cap_Nhat = Ngay_Cap_Nhat WHERE Ma_TK = ?');
        $cauLenh->execute([$name, $email, $phone, $maTK]);
        $cauLenh = $db->prepare('UPDATE Khach_Hang SET Ho_Ten = ?, Email = ?, SDT = ? WHERE Ma_KH = ? AND Ma_TK = ?');
        $cauLenh->execute([$name, $email, $phone, $maKH, $maTK]);

        $nguoiDung = timTaiKhoanTheoMa($maTK, $credentialStamp);
        if ($nguoiDung === null) {
            throw new RuntimeException('Không đọc được hồ sơ sau khi cập nhật.');
        }
        $db->commit();
        return $nguoiDung;
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}

function themTaiKhoan(string $role, string $name, string $email, string $phone, string $hash): string
{
    $id = capMaDinhDanh(database(),'TK');
    $cauLenh = database()->prepare('INSERT INTO Tai_Khoan (Ma_TK, Ma_VT, Ho_Ten, Email, SDT, Mat_Khau_Bam)
        VALUES (?, ?, ?, ?, ?, ?)');
    $cauLenh->execute([$id, $role, $name, $email, $phone, $hash]);
    return $id;
}

function capNhatLienHeTaiKhoanNhanVien(string $id, string $name, string $email, string $phone): void
{
    $cauLenh = database()->prepare('UPDATE Tai_Khoan SET Ho_Ten = ?, Email = ?, SDT = ?, Ngay_Cap_Nhat = '
        . SQL_PHIEN_BAN_TAI_KHOAN_KE_TIEP . ' WHERE Ma_TK = ?');
    $cauLenh->execute([$name, $email, $phone, $id]);
}

function capNhatLienHeCaNhanNhanVien(string $id, string $stamp, string $name, string $email, string $phone): ?array
{
    $db = database();
    $db->beginTransaction();
    try {
        $nguoiDung = timTaiKhoanTheoMa($id, $stamp, true);
        if ($nguoiDung === null || $nguoiDung['Ma_NV'] === null) {
            $db->rollBack();
            return null;
        }
        if ([$name, $email, $phone] !== [$nguoiDung['Ho_Ten'], $nguoiDung['Email'], $nguoiDung['SDT']]) {
            capNhatLienHeTaiKhoanNhanVien($id, $name, $email, $phone);
            $credential = timTaiKhoanDuDieuKienDatLaiMatKhau($id, false) ?? throw new RuntimeException('Không đọc được phiên bản tài khoản.');
            $stamp = $credential['Credential_Stamp'];
            $nguoiDung = timTaiKhoanTheoMa($id, $stamp) ?? throw new RuntimeException('Không đọc được hồ sơ sau khi cập nhật.');
        }
        $db->commit();
        return [$nguoiDung, $stamp];
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}

function capNhatQuyenTaiKhoanNhanVien(string $id, ?string $role, ?string $status): void
{
    $cauLenh = database()->prepare('UPDATE Tai_Khoan SET Ma_VT = COALESCE(?, Ma_VT), Trang_Thai = COALESCE(?, Trang_Thai),
        Ngay_Cap_Nhat = ' . SQL_PHIEN_BAN_TAI_KHOAN_KE_TIEP . ' WHERE Ma_TK = ?');
    $cauLenh->execute([$role, $status, $id]);
}

function timUngVienLienKet(PDO $db, string $email, string $sdt, bool $khoa): array
{
    $lenh = $db->prepare('SELECT k.* FROM Khach_Hang k WHERE Ma_TK IS NULL AND (Email = ? OR SDT = ?)
        ORDER BY Ma_KH LIMIT 2' . ($khoa ? ' FOR UPDATE' : ''));
    $lenh->execute([$email, $sdt]);
    return $lenh->fetchAll();
}

function taoTaiKhoanKhachHang(string $name, string $email, string $phone, string $hash): array
{
    $db = database();
    $db->beginTransaction();
    try {
        $trung = $db->prepare('SELECT Ma_TK FROM Tai_Khoan WHERE Email = ? OR SDT = ? LIMIT 1');
        $trung->execute([$email, $phone]);
        if ($trung->fetchColumn()) throw new LoiXacThuc('Email hoặc số điện thoại đã được sử dụng.', 409);
        $ungVien = timUngVienLienKet($db, $email, $phone, true);
        if ($ungVien) {
            $hoSo = count($ungVien) === 1 && strcasecmp($ungVien[0]['Email'] ?? '', $email) === 0
                && $ungVien[0]['SDT'] === $phone ? $ungVien[0] : null;
            $db->commit();
            return ['cho_xac_minh' => $hoSo];
        }
        $khachHang = capMaDinhDanh($db,'KH');
        $account = themTaiKhoan('VT01', $name, $email, $phone, $hash);
        $cauLenh = $db->prepare('INSERT INTO Khach_Hang (Ma_KH, Ma_TK, Ho_Ten, Email, SDT)
            VALUES (?, ?, ?, ?, ?)');
        $cauLenh->execute([$khachHang, $account, $name, $email, $phone]);
        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
    return ['Ma_TK' => $account, 'Ma_KH' => $khachHang, 'Ma_VT' => 'VT01'];
}

function capNhatTrangThaiTaiKhoanKhach(PDO $pdo, string $maTK, string $trangThai): void
{
    $cauLenh = $pdo->prepare("UPDATE Tai_Khoan SET Trang_Thai = ?, Ngay_Cap_Nhat = "
        . SQL_PHIEN_BAN_TAI_KHOAN_KE_TIEP . " WHERE Ma_TK = ? AND Ma_VT = 'VT01'");
    $cauLenh->execute([$trangThai, $maTK]);
}

function ganMatKhauTiepNhanLai(string $maTK, string $maBam): void
{
    // Caller đã khóa tài khoản và tăng phiên bản khi ghi nhận tiếp nhận lại.
    $cauLenh = database()->prepare('UPDATE Tai_Khoan SET Mat_Khau_Bam = ?, Ngay_Cap_Nhat = Ngay_Cap_Nhat WHERE Ma_TK = ?');
    $cauLenh->execute([$maBam, $maTK]);
}

const COT_TAI_KHOAN_QUAN_TRI = 't.Ma_TK, t.Ho_Ten, t.Email, t.SDT, t.Ma_VT, v.Ten_VT, t.Trang_Thai,
    n.Ma_NV, n.Ma_CN, k.Ma_KH';
const NGUON_TAI_KHOAN_QUAN_TRI = "FROM Tai_Khoan t JOIN Vai_Tro v ON v.Ma_VT = t.Ma_VT
    LEFT JOIN Nhan_Vien n ON n.Ma_TK = t.Ma_TK AND t.Ma_VT <> 'VT01'
    LEFT JOIN Khach_Hang k ON k.Ma_TK = t.Ma_TK AND t.Ma_VT = 'VT01'";

function timTaiKhoanQuanTri(string $maTK): ?array
{
    $cauLenh = database()->prepare('SELECT ' . COT_TAI_KHOAN_QUAN_TRI . ' ' . NGUON_TAI_KHOAN_QUAN_TRI . ' WHERE t.Ma_TK = ?');
    $cauLenh->execute([$maTK]);
    return $cauLenh->fetch() ?: null;
}

function danhSachTaiKhoanQuanTri(string $tuKhoa, ?string $vaiTro, ?string $trangThai, int $trang, int $kichThuoc): array
{
    $dieuKien = [];
    $thamSo = [];
    if ($tuKhoa !== '') {
        $needle = '%' . strtr($tuKhoa, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
        $dieuKien[] = "(t.Ma_TK LIKE ? ESCAPE '!' OR t.Ho_Ten LIKE ? ESCAPE '!'
            OR t.Email LIKE ? ESCAPE '!' OR t.SDT LIKE ? ESCAPE '!')";
        $thamSo = array_fill(0, 4, $needle);
    }
    foreach (['t.Ma_VT' => $vaiTro, 't.Trang_Thai' => $trangThai] as $cot => $giaTri) {
        if ($giaTri !== null) {
            $dieuKien[] = "$cot = ?";
            $thamSo[] = $giaTri;
        }
    }
    $loc = $dieuKien ? ' WHERE ' . implode(' AND ', $dieuKien) : '';
    $cauLenh = database()->prepare('WITH directory AS (SELECT ' . COT_TAI_KHOAN_QUAN_TRI . ' ' . NGUON_TAI_KHOAN_QUAN_TRI . $loc . '),
        page_rows AS (SELECT * FROM directory ORDER BY Ho_Ten, Ma_TK LIMIT ? OFFSET ?)
        SELECT page_rows.*, totals.total_items FROM (SELECT COUNT(*) AS total_items FROM directory) totals
        LEFT JOIN page_rows ON TRUE ORDER BY Ho_Ten, Ma_TK');
    foreach ($thamSo as $chiSo => $giaTri) {
        $cauLenh->bindValue($chiSo + 1, $giaTri);
    }
    $cauLenh->bindValue(count($thamSo) + 1, $kichThuoc, PDO::PARAM_INT);
    $cauLenh->bindValue(count($thamSo) + 2, ($trang - 1) * $kichThuoc, PDO::PARAM_INT);
    $cauLenh->execute();
    $cacDong = $cauLenh->fetchAll();
    $tong = (int) $cacDong[0]['total_items'];
    $ketQua = [];
    foreach ($cacDong as $dong) {
        if ($dong['Ma_TK'] !== null) {
            unset($dong['total_items']);
            $ketQua[] = $dong;
        }
    }
    return ['items' => $ketQua, 'pagination' => ['page' => $trang, 'page_size' => $kichThuoc,
        'total_items' => $tong, 'total_pages' => intdiv($tong + $kichThuoc - 1, $kichThuoc)]];
}
