<?php
declare(strict_types=1);
require_once dirname(__DIR__, 2) . '/app/Controllers/ChiNhanhController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$tokenCsrf = null;
$maHttp = 200;
try {
    $tokenCsrf = layCsrfToken();
    $hanhDong = $_GET['action'] ?? '';
    $cacPhuongThuc = ['danh-sach' => 'GET', 'danh-sach-hoat-dong' => 'GET', 'chi-tiet' => 'GET', 'chi-tiet-cong-khai' => 'GET',
        'chi-nhanh-cua-toi' => 'GET', 'them' => 'POST', 'cap-nhat' => 'POST', 'kiem-tra-ngung-hoat-dong' => 'GET', 'cap-nhat-trang-thai' => 'POST'];
    if (!is_string($hanhDong) || !isset($cacPhuongThuc[$hanhDong])) {
        throw new LoiXacThuc('Không tìm thấy API.', 404);
    }
    if ($_SERVER['REQUEST_METHOD'] !== $cacPhuongThuc[$hanhDong]) {
        header('Allow: ' . $cacPhuongThuc[$hanhDong]);
        throw new LoiXacThuc('Sai phương thức HTTP.', 405);
    }
    if ($cacPhuongThuc[$hanhDong] === 'POST') {
        yeuCauVaiTroNhanVien($hanhDong === 'cap-nhat' ? ['VT05', 'VT06'] : ['VT06']);
        kiemTraCsrf();
        $noiDung = json_decode(file_get_contents('php://input'));
        if (!$noiDung instanceof stdClass) {
            throw new LoiXacThuc('Body phải là một JSON object.', 400);
        }
        $noiDung = (array) $noiDung;
    }
    switch ($hanhDong) {
        case 'danh-sach':
            $duLieu = layDanhSachChiNhanh($_GET);
            $thongBao = 'Lấy danh sách chi nhánh thành công.';
            break;
        case 'danh-sach-hoat-dong':
            $duLieu = layDanhSachChiNhanhHoatDong($_GET);
            $thongBao = 'Lấy danh sách chi nhánh đang hoạt động thành công.';
            break;
        case 'chi-tiet':
            $duLieu = layChiTietChiNhanh($_GET['ma_cn'] ?? null);
            $thongBao = 'Lấy thông tin chi nhánh thành công.';
            break;
        case 'chi-tiet-cong-khai':
            $duLieu = layChiTietCongKhaiChiNhanh($_GET['ma_cn'] ?? null);
            $thongBao = 'Lấy thông tin chi nhánh thành công.';
            break;
        case 'chi-nhanh-cua-toi':
            $duLieu = layChiNhanhNhanVien();
            $thongBao = 'Lấy chi nhánh được phân công thành công.';
            break;
        case 'them':
            $duLieu = taoChiNhanh($noiDung);
            $thongBao = 'Tạo chi nhánh và kho thành công.';
            $maHttp = 201;
            break;
        case 'cap-nhat':
            $duLieu = suaChiNhanh($noiDung);
            $thongBao = 'Cập nhật chi nhánh thành công.';
            break;
        case 'kiem-tra-ngung-hoat-dong':
            $duLieu = kiemTraNgungChiNhanh($_GET['ma_cn'] ?? null);
            $thongBao = 'Đã kiểm tra điều kiện ngừng hoạt động.';
            break;
        case 'cap-nhat-trang-thai':
            $duLieu = doiTrangThaiChiNhanh($noiDung);
            $thongBao = 'Cập nhật trạng thái chi nhánh thành công.';
            break;
    }
} catch (LoiChiNhanh $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
    $duLieu = $e->data;
} catch (LoiXacThuc $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
    $tokenCsrf = layCsrfToken();
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest chi-nhanh: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
