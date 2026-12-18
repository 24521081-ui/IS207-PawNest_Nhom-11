<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/ThuCungController.php';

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
        'theo-phan-cong' => ['GET', 'Đã tải dữ liệu trong phạm vi nghiệp vụ.'],
        'danh-sach' => ['GET', 'Đã tải danh sách thú cưng.'],
        'chi-tiet' => ['GET', 'Đã tải hồ sơ thú cưng.'],
        'them' => ['POST', 'Đã thêm hồ sơ thú cưng.'],
        'cap-nhat' => ['POST', 'Đã cập nhật hồ sơ thú cưng.'],
        'xoa' => ['POST', 'Đã xóa hoặc ngừng hoạt động hồ sơ thú cưng.'],
        'ngung-hoat-dong' => ['GET', 'Đã tải hồ sơ thú cưng ngừng hoạt động.'],
        'khoi-phuc' => ['POST', 'Đã khôi phục hồ sơ thú cưng.'],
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

    if ($hanhDong === 'theo-phan-cong') {
        $ma = $_GET['id'] ?? null;
        if (!is_string($ma) || !preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $ma)) {
            throw new LoiXacThuc('Mã không hợp lệ.', 400);
        }
        $ketQua = docThuCungTheoPhanCong($ma) ?? throw new LoiXacThuc('Không tìm thấy trong phạm vi được phép.', 404);
        $duLieu = $ketQua;
    } else {
        $duLieu = xuLyYeuCauThuCung($hanhDong, $_GET['id'] ?? null, $noiDung);
    }
    $maHttp = $hanhDong === 'them' ? 201 : 200;
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
    $tokenCsrf = layCsrfToken();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest pets: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
