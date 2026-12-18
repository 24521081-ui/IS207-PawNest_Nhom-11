<?php
declare(strict_types=1);
require_once __DIR__ . '/ThuCungController.php';
require_once __DIR__ . '/ChiNhanhController.php';
require_once __DIR__ . '/../Models/DatLich.php';

class LoiDatLich extends LoiXacThuc
{
    public function __construct(string $message, int $code, public readonly bool $canDeXuatLai = false)
    {
        parent::__construct($message, $code);
    }
}

function kiemTraYeuCauGrooming(array $body, bool $ghi = false, bool $kiemTraThoiHan = true): array
{
    $keys = ['ma_thu_cung','ma_cn','hinh_thuc','lua_chon','gio_giao_mong_muon'];
    $extras = $ghi ? ['ma_dl','gio_giao_da_chap_nhan','xac_nhan'] : [];
    if (array_diff(array_keys($body), [...$keys, ...$extras]) || array_diff($keys, array_keys($body))) {
        throw new LoiXacThuc('Thiếu dữ liệu hoặc có trường Grooming không được hỗ trợ.', 400);
    }
    $base = kiemTraDuLieuKhoiTaoDatLich(array_intersect_key($body, array_flip(['ma_thu_cung','hinh_thuc','ma_cn'])));
    $policy = chinhSachGrooming();
    if ($base['hinh_thuc'] !== 'spa') throw new LoiXacThuc('Action này chỉ dành cho Grooming độc lập.', 400);
    if (count($base['ma_thu_cung']) > $policy['max_pets']) throw new LoiXacThuc('Vượt giới hạn kỹ thuật của một lần tính Grooming.', 400);
    if (!is_array($body['lua_chon']) || !array_is_list($body['lua_chon']) || count($body['lua_chon']) !== count($base['ma_thu_cung'])) {
        throw new LoiXacThuc('Mỗi thú cưng phải có một danh sách dịch vụ.', 400);
    }
    $count = 0;
    $seen = [];
    foreach ($body['lua_chon'] as $index => $row) {
        if ($row instanceof stdClass) $row = (array) $row;
        if (!is_array($row) || count($row) !== 2 || array_diff(array_keys($row), ['ma_tc','ma_dv'])) throw new LoiXacThuc('Lựa chọn dịch vụ không hợp lệ.', 400);
        $id = docMaThuCung($row['ma_tc']);
        if (isset($seen[$id])) throw new LoiXacThuc('Thú cưng bị lặp trong lựa chọn.', 400);
        $seen[$id] = true;
        if (!is_array($row['ma_dv']) || !array_is_list($row['ma_dv']) || !$row['ma_dv']) throw new LoiXacThuc('Mỗi thú cưng cần ít nhất một dịch vụ.', 400);
        foreach ($row['ma_dv'] as $dv) docMaThuCung($dv);
        if (count(array_unique($row['ma_dv'], SORT_STRING)) !== count($row['ma_dv'])) throw new LoiXacThuc('Dịch vụ bị trùng trong thú cưng.', 400);
        $count += count($row['ma_dv']);
        if ($count > $policy['max_lua_chon']) throw new LoiXacThuc('Vượt giới hạn kỹ thuật số lựa chọn dịch vụ.', 400);
        $body['lua_chon'][$index] = $row;
    }
    $raw = $body['gio_giao_mong_muon'];
    if (!is_string($raw) || !preg_match('/\A\d{4}-\d\d-\d\dT\d\d:\d\d:00(?:[+-]\d\d:\d\d|Z)\z/', $raw)) throw new LoiXacThuc('Giờ giao phải là ISO 8601 có timezone, chính xác theo phút.', 400);
    $date = DateTimeImmutable::createFromFormat('!Y-m-d\TH:i:sP', $raw);
    $errors = DateTimeImmutable::getLastErrors();
    if (!$date || ($errors && ($errors['warning_count'] || $errors['error_count']))) throw new LoiXacThuc('Ngày giờ giao không hợp lệ.', 400);
    if (!str_ends_with($raw, 'Z')) {
        $offset = substr($raw, -6);
        $oh = (int) substr($offset, 1, 2);
        $om = (int) substr($offset, 4, 2);
        if ($oh > 14 || $om > 59 || ($oh === 14 && $om !== 0)) throw new LoiXacThuc('Timezone offset không hợp lệ.', 400);
    }
    $date = $date->setTimezone(new DateTimeZone($policy['timezone']));
    $now = new DateTimeImmutable('now', new DateTimeZone($policy['timezone']));
    if ($kiemTraThoiHan && ($date->getTimestamp() < $now->getTimestamp() + $policy['dat_truoc_phut'] * 60
        || $date > $now->modify('+' . $policy['dat_truoc_ngay'] . ' days')
        || (int) $date->format('i') % $policy['buoc_giao_phut'] !== 0
        || $date->format('H:i') < $policy['gio_mo'] || $date->format('H:i') >= $policy['gio_dong'])) {
        throw new LoiXacThuc('Giờ giao ngoài giờ hoạt động, bước chọn giờ hoặc thời hạn đặt trước.', 400);
    }
    if ($ghi) {
        if (!is_string($body['ma_dl'] ?? null) || !preg_match('/\ADL[a-f0-9]{18}\z/', $body['ma_dl'])
            || ($body['xac_nhan'] ?? null) !== true || !is_string($body['gio_giao_da_chap_nhan'] ?? null)
            || strlen($body['gio_giao_da_chap_nhan']) > 35) throw new LoiXacThuc('Cần mã đề xuất hợp lệ và xác nhận lịch của bạn.', 400);
    }
    return $body;
}

