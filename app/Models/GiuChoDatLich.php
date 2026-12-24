<?php
declare(strict_types=1);
require_once __DIR__ . '/../Services/ThanhToanDemo.php';

function cauHinhDatCocThu():array
{
    $enabled=getenv('APP_ENV')==='development'&&getenv('PAWNEST_DEMO_PAYMENT')==='1'&&strlen((string)getenv('PAWNEST_DEMO_PAYMENT_SECRET'))>=32;
    $percent=getenv('PAWNEST_DEMO_DEPOSIT_PERCENT');$percent=$percent===false?30:filter_var($percent,FILTER_VALIDATE_INT);
    if(!is_int($percent)||$percent<1||$percent>100)$enabled=false;
    return ['Bat_Thu_Nghiem'=>$enabled,'Ty_Le_Minh_Hoa'=>$percent,'Thoi_Han_Giu_Giay'=>300,'Cong'=>'PAWNEST_DEMO'];
}

function dieuKienGiuChoDatLich(string $alias='d'):string
{
    if(!preg_match('/\A[A-Za-z_]+\z/',$alias))throw new LogicException('Invalid internal SQL alias');
    return "($alias.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện') OR ($alias.Trang_Thai='Chờ Duyệt' AND
        ($alias.Han_Thanh_Toan>NOW() OR ($alias.Tien_Coc_Yeu_Cau>0 AND
        COALESCE((SELECT SUM(tt.So_Tien) FROM Thanh_Toan tt WHERE tt.Ma_DL=$alias.Ma_DL AND tt.Loai_GD='Đặt Cọc' AND tt.Trang_Thai='Thành Công'),0)>=$alias.Tien_Coc_Yeu_Cau))))";
}

function soTienCocThu(string $total):string
{
    $n=(int)str_replace('.','',$total);$rate=cauHinhDatCocThu()['Ty_Le_Minh_Hoa'];
    if(!is_int($rate)||$rate<1||$rate>100||$n<=0)throw new LoiDatLich('Chưa có cấu hình đặt cọc hợp lệ cho yêu cầu này.',409);
    $cents=intdiv($n*$rate+99,100);
    return intdiv($cents,100).'.'.str_pad((string)($cents%100),2,'0',STR_PAD_LEFT);
}

function thongTinCocBaoGia(array $data):array
{
    $policy=cauHinhDatCocThu();$total=$data['Tong_Tien']??$data['Bao_Gia']['Tong_Tien']??null;
    if(!is_string($total))return $data;
    $data['Dat_Coc']=['Thu_Nghiem'=>$policy['Bat_Thu_Nghiem'],'Ty_Le_Minh_Hoa'=>$policy['Ty_Le_Minh_Hoa'],
        'So_Tien'=>$policy['Bat_Thu_Nghiem']&&(int)str_replace('.','',$total)>0?soTienCocThu($total):null,'Thoi_Han_Giu_Giay'=>300];
    $data['Cho_Phep_Ghi']=($data['Cho_Phep_Ghi']??false)&&$policy['Bat_Thu_Nghiem'];
    return $data;
}

// One short TX per mutation; the named lock also coordinates F19 catalog writers.
function giaoDichBooking(string $maCN,array $pets,PDO $pdo,callable $work):mixed
{
    if($pdo->inTransaction())throw new LogicException('Không mở transaction booking lồng nhau.');
    $pdo->exec("SET time_zone='+07:00'");
    for($attempt=0;$attempt<3;$attempt++){
        $locked=false;
        try{
            $locked=(int)$pdo->query("SELECT GET_LOCK('paw_nest:f19:write',2)")->fetchColumn()===1;
            if(!$locked)throw new LoiDatLich('Hệ thống đang xác nhận tài nguyên. Vui lòng thử lại cùng mã.',409);
            $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');$pdo->beginTransaction();
            $q=$pdo->prepare('SELECT Trang_Thai FROM Chi_Nhanh WHERE Ma_CN=? FOR UPDATE');$q->execute([$maCN]);if($q->fetchColumn()===false)throw new LoiDatLich('Không tìm thấy chi nhánh.',404);
            if($pets){sort($pets,SORT_STRING);$marks=implode(',',array_fill(0,count($pets),'?'));$q=$pdo->prepare("SELECT Ma_TC FROM Thu_Cung WHERE Ma_TC IN ($marks) ORDER BY Ma_TC FOR UPDATE");$q->execute($pets);$q->fetchAll();}
            $r=$work();$pdo->commit();return $r;
        }catch(Throwable $e){
            if($pdo->inTransaction())$pdo->rollBack();
            $retry=$e instanceof PDOException&&in_array((int)($e->errorInfo[1]??0),[1205,1213],true);
            if(!$retry)throw $e;
            if($attempt===2)throw new LoiDatLich('Tài nguyên đang thay đổi. Vui lòng kiểm tra lại cùng mã đặt lịch.',409);
        }finally{if($locked){try{$pdo->query("SELECT RELEASE_LOCK('paw_nest:f19:write')")->fetchColumn();}catch(Throwable $e){error_log('PawNest booking unlock '.get_class($e));}}}
        usleep(random_int(20000,70000));
    }
    throw new LogicException('Unreachable booking retry');
}

