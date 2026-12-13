<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/Auth.php';
require_once __DIR__ . '/../Services/GuiMailDatLaiMatKhau.php';

const PASSWORD_RESET_TTL = 900;
const PASSWORD_RESET_PURPOSE = 'password-reset';

function layTruongXacThuc(array $body, string $key): string
{
    if (!isset($body[$key]) || !is_string($body[$key])) {
        throw new AuthError("Thiếu hoặc sai kiểu trường $key.", 400);
    }
    return $body[$key];
}

function emailHopLe(string $value): bool
{
    return strlen($value) <= 254 && filter_var($value, FILTER_VALIDATE_EMAIL) !== false;
}

function soDienThoaiHopLe(string $value): bool
{
    return preg_match('/^0[0-9]{9}$/D', $value) === 1;
}

function xacNhanMatKhau(array $body): string
{
    $password = layTruongXacThuc($body, 'password');
    if ($password !== layTruongXacThuc($body, 'password_confirmation')) {
        throw new AuthError('Xác nhận mật khẩu không khớp.', 400);
    }
    if (mb_strlen($password, 'UTF-8') < 6 || strlen($password) > 72 || str_contains($password, "\0")) {
        throw new AuthError('Mật khẩu phải từ 6 ký tự, tối đa 72 byte và không chứa ký tự NUL.', 400);
    }
    return $password;
}

function dangKyTaiKhoan(array $body): array
{
    $name = trim(layTruongXacThuc($body, 'name'));
    $email = trim(layTruongXacThuc($body, 'email'));
    $phone = trim(layTruongXacThuc($body, 'phone'));
    $password = xacNhanMatKhau($body);
    if ($name === '' || mb_strlen($name, 'UTF-8') > 100 || !emailHopLe($email) || !soDienThoaiHopLe($phone)) {
        throw new AuthError('Kiểm tra họ tên, email và SĐT (10 chữ số bắt đầu bằng 0).', 400);
    }
    try {
        return taoTaiKhoanKhachHang($name, $email, $phone, password_hash($password, PASSWORD_DEFAULT));
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? null) === 1062) {
            throw new AuthError('Email hoặc số điện thoại đã được sử dụng.', 409);
        }
        throw $e;
    }
}

function dangNhapTaiKhoan(array $body): array
{
    $key = !array_key_exists('identifier', $body) && array_key_exists('email', $body) ? 'email' : 'identifier';
    $identifier = trim(layTruongXacThuc($body, $key));
    $isEmail = emailHopLe($identifier);
    $password = layTruongXacThuc($body, 'password');
    if ((!$isEmail && !soDienThoaiHopLe($identifier)) || $password === '' || str_contains($password, "\0")) {
        throw new AuthError('Định danh hoặc mật khẩu không hợp lệ.', 400);
    }
    $record = timThongTinDangNhap($identifier, $isEmail);
    // bcrypt chỉ xét 72 byte đầu. Từ chối đầu vào dài hơn cho loại hash này.
    if (!$record ||
        (strlen($password) > 72 && password_get_info($record['Mat_Khau_Bam'])['algoName'] === 'bcrypt') ||
        !password_verify($password, $record['Mat_Khau_Bam'])) {
        throw new AuthError('Thông tin đăng nhập chưa đúng.', 401);
    }
    $stamp = $record['Credential_Stamp'];
    $user = timTaiKhoanTheoMa($record['Ma_TK'], $stamp);
    if (!$user) {
        throw new AuthError('Tài khoản đã bị khóa hoặc ngừng hoạt động.', 403);
    }
    if (!session_regenerate_id(true)) {
        throw new RuntimeException('Không thể đổi mã phiên.');
    }
    $_SESSION = ['account_id' => $user['Ma_TK'], 'credential_stamp' => $stamp];
    return $user;
}

function capNhatHoSoCaNhan(array $body): array
{
    $user = requireLogin();
    $customer = $user['Ma_VT'] === 'VT01';
    if (($customer ? $user['Ma_KH'] : $user['Ma_NV']) === null) {
        throw new AuthError('Tài khoản chưa có hồ sơ phù hợp.', 403);
    }
    if (array_diff(array_keys($body), ['name', 'email', 'phone'])) {
        throw new AuthError('Chỉ được cập nhật họ tên, email và số điện thoại.', 400);
    }
    $name = trim(layTruongXacThuc($body, 'name'));
    $email = trim(layTruongXacThuc($body, 'email'));
    $phone = trim(layTruongXacThuc($body, 'phone'));
    if ($name === '' || mb_strlen($name, 'UTF-8') > 100 || str_contains($body['name'] . $body['email'] . $body['phone'], "\0")
        || !emailHopLe($email) || !soDienThoaiHopLe($phone)) {
        throw new AuthError('Kiểm tra họ tên, email và SĐT (10 chữ số bắt đầu bằng 0).', 400);
    }

    try {
        if (!$customer) {
            [$updated, $stamp] = capNhatLienHeCaNhanNhanVien($user['Ma_TK'], $_SESSION['credential_stamp'], $name, $email, $phone)
                ?? throw new AuthError('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
            $_SESSION['credential_stamp'] = $stamp;
            return $updated;
        }
        $updated = capNhatHoSoKhachHang($user['Ma_TK'], $user['Ma_KH'], $_SESSION['credential_stamp'], $name, $email, $phone);
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? null) === 1062) {
            throw new AuthError('Email hoặc số điện thoại đã được sử dụng.', 409);
        }
        throw $e;
    }
    if ($updated === null) {
        requireRole(['VT01']);
        throw new AuthError('Hồ sơ khách hàng không còn thuộc tài khoản này.', 403);
    }
    return $updated;
}

