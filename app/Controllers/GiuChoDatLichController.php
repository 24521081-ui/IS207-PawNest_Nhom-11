<?php
declare(strict_types=1);
require_once __DIR__.'/KetHopDatLichController.php';
require_once __DIR__.'/../Models/PhanCaChamSoc.php';
require_once __DIR__.'/../Models/NhiemVuLuuTru.php';
require_once __DIR__.'/../Services/ThanhToanDichVu.php';

function baoGiaGiuChoDaTonTai(string $action,array &$body,string $maKH,PDO $pdo):?array
{
    $again=$body['dat_lai']??false;if(!is_bool($again))throw new LoiDatLich('Xác nhận đặt lại không hợp lệ.',400);unset($body['dat_lai']);
    [$ns,$mode]=match($action){'de-xuat-grooming'=>['phuong_an_grooming','spa'],'de-xuat-luu-tru'=>['phuong_an_luu_tru','luu-tru'],'de-xuat-ket-hop'=>['phuong_an_ket_hop','ket-hop']};
    $input=match($mode){'spa'=>noiDungYeuCauGrooming(kiemTraYeuCauGrooming($body,false,false)),'luu-tru'=>kiemTraInputLuuTru($body,true,false),'ket-hop'=>noiDungYeuCauKetHop($body)};
    foreach($_SESSION[$ns]??[] as $id=>$p){
        if($p['Ma_KH']!==$maKH||$p['Input']!==$input)continue;$h=layDatCocDatLich($id,$maKH,$pdo);if(!$h||$h['Dat_Lich']['Han_Thanh_Toan']===null)continue;
        if($again){
            if(!in_array($h['Trang_Thai_Giu'],['HET_HAN','DA_HUY'],true))throw new LoiDatLich('Yêu cầu cũ còn giữ chỗ hoặc đã đặt cọc. Hãy kiểm tra lịch đó trước.',409);
            if($h['Trang_Thai_Giu']==='HET_HAN')giaoDichBooking($h['Dat_Lich']['Ma_CN'],[],$pdo,function()use($id,$maKH,$pdo){$fresh=layDatCocDatLich($id,$maKH,$pdo,true);if($fresh['Trang_Thai_Giu']==='HET_HAN')giaiPhongGiuCho($id,'Hết hạn giữ chỗ',$pdo);else throw new LoiDatLich('Trạng thái yêu cầu cũ vừa thay đổi.',409);});
            unset($_SESSION[$ns][$id]);continue;
        }
        $plan=['Loai'=>$mode,'Ma_DL'=>$id,'Input'=>$input,'Quote'=>$p['Quote'],...($mode==='spa'?['Grooming'=>$p]:($mode==='luu-tru'?['Phong'=>$p]:['Grooming'=>$p['Grooming'],'Phong'=>$p['Phong']]))];
        return [...$p['Quote'],'Ma_DL'=>$id,'Da_Tao'=>true,'Cho_Phep_Ghi'=>false,'Ket_Qua_Ghi'=>kiemTraBookingGiuCho($maKH,$plan,$pdo)];
    }return null;
}

