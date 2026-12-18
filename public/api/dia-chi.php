<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/DiaChiKhachHangController.php';

require_once dirname(__DIR__, 2) . '/app/Models/KhachHang.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$tokenCsrf = null;
$maHttp = 200;
try {
    $tokenCsrf = layCsrfToken();
    $hanhDong = $_GET['action'] ?? '';
    $cacTuyen = [
        'theo-don' => ['GET', 'Đã tải dữ liệu trong phạm vi nghiệp vụ.'],
        'danh-sach' => ['GET', 'Đã tải danh sách địa chỉ.'],
        'chi-tiet' => ['GET', 'Đã tải địa chỉ.'],
        'them' => ['POST', 'Đã thêm địa chỉ.'],
        'cap-nhat' => ['POST', 'Đã cập nhật địa chỉ.'],
        'xoa' => ['POST', 'Đã xóa địa chỉ.'],
        'dat-mac-dinh' => ['POST', 'Đã đặt địa chỉ mặc định.'],
        'bo-mac-dinh' => ['POST', 'Đã bỏ địa chỉ mặc định.'],
        'goi-y-thanh-toan' => ['GET', 'Đã kiểm tra địa chỉ gợi ý.'],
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
        $duLieuDauVao = file_get_contents('php://input');
        if ($duLieuDauVao !== '') {
            $duLieuDaGiaiMa = json_decode($duLieuDauVao);
            if (!$duLieuDaGiaiMa instanceof stdClass) {
                throw new LoiXacThuc('Body phải là một JSON object.', 400);
            }
            $noiDung = (array) $duLieuDaGiaiMa;
        }
    }

    if ($hanhDong === 'theo-don') {
        $ma = $_GET['id'] ?? null;
        if (!is_string($ma) || !preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $ma)) {
            throw new LoiXacThuc('Mã không hợp lệ.', 400);
        }
        $ketQua = docDiaChiDonDangXuLy($ma) ?? throw new LoiXacThuc('Không tìm thấy trong phạm vi được phép.', 404);
        $duLieu = ['Dia_Chi_Giao_Hang' => $ketQua];
    } else {
        $duLieu = xuLyYeuCauDiaChi($hanhDong, $_GET['id'] ?? null, $noiDung);
    }
    $maHttp = $hanhDong === 'them' ? 201 : 200;
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
    $tokenCsrf = layCsrfToken();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest addresses: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
