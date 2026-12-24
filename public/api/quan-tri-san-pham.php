<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/QuanTriSanPhamController.php';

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
        'nha-cung-cap' => ['GET', 'Đã tải danh sách nhà cung cấp.'],
        'danh-muc' => ['GET', 'Đã tải danh mục quản trị.'],
        'chi-tiet-danh-muc' => ['GET', 'Đã tải chi tiết danh mục.'],
        'danh-sach' => ['GET', 'Đã tải danh sách sản phẩm quản trị.'],
        'chi-tiet' => ['GET', 'Đã tải chi tiết sản phẩm.'],
        'chi-tiet-sku' => ['GET', 'Đã tải chi tiết SKU.'],
        'them-danh-muc' => ['POST', 'Đã tạo danh mục.'],
        'cap-nhat-danh-muc' => ['POST', 'Đã cập nhật danh mục.'],
        'xoa-danh-muc' => ['POST', 'Đã xóa danh mục.'],
        'them-san-pham' => ['POST', 'Đã tạo sản phẩm.'],
        'cap-nhat-san-pham' => ['POST', 'Đã cập nhật sản phẩm.'],
        'xoa-san-pham' => ['POST', 'Đã xử lý xóa sản phẩm.'],
        'ngung-hoat-dong-san-pham' => ['POST', 'Sản phẩm đã ngừng hoạt động.'],
        'khoi-phuc-san-pham' => ['POST', 'Đã khôi phục sản phẩm.'],
        'them-sku' => ['POST', 'Đã tạo SKU.'],
        'cap-nhat-sku' => ['POST', 'Đã cập nhật SKU.'],
        'xoa-sku' => ['POST', 'Đã xử lý xóa SKU.'],
        'ngung-hoat-dong-sku' => ['POST', 'SKU đã ngừng hoạt động.'],
        'khoi-phuc-sku' => ['POST', 'Đã khôi phục SKU.'],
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
    $duLieu = xuLyYeuCauQuanTriSanPham($hanhDong, $_GET, $noiDung);
    $maHttp = str_starts_with($hanhDong, 'them-') ? 201 : 200;
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
    $tokenCsrf = layCsrfToken();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest product-admin: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
