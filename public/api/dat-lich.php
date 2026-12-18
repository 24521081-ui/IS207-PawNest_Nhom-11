<?php
declare(strict_types=1);
date_default_timezone_set('Asia/Ho_Chi_Minh');
require_once dirname(__DIR__, 2) . '/app/Controllers/DatLichController.php';
require_once dirname(__DIR__, 2) . '/app/Controllers/LuuTruDatLichController.php';
require_once dirname(__DIR__, 2) . '/app/Controllers/KetHopDatLichController.php';
require_once dirname(__DIR__, 2) . '/app/Controllers/GiuChoDatLichController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$maHttp = 200;
$duLieu = null;
$tokenCsrf = null;
try {
    $tokenCsrf = layCsrfToken();
    // Kiểm trước action: action ở cuối query cũng có thể đã bị PHP cắt.
    $capQuery = (int) ini_get('max_input_vars');
    $cacCap = ($_SERVER['QUERY_STRING'] ?? '') === '' ? [] : explode('&', $_SERVER['QUERY_STRING']);
    if ($capQuery > 0 && count($cacCap) > $capQuery) {
        if (ob_get_level() > 0) {
            ob_clean();
        }
        throw new LoiXacThuc('Yêu cầu vượt giới hạn tham số của máy chủ. Danh sách chưa được kiểm tra.', 400);
    }
    $hanhDong = $_GET['action'] ?? '';
    $phuongThuc = ['chi-nhanh-phu-hop' => 'GET', 'khoi-tao' => 'POST',
        'de-xuat-grooming' => 'POST', 'tao-yeu-cau-grooming' => 'POST',
        'phong-luu-tru-phu-hop' => 'POST', 'de-xuat-luu-tru' => 'POST', 'tao-yeu-cau-luu-tru'=>'POST', 'de-xuat-ket-hop'=>'POST',
        'tao-yeu-cau-ket-hop'=>'POST','xac-nhan-dat-coc'=>'POST','trang-thai-dat-coc'=>'POST','huy-giu-cho'=>'POST','mo-phong-dat-coc'=>'POST','khung-gio-grooming'=>'POST','khung-gio-ket-hop'=>'POST'];
    if (!is_string($hanhDong) || !isset($phuongThuc[$hanhDong])) {
        throw new LoiXacThuc('Không tìm thấy API.', 404);
    }
    if ($_SERVER['REQUEST_METHOD'] !== $phuongThuc[$hanhDong]) {
        header('Allow: ' . $phuongThuc[$hanhDong]);
        throw new LoiXacThuc('Sai phương thức HTTP.', 405);
    }
    // PHP có thể cắt query ở max_input_vars hoặc ghi đè key lặp trước khi adapter chạy.
    // Không dùng tập thú đã bị cắt để kết luận catalog của toàn bộ yêu cầu.
    $khoaDaGap = [];
    $soMaThu = 0;
    foreach ($cacCap as $cap) {
        $khoa = urldecode(explode('=', $cap, 2)[0]);
        if (str_starts_with($khoa, 'ma_thu_cung[')) {
            $soMaThu++;
        }
        if ($khoa !== 'ma_thu_cung[]' && isset($khoaDaGap[$khoa])) {
            throw new LoiXacThuc('Query chứa tham số trùng lặp.', 400);
        }
        $khoaDaGap[$khoa] = true;
    }
    if ($hanhDong === 'chi-nhanh-phu-hop' && $soMaThu > 0
        && (!is_array($_GET['ma_thu_cung'] ?? null) || count($_GET['ma_thu_cung']) !== $soMaThu)) {
        throw new LoiXacThuc('Danh sách thú cưng trong query không toàn vẹn.', 400);
    }
    $body = [];
    if ($phuongThuc[$hanhDong] === 'POST') {
        kiemTraCsrf();
        // Kiểm danh tính trước khi đọc JSON, như contract F24.
        $khach = yeuCauVaiTro(['VT01']);
        if ($khach['Ma_KH'] === null) {
            throw new LoiXacThuc('Tài khoản chưa có hồ sơ khách hàng.', 403);
        }
        $rawBody = file_get_contents('php://input');
        if (strlen($rawBody) > chinhSachGrooming()['max_body_bytes']) throw new LoiXacThuc('Payload đặt lịch vượt giới hạn kỹ thuật.', 400);
        $json = json_decode($rawBody);
        if (!$json instanceof stdClass) {
            throw new LoiXacThuc('Body phải là một JSON object.', 400);
        }
        $body = (array) $json;
    }
    $query = $_GET;
    unset($query['action']);
    database()->exec("SET time_zone='+07:00'");
    $ghi=in_array($hanhDong,['xac-nhan-dat-coc','tao-yeu-cau-grooming','tao-yeu-cau-luu-tru','tao-yeu-cau-ket-hop'],true);
    $hold=$ghi||in_array($hanhDong,['trang-thai-dat-coc','huy-giu-cho','mo-phong-dat-coc'],true);
    $preview=in_array($hanhDong,['de-xuat-grooming','de-xuat-luu-tru','de-xuat-ket-hop'],true);
    if($query&&($preview||$hold||in_array($hanhDong,['khung-gio-grooming','khung-gio-ket-hop'],true)))throw new LoiDatLich('Yêu cầu chỉ nhận JSON body.',400);
    $old=$preview?baoGiaGiuChoDaTonTai($hanhDong,$body,$khach['Ma_KH'],database()):null;
    if($old!==null)$duLieu=$old;
    elseif($hold)$duLieu=xuLyGiuChoDatLich($hanhDong,$query,$body);
    elseif($hanhDong==='khung-gio-grooming')$duLieu=xuLyKhungGioGrooming($body);
    elseif($hanhDong==='khung-gio-ket-hop')$duLieu=baoGiaKetHop($khach['Ma_KH'],noiDungYeuCauKetHop($body),database(),true);
    elseif($hanhDong==='de-xuat-ket-hop')$duLieu=xuLyDeXuatKetHop($query,$body);
    elseif(in_array($hanhDong,['phong-luu-tru-phu-hop','de-xuat-luu-tru'],true))$duLieu=xuLyYeuCauLuuTru($hanhDong,$query,$body);
    elseif($hanhDong==='de-xuat-grooming')$duLieu=xuLyYeuCauGrooming($hanhDong,$query,$body);
    else $duLieu=xuLyKhoiTaoDatLich($hanhDong,$query,$body);
    if($preview)$duLieu=thongTinCocBaoGia($duLieu);
    if($hold&&isset($duLieu['Dat_Lich']['Ma_DL'])){
        $id=$duLieu['Dat_Lich']['Ma_DL'];$details=layYeuCauGroomingDaTao($id,$khach['Ma_KH'],database());
        if($details&&(int)$details['Dat_Lich']['So_Chi_Tiet_Phong']>0&&luuTruSanSangGhi(database()))$details=layYeuCauLuuTruDaTao($id,$khach['Ma_KH'],database());
        if($details)$duLieu=[...$details,...$duLieu];
        unset($duLieu['Dat_Lich']['Ma_NV_Duyet'],$duLieu['Dat_Lich']['Ghi_Chu']);
    }
    $thongBao = $hanhDong === 'khoi-tao' ? 'Dữ liệu khởi tạo hợp lệ.' : 'Đã kiểm tra catalog chi nhánh.';
    if ($hanhDong === 'de-xuat-grooming') $thongBao = 'Đã kiểm tra dịch vụ và phương án đặt lịch.';
    if(in_array($hanhDong,['phong-luu-tru-phu-hop','de-xuat-luu-tru'],true))$thongBao='Đã kiểm tra phòng và chi phí; chưa gửi yêu cầu lưu trú.';
    if($hanhDong==='de-xuat-ket-hop')$thongBao='Đã tính phương án kết hợp; chưa gửi yêu cầu hoặc giữ tài nguyên.';
    if ($ghi) {
        $maHttp=$duLieu['Lap_Lai'] ? 200 : 201;
        $thongBao=$duLieu['Lap_Lai'] ? 'Đã kiểm tra kết quả yêu cầu trước.' : 'Đã giữ chỗ 5 phút để đặt cọc thử nghiệm.';
    }
} catch (LoiXacThuc|LoiLuuTru|LoiDichVu $e) {
    $maHttp = $e->getCode();
    $thongBao = $e->getMessage();
    if($e instanceof LoiDatLich)$duLieu=['Can_De_Xuat_Lai'=>$e->canDeXuatLai];
    elseif(($ghi??false)&&$e instanceof LoiLuuTru)$duLieu=['Can_De_Xuat_Lai'=>true];
} catch (Throwable $e) {
    $maHttp = 500;
    $thongBao = 'Máy chủ không thể xử lý yêu cầu.';
    error_log('PawNest dat-lich: ' . get_class($e) . ' ' . $e->getCode());
}
http_response_code($maHttp);
echo json_encode(['success' => $maHttp < 400, 'message' => $thongBao,
    'data' => $duLieu, 'csrf_token' => $tokenCsrf], JSON_UNESCAPED_UNICODE);