function xuLyYeuCauGrooming(string $action, array $query, array $body): array
{
    $actor = yeuCauVaiTro(['VT01']);
    if ($actor['Ma_KH'] === null) throw new LoiXacThuc('Tài khoản chưa có hồ sơ khách hàng.', 403);
    if ($query) throw new LoiXacThuc('Grooming chỉ nhận dữ liệu trong JSON body.', 400);
    $ghi = $action === 'tao-yeu-cau-grooming';
    if (!$ghi && $action !== 'de-xuat-grooming') throw new LoiXacThuc('Không tìm thấy API.', 404);
    // Replay không phụ thuộc lead time/catalog hiện tại; xác minh bằng phương án đã cấp.
    $body = kiemTraYeuCauGrooming($body, $ghi, !$ghi);
    if ($ghi) {
        $id=$body['ma_dl'];$plan=$_SESSION['phuong_an_grooming'][$id] ?? null;
        if (!$plan || $plan['Ma_KH'] !== $actor['Ma_KH']) throw new LoiDatLich('Không đủ căn cứ xác nhận đề xuất. Vui lòng kiểm tra lịch đã gửi trước khi đặt lại.',409);
        if (noiDungYeuCauGrooming($body) !== $plan['Input'] || $body['gio_giao_da_chap_nhan'] !== $plan['Quote']['Gio_Giao_De_Xuat']) {
            throw new LoiDatLich('Nội dung không khớp mã đề xuất đã cấp. Vui lòng kiểm tra lịch của bạn.',409);
        }
        $existing=layYeuCauGroomingDaTao($id,$actor['Ma_KH'],database());
        if($existing)return ketQuaLapLaiGrooming($existing,$plan);
        if(($plan['Vo_Hieu'] ?? false) || time()>$plan['Het_Han'])throw new LoiDatLich('Đề xuất đã hết hiệu lực. Vui lòng tính và xác nhận lại.',409,true);
        $result=ghiYeuCauGrooming($id,$actor['Ma_KH'],$plan,database());
        $_SESSION['phuong_an_grooming'][$id]['Da_Tao']=true;
        return $result;
    }
    $input=noiDungYeuCauGrooming($body);
    foreach($_SESSION['phuong_an_grooming'] ?? [] as $id=>$plan){
        if($plan['Ma_KH']!==$actor['Ma_KH'] || $plan['Input']!==$input)continue;
        $existing=layYeuCauGroomingDaTao($id,$actor['Ma_KH'],database());
        if($existing){$replay=ketQuaLapLaiGrooming($existing,$plan);return [...$plan['Quote'],'Ma_DL'=>$id,'Da_Tao'=>true,'Cho_Phep_Ghi'=>false,'Ket_Qua_Ghi'=>$replay];}
    }
    $quote=baoGiaGrooming($actor['Ma_KH'],$input,database());
    if($quote['Ket_Qua']!=='FEASIBLE'){
        foreach($_SESSION['phuong_an_grooming'] ?? [] as $id=>$plan)if($plan['Ma_KH']===$actor['Ma_KH'])$_SESSION['phuong_an_grooming'][$id]['Vo_Hieu']=true;
        return [...$quote,'Ma_DL'=>null];
    }
    foreach($_SESSION['phuong_an_grooming'] ?? [] as $id=>$plan){
        if($plan['Ma_KH']===$actor['Ma_KH'] && $plan['Input']===$input && !($plan['Vo_Hieu'] ?? false)
            && time()<=$plan['Het_Han'] && chuKyPhuongAnGrooming($plan['Quote'])===chuKyPhuongAnGrooming($quote))return [...$quote,'Ma_DL'=>$id];
    }
    foreach($_SESSION['phuong_an_grooming'] ?? [] as $id=>$plan)if($plan['Ma_KH']===$actor['Ma_KH'])$_SESSION['phuong_an_grooming'][$id]['Vo_Hieu']=true;
    $id=capMaDatLich(database());
    $_SESSION['phuong_an_grooming'][$id]=taoDuLieuPhuongAnGrooming($actor['Ma_KH'],$input,$quote);
    while(count($_SESSION['phuong_an_grooming'])>5)array_shift($_SESSION['phuong_an_grooming']);
    return [...$quote,'Ma_DL'=>$id];
}

