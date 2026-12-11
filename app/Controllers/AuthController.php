<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/Auth.php';

const PASSWORD_RESET_TTL = 900;
const PASSWORD_RESET_PURPOSE = 'password-reset';

function authField(array $body, string $key): string
{
    if (!isset($body[$key]) || !is_string($body[$key])) {
        throw new AuthError("Thiếu hoặc sai kiểu trường $key.", 400);
    }
    return $body[$key];
}

function validEmail(string $value): bool
{
    return strlen($value) <= 254 && filter_var($value, FILTER_VALIDATE_EMAIL) !== false;
}

function validPhone(string $value): bool
{
    return preg_match('/^0[0-9]{9}$/D', $value) === 1;
}

function confirmedPassword(array $body): string
{
    $password = authField($body, 'password');
    if ($password !== authField($body, 'password_confirmation')) {
        throw new AuthError('Xác nhận mật khẩu không khớp.', 400);
    }
    if (mb_strlen($password, 'UTF-8') < 6 || strlen($password) > 72 || str_contains($password, "\0")) {
        throw new AuthError('Mật khẩu phải từ 6 ký tự, tối đa 72 byte và không chứa ký tự NUL.', 400);
    }
    return $password;
}

function registerAccount(array $body): array
{
    $name = trim(authField($body, 'name'));
    $email = trim(authField($body, 'email'));
    $phone = trim(authField($body, 'phone'));
    $password = confirmedPassword($body);
    if ($name === '' || mb_strlen($name, 'UTF-8') > 100 || !validEmail($email) || !validPhone($phone)) {
        throw new AuthError('Kiểm tra họ tên, email và SĐT (10 chữ số bắt đầu bằng 0).', 400);
    }
    try {
        return createCustomerAccount($name, $email, $phone, password_hash($password, PASSWORD_DEFAULT));
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? null) === 1062) {
            throw new AuthError('Email hoặc số điện thoại đã được sử dụng.', 409);
        }
        throw $e;
    }
}

function loginAccount(array $body): array
{
    $key = !array_key_exists('identifier', $body) && array_key_exists('email', $body) ? 'email' : 'identifier';
    $identifier = trim(authField($body, $key));
    $isEmail = validEmail($identifier);
    $password = authField($body, 'password');
    if ((!$isEmail && !validPhone($identifier)) || $password === '' || str_contains($password, "\0")) {
        throw new AuthError('Định danh hoặc mật khẩu không hợp lệ.', 400);
    }
    $record = credentialsByIdentifier($identifier, $isEmail);
    // bcrypt chỉ xét 72 byte đầu. Từ chối đầu vào dài hơn cho loại hash này.
    if (!$record ||
        (strlen($password) > 72 && password_get_info($record['Mat_Khau_Bam'])['algoName'] === 'bcrypt') ||
        !password_verify($password, $record['Mat_Khau_Bam'])) {
        throw new AuthError('Thông tin đăng nhập chưa đúng.', 401);
    }
    $stamp = hash('sha256', $record['Mat_Khau_Bam']);
    $user = accountById($record['Ma_TK'], $stamp);
    if (!$user) {
        throw new AuthError('Tài khoản đã bị khóa hoặc ngừng hoạt động.', 403);
    }
    if (!session_regenerate_id(true)) {
        throw new RuntimeException('Không thể đổi mã phiên.');
    }
    $_SESSION = ['account_id' => $user['Ma_TK'], 'credential_stamp' => $stamp];
    return $user;
}

function passwordResetKey(): string
{
    $secret = getenv('PAWNEST_RESET_SECRET') ?: '';
    if (!preg_match('/\A[0-9a-fA-F]{64}\z/', $secret)) {
        throw new AuthError('Dịch vụ đặt lại mật khẩu chưa được cấu hình.', 503);
    }
    return hex2bin($secret);
}

function passwordResetSignature(string $payload, array $account, string $key): string
{
    $message = json_encode([$payload, $account['Email'], $account['Mat_Khau_Bam']],
        JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    return hash_hmac('sha256', $message, $key);
}

function takePasswordResetQuota(string $scope, string $id, string $key, int $limit): bool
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

function requestPasswordReset(array $body): void
{
    $email = trim(authField($body, 'email'));
    if (!validEmail($email)) {
        throw new AuthError('Email không hợp lệ.', 400);
    }
    $key = passwordResetKey();
    $url = getenv('PAWNEST_RESET_URL') ?: '';
    $from = getenv('PAWNEST_MAIL_FROM') ?: '';
    $scheme = parse_url($url, PHP_URL_SCHEME);
    $localHttp = $scheme === 'http' && in_array(parse_url($url, PHP_URL_HOST), ['localhost', '127.0.0.1'], true);
    if (!function_exists('mail') || !filter_var($url, FILTER_VALIDATE_URL) || ($scheme !== 'https' && !$localHttp) ||
        str_contains($url, '#') || !validEmail($from)) {
        throw new AuthError('Dịch vụ gửi email chưa được cấu hình.', 503);
    }
    if (!takePasswordResetQuota('ip', $_SERVER['REMOTE_ADDR'] ?? '', $key, 5)) {
        return;
    }
    $account = activeResetAccount($email, true);
    if (!$account || !takePasswordResetQuota('account', $account['Ma_TK'], $key, 1)) {
        return;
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
    $token = $payload . '.' . passwordResetSignature($payload, $account, $key);
    $message = "Dat lai mat khau PawNest trong 15 phut:\r\n" . $url . '#token=' . $token;
    if (!@mail($account['Email'], 'PawNest - Dat lai mat khau', $message, ['From' => $from])) {
        error_log('PawNest: mail relay did not accept reset message.');
    }
}

function passwordResetClaims(string $payload): ?array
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

function resetPassword(array $body): void
{
    $token = authField($body, 'token');
    $password = confirmedPassword($body);
    $invalidToken = 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.';
    if (!preg_match('/\A([A-Za-z0-9_-]{1,1024})\.([0-9a-f]{64})\z/', $token, $parts)) {
        throw new AuthError($invalidToken, 400);
    }
    $key = passwordResetKey();
    $claims = passwordResetClaims($parts[1]);
    $account = $claims ? activeResetAccount($claims['sub'], false) : null;
    if (!$account || !hash_equals(passwordResetSignature($parts[1], $account, $key), $parts[2]) ||
        !updateResetPassword($account, password_hash($password, PASSWORD_DEFAULT), $claims['exp'])) {
        throw new AuthError($invalidToken, 400);
    }
}