function xuLyKhungGioGrooming(array $body):array
{
    $actor=yeuCauVaiTro(['VT01']);if(!$actor['Ma_KH'])throw new LoiDatLich('Chưa có hồ sơ khách hàng.',403);
    $date=$body['ngay']??null;unset($body['ngay']);
    if(!is_string($date)||!preg_match('/\A\d{4}-\d\d-\d\d\z/',$date))throw new LoiDatLich('Ngày Grooming không hợp lệ.',400);
    $policy=chinhSachGrooming();
    $body['gio_giao_mong_muon']=$date.'T'.$policy['gio_mo'].':00'.$policy['iso_offset'];$checked=kiemTraYeuCauGrooming($body,false,false);$p=database();
    $quoted=baoGiaLuaChonGrooming($actor['Ma_KH'],$checked['ma_thu_cung'],$checked['ma_cn'],$checked['lua_chon'],$p);
    $start=new DateTimeImmutable($checked['gio_giao_mong_muon']);$end=new DateTimeImmutable($date.'T'.$policy['gio_dong'].':00'.$policy['iso_offset']);$now=new DateTimeImmutable('now',$start->getTimezone());$cap=congSuatDanhNghiaGrooming($checked['ma_cn'],$p);
    $busy=lichDaChiemGrooming($checked['ma_cn'],$checked['ma_thu_cung'],$start->format('Y-m-d H:i:s'),$end->format('Y-m-d H:i:s'),$p);$slots=[];$unknown=false;
    for($t=$start;$t<$end;$t=$t->modify('+30 minutes')){
        if($t->getTimestamp()<$now->getTimestamp()+3600||$t>$now->modify('+30 days'))continue;
        $r=lapPhuongAnGrooming($quoted['Thu_Cung'],$checked['ma_cn'],$t,$cap,$busy);
        if($r['Ket_Qua']==='FEASIBLE')$slots[$t->format(DateTimeInterface::ATOM)]=['Gio_Mong_Muon'=>$t->format(DateTimeInterface::ATOM),'Gio_Giao'=>$r['Gio_Giao_De_Xuat'],'Gio_Nhan'=>$r['Gio_Nhan_Du_Kien'],'Ket_Qua'=>'FEASIBLE'];
        else $slots[$t->format(DateTimeInterface::ATOM)]=['Gio_Mong_Muon'=>$t->format(DateTimeInterface::ATOM),'Gio_Giao'=>$t->format(DateTimeInterface::ATOM),'Gio_Nhan'=>null,'Ket_Qua'=>$r['Ket_Qua']];
        if(in_array($r['Ket_Qua'],['CAPACITY_UNKNOWN','SEARCH_LIMIT'],true))$unknown=true;
    }
    return ['Ngay'=>$date,'Khung_Gio'=>array_values($slots),'Chua_Ket_Luan'=>$unknown,'Cong_Suat'=>$cap,'Thu_Cung'=>$quoted['Thu_Cung'],'Tong_Tien'=>$quoted['Tong_Tien'],'Cho_Phep_Ghi'=>false];
}

function noiDungYeuCauKetHop(array $body,bool $kiemTraTuongLai=true):array
{
    $body=json_decode(json_encode($body,JSON_THROW_ON_ERROR),true,512,JSON_THROW_ON_ERROR);
    $stay=$body;unset($stay['lua_chon'],$stay['ngay_grooming'],$stay['gio_grooming']);$stay['hinh_thuc']='luu-tru';$input=kiemTraInputLuuTru($stay,true,$kiemTraTuongLai);
    if(!is_array($body['lua_chon']??null)||!array_is_list($body['lua_chon'])||!$body['lua_chon'])throw new LoiDatLich('Cần ít nhất một thú tham gia Grooming.',400);
    foreach($body['lua_chon'] as $row)if(!is_array($row)||!is_string($row['ma_tc']??null))throw new LoiDatLich('Lựa chọn Grooming không hợp lệ.',400);
    $input['hinh_thuc']='ket-hop';$input['lua_chon']=$body['lua_chon'];if(isset($body['ngay_grooming']))$input['ngay_grooming']=$body['ngay_grooming'];if(isset($body['gio_grooming']))$input['gio_grooming']=$body['gio_grooming'];usort($input['lua_chon'],static fn($a,$b)=>strcmp($a['ma_tc'],$b['ma_tc']));return $input;
}

function chuKyPhuongAnKetHop(array $quote):string
{
    return hash('sha256',json_encode([chuKyBaoGiaLuuTru($quote['Luu_Tru']),$quote['Grooming']['Thu_Cung'],$quote['Lich_De_Xuat'],
        $quote['Cong_Suat']['Cong_Suat_Danh_Nghia'],$quote['Tong_Tien']],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR));
}

function taoPhuongAnKetHop(string $maKH,array $input,array $quote, ?PDO $pdo = null):array
{
    $stay=$input;unset($stay['lua_chon'],$stay['ngay_grooming'],$stay['gio_grooming']);$stay['hinh_thuc']='luu-tru';
    $gq=[...$quote['Grooming'],'Context'=>$quote['Context'],'Lich_De_Xuat'=>$quote['Lich_De_Xuat']];
    return ['Ma_KH'=>$maKH,'Input'=>$input,'Quote'=>$quote,'Phong'=>taoPhuongAnLuuTru($maKH,$stay,$quote['Luu_Tru'],$pdo),
        'Grooming'=>taoDuLieuPhuongAnGrooming($maKH,['ma_thu_cung'=>$input['ma_thu_cung']],$gq,$pdo),'Het_Han'=>time()+1800];
}

