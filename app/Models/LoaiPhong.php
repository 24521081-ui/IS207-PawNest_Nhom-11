<?php
declare(strict_types=1);
require_once __DIR__ . '/DanhMucDichVu.php'; // PDO/F12 và chuẩn hóa whitespace đã có; không đổi policy grooming.

class LoiLuuTru extends RuntimeException {}

function maLuuTru(mixed $v): string
{
    if (!is_string($v) || !mb_check_encoding($v,'UTF-8') || trim($v)==='' || mb_strlen(trim($v),'UTF-8')>20 || preg_match('/[\x00-\x1F\x7F]/',$v)) { throw new LoiLuuTru('Mã lưu trú không hợp lệ.',400); }
    return trim($v);
}

function soNguyenLuuTru(mixed $v): int
{
    if ((!is_string($v) && !is_int($v)) || !preg_match('/^[1-9][0-9]{0,9}$/D',(string)$v) || strlen((string)$v)===10 && strcmp((string)$v,'4294967295')>0) { throw new LoiLuuTru('Số nguyên dương vượt phạm vi INT UNSIGNED hoặc sai định dạng.',400); }
    return (int)$v;
}

function soThapPhanLuuTru(mixed $v, int $digits, bool $nullable = false): ?string
{
    if ($v===null && $nullable) { return null; }
    if ((!is_string($v) && !is_int($v)) || !preg_match('/^[0-9]{1,'.$digits.'}(?:\.[0-9]{1,2})?$/D',(string)$v)) { throw new LoiLuuTru('Giá trị DECIMAL không hợp lệ hoặc vượt phạm vi.',400); }
    $p=explode('.',(string)$v); $value=(ltrim($p[0],'0')?:'0').'.'.str_pad($p[1]??'',2,'0');
    if ($value==='0.00') { throw new LoiLuuTru('Giá và giới hạn cân nặng phải lớn hơn 0.',400); }
    return $value;
}

function donViNhoLuuTru(string $value): int { return (int)str_replace('.','',$value); }

function loaiThuLuuTru(mixed $v): ?string
{
    if ($v!==null && !in_array($v,['Chó','Mèo'],true)) { throw new LoiLuuTru('Loại tiếp nhận phải là Chó, Mèo hoặc null (cả hai).',400); }
    return $v;
}

function tenLuuTru(mixed $v, int $max): string
{
    if (!is_string($v) || !mb_check_encoding($v,'UTF-8') || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/',$v)) { throw new LoiLuuTru('Tên hoặc khu vực không hợp lệ.',400); }
    $v=chuanHoaTenDichVu($v);
    if ($v==='' || mb_strlen($v,'UTF-8')>$max) { throw new LoiLuuTru('Tên hoặc khu vực rỗng/vượt độ dài.',400); }
    return $v;
}

function bangLuuTru(string $entity): array
{
    return match($entity) {
        'type'=>['Loai_Phong','Ma_Loai_Phong','LP',2,['Ten_Loai_Phong','Loai_TC_Tiep_Nhan','Suc_Chua_Toi_Da','Can_Nang_Toi_Da_Kg','Tong_Can_Nang_Toi_Da','Mo_Ta']],
        'room'=>['Phong','Ma_Phong','P',4,['Ten_Phong','Khu_Vuc','Ma_Loai_Phong','Trang_Thai']],
        'price'=>['Bang_Gia_Luu_Tru','Ma_BG','BG',2,['Ten_Goi','So_Gio','Don_Gia','Dang_Hoat_Dong']],
        default=>throw new LogicException('Entity ngoài allowlist.'),
    };
}

function sinhMaLuuTru(string $entity, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);
    if ((int)$pdo->query("SELECT IS_USED_LOCK('paw_nest:f19:write')=CONNECTION_ID()")->fetchColumn()!==1) { throw new LogicException('Sinh mã cần khóa ghi F19.'); }
    [$table,$pk,$prefix,$width]=bangLuuTru($entity); $max='0';
    foreach($pdo->query("SELECT $pk FROM $table")->fetchAll(PDO::FETCH_COLUMN) as $id) {
        if (!preg_match('/^'.$prefix.'([0-9]+)$/D',$id,$m)) { continue; }
        $n=ltrim($m[1],'0')?:'0'; if(strlen($n)>strlen($max) || strlen($n)===strlen($max) && strcmp($n,$max)>0) { $max=$n; }
    }
    $next=$max;$carry=true;
    for($i=strlen($next)-1;$i>=0 && $carry;$i--) { if($next[$i]==='9'){$next[$i]='0';}else{$next[$i]=(string)((int)$next[$i]+1);$carry=false;} }
    if($carry){$next='1'.$next;} $id=$prefix.str_pad($next,$width,'0',STR_PAD_LEFT);
    if(strlen($id)>20){throw new LoiLuuTru('Đã hết phạm vi mã lưu trú.',409);} return $id;
}

