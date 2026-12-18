<?php
declare(strict_types=1);

// Thuần: thời gian thực tính giây, giá chuỗi DECIMAL; không DB/HTTP/Session.
function toiUuGiaLuuTru(int $soGiay, array $bangGia, int $maxStates = 20000): array
{
    $failure=static fn(string $status):array=>['Ket_Qua'=>$status,'Goi_Ap_Dung'=>[]];
    if($soGiay<=0 || !array_is_list($bangGia) || $maxStates<=0)return $failure('INVALID_INPUT');
    $hours=intdiv($soGiay,3600)+($soGiay%3600===0?0:1);
    $rates=[];$seen=[];$seenIds=[];
    foreach($bangGia as $r){
        if(!is_array($r))return $failure('INVALID_INPUT');
        if(array_key_exists('Dang_Hoat_Dong',$r)){
            if(!in_array($r['Dang_Hoat_Dong'],[true,false,0,1],true))return $failure('INVALID_INPUT');
            if(!$r['Dang_Hoat_Dong'])continue;
        }
        $id=$r['Ma_BG']??null;$duration=$r['So_Gio']??null;$price=$r['Don_Gia']??null;
        if(!is_string($id)||$id===''||!is_int($duration)||!in_array($duration,[1,24,72,168],true)
            ||!is_string($price)||!preg_match('/\A[0-9]{1,13}(?:\.[0-9]{1,2})?\z/',$price)||isset($seen[$duration])||isset($seenIds[$id]))return $failure('INVALID_INPUT');
        $parts=explode('.',$price);$cents=(int)$parts[0]*100+(int)str_pad($parts[1]??'',2,'0');
        if($cents<=0||$cents>999999999999999)return $failure('INVALID_INPUT');
        $seen[$duration]=true;$seenIds[$id]=true;$rates[]=['Ma_BG'=>$id,'So_Gio'=>$duration,'Cents'=>$cents];
    }
    if(!$rates)return $failure('NO_ACTIVE_RATE');
    usort($rates,static fn($a,$b)=>($a['So_Gio']<=>$b['So_Gio'])?:strcmp($a['Ma_BG'],$b['Ma_BG']));
    $maxDuration=max(array_column($rates,'So_Gio'));
    if($hours>$maxStates || $maxDuration-1>$maxStates-$hours)return $failure('SEARCH_LIMIT');
    $last=$hours+$maxDuration-1;
    $cost=[0=>0];$count=[0=>0];$previous=[];$chosen=[];
    for($h=1;$h<=$last;$h++)foreach($rates as $index=>$r){
        $before=$h-$r['So_Gio'];
        if($before<0||!isset($cost[$before])||$cost[$before]>999999999999999-$r['Cents'])continue;
        $value=$cost[$before]+$r['Cents'];$pieces=$count[$before]+1;
        if(!isset($cost[$h])||$value<$cost[$h]||($value===$cost[$h]&&$pieces<$count[$h])){
            $cost[$h]=$value;$count[$h]=$pieces;$previous[$h]=$before;$chosen[$h]=$index;
        }
    }
    $best=null;
    for($h=$hours;$h<=$last;$h++)if(isset($cost[$h])&&($best===null||$cost[$h]<$cost[$best]
        ||($cost[$h]===$cost[$best]&&($h<$best||($h===$best&&$count[$h]<$count[$best])))))$best=$h;
    if($best===null)return $failure('PRICE_LIMIT');
    $quantities=[];
    for($cursor=$best;$cursor>0;$cursor=$previous[$cursor]){$i=$chosen[$cursor];$quantities[$i]=($quantities[$i]??0)+1;}
    $money=static fn(int $n):string=>intdiv($n,100).'.'.str_pad((string)($n%100),2,'0',STR_PAD_LEFT);
    $lines=[];foreach($rates as $i=>$r)if(isset($quantities[$i]))$lines[]=['Ma_BG'=>$r['Ma_BG'],'So_Gio'=>$r['So_Gio'],
        'So_Luong'=>$quantities[$i],'Don_Gia'=>$money($r['Cents']),'Thanh_Tien'=>$money($r['Cents']*$quantities[$i])];
    return ['Ket_Qua'=>'PRICED','Thoi_Luong_Thuc_Te_Giay'=>$soGiay,'So_Gio_Tinh_Phi'=>$hours,
        'Tong_Gio_Goi'=>$best,'So_Gio_Du'=>$best-$hours,'So_Goi'=>$count[$best],
        'Goi_Ap_Dung'=>$lines,'Thanh_Tien'=>$money($cost[$best]),'Toi_Uu_Chi_Phi'=>true];
}

function tinhGiaCacPhongLuuTru(int $soGiay, array $nhomPhong, array $bangGiaTheoLoai): array
{
    if(!array_is_list($nhomPhong)||!$nhomPhong)return ['Ket_Qua'=>'INVALID_INPUT'];
    $cached=[];$rooms=[];$total=0;
    foreach($nhomPhong as $group){
        $type=$group['Ma_Loai_Phong']??null;
        if(!is_string($type)||$type==='')return ['Ket_Qua'=>'INVALID_INPUT'];
        $price=$cached[$type]??=toiUuGiaLuuTru($soGiay,$bangGiaTheoLoai[$type]??[]);
        if($price['Ket_Qua']!=='PRICED')return ['Ket_Qua'=>$price['Ket_Qua']];
        $parts=explode('.',$price['Thanh_Tien']);$cents=(int)$parts[0]*100+(int)$parts[1];
        if($total>999999999999999-$cents)return ['Ket_Qua'=>'PRICE_LIMIT'];
        $total+=$cents;$rooms[]=['Ma_Loai_Phong'=>$type,'Gia'=>$price];
    }
    return ['Ket_Qua'=>'PRICED','Phong'=>$rooms,'Tong_Tien'=>intdiv($total,100).'.'.str_pad((string)($total%100),2,'0',STR_PAD_LEFT)];
}
