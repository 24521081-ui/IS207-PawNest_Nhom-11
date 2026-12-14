<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/XacThucController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$data = null;
$token = null;
$status = 200;
try {
    $token = csrfToken();
    $action = $_GET['action'] ?? '';
    $biDanh = [
        'me' => 'thong-tin-ca-nhan',
        'register' => 'dang-ky',
        'login' => 'dang-nhap',
        'logout' => 'dang-xuat',
        'forgot-password' => 'quen-mat-khau',
        'reset-password' => 'dat-lai-mat-khau',
        'update-profile' => 'cap-nhat-ho-so',
        'change-password' => 'doi-mat-khau',
    ];
    $action = is_string($action) ? ($biDanh[$action] ?? $action) : $action;
    $methods = [
        'thong-tin-ca-nhan' => 'GET',
        'dang-ky' => 'POST',
        'dang-nhap' => 'POST',
        'dang-xuat' => 'POST',
        'quen-mat-khau' => 'POST',
        'dat-lai-mat-khau' => 'POST',
        'cap-nhat-ho-so' => 'POST',
        'doi-mat-khau' => 'POST',
    ];
    if (!is_string($action) || !isset($methods[$action])) {
        throw new AuthError('Không tìm thấy API.', 404);
    }
    if ($methods[$action] !== $_SERVER['REQUEST_METHOD']) {
        header('Allow: ' . $methods[$action]);
        throw new AuthError('Sai phương thức HTTP.', 405);
    }
    if ($action !== 'thong-tin-ca-nhan') {
        checkCsrf();
    }
    if (in_array($action, ['dang-ky', 'dang-nhap', 'quen-mat-khau', 'dat-lai-mat-khau', 'cap-nhat-ho-so', 'doi-mat-khau'], true)) {
        $body = json_decode(file_get_contents('php://input'));
        if (!$body instanceof stdClass) {
            throw new AuthError('Body phải là một JSON object.', 400);
        }
    }
    switch ($action) {
        case 'quen-mat-khau':
            yeuCauDatLaiMatKhau((array) $body);
            $message = 'Nếu tài khoản đủ điều kiện, bạn sẽ nhận được email hướng dẫn đặt lại mật khẩu.';
            break;
        case 'dat-lai-mat-khau':
            datLaiMatKhauBangToken((array) $body);
            $message = 'Đã đặt lại mật khẩu. Vui lòng đăng nhập lại.';
            break;
        case 'thong-tin-ca-nhan':
            $data = requireLogin();
            $message = 'Đã xác thực.';
            break;
        case 'cap-nhat-ho-so':
            $data = capNhatHoSoCaNhan((array) $body);
            $message = 'Đã cập nhật thông tin cá nhân.';
            break;
        case 'doi-mat-khau':
            doiMatKhauCaNhan((array) $body);
            endAuthSession();
            $token = null;
            $message = 'Đã đổi mật khẩu. Vui lòng đăng nhập lại.';
            break;
        case 'dang-ky':
            $data = dangKyTaiKhoan((array) $body);
            $message = 'Đăng ký thành công. Vui lòng đăng nhập.';
            $status = 201;
            break;
        case 'dang-nhap':
            $data = dangNhapTaiKhoan((array) $body);
            $token = csrfToken();
            $message = 'Đăng nhập thành công.';
            break;
        case 'dang-xuat':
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
