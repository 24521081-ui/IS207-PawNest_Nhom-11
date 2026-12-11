<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/AuthController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$data = null;
$token = null;
$status = 200;
try {
    $token = csrfToken();
    $action = $_GET['action'] ?? '';
    $methods = ['me' => 'GET', 'register' => 'POST', 'login' => 'POST', 'logout' => 'POST',
        'forgot-password' => 'POST', 'reset-password' => 'POST'];
    if (!is_string($action) || !isset($methods[$action])) {
        throw new AuthError('Không tìm thấy API.', 404);
    }
    if ($methods[$action] !== $_SERVER['REQUEST_METHOD']) {
        header('Allow: ' . $methods[$action]);
        throw new AuthError('Sai phương thức HTTP.', 405);
    }
    if ($action !== 'me') {
        checkCsrf();
    }
    if (in_array($action, ['register', 'login', 'forgot-password', 'reset-password'], true)) {
        $body = json_decode(file_get_contents('php://input'));
        if (!$body instanceof stdClass) {
            throw new AuthError('Body phải là một JSON object.', 400);
        }
    }
    switch ($action) {
        case 'forgot-password':
            requestPasswordReset((array) $body);
            $message = 'Nếu tài khoản đủ điều kiện, bạn sẽ nhận được email hướng dẫn đặt lại mật khẩu.';
            break;
        case 'reset-password':
            resetPassword((array) $body);
            $message = 'Đã đặt lại mật khẩu. Vui lòng đăng nhập lại.';
            break;
        case 'me':
            $data = requireLogin();
            $message = 'Đã xác thực.';
            break;
        case 'register':
            $data = registerAccount((array) $body);
            $message = 'Đăng ký thành công. Vui lòng đăng nhập.';
            $status = 201;
            break;
        case 'login':
            $data = loginAccount((array) $body);
            $token = csrfToken();
            $message = 'Đăng nhập thành công.';
            break;
        case 'logout':
            requireLogin();
            endAuthSession();
            $token = null;
            $message = 'Đã đăng xuất.';
            break;
    }
} catch (AuthError $e) {
    $status = $e->getCode();
    $message = $e->getMessage();
    $token = csrfToken();
} catch (Throwable $e) {
    $status = 500;
    $message = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest auth: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($status);
echo json_encode(['success' => $status < 400, 'message' => $message,
    'data' => $data, 'csrf_token' => $token], JSON_UNESCAPED_UNICODE);
