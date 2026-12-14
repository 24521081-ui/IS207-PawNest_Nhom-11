<?php
declare(strict_types=1);
require_once __DIR__ . '/LoaiPhongController.php';

function xuLyBangGiaLuuTru(string $action, array $query = [], array $body = []): array
{
    if($action==='danh-sach-cong-khai'){return loaiPhongCongKhai($query)['Goi_Gia'];}
    yeuCauVaiTroNhanVien(in_array($action,['danh-sach','chi-tiet'],true)?['VT05','VT06']:['VT06']);
    if($action==='danh-sach'){return danhSachBangGiaLuuTru(boLocLuuTru($query));}
    if($action==='chi-tiet'){return layThongTinGoiLuuTru(maLuuTru($query['ma_bg']??null));}
    if($action==='them'){
        $input=duLieuLuuTru($body,'price',true);
        return giaoDichLuuTru(static function(PDO $p)use($input):array{
            $type=layThongTinLoaiPhong($input['Ma_Loai_Phong'],$p,true);$input['Ma_Loai_Phong']=$type['Ma_Loai_Phong'];$id=themGoiGiaLuuTru($input,$p);
            return ['Goi_Gia'=>layThongTinGoiLuuTru($id,$p),'warnings'=>canhBaoBangGiaLuuTru($type['Ma_Loai_Phong'],$p)];
        });
    }
    if(!in_array($action,['cap-nhat','cap-nhat-trang-thai'],true)){throw new LuuTruException('Không tìm thấy API.',404);}
    $id=maLuuTru($body['Ma_BG']??null);unset($body['Ma_BG']);
    if($action==='cap-nhat-trang-thai'){if(array_keys($body)!==['Dang_Hoat_Dong'] || !is_bool($body['Dang_Hoat_Dong'])){throw new LuuTruException('Dang_Hoat_Dong phải là JSON boolean.',400);}$input=$body;}
    else{$input=duLieuLuuTru($body,'price',false);}
    return giaoDichLuuTru(static function(PDO $p)use($id,$input,$action):array{
        $snapshot=layThongTinGoiLuuTru($id,$p);$type=layThongTinLoaiPhong($snapshot['Ma_Loai_Phong'],$p,true);$current=layThongTinGoiLuuTru($id,$p,true);$id=$current['Ma_BG'];
        if($action==='cap-nhat' || ($input['Dang_Hoat_Dong']??false)===true){gioGoiLuuTru($input['So_Gio']??$current['So_Gio']);}
        if(isset($input['So_Gio']) && $input['So_Gio']!==$current['So_Gio']){
            if(kiemTraGoiGiaDaDuocSuDung($id,$p)){throw new LuuTruException('Gói giá đã có giao dịch, không thay đổi số giờ.',409);}
            kiemTraTrungGoiGia($type['Ma_Loai_Phong'],$input['So_Gio'],$id,$p);
        }
        capNhatLuuTru('price',$id,$input,$current,$p);
        return ['Goi_Gia'=>layThongTinGoiLuuTru($id,$p),'warnings'=>canhBaoBangGiaLuuTru($type['Ma_Loai_Phong'],$p)];
    });
}
