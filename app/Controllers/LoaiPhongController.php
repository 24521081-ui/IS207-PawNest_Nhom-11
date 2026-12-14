<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/Auth.php';
require_once __DIR__ . '/../Models/Phong.php';
require_once __DIR__ . '/../Models/BangGiaLuuTru.php';

function gioGoiLuuTru(mixed $v): int
{
    $hours=soNguyenLuuTru($v);if(!in_array($hours,[1,24,72,168],true)){throw new LuuTruException('Gói giá chỉ nhận 1,24,72,168 giờ.',400);}return $hours;
}
function trangThaiPhong(mixed $v): string
{
    if(!is_string($v) || !in_array($v,['Sẵn Sàng','Đang Vệ Sinh','Bảo Trì','Ngừng Hoạt Động'],true)){throw new LuuTruException('Trạng thái phòng không hợp lệ.',400);}return $v;
}
function boLocLuuTru(array $query): array
{
    $f=[];
    foreach(['ma_loai_phong','ma_cn','loai_tc','so_luong_thu','can_nang_lon_nhat','tong_can_nang','so_gio','keyword','trang_thai','dang_hoat_dong'] as $key){
        if(!array_key_exists($key,$query)){continue;}$v=$query[$key];
        $f[$key]=match($key){
            'ma_cn','ma_loai_phong'=>maLuuTru($v),'loai_tc'=>loaiThuLuuTru($v),
            'so_luong_thu'=>soNguyenLuuTru($v),'can_nang_lon_nhat'=>soThapPhanLuuTru($v,4),'tong_can_nang'=>soThapPhanLuuTru($v,6),
            'so_gio'=>gioGoiLuuTru($v),'trang_thai'=>trangThaiPhong($v),
            'dang_hoat_dong'=>match($v){'1'=>true,'0'=>false,default=>throw new LuuTruException('Filter áp dụng phải là 0 hoặc 1.',400)},
            'keyword'=>($v===''?'':tenLuuTru($v,255)),
        };
    }return $f;
}
function duLieuLuuTru(array $body, string $entity, bool $create): array
{
    $required=match($entity){'type'=>['Ten_Loai_Phong','Suc_Chua_Toi_Da'],'room'=>['Ma_CN','Ma_Loai_Phong','Ten_Phong','Khu_Vuc'],'price'=>['Ma_Loai_Phong','Ten_Goi','So_Gio','Don_Gia']};
    $allowed=match($entity){'type'=>bangLuuTru('type')[4],'room'=>$create?$required:['Ten_Phong','Khu_Vuc','Ma_Loai_Phong'],'price'=>$create?$required:['Ten_Goi','So_Gio','Don_Gia']};
    if(!$body || array_diff(array_keys($body),$allowed) || $create && array_diff($required,array_keys($body))){throw new LuuTruException('Thiếu trường bắt buộc hoặc có trường ngoài contract.',400);}
    $input=[];
    foreach($body as $key=>$v){$input[$key]=match($key){
        'Ma_CN','Ma_Loai_Phong'=>maLuuTru($v),'Ten_Loai_Phong','Ten_Phong','Ten_Goi'=>tenLuuTru($v,100),'Khu_Vuc'=>tenLuuTru($v,10),
        'Loai_TC_Tiep_Nhan'=>loaiThuLuuTru($v),'Suc_Chua_Toi_Da'=>soNguyenLuuTru($v),
        'Can_Nang_Toi_Da_Kg'=>soThapPhanLuuTru($v,4,true),'Tong_Can_Nang_Toi_Da'=>soThapPhanLuuTru($v,6,true),
        'So_Gio'=>gioGoiLuuTru($v),'Don_Gia'=>soThapPhanLuuTru($v,13),
        'Mo_Ta'=>($v===null || is_string($v) && mb_check_encoding($v,'UTF-8') && strlen($v)<=65535 && !str_contains($v,"\0"))?$v:throw new LuuTruException('Mô tả phải là chuỗi UTF-8 tối đa 65535 byte hoặc null.',400),
    };}return $input;
}
function kiemTraGioiHanLoaiPhong(array $type): void
{
    if($type['Can_Nang_Toi_Da_Kg']!==null && $type['Tong_Can_Nang_Toi_Da']!==null && donViNhoLuuTru($type['Tong_Can_Nang_Toi_Da'])<donViNhoLuuTru($type['Can_Nang_Toi_Da_Kg'])){throw new LuuTruException('Tổng giới hạn không được nhỏ hơn giới hạn từng con.',400);}
}
function giaoDichLuuTru(callable $work, ?PDO $pdo = null): array
{
    $pdo??=database();if($pdo->inTransaction()){throw new LogicException('Không mở transaction lưu trú lồng nhau.');}
    if((int)$pdo->query("SELECT GET_LOCK('paw_nest:f19:write',5)")->fetchColumn()!==1){throw new LuuTruException('Dữ liệu lưu trú đang được cập nhật, hãy thử lại.',409);}
    try{$pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');$pdo->beginTransaction();$r=$work($pdo);$pdo->commit();return $r;}
    catch(Throwable $e){if($pdo->inTransaction()){$pdo->rollBack();}throw $e;}
    finally{try{$pdo->query("SELECT RELEASE_LOCK('paw_nest:f19:write')")->fetchColumn();}catch(Throwable $e){error_log('PawNest luu-tru lock: '.get_class($e).' '.$e->getCode());}}
}
function loaiPhongCongKhai(array $query): array
{
    $f=boLocLuuTru($query);$f['ma_loai_phong']=maLuuTru($query['ma_loai_phong']??null);$rows=danhSachLoaiPhong($f,true);
    if(!$rows){throw new LuuTruException('Loại phòng không đủ điều kiện công khai theo lựa chọn.',404);}return $rows[0];
}
function xuLyLoaiPhong(string $action, array $query = [], array $body = []): array
{
    if($action==='danh-sach-cong-khai'){return danhSachLoaiPhong(boLocLuuTru($query),true);}
    if(in_array($action,['chi-tiet-cong-khai','chi-nhanh-cung-cap'],true)){$r=loaiPhongCongKhai($query);return $action==='chi-tiet-cong-khai'?$r:$r['Chi_Nhanh'];}
    yeuCauVaiTroNhanVien(in_array($action,['danh-sach','chi-tiet'],true)?['VT05','VT06']:['VT06']);
    if($action==='danh-sach'){return danhSachLoaiPhong(boLocLuuTru($query));}
    if($action==='chi-tiet'){return layThongTinLoaiPhong(maLuuTru($query['ma_loai_phong']??null));}
    if($action==='them'){
        $input=duLieuLuuTru($body,'type',true)+['Loai_TC_Tiep_Nhan'=>null,'Can_Nang_Toi_Da_Kg'=>null,'Tong_Can_Nang_Toi_Da'=>null,'Mo_Ta'=>null];kiemTraGioiHanLoaiPhong($input);
        return giaoDichLuuTru(static function(PDO $p)use($input):array{return layThongTinLoaiPhong(themLoaiPhong($input,$p),$p);});
    }
    if($action!=='cap-nhat'){throw new LuuTruException('Không tìm thấy API.',404);}
    $id=maLuuTru($body['Ma_Loai_Phong']??null);unset($body['Ma_Loai_Phong']);$input=duLieuLuuTru($body,'type',false);
    return giaoDichLuuTru(static function(PDO $p)use($id,$input):array{
        $current=layThongTinLoaiPhong($id,$p,true);$id=$current['Ma_Loai_Phong'];$proposed=array_replace($current,$input);kiemTraGioiHanLoaiPhong($proposed);
        if(isset($input['Ten_Loai_Phong'])){trungTenLuuTru('type',$input['Ten_Loai_Phong'],null,$id,$p);}
        $changed=array_filter($input,static fn($v,$k)=>$current[$k]!==$v,ARRAY_FILTER_USE_BOTH);
        if(array_intersect(array_keys($changed),['Loai_TC_Tiep_Nhan','Suc_Chua_Toi_Da','Can_Nang_Toi_Da_Kg','Tong_Can_Nang_Toi_Da'])){kiemTraAnhHuongTieuChuanPhong($id,$proposed,$p);}
        capNhatLuuTru('type',$id,$input,$current,$p);return layThongTinLoaiPhong($id,$p);
    });
}
