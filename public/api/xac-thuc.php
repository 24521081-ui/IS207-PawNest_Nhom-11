<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/XacThucController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$tokenCsrf = null;
$maHttp = 200;
try {
    $tokenCsrf = layCsrfToken();
    $hanhDong = $_GET['action'] ?? '';
    $cacPhuongThuc = [
        'thong-tin-ca-nhan' => 'GET',
        'dang-ky' => 'POST',
        'dang-nhap' => 'POST',
        'dang-xuat' => 'POST',
        'quen-mat-khau' => 'POST',
        'dat-lai-mat-khau' => 'POST',
        'cap-nhat-ho-so' => 'POST',
        'doi-mat-khau' => 'POST',
    ];
    if (!is_string($hanhDong) || !isset($cacPhuongThuc[$hanhDong])) {
        throw new LoiXacThuc('Không tìm thấy API.', 404);
    }
    if ($cacPhuongThuc[$hanhDong] !== $_SERVER['REQUEST_METHOD']) {
        header('Allow: ' . $cacPhuongThuc[$hanhDong]);
        throw new LoiXacThuc('Sai phương thức HTTP.', 405);
    }
    if ($hanhDong !== 'thong-tin-ca-nhan') {
        kiemTraCsrf();
    }
    if (in_array($hanhDong, ['dang-ky', 'dang-nhap', 'quen-mat-khau', 'dat-lai-mat-khau', 'cap-nhat-ho-so', 'doi-mat-khau'], true)) {
        $noiDung = json_decode(file_get_contents('php://input'));
        if (!$noiDung instanceof stdClass) {
            throw new LoiXacThuc('Body phải là một JSON object.', 400);
        }
    }
    switch ($hanhDong) {
        case 'quen-mat-khau':
            yeuCauDatLaiMatKhau((array) $noiDung);
            $thongBao = 'Nếu tài khoản đủ điều kiện, bạn sẽ nhận được email hướng dẫn đặt lại mật khẩu.';
            break;
        case 'dat-lai-mat-khau':
            datLaiMatKhauBangToken((array) $noiDung);
            $thongBao = 'Đã đặt lại mật khẩu. Vui lòng đăng nhập lại.';
            break;
        case 'thong-tin-ca-nhan':
            $duLieu = yeuCauDangNhap();
            $thongBao = 'Đã xác thực.';
            break;
        case 'cap-nhat-ho-so':
            $duLieu = capNhatHoSoCaNhan((array) $noiDung);
            $thongBao = 'Đã cập nhật thông tin cá nhân.';
            break;
        case 'doi-mat-khau':
            doiMatKhauCaNhan((array) $noiDung);
            ketThucPhienXacThuc();
            $tokenCsrf = null;
            $thongBao = 'Đã đổi mật khẩu. Vui lòng đăng nhập lại.';
            break;
        case 'dang-ky':
            $duLieu = dangKyTaiKhoan((array) $noiDung);
            $thongBao = 'Đăng ký thành công. Vui lòng đăng nhập.';
            $maHttp = 201;
            break;
        case 'dang-nhap':
            $duLieu = dangNhapTaiKhoan((array) $noiDung);
            $tokenCsrf = layCsrfToken();
            $thongBao = 'Đăng nhập thành công.';
            break;
        case 'dang-xuat':
            yeuCauDangNhap();
            ketThucPhienXacThuc();
            $tokenCsrf = null;
            $thongBao = 'Đã đăng xuất.';
            break;
    }
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
    $tokenCsrf = layCsrfToken();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest auth: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
