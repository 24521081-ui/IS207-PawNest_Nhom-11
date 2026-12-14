<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/TonKhoController.php';
require_once dirname(__DIR__, 2) . '/app/Core/Auth.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$data = null;
$token = null;
$status = 200;
try {
    $token = csrfToken();
    // Giữ envelope/session hiện hành; GET công khai không kiểm CSRF hoặc role.
    session_write_close();
    $action = $_GET['action'] ?? '';
    if (!is_string($action) || !in_array($action, ['theo-sku', 'kha-dung', 'kiem-tra-so-luong', 'nhieu-sku'], true)) {
        throw new TonKhoException('Không tìm thấy API.', 404);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        header('Allow: GET');
        throw new TonKhoException('Sai phương thức HTTP.', 405);
    }
    $data = xuLyTonKho($action, $_GET);
    $message = $action === 'kiem-tra-so-luong' ? 'Kiểm tra tồn kho thành công.' : 'Lấy tồn kho thành công.';
} catch (TonKhoException $e) {
    $status = $e->getCode();
    $message = $status === 500 ? 'Máy chủ không thể xử lý yêu cầu.' : $e->getMessage();
    if ($status === 500) {
        error_log('PawNest ton-kho: integrity error');
    }
} catch (Throwable $e) {
    $status = 500;
    $message = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest ton-kho: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($status);
echo json_encode(['success' => $status < 400, 'message' => $message,
    'data' => $data, 'csrf_token' => $token], JSON_UNESCAPED_UNICODE);