function capNhatLuuTru(string $entity, string $id, array $input, array $current, PDO $pdo): void
{
    chiNhanhYeuCauTransaction($pdo); [$table,$pk,,,$duocPhep]=bangLuuTru($entity);
    if(array_diff(array_keys($input),$duocPhep)){throw new LogicException('Field SQL ngoài allowlist.');}
    $thayDoi=array_filter($input,static fn($v,$k)=>$current[$k]!==$v,ARRAY_FILTER_USE_BOTH);
    if(!$thayDoi){return;} $set=implode(',',array_map(static fn($k)=>"$k=?",array_keys($thayDoi)));
    $cacGiaTri=array_map(static fn($v)=>is_bool($v)?(int)$v:$v,array_values($thayDoi));
    $pdo->prepare("UPDATE $table SET $set WHERE $pk=?")->execute([...$cacGiaTri,$id]);
}

function trungTenLuuTru(string $entity, string $name, ?string $branch, ?string $exclude, PDO $pdo): void
{
    [$table,$pk]=bangLuuTru($entity);$truong=$entity==='type'?'Ten_Loai_Phong':'Ten_Phong';
    $q=$pdo->prepare("SELECT $pk,$truong FROM $table".($branch===null?'':' WHERE Ma_CN=?'));
    $q->execute($branch===null?[]:[$branch]);
    $eq=$pdo->prepare('SELECT CONVERT(? USING utf8mb4) COLLATE utf8mb4_0900_ai_ci = CONVERT(? USING utf8mb4) COLLATE utf8mb4_0900_ai_ci');
    foreach($q->fetchAll(PDO::FETCH_ASSOC) as $r){if($r[$pk]===$exclude){continue;}$eq->execute([$name,chuanHoaTenDichVu($r[$truong])]);if((int)$eq->fetchColumn()===1){throw new LoiLuuTru('Tên đã tồn tại trong phạm vi quản lý.',409);}}
}

function layThongTinLoaiPhong(string $id, ?PDO $pdo = null, bool $lock = false): array
{
    $pdo??=database(); if($lock){chiNhanhYeuCauTransaction($pdo);}
    $q=$pdo->prepare('SELECT Ma_Loai_Phong,Ten_Loai_Phong,Loai_TC_Tiep_Nhan,Suc_Chua_Toi_Da,Can_Nang_Toi_Da_Kg,Tong_Can_Nang_Toi_Da,Mo_Ta,Ngay_Tao,Ngay_Cap_Nhat FROM Loai_Phong WHERE Ma_Loai_Phong=?'.($lock?' FOR UPDATE':''));
    $q->execute([maLuuTru($id)]);$r=$q->fetch(PDO::FETCH_ASSOC);if(!$r){throw new LoiLuuTru('Không tìm thấy loại phòng.',404);}return $r;
}

function kiemTraLoaiPhongTonTai(string $id, ?PDO $pdo = null): bool
{
    $q=($pdo??database())->prepare('SELECT 1 FROM Loai_Phong WHERE Ma_Loai_Phong=?');$q->execute([maLuuTru($id)]);return (bool)$q->fetchColumn();
}

function kiemTraSucChuaPhong(array $type, int $count): bool { return $count>0 && $count<=$type['Suc_Chua_Toi_Da']; }
function kiemTraCanNangTungThuCung(array $type, ?string $weight): bool
{
    if($weight!==null){$weight=soThapPhanLuuTru($weight,4);}
    if($type['Can_Nang_Toi_Da_Kg']===null){return true;}return $weight!==null && donViNhoLuuTru($weight)<=donViNhoLuuTru($type['Can_Nang_Toi_Da_Kg']);
}
function kiemTraTongCanNang(array $type, ?string $total): bool
{
    if($total!==null){$total=soThapPhanLuuTru($total,6);}
    if($type['Tong_Can_Nang_Toi_Da']===null){return true;}return $total!==null && donViNhoLuuTru($total)<=donViNhoLuuTru($type['Tong_Can_Nang_Toi_Da']);
}
function kiemTraLoaiThuCungPhuHopPhong(array $type, string $species): bool
{
    return in_array($species,['Chó','Mèo'],true) && ($type['Loai_TC_Tiep_Nhan']===null || $type['Loai_TC_Tiep_Nhan']===$species);
}