function capMaDatLich(PDO $pdo):string
{
    $q=$pdo->prepare('SELECT 1 FROM Dat_Lich WHERE Ma_DL=?');
    for($attempt=0;$attempt<5;$attempt++){
        $id='DL'.bin2hex(random_bytes(9));$q->execute([$id]);
        if(!$q->fetchColumn() && !isset($_SESSION['phuong_an_grooming'][$id]) && !isset($_SESSION['phuong_an_luu_tru'][$id]) && !isset($_SESSION['phuong_an_ket_hop'][$id]))break;
        $id=null;
    }
    if($id===null)throw new RuntimeException('Không cấp được mã đặt lịch.');
    return $id;
}

function noiDungYeuCauGrooming(array $body): array
{
    $input=array_intersect_key($body,array_flip(['ma_thu_cung','ma_cn','hinh_thuc','lua_chon','gio_giao_mong_muon']));
    sort($input['ma_thu_cung'],SORT_STRING);
    usort($input['lua_chon'],static fn($a,$b)=>strcmp($a['ma_tc'],$b['ma_tc']));
    $input['gio_giao_mong_muon']=(new DateTimeImmutable($input['gio_giao_mong_muon']))->setTimezone(new DateTimeZone(chinhSachGrooming()['timezone']))->format(DateTimeInterface::ATOM);
    return $input;
}

function chuKyPhuongAnGrooming(array $quote): string
{
    $pets=array_map(static fn($p)=>array_intersect_key($p,array_flip(['Ma_TC','Ten_TC','Loai','Can_Nang_Kg'])),$quote['Context']['Thu_Cung']);
    usort($pets,static fn($a,$b)=>strcmp($a['Ma_TC'],$b['Ma_TC']));
    return hash('sha256',json_encode([$pets,$quote['Thu_Cung'],$quote['Lich_De_Xuat'],$quote['Tong_Tien'],
        $quote['Gio_Giao_De_Xuat'],$quote['Gio_Nhan_Du_Kien'],$quote['Cong_Suat']['Cong_Suat_Danh_Nghia']],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR));
}

function taoDuLieuPhuongAnGrooming(string $maKH, array $input, array $quote): array
{
    $details=[];$tz=new DateTimeZone(chinhSachGrooming()['timezone']);
    foreach($quote['Lich_De_Xuat'] as $pet)foreach($pet['Dich_Vu'] as $service){
        $details[]=['Ma_CT_DV'=>'DV'.bin2hex(random_bytes(9)),'Ma_TC'=>$pet['Ma_TC'],'Ma_DV'=>$service['Ma_DV'],
            'Bat_Dau_Du_Kien'=>(new DateTimeImmutable($service['Bat_Dau']))->setTimezone($tz)->format('Y-m-d H:i:s'),
            'Ket_Thuc_Du_Kien'=>(new DateTimeImmutable($service['Ket_Thuc']))->setTimezone($tz)->format('Y-m-d H:i:s'),
            'Don_Gia_Khi_Dat'=>$service['Don_Gia_Khi_Dat'],'Trang_Thai'=>'Chờ Xác Nhận'];
    }
    return ['Ma_KH'=>$maKH,'Input'=>$input,'Quote'=>$quote,'Chi_Tiet'=>$details,'Het_Han'=>time()+1800];
}

function ketQuaLapLaiGrooming(array $existing, array $plan): array
{
    $h=$existing['Dat_Lich'];$expected=$plan['Chi_Tiet'];$actual=[];
    foreach($existing['Chi_Tiet'] as $row)$actual[]=array_intersect_key($row,array_flip(array_keys($expected[0])));
    usort($expected,static fn($a,$b)=>strcmp($a['Ma_CT_DV'],$b['Ma_CT_DV']));
    if($h['Ma_KH']!==$plan['Ma_KH'] || $h['Ma_CN']!==$plan['Quote']['Context']['Chi_Nhanh']['Ma_CN']
        || $h['Trang_Thai']!=='Chờ Duyệt' || (int)$h['So_Chi_Tiet_Phong']!==0 || $h['Tong_Tien']!==$plan['Quote']['Tong_Tien']
        || $h['Giam_Gia']!=='0.00' || $h['Tien_Coc_Yeu_Cau']!=='0.00' || $h['Ma_Voucher']!==null || $actual!==$expected){
        throw new LoiDatLich('Lịch đã tồn tại nhưng nội dung hoặc trạng thái không còn khớp. Vui lòng kiểm tra lịch của bạn.',409);
    }
    return [...$existing,'Da_Tao'=>true,'Lap_Lai'=>true];
}

