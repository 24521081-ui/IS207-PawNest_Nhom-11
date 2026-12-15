<?php
declare(strict_types=1);
require_once __DIR__ . '/LoaiPhongController.php';

function phamViPhong(array $user, ?string $requested = null): ?string
{
    if($user['Ma_VT']==='VT06'){return $requested;}
    if($user['Ma_CN']===null || $requested!==null && $requested!==$user['Ma_CN']){throw new LoiXacThuc('Dữ liệu ngoài phạm vi chi nhánh được phân công.',403);}return $user['Ma_CN'];
}
function khoaNhanhPhong(string $id, PDO $pdo, bool $active = false): array
{
    $cn=chiTietChiNhanh($id,$pdo,true);if($cn===null){throw new LoiLuuTru('Không tìm thấy chi nhánh.',404);}kiemTraPhamViDuLieu(null,$cn['Ma_CN']);
    if($active && $cn['Trang_Thai']!=='Hoạt Động'){throw new LoiLuuTru('Chi nhánh ngừng hoạt động.',409);}return $cn;
}
function xuLyPhong(string $action, array $query = [], array $body = []): array
{
    $roles=match($action){'danh-sach','chi-tiet','tong-hop'=>['VT02','VT03','VT05','VT06'],'cap-nhat-trang-thai'=>['VT03','VT05','VT06'],default=>['VT05','VT06']};$user=yeuCauVaiTroNhanVien($roles);
    if(in_array($action,['danh-sach','tong-hop'],true)){
        $f=boLocLuuTru($query);$scope=phamViPhong($user,$f['ma_cn']??null);if($scope!==null){$f['ma_cn']=$scope;}
        $cacDong=danhSachPhong($f);if($action==='danh-sach'){return $cacDong;}
        $counts=array_fill_keys(['Sẵn Sàng','Đang Vệ Sinh','Bảo Trì','Ngừng Hoạt Động'],0);foreach($cacDong as $r){$counts[$r['Trang_Thai']]++;}
        return ['Tong_So_Phong_Vat_Ly'=>count($cacDong),'Theo_Trang_Thai'=>$counts];
    }
    if($action==='chi-tiet'){$r=layThongTinPhong(maLuuTru($query['ma_phong']??null));phamViPhong($user,$r['Ma_CN']);kiemTraPhamViDuLieu(null,$r['Ma_CN']);return $r;}
    if($action==='them'){
        $duLieuDauVao=duLieuLuuTru($body,'room',true);phamViPhong($user,$duLieuDauVao['Ma_CN']);
        return giaoDichLuuTru(static function(PDO $p)use($duLieuDauVao):array{
            $cn=khoaNhanhPhong($duLieuDauVao['Ma_CN'],$p,true);$loai=layThongTinLoaiPhong($duLieuDauVao['Ma_Loai_Phong'],$p,true);$duLieuDauVao['Ma_CN']=$cn['Ma_CN'];$duLieuDauVao['Ma_Loai_Phong']=$loai['Ma_Loai_Phong'];return layThongTinPhong(themPhong($duLieuDauVao,$p),$p);
        });
    }
    if(!in_array($action,['cap-nhat','cap-nhat-trang-thai'],true)){throw new LoiLuuTru('Không tìm thấy API.',404);}
    $id=maLuuTru($body['Ma_Phong']??null);unset($body['Ma_Phong']);
    if($action==='cap-nhat-trang-thai'){if(array_keys($body)!==['Trang_Thai']){throw new LoiLuuTru('Chỉ nhận Ma_Phong và Trang_Thai.',400);}$duLieuDauVao=['Trang_Thai'=>trangThaiPhong($body['Trang_Thai'])];}
    else{$duLieuDauVao=duLieuLuuTru($body,'room',false);}
    $snapshot=layThongTinPhong($id);phamViPhong($user,$snapshot['Ma_CN']);
    return giaoDichLuuTru(static function(PDO $p)use($id,$duLieuDauVao,$user,$action,$snapshot):array{
        $cn=khoaNhanhPhong($snapshot['Ma_CN'],$p);$loai=layThongTinLoaiPhong($duLieuDauVao['Ma_Loai_Phong']??$snapshot['Ma_Loai_Phong'],$p,true);$phong=layThongTinPhong($id,$p,true);$id=$phong['Ma_Phong'];
        if($action==='cap-nhat'){
            if(isset($duLieuDauVao['Ten_Phong'])){trungTenLuuTru('room',$duLieuDauVao['Ten_Phong'],$phong['Ma_CN'],$id,$p);}
            if(isset($duLieuDauVao['Ma_Loai_Phong'])){
                $duLieuDauVao['Ma_Loai_Phong']=$loai['Ma_Loai_Phong'];
                if($duLieuDauVao['Ma_Loai_Phong']!==$phong['Ma_Loai_Phong'] && ($cn['Trang_Thai']!=='Hoạt Động' || kiemTraPhongCoLichChuaKetThuc($id,$p))){throw new LoiLuuTru('Không đổi loại phòng khi nhánh ngừng hoạt động hoặc phòng còn lịch chưa kết thúc.',409);}
            }
        }else{
            $trangThaiCu=$phong['Trang_Thai'];$trangThaiMoi=$duLieuDauVao['Trang_Thai'];
            if($user['Ma_VT']==='VT03' && (!in_array($trangThaiCu,['Sẵn Sàng','Đang Vệ Sinh'],true) || !in_array($trangThaiMoi,['Sẵn Sàng','Đang Vệ Sinh'],true))){throw new LoiXacThuc('VT03 chỉ cập nhật trạng thái vệ sinh.',403);}
            if($trangThaiCu===$trangThaiMoi){return $phong;}
            $cacBuocChuyenTrangThai=['Sẵn Sàng'=>['Đang Vệ Sinh','Bảo Trì','Ngừng Hoạt Động'],'Đang Vệ Sinh'=>['Sẵn Sàng','Bảo Trì','Ngừng Hoạt Động'],'Bảo Trì'=>['Sẵn Sàng','Ngừng Hoạt Động'],'Ngừng Hoạt Động'=>['Sẵn Sàng']];
            if(!in_array($trangThaiMoi,$cacBuocChuyenTrangThai[$trangThaiCu],true)){throw new LoiLuuTru('Chuyển trạng thái phòng không hợp lệ.',409);}
            if($trangThaiMoi==='Sẵn Sàng' && $cn['Trang_Thai']!=='Hoạt Động'){throw new LoiLuuTru('Không kích hoạt phòng tại chi nhánh ngừng hoạt động.',409);}
            if($trangThaiMoi!=='Sẵn Sàng' && kiemTraPhongDangLuuTru($id,$p)){throw new LoiLuuTru('Phòng đang có thú cưng lưu trú.',409);}
            if(in_array($trangThaiMoi,['Bảo Trì','Ngừng Hoạt Động'],true) && kiemTraPhongCoLichChuaKetThuc($id,$p)){throw new LoiLuuTru('Phòng còn lịch đặt chưa kết thúc.',409);}
        }
        capNhatLuuTru('room',$id,$duLieuDauVao,$phong,$p);return layThongTinPhong($id,$p);
    });
}
