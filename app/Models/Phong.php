<?php
declare(strict_types=1);
require_once __DIR__ . '/LoaiPhong.php';

function truongPhongLuuTru(): string
{
    return 'p.Ma_Phong,p.Ma_CN,p.Ma_Loai_Phong,p.Ten_Phong,p.Khu_Vuc,p.Trang_Thai,p.Ngay_Tao,p.Ngay_Cap_Nhat,c.Ten_CN,c.Trang_Thai AS Chi_Nhanh_Trang_Thai,l.Ten_Loai_Phong,l.Loai_TC_Tiep_Nhan,l.Suc_Chua_Toi_Da,l.Can_Nang_Toi_Da_Kg,l.Tong_Can_Nang_Toi_Da,l.Mo_Ta';
}

function layThongTinPhong(string $id, ?PDO $pdo = null, bool $lock = false): array
{
    $pdo??=database();if($lock){chiNhanhYeuCauTransaction($pdo);}
    $q=$pdo->prepare('SELECT '.truongPhongLuuTru().' FROM Phong p JOIN Chi_Nhanh c ON c.Ma_CN=p.Ma_CN JOIN Loai_Phong l ON l.Ma_Loai_Phong=p.Ma_Loai_Phong WHERE p.Ma_Phong=?'.($lock?' FOR UPDATE':''));$q->execute([maLuuTru($id)]);$r=$q->fetch(PDO::FETCH_ASSOC);if(!$r){throw new LoiLuuTru('Không tìm thấy phòng.',404);}return $r;
}
function kiemTraPhongTonTai(string $id, ?PDO $pdo = null): bool
{
    $q=($pdo??database())->prepare('SELECT 1 FROM Phong WHERE Ma_Phong=?');$q->execute([maLuuTru($id)]);return (bool)$q->fetchColumn();
}
function kiemTraPhongThuocChiNhanh(array $room, string $branch): bool { return $room['Ma_CN']===$branch; }
function kiemTraPhongHoatDong(array $room): bool { return $room['Chi_Nhanh_Trang_Thai']==='Hoạt Động' && $room['Trang_Thai']!=='Ngừng Hoạt Động'; }

function danhSachPhong(array $f = [], ?PDO $pdo = null): array
{
    $dieuKienLoc=[];$thamSoTruyVan=[];
    foreach(['ma_cn'=>'p.Ma_CN','ma_loai_phong'=>'p.Ma_Loai_Phong','trang_thai'=>'p.Trang_Thai'] as $k=>$col){if(isset($f[$k])){$dieuKienLoc[]="$col=?";$thamSoTruyVan[]=$f[$k];}}
    if(isset($f['keyword'])){$dieuKienLoc[]="(p.Ten_Phong LIKE ? ESCAPE '!' OR p.Khu_Vuc LIKE ? ESCAPE '!')";$v='%'.str_replace(['!','%','_'],['!!','!%','!_'],$f['keyword']).'%';array_push($thamSoTruyVan,$v,$v);}
    $q=($pdo??database())->prepare('SELECT '.truongPhongLuuTru().' FROM Phong p JOIN Chi_Nhanh c ON c.Ma_CN=p.Ma_CN JOIN Loai_Phong l ON l.Ma_Loai_Phong=p.Ma_Loai_Phong'.($dieuKienLoc?' WHERE '.implode(' AND ',$dieuKienLoc):'').' ORDER BY p.Ma_CN,p.Ten_Phong,p.Ma_Phong');$q->execute($thamSoTruyVan);return $q->fetchAll(PDO::FETCH_ASSOC);
}