function docPhuongAnGiuCho(string $maKH,array $body):array
{
    $id=$body['ma_dl']??null;$mode=$body['hinh_thuc']??null;
    if(!maDatLichHopLe($id)||($body['xac_nhan']??null)!==true)throw new LoiDatLich('Cần mã phương án và xác nhận đặt cọc.',400);
    unset($body['ma_dl'],$body['xac_nhan']);
    if($mode==='spa'){
        $accepted=$body['gio_giao_da_chap_nhan']??null;unset($body['gio_giao_da_chap_nhan']);
        $input=noiDungYeuCauGrooming(kiemTraYeuCauGrooming($body,false,false));$p=$_SESSION['phuong_an_grooming'][$id]??null;
        if(!$p||$p['Ma_KH']!==$maKH||$p['Input']!==$input||$accepted!==$p['Quote']['Gio_Giao_De_Xuat'])throw new LoiDatLich('Mã hoặc nội dung Grooming không khớp. Hãy kiểm tra yêu cầu đã gửi.',409);
        return ['Ma_DL'=>$id,'Loai'=>$mode,'Input'=>$input,'Quote'=>$p['Quote'],'Grooming'=>$p,'Het_Han'=>$p['Het_Han'],'Vo_Hieu'=>$p['Vo_Hieu']??false];
    }
    if($mode==='luu-tru'){
        $input=kiemTraInputLuuTru($body,true,false);$p=$_SESSION['phuong_an_luu_tru'][$id]??null;
        if(!$p||$p['Ma_KH']!==$maKH||$p['Input']!==$input)throw new LoiDatLich('Mã hoặc phân bổ phòng không khớp. Hãy kiểm tra yêu cầu đã gửi.',409);
        return ['Ma_DL'=>$id,'Loai'=>$mode,'Input'=>$input,'Quote'=>$p['Quote'],'Phong'=>$p,'Het_Han'=>$p['Het_Han'],'Vo_Hieu'=>$p['Vo_Hieu']??false];
    }
    if($mode==='ket-hop'){
        // Structural replay does not reapply future-time policy.
        $p=$_SESSION['phuong_an_ket_hop'][$id]??null;
        $input=noiDungYeuCauKetHop($body,false);
        if(!$p||$p['Ma_KH']!==$maKH||$p['Input']!==$input)throw new LoiDatLich('Mã hoặc nội dung kết hợp không khớp. Hãy kiểm tra yêu cầu đã gửi.',409);
        return [...$p,'Ma_DL'=>$id,'Loai'=>$mode];
    }
    throw new LoiDatLich('Hình thức đặt lịch không hợp lệ.',400);
}

function tongTienPhuongAnGiuCho(array $plan):string
{
    return $plan['Loai']==='luu-tru'?$plan['Quote']['Bao_Gia']['Tong_Tien']:$plan['Quote']['Tong_Tien'];
}

