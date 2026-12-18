<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/GioHangController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$maHttp = 200;
try {
    $hanhDong = $_GET['action'] ?? '';
    $cacTuyen = [
        'danh-sach' => ['GET', 'Đã tải giỏ hàng.'],
        'them' => ['POST', 'Đã thêm sản phẩm vào giỏ.'],
        'cap-nhat' => ['POST', 'Đã cập nhật dòng giỏ hàng.'],
        'xoa' => ['POST', 'Đã xóa dòng giỏ hàng.'],
        'tam-tinh' => ['POST', 'Đã tính tiền các dòng được chọn.'],
        'mua-ngay' => ['POST', 'Đã chọn chi nhánh cho Mua ngay.'],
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
        kiemTraCsrf();
        $json = json_decode(file_get_contents('php://input'));
        if (!$json instanceof stdClass) {
            throw new LoiXacThuc('Body phải là JSON object.', 400);
        }
        $noiDung = (array) $json;
    }
    $duLieu = xuLyGioHang($hanhDong, $noiDung, $hanhDong === 'mua-ngay' ? dinhViGiaoHang() : null);
} catch (LoiXacThuc | LoiTonKho $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest gio-hang: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao, 'data' => $duLieu,
    'csrf_token' => layCsrfToken()], JSON_UNESCAPED_UNICODE);
