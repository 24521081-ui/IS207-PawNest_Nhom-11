<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/ThuCungController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$data = null;
$token = null;
$status = 200;
try {
    $token = csrfToken();
    $action = $_GET['action'] ?? '';
    $biDanh = [
        'list' => 'danh-sach',
        'detail' => 'chi-tiet',
        'create' => 'them',
        'update' => 'cap-nhat',
        'delete' => 'xoa',
        'inactive' => 'ngung-hoat-dong',
        'restore' => 'khoi-phuc',
    ];
    $action = is_string($action) ? ($biDanh[$action] ?? $action) : $action;
    $routes = [
        'danh-sach' => ['GET', 'Đã tải danh sách thú cưng.'],
        'chi-tiet' => ['GET', 'Đã tải hồ sơ thú cưng.'],
        'them' => ['POST', 'Đã thêm hồ sơ thú cưng.'],
        'cap-nhat' => ['POST', 'Đã cập nhật hồ sơ thú cưng.'],
        'xoa' => ['POST', 'Đã xóa hoặc ngừng hoạt động hồ sơ thú cưng.'],
        'ngung-hoat-dong' => ['GET', 'Đã tải hồ sơ thú cưng ngừng hoạt động.'],
        'khoi-phuc' => ['POST', 'Đã khôi phục hồ sơ thú cưng.'],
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
        checkCsrf();
        $input = file_get_contents('php://input');
        if ($input !== '') {
            $decoded = json_decode($input);
            if (!$decoded instanceof stdClass) {
                throw new AuthError('Body phải là một JSON object.', 400);
            }
            $body = (array) $decoded;
        }
    }

    $data = xuLyYeuCauThuCung($action, $_GET['id'] ?? null, $body);
    $status = $action === 'them' ? 201 : 200;
} catch (AuthError $e) {
    $status = $e->getCode();
    $message = $e->getMessage();
    $token = csrfToken();
} catch (Throwable $e) {
    $status = 500;
    $message = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest pets: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($status);
echo json_encode(['success' => $status < 400, 'message' => $message,
    'data' => $data, 'csrf_token' => $token], JSON_UNESCAPED_UNICODE);
