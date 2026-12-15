<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/SanPhamController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$tokenCsrf = null;
$maHttp = 200;
try {
    $hanhDong = $_GET['action'] ?? '';
    $cacThongBao = [
        'danh-muc' => 'Đã tải danh mục sản phẩm.',
        'danh-sach' => 'Đã tải danh sách sản phẩm.',
        'chi-tiet' => 'Đã tải chi tiết sản phẩm.',
    ];
    if (!is_string($hanhDong) || !isset($cacThongBao[$hanhDong])) {
        throw new LoiXacThuc('Không tìm thấy API.', 404);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        header('Allow: GET');
        throw new LoiXacThuc('Sai phương thức HTTP.', 405);
    }

    // P.api cập nhật token từ envelope thành công, kể cả với request GET công khai.
    $tokenCsrf = layCsrfToken();
    $duLieu = xuLyYeuCauDanhMucSanPham($hanhDong, $_GET);
    $thongBao = $cacThongBao[$hanhDong];
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest products: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
