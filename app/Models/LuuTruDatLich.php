<?php
declare(strict_types=1);
require_once __DIR__.'/DatLich.php';
require_once __DIR__.'/GiaLuuTru.php';

// Thành phần đọc độc lập F26: caller lấy Ma_KH từ guard, thời gian đã parse rõ timezone.
function phongKhaDungLuuTru(string $maCN, DateTimeImmutable $batDau, DateTimeImmutable $ketThuc, PDO $pdo): array
{
    if($ketThuc<=$batDau)throw new LoiLuuTru('Thời điểm trả phải sau thời điểm nhận.',400);
    $tz=new DateTimeZone('Asia/Ho_Chi_Minh');$start=$batDau->setTimezone($tz)->format('Y-m-d H:i:s');$end=$ketThuc->setTimezone($tz)->format('Y-m-d H:i:s');
    $effective=dieuKienGiuChoDatLich('d');
    $q=$pdo->prepare("SELECT p.Ma_Phong,p.Ma_Loai_Phong,p.Trang_Thai,
        EXISTS(SELECT 1 FROM CT_Dat_Phong c JOIN Dat_Lich d ON d.Ma_DL=c.Ma_DL WHERE c.Ma_Phong=p.Ma_Phong
            AND c.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND $effective
            AND c.Nhan_Phong_Du_Kien<? AND c.Tra_Phong_Du_Kien>?) AS Co_Trung,
        EXISTS(SELECT 1 FROM CT_Dat_Phong c JOIN Dat_Lich d ON d.Ma_DL=c.Ma_DL WHERE c.Ma_Phong=p.Ma_Phong AND
            ((c.Nhan_Phong_Thuc_Te IS NOT NULL AND c.Tra_Phong_Thuc_Te IS NULL AND c.Nhan_Phong_Thuc_Te<?)
            OR (c.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND NOT $effective
                AND NOT(d.Trang_Thai='Chờ Duyệt' AND d.Han_Thanh_Toan IS NOT NULL AND d.Han_Thanh_Toan<=NOW())
                AND c.Nhan_Phong_Du_Kien<? AND c.Tra_Phong_Du_Kien>?))) AS Can_Doi_Soat
        FROM Phong p JOIN Chi_Nhanh n ON n.Ma_CN=p.Ma_CN WHERE p.Ma_CN=? AND n.Trang_Thai='Hoạt Động' ORDER BY p.Ma_Phong");
    $q->execute([$end,$start,$end,$end,$start,$maCN]);$result=[];
    foreach($q->fetchAll(PDO::FETCH_ASSOC) as $row){
        $status=$row['Can_Doi_Soat']?'UNKNOWN':($row['Co_Trung']?'OCCUPIED':($row['Trang_Thai']==='Sẵn Sàng'?'AVAILABLE':($row['Trang_Thai']==='Ngừng Hoạt Động'?'UNAVAILABLE':'UNKNOWN')));
        $result[]=['Ma_Phong'=>$row['Ma_Phong'],'Ma_Loai_Phong'=>$row['Ma_Loai_Phong'],'Ket_Qua'=>$status];
    }
    return $result;
}

function kiemTraPhanBoLuuTru(array $pets, array $groups, array $types, array $available): array
{
    $seen=[];$errors=[];$used=[];$petMap=array_column($pets,null,'Ma_TC');$typeMap=array_column($types,null,'Ma_Loai_Phong');
    if(!array_is_list($groups))return ['Hop_Le'=>false,'Chua_Phan_Bo'=>array_keys($petMap),'Ly_Do'=>['NHOM_KHONG_HOP_LE']];
    foreach($groups as $group){
        if(!is_array($group)||!is_string($group['Ma_Loai_Phong']??null)||!is_array($group['Ma_TC']??null)||!array_is_list($group['Ma_TC'])||!$group['Ma_TC']){$errors[]='NHOM_KHONG_HOP_LE';continue;}
        $id=$group['Ma_Loai_Phong'];$type=$typeMap[$id]??null;$selected=[];
        foreach($group['Ma_TC'] as $pet){if(!is_string($pet)||!isset($petMap[$pet])||isset($seen[$pet])){$errors[]='THU_CUNG_LAP_HOAC_NGOAI_CONTEXT';continue;}$seen[$pet]=true;$selected[]=$petMap[$pet];}
        if(!$type){$errors[]='LOAI_PHONG_KHONG_HOP_LE';continue;}
        $check=kiemTraTieuChuanLuuTru($type,$selected);$errors=[...$errors,...$check['Ly_Do']];
        $used[$id]=($used[$id]??0)+1;
    }
    foreach($used as $id=>$number)if($number>($available[$id]??0))$errors[]='KHONG_DU_PHONG';
    $missing=array_values(array_diff(array_keys($petMap),array_keys($seen)));
    if($missing)$errors[]='CHUA_PHAN_BO_HET';
    return ['Hop_Le'=>!$errors,'Chua_Phan_Bo'=>$missing,'Ly_Do'=>array_values(array_unique($errors))];
}

function duLieuLuaChonLuuTru(string $maKH, array $body, DateTimeImmutable $start, DateTimeImmutable $end, PDO $pdo): array
{
    $context=kiemTraKhoiTaoDatLich($maKH,$body['ma_thu_cung'],'luu-tru',$body['ma_cn'],$pdo);
    kiemTraLichLuuTruCuaThu(array_column($context['Thu_Cung'],'Ma_TC'),$start,$end,$pdo);
    $busy=lichDaChiemGrooming($body['ma_cn'],array_column($context['Thu_Cung'],'Ma_TC'),$start->format('Y-m-d H:i:s'),$end->format('Y-m-d H:i:s'),$pdo);
    foreach($busy['Chi_Tiet'] as $row)if($row['Ma_CN']!==$body['ma_cn']&&in_array($row['Ma_TC'],array_column($context['Thu_Cung'],'Ma_TC'),true))throw new LoiLuuTru('Thú cưng có lịch Grooming tại chi nhánh khác trong kỳ lưu trú.',409);
    $all=phongKhaDungLuuTru($context['Chi_Nhanh']['Ma_CN'],$start,$end,$pdo);$counts=[];$unknown=[];
    foreach($all as $room){$type=$room['Ma_Loai_Phong'];if($room['Ket_Qua']==='AVAILABLE')$counts[$type]=($counts[$type]??0)+1;if($room['Ket_Qua']==='UNKNOWN')$unknown[$type]=($unknown[$type]??0)+1;}
    $types=[];$rates=[];$seconds=$end->getTimestamp()-$start->getTimestamp();
    foreach(danhSachLoaiPhongDatLich($pdo) as $type){
        if(!in_array($context['Chi_Nhanh']['Ma_CN'],array_column($type['Chi_Nhanh'],'Ma_CN'),true))continue;
        $eligible=[];foreach($context['Thu_Cung'] as $pet)if(kiemTraTieuChuanLuuTru($type,[$pet+['Ma_KH'=>$maKH]])['Phu_Hop'])$eligible[]=$pet['Ma_TC'];
        $rates[$type['Ma_Loai_Phong']]=$type['Goi_Gia'];
        $types[]=$type+['So_Phong_Kha_Dung'=>$counts[$type['Ma_Loai_Phong']]??0,'So_Phong_Chua_Xac_Minh'=>$unknown[$type['Ma_Loai_Phong']]??0,
            'Thu_Cung_Phu_Hop'=>$eligible,'Gia_Du_Kien'=>toiUuGiaLuuTru($seconds,$type['Goi_Gia'])];
    }
    return ['Context'=>$context,'Nhan_Phong'=>$start->format(DateTimeInterface::ATOM),'Tra_Phong'=>$end->format(DateTimeInterface::ATOM),
        'Loai_Phong'=>$types,'Counts'=>$counts,'Rates'=>$rates,'Cho_Phep_Ghi'=>false];
}

function kiemTraLichLuuTruCuaThu(array $ids,DateTimeImmutable $start,DateTimeImmutable $end,PDO $pdo):void
{
    $marks=implode(',',array_fill(0,count($ids),'?'));
    $effective=dieuKienGiuChoDatLich('d');
    $q=$pdo->prepare("SELECT 1 FROM CT_TC_Dat_Phong x JOIN CT_Dat_Phong c ON c.Ma_CT_DP=x.Ma_CT_DP JOIN Dat_Lich d ON d.Ma_DL=c.Ma_DL
        WHERE x.Ma_TC IN ($marks) AND
        ((c.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND $effective AND c.Nhan_Phong_Du_Kien<? AND c.Tra_Phong_Du_Kien>?)
        OR (c.Nhan_Phong_Thuc_Te IS NOT NULL AND c.Tra_Phong_Thuc_Te IS NULL AND c.Nhan_Phong_Thuc_Te<?)) LIMIT 1");
    $q->execute([...$ids,$end->format('Y-m-d H:i:s'),$start->format('Y-m-d H:i:s'),$end->format('Y-m-d H:i:s')]);
    if($q->fetchColumn())throw new LoiLuuTru('Thú cưng có lịch phòng trùng hoặc lượt lưu trú chưa ghi nhận trả. Vui lòng kiểm tra lại.',409);
}

function luuTruSanSangGhi(PDO $pdo):bool
{
    try{
        $q=$pdo->query("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='CT_Goi_Gia_Dat_Phong' ORDER BY ORDINAL_POSITION");
        if($q->fetchAll(PDO::FETCH_COLUMN)!==['Ma_CT_DP','Ma_BG','So_Luong','Don_Gia_Khi_Dat'])return false;
        if($pdo->query("SELECT IS_NULLABLE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='CT_Dat_Phong' AND COLUMN_NAME='Ma_BG'")->fetchColumn()!=='YES')return false;
        $pk=$pdo->query("SELECT COLUMN_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='CT_Goi_Gia_Dat_Phong' AND INDEX_NAME='PRIMARY' ORDER BY SEQ_IN_INDEX")->fetchAll(PDO::FETCH_COLUMN);
        if($pk!==['Ma_CT_DP','Ma_BG'])return false;
        if((int)$pdo->query("SELECT COUNT(*) FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND TRIGGER_NAME IN ('trg_ct_goi_gia_dp_bi','trg_ct_goi_gia_dp_ai','trg_ct_goi_gia_dp_bu','trg_ct_goi_gia_dp_bd','trg_bang_gia_goi_dp_bu')")->fetchColumn()!==5)return false;
        $guards=$pdo->query("SELECT ACTION_STATEMENT FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND TRIGGER_NAME IN ('trg_ct_dat_phong_bi','trg_ct_dat_phong_bu')")->fetchAll(PDO::FETCH_COLUMN);
        return count($guards)===2&&count(array_filter($guards,static fn($s)=>preg_match('/NEW\.Ma_BG\s+IS\s+NOT\s+NULL/i',$s)))===2;
    }catch(PDOException $e){return false;}
}

function khoaDuLieuLuuTru(array $plan,PDO $pdo):void
{
    $cn=$plan['Quote']['Context']['Chi_Nhanh']['Ma_CN'];$branch=chiTietChiNhanh($cn,$pdo,true);
    if(!$branch||$branch['Trang_Thai']!=='Hoạt Động')throw new LoiLuuTru('Chi nhánh không còn hoạt động.',409);
    $pets=$plan['Input']['ma_thu_cung'];sort($pets,SORT_STRING);$marks=implode(',',array_fill(0,count($pets),'?'));
    $q=$pdo->prepare("SELECT Ma_TC FROM Thu_Cung WHERE Ma_TC IN ($marks) ORDER BY Ma_TC FOR UPDATE");$q->execute($pets);$q->fetchAll();
    $q=$pdo->prepare('SELECT Ma_Phong FROM Phong WHERE Ma_CN=? ORDER BY Ma_Phong FOR UPDATE');$q->execute([$cn]);$q->fetchAll();
    $types=array_values(array_unique(array_column($plan['Input']['nhom_phong'],'Ma_Loai_Phong')));sort($types,SORT_STRING);$marks=implode(',',array_fill(0,count($types),'?'));
    $q=$pdo->prepare("SELECT Ma_Loai_Phong FROM Loai_Phong WHERE Ma_Loai_Phong IN ($marks) ORDER BY Ma_Loai_Phong FOR SHARE");$q->execute($types);$q->fetchAll();
    $q=$pdo->prepare("SELECT Ma_BG FROM Bang_Gia_Luu_Tru WHERE Ma_Loai_Phong IN ($marks) ORDER BY Ma_BG FOR SHARE");$q->execute($types);$q->fetchAll();
}

function chenChiTietLuuTru(string $maDL,array $plan,PDO $pdo):void
{
    $tz=new DateTimeZone(chinhSachGrooming()['timezone']);$start=new DateTimeImmutable($plan['Input']['nhan_phong']);$end=new DateTimeImmutable($plan['Input']['tra_phong']);
    $available=phongKhaDungLuuTru($plan['Quote']['Context']['Chi_Nhanh']['Ma_CN'],$start,$end,$pdo);$used=[];
    $parent=$pdo->prepare("INSERT INTO CT_Dat_Phong(Ma_CT_DP,Ma_DL,Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Don_Gia_Khi_Dat,Ma_BG,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,So_Luong_Tinh_Gia,So_Phut_Ngoai_Goi,Trang_Thai) VALUES(?,?,?,?,?,0,NULL,1,0,1,0,'Chờ Xác Nhận')");
    $pet=$pdo->prepare('INSERT INTO CT_TC_Dat_Phong(Ma_CT_DP,Ma_TC) VALUES(?,?)');
    $rate=$pdo->prepare('INSERT INTO CT_Goi_Gia_Dat_Phong(Ma_CT_DP,Ma_BG,So_Luong,Don_Gia_Khi_Dat) VALUES(?,?,?,?)');
    foreach($plan['Chi_Tiet_Phong'] as $i=>$row){
        $room=null;foreach($available as $r)if($r['Ket_Qua']==='AVAILABLE'&&$r['Ma_Loai_Phong']===$row['Ma_Loai_Phong']&&!isset($used[$r['Ma_Phong']])){$room=$r['Ma_Phong'];break;}
        if($room===null)throw new LoiLuuTru('Phòng không còn khả dụng cho phân bổ đã chọn.',409);$used[$room]=true;
        $parent->execute([$row['Ma_CT_DP'],$maDL,$room,$start->setTimezone($tz)->format('Y-m-d H:i:s'),$end->setTimezone($tz)->format('Y-m-d H:i:s')]);
        foreach($row['Ma_TC'] as $id)$pet->execute([$row['Ma_CT_DP'],$id]);
        foreach($plan['Quote']['Bao_Gia']['Phong'][$i]['Gia']['Goi_Ap_Dung'] as $g)$rate->execute([$row['Ma_CT_DP'],$g['Ma_BG'],$g['So_Luong'],$g['Don_Gia']]);
    }
}

function layYeuCauLuuTruDaTao(string $maDL,string $maKH,PDO $pdo):?array
{
    $base=layYeuCauGroomingDaTao($maDL,$maKH,$pdo);if(!$base)return null;
    $q=$pdo->prepare('SELECT c.*,p.Ten_Phong,p.Ma_Loai_Phong,l.Ten_Loai_Phong,p.Ma_CN AS Ma_CN_Phong FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong=c.Ma_Phong JOIN Loai_Phong l ON l.Ma_Loai_Phong=p.Ma_Loai_Phong WHERE c.Ma_DL=? ORDER BY c.Ma_CT_DP');$q->execute([$maDL]);$rooms=$q->fetchAll(PDO::FETCH_ASSOC);
    $petMap=[];$rateMap=[];
    $q=$pdo->prepare('SELECT x.Ma_CT_DP,x.Ma_TC,t.Ten_TC,t.Loai,t.Can_Nang_Kg FROM CT_TC_Dat_Phong x JOIN CT_Dat_Phong c ON c.Ma_CT_DP=x.Ma_CT_DP JOIN Thu_Cung t ON t.Ma_TC=x.Ma_TC WHERE c.Ma_DL=? ORDER BY x.Ma_TC');$q->execute([$maDL]);foreach($q->fetchAll(PDO::FETCH_ASSOC) as $r){$key=$r['Ma_CT_DP'];unset($r['Ma_CT_DP']);$petMap[$key][]=$r;}
    $q=$pdo->prepare('SELECT x.Ma_CT_DP,x.Ma_BG,g.So_Gio,x.So_Luong,x.Don_Gia_Khi_Dat FROM CT_Goi_Gia_Dat_Phong x JOIN CT_Dat_Phong c ON c.Ma_CT_DP=x.Ma_CT_DP JOIN Bang_Gia_Luu_Tru g ON g.Ma_BG=x.Ma_BG WHERE c.Ma_DL=? ORDER BY x.Ma_BG');$q->execute([$maDL]);foreach($q->fetchAll(PDO::FETCH_ASSOC) as $r){$key=$r['Ma_CT_DP'];unset($r['Ma_CT_DP']);$rateMap[$key][]=$r;}
    foreach($rooms as &$room){$room['Thu_Cung']=$petMap[$room['Ma_CT_DP']]??[];$room['Goi_Gia']=$rateMap[$room['Ma_CT_DP']]??[];}unset($room);
    return [...$base,'Phong'=>$rooms,'Gio_Giao'=>$rooms?min(array_column($rooms,'Nhan_Phong_Du_Kien')):null,'Gio_Nhan'=>$rooms?max(array_column($rooms,'Tra_Phong_Du_Kien')):null];
}
