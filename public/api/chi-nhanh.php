<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/ChiNhanhController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$data = null;
$token = null;
$status = 200;
try {
    $token = csrfToken();
    $action = $_GET['action'] ?? '';
    $methods = ['danh-sach' => 'GET', 'danh-sach-hoat-dong' => 'GET', 'chi-tiet' => 'GET', 'chi-tiet-cong-khai' => 'GET',
        'chi-nhanh-cua-toi' => 'GET', 'them' => 'POST', 'cap-nhat' => 'POST', 'kiem-tra-ngung-hoat-dong' => 'GET', 'cap-nhat-trang-thai' => 'POST'];
    if (!is_string($action) || !isset($methods[$action])) {
        throw new AuthError('Không tìm thấy API.', 404);
    }
    if ($_SERVER['REQUEST_METHOD'] !== $methods[$action]) {
        header('Allow: ' . $methods[$action]);
        throw new AuthError('Sai phương thức HTTP.', 405);
    }
    if ($methods[$action] === 'POST') {
        yeuCauVaiTroNhanVien($action === 'cap-nhat' ? ['VT05', 'VT06'] : ['VT06']);
        checkCsrf();
        $body = json_decode(file_get_contents('php://input'));
        if (!$body instanceof stdClass) {
            throw new AuthError('Body phải là một JSON object.', 400);
        }
        $body = (array) $body;
    }
    switch ($action) {
        case 'danh-sach':
            $data = layDanhSachChiNhanh($_GET);
            $message = 'Lấy danh sách chi nhánh thành công.';
            break;
        case 'danh-sach-hoat-dong':
            $data = layDanhSachChiNhanhHoatDong($_GET);
            $message = 'Lấy danh sách chi nhánh đang hoạt động thành công.';
            break;
        case 'chi-tiet':
            $data = layChiTietChiNhanh($_GET['ma_cn'] ?? null);
            $message = 'Lấy thông tin chi nhánh thành công.';
            break;
        case 'chi-tiet-cong-khai':
            $data = layChiTietCongKhaiChiNhanh($_GET['ma_cn'] ?? null);
            $message = 'Lấy thông tin chi nhánh thành công.';
            break;
        case 'chi-nhanh-cua-toi':
            $data = layChiNhanhNhanVien();
            $message = 'Lấy chi nhánh được phân công thành công.';
            break;
        case 'them':
            $data = taoChiNhanh($body);
            $message = 'Tạo chi nhánh và kho thành công.';
            $status = 201;
            break;
        case 'cap-nhat':
            $data = suaChiNhanh($body);
            $message = 'Cập nhật chi nhánh thành công.';
            break;
        case 'kiem-tra-ngung-hoat-dong':
            $data = kiemTraNgungChiNhanh($_GET['ma_cn'] ?? null);
            $message = 'Đã kiểm tra điều kiện ngừng hoạt động.';
            break;
        case 'cap-nhat-trang-thai':
            $data = doiTrangThaiChiNhanh($body);
            $message = 'Cập nhật trạng thái chi nhánh thành công.';
            break;
    }
} catch (ChiNhanhException $e) {
    $status = $e->getCode();
    $message = $e->getMessage();
    $data = $e->data;
} catch (AuthError $e) {
    $status = $e->getCode();
    $message = $e->getMessage();
    $token = csrfToken();
} catch (Throwable $e) {
    $status = 500;
    $message = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest chi-nhanh: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($status);
echo json_encode(['success' => $status < 400, 'message' => $message,
    'data' => $data, 'csrf_token' => $token], JSON_UNESCAPED_UNICODE);
