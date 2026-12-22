<?php
/** CLI-only presentation harness. No Auth bootstrap, credentials, database or business writes. */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('THU_MUC_VIEWS', dirname(__DIR__, 2) . '/app/Views');
function h($value): string { return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8'); }
function thamSo(string $key, string $default = ''): string { return $_GET[$key] ?? $default; }
function url(string $page, array $params = []): string { return 'index.php?' . http_build_query(['trang'=>$page] + $params); }
function csrfToken(): string { return ''; }
function icon(string $name): string {
    $paths = [
        'paw'=>'M12 13c-3 0-6 3-6 5s3 3 6 1c3 2 6 1 6-1s-3-5-6-5Z M5 12c-3 0-3-5-1-5s3 5 1 5Z M9 8c-2 0-3-6-1-6s3 6 1 6Z M15 8c-2 0-1-6 1-6s1 6-1 6Z M19 12c-2 0-1-5 1-5s2 5-1 5Z',
        'user'=>'M20 21v-2a7 7 0 0 0-14 0v2 M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10',
    ];
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="'.h($paths[$name] ?? '').'"/></svg>';
}
$_GET = ['tab'=>$argv[1] ?? 'assignments'];
$trang = 'le-tan-lich-dat'; $user = ['Ma_CN'=>'CN01','Ma_VT'=>'VT02'];
$adminPreview = true; $tenTrang = 'Lịch đặt dịch vụ'; $tieuDeTrang = 'PawNest'; $cauHinh = [];
$duLieuBanDau = ['pets'=>[],'cart'=>[],'orders'=>[],'bookings'=>[],'donations'=>[],'favorites'=>[]];
$products = $groups = $branches = $addresses = $services = $rooms = $paths = [];
$fileNoiDung = THU_MUC_VIEWS . '/VanHanh/LichDat/DanhSach.php';
ob_start();
require THU_MUC_VIEWS . '/layouts/KhungVanHanh.php';
$html = ob_get_clean();
// Keep actual PHP shell, view and CSS; isolate the assignment from unrelated demo initializers.
if (($argv[2] ?? '') !== 'full') $html = preg_replace('~<script src="js/(?!ReceptionAssignment\.js)[^"]+" defer></script>~', '', $html);
$html = str_replace('id="reception-clock"', 'id="reception-clock" data-fixture="true"', $html);
$html = str_replace('aria-label="Ngày giờ Việt Nam"></time>', 'aria-label="Ngày giờ Việt Nam">UI fixture · 11:05 · 20/12/2026</time>', $html);
echo $html;
