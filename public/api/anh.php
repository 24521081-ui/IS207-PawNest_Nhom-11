<?php
declare(strict_types=1);
ini_set('display_errors', '0');
ob_start();

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$phuongThuc = $_SERVER['REQUEST_METHOD'];
$duLieu = null;
$maHttp = 200;
$tokenCsrf = null;
try {
    require_once dirname(__DIR__, 2) . '/app/Controllers/AnhHoSoController.php';
    if ($phuongThuc === 'GET' || $phuongThuc === 'HEAD') {
        $file = docAnhHoSo($_GET['ten'] ?? null) ?? throw new LoiXacThuc('Không tìm thấy ảnh.', 404);
        $mime = array_search(pathinfo($file, PATHINFO_EXTENSION), MIME_ANH_PAWNEST, true);
        $kichThuoc = filesize($file);
        ob_end_clean();
        header('Content-Type: ' . $mime);
        if ($kichThuoc !== false) {
            header('Content-Length: ' . $kichThuoc);
        }
        if ($phuongThuc === 'GET') {
            readfile($file);
        }
        exit;
    }
    if ($phuongThuc !== 'POST') {
        header('Allow: GET, HEAD, POST');
        throw new LoiXacThuc('Sai phương thức HTTP.', 405);
    }
    $tokenCsrf = layCsrfToken();
    kiemTraCsrf();
    $loai = $_GET['loai'] ?? null;
    if (($_GET['action'] ?? null) !== 'tai-anh' || !in_array($loai, ['thu-cung', 'san-pham', 'sku', 'tra-hang'], true)) {
        throw new LoiXacThuc('Không tìm thấy API.', 404);
    }
    $duLieu = taiAnhHoSo($loai, $_GET['id'] ?? null, $_FILES['image'] ?? []);
    $thongBao = 'Đã cập nhật ảnh.';
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest anh: ' . get_class($e) . ' ' . $e->getCode());
}
ob_end_clean();
header('Content-Type: application/json; charset=utf-8');
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao, 'data' => $duLieu,
    'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
