<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

function accountById(string $id, string $credentialStamp): ?array
{
    $stmt = database()->prepare("SELECT t.Ma_TK, t.Email, t.Ho_Ten, t.SDT, v.Ma_VT, v.Ten_VT,
            k.Ma_KH, n.Ma_NV, c.Ma_CN
        FROM Tai_Khoan t JOIN Vai_Tro v ON v.Ma_VT = t.Ma_VT
        LEFT JOIN Khach_Hang k ON k.Ma_TK = t.Ma_TK AND v.Ma_VT = 'VT01'
        LEFT JOIN Nhan_Vien n ON n.Ma_TK = t.Ma_TK AND v.Ma_VT <> 'VT01'
        LEFT JOIN Chi_Nhanh c ON c.Ma_CN = n.Ma_CN
        WHERE t.Ma_TK = ? AND SHA2(t.Mat_Khau_Bam, 256) = ? AND t.Trang_Thai = 'Hoạt Động'
          AND (n.Ma_NV IS NULL OR n.Trang_Thai = 'Đang Làm Việc')");
    $stmt->execute([$id, $credentialStamp]);
    return $stmt->fetch() ?: null;
}

function credentialsByIdentifier(string $identifier, bool $isEmail): ?array
{
    $column = $isEmail ? 'Email' : 'SDT';
    $stmt = database()->prepare("SELECT Ma_TK, Mat_Khau_Bam FROM Tai_Khoan WHERE $column = ?");
    $stmt->execute([$identifier]);
    return $stmt->fetch() ?: null;
}

function activeResetAccount(string $identifier, bool $byEmail): ?array
{
    $column = $byEmail ? 'Email' : 'Ma_TK';
    $stmt = database()->prepare("SELECT Ma_TK, Email, Mat_Khau_Bam FROM Tai_Khoan
        WHERE $column = ? AND Trang_Thai = 'Hoạt Động'");
    $stmt->execute([$identifier]);
    return $stmt->fetch() ?: null;
}

function updateResetPassword(array $account, string $newHash, int $expiresAt): bool
{
    // So sánh theo byte vì email và hash là một phần dữ liệu đã ký.
    $stmt = database()->prepare("UPDATE Tai_Khoan SET Mat_Khau_Bam = ?
        WHERE Ma_TK = ? AND Trang_Thai = 'Hoạt Động' AND UNIX_TIMESTAMP() < ?
          AND CAST(Email AS BINARY) = ? AND CAST(Mat_Khau_Bam AS BINARY) = ?");
    $stmt->execute([$newHash, $account['Ma_TK'], $expiresAt, $account['Email'], $account['Mat_Khau_Bam']]);
    return $stmt->rowCount() === 1;
}

function createCustomerAccount(string $name, string $email, string $phone, string $hash): array
{
    $db = database();
    $account = 'TK' . bin2hex(random_bytes(9));
    $customer = 'KH' . bin2hex(random_bytes(9));
    $db->beginTransaction();
    try {
        $stmt = $db->prepare("INSERT INTO Tai_Khoan (Ma_TK, Ma_VT, Ho_Ten, Email, SDT, Mat_Khau_Bam)
            VALUES (?, 'VT01', ?, ?, ?, ?)");
        $stmt->execute([$account, $name, $email, $phone, $hash]);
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
