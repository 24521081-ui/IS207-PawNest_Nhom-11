<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/NhanVienController.php';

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
        'update-account' => 'cap-nhat-tai-khoan',
        'update-profile' => 'cap-nhat-ho-so',
        'set-role' => 'doi-vai-tro',
        'set-status' => 'cap-nhat-trang-thai',
        'transfer' => 'chuyen-chi-nhanh',
    ];
    $action = is_string($action) ? ($biDanh[$action] ?? $action) : $action;
    $routes = [
        'danh-sach' => ['GET', 'Đã tải danh sách nhân viên.'],
        'chi-tiet' => ['GET', 'Đã tải hồ sơ nhân viên.'],
        'them' => ['POST', 'Đã tạo tài khoản và hồ sơ nhân viên.'],
        'cap-nhat-tai-khoan' => ['POST', 'Đã cập nhật tài khoản nhân viên.'],
        'cap-nhat-ho-so' => ['POST', 'Đã cập nhật hồ sơ nhân viên.'],
        'doi-vai-tro' => ['POST', 'Đã cập nhật vai trò.'],
        'cap-nhat-trang-thai' => ['POST', 'Đã cập nhật trạng thái tài khoản.'],
        'chuyen-chi-nhanh' => ['POST', 'Đã chuyển chi nhánh của nhân viên.'],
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
        $decoded = json_decode(file_get_contents('php://input'));
        if (!$decoded instanceof stdClass) {
            throw new AuthError('Body phải là một JSON object.', 400);
        }
        $body = (array) $decoded;
    }
    $data = xuLyYeuCauNhanVien($action, $_GET, $body);
    $status = $action === 'them' ? 201 : 200;
} catch (AuthError $e) {
    $status = $e->getCode();
    $message = $e->getMessage();
    $token = csrfToken();
} catch (Throwable $e) {
    $status = 500;
    $message = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest staff: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($status);
echo json_encode(['success' => $status < 400, 'message' => $message,
    'data' => $data, 'csrf_token' => $token], JSON_UNESCAPED_UNICODE);
