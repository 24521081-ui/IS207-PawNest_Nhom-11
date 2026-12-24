<?php
declare(strict_types=1);
require_once __DIR__.'/DatLichController.php';
require_once __DIR__.'/../Models/LuuTruDatLich.php';

function thoiDiemLuuTru(mixed $raw): DateTimeImmutable
{
    if(!is_string($raw)||!preg_match('/\A\d{4}-\d\d-\d\dT\d\d:\d\d:00(?:Z|[+-]\d\d:\d\d)\z/',$raw))throw new LoiLuuTru('Thời điểm nhận/trả phải có ngày, giờ và múi giờ hợp lệ.',400);
    $date=DateTimeImmutable::createFromFormat('!Y-m-d\TH:i:sP',$raw);$errors=DateTimeImmutable::getLastErrors();
    if(!$date||($errors&&($errors['warning_count']||$errors['error_count'])))throw new LoiLuuTru('Ngày nhận/trả không hợp lệ.',400);
    if(!str_ends_with($raw,'Z')){$offset=substr($raw,-6);$h=(int)substr($offset,1,2);$m=(int)substr($offset,4,2);if($h>14||$m>59||($h===14&&$m!==0))throw new LoiLuuTru('Múi giờ nhận/trả không hợp lệ.',400);}
    return $date->setTimezone(new DateTimeZone(chinhSachGrooming()['timezone']));
}

function xuLyYeuCauLuuTru(string $action, array $query, array $body): array
{
    $actor=yeuCauVaiTro(['VT01']);if($actor['Ma_KH']===null)throw new LoiXacThuc('Tài khoản chưa có hồ sơ khách hàng.',403);
    if($query)throw new LoiLuuTru('Lưu trú chỉ nhận JSON body.',400);
    if($action==='tao-yeu-cau-luu-tru')return xacNhanYeuCauLuuTru($actor['Ma_KH'],$body,database());
    $quote=$action==='de-xuat-luu-tru';
    $input=kiemTraInputLuuTru($body,$quote);
    $data=baoGiaLuuTru($actor['Ma_KH'],$input,database(),$quote);
    $data['Cho_Phep_Ghi']=$quote&&luuTruSanSangGhi(database());
    $data['Ma_DL']=null;
    if($data['Cho_Phep_Ghi']){
        foreach($_SESSION['phuong_an_luu_tru']??[] as $id=>$plan){
            if($plan['Ma_KH']!==$actor['Ma_KH']||$plan['Input']!==$input)continue;
            $existing=layYeuCauLuuTruDaTao($id,$actor['Ma_KH'],database());
            if($existing){$r=ketQuaLapLaiLuuTru($existing,$plan);return [...$data,'Ma_DL'=>$id,'Cho_Phep_Ghi'=>false,'Da_Tao'=>true,'Ket_Qua_Ghi'=>$r];}
            if(!($plan['Vo_Hieu']??false)&&time()<=$plan['Het_Han']&&chuKyBaoGiaLuuTru($plan['Quote'])===chuKyBaoGiaLuuTru($data))return [...$data,'Ma_DL'=>$id];
        }
        foreach($_SESSION['phuong_an_luu_tru']??[] as $id=>$plan)if($plan['Ma_KH']===$actor['Ma_KH'])$_SESSION['phuong_an_luu_tru'][$id]['Vo_Hieu']=true;
        $id=capMaDatLich(database());$_SESSION['phuong_an_luu_tru'][$id]=taoPhuongAnLuuTru($actor['Ma_KH'],$input,$data);
        while(count($_SESSION['phuong_an_luu_tru'])>5)array_shift($_SESSION['phuong_an_luu_tru']);$data['Ma_DL']=$id;
    }
    return $data;
}

