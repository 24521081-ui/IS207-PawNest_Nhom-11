<?php
// Isolated UI fixture: no database, session, Auth or business API calls.
define('THU_MUC_VIEWS', dirname(__DIR__, 2) . '/app/Views');
function h($value) { return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8'); }
function url($route, $params = []) { return '/public/index.php?' . http_build_query(['trang'=>$route] + $params); }
function thamSo($key) { return $_GET[$key] ?? ''; }
function csrfToken() { return ''; }
function icon($key) {
    $path = $key === 'paw' ? 'M12 13c-3 0-6 3-6 5s3 3 6 1c3 2 6 1 6-1s-3-5-6-5Z M5 12c-3 0-3-5-1-5s3 5 1 5Z M9 8c-2 0-3-6-1-6s3 6 1 6Z M15 8c-2 0-1-6 1-6s1 6-1 6Z M19 12c-2 0-1-5 1-5s2 5-1 5Z' : 'M20 21v-2a7 7 0 0 0-14 0v2 M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="' . h($path) . '"/></svg>';
}
$adminPreview = true;
$user = ['Ma_CN'=>$_GET['branch'] ?? 'CN01', 'Ma_VT'=>$_GET['role'] ?? 'VT02', 'Ma_TK'=>'UI-TEST', 'Ma_NV'=>'UI-TEST'];
$trang = $_GET['trang'] ?? 'le-tan-tong-quan';
if (!isset($_GET['tab']) && $trang === 'le-tan-tong-quan') $_GET['tab'] = 'overview';
$tenTrang = 'Tổng quan';
$tieuDeTrang = 'Fixture';
$danhSachTrang = [];
$cauHinh = [];
$products = $groups = $branches = $addresses = $services = $rooms = $paths = [];
$duLieuBanDau = ['profile'=>['name'=>'Nhân viên thử nghiệm','email'=>'ui@example.local','phone'=>'0900000000'], 'pets'=>[], 'cart'=>[], 'orders'=>[], 'bookings'=>[]];
$viewFiles = ['le-tan-lich-dat'=>'LichDat/DanhSach.php', 'le-tan-pos'=>'POS/DanhSach.php', 'le-tan-khach-hang'=>'KhachHang/DanhSach.php', 'le-tan-don-hang'=>'DonHang/DanhSach.php'];
$fileNoiDung = THU_MUC_VIEWS . '/VanHanh/' . ($viewFiles[$trang] ?? 'TongQuan.php');
ob_start();
require THU_MUC_VIEWS . '/layouts/KhungVanHanh.php';
$html = ob_get_clean();
$html = str_replace('<head>', '<head><base href="/public/">', $html);
$chartSamples = ($_GET['samples'] ?? '') === 'chart';
if ($chartSamples) $html = str_replace('</body>', '<script src="/handover/vt02-dashboard/chart-samples.js" defer></script></body>', $html);
if (($_GET['samples'] ?? '') === 'reference') $html = str_replace('</body>', '<script src="/handover/vt02-dashboard/reference-samples.js" defer></script></body>', $html);
if (isset($_GET['test'])) {
    $checks = $chartSamples ? 'chart-checks.js' : (($_GET['samples'] ?? '') === 'reference' ? 'reference-checks.js' : 'checks.js');
    $html = str_replace('</body>', '<script src="/handover/vt02-dashboard/' . $checks . '" defer></script></body>', $html);
}
echo $html;
