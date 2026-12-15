<?php
declare(strict_types=1);
require_once __DIR__ . '/DanhMucDichVuController.php';

function xuLyDichVu(string $action, array $query = [], array $body = []): array
{
    if ($action === 'danh-sach-cong-khai') { return danhSachDichVu(boLocDanhMucVaDichVu($query,true),true); }
    if (in_array($action,['chi-tiet-cong-khai','chi-nhanh-cung-cap'],true)) {
        $maBanGhi = maDanhMucHoacDichVu($query['ma_dv'] ?? null);
        $boLoc = boLocDanhMucVaDichVu($query,true); $boLoc['ma_dv'] = $maBanGhi;
        $cacDong = danhSachDichVu($boLoc,true);
        if (!$cacDong) { throw new LoiDichVu('Dịch vụ không được cung cấp theo lựa chọn.',404); }
        return $action === 'chi-tiet-cong-khai' ? $cacDong[0] : chiNhanhCungCapDichVu($maBanGhi);
    }
    if ($action === 'theo-chi-nhanh') {
        $nguoiDung = yeuCauVaiTroNhanVien(['VT05','VT06']);
        if ($nguoiDung['Ma_VT']==='VT05' && $nguoiDung['Ma_CN']===null) { throw new LoiXacThuc('Nhân viên chưa được phân công chi nhánh.',403); }
        $maBanGhi = maDanhMucHoacDichVu($query['ma_cn'] ?? $nguoiDung['Ma_CN']);
        if ($nguoiDung['Ma_VT']==='VT05' && ($nguoiDung['Ma_CN']===null || $nguoiDung['Ma_CN']!==$maBanGhi)) { throw new LoiXacThuc('Dữ liệu ngoài phạm vi được cấp quyền.',403); }
        $dong = chiTietChiNhanh($maBanGhi);
        if ($dong === null) { throw new LoiDichVu('Không tìm thấy chi nhánh.',404); }
        kiemTraPhamViDuLieu(null,$dong['Ma_CN']);
        return ['Ma_CN'=>$dong['Ma_CN'],'Danh_Sach_Dich_Vu'=>cauHinhDichVuChiNhanh($dong['Ma_CN'])];
    }
    if ($action === 'cap-nhat-dich-vu-chi-nhanh') { return doiCauHinhDichVu($body); }
    yeuCauVaiTroNhanVien(['VT06']);
    if ($action === 'danh-sach') { return danhSachDichVu(boLocDanhMucVaDichVu($query,false)); }
    if ($action === 'chi-tiet') { return layThongTinDichVu(maDanhMucHoacDichVu($query['ma_dv'] ?? null)); }
    if ($action === 'chi-nhanh-theo-dich-vu') {
        $maBanGhi = layThongTinDichVu(maDanhMucHoacDichVu($query['ma_dv'] ?? null))['Ma_DV'];
        return ['Ma_DV'=>$maBanGhi,'Chi_Nhanh'=>cauHinhChiNhanhTheoDichVu($maBanGhi)];
    }
    if ($action === 'them') {
        $duLieuDauVao = duLieuDanhMucHoacDichVu($body,true,true);
        return giaoDichDanhMucVaDichVu(static function(PDO $pdo) use ($duLieuDauVao): array {
            $danhMuc = yeuCauDanhMucDichVu($duLieuDauVao['Ma_DM_DV'],$pdo,true);
            $duLieuDauVao['Ma_DM_DV'] = $danhMuc['Ma_DM_DV'];
            return layThongTinDichVu(themDichVu($duLieuDauVao,$pdo),$pdo);
        });
    }
    if (!in_array($action,['cap-nhat','cap-nhat-trang-thai'],true)) { throw new LoiDichVu('Không tìm thấy API.',404); }
    $maBanGhi = maDanhMucHoacDichVu($body['Ma_DV'] ?? null); unset($body['Ma_DV']);
    if ($action === 'cap-nhat-trang-thai') {
        if (array_keys($body)!==['Trang_Thai']) { throw new LoiDichVu('Thuộc tính ngoài contract trạng thái.',400); }
        $duLieuDauVao = ['Trang_Thai'=>trangThaiDichVuHopLe($body['Trang_Thai'])];
    } else { $duLieuDauVao = duLieuDanhMucHoacDichVu($body,true,false); }
    return giaoDichDanhMucVaDichVu(static function(PDO $pdo) use ($maBanGhi,$duLieuDauVao): array {
        $snapshot = layThongTinDichVu($maBanGhi,$pdo);
        $danhMuc = yeuCauDanhMucDichVu($duLieuDauVao['Ma_DM_DV'] ?? $snapshot['Ma_DM_DV'],$pdo);
        if ($danhMuc['Ma_DM_DV']!==$snapshot['Ma_DM_DV'] && $danhMuc['Trang_Thai']!=='Hoạt Động') {
            throw new LoiDichVu('Danh mục đích ngừng hoạt động.',409);
        }
        if (isset($duLieuDauVao['Ma_DM_DV'])) { $duLieuDauVao['Ma_DM_DV'] = $danhMuc['Ma_DM_DV']; }
        $hienTai = layThongTinDichVu($maBanGhi,$pdo,true); $maBanGhi = $hienTai['Ma_DV'];
        if (isset($duLieuDauVao['Ten_DV']) || isset($duLieuDauVao['Ma_DM_DV'])) { kiemTraTrungTenDanhMucHoacDichVu($duLieuDauVao['Ten_DV'] ?? $hienTai['Ten_DV'],$danhMuc['Ma_DM_DV'],$maBanGhi,$pdo); }
        capNhatDanhMucHoacDichVu(true,$maBanGhi,$duLieuDauVao,$hienTai,$pdo); return layThongTinDichVu($maBanGhi,$pdo);
    });
}

