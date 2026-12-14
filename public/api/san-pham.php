<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/SanPhamController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$data = null;
$token = null;
$status = 200;
try {
    $action = $_GET['action'] ?? '';
    $biDanh = [
        'categories' => 'danh-muc',
        'list' => 'danh-sach',
        'detail' => 'chi-tiet',
    ];
    $action = is_string($action) ? ($biDanh[$action] ?? $action) : $action;
    $messages = [
        'danh-muc' => 'Đã tải danh mục sản phẩm.',
        'danh-sach' => 'Đã tải danh sách sản phẩm.',
        'chi-tiet' => 'Đã tải chi tiết sản phẩm.',
    ];
    if (!is_string($action) || !isset($messages[$action])) {
        throw new AuthError('Không tìm thấy API.', 404);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        header('Allow: GET');
        throw new AuthError('Sai phương thức HTTP.', 405);
    }

    // P.api cập nhật token từ envelope thành công, kể cả với request GET công khai.
    $token = csrfToken();
    $data = xuLyYeuCauCatalog($action, $_GET);
    $message = $messages[$action];
} catch (AuthError $e) {
    $status = $e->getCode();
    $message = $e->getMessage();
} catch (Throwable $e) {
    $status = 500;
    $message = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest products: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($status);
echo json_encode(['success' => $status < 400, 'message' => $message,
    'data' => $data, 'csrf_token' => $token], JSON_UNESCAPED_UNICODE);