function doiMatKhauCaNhan(array $body): void
{
    $user = requireLogin();
    if (array_diff(array_keys($body), ['current_password', 'password', 'password_confirmation'])) {
        throw new AuthError('Yêu cầu đổi mật khẩu chứa trường không được hỗ trợ.', 400);
    }
    $current = layTruongXacThuc($body, 'current_password');
    if ($current === '' || str_contains($current, "\0")) {
        throw new AuthError('Mật khẩu hiện tại không hợp lệ.', 400);
    }
    $password = xacNhanMatKhau($body);
    $account = timTaiKhoanDuDieuKienDatLaiMatKhau($user['Ma_TK'], false);
    if (!$account || !hash_equals($_SESSION['credential_stamp'], $account['Credential_Stamp'])) {
        throw new AuthError('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
    }
    $hash = $account['Mat_Khau_Bam'];
    if ((strlen($current) > 72 && password_get_info($hash)['algoName'] === 'bcrypt') ||
        !password_verify($current, $hash)) {
        throw new AuthError('Mật khẩu hiện tại không đúng.', 400);
    }
    if (!capNhatMatKhauTaiKhoan($user['Ma_TK'], $hash, password_hash($password, PASSWORD_DEFAULT), $account['Credential_Stamp'])) {
        throw new AuthError('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
    }
}

function layKhoaDatLaiMatKhau(): string
{
    $secret = getenv('PAWNEST_RESET_SECRET') ?: '';
    if (!preg_match('/\A[0-9a-fA-F]{64}\z/', $secret)) {
        throw new AuthError('Dịch vụ đặt lại mật khẩu chưa được cấu hình.', 503);
    }
    return hex2bin($secret);
}

function kyTokenDatLaiMatKhau(string $payload, array $account, string $key): string
{
    $signed = [$payload, $account['Email'], $account['Mat_Khau_Bam']];
    if ($account['Ma_VT'] !== 'VT01') {
        $signed[] = $account['Credential_Stamp'];
    }
    $message = json_encode($signed,
        JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    return hash_hmac('sha256', $message, $key);
}

function ghiNhanLuotDatLaiMatKhau(string $scope, string $id, string $key, int $limit): bool
{
    $dir = getenv('PAWNEST_RESET_RATE_DIR') ?: sys_get_temp_dir() . DIRECTORY_SEPARATOR .
        'pawnest-reset-' . hash('sha256', dirname(__DIR__, 2));
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        throw new RuntimeException('Không tạo được nơi lưu bộ đếm gửi email.');
    }
    $file = @fopen($dir . DIRECTORY_SEPARATOR . 'quota.json', 'c+b');
    if ($file === false) {
        throw new RuntimeException('Không mở được nơi lưu bộ đếm gửi email.');
    }
    try {
        if (!flock($file, LOCK_EX)) {
            throw new RuntimeException('Không khóa được bộ đếm gửi email.');
        }
        $stored = stream_get_contents($file);
        $entries = $stored === '' ? [] : json_decode($stored, true, 8, JSON_THROW_ON_ERROR);
        $now = time();
        $entries = array_filter($entries, fn (array $entry): bool => $entry['until'] > $now);
        $bucket = hash_hmac('sha256', "quota:$scope:$id", $key);
        $entry = $entries[$bucket] ?? ['count' => 0, 'until' => $now + PASSWORD_RESET_TTL];
        if ($entry['count'] >= $limit || (!isset($entries[$bucket]) && count($entries) >= 4096)) {
            return false;
        }
        $entry['count']++;
        $entries[$bucket] = $entry;
        $json = json_encode($entries, JSON_THROW_ON_ERROR);
        if (!rewind($file) || !ftruncate($file, 0) || fwrite($file, $json) !== strlen($json) || !fflush($file)) {
            throw new RuntimeException('Không ghi được bộ đếm gửi email.');
        }
        return true;
    } finally {
        fclose($file);
    }
}

function yeuCauDatLaiMatKhau(array $body, ?string $expectedAccountId = null): bool
{
    $email = trim(layTruongXacThuc($body, 'email'));
    if (!emailHopLe($email)) {
        throw new AuthError('Email không hợp lệ.', 400);
    }
    $key = layKhoaDatLaiMatKhau();
    $url = getenv('PAWNEST_RESET_URL') ?: '';
    $scheme = parse_url($url, PHP_URL_SCHEME);
    $localHttp = $scheme === 'http' && in_array(parse_url($url, PHP_URL_HOST), ['localhost', '127.0.0.1'], true);
    if (!filter_var($url, FILTER_VALIDATE_URL) || ($scheme !== 'https' && !$localHttp) || str_contains($url, '#')) {
        throw new AuthError('Dịch vụ gửi email chưa được cấu hình.', 503);
    }
    $mailer = taoMailerDatLaiMatKhau();
    if (!ghiNhanLuotDatLaiMatKhau('ip', $_SERVER['REMOTE_ADDR'] ?? '', $key, 5)) {
        return false;
    }
    try {
        // Kiểm tra SMTP trước khi tra tài khoản để lỗi kết nối không phụ thuộc địa chỉ nhận.
        ketNoiSmtpDatLaiMatKhau($mailer);
        $account = timTaiKhoanDuDieuKienDatLaiMatKhau($email, true);
        if (!$account || ($expectedAccountId !== null && $account['Ma_TK'] !== $expectedAccountId) ||
            !ghiNhanLuotDatLaiMatKhau('account', $account['Ma_TK'], $key, 1)) {
            return false;
        }

        $now = time();
        $claims = json_encode([
            'sub' => $account['Ma_TK'],
            'purpose' => PASSWORD_RESET_PURPOSE,
            'iat' => $now,
            'exp' => $now + PASSWORD_RESET_TTL,
            'nonce' => bin2hex(random_bytes(16)),
        ], JSON_THROW_ON_ERROR);
        $payload = rtrim(strtr(base64_encode($claims), '+/', '-_'), '=');
        $token = $payload . '.' . kyTokenDatLaiMatKhau($payload, $account, $key);
        guiEmailDatLaiMatKhau($mailer, $account['Email'], $url . '#token=' . $token);
        return true;
    } finally {
        $mailer->smtpClose();
    }
}

function docDuLieuTokenDatLaiMatKhau(string $payload): ?array
{
    $json = base64_decode(strtr($payload, '-_', '+/'), true);
    $claims = $json === false ? null : json_decode($json, true, 8);
    $now = time();
    if (!is_array($claims) || !is_string($claims['sub'] ?? null) || $claims['sub'] === '' ||
        mb_strlen($claims['sub'], 'UTF-8') > 20 || ($claims['purpose'] ?? null) !== PASSWORD_RESET_PURPOSE ||
        !is_int($claims['iat'] ?? null) || !is_int($claims['exp'] ?? null) ||
        $claims['iat'] > $now || $claims['exp'] <= $now || $claims['exp'] - $claims['iat'] !== PASSWORD_RESET_TTL ||
        !is_string($claims['nonce'] ?? null) || !preg_match('/\A[0-9a-f]{32}\z/', $claims['nonce'])) {
        return null;
    }
    return $claims;
}

function datLaiMatKhauBangToken(array $body): void
{
    $token = layTruongXacThuc($body, 'token');
    $password = xacNhanMatKhau($body);
    $invalidToken = 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.';
    if (!preg_match('/\A([A-Za-z0-9_-]{1,1024})\.([0-9a-f]{64})\z/', $token, $parts)) {
        throw new AuthError($invalidToken, 400);
    }
    $key = layKhoaDatLaiMatKhau();
    $claims = docDuLieuTokenDatLaiMatKhau($parts[1]);
    $account = $claims ? timTaiKhoanDuDieuKienDatLaiMatKhau($claims['sub'], false) : null;
    if (!$account || !hash_equals(kyTokenDatLaiMatKhau($parts[1], $account, $key), $parts[2]) ||
        !capNhatMatKhauKhiDatLai($account, password_hash($password, PASSWORD_DEFAULT), $claims['exp'])) {
        throw new AuthError($invalidToken, 400);
    }
}

// Tên PHP tương thích theo hợp đồng Auth đã bàn giao.

function authField(array $body, string $key): string
{
    return layTruongXacThuc($body, $key);
}

function confirmedPassword(array $body): string
{
    return xacNhanMatKhau($body);
}

function registerAccount(array $body): array
{
    return dangKyTaiKhoan($body);
}

function loginAccount(array $body): array
{
    return dangNhapTaiKhoan($body);
}

function requestPasswordReset(array $body, ?string $expectedAccountId = null): bool
{
    return yeuCauDatLaiMatKhau($body, $expectedAccountId);
}

function resetPassword(array $body): void
{
    datLaiMatKhauBangToken($body);
}
