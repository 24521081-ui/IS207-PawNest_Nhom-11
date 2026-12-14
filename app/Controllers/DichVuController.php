<?php
declare(strict_types=1);
require_once __DIR__ . '/DanhMucDichVuController.php';

function xuLyDichVu(string $action, array $query = [], array $body = []): array
{
    if ($action === 'danh-sach-cong-khai') { return danhSachDichVu(boLocGrooming($query,true),true); }
    if (in_array($action,['chi-tiet-cong-khai','chi-nhanh-cung-cap'],true)) {
        $id = maGrooming($query['ma_dv'] ?? null);
        $filters = boLocGrooming($query,true); $filters['ma_dv'] = $id;
        $rows = danhSachDichVu($filters,true);
        if (!$rows) { throw new DichVuException('Dịch vụ không được cung cấp theo lựa chọn.',404); }
        return $action === 'chi-tiet-cong-khai' ? $rows[0] : chiNhanhCungCapDichVu($id);
    }
    if ($action === 'theo-chi-nhanh') {
        $user = yeuCauVaiTroNhanVien(['VT05','VT06']);
        if ($user['Ma_VT']==='VT05' && $user['Ma_CN']===null) { throw new AuthError('Nhân viên chưa được phân công chi nhánh.',403); }
        $id = maGrooming($query['ma_cn'] ?? $user['Ma_CN']);
        if ($user['Ma_VT']==='VT05' && ($user['Ma_CN']===null || $user['Ma_CN']!==$id)) { throw new AuthError('Dữ liệu ngoài phạm vi được cấp quyền.',403); }
        $row = chiTietChiNhanh($id);
        if ($row === null) { throw new DichVuException('Không tìm thấy chi nhánh.',404); }
        requireDataScope(null,$row['Ma_CN']);
        return ['Ma_CN'=>$row['Ma_CN'],'Danh_Sach_Dich_Vu'=>cauHinhDichVuChiNhanh($row['Ma_CN'])];
    }
    if ($action === 'cap-nhat-dich-vu-chi-nhanh') { return doiCauHinhDichVu($body); }
    yeuCauVaiTroNhanVien(['VT06']);
    if ($action === 'danh-sach') { return danhSachDichVu(boLocGrooming($query,false)); }
    if ($action === 'chi-tiet') { return layThongTinDichVu(maGrooming($query['ma_dv'] ?? null)); }
    if ($action === 'chi-nhanh-theo-dich-vu') {
        $id = layThongTinDichVu(maGrooming($query['ma_dv'] ?? null))['Ma_DV'];
        return ['Ma_DV'=>$id,'Chi_Nhanh'=>cauHinhChiNhanhTheoDichVu($id)];
    }
    if ($action === 'them') {
        $input = duLieuGrooming($body,true,true);
        return giaoDichGrooming(static function(PDO $pdo) use ($input): array {
            $category = yeuCauDanhMucGrooming($input['Ma_DM_DV'],$pdo,true);
            $input['Ma_DM_DV'] = $category['Ma_DM_DV'];
            return layThongTinDichVu(themDichVu($input,$pdo),$pdo);
        });
    }
    if (!in_array($action,['cap-nhat','cap-nhat-trang-thai'],true)) { throw new DichVuException('Không tìm thấy API.',404); }
    $id = maGrooming($body['Ma_DV'] ?? null); unset($body['Ma_DV']);
    if ($action === 'cap-nhat-trang-thai') {
        if (array_keys($body)!==['Trang_Thai']) { throw new DichVuException('Thuộc tính ngoài contract trạng thái.',400); }
        $input = ['Trang_Thai'=>trangThaiGrooming($body['Trang_Thai'])];
    } else { $input = duLieuGrooming($body,true,false); }
    return giaoDichGrooming(static function(PDO $pdo) use ($id,$input): array {
        $snapshot = layThongTinDichVu($id,$pdo);
        $category = yeuCauDanhMucGrooming($input['Ma_DM_DV'] ?? $snapshot['Ma_DM_DV'],$pdo);
        if ($category['Ma_DM_DV']!==$snapshot['Ma_DM_DV'] && $category['Trang_Thai']!=='Hoạt Động') {
            throw new DichVuException('Danh mục đích ngừng hoạt động.',409);
        }
        if (isset($input['Ma_DM_DV'])) { $input['Ma_DM_DV'] = $category['Ma_DM_DV']; }
        $current = layThongTinDichVu($id,$pdo,true); $id = $current['Ma_DV'];
        if (isset($input['Ten_DV']) || isset($input['Ma_DM_DV'])) { kiemTraTrungTenGrooming($input['Ten_DV'] ?? $current['Ten_DV'],$category['Ma_DM_DV'],$id,$pdo); }
        capNhatGrooming(true,$id,$input,$current,$pdo); return layThongTinDichVu($id,$pdo);
    });
}

function doiCauHinhDichVu(array $body): array
{
    $user = yeuCauVaiTroNhanVien(['VT05','VT06']);
    if (array_diff(array_keys($body),['Ma_CN','Ma_DV','Dang_Mo']) || count($body)!==3 || !is_bool($body['Dang_Mo'] ?? null)) { throw new DichVuException('Cấu hình chỉ nhận Ma_CN, Ma_DV và Dang_Mo boolean.',400); }
    $branch = maGrooming($body['Ma_CN']); $service = maGrooming($body['Ma_DV']); $open = $body['Dang_Mo'];
    if ($user['Ma_VT']==='VT05' && ($user['Ma_CN']===null || $user['Ma_CN']!==$branch)) { throw new AuthError('Dữ liệu ngoài phạm vi được cấp quyền.',403); }
    return giaoDichGrooming(static function(PDO $pdo) use ($branch,$service,$open): array {
        // Thứ tự khóa: branch (tương thích F12), category, service, configuration.
        $cn = chiTietChiNhanh($branch,$pdo,true);
        if ($cn===null) { throw new DichVuException('Không tìm thấy chi nhánh.',404); }
        requireDataScope(null,$cn['Ma_CN']);
        $snapshot = layThongTinDichVu($service,$pdo);
        yeuCauDanhMucGrooming($snapshot['Ma_DM_DV'],$pdo,$open);
        $dv = layThongTinDichVu($service,$pdo,true);
        if ($open && ($cn['Trang_Thai']!=='Hoạt Động' || !kiemTraDichVuHoatDong($dv))) { throw new DichVuException('Chi nhánh, danh mục hoặc dịch vụ không đủ điều kiện mở.',409); }
        ghiCauHinhDichVu($cn['Ma_CN'],$dv['Ma_DV'],$open,$pdo);
        return cauHinhDichVuChiNhanh($cn['Ma_CN'],$dv['Ma_DV'],$pdo)[0];
    });
}
