<?php
// CLI-only shell harness. No Auth/DB bootstrap and no application data writes.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('THU_MUC_VIEWS', dirname(__DIR__, 2) . '/app/Views');
function h($value): string { return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8'); }
function thamSo(string $key, string $default = ''): string { return $_GET[$key] ?? $default; }
function url(string $page, array $params = []): string { return 'index.php?' . http_build_query(['trang'=>$page] + $params); }
function csrfToken(): string { return ''; }
function icon(string $name): string {
    $paths = ['paw'=>'M12 13c-3 0-6 3-6 5s3 3 6 1c3 2 6 1 6-1s-3-5-6-5Z M5 12c-3 0-3-5-1-5s3 5 1 5Z M9 8c-2 0-3-6-1-6s3 6 1 6Z M15 8c-2 0-1-6 1-6s1 6-1 6Z M19 12c-2 0-1-5 1-5s2 5-1 5Z','user'=>'M20 21v-2a7 7 0 0 0-14 0v2 M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10'];
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="'.h($paths[$name] ?? '').'"/></svg>';
}
$mode = $argv[1] ?? 'calendar';
$_GET = ['tab'=>['overview'=>'overview','services'=>'services','assignments'=>'assignments','rooms'=>'rooms'][$mode] ?? ''];
$trang = $mode === 'overview' ? 'le-tan-tong-quan' : 'le-tan-lich-dat';
$user = ['Ma_CN'=>'CN01','Ma_VT'=>'VT02']; $adminPreview = true;
$tenTrang = 'Lịch hẹn'; $tieuDeTrang = 'PawNest'; $cauHinh = [];
$duLieuBanDau = ['pets'=>[],'cart'=>[],'orders'=>[],'bookings'=>[],'donations'=>[],'favorites'=>[]];
$products = $groups = $branches = $addresses = $services = $rooms = $paths = [];
$fileNoiDung = THU_MUC_VIEWS . ($mode === 'overview' ? '/VanHanh/TongQuan.php' : '/VanHanh/LichDat/DanhSach.php');
ob_start(); require THU_MUC_VIEWS . '/layouts/KhungVanHanh.php'; $html = ob_get_clean();
echo $html;
