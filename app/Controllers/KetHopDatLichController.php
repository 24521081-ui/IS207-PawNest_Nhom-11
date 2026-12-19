<?php
declare(strict_types=1);
require_once __DIR__.'/LuuTruDatLichController.php';
require_once __DIR__.'/../Models/LichKetHop.php';

function xuLyDeXuatKetHop(array $query,array $body):array
{
    $actor=yeuCauVaiTro(['VT01']);if($actor['Ma_KH']===null)throw new LoiXacThuc('Tài khoản chưa có hồ sơ khách hàng.',403);
    if($query)throw new LoiLuuTru('Kết hợp chỉ nhận JSON body.',400);
    $input=noiDungYeuCauKetHop($body);$quote=baoGiaKetHop($actor['Ma_KH'],$input,database());
    if($quote['Ket_Qua']!=='FEASIBLE'||!luuTruSanSangGhi(database()))return $quote;
    foreach($_SESSION['phuong_an_ket_hop']??[] as $id=>$p){if($p['Ma_KH']===$actor['Ma_KH']&&$p['Input']===$input&&!($p['Vo_Hieu']??false)&&time()<=$p['Het_Han']&&chuKyPhuongAnKetHop($p['Quote'])===chuKyPhuongAnKetHop($quote))return [...$quote,'Ma_DL'=>$id,'Cho_Phep_Ghi'=>true];}
    foreach($_SESSION['phuong_an_ket_hop']??[] as $id=>$p)if($p['Ma_KH']===$actor['Ma_KH'])$_SESSION['phuong_an_ket_hop'][$id]['Vo_Hieu']=true;
    $id=capMaDatLich(database());$_SESSION['phuong_an_ket_hop'][$id]=taoPhuongAnKetHop($actor['Ma_KH'],$input,$quote);while(count($_SESSION['phuong_an_ket_hop'])>5)array_shift($_SESSION['phuong_an_ket_hop']);return [...$quote,'Ma_DL'=>$id,'Cho_Phep_Ghi'=>true];
}