// Pure check: Ma_KH do caller cung cấp, không thay kiểm ownership DB trong booking.
function kiemTraTieuChuanLuuTru(array $type, array $pets): array
{
    $errors=[];$complete=true;$owners=[];$species=[];$total=0;$allWeights=true;
    if(!array_is_list($pets) || !kiemTraSucChuaPhong($type,count($pets))){$errors[]='SUC_CHUA';}
    foreach($pets as $thuCung){
        if(!is_array($thuCung)){$errors[]='DU_LIEU_THU';$complete=false;continue;}
        $owner=$thuCung['Ma_KH']??null;$kind=$thuCung['Loai']??null;
        if(!is_string($owner) || trim($owner)==='' || !is_string($kind) || !in_array($kind,['Chó','Mèo'],true)){$errors[]='THIEU_CHU_HOAC_LOAI';$complete=false;}
        else{$owners[]=$owner;$species[]=$kind;if(!kiemTraLoaiThuCungPhuHopPhong($type,$kind)){$errors[]='LOAI_THU';}}
        $weight=$thuCung['Can_Nang_Kg']??null;
        if($weight===null){$allWeights=false;if($type['Can_Nang_Toi_Da_Kg']!==null || $type['Tong_Can_Nang_Toi_Da']!==null){$errors[]='THIEU_CAN_NANG';$complete=false;}}
        else{try{$weight=soThapPhanLuuTru($weight,4);$total+=donViNhoLuuTru($weight);if(!kiemTraCanNangTungThuCung($type,$weight)){$errors[]='CAN_NANG_TUNG_CON';}}catch(LoiLuuTru $e){$errors[]='CAN_NANG_KHONG_HOP_LE';$complete=false;}}
    }
    if(count(array_unique($owners))>1){$errors[]='KHAC_CHU';}if(count(array_unique($species))>1){$errors[]='KHAC_LOAI';}
    if($allWeights && $type['Tong_Can_Nang_Toi_Da']!==null && $total>donViNhoLuuTru($type['Tong_Can_Nang_Toi_Da'])){$errors[]='TONG_CAN_NANG';}
    return ['Phu_Hop'=>!$errors,'Du_Du_Lieu'=>$complete,'Ly_Do'=>array_values(array_unique($errors))];
}

