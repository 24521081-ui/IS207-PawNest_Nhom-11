<?php
declare(strict_types=1);
require_once __DIR__ . '/LoaiPhong.php';

function layThongTinGoiLuuTru(string $id, ?PDO $pdo = null, bool $lock = false): array
{
    $pdo??=database();if($lock){chiNhanhYeuCauTransaction($pdo);}
    $q=$pdo->prepare('SELECT Ma_BG,Ma_Loai_Phong,Ten_Goi,So_Gio,Don_Gia,Dang_Hoat_Dong FROM Bang_Gia_Luu_Tru WHERE Ma_BG=?'.($lock?' FOR UPDATE':''));$q->execute([maLuuTru($id)]);$r=$q->fetch(PDO::FETCH_ASSOC);if(!$r){throw new LoiLuuTru('Không tìm thấy gói giá.',404);}$r['Dang_Hoat_Dong']=(bool)$r['Dang_Hoat_Dong'];return $r;
}
function danhSachBangGiaLuuTru(array $f = [], ?PDO $pdo = null): array
{
    $dieuKienLoc=[];$thamSoTruyVan=[];foreach(['ma_loai_phong'=>'Ma_Loai_Phong','so_gio'=>'So_Gio','dang_hoat_dong'=>'Dang_Hoat_Dong'] as $k=>$col){if(isset($f[$k])){$dieuKienLoc[]="$col=?";$thamSoTruyVan[]=is_bool($f[$k])?(int)$f[$k]:$f[$k];}}
    $q=($pdo??database())->prepare('SELECT Ma_BG,Ma_Loai_Phong,Ten_Goi,So_Gio,Don_Gia,Dang_Hoat_Dong FROM Bang_Gia_Luu_Tru'.($dieuKienLoc?' WHERE '.implode(' AND ',$dieuKienLoc):'').' ORDER BY Ma_Loai_Phong,So_Gio,Ma_BG');$q->execute($thamSoTruyVan);
    return array_map(static function(array $r):array{$r['Dang_Hoat_Dong']=(bool)$r['Dang_Hoat_Dong'];return $r;},$q->fetchAll(PDO::FETCH_ASSOC));
}
function layBangGiaTheoLoaiPhong(string $id, bool $activeOnly = true, ?PDO $pdo = null): array
{
    $pdo??=database();layThongTinLoaiPhong($id,$pdo);$f=['ma_loai_phong'=>$id];if($activeOnly){$f['dang_hoat_dong']=true;}return danhSachBangGiaLuuTru($f,$pdo);
}
function layGiaTheoGio(string $id, ?PDO $pdo = null): array
{
    $cacDong=danhSachBangGiaLuuTru(['ma_loai_phong'=>maLuuTru($id),'so_gio'=>1,'dang_hoat_dong'=>true],$pdo);
    if(!$cacDong || donViNhoLuuTru($cacDong[0]['Don_Gia'])<=0){throw new LoiLuuTru('Loại phòng chưa có gói 1 giờ hợp lệ đang áp dụng.',409);}return $cacDong[0];
}
function kiemTraGoiGiaHopLe(array $price, string $typeId): bool
{
    return $price['Ma_Loai_Phong']===$typeId && $price['Dang_Hoat_Dong'] && in_array($price['So_Gio'],[1,24,72,168],true) && donViNhoLuuTru($price['Don_Gia'])>0;
}
function kiemTraGoiGiaDaDuocSuDung(string $id, ?PDO $pdo = null): bool
{
    $pdo??=database();$id=maLuuTru($id);$q=$pdo->prepare('SELECT 1 FROM CT_Dat_Phong WHERE Ma_BG=? LIMIT 1');$q->execute([$id]);if($q->fetchColumn())return true;
    if((int)$pdo->query("SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='CT_Goi_Gia_Dat_Phong'")->fetchColumn()===0)return false;
    $q=$pdo->prepare('SELECT 1 FROM CT_Goi_Gia_Dat_Phong WHERE Ma_BG=? LIMIT 1');$q->execute([$id]);return (bool)$q->fetchColumn();
}
function kiemTraTrungGoiGia(string $typeId, int $hours, ?string $exclude, PDO $pdo): void
{
    $q=$pdo->prepare('SELECT Ma_BG FROM Bang_Gia_Luu_Tru WHERE Ma_Loai_Phong=? AND So_Gio=?');$q->execute([$typeId,$hours]);$id=$q->fetchColumn();if($id!==false && $id!==$exclude){throw new LoiLuuTru('Gói cùng số giờ đã tồn tại, hãy chỉnh sửa hoặc kích hoạt lại.',409);}
}
function canhBaoBangGiaLuuTru(string $typeId, PDO $pdo): array
{
    $all=danhSachBangGiaLuuTru(['ma_loai_phong'=>$typeId],$pdo);$hoatDong=array_values(array_filter($all,static fn($r)=>$r['Dang_Hoat_Dong'] && in_array($r['So_Gio'],[1,24,72,168],true)));$canhBao=[];
    if(!array_filter($hoatDong,static fn($r)=>$r['So_Gio']===1 && donViNhoLuuTru($r['Don_Gia'])>0)){$canhBao[]=['code'=>'MISSING_HOURLY_RATE','message'=>'Thiếu gói 1 giờ đang áp dụng; loại phòng chưa đủ điều kiện công khai.'];}
    for($i=0;$i<count($hoatDong);$i++){for($j=$i+1;$j<count($hoatDong);$j++){
        // Giá cents * số giờ <= 999999999999999 * 168, an toàn PHP 64-bit, không float.
        if(donViNhoLuuTru($hoatDong[$j]['Don_Gia'])*$hoatDong[$i]['So_Gio']>donViNhoLuuTru($hoatDong[$i]['Don_Gia'])*$hoatDong[$j]['So_Gio']){$canhBao[]=['code'=>'HIGHER_HOURLY_AVERAGE','Ma_BG_Ngan'=>$hoatDong[$i]['Ma_BG'],'Ma_BG_Dai'=>$hoatDong[$j]['Ma_BG'],'message'=>'Giá bình quân gói dài cao hơn gói ngắn.'];}
    }}return $canhBao;
}
function themGoiGiaLuuTru(array $input, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);kiemTraTrungGoiGia($input['Ma_Loai_Phong'],$input['So_Gio'],null,$pdo);$id=sinhMaLuuTru('price',$pdo);$pdo->prepare('INSERT INTO Bang_Gia_Luu_Tru (Ma_BG,Ma_Loai_Phong,Ten_Goi,So_Gio,Don_Gia) VALUES (?,?,?,?,?)')->execute([$id,$input['Ma_Loai_Phong'],$input['Ten_Goi'],$input['So_Gio'],$input['Don_Gia']]);return $id;
}