function kiemTraBookingGiuCho(string $maKH,array $plan,PDO $pdo,bool $replay=true):array
{
    $id=$plan['Ma_DL'];$hasRooms=isset($plan['Phong']);
    $data=$hasRooms?layYeuCauLuuTruDaTao($id,$maKH,$pdo):layYeuCauGroomingDaTao($id,$maKH,$pdo);
    if(!$data)throw new LoiDatLich('Không tìm thấy yêu cầu của bạn.',404);
    $h=$data['Dat_Lich'];$total=tongTienPhuongAnGiuCho($plan);
    $net=tienBookingTuDonVi((int)str_replace('.','',$total)-(int)str_replace('.','',$h['Giam_Gia']));
    if($h['Ma_CN']!==$plan['Quote']['Context']['Chi_Nhanh']['Ma_CN']||$h['Tong_Tien']!==$total||$h['Tien_Coc_Yeu_Cau']!==soTienCocThu($net)||$h['Han_Thanh_Toan']===null||!in_array($h['Trang_Thai'],['Chờ Duyệt','Đã Xác Nhận','Đã Hủy'],true))throw new LoiDatLich('Lịch đã tồn tại nhưng không còn khớp phương án đã xác nhận.',409);
    $expectedState=$h['Trang_Thai']==='Đã Hủy'?'Đã Hủy':'Đã Giữ Chỗ';
    foreach([...$data['Chi_Tiet'],...($data['Phong']??[])] as $row)if($row['Trang_Thai']!==$expectedState)throw new LoiDatLich('Lịch đã thay đổi trạng thái. Vui lòng xem lịch đã đặt.',409);
    // Existing verifiers keep their exact owner/IDs/prices/interval/package checks.
    $base=$data;$base['Dat_Lich']['Trang_Thai']='Chờ Duyệt';$base['Dat_Lich']['Tien_Coc_Yeu_Cau']='0.00';$base['Dat_Lich']['Giam_Gia']='0.00';$base['Dat_Lich']['Ma_Voucher']=null;
    foreach($base['Chi_Tiet'] as &$row)$row['Trang_Thai']='Chờ Xác Nhận';unset($row);
    if($hasRooms){
        foreach($base['Phong'] as &$row)$row['Trang_Thai']='Chờ Xác Nhận';unset($row);
        $roomOnly=$base;$roomOnly['Chi_Tiet']=[];$roomOnly['Dat_Lich']['Tong_Tien']=$plan['Phong']['Quote']['Bao_Gia']['Tong_Tien'];ketQuaLapLaiLuuTru($roomOnly,$plan['Phong']);
    }elseif((int)$h['So_Chi_Tiet_Phong']!==0)throw new LoiDatLich('Yêu cầu Grooming có chi tiết phòng ngoài phương án.',409);
    if(isset($plan['Grooming'])){
        $serviceOnly=$base;$serviceOnly['Dat_Lich']['So_Chi_Tiet_Phong']=0;$serviceOnly['Dat_Lich']['Tong_Tien']=$plan['Grooming']['Quote']['Tong_Tien'];ketQuaLapLaiGrooming($serviceOnly,$plan['Grooming']);
    }elseif($base['Chi_Tiet'])throw new LoiDatLich('Yêu cầu lưu trú có dịch vụ ngoài phương án.',409);
    $receipt=layDatCocDatLich($id,$maKH,$pdo);
    return [...$data,...$receipt,'Da_Tao'=>true,'Lap_Lai'=>$replay];
}

