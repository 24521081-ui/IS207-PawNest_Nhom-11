<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/KhachHangController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$tokenCsrf = null;
$maHttp = 200;
try {
    $tokenCsrf = layCsrfToken();
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        kiemTraCsrf();
    }
    $hanhDong = $_GET['action'] ?? '';
    $cacTuyen = [
        'tra-cuu-sdt' => ['GET', 'Đã tra cứu số điện thoại.'],
        'danh-sach' => ['GET', 'Đã tải danh sách khách hàng.'],
        'danh-ba-le-tan' => ['GET', 'Đã tải danh bạ chi nhánh.'],
        'ho-so-le-tan' => ['GET', 'Đã tải hồ sơ.'],
        'lich-su-thu-cung-le-tan' => ['GET', 'Đã tải lịch sử thú cưng.'],
        'lich-su-mua-le-tan' => ['GET', 'Đã tải lịch sử mua hàng.'],
        'lich-hen-le-tan' => ['GET', 'Đã tải lịch hẹn của khách hàng.'],
        'don-hang-le-tan' => ['GET', 'Đã tải đơn hàng của khách hàng.'],
        'chi-tiet' => ['GET', 'Đã tải thông tin khách hàng.'],
        'them' => ['POST', 'Đã tạo hồ sơ khách hàng.'],
        'cap-nhat' => ['POST', 'Đã cập nhật hồ sơ khách hàng.'],
        'cap-nhat-trang-thai' => ['POST', 'Đã cập nhật trạng thái tài khoản khách hàng.'],
    ];
    if (!is_string($hanhDong) || !isset($cacTuyen[$hanhDong])) {
        throw new LoiXacThuc('Không tìm thấy API.', 404);
    }
    [$phuongThuc, $thongBao] = $cacTuyen[$hanhDong];
    if ($_SERVER['REQUEST_METHOD'] !== $phuongThuc) {
        header('Allow: ' . $phuongThuc);
        throw new LoiXacThuc('Sai phương thức HTTP.', 405);
    }
    $noiDung = [];
    if ($phuongThuc === 'POST') {
        $duLieuDaGiaiMa = json_decode(file_get_contents('php://input'));
        if (!$duLieuDaGiaiMa instanceof stdClass) {
            throw new LoiXacThuc('Body phải là một JSON object.', 400);
        }
        $noiDung = (array) $duLieuDaGiaiMa;
    }
    $duLieu = xuLyYeuCauKhachHang($hanhDong, $_GET, $noiDung);
    $maHttp = $hanhDong === 'them' ? 201 : 200;
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
    $tokenCsrf = layCsrfToken();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest customers: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