function kiemTraInputLuuTru(array $body,bool $quote=true,bool $checkFuture=true):array
{
    $keys=['ma_thu_cung','hinh_thuc','ma_cn','nhan_phong','tra_phong',...($quote?['nhom_phong']:[])];
    if(array_diff(array_keys($body),$keys)||array_diff($keys,array_keys($body)))throw new LoiLuuTru('Thiếu dữ liệu hoặc có thuộc tính ngoài yêu cầu lưu trú.',400);
    $base=kiemTraDuLieuKhoiTaoDatLich(array_intersect_key($body,array_flip(['ma_thu_cung','hinh_thuc','ma_cn'])));
    if($base['hinh_thuc']!=='luu-tru'||count($base['ma_thu_cung'])>200)throw new LoiLuuTru('Yêu cầu này chỉ dành cho lưu trú độc lập trong giới hạn kỹ thuật.',400);
    $start=thoiDiemLuuTru($body['nhan_phong']);$end=thoiDiemLuuTru($body['tra_phong']);
    $tzVn=new DateTimeZone('Asia/Ho_Chi_Minh');
    $startTime=$start->setTimezone($tzVn)->format('H:i');
    $endTime=$end->setTimezone($tzVn)->format('H:i');
    if($startTime<'08:00'||$startTime>'20:00'||$endTime<'08:00'||$endTime>'20:00')throw new LoiLuuTru('Giờ nhận và trả phòng chỉ hỗ trợ từ 08:00 đến 20:00.',400);
    if($end<=$start||($checkFuture&&$start<=new DateTimeImmutable('now',$start->getTimezone())))throw new LoiLuuTru('Giờ nhận phải ở tương lai và giờ trả phải sau giờ nhận.',400);
    sort($base['ma_thu_cung'],SORT_STRING);$base['nhan_phong']=$start->format(DateTimeInterface::ATOM);$base['tra_phong']=$end->format(DateTimeInterface::ATOM);
    if($quote){
        $groups=$body['nhom_phong'];if(!is_array($groups)||!array_is_list($groups)||!$groups||count($groups)>200)throw new LoiLuuTru('Cần phân bổ thú cưng vào các nhóm phòng hợp lệ.',400);
        foreach($groups as $i=>$group){
            if($group instanceof stdClass)$group=(array)$group;
            if(!is_array($group)||count($group)<2||count($group)>3||array_diff(array_keys($group),['Ma_Loai_Phong','Ma_TC','Dong_Y_O_Chung'])||!is_string($group['Ma_Loai_Phong']??null)||!is_array($group['Ma_TC']??null)||!array_is_list($group['Ma_TC'])||!$group['Ma_TC']||(isset($group['Dong_Y_O_Chung'])&&!is_bool($group['Dong_Y_O_Chung'])))throw new LoiLuuTru('Nhóm phòng không hợp lệ.',400);
            foreach($group['Ma_TC'] as $id)docMaThuCung($id);maLuuTru($group['Ma_Loai_Phong']);sort($group['Ma_TC'],SORT_STRING);$groups[$i]=$group;
        }
        $base['nhom_phong']=$groups;
    }
    return $base;
}

function baoGiaLuuTru(string $maKH,array $input,PDO $pdo,bool $quote=true):array
{
    $start=thoiDiemLuuTru($input['nhan_phong']);$end=thoiDiemLuuTru($input['tra_phong']);
    $data=duLieuLuaChonLuuTru($maKH,$input,$start,$end,$pdo);
    if($quote){
        $groups=$input['nhom_phong'];$pets=array_map(static fn($p)=>$p+['Ma_KH'=>$maKH],$data['Context']['Thu_Cung']);
        $check=kiemTraPhanBoLuuTru($pets,$groups,$data['Loai_Phong'],$data['Counts']);
        if(!$check['Hop_Le'])throw new LoiLuuTru('Phân bổ chưa hợp lệ: '.implode(', ',$check['Ly_Do']),409);
        $price=tinhGiaCacPhongLuuTru($end->getTimestamp()-$start->getTimestamp(),$groups,$data['Rates']);
        if($price['Ket_Qua']!=='PRICED')throw new LoiLuuTru('Chưa xác định được chi phí lưu trú: '.$price['Ket_Qua'],409);
        $data['Phan_Bo']=$groups;$data['Bao_Gia']=$price;
    }
    unset($data['Counts'],$data['Rates']);
    $data['Gioi_Han']=['Preview không giữ phòng.','Phòng vệ sinh/bảo trì hoặc actual chưa có giờ trả chưa được khẳng định khả dụng.'];
    return $data;
}

