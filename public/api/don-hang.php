<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/DonHangController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$maHttp = 200;
try {
    $hanhDong = $_GET['action'] ?? '';
    $cacTuyen = [
        'danh-sach' => ['GET', 'Đã tải danh sách đơn.'],
        'chi-tiet' => ['GET', 'Đã tải đơn hàng.'],
        'danh-sach-van-hanh' => ['GET', 'Đã tải đơn hàng vận hành.'],
        'chi-tiet-van-hanh' => ['GET', 'Đã tải đơn hàng vận hành.'],
        'dat-don' => ['POST', 'Đã xử lý yêu cầu theo từng chi nhánh.'],
        'huy-don' => ['POST', 'Đã hủy đơn.'],
        'yeu-cau-tra-hang' => ['POST', 'Đã gửi yêu cầu trả hàng.'],
        'duyet-tra-hang' => ['POST', 'Đã duyệt yêu cầu trả hàng.'],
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
        $raw = file_get_contents('php://input');
        if (!json_decode($raw) instanceof stdClass) {
            throw new LoiXacThuc('Body phải là JSON object.', 400);
        }
        $noiDung = json_decode($raw, true);
    }
    $duLieu = xuLyDonHang($hanhDong, $_GET, $noiDung);
    $maHttp = $hanhDong === 'yeu-cau-tra-hang' ? 201 : 200;
} catch (LoiXacThuc | LoiTonKho $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest don-hang: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao, 'data' => $duLieu,
    'csrf_token' => layCsrfToken()], JSON_UNESCAPED_UNICODE);