function ghiBookingGiuCho(string $maKH,array $plan,PDO $pdo):array
{
    if(!cauHinhDatCocThu()['Bat_Thu_Nghiem'])throw new LoiDatLich('Chưa mở đặt cọc thử nghiệm trên môi trường này.',409);
    if(isset($plan['Phong'])&&!luuTruSanSangGhi($pdo))throw new LoiDatLich('Chưa mở đặt phòng trên môi trường này.',409);
    $id=$plan['Ma_DL'];$cn=$plan['Quote']['Context']['Chi_Nhanh']['Ma_CN'];$pets=$plan['Input']['ma_thu_cung'];
    return giaoDichBooking($cn,$pets,$pdo,function()use($maKH,$plan,$pdo,$id,$cn,$pets){
        $old=layDatCocDatLich($id,$maKH,$pdo,true);
        if($old){
            if($old['Trang_Thai_Giu']==='HET_HAN')giaiPhongGiuCho($id,'Hết hạn giữ chỗ',$pdo);
            return kiemTraBookingGiuCho($maKH,$plan,$pdo);
        }
        if(($plan['Vo_Hieu']??false)||time()>$plan['Het_Han'])throw new LoiDatLich('Phương án đã hết hiệu lực. Hãy kiểm tra và xác nhận lại.',409,true);
        if(isset($plan['Phong'])){
            khoaDuLieuLuuTru($plan['Phong'],$pdo);
            foreach($plan['Input']['nhom_phong'] as $g)if(count($g['Ma_TC'])>1&&($g['Dong_Y_O_Chung']??null)!==true)throw new LoiDatLich('Vui lòng xác nhận đồng ý ở chung cho nhóm nhiều thú.',400);
        }
        if(isset($plan['Grooming']))khoaDuLieuGrooming($plan['Grooming'],$pdo);
        $q=$pdo->prepare('SELECT n.Ma_NV FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK WHERE n.Ma_CN=? ORDER BY n.Ma_NV FOR SHARE');$q->execute([$cn]);$q->fetchAll();
        if($plan['Loai']==='spa'){
            $fresh=baoGiaGrooming($maKH,kiemTraYeuCauGrooming($plan['Input']),$pdo);
            $same=$fresh['Ket_Qua']==='FEASIBLE'&&chuKyPhuongAnGrooming($fresh)===chuKyPhuongAnGrooming($plan['Quote']);
        }elseif($plan['Loai']==='luu-tru'){
            $fresh=baoGiaLuuTru($maKH,kiemTraInputLuuTru($plan['Input']),$pdo);$same=chuKyBaoGiaLuuTru($fresh)===chuKyBaoGiaLuuTru($plan['Quote']);
        }else{
            $fresh=baoGiaKetHop($maKH,$plan['Input'],$pdo);$same=$fresh['Ket_Qua']==='FEASIBLE'&&chuKyPhuongAnKetHop($fresh)===chuKyPhuongAnKetHop($plan['Quote']);
        }
        if(!$same)throw new LoiDatLich('Tài nguyên, giá hoặc lịch vừa thay đổi. Hãy kiểm tra và xác nhận phương án mới.',409,true);
        kiemTraTaiNguyenCheoChiNhanh($plan,$pdo);
        $total=tongTienPhuongAnGiuCho($plan);$deposit=soTienCocThu($total);chenHeaderDatLich($id,$maKH,$cn,$total,$pdo);
        if(isset($plan['Phong']))chenChiTietLuuTru($id,$plan['Phong'],$pdo);
        if(isset($plan['Grooming']))chenChiTietGrooming($id,$plan['Grooming']['Chi_Tiet'],$pdo);
        // Seal the completed bundle before resources become held. No MySQL lock survives commit.
        $description=match($plan['Loai']){'spa'=>'Đặt lịch Grooming','luu-tru'=>'Đặt phòng lưu trú','ket-hop'=>'Đặt lịch Grooming kết hợp lưu trú'};
        $q=$pdo->prepare('UPDATE Dat_Lich SET Han_Thanh_Toan=DATE_ADD(NOW(),INTERVAL 300 SECOND),Tien_Coc_Yeu_Cau=?,Ghi_Chu=? WHERE Ma_DL=?');$q->execute([$deposit,($plan['Ghi_Chu']??'')!==''?$plan['Ghi_Chu']:$description,$id]);
        foreach(['CT_Dat_Phong','CT_Dat_DV'] as $table){$q=$pdo->prepare("UPDATE $table SET Trang_Thai='Đã Giữ Chỗ' WHERE Ma_DL=?");$q->execute([$id]);}
        $q=$pdo->prepare("INSERT INTO Thanh_Toan(Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Cong_Thanh_Toan,Request_Key,Ghi_Chu) VALUES(?,?,'Đặt Cọc','Trực Tuyến',?,'PAWNEST_DEMO',?,'Thanh toán thử nghiệm; không có giao dịch tài chính thật')");$q->execute([capMaDinhDanh($pdo,'TT'),$id,$deposit,'booking-demo:'.$id]);
        return kiemTraBookingGiuCho($maKH,$plan,$pdo,false);
    });
}

