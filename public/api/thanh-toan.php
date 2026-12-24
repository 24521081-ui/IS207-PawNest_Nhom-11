<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/ThanhToanDonHangController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$hanhDong = $_GET['action'] ?? '';
$webhook = $hanhDong === 'webhook-payos';
$duLieu = null;
$maHttp = 200;
try {
    $phuongThuc = match ($hanhDong) {
        'cau-hinh' => 'GET',
        'mo-lien-ket', 'kiem-tra', 'khach-xac-nhan-demo', 'xac-nhan-demo', 'xac-nhan-hoan-demo', 'webhook-payos' => 'POST',
        default => throw new LoiXacThuc('Không tìm thấy API.', 404),
    };
    if ($_SERVER['REQUEST_METHOD'] !== $phuongThuc) {
        header('Allow: ' . $phuongThuc);
        throw new LoiXacThuc('Phương thức HTTP không hợp lệ.', 405);
    }
    if ($webhook) throw new LoiXacThuc('Kênh webhook payOS đã ngừng. Giao dịch cũ cần đối soát riêng.',410);
    if ($hanhDong === 'xac-nhan-hoan-demo') {
        kiemTraCsrf(); $actor=yeuCauVaiTroNhanVien(['VT05','VT06']);
        $body=json_decode(file_get_contents('php://input'));
        if (!$body instanceof stdClass || get_object_vars($body)!==[]) throw new LoiXacThuc('Body phải rỗng.',400);
        $duLieu=xacNhanHoanDemo(database(),$actor,docMaDanhMucHoacSanPham($_GET['id'] ?? null,'id'));
    } elseif ($hanhDong === 'xac-nhan-demo') {
        kiemTraCsrf();
        $actor = yeuCauVaiTroNhanVien(['VT02','VT05','VT06']);
        $body = json_decode(file_get_contents('php://input'));
        if (!$body instanceof stdClass || get_object_vars($body) !== []) throw new LoiXacThuc('Body phải là object rỗng.',400);
        $duLieu = xuLyThanhToanDemo(database(),docMaDanhMucHoacSanPham($_GET['id'] ?? null,'id'),$actor,true);
    } elseif ($hanhDong === 'khach-xac-nhan-demo') {
        kiemTraCsrf();
        $khach = danhTinhKhachMuaHang();
        if (!choPhepThanhToanDemo()) {
            throw new LoiXacThuc('Thanh toán trực tuyến hiện chưa khả dụng.', 403);
        }
        $body = json_decode(file_get_contents('php://input'));
        if (!$body instanceof stdClass || get_object_vars($body) !== []) throw new LoiXacThuc('Body phải là object rỗng.',400);
        $duLieu = xuLyThanhToanDemo(database(),docMaDanhMucHoacSanPham($_GET['id'] ?? null,'id'),$khach,true,true);
    } else {
        $khach = danhTinhKhachMuaHang();
        if ($hanhDong === 'cau-hinh') $duLieu = ['payos'=>false,'demo'=>duLieuDemoChoPhep($khach['Ma_KH']),'tu_xac_nhan'=>choPhepThanhToanDemo()];
        else {
            kiemTraCsrf();
            $duLieu = xuLyThanhToanDemo(database(),docMaDanhMucHoacSanPham($_GET['id'] ?? null,'id'),$khach);
        }
    }
    $thongBao = $hanhDong === 'khach-xac-nhan-demo'
        ? 'Thanh toán thành công. Đơn hàng đang chờ chi nhánh xử lý.'
        : 'Đã xử lý yêu cầu thanh toán.';
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ chưa xử lý được yêu cầu thanh toán.';
    error_log('PawNest thanh-toan: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $webhook ? null : layCsrfToken()], JSON_UNESCAPED_UNICODE);
