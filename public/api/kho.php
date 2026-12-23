<?php
declare(strict_types=1);
require_once dirname(__DIR__,2) . '/app/Controllers/KhoController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$token = layCsrfToken();
$maHttp = 200;
try {
    $phanHe = $_GET['phan_he'] ?? 'ton-kho';
    $hanhDong = $_GET['action'] ?? 'danh-sach';
    $cacTuyen = [
        'ton-kho' => ['kha-nang'=>'GET','danh-sach'=>'GET','chi-tiet'=>'GET'],
        'bien-dong' => ['danh-sach'=>'GET'],
        'nhap-kho' => ['danh-sach'=>'GET','chi-tiet'=>'GET','tra-cuu-sku'=>'GET','tao'=>'POST','cap-nhat'=>'POST','huy'=>'POST','duyet'=>'POST'],
        'kiem-ke' => ['danh-sach'=>'GET','chi-tiet'=>'GET','tao'=>'POST','ghi-ket-qua'=>'POST','duyet'=>'POST','huy'=>'POST','gui-duyet'=>'POST','tu-choi'=>'POST'],
        'hao-hut' => ['danh-sach'=>'GET','chi-tiet'=>'GET','tao'=>'POST','cap-nhat'=>'POST','duyet'=>'POST','tu-choi'=>'POST','huy'=>'POST'],
        'xuat-hang' => ['danh-sach'=>'GET','chi-tiet'=>'GET','ban-giao'=>'POST'],
        'pos' => ['bao-gia'=>'POST','hoan-tat'=>'POST','tao-payos'=>'POST','tao-qr-demo'=>'POST'],
        'thanh-toan-le-tan' => ['danh-muc'=>'GET','phieu-thanh-toan'=>'GET','bao-gia'=>'POST','hoan-tat'=>'POST'],
    ];
    if (!is_string($phanHe) || !is_string($hanhDong) || !isset($cacTuyen[$phanHe][$hanhDong])) throw new LoiXacThuc('Không tìm thấy API.',404);
    $phuongThuc = $cacTuyen[$phanHe][$hanhDong];
    if ($_SERVER['REQUEST_METHOD'] !== $phuongThuc) {
        header('Allow: ' . $phuongThuc);
        throw new LoiXacThuc('Sai phương thức HTTP.',405);
    }
    $noiDung = [];
    if ($phuongThuc === 'POST') {
        kiemTraCsrf();
        $raw = file_get_contents('php://input',false,null,0,262145);
        if (strlen($raw)>262144) throw new LoiXacThuc('Nội dung vượt giới hạn 256 KiB.',400);
        try {
            if (!json_decode($raw,false,32,JSON_THROW_ON_ERROR) instanceof stdClass) throw new LoiXacThuc('Body phải là JSON object.',400);
            $noiDung = json_decode($raw,true,32,JSON_THROW_ON_ERROR);
        } catch (JsonException) { throw new LoiXacThuc('JSON không hợp lệ.',400); }
    }
    $duLieu = xuLyKho($phanHe,$hanhDong,$_GET,$noiDung);
    $maHttp = $hanhDong === 'tao' ? 201 : 200;
    $thongBao = 'Đã xử lý yêu cầu.';
} catch (LoiXacThuc | LoiTonKho | LoiChiNhanh $loi) {
    $maHttp = in_array($loi->getCode(),[400,401,403,404,405,409,503],true) ? $loi->getCode() : 500;
    $thongBao = $maHttp === 500 ? 'Máy chủ không thể xử lý yêu cầu.' : $loi->getMessage();
} catch (Throwable $loi) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest kho: ' . get_class($loi) . ' ' . $loi->getCode());
}
http_response_code($maHttp);
echo json_encode(['success'=>$maHttp<400,'message'=>$thongBao,'data'=>$duLieu,'csrf_token'=>$token],JSON_UNESCAPED_UNICODE);
