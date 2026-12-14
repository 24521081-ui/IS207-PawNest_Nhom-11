<?php
declare(strict_types=1);
require_once __DIR__ . '/../Models/TaiKhoan.php';

class AuthError extends RuntimeException {}

function startAuthSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('pawnest_session');
    if (!session_start([
        'use_only_cookies' => 1, 'use_strict_mode' => 1,
        'cookie_httponly' => true, 'cookie_samesite' => 'Lax', 'cookie_path' => '/',
        'cookie_secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    ])) {
        throw new RuntimeException('Không mở được session.');
    }
}

function csrfToken(): string
{
    startAuthSession();
    return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function checkCsrf(): void
{
    if (!hash_equals(csrfToken(), $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) {
        throw new AuthError('CSRF token không hợp lệ. Vui lòng tải lại trang.', 403);
    }
}

function endAuthSession(): void
{
    startAuthSession();
    $_SESSION = [];
    $cookie = session_get_cookie_params();
    setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $cookie['path'],
        'secure' => $cookie['secure'], 'httponly' => true, 'samesite' => 'Lax']);
    session_destroy();
}

function currentUser(): ?array
{
    startAuthSession();
    if (!isset($_SESSION['account_id'])) {
        return null;
    }
    $user = accountById($_SESSION['account_id'], $_SESSION['credential_stamp'] ?? '');
    if (!$user) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    return $user;
}

function requireLogin(): array
{
    return currentUser() ?? throw new AuthError('Vui lòng đăng nhập.', 401);
}

function requireRole(array $roles): array
{
    $user = requireLogin();
    if (!in_array($user['Ma_VT'], $roles, true)) {
        throw new AuthError('Bạn không có quyền sử dụng chức năng này.', 403);
    }
    return $user;
}

function yeuCauVaiTroNhanVien(array $roles): array
{
    $user = requireRole($roles);
    if ($user['Ma_NV'] === null) {
        throw new AuthError('Tài khoản chưa có hồ sơ nhân viên phù hợp.', 403);
    }
    return $user;
}

// Truyền mã lấy từ bản ghi trong DB. Kiểm tra quyền chức năng bằng requireRole trước.
function requireDataScope(?string $customerId, ?string $branchId): void
{
    $u = requireLogin();
    $allowed = match ($u['Ma_VT']) {
        'VT01' => $customerId !== null && $customerId === $u['Ma_KH'],
        'VT02', 'VT03', 'VT04', 'VT05' => $branchId !== null && $branchId === $u['Ma_CN'],
        'VT06' => true,
        default => false,
    };
    if (!$allowed) {
        throw new AuthError('Dữ liệu ngoài phạm vi được cấp quyền.', 403);
    }
}