function danhSachLoaiPhong(array $filters = [], bool $public = false, ?PDO $pdo = null): array
{
    $pdo??=database();$dieuKienLoc=[];$thamSoTruyVan=[];
    foreach(['ma_loai_phong'=>'l.Ma_Loai_Phong','so_luong_thu'=>'l.Suc_Chua_Toi_Da'] as $k=>$col){if(isset($filters[$k])){$dieuKienLoc[]=$col.($k==='so_luong_thu'?'>=?':'=?');$thamSoTruyVan[]=$filters[$k];}}
    if(isset($filters['keyword'])){$dieuKienLoc[]="l.Ten_Loai_Phong LIKE ? ESCAPE '!'";$thamSoTruyVan[]='%'.str_replace(['!','%','_'],['!!','!%','!_'],$filters['keyword']).'%';}
    if(isset($filters['loai_tc'])){$dieuKienLoc[]='(l.Loai_TC_Tiep_Nhan IS NULL OR l.Loai_TC_Tiep_Nhan=?)';$thamSoTruyVan[]=$filters['loai_tc'];}
    foreach(['can_nang_lon_nhat'=>'Can_Nang_Toi_Da_Kg','tong_can_nang'=>'Tong_Can_Nang_Toi_Da'] as $k=>$col){if(isset($filters[$k])){$dieuKienLoc[]="(l.$col IS NULL OR l.$col>=?)";$thamSoTruyVan[]=$filters[$k];}}
    if($public){
        $dieuKienLoc[]="EXISTS (SELECT 1 FROM Phong p JOIN Chi_Nhanh c ON c.Ma_CN=p.Ma_CN WHERE p.Ma_Loai_Phong=l.Ma_Loai_Phong AND p.Trang_Thai<>'Ngừng Hoạt Động' AND c.Trang_Thai='Hoạt Động'".(isset($filters['ma_cn'])?' AND c.Ma_CN=?':'').')';
        if(isset($filters['ma_cn'])){$thamSoTruyVan[]=$filters['ma_cn'];}
        $dieuKienLoc[]="EXISTS (SELECT 1 FROM Bang_Gia_Luu_Tru g WHERE g.Ma_Loai_Phong=l.Ma_Loai_Phong AND g.So_Gio=1 AND g.Dang_Hoat_Dong=1 AND g.Don_Gia>0)";
        if(isset($filters['so_gio'])){$dieuKienLoc[]='EXISTS (SELECT 1 FROM Bang_Gia_Luu_Tru g WHERE g.Ma_Loai_Phong=l.Ma_Loai_Phong AND g.So_Gio=? AND g.Dang_Hoat_Dong=1 AND g.Don_Gia>0)';$thamSoTruyVan[]=$filters['so_gio'];}
    }
    $cacTruong='l.Ma_Loai_Phong,l.Ten_Loai_Phong,l.Loai_TC_Tiep_Nhan,l.Suc_Chua_Toi_Da,l.Can_Nang_Toi_Da_Kg,l.Tong_Can_Nang_Toi_Da,l.Mo_Ta'.($public?'':',l.Ngay_Tao,l.Ngay_Cap_Nhat');
    $q=$pdo->prepare('SELECT '.$cacTruong.' FROM Loai_Phong l'.($dieuKienLoc?' WHERE '.implode(' AND ',$dieuKienLoc):'').' ORDER BY l.Ten_Loai_Phong,l.Ma_Loai_Phong');$q->execute($thamSoTruyVan);$cacDong=$q->fetchAll(PDO::FETCH_ASSOC);
    if(!$public || !$cacDong){return $cacDong;}
    $cacMaBanGhi=array_column($cacDong,'Ma_Loai_Phong');$marks=implode(',',array_fill(0,count($cacMaBanGhi),'?'));
    $q=$pdo->prepare('SELECT Ma_BG,Ma_Loai_Phong,Ten_Goi,So_Gio,Don_Gia FROM Bang_Gia_Luu_Tru WHERE Ma_Loai_Phong IN ('.$marks.') AND Dang_Hoat_Dong=1 AND Don_Gia>0 AND So_Gio IN (1,24,72,168) ORDER BY So_Gio,Ma_BG');$q->execute($cacMaBanGhi);$cacMucGia=[];foreach($q->fetchAll(PDO::FETCH_ASSOC) as $r){$cacMucGia[$r['Ma_Loai_Phong']][]=$r;}
    $q=$pdo->prepare("SELECT DISTINCT p.Ma_Loai_Phong,c.Ma_CN,c.Ten_CN FROM Phong p JOIN Chi_Nhanh c ON c.Ma_CN=p.Ma_CN WHERE p.Ma_Loai_Phong IN ($marks) AND p.Trang_Thai<>'Ngừng Hoạt Động' AND c.Trang_Thai='Hoạt Động'".(isset($filters['ma_cn'])?' AND c.Ma_CN=?':'').' ORDER BY c.Ma_CN');$q->execute(isset($filters['ma_cn'])?[...$cacMaBanGhi,$filters['ma_cn']]:$cacMaBanGhi);$cacChiNhanh=[];foreach($q->fetchAll(PDO::FETCH_ASSOC) as $r){$cacChiNhanh[$r['Ma_Loai_Phong']][]=['Ma_CN'=>$r['Ma_CN'],'Ten_CN'=>$r['Ten_CN']];}
    foreach($cacDong as &$r){$r['Goi_Gia']=$cacMucGia[$r['Ma_Loai_Phong']]??[];$r['Chi_Nhanh']=$cacChiNhanh[$r['Ma_Loai_Phong']]??[];}unset($r);return $cacDong;
}

function kiemTraLoaiPhongDuDieuKienCongKhai(string $id, ?string $branch = null, ?PDO $pdo = null): bool
{
    $f=['ma_loai_phong'=>maLuuTru($id)];if($branch!==null){$f['ma_cn']=maLuuTru($branch);}return danhSachLoaiPhong($f,true,$pdo)!==[];
}

function themLoaiPhong(array $input, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);trungTenLuuTru('type',$input['Ten_Loai_Phong'],null,null,$pdo);$id=sinhMaLuuTru('type',$pdo);
    $pdo->prepare('INSERT INTO Loai_Phong (Ma_Loai_Phong,Ten_Loai_Phong,Loai_TC_Tiep_Nhan,Suc_Chua_Toi_Da,Can_Nang_Toi_Da_Kg,Tong_Can_Nang_Toi_Da,Mo_Ta) VALUES (?,?,?,?,?,?,?)')->execute([$id,$input['Ten_Loai_Phong'],$input['Loai_TC_Tiep_Nhan']??null,$input['Suc_Chua_Toi_Da'],$input['Can_Nang_Toi_Da_Kg']??null,$input['Tong_Can_Nang_Toi_Da']??null,$input['Mo_Ta']??null]);return $id;
}