function dieuKienLichLuuTruChuaXong(): string
{
    return "(b.Trang_Thai IN ('Chờ Xác Nhận','Đã Giữ Chỗ','Đang Lưu Trú') OR (b.Nhan_Phong_Thuc_Te IS NOT NULL AND b.Tra_Phong_Thuc_Te IS NULL))";
}
function kiemTraPhongCoLichChuaKetThuc(string $id, ?PDO $pdo = null): bool
{
    $q=($pdo??database())->prepare('SELECT 1 FROM CT_Dat_Phong b JOIN Dat_Lich d ON d.Ma_DL=b.Ma_DL WHERE b.Ma_Phong=? AND '.dieuKienLichLuuTruChuaXong().' LIMIT 1');$q->execute([maLuuTru($id)]);return (bool)$q->fetchColumn();
}
function kiemTraPhongDangLuuTru(string $id, ?PDO $pdo = null): bool
{
    $q=($pdo??database())->prepare("SELECT 1 FROM CT_Dat_Phong b WHERE b.Ma_Phong=? AND (b.Trang_Thai='Đang Lưu Trú' OR (b.Nhan_Phong_Thuc_Te IS NOT NULL AND b.Tra_Phong_Thuc_Te IS NULL)) LIMIT 1");$q->execute([maLuuTru($id)]);return (bool)$q->fetchColumn();
}

function kiemTraAnhHuongTieuChuanPhong(string $typeId, array $proposed, PDO $pdo): void
{
    chiNhanhYeuCauTransaction($pdo);
    // Khóa các phòng theo mã; writer booking phải cùng contract trước khi thêm/sửa lịch.
    $q=$pdo->prepare('SELECT Ma_Phong FROM Phong WHERE Ma_Loai_Phong=? ORDER BY Ma_Phong FOR UPDATE');$q->execute([$typeId]);$q->fetchAll();
    $q=$pdo->prepare('SELECT b.Ma_CT_DP,b.Trang_Thai,d.Trang_Thai AS Lich_Trang_Thai,d.Ma_KH AS Chu_Dat,
        t.Ma_TC,t.Ma_KH,t.Loai,t.Can_Nang_Kg FROM Phong p JOIN CT_Dat_Phong b ON b.Ma_Phong=p.Ma_Phong
        JOIN Dat_Lich d ON d.Ma_DL=b.Ma_DL LEFT JOIN CT_TC_Dat_Phong x ON x.Ma_CT_DP=b.Ma_CT_DP
        LEFT JOIN Thu_Cung t ON t.Ma_TC=x.Ma_TC WHERE p.Ma_Loai_Phong=? AND '.dieuKienLichLuuTruChuaXong().' ORDER BY b.Ma_CT_DP,t.Ma_TC FOR UPDATE');$q->execute([$typeId]);$groups=[];
    foreach($q->fetchAll(PDO::FETCH_ASSOC) as $r){
        if(in_array($r['Lich_Trang_Thai'],['Hoàn Thành','Đã Hủy','Từ Chối'],true)){throw new LoiLuuTru('Lịch cha và chi tiết chưa kết thúc không nhất quán. Cần đối soát trước khi đổi tiêu chuẩn.',409);}
        if($r['Ma_TC']===null || $r['Ma_KH']!==$r['Chu_Dat']){throw new LoiLuuTru('Thiếu dữ liệu thú cưng hoặc chủ lịch không nhất quán.',409);}
        $groups[$r['Ma_CT_DP']][]=['Ma_KH'=>$r['Ma_KH'],'Loai'=>$r['Loai'],'Can_Nang_Kg'=>$r['Can_Nang_Kg']];
    }
    foreach($groups as $cacThuCung){$check=kiemTraTieuChuanLuuTru($proposed,$cacThuCung);if(!$check['Phu_Hop']){throw new LoiLuuTru('Tiêu chuẩn mới không phù hợp lịch đặt còn hiệu lực hoặc thiếu dữ liệu để xác nhận.',409);}}
}

function themPhong(array $input, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);trungTenLuuTru('room',$input['Ten_Phong'],$input['Ma_CN'],null,$pdo);$id=sinhMaLuuTru('room',$pdo);
    $pdo->prepare('INSERT INTO Phong (Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES (?,?,?,?,?)')->execute([$id,$input['Ma_CN'],$input['Ma_Loai_Phong'],$input['Ten_Phong'],$input['Khu_Vuc']]);return $id;
}
