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
        $duLieuDauVao=duLieuLuuTru($body,'price',true);
        return giaoDichLuuTru(static function(PDO $p)use($duLieuDauVao):array{
            $loai=layThongTinLoaiPhong($duLieuDauVao['Ma_Loai_Phong'],$p,true);$duLieuDauVao['Ma_Loai_Phong']=$loai['Ma_Loai_Phong'];$maBanGhi=themGoiGiaLuuTru($duLieuDauVao,$p);
            return ['Goi_Gia'=>layThongTinGoiLuuTru($maBanGhi,$p),'warnings'=>canhBaoBangGiaLuuTru($loai['Ma_Loai_Phong'],$p)];
        });
    }
    if(!in_array($action,['cap-nhat','cap-nhat-trang-thai'],true)){throw new LoiLuuTru('Không tìm thấy API.',404);}
    $maBanGhi=maLuuTru($body['Ma_BG']??null);unset($body['Ma_BG']);
    if($action==='cap-nhat-trang-thai'){if(array_keys($body)!==['Dang_Hoat_Dong'] || !is_bool($body['Dang_Hoat_Dong'])){throw new LoiLuuTru('Dang_Hoat_Dong phải là JSON boolean.',400);}$duLieuDauVao=$body;}
    else{$duLieuDauVao=duLieuLuuTru($body,'price',false);}
    return giaoDichLuuTru(static function(PDO $p)use($maBanGhi,$duLieuDauVao,$action):array{
        $snapshot=layThongTinGoiLuuTru($maBanGhi,$p);$loai=layThongTinLoaiPhong($snapshot['Ma_Loai_Phong'],$p,true);$hienTai=layThongTinGoiLuuTru($maBanGhi,$p,true);$maBanGhi=$hienTai['Ma_BG'];
        if($action==='cap-nhat' || ($duLieuDauVao['Dang_Hoat_Dong']??false)===true){gioGoiLuuTru($duLieuDauVao['So_Gio']??$hienTai['So_Gio']);}
        if(isset($duLieuDauVao['So_Gio']) && $duLieuDauVao['So_Gio']!==$hienTai['So_Gio']){
            if(kiemTraGoiGiaDaDuocSuDung($maBanGhi,$p)){throw new LoiLuuTru('Gói giá đã có giao dịch, không thay đổi số giờ.',409);}
            kiemTraTrungGoiGia($loai['Ma_Loai_Phong'],$duLieuDauVao['So_Gio'],$maBanGhi,$p);
        }
        capNhatLuuTru('price',$maBanGhi,$duLieuDauVao,$hienTai,$p);
        return ['Goi_Gia'=>layThongTinGoiLuuTru($maBanGhi,$p),'warnings'=>canhBaoBangGiaLuuTru($loai['Ma_Loai_Phong'],$p)];
    });
}
