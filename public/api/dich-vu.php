<?php
// Controller handles role/scope; HTTP adapter handles methods, CSRF and JSON.
declare(strict_types=1);
require_once dirname(__DIR__,2) . '/app/Controllers/DichVuController.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$status=200; $data=null; $token=null;
try {
    $token=csrfToken();
    $methods=['danh-sach-cong-khai'=>'GET','chi-tiet-cong-khai'=>'GET','chi-nhanh-cung-cap'=>'GET','danh-sach'=>'GET','chi-tiet'=>'GET','them'=>'POST','cap-nhat'=>'POST','cap-nhat-trang-thai'=>'POST','theo-chi-nhanh'=>'GET','chi-nhanh-theo-dich-vu'=>'GET','cap-nhat-dich-vu-chi-nhanh'=>'POST'];
    $action=$_GET['action'] ?? '';
    if (!is_string($action) || !isset($methods[$action])) { throw new DichVuException('Không tìm thấy API.',404); }
    if ($_SERVER['REQUEST_METHOD']!==$methods[$action]) { header('Allow: '.$methods[$action]);throw new DichVuException('Sai phương thức HTTP.',405); }
    $body=[];
    if ($methods[$action]==='POST') {
        yeuCauVaiTroNhanVien($action==='cap-nhat-dich-vu-chi-nhanh'?['VT05','VT06']:['VT06']);
        checkCsrf();
        $decoded=json_decode(file_get_contents('php://input'));
        if (!$decoded instanceof stdClass) { throw new DichVuException('Body phải là một JSON object.',400); }
        $body=(array)$decoded;
    }
    $data=xuLyDichVu($action,$_GET,$body);
    $status=$action==='them'?201:200;
    $message=$methods[$action]==='GET'?'Lấy dữ liệu grooming thành công.':'Cập nhật grooming thành công.';
} catch (DichVuException|AuthError $e) {
    $status=$e->getCode();$message=$e->getMessage();
} catch (Throwable $e) {
    $status=500;$message='Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest grooming: '.get_class($e).' '.$e->getCode());
}
http_response_code($status);
echo json_encode(['success'=>$status<400,'message'=>$message,'data'=>$data,'csrf_token'=>$token],JSON_UNESCAPED_UNICODE);
