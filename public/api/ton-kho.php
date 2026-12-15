<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/TonKhoController.php';
require_once dirname(__DIR__, 2) . '/app/Core/XacThuc.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$tokenCsrf = null;
$maHttp = 200;
try {
    $tokenCsrf = layCsrfToken();
    // Giữ envelope/session hiện hành; GET công khai không kiểm CSRF hoặc role.
    session_write_close();
    $hanhDong = $_GET['action'] ?? '';
    if (!is_string($hanhDong) || !in_array($hanhDong, ['theo-sku', 'kha-dung', 'kiem-tra-so-luong', 'nhieu-sku'], true)) {
        throw new LoiTonKho('Không tìm thấy API.', 404);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        header('Allow: GET');
        throw new LoiTonKho('Sai phương thức HTTP.', 405);
    }
    $duLieu = xuLyTonKho($hanhDong, $_GET);
    $thongBao = $hanhDong === 'kiem-tra-so-luong' ? 'Kiểm tra tồn kho thành công.' : 'Lấy tồn kho thành công.';
} catch (LoiTonKho $e) {
    $maHttp = $e->getCode();
    $thongBao = $maHttp === 500 ? 'Máy chủ không thể xử lý yêu cầu.' : $e->getMessage();
    if ($maHttp === 500) {
        error_log('PawNest ton-kho: integrity error');
    }
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest ton-kho: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