function chuKyBaoGiaLuuTru(array $data):string
{
    $pets=array_map(static fn($p)=>array_intersect_key($p,array_flip(['Ma_TC','Ten_TC','Loai','Can_Nang_Kg'])),$data['Context']['Thu_Cung']);usort($pets,static fn($a,$b)=>strcmp($a['Ma_TC'],$b['Ma_TC']));
    return hash('sha256',json_encode([$pets,$data['Context']['Chi_Nhanh']['Ma_CN'],$data['Nhan_Phong'],$data['Tra_Phong'],$data['Phan_Bo'],$data['Bao_Gia']],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR));
}

function taoPhuongAnLuuTru(string $maKH,array $input,array $quote, ?PDO $pdo = null):array
{
    $rows=[];foreach($input['nhom_phong'] as $group)$rows[]=['Ma_CT_DP'=>capMaDinhDanh($pdo ?? database(),'DP'),...$group];
    return ['Ma_KH'=>$maKH,'Input'=>$input,'Quote'=>$quote,'Chi_Tiet_Phong'=>$rows,'Het_Han'=>time()+1800];
}

function xacNhanYeuCauLuuTru(string $maKH,array $body,PDO $pdo):array
{
    if(!maDatLichHopLe($body['ma_dl'] ?? null)||($body['xac_nhan']??null)!==true)throw new LoiLuuTru('Cần mã đề xuất và xác nhận lưu trú.',400);
    $id=$body['ma_dl'];unset($body['ma_dl'],$body['xac_nhan']);$input=kiemTraInputLuuTru($body,true,false);
    if(!luuTruSanSangGhi($pdo))throw new LoiDatLich('Chưa mở gửi yêu cầu lưu trú trên môi trường này. Bạn vẫn có thể xem phòng và chi phí.',409);
    $plan=$_SESSION['phuong_an_luu_tru'][$id]??null;
    if(!$plan||$plan['Ma_KH']!==$maKH||$plan['Input']!==$input)throw new LoiDatLich('Không đủ căn cứ xác nhận mã và nội dung yêu cầu. Vui lòng kiểm tra lịch đã gửi.',409);
    $existing=layYeuCauLuuTruDaTao($id,$maKH,$pdo);if($existing)return ketQuaLapLaiLuuTru($existing,$plan);
    if(($plan['Vo_Hieu']??false)||time()>$plan['Het_Han'])throw new LoiDatLich('Đề xuất đã hết hiệu lực. Vui lòng tính lại.',409,true);
    $result=ghiYeuCauLuuTru($id,$maKH,$plan,$pdo);$_SESSION['phuong_an_luu_tru'][$id]['Da_Tao']=true;return $result;
}

