<?php
declare(strict_types=1);
require_once __DIR__ . '/../Models/TaiKhoan.php';

class LoiXacThuc extends RuntimeException {}

function batDauPhienXacThuc(): void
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

function layCsrfToken(): string
{
    batDauPhienXacThuc();
    return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function kiemTraCsrf(): void
{
    if (!hash_equals(layCsrfToken(), $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) {
        throw new LoiXacThuc('CSRF token không hợp lệ. Vui lòng tải lại trang.', 403);
    }
}

function ketThucPhienXacThuc(): void
{
    batDauPhienXacThuc();
    $_SESSION = [];
    $cookiePhien = session_get_cookie_params();
    setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $cookiePhien['path'],
        'secure' => $cookiePhien['secure'], 'httponly' => true, 'samesite' => 'Lax']);
    session_destroy();
}

function nguoiDungHienTai(): ?array
{
    batDauPhienXacThuc();
    if (!isset($_SESSION['account_id'])) {
        return null;
    }
    $nguoiDung = timTaiKhoanTheoMa($_SESSION['account_id'], $_SESSION['credential_stamp'] ?? '');
    if (!$nguoiDung) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    return $nguoiDung;
}

function yeuCauDangNhap(): array
{
    return nguoiDungHienTai() ?? throw new LoiXacThuc('Vui lòng đăng nhập.', 401);
}

function yeuCauVaiTro(array $roles): array
{
    $nguoiDung = yeuCauDangNhap();
    if (!in_array($nguoiDung['Ma_VT'], $roles, true)) {
        throw new LoiXacThuc('Bạn không có quyền sử dụng chức năng này.', 403);
    }
    return $nguoiDung;
}

function yeuCauVaiTroNhanVien(array $roles): array
{
    $nguoiDung = yeuCauVaiTro($roles);
    if ($nguoiDung['Ma_NV'] === null) {
        throw new LoiXacThuc('Tài khoản chưa có hồ sơ nhân viên phù hợp.', 403);
    }
    return $nguoiDung;
}

// Truyền mã lấy từ bản ghi trong DB. Kiểm tra quyền chức năng bằng yeuCauVaiTro trước.
function kiemTraPhamViDuLieu(?string $customerId, ?string $branchId): void
{
    $danhTinh = yeuCauDangNhap();
    $trongPhamVi = match ($danhTinh['Ma_VT']) {
        'VT01' => $customerId !== null && $customerId === $danhTinh['Ma_KH'],
        'VT02', 'VT03', 'VT04', 'VT05' => $branchId !== null && $branchId === $danhTinh['Ma_CN'],
        'VT06' => true,
        default => false,
    };
    if (!$trongPhamVi) {
        throw new LoiXacThuc('Dữ liệu ngoài phạm vi được cấp quyền.', 403);
    }
}
