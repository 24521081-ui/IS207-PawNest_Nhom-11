<?php
declare(strict_types=1);

// Bản xem trước dùng dữ liệu tổng hợp và chỉ mở trên PHP local.
if (PHP_SAPI !== 'cli-server' || !in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    http_response_code(404);
    exit;
}
header('Cache-Control: no-store');
define('THU_MUC_VIEWS', dirname(__DIR__) . '/app/Views');
$laBanXemTruoc = true;
function h(string $value): string { return htmlspecialchars($value, ENT_QUOTES, 'UTF-8'); }
function icon(string $name): string { return $name === 'plus' ? '<span aria-hidden="true">+</span>' : ''; }
function xemTruoc(string $screen, string $role): string
{
    return 'xem-truoc-fe.php?' . http_build_query(['man' => $screen, 'vai-tro' => $role]);
}
if (($_GET['demo'] ?? null) === 'dat-lich') {
    require THU_MUC_VIEWS . '/CuaHang/DatLich/Demo.php';
    exit;
}
$roles = ['VT01' => 'Khách hàng', 'VT02' => 'Lễ tân', 'VT03' => 'Chăm sóc', 'VT04' => 'Kho', 'VT05' => 'Quản lý chi nhánh', 'VT06' => 'Tổng quản lý'];
$role = is_string($_GET['vai-tro'] ?? null) && isset($roles[$_GET['vai-tro']]) ? $_GET['vai-tro'] : 'VT06';
$screen = is_string($_GET['man'] ?? null) ? $_GET['man'] : 'nhan-vien';
$screens = require THU_MUC_VIEWS . '/VanHanh/DuLieuXemTruoc.php';
$customerScreens = ['ho-so' => ['Hồ sơ cá nhân', 'TaiKhoan/HoSo/Sua.php', 'TaiKhoan'], 'dia-chi' => ['Địa chỉ nhận hàng', 'TaiKhoan/DiaChi/DanhSach.php', 'DiaChi'], 'thu-cung' => ['Hồ sơ thú cưng', 'TaiKhoan/ThuCung/DanhSach.php', 'TaiKhoan']];
$available = match ($role) {
    'VT06' => array_keys($screens),
    'VT05' => ['nhan-vien', 'grooming', 'phong', 'loai-phong', 'gia-phong'],
    'VT01' => array_keys($customerScreens),
    default => [],
};
if (!isset($_GET['man'])) $screen = $available[0] ?? '';
$allowed = in_array($screen, $available, true);
if (!$allowed && $screen !== '') http_response_code(403);
$pageTitle = $allowed ? ($customerScreens[$screen][0] ?? $screens[$screen]['title']) : 'Phạm vi xem trước';
require THU_MUC_VIEWS . '/layouts/KhungVanHanh.php';
