<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

// Giữ stamp của khách hàng. Phiên nội bộ còn phụ thuộc quyền, hồ sơ và phiên bản tài khoản.
const ACCOUNT_STAMP_SQL = "CASE WHEN t.Ma_VT = 'VT01' THEN SHA2(t.Mat_Khau_Bam, 256)
    ELSE SHA2(JSON_ARRAY(t.Mat_Khau_Bam, t.Ma_VT, t.Trang_Thai, t.Ngay_Cap_Nhat,
        n.Ma_NV, n.Ma_CN, n.Trang_Thai), 256) END";
const ACCOUNT_STAFF_JOIN = "LEFT JOIN Nhan_Vien n ON n.Ma_TK = t.Ma_TK AND t.Ma_VT <> 'VT01'";
const ACCOUNT_NEXT_REVISION_SQL = 'GREATEST(CURRENT_TIMESTAMP, Ngay_Cap_Nhat + INTERVAL 1 SECOND)';

function timTaiKhoanTheoMa(string $id, string $credentialStamp, bool $lock = false): ?array
{
    $stmt = database()->prepare("SELECT t.Ma_TK, t.Email, t.Ho_Ten, t.SDT, v.Ma_VT, v.Ten_VT,
            k.Ma_KH, n.Ma_NV, c.Ma_CN
        FROM Tai_Khoan t JOIN Vai_Tro v ON v.Ma_VT = t.Ma_VT
        LEFT JOIN Khach_Hang k ON k.Ma_TK = t.Ma_TK AND v.Ma_VT = 'VT01'
        " . ACCOUNT_STAFF_JOIN . "
        LEFT JOIN Chi_Nhanh c ON c.Ma_CN = n.Ma_CN
        WHERE t.Ma_TK = ? AND (" . ACCOUNT_STAMP_SQL . ") = ? AND t.Trang_Thai = 'Hoạt Động'
          AND (n.Ma_NV IS NULL OR n.Trang_Thai = 'Đang Làm Việc')" . ($lock ? ' FOR UPDATE OF t, n' : ''));
    $stmt->execute([$id, $credentialStamp]);
    return $stmt->fetch() ?: null;
}

function timThongTinDangNhap(string $identifier, bool $isEmail): ?array
{
    $column = $isEmail ? 'Email' : 'SDT';
    $stmt = database()->prepare('SELECT t.Ma_TK, t.Mat_Khau_Bam, ' . ACCOUNT_STAMP_SQL . ' AS Credential_Stamp
        FROM Tai_Khoan t ' . ACCOUNT_STAFF_JOIN . " WHERE t.$column = ?");
    $stmt->execute([$identifier]);
    return $stmt->fetch() ?: null;
}

function timTaiKhoanDuDieuKienDatLaiMatKhau(string $identifier, bool $byEmail): ?array
{
    $column = $byEmail ? 'Email' : 'Ma_TK';
    $stmt = database()->prepare('SELECT t.Ma_TK, t.Ma_VT, t.Email, t.Mat_Khau_Bam, ' . ACCOUNT_STAMP_SQL . ' AS Credential_Stamp
        FROM Tai_Khoan t ' . ACCOUNT_STAFF_JOIN . " WHERE t.$column = ? AND t.Trang_Thai = 'Hoạt Động'
          AND (n.Ma_NV IS NULL OR n.Trang_Thai = 'Đang Làm Việc')");
    $stmt->execute([$identifier]);
    return $stmt->fetch() ?: null;
}

function capNhatMatKhauKhiDatLai(array $account, string $newHash, int $expiresAt): bool
{
    // So sánh theo byte vì email và hash là một phần dữ liệu đã ký.
    $stmt = database()->prepare('UPDATE Tai_Khoan t ' . ACCOUNT_STAFF_JOIN . " SET t.Mat_Khau_Bam = ?
        WHERE t.Ma_TK = ? AND t.Trang_Thai = 'Hoạt Động' AND UNIX_TIMESTAMP() < ?
          AND CAST(t.Email AS BINARY) = ? AND CAST(t.Mat_Khau_Bam AS BINARY) = ?
          AND (" . ACCOUNT_STAMP_SQL . ") = ?");
    $stmt->execute([$newHash, $account['Ma_TK'], $expiresAt, $account['Email'], $account['Mat_Khau_Bam'],
        $account['Credential_Stamp']]);
    return $stmt->rowCount() === 1;
}

function capNhatMatKhauTaiKhoan(string $id, string $oldHash, string $newHash, string $credentialStamp): bool
{
    $stmt = database()->prepare('UPDATE Tai_Khoan t ' . ACCOUNT_STAFF_JOIN . " SET t.Mat_Khau_Bam = ?
        WHERE t.Ma_TK = ? AND t.Trang_Thai = 'Hoạt Động' AND CAST(t.Mat_Khau_Bam AS BINARY) = ?
          AND (n.Ma_NV IS NULL OR n.Trang_Thai = 'Đang Làm Việc') AND (" . ACCOUNT_STAMP_SQL . ') = ?');
    $stmt->execute([$newHash, $id, $oldHash, $credentialStamp]);
    return $stmt->rowCount() === 1;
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
        $stmt = $db->prepare("SELECT k.Ma_KH FROM Tai_Khoan t JOIN Khach_Hang k ON k.Ma_TK = t.Ma_TK
            WHERE t.Ma_TK = ? AND k.Ma_KH = ? AND t.Ma_VT = 'VT01' AND t.Trang_Thai = 'Hoạt Động'
              AND SHA2(t.Mat_Khau_Bam, 256) = ? FOR UPDATE");
        $stmt->execute([$maTK, $maKH, $credentialStamp]);
        if ($stmt->fetchColumn() === false) {
            $db->rollBack();
            return null;
        }

        $stmt = $db->prepare('UPDATE Tai_Khoan SET Ho_Ten = ?, Email = ?, SDT = ? WHERE Ma_TK = ?');
        $stmt->execute([$name, $email, $phone, $maTK]);
        $stmt = $db->prepare('UPDATE Khach_Hang SET Ho_Ten = ?, Email = ?, SDT = ? WHERE Ma_KH = ? AND Ma_TK = ?');
        $stmt->execute([$name, $email, $phone, $maKH, $maTK]);

        $user = timTaiKhoanTheoMa($maTK, $credentialStamp);
        if ($user === null) {
            throw new RuntimeException('Không đọc được hồ sơ sau khi cập nhật.');
        }
        $db->commit();
        return $user;
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}

function themTaiKhoan(string $role, string $name, string $email, string $phone, string $hash): string
{
    $id = 'TK' . bin2hex(random_bytes(9));
    $stmt = database()->prepare('INSERT INTO Tai_Khoan (Ma_TK, Ma_VT, Ho_Ten, Email, SDT, Mat_Khau_Bam)
        VALUES (?, ?, ?, ?, ?, ?)');
    $stmt->execute([$id, $role, $name, $email, $phone, $hash]);
    return $id;
}

function capNhatLienHeTaiKhoanNhanVien(string $id, string $name, string $email, string $phone): void
{
    $stmt = database()->prepare('UPDATE Tai_Khoan SET Ho_Ten = ?, Email = ?, SDT = ?, Ngay_Cap_Nhat = '
        . ACCOUNT_NEXT_REVISION_SQL . ' WHERE Ma_TK = ?');
    $stmt->execute([$name, $email, $phone, $id]);
}

function capNhatLienHeCaNhanNhanVien(string $id, string $stamp, string $name, string $email, string $phone): ?array
{
    $db = database();
    $db->beginTransaction();
    try {
        $user = timTaiKhoanTheoMa($id, $stamp, true);
        if ($user === null || $user['Ma_NV'] === null) {
            $db->rollBack();
            return null;
        }
        if ([$name, $email, $phone] !== [$user['Ho_Ten'], $user['Email'], $user['SDT']]) {
            capNhatLienHeTaiKhoanNhanVien($id, $name, $email, $phone);
            $credential = timTaiKhoanDuDieuKienDatLaiMatKhau($id, false) ?? throw new RuntimeException('Không đọc được phiên bản tài khoản.');
            $stamp = $credential['Credential_Stamp'];
            $user = timTaiKhoanTheoMa($id, $stamp) ?? throw new RuntimeException('Không đọc được hồ sơ sau khi cập nhật.');
        }
        $db->commit();
        return [$user, $stamp];
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}

function capNhatQuyenTaiKhoanNhanVien(string $id, ?string $role, ?string $status): void
{
    $stmt = database()->prepare('UPDATE Tai_Khoan SET Ma_VT = COALESCE(?, Ma_VT), Trang_Thai = COALESCE(?, Trang_Thai),
        Ngay_Cap_Nhat = ' . ACCOUNT_NEXT_REVISION_SQL . ' WHERE Ma_TK = ?');
    $stmt->execute([$role, $status, $id]);
}

function taoTaiKhoanKhachHang(string $name, string $email, string $phone, string $hash): array
{
    $db = database();
    $customer = 'KH' . bin2hex(random_bytes(9));
    $db->beginTransaction();
    try {
        $account = themTaiKhoan('VT01', $name, $email, $phone, $hash);
        $stmt = $db->prepare('INSERT INTO Khach_Hang (Ma_KH, Ma_TK, Ho_Ten, Email, SDT)
            VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([$customer, $account, $name, $email, $phone]);
        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
    return ['Ma_TK' => $account, 'Ma_KH' => $customer, 'Ma_VT' => 'VT01'];
}

// Tên PHP tương thích theo hợp đồng Auth đã bàn giao.

function accountById(string $id, string $credentialStamp, bool $lock = false): ?array
{
    return timTaiKhoanTheoMa($id, $credentialStamp, $lock);
}

function credentialsByIdentifier(string $identifier, bool $isEmail): ?array
{
    return timThongTinDangNhap($identifier, $isEmail);
}

function activeResetAccount(string $identifier, bool $byEmail): ?array
{
    return timTaiKhoanDuDieuKienDatLaiMatKhau($identifier, $byEmail);
}

function updateResetPassword(array $account, string $newHash, int $expiresAt): bool
{
    return capNhatMatKhauKhiDatLai($account, $newHash, $expiresAt);
}

function createCustomerAccount(string $name, string $email, string $phone, string $hash): array
{
    return taoTaiKhoanKhachHang($name, $email, $phone, $hash);
}
