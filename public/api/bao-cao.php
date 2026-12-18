<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/app/Controllers/BaoCaoController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$duLieu = null;
$maHttp = 200;
try {
    $hanhDong = $_GET['action'] ?? '';
    if (!is_string($hanhDong) || !in_array($hanhDong, ['tong-quan-chi-nhanh','tong-quan-he-thong','ban-hang-va-kho'], true)) {
        throw new LoiXacThuc('Không tìm thấy API.', 404);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        header('Allow: GET');
        throw new LoiXacThuc('Sai phương thức HTTP.', 405);
    }
    $duLieu = xuLyBaoCao($hanhDong, $_GET);
    $thongBao = 'Đã tải số liệu bán hàng và kho.';
} catch (LoiXacThuc | LoiTonKho $loi) {
    $maHttp = $loi->getCode();
    $thongBao = $loi->getMessage();
} catch (Throwable $loi) {
    $maHttp = 500;
    $thongBao = 'Máy chủ chưa thể tải báo cáo.';
    error_log('PawNest bao-cao: ' . get_class($loi) . ' ' . $loi->getCode());
}
http_response_code($maHttp);
echo json_encode(['success'=>$maHttp<400,'message'=>$thongBao,'data'=>$duLieu,
    'csrf_token'=>layCsrfToken()], JSON_UNESCAPED_UNICODE);
