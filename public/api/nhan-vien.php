<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/NhanVienController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$tokenCsrf = null;
$maHttp = 200;
try {
    $tokenCsrf = layCsrfToken();
    $hanhDong = $_GET['action'] ?? '';
    $cacTuyen = [
        'danh-sach' => ['GET', 'Đã tải danh sách nhân viên.'],
        'chi-tiet' => ['GET', 'Đã tải hồ sơ nhân viên.'],
        'them' => ['POST', 'Đã tạo tài khoản và hồ sơ nhân viên.'],
        'cap-nhat-tai-khoan' => ['POST', 'Đã cập nhật tài khoản nhân viên.'],
        'cap-nhat-ho-so' => ['POST', 'Đã cập nhật hồ sơ nhân viên.'],
        'doi-vai-tro' => ['POST', 'Đã cập nhật vai trò.'],
        'cap-nhat-trang-thai' => ['POST', 'Đã cập nhật trạng thái tài khoản.'],
        'chuyen-chi-nhanh' => ['POST', 'Đã chuyển chi nhánh của nhân viên.'],
        'thay-quan-ly' => ['POST', 'Đã thay thế quản lý chi nhánh.'],
        'nghi-viec' => ['POST', 'Đã ghi nhận nhân viên nghỉ việc.'],
        'quay-lai-lam-viec' => ['POST', 'Đã khôi phục hồ sơ và tài khoản nhân viên.'],
        'cap-nhat-luong' => ['POST', 'Đã cập nhật lương cơ bản.'],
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
        $duLieuDaGiaiMa = json_decode(file_get_contents('php://input'));
        if (!$duLieuDaGiaiMa instanceof stdClass) {
            throw new LoiXacThuc('Body phải là một JSON object.', 400);
        }
        $noiDung = (array) $duLieuDaGiaiMa;
    }
    $duLieu = xuLyYeuCauNhanVien($hanhDong, $_GET, $noiDung);
    $maHttp = $hanhDong === 'them' ? 201 : 200;
    if ($hanhDong === 'them' && is_array($duLieu)) {
        if (($duLieu['delivery_status'] ?? '') === 'not_sent') {
            $chiTietLoiMail = $duLieu['delivery_error'] ?? 'Chưa gửi được thư thiết lập mật khẩu.';
            $thongBao = isset($duLieu['initial_password'])
                ? 'Đã tạo tài khoản và cấp mật khẩu một lần, nhưng chưa gửi được email: ' . $chiTietLoiMail . ' Có thể dùng Quên mật khẩu để gửi lại khi SMTP sẵn sàng.'
                : 'Đã tạo tài khoản và hồ sơ nhân viên, nhưng chưa gửi được email: ' . $chiTietLoiMail . ' Có thể dùng Quên mật khẩu để gửi lại khi SMTP sẵn sàng.';
        } elseif (($duLieu['delivery_status'] ?? '') === 'shown_and_sent') {
            $thongBao = 'Đã tạo tài khoản, cấp mật khẩu một lần và gửi email thiết lập mật khẩu.';
        }
    }
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
    $tokenCsrf = layCsrfToken();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest staff: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
