<?php
// Controller handles role/scope; HTTP adapter handles methods, CSRF and JSON.
declare(strict_types=1);
require_once dirname(__DIR__,2) . '/app/Controllers/DichVuController.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$maHttp=200; $duLieu=null; $tokenCsrf=null;
try {
    $tokenCsrf=layCsrfToken();
    $cacPhuongThuc=['danh-sach-cong-khai'=>'GET','chi-tiet-cong-khai'=>'GET','chi-nhanh-cung-cap'=>'GET','danh-sach'=>'GET','chi-tiet'=>'GET','them'=>'POST','cap-nhat'=>'POST','cap-nhat-trang-thai'=>'POST','theo-chi-nhanh'=>'GET','chi-nhanh-theo-dich-vu'=>'GET','cap-nhat-dich-vu-chi-nhanh'=>'POST'];
    $hanhDong=$_GET['action'] ?? '';
    if (!is_string($hanhDong) || !isset($cacPhuongThuc[$hanhDong])) { throw new LoiDichVu('Không tìm thấy API.',404); }
    if ($_SERVER['REQUEST_METHOD']!==$cacPhuongThuc[$hanhDong]) { header('Allow: '.$cacPhuongThuc[$hanhDong]);throw new LoiDichVu('Sai phương thức HTTP.',405); }
    $noiDung=[];
    if ($cacPhuongThuc[$hanhDong]==='POST') {
        yeuCauVaiTroNhanVien($hanhDong==='cap-nhat-dich-vu-chi-nhanh'?['VT05','VT06']:['VT06']);
        kiemTraCsrf();
        $duLieuDaGiaiMa=json_decode(file_get_contents('php://input'));
        if (!$duLieuDaGiaiMa instanceof stdClass) { throw new LoiDichVu('Body phải là một JSON object.',400); }
        $noiDung=(array)$duLieuDaGiaiMa;
    }
    $duLieu=xuLyDichVu($hanhDong,$_GET,$noiDung);
    $maHttp=$hanhDong==='them'?201:200;
    $thongBao=$cacPhuongThuc[$hanhDong]==='GET'?'Lấy dữ liệu grooming thành công.':'Cập nhật grooming thành công.';
} catch (LoiDichVu|LoiXacThuc $e) {
    $maHttp=$e->getCode();$thongBao=$e->getMessage();
} catch (Throwable $e) {
    $maHttp=500;$thongBao='Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest grooming: '.get_class($e).' '.$e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success'=>$maHttp<400,'message'=>$thongBao,'data'=>$duLieu,'csrf_token'=>$tokenCsrf],JSON_UNESCAPED_UNICODE);