// Transaction owner dùng cho HTTP và kiểm thử bằng các kết nối PDO độc lập.
function ghiYeuCauGrooming(string $maDL, string $maKH, array $plan, PDO $pdo): array
{
    if($pdo->inTransaction())throw new LogicException('Không mở transaction đặt lịch lồng nhau.');
    $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');$pdo->beginTransaction();
    try {
        khoaDuLieuGrooming($plan,$pdo);
        $body=kiemTraYeuCauGrooming($plan['Input']);
        $fresh=baoGiaGrooming($maKH,$body,$pdo);
        if($fresh['Ket_Qua']!=='FEASIBLE' || chuKyPhuongAnGrooming($fresh)!==chuKyPhuongAnGrooming($plan['Quote']))throw new LoiDatLich('Giá, hồ sơ hoặc lịch đã thay đổi. Vui lòng xem và xác nhận phương án mới.',409,true);
        chenYeuCauGrooming($maDL,$maKH,$plan,$pdo);
        $result=layYeuCauGroomingDaTao($maDL,$maKH,$pdo);
        ketQuaLapLaiGrooming($result,$plan);
        $pdo->commit();return [...$result,'Da_Tao'=>true,'Lap_Lai'=>false];
    } catch(Throwable $e) {
        if($pdo->inTransaction())$pdo->rollBack();
        if($e instanceof PDOException && (int)($e->errorInfo[1] ?? 0)===1062){
            $existing=layYeuCauGroomingDaTao($maDL,$maKH,$pdo);
            if($existing)return ketQuaLapLaiGrooming($existing,$plan);
            throw new LoiDatLich('Mã đặt lịch hoặc chi tiết bị xung đột. Không tạo thêm lịch; vui lòng kiểm tra trước khi thử lại.',409);
        }
        throw $e;
    }
}

function kiemTraDuLieuKhoiTaoDatLich(array $body, bool $canChiNhanh = true): array
{
    $khoa = $canChiNhanh ? ['ma_thu_cung', 'hinh_thuc', 'ma_cn'] : ['ma_thu_cung', 'hinh_thuc'];
    if (array_diff(array_keys($body), $khoa) || count($body) !== count($khoa)) {
        throw new LoiXacThuc('Thiếu dữ liệu hoặc có thuộc tính không được phép.', 400);
    }
    $ids = $body['ma_thu_cung'] ?? null;
    if (!is_array($ids) || !array_is_list($ids) || !$ids) {
        throw new LoiXacThuc('Vui lòng chọn ít nhất một thú cưng bằng danh sách mã.', 400);
    }
    $ids = array_map('docMaThuCung', $ids);
    if (count(array_unique($ids, SORT_STRING)) !== count($ids)) {
        throw new LoiXacThuc('Danh sách thú cưng không được trùng lặp.', 400);
    }
    if (!is_string($body['hinh_thuc']) || !in_array($body['hinh_thuc'], ['spa', 'luu-tru', 'ket-hop'], true)) {
        throw new LoiXacThuc('Hình thức đặt lịch không hợp lệ.', 400);
    }
    return ['ma_thu_cung' => $ids, 'hinh_thuc' => $body['hinh_thuc']]
        + ($canChiNhanh ? ['ma_cn' => maChiNhanh($body['ma_cn'])] : []);
}

function xuLyKhoiTaoDatLich(string $action, array $query = [], array $body = []): array
{
    $khach = yeuCauVaiTro(['VT01']);
    if ($khach['Ma_KH'] === null) {
        throw new LoiXacThuc('Tài khoản chưa có hồ sơ khách hàng.', 403);
    }
    if ($action === 'chi-nhanh-phu-hop') {
        $duLieu = kiemTraDuLieuKhoiTaoDatLich($query, false);
        $pets = layThuCungKhoiTaoDatLich($khach['Ma_KH'], $duLieu['ma_thu_cung'], database());
        return danhSachChiNhanhPhuHopDatLich($pets, $duLieu['hinh_thuc'], database(), $khach['Ma_KH']);
    }
    if ($action !== 'khoi-tao') {
        throw new LoiXacThuc('Không tìm thấy API.', 404);
    }
    if ($query) {
        throw new LoiXacThuc('Thao tác khởi tạo chỉ nhận dữ liệu trong JSON body.', 400);
    }
    $duLieu = kiemTraDuLieuKhoiTaoDatLich($body);
    return kiemTraKhoiTaoDatLich($khach['Ma_KH'], $duLieu['ma_thu_cung'],
        $duLieu['hinh_thuc'], $duLieu['ma_cn'], database());
}