function kiemTraTaiNguyenCheoChiNhanh(array $plan,PDO $pdo):void
{
    $cn=$plan['Quote']['Context']['Chi_Nhanh']['Ma_CN'];$effective=dieuKienGiuChoDatLich('d');
    if(isset($plan['Phong'])){
        $a=thoiDiemLuuTru($plan['Input']['nhan_phong'])->format('Y-m-d H:i:s');$b=thoiDiemLuuTru($plan['Input']['tra_phong'])->format('Y-m-d H:i:s');
        $occ=lichDaChiemGrooming($cn,$plan['Input']['ma_thu_cung'],$a,$b,$pdo);
        foreach($occ['Chi_Tiet'] as $row)if($row['Ma_CN']!==$cn&&in_array($row['Ma_TC'],$plan['Input']['ma_thu_cung'],true))throw new LoiDatLich('Thú cưng đang có lịch tại chi nhánh khác trong kỳ lưu trú.',409,true);
    }
    foreach($plan['Grooming']['Chi_Tiet']??[] as $s){
        $q=$pdo->prepare("SELECT 1 FROM CT_TC_Dat_Phong x JOIN CT_Dat_Phong c ON c.Ma_CT_DP=x.Ma_CT_DP JOIN Dat_Lich d ON d.Ma_DL=c.Ma_DL WHERE x.Ma_TC=? AND
            ((d.Ma_CN<>? AND c.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND $effective AND c.Nhan_Phong_Du_Kien<? AND c.Tra_Phong_Du_Kien>?)
            OR(c.Nhan_Phong_Thuc_Te IS NOT NULL AND c.Tra_Phong_Thuc_Te IS NULL AND c.Nhan_Phong_Thuc_Te<?)) LIMIT 1");
        $q->execute([$s['Ma_TC'],$cn,$s['Ket_Thuc_Du_Kien'],$s['Bat_Dau_Du_Kien'],$s['Ket_Thuc_Du_Kien']]);if($q->fetchColumn())throw new LoiDatLich('Thú cưng đang lưu trú tại chi nhánh khác hoặc chưa có giờ trả.',409,true);
    }
}

function xuLyGiuChoDatLich(string $action,array $query,array $body):array
{
    $actor=yeuCauVaiTro(['VT01']);$maKH=$actor['Ma_KH']??null;if(!$maKH)throw new LoiDatLich('Chưa có hồ sơ khách hàng.',403);
    if($query)throw new LoiDatLich('Yêu cầu chỉ nhận JSON body.',400);$p=database();$p->exec("SET time_zone='+07:00'");
    if(in_array($action,['xac-nhan-dat-coc','tao-yeu-cau-grooming','tao-yeu-cau-luu-tru','tao-yeu-cau-ket-hop'],true)){
        $expected=match($action){'tao-yeu-cau-grooming'=>'spa','tao-yeu-cau-luu-tru'=>'luu-tru','tao-yeu-cau-ket-hop'=>'ket-hop',default=>$body['hinh_thuc']??null};
        if(($body['hinh_thuc']??null)!==$expected)throw new LoiDatLich('Hình thức không khớp action đặt lịch.',400);
        $note=$body['ghi_chu']??'';
        if(!is_string($note)||mb_strlen($note)>500)throw new LoiDatLich('Ghi chú tối đa 500 ký tự.',400);
        unset($body['ghi_chu']);
        return ghiBookingGiuCho($maKH,docPhuongAnGiuCho($maKH,$body)+['Ghi_Chu'=>trim($note)],$p);
    }
    $id=$body['ma_dl']??null;
    if(!maDatLichHopLe($id))throw new LoiDatLich('Mã đặt lịch không hợp lệ.',400);
    $keys=$action==='mo-phong-dat-coc'?['ma_dl','kich_ban']:['ma_dl'];if(array_diff(array_keys($body),$keys)||array_diff($keys,array_keys($body)))throw new LoiDatLich('Dữ liệu đặt cọc không hợp lệ.',400);
    $h=layDatCocDatLich($id,$maKH,$p);if(!$h)throw new LoiDatLich('Không tìm thấy lịch của bạn.',404);
    if($action==='mo-phong-dat-coc')return moPhongDatCoc($maKH,$id,$body['kich_ban'],$p);
    return giaoDichBooking($h['Dat_Lich']['Ma_CN'],[],$p,function()use($action,$maKH,$id,$p){
        $h=layDatCocDatLich($id,$maKH,$p,true);
        if($h['Trang_Thai_Giu']==='HET_HAN')giaiPhongGiuCho($id,'Hết hạn giữ chỗ',$p);
        elseif($action==='huy-giu-cho'){
            if($h['Trang_Thai_Giu']==='DA_DAT_COC')throw new LoiDatLich('Lịch đã đặt cọc. Việc hủy và hoàn tiền cần được xử lý theo chính sách riêng.',409);
            if($h['Dat_Lich']['Trang_Thai']!=='Chờ Duyệt'&&$h['Dat_Lich']['Trang_Thai']!=='Đã Hủy')throw new LoiDatLich('Lịch đã chuyển xử lý, không thể hủy giữ chỗ.',409);
            giaiPhongGiuCho($id,'Khách hủy giữ chỗ',$p);
        }
        return layDatCocDatLich($id,$maKH,$p);
    });
}

function moPhongDatCoc(string $maKH,string $id,mixed $scenario,PDO $pdo):array
{
    yeuCauCongThanhToanDichVuThu();
    if(!is_string($scenario)||!in_array($scenario,['thanh-cong','that-bai','chua-thanh-toan'],true))throw new LoiDatLich('Kịch bản thanh toán không hợp lệ.',400);
    $h=layDatCocDatLich($id,$maKH,$pdo);if(!$h||!$h['Thu_Nghiem']||count($h['Thanh_Toan'])!==1)throw new LoiDatLich('Không tìm thấy giao dịch thử của bạn.',404);
    if($scenario==='chua-thanh-toan')return $h;
    $tt=$h['Thanh_Toan'][0];$event=['Ma_DL'=>$id,'Ma_TT'=>$tt['Ma_TT'],'So_Tien'=>$tt['So_Tien'],'Ket_Qua'=>$scenario,'Ma_Tham_Chieu'=>'DEMO-'.$tt['Ma_TT']];
    // Only this development adapter can sign a provider event. Never trust a posted success flag.
    $event['Chu_Ky']=kyKetQuaThanhToanDichVuThu($event);
    return nhanKetQuaDatCocThu($maKH,$event,$pdo);
}

function nhanKetQuaDatCocThu(string $maKH,array $event,PDO $pdo):array
{
    if(!cauHinhDatCocThu()['Bat_Thu_Nghiem'])throw new LoiDatLich('Thanh toán thử nghiệm chưa bật.',404);
    $sig=$event['Chu_Ky']??null;unset($event['Chu_Ky']);
    if(!is_string($sig)||!hash_equals(kyKetQuaThanhToanDichVuThu($event),$sig))throw new LoiDatLich('Không xác minh được kết quả thanh toán.',403);
    $h=layDatCocDatLich($event['Ma_DL'],$maKH,$pdo);if(!$h)throw new LoiDatLich('Không tìm thấy lịch của bạn.',404);
    return giaoDichBooking($h['Dat_Lich']['Ma_CN'],[],$pdo,function()use($maKH,$event,$pdo){
        $id=$event['Ma_DL'];$h=layDatCocDatLich($id,$maKH,$pdo,true);$tt=$h['Thanh_Toan'][0]??null;
        if(!$tt||count($h['Thanh_Toan'])!==1||$tt['Cong_Thanh_Toan']!=='PAWNEST_DEMO'||$event['Ma_TT']!==$tt['Ma_TT']||$event['So_Tien']!==$tt['So_Tien']||$tt['So_Tien']!==$h['Dat_Lich']['Tien_Coc_Yeu_Cau'])throw new LoiDatLich('Số tiền hoặc giao dịch thanh toán không khớp.',409);
        if(in_array($tt['Trang_Thai'],['Thành Công','Thanh Toán Muộn'],true))return $h;
        if($h['Trang_Thai_Giu']==='HET_HAN')giaiPhongGiuCho($id,'Hết hạn giữ chỗ',$pdo);
        if($event['Ket_Qua']==='thanh-cong'){
            $status=$h['Trang_Thai_Giu']==='DANG_GIU'?'Thành Công':'Thanh Toán Muộn';
            $q=$pdo->prepare('UPDATE Thanh_Toan SET Trang_Thai=?,Ma_Tham_Chieu_GD=?,Thoi_Diem_TT=NOW() WHERE Ma_TT=?');$q->execute([$status,$event['Ma_Tham_Chieu'],$tt['Ma_TT']]);
            if($status==='Thành Công')tuDongPhanCongDatLich($pdo,$id);
        }elseif($h['Trang_Thai_Giu']==='DANG_GIU'){$q=$pdo->prepare("UPDATE Thanh_Toan SET Trang_Thai='Thất Bại' WHERE Ma_TT=?");$q->execute([$tt['Ma_TT']]);}
        return layDatCocDatLich($id,$maKH,$pdo);
    });
}
