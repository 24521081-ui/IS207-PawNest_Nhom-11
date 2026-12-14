<?php
declare(strict_types=1);
require_once __DIR__ . '/LoaiPhongController.php';

function phamViPhong(array $user, ?string $requested = null): ?string
{
    if($user['Ma_VT']==='VT06'){return $requested;}
    if($user['Ma_CN']===null || $requested!==null && $requested!==$user['Ma_CN']){throw new AuthError('Dữ liệu ngoài phạm vi chi nhánh được phân công.',403);}return $user['Ma_CN'];
}
function khoaNhanhPhong(string $id, PDO $pdo, bool $active = false): array
{
    $cn=chiTietChiNhanh($id,$pdo,true);if($cn===null){throw new LuuTruException('Không tìm thấy chi nhánh.',404);}requireDataScope(null,$cn['Ma_CN']);
    if($active && $cn['Trang_Thai']!=='Hoạt Động'){throw new LuuTruException('Chi nhánh ngừng hoạt động.',409);}return $cn;
}
function xuLyPhong(string $action, array $query = [], array $body = []): array
{
    $roles=match($action){'danh-sach','chi-tiet','tong-hop'=>['VT02','VT03','VT05','VT06'],'cap-nhat-trang-thai'=>['VT03','VT05','VT06'],default=>['VT05','VT06']};$user=yeuCauVaiTroNhanVien($roles);
    if(in_array($action,['danh-sach','tong-hop'],true)){
        $f=boLocLuuTru($query);$scope=phamViPhong($user,$f['ma_cn']??null);if($scope!==null){$f['ma_cn']=$scope;}
        $rows=danhSachPhong($f);if($action==='danh-sach'){return $rows;}
        $counts=array_fill_keys(['Sẵn Sàng','Đang Vệ Sinh','Bảo Trì','Ngừng Hoạt Động'],0);foreach($rows as $r){$counts[$r['Trang_Thai']]++;}
        return ['Tong_So_Phong_Vat_Ly'=>count($rows),'Theo_Trang_Thai'=>$counts];
    }
    if($action==='chi-tiet'){$r=layThongTinPhong(maLuuTru($query['ma_phong']??null));phamViPhong($user,$r['Ma_CN']);requireDataScope(null,$r['Ma_CN']);return $r;}
    if($action==='them'){
        $input=duLieuLuuTru($body,'room',true);phamViPhong($user,$input['Ma_CN']);
        return giaoDichLuuTru(static function(PDO $p)use($input):array{
            $cn=khoaNhanhPhong($input['Ma_CN'],$p,true);$type=layThongTinLoaiPhong($input['Ma_Loai_Phong'],$p,true);$input['Ma_CN']=$cn['Ma_CN'];$input['Ma_Loai_Phong']=$type['Ma_Loai_Phong'];return layThongTinPhong(themPhong($input,$p),$p);
        });
    }
    if(!in_array($action,['cap-nhat','cap-nhat-trang-thai'],true)){throw new LuuTruException('Không tìm thấy API.',404);}
    $id=maLuuTru($body['Ma_Phong']??null);unset($body['Ma_Phong']);
    if($action==='cap-nhat-trang-thai'){if(array_keys($body)!==['Trang_Thai']){throw new LuuTruException('Chỉ nhận Ma_Phong và Trang_Thai.',400);}$input=['Trang_Thai'=>trangThaiPhong($body['Trang_Thai'])];}
    else{$input=duLieuLuuTru($body,'room',false);}
    $snapshot=layThongTinPhong($id);phamViPhong($user,$snapshot['Ma_CN']);
    return giaoDichLuuTru(static function(PDO $p)use($id,$input,$user,$action,$snapshot):array{
        $cn=khoaNhanhPhong($snapshot['Ma_CN'],$p);$type=layThongTinLoaiPhong($input['Ma_Loai_Phong']??$snapshot['Ma_Loai_Phong'],$p,true);$room=layThongTinPhong($id,$p,true);$id=$room['Ma_Phong'];
        if($action==='cap-nhat'){
            if(isset($input['Ten_Phong'])){trungTenLuuTru('room',$input['Ten_Phong'],$room['Ma_CN'],$id,$p);}
            if(isset($input['Ma_Loai_Phong'])){
                $input['Ma_Loai_Phong']=$type['Ma_Loai_Phong'];
                if($input['Ma_Loai_Phong']!==$room['Ma_Loai_Phong'] && ($cn['Trang_Thai']!=='Hoạt Động' || kiemTraPhongCoLichChuaKetThuc($id,$p))){throw new LuuTruException('Không đổi loại phòng khi nhánh ngừng hoạt động hoặc phòng còn lịch chưa kết thúc.',409);}
            }
        }else{
            $from=$room['Trang_Thai'];$to=$input['Trang_Thai'];
            if($user['Ma_VT']==='VT03' && (!in_array($from,['Sẵn Sàng','Đang Vệ Sinh'],true) || !in_array($to,['Sẵn Sàng','Đang Vệ Sinh'],true))){throw new AuthError('VT03 chỉ cập nhật trạng thái vệ sinh.',403);}
            if($from===$to){return $room;}
            $transitions=['Sẵn Sàng'=>['Đang Vệ Sinh','Bảo Trì','Ngừng Hoạt Động'],'Đang Vệ Sinh'=>['Sẵn Sàng','Bảo Trì','Ngừng Hoạt Động'],'Bảo Trì'=>['Sẵn Sàng','Ngừng Hoạt Động'],'Ngừng Hoạt Động'=>['Sẵn Sàng']];
            if(!in_array($to,$transitions[$from],true)){throw new LuuTruException('Chuyển trạng thái phòng không hợp lệ.',409);}
            if($to==='Sẵn Sàng' && $cn['Trang_Thai']!=='Hoạt Động'){throw new LuuTruException('Không kích hoạt phòng tại chi nhánh ngừng hoạt động.',409);}
            if($to!=='Sẵn Sàng' && kiemTraPhongDangLuuTru($id,$p)){throw new LuuTruException('Phòng đang có thú cưng lưu trú.',409);}
            if(in_array($to,['Bảo Trì','Ngừng Hoạt Động'],true) && kiemTraPhongCoLichChuaKetThuc($id,$p)){throw new LuuTruException('Phòng còn lịch đặt chưa kết thúc.',409);}
        }
        capNhatLuuTru('room',$id,$input,$room,$p);return layThongTinPhong($id,$p);
    });
}