function ketQuaLapLaiLuuTru(array $existing,array $plan):array
{
    $h=$existing['Dat_Lich'];$expected=$plan['Chi_Tiet_Phong'];$rooms=array_column($existing['Phong'],null,'Ma_CT_DP');$used=[];
    $ok=$h['Ma_KH']===$plan['Ma_KH']&&$h['Ma_CN']===$plan['Quote']['Context']['Chi_Nhanh']['Ma_CN']&&$h['Trang_Thai']==='Chờ Duyệt'
        &&$h['Tong_Tien']===$plan['Quote']['Bao_Gia']['Tong_Tien']&&$h['Giam_Gia']==='0.00'&&$h['Tien_Coc_Yeu_Cau']==='0.00'&&$h['Ma_Voucher']===null
        &&!$existing['Chi_Tiet']&&count($rooms)===count($expected);
    $start=thoiDiemLuuTru($plan['Input']['nhan_phong'])->format('Y-m-d H:i:s');$end=thoiDiemLuuTru($plan['Input']['tra_phong'])->format('Y-m-d H:i:s');
    foreach($expected as $i=>$e){
        $r=$rooms[$e['Ma_CT_DP']]??null;$price=$plan['Quote']['Bao_Gia']['Phong'][$i]['Gia'];
        if(!$r){$ok=false;break;}
        $pets=array_column($r['Thu_Cung'],'Ma_TC');sort($pets,SORT_STRING);$ids=$e['Ma_TC'];sort($ids,SORT_STRING);
        $rates=array_map(static fn($g)=>['Ma_BG'=>$g['Ma_BG'],'So_Gio'=>$g['So_Gio'],'So_Luong'=>$g['So_Luong'],'Don_Gia_Khi_Dat'=>$g['Don_Gia']],$price['Goi_Ap_Dung']);usort($rates,static fn($a,$b)=>strcmp($a['Ma_BG'],$b['Ma_BG']));
        $actualRates=$r['Goi_Gia'];usort($actualRates,static fn($a,$b)=>strcmp($a['Ma_BG'],$b['Ma_BG']));
        $ok=$ok&&!isset($used[$r['Ma_Phong']])&&$r['Ma_Loai_Phong']===$e['Ma_Loai_Phong']&&$r['Ma_CN_Phong']===$h['Ma_CN']
            &&$r['Ma_BG']===null&&$r['Trang_Thai']==='Chờ Xác Nhận'&&$r['Don_Gia_Khi_Dat']===$price['Thanh_Tien']&&$r['Thanh_Tien']===$price['Thanh_Tien']
            &&(int)$r['So_Luong_Tinh_Gia']===1&&(int)$r['So_Gio_Goi_Khi_Dat']===$price['Tong_Gio_Goi']&&(int)$r['So_Phut_Ngoai_Goi']===0&&$r['Gia_Gio_Khi_Dat']==='0.00'
            &&$r['Nhan_Phong_Du_Kien']===$start&&$r['Tra_Phong_Du_Kien']===$end&&$pets===$ids&&$actualRates===$rates;
        $used[$r['Ma_Phong']]=true;
    }
    if(!$ok)throw new LoiDatLich('Lịch đã tồn tại nhưng nội dung hoặc trạng thái không còn khớp. Vui lòng kiểm tra lịch của bạn.',409);
    return [...$existing,'Da_Tao'=>true,'Lap_Lai'=>true];
}

function ghiYeuCauLuuTru(string $maDL,string $maKH,array $plan,PDO $pdo):array
{
    if($pdo->inTransaction())throw new LogicException('Không mở transaction lưu trú lồng nhau.');
    if(!luuTruSanSangGhi($pdo))throw new LoiDatLich('Chưa mở ghi lưu trú trên môi trường này.',409);
    if((int)$pdo->query("SELECT GET_LOCK('paw_nest:f19:write',5)")->fetchColumn()!==1)throw new LoiDatLich('Dữ liệu phòng đang thay đổi, vui lòng thử lại cùng mã.',409);
    try{
        $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');$pdo->beginTransaction();khoaDuLieuLuuTru($plan,$pdo);
        $input=kiemTraInputLuuTru($plan['Input']);$fresh=baoGiaLuuTru($maKH,$input,$pdo);
        if(chuKyBaoGiaLuuTru($fresh)!==chuKyBaoGiaLuuTru($plan['Quote']))throw new LoiDatLich('Giá, hồ sơ hoặc phân bổ đã thay đổi. Vui lòng xem và xác nhận lại.',409,true);
        chenHeaderDatLich($maDL,$maKH,$fresh['Context']['Chi_Nhanh']['Ma_CN'],$fresh['Bao_Gia']['Tong_Tien'],$pdo);chenChiTietLuuTru($maDL,$plan,$pdo);
        $result=layYeuCauLuuTruDaTao($maDL,$maKH,$pdo);ketQuaLapLaiLuuTru($result,$plan);$pdo->commit();return [...$result,'Da_Tao'=>true,'Lap_Lai'=>false];
    }catch(Throwable $e){
        if($pdo->inTransaction())$pdo->rollBack();
        if($e instanceof PDOException&&(int)($e->errorInfo[1]??0)===1062){$old=layYeuCauLuuTruDaTao($maDL,$maKH,$pdo);if($old)return ketQuaLapLaiLuuTru($old,$plan);throw new LoiDatLich('Mã giao dịch bị xung đột; không tạo thêm lịch.',409);}
        if($e instanceof LoiLuuTru)throw new LoiDatLich($e->getMessage(),$e->getCode(),true);
        throw $e;
    }finally{try{$pdo->query("SELECT RELEASE_LOCK('paw_nest:f19:write')")->fetchColumn();}catch(Throwable $e){error_log('PawNest stay lock: '.get_class($e));}}
}
