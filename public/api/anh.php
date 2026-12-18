<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/AnhHoSoController.php';

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$phuongThuc = $_SERVER['REQUEST_METHOD'];
$duLieu = null;
$maHttp = 200;
try {
    if ($phuongThuc === 'GET' || $phuongThuc === 'HEAD') {
        $file = docAnhHoSo($_GET['ten'] ?? null) ?? throw new LoiXacThuc('Không tìm thấy ảnh.', 404);
        $mime = array_search(pathinfo($file, PATHINFO_EXTENSION), MIME_ANH_PAWNEST, true);
        header('Content-Type: ' . $mime);
        header('Content-Length: ' . filesize($file));
        if ($phuongThuc === 'GET') {
            readfile($file);
        }
        exit;
    }
    if ($phuongThuc !== 'POST') {
        header('Allow: GET, HEAD, POST');
        throw new LoiXacThuc('Sai phương thức HTTP.', 405);
    }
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
header('Content-Type: application/json; charset=utf-8');
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao, 'data' => $duLieu,
    'csrf_token' => $phuongThuc === 'POST' ? layCsrfToken() : null], JSON_UNESCAPED_UNICODE);
