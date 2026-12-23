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
        'danh-sach-phieu-ban-hang' => ['GET', 'Đã tải danh sách điều kiện xem phiếu.'],
        'chi-tiet-phieu-ban-hang' => ['GET', 'Đã tải phiếu bán hàng nội bộ.'],
        'dieu-kien-phieu-ban-hang' => ['GET', 'Đã kiểm tra điều kiện xem phiếu.'],
        'danh-sach' => ['GET', 'Đã tải danh sách đơn.'],
        'danh-sach-le-tan' => ['GET', 'Đã tải đơn hàng của chi nhánh.'],
        'chi-tiet-le-tan' => ['GET', 'Đã tải chi tiết đơn hàng của chi nhánh.'],
        'chi-tiet' => ['GET', 'Đã tải đơn hàng.'],
        'phuong-thuc-giao' => ['GET', 'Đã tải phương thức giao hàng.'],
        'bao-gia' => ['POST', 'Đã tính báo giá theo từng chi nhánh.'],
        'van-hanh-danh-sach' => ['GET', 'Đã tải đơn tại chi nhánh.'],
        'van-hanh-chi-tiet' => ['GET', 'Đã tải chi tiết đơn tại chi nhánh.'],
        'van-hanh-huy' => ['POST', 'Đã hủy đơn.'],
        'tiep-nhan' => ['POST', 'Đã tiếp nhận đơn.'],
        'danh-sach-van-hanh' => ['GET', 'Đã tải đơn hàng vận hành.'],
        'chi-tiet-van-hanh' => ['GET', 'Đã tải đơn hàng vận hành.'],
        'dat-don' => ['POST', 'Đã xử lý yêu cầu theo từng chi nhánh.'],
        'huy-don' => ['POST', 'Đã hủy đơn.'],
        'yeu-cau-tra-hang' => ['POST', 'Đã gửi yêu cầu trả hàng.'],
        'van-hanh-tra-cuu-tra-hang-khach-le' => ['GET', 'Đã tra cứu đơn POS khách lẻ.'],
        'van-hanh-yeu-cau-tra-hang-khach-le' => ['POST', 'Đã gửi yêu cầu trả hàng POS khách lẻ.'],
        'duyet-tra-hang' => ['POST', 'Đã duyệt yêu cầu trả hàng.'],
        'dieu-kien-tra-hang' => ['GET', 'Đã kiểm tra điều kiện trả hàng.'],
        'danh-sach-tra-hang' => ['GET', 'Đã tải yêu cầu trả hàng.'],
        'chi-tiet-tra-hang' => ['GET', 'Đã tải chi tiết trả hàng.'],
        'van-hanh-danh-sach-tra-hang' => ['GET', 'Đã tải yêu cầu trong phạm vi.'],
        'van-hanh-chi-tiet-tra-hang' => ['GET', 'Đã tải chi tiết trong phạm vi.'],
        'rut-tra-hang' => ['POST', 'Đã rút yêu cầu trả hàng.'],
        'tu-choi-tra-hang' => ['POST', 'Đã từ chối yêu cầu trả hàng.'],
        'nhan-tra-hang' => ['POST', 'Đã ghi nhận hàng trả.'],
        'ghi-nhan-hoan-tien' => ['POST', 'Đã xử lý nghĩa vụ hoàn tiền.'],
        'xac-nhan-hoan-tien' => ['POST', 'Đã xác nhận hoàn tiền mô phỏng.'],
        'hoan-tat-tra-hang' => ['POST', 'Đã kiểm tra hoàn tất trả hàng.'],
        'giao-hang-danh-sach' => ['GET', 'Đã tải danh sách giao hàng.'],
        'giao-hang-chi-tiet' => ['GET', 'Đã tải thông tin giao hàng.'],
        'xac-nhan-giao-hang' => ['POST', 'Đã xác nhận khách nhận đủ hàng.'],
        'giao-that-bai' => ['POST', 'Chưa mở ghi giao thất bại.'],
        'giao-lai' => ['POST', 'Chưa mở giao lại.'],
        'chuyen-hang-hoan-ve' => ['POST', 'Chưa mở xử lý hàng hoàn về.'],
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
    $maHttp = in_array($hanhDong, ['yeu-cau-tra-hang','van-hanh-yeu-cau-tra-hang-khach-le'], true) && empty($duLieu['co_lap_lai']) ? 201 : 200;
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