function baoGiaKetHop(string $maKH,array $body,PDO $pdo,bool $lietKeKhungGio=false):array
{
    if(($body['hinh_thuc']??null)!=='ket-hop'||!isset($body['lua_chon']))throw new LoiLuuTru('Cần Context kết hợp và lựa chọn Grooming.',400);
    $stayBody=$body;unset($stayBody['lua_chon'],$stayBody['ngay_grooming'],$stayBody['gio_grooming']);$stayBody['hinh_thuc']='luu-tru';
    $input=kiemTraInputLuuTru($stayBody);
    $start=thoiDiemLuuTru($input['nhan_phong']);$end=thoiDiemLuuTru($input['tra_phong']);
    // Validator F25 chỉ tái sử dụng cấu trúc lựa chọn; giờ giả lập không đi qua policy giao spa.
    if(!is_array($body['lua_chon'])||!array_is_list($body['lua_chon'])||!$body['lua_chon'])throw new LoiLuuTru('Cần ít nhất một thú tham gia Grooming.',400);
    $selectedIds=array_column($body['lua_chon'],'ma_tc');
    $groomBody=['ma_thu_cung'=>$selectedIds,'hinh_thuc'=>'spa','ma_cn'=>$input['ma_cn'],
        'lua_chon'=>$body['lua_chon'],'gio_giao_mong_muon'=>$start->format(DateTimeInterface::ATOM)];
    $checked=kiemTraYeuCauGrooming($groomBody,false,false);
    if(array_diff($checked['ma_thu_cung'],$input['ma_thu_cung']))throw new LoiLuuTru('Thú tham gia Grooming phải thuộc Context lưu trú.',400);
    // Toàn bộ thú cần phòng; chỉ tập con tham gia Grooming cần dịch vụ tương thích.
    $context=kiemTraKhoiTaoDatLich($maKH,$input['ma_thu_cung'],'ket-hop',$input['ma_cn'],$pdo);
    $stay=baoGiaLuuTru($maKH,$input,$pdo);
    $groom=baoGiaLuaChonGrooming($maKH,$checked['ma_thu_cung'],$checked['ma_cn'],$checked['lua_chon'],$pdo);
    if(array_diff(array_column($groom['Thu_Cung'],'Ma_TC'),array_column($context['Thu_Cung'],'Ma_TC')))throw new LoiLuuTru('Thú tham gia Grooming phải thuộc Context lưu trú.',400);
    $capacity=congSuatDanhNghiaGrooming($input['ma_cn'],$pdo);
    $occupancy=lichDaChiemGrooming($input['ma_cn'],$input['ma_thu_cung'],$start->format('Y-m-d H:i:s'),$end->format('Y-m-d H:i:s'),$pdo);
    $windows=cuaSoGroomingTrongLuuTru($start,$end);$busy=$occupancy['Khoang_Thu_Ban']??[];$unknown=$occupancy['Can_Doi_Soat'];
    if(isset($body['ngay_grooming'])){
        if(!is_string($body['ngay_grooming'])||!preg_match('/\A\d{4}-\d\d-\d\d\z/',$body['ngay_grooming']))throw new LoiLuuTru('Ngày Grooming thủ công không hợp lệ.',400);
        $windows=array_values(array_filter($windows,static fn($w)=>(new DateTimeImmutable('@'.($w['start']*60)))->setTimezone($start->getTimezone())->format('Y-m-d')===$body['ngay_grooming']));
        if(!$windows)throw new LoiLuuTru('Ngày Grooming phải có thời gian phục vụ trong kỳ lưu trú.',400);
    }
    $tz=$start->getTimezone();
    foreach($occupancy['Chi_Tiet'] as $row){
        $a=new DateTimeImmutable($row['Bat_Dau_Du_Kien'],$tz);$b=new DateTimeImmutable($row['Ket_Thuc_Du_Kien'],$tz);
        if($row['Bat_Dau_Thuc_Te']!==null){
            if($row['Ket_Thuc_Thuc_Te']===null){$unknown=true;continue;}
            $a=min($a,new DateTimeImmutable($row['Bat_Dau_Thuc_Te'],$tz));$b=max($b,new DateTimeImmutable($row['Ket_Thuc_Thuc_Te'],$tz));
        }
        if($b<=$a){$unknown=true;continue;}
        $busy[]=['start'=>intdiv($a->getTimestamp(),60),'end'=>intdiv($b->getTimestamp()+59,60),'pet'=>$row['Ma_TC'],'units'=>$row['Ma_CN']===$input['ma_cn']?1:0];
    }
    $units=$capacity['Cong_Suat_Danh_Nghia'];$calendar=$unknown||!is_int($units)?null:array_map(static fn($w)=>$w+['units'=>$units],$windows);
    $jobs=array_map(static fn($p)=>['id'=>$p['Ma_TC'],'duration'=>$p['Tong_Phut']],$groom['Thu_Cung']);
    $r=$windows?deXuatGroomingTrongLuuTru($jobs,$windows,$calendar,$busy):['status'=>'INFEASIBLE','plan'=>[],'nodes'=>0,'phase'=>null,'optimal'=>false];
    $format=static fn(int $n)=>(new DateTimeImmutable('@'.($n*60)))->setTimezone($tz)->format(DateTimeInterface::ATOM);
    // Manual mode reuses the F25 solver/checker and the exact same capacity/occupancy sources.
    // An unavailable requested start is never silently shifted to another time.
    $manual=static function(int $minute)use($windows,$calendar,$busy,$jobs):array{
        $ws=[];foreach($windows as $w)if($minute>=$w['start']&&$minute<$w['end'])$ws[]=['start'=>$minute,'end'=>$w['end']];
        if(!$ws)return ['status'=>'INFEASIBLE','plan'=>[],'nodes'=>0];
        $result=deXuatLichGrooming($jobs,$ws,$calendar,$busy);
        if($result['status']==='FEASIBLE'&&min(array_column($result['plan'],'start'))!==$minute)return ['status'=>'INFEASIBLE','plan'=>[],'nodes'=>$result['nodes']];
        return $result;
    };
    if($lietKeKhungGio){
        if(!isset($body['ngay_grooming']))throw new LoiLuuTru('Cần ngày chăm sóc trong kỳ lưu trú.',400);
        $candidates=[];foreach($windows as $w)for($t=(int)(ceil($w['start']/30)*30);$t<$w['end'];$t+=30)$candidates[$t]=true;
        if($r['status']==='FEASIBLE')$candidates[min(array_column($r['plan'],'start'))]=true;ksort($candidates);$slots=[];
        foreach($candidates as $t=>$_){$m=$manual($t);$slots[]=['Gio_Giao'=>$format($t),'Gio_Nhan'=>$m['status']==='FEASIBLE'?$format(max(array_column($m['plan'],'end'))):null,'Ket_Qua'=>$m['status']];}
        return ['Khung_Gio'=>$slots,'Ngay'=>$body['ngay_grooming'],'Cho_Phep_Ghi'=>false];
    }
    if(isset($body['gio_grooming'])){
        $time=thoiDiemLuuTru($body['gio_grooming']);
        if(!isset($body['ngay_grooming'])||$time->format('Y-m-d')!==$body['ngay_grooming'])throw new LoiLuuTru('Giờ chăm sóc phải thuộc ngày đã chọn.',400);
        $r=$manual(intdiv($time->getTimestamp(),60));
    }
    $byPet=array_column($groom['Thu_Cung'],null,'Ma_TC');$plan=[];
    foreach($r['plan'] as $block){
        $cursor=$block['start'];$services=[];
        foreach($byPet[$block['id']]['Dich_Vu'] as $dv){$finish=$cursor+$dv['Thoi_Luong_Phut'];$services[]=['Ma_DV'=>$dv['Ma_DV'],'Bat_Dau'=>$format($cursor),'Ket_Thuc'=>$format($finish),'Don_Gia_Khi_Dat'=>$dv['Gia_DV'],'Thoi_Luong_Phut'=>$dv['Thoi_Luong_Phut']];$cursor=$finish;}
        if($cursor!==$block['end'])throw new LogicException('Invalid combined service intervals');
        $plan[]=['Ma_TC'=>$block['id'],'Bat_Dau'=>$format($block['start']),'Ket_Thuc'=>$format($block['end']),'Dich_Vu'=>$services];
    }
    $cents=static fn(string $money)=>(int)str_replace('.','',$money);$total=$cents($stay['Bao_Gia']['Tong_Tien'])+$cents($groom['Tong_Tien']);
    if($total>999999999999999)throw new LoiLuuTru('Tổng tiền kết hợp vượt giới hạn dữ liệu.',400);
    $money=intdiv($total,100).'.'.str_pad((string)($total%100),2,'0',STR_PAD_LEFT);
    return ['Context'=>$context,'Luu_Tru'=>$stay,'Grooming'=>$groom,'Cong_Suat'=>$capacity,'Ket_Qua'=>$r['status'],'Lich_De_Xuat'=>$plan,
        'Gio_Giao'=>$input['nhan_phong'],'Gio_Nhan'=>$input['tra_phong'],'Tong_Tien'=>$money,'Tim_Kiem'=>array_diff_key($r,['plan'=>true]),
        'Cho_Phep_Ghi'=>false,'Ma_DL'=>null,'Gioi_Han'=>['Preview không giữ tài nguyên.','Gửi yêu cầu sẽ kiểm tra lại tài nguyên và giữ chỗ có hạn.',
            'Công suất danh nghĩa, chưa xác minh ca làm; SEARCH_LIMIT không phải không có lịch.']];
}
