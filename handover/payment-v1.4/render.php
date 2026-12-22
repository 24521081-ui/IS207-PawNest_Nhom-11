<?php
// CLI-only: render the actual shared layout without Auth/database bootstrap.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('THU_MUC_VIEWS', dirname(__DIR__, 2) . '/app/Views');
function h($value): string { return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8'); }
function thamSo(string $key, string $default = ''): string { return $_GET[$key] ?? $default; }
function url(string $page, array $params = []): string { return 'index.php?' . http_build_query(['trang'=>$page] + $params); }
function csrfToken(): string { return ''; }
// Reuse the exact logo paths in the existing calendar harness; no new branding.
$harness = file_get_contents(dirname(__DIR__) . '/vt02-calendar/render-fixture.php');
$start = strpos($harness, 'function icon(');
$end = strpos($harness, '$mode =', $start);
eval(substr($harness, $start, $end - $start));
$mode = $argv[1] ?? 'payment';
$_GET = $mode === 'history' ? ['tab'=>'history'] : [];
$trang = $mode === 'pos' ? 'le-tan-pos' : 'le-tan-tong-quan';
$user = ['Ma_CN'=>'CN01','Ma_VT'=>'VT02']; $adminPreview = false;
$tenTrang = 'Thanh toán'; $tieuDeTrang = 'PawNest'; $cauHinh = [];
$duLieuBanDau = ['profile'=>['name'=>'Thu ngân kiểm thử','email'=>'test@example.local'],'pets'=>[],'cart'=>[],'orders'=>[],'bookings'=>[],'donations'=>[],'favorites'=>[]];
$products = $groups = $branches = $addresses = $services = $rooms = $paths = [];
$fileNoiDung = THU_MUC_VIEWS . '/VanHanh/TongQuan.php';
require THU_MUC_VIEWS . '/layouts/KhungVanHanh.php';