function layDatCocDatLich(string $maDL,string $maKH,PDO $pdo,bool $lock=false):?array
{
    $q=$pdo->prepare('SELECT d.*,n.Ten_CN,NOW() AS Gio_Server,GREATEST(0,TIMESTAMPDIFF(SECOND,NOW(),d.Han_Thanh_Toan)) AS Giay_Con_Lai FROM Dat_Lich d JOIN Chi_Nhanh n ON n.Ma_CN=d.Ma_CN WHERE Ma_DL=? AND Ma_KH=?'.($lock?' FOR UPDATE':''));$q->execute([$maDL,$maKH]);$h=$q->fetch(PDO::FETCH_ASSOC);if(!$h)return null;
    $q=$pdo->prepare("SELECT Ma_TT,Ma_DL,So_Tien,Trang_Thai,Thoi_Diem_TT,Cong_Thanh_Toan,Ma_Tham_Chieu_GD FROM Thanh_Toan WHERE Ma_DL=? AND Loai_GD='Đặt Cọc' ORDER BY Ma_TT".($lock?' FOR UPDATE':''));$q->execute([$maDL]);$payments=$q->fetchAll(PDO::FETCH_ASSOC);$paid=0;
    foreach($payments as $tt)if($tt['Trang_Thai']==='Thành Công')$paid+=(int)str_replace('.','',$tt['So_Tien']);
    $required=(int)str_replace('.','',$h['Tien_Coc_Yeu_Cau']);$validPaid=$required>0&&$paid>=$required;
    $state=$h['Trang_Thai']==='Đã Hủy'?($h['Ly_Do_Huy']==='Hết hạn giữ chỗ'?'HET_HAN':'DA_HUY'):($validPaid?'DA_DAT_COC':((int)$h['Giay_Con_Lai']>0?'DANG_GIU':'HET_HAN'));
    $qr=!$lock&&$h['Trang_Thai']==='Chờ Duyệt'&&$state==='DANG_GIU'&&$required>0?taoQrDoiSoat('PAWNEST DAT COC '.$maDL):null;
    return ['Dat_Lich'=>$h,'Thanh_Toan'=>$payments,'Trang_Thai_Giu'=>$state,'Da_Thanh_Toan'=>intdiv($paid,100).'.'.str_pad((string)($paid%100),2,'0',STR_PAD_LEFT),
        'Con_Lai'=>tienBookingTuDonVi(max(0,(int)str_replace('.','',$h['Tong_Tien'])-(int)str_replace('.','',$h['Giam_Gia'])-$paid)),'Thu_Nghiem'=>count(array_filter($payments,static fn($t)=>$t['Cong_Thanh_Toan']==='PAWNEST_DEMO'))>0,'qr'=>$qr];
}

function tienBookingTuDonVi(int $n):string{return intdiv($n,100).'.'.str_pad((string)($n%100),2,'0',STR_PAD_LEFT);}

function giaiPhongGiuCho(string $maDL,string $reason,PDO $pdo):void
{
    $q=$pdo->prepare("UPDATE Dat_Lich SET Trang_Thai='Đã Hủy',Ly_Do_Huy=? WHERE Ma_DL=? AND Trang_Thai='Chờ Duyệt'");$q->execute([$reason,$maDL]);
    foreach(['CT_Dat_Phong','CT_Dat_DV'] as $table){$q=$pdo->prepare("UPDATE $table SET Trang_Thai='Đã Hủy' WHERE Ma_DL=? AND Trang_Thai='Đã Giữ Chỗ'");$q->execute([$maDL]);}
    $q=$pdo->prepare("UPDATE Thanh_Toan SET Trang_Thai='Hết Hạn' WHERE Ma_DL=? AND Loai_GD='Đặt Cọc' AND Trang_Thai IN ('Chờ Xác Nhận','Thất Bại','Chưa Rõ')");$q->execute([$maDL]);
}