function doiCauHinhDichVu(array $body): array
{
    $nguoiDung = yeuCauVaiTroNhanVien(['VT05','VT06']);
    if (array_diff(array_keys($body),['Ma_CN','Ma_DV','Dang_Mo']) || count($body)!==3 || !is_bool($body['Dang_Mo'] ?? null)) { throw new LoiDichVu('Cấu hình chỉ nhận Ma_CN, Ma_DV và Dang_Mo boolean.',400); }
    $chiNhanh = maDanhMucHoacDichVu($body['Ma_CN']); $dichVu = maDanhMucHoacDichVu($body['Ma_DV']); $open = $body['Dang_Mo'];
    if ($nguoiDung['Ma_VT']==='VT05' && ($nguoiDung['Ma_CN']===null || $nguoiDung['Ma_CN']!==$chiNhanh)) { throw new LoiXacThuc('Dữ liệu ngoài phạm vi được cấp quyền.',403); }
    return giaoDichDanhMucVaDichVu(static function(PDO $pdo) use ($chiNhanh,$dichVu,$open): array {
        // Thứ tự khóa: branch (tương thích F12), category, service, configuration.
        $cn = chiTietChiNhanh($chiNhanh,$pdo,true);
        if ($cn===null) { throw new LoiDichVu('Không tìm thấy chi nhánh.',404); }
        kiemTraPhamViDuLieu(null,$cn['Ma_CN']);
        $snapshot = layThongTinDichVu($dichVu,$pdo);
        yeuCauDanhMucDichVu($snapshot['Ma_DM_DV'],$pdo,$open);
        $dv = layThongTinDichVu($dichVu,$pdo,true);
        if ($open && ($cn['Trang_Thai']!=='Hoạt Động' || !kiemTraDichVuHoatDong($dv))) { throw new LoiDichVu('Chi nhánh, danh mục hoặc dịch vụ không đủ điều kiện mở.',409); }
        ghiCauHinhDichVu($cn['Ma_CN'],$dv['Ma_DV'],$open,$pdo);
        return cauHinhDichVuChiNhanh($cn['Ma_CN'],$dv['Ma_DV'],$pdo)[0];
    });
}
