<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/QuanTriSanPhamController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$data = null;
$token = null;
$status = 200;
try {
    $token = csrfToken();
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        checkCsrf();
    }
    $action = $_GET['action'] ?? '';
    $biDanh = [
        'categories' => 'danh-muc',
        'category-detail' => 'chi-tiet-danh-muc',
        'list' => 'danh-sach',
        'detail' => 'chi-tiet',
        'sku-detail' => 'chi-tiet-sku',
        'create-category' => 'them-danh-muc',
        'update-category' => 'cap-nhat-danh-muc',
        'delete-category' => 'xoa-danh-muc',
        'create-product' => 'them-san-pham',
        'update-product' => 'cap-nhat-san-pham',
        'delete-product' => 'xoa-san-pham',
        'deactivate-product' => 'ngung-hoat-dong-san-pham',
        'restore-product' => 'khoi-phuc-san-pham',
        'create-sku' => 'them-sku',
        'update-sku' => 'cap-nhat-sku',
        'delete-sku' => 'xoa-sku',
        'deactivate-sku' => 'ngung-hoat-dong-sku',
        'restore-sku' => 'khoi-phuc-sku',
    ];
    $action = is_string($action) ? ($biDanh[$action] ?? $action) : $action;
    $routes = [
        'danh-muc' => ['GET', 'Đã tải danh mục quản trị.'],
        'chi-tiet-danh-muc' => ['GET', 'Đã tải chi tiết danh mục.'],
        'danh-sach' => ['GET', 'Đã tải danh sách sản phẩm quản trị.'],
        'chi-tiet' => ['GET', 'Đã tải chi tiết sản phẩm.'],
        'chi-tiet-sku' => ['GET', 'Đã tải chi tiết SKU.'],
        'them-danh-muc' => ['POST', 'Đã tạo danh mục.'],
        'cap-nhat-danh-muc' => ['POST', 'Đã cập nhật danh mục.'],
        'xoa-danh-muc' => ['POST', 'Đã xóa danh mục.'],
        'them-san-pham' => ['POST', 'Đã tạo sản phẩm.'],
        'cap-nhat-san-pham' => ['POST', 'Đã cập nhật sản phẩm.'],
        'xoa-san-pham' => ['POST', 'Đã xử lý xóa sản phẩm.'],
        'ngung-hoat-dong-san-pham' => ['POST', 'Sản phẩm đã ngừng hoạt động.'],
        'khoi-phuc-san-pham' => ['POST', 'Đã khôi phục sản phẩm.'],
        'them-sku' => ['POST', 'Đã tạo SKU.'],
        'cap-nhat-sku' => ['POST', 'Đã cập nhật SKU.'],
        'xoa-sku' => ['POST', 'Đã xử lý xóa SKU.'],
        'ngung-hoat-dong-sku' => ['POST', 'SKU đã ngừng hoạt động.'],
        'khoi-phuc-sku' => ['POST', 'Đã khôi phục SKU.'],
    ];
    if (!is_string($action) || !isset($routes[$action])) {
        throw new AuthError('Không tìm thấy API.', 404);
    }
    [$method, $message] = $routes[$action];
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        header('Allow: ' . $method);
        throw new AuthError('Sai phương thức HTTP.', 405);
    }
    $body = [];
    if ($method === 'POST') {
        $decoded = json_decode(file_get_contents('php://input'));
        if (!$decoded instanceof stdClass) {
            throw new AuthError('Body phải là một JSON object.', 400);
        }
        $body = (array) $decoded;
    }
    $data = xuLyYeuCauQuanTriSanPham($action, $_GET, $body);
    $status = str_starts_with($action, 'them-') ? 201 : 200;
} catch (AuthError $e) {
    $status = $e->getCode();
    $message = $e->getMessage();
    $token = csrfToken();
} catch (Throwable $e) {
    $status = 500;
    $message = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest product-admin: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($status);
echo json_encode(['success' => $status < 400, 'message' => $message,
    'data' => $data, 'csrf_token' => $token], JSON_UNESCAPED_UNICODE);
