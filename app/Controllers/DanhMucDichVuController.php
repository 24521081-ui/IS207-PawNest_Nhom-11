<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/XacThuc.php';
require_once __DIR__ . '/../Models/DichVu.php';

function maDanhMucHoacDichVu(mixed $value): string
{
    if (!is_string($value) || !mb_check_encoding($value,'UTF-8') || trim($value)===''
        || mb_strlen(trim($value),'UTF-8')>20 || preg_match('/[\x00-\x1F\x7F]/',$value)) {
        throw new LoiDichVu('Mã không hợp lệ.',400);
    }
    return trim($value);
}

function trangThaiDichVuHopLe(mixed $value): string
{
    if (!is_string($value) || !in_array($value,['Hoạt Động','Ngừng Hoạt Động'],true)) { throw new LoiDichVu('Trạng thái không hợp lệ.',400); }
    return $value;
}

function loaiThuCungTiepNhan(mixed $value): string
{
    if (!is_string($value) || !in_array($value,['Chó','Mèo','Cả Hai'],true)) { throw new LoiDichVu('Loại thú cưng phải là Chó, Mèo hoặc Cả Hai.',400); }
    return $value;
}

function boLocDanhMucVaDichVu(array $query, bool $public, bool $category = false): array
{
    $duocPhep = $category && !$public ? ['keyword','trang_thai'] : ['keyword','ma_cn','ma_dm_dv','loai_tc'];
    if (!$public && !$category) { $duocPhep = ['keyword','ma_dm_dv','loai_tc','trang_thai']; }
    $boLoc = [];
    foreach ($duocPhep as $khoa) {
        if (!array_key_exists($khoa,$query)) { continue; }
        $value = $query[$khoa];
        if ($khoa === 'keyword') {
            if (!is_string($value) || !mb_check_encoding($value,'UTF-8') || mb_strlen($value,'UTF-8')>255) { throw new LoiDichVu('Từ khóa không hợp lệ.',400); }
            $boLoc[$khoa] = chuanHoaTenDichVu($value);
        } else { $boLoc[$khoa] = match($khoa) { 'trang_thai'=>trangThaiDichVuHopLe($value),'loai_tc'=>loaiThuCungTiepNhan($value),default=>maDanhMucHoacDichVu($value) }; }
    }
    return $boLoc;
}

function giaDichVuHopLe(mixed $value): string
{
    if ((!is_string($value) && !is_int($value)) || !preg_match('/^[0-9]{1,13}(?:\.[0-9]{1,2})?$/D',(string)$value)) { throw new LoiDichVu('Giá phải là số không âm, tối đa 13 số nguyên và 2 số lẻ.',400); }
    $cacPhan = explode('.',(string)$value);
    return (ltrim($cacPhan[0],'0') ?: '0') . '.' . str_pad($cacPhan[1] ?? '',2,'0');
}

function thoiLuongDichVuHopLe(mixed $value): int
{
    if ((!is_int($value) && !is_string($value)) || !preg_match('/^[1-9][0-9]{0,9}$/D',(string)$value)
        || strlen((string)$value)===10 && strcmp((string)$value,'4294967295')>0) { throw new LoiDichVu('Thời lượng phải là số nguyên phút từ 1 đến 4294967295.',400); }
    return (int)$value;
}

function duLieuDanhMucHoacDichVu(array $body, bool $service, bool $create): array
{
    $required = $service ? ['Ma_DM_DV','Ten_DV','Gia_DV','Thoi_Luong_Phut','Loai_TC_Tiep_Nhan'] : ['Ten_DM_DV'];
    $duocPhep = [...$required,'Mo_Ta'];
    if (!$body || array_diff(array_keys($body),$duocPhep) || $create && array_diff($required,array_keys($body))) { throw new LoiDichVu('Thiếu thuộc tính bắt buộc hoặc có thuộc tính ngoài contract.',400); }
    $duLieuDauVao = [];
    foreach ($body as $khoa=>$value) {
        $duLieuDauVao[$khoa] = match($khoa) {
            'Ma_DM_DV'=>maDanhMucHoacDichVu($value),'Gia_DV'=>giaDichVuHopLe($value),'Thoi_Luong_Phut'=>thoiLuongDichVuHopLe($value),
            'Loai_TC_Tiep_Nhan'=>loaiThuCungTiepNhan($value),default=>$value,
        };
        if (in_array($khoa,['Ten_DM_DV','Ten_DV'],true)) {
            if (!is_string($value) || !mb_check_encoding($value,'UTF-8') || preg_match('/[\x00-\x1F\x7F]/',str_replace(["\n","\r","\t"],'',$value))) { throw new LoiDichVu('Tên không hợp lệ.',400); }
            $value = chuanHoaTenDichVu($value);
            if ($value==='' || mb_strlen($value,'UTF-8')>($service?150:100)) { throw new LoiDichVu('Tên rỗng hoặc vượt giới hạn.',400); }
            $duLieuDauVao[$khoa] = $value;
        }
        if ($khoa === 'Mo_Ta' && $value !== null && (!is_string($value) || !mb_check_encoding($value,'UTF-8') || strlen($value)>65535 || str_contains($value,"\0"))) { throw new LoiDichVu('Mô tả phải là chuỗi UTF-8 tối đa 65535 byte hoặc null.',400); }
    }
    return $duLieuDauVao;
}

// Chỉ Controller sở hữu TX ghi F18; các Model dùng cùng PDO, không commit con.
function giaoDichDanhMucVaDichVu(callable $work, ?PDO $pdo = null): array
{
    $pdo ??= database();
    if ($pdo->inTransaction()) { throw new LogicException('Không mở transaction F18 lồng nhau.'); }
    if ((int)$pdo->query("SELECT GET_LOCK('paw_nest:f18:write',5)")->fetchColumn() !== 1) { throw new LoiDichVu('Dịch vụ đang được cập nhật. Vui lòng thử lại.',409); }
    try {
        $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED'); $pdo->beginTransaction();
        $ketQua = $work($pdo); $pdo->commit(); return $ketQua;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) { $pdo->rollBack(); } throw $e;
    } finally {
        try { $pdo->query("SELECT RELEASE_LOCK('paw_nest:f18:write')")->fetchColumn(); }
        catch (Throwable $e) { error_log('PawNest grooming lock: ' . get_class($e) . ' ' . $e->getCode()); }
    }
}

function yeuCauDanhMucDichVu(string $id, PDO $pdo, bool $active = false): array
{
    $dong = chiTietDanhMucDichVu($id,$pdo,true);
    if ($dong === null) { throw new LoiDichVu('Không tìm thấy danh mục dịch vụ.',404); }
    if ($active && $dong['Trang_Thai'] !== 'Hoạt Động') { throw new LoiDichVu('Danh mục ngừng hoạt động.',409); }
    return $dong;
}

function xuLyDanhMucDichVu(string $action, array $query = [], array $body = []): array
{
    if ($action === 'danh-sach-cong-khai') { return danhMucDichVuCongKhai(boLocDanhMucVaDichVu($query,true,true)); }
    yeuCauVaiTroNhanVien(['VT06']);
    if ($action === 'danh-sach') { return danhSachDanhMucDichVu(boLocDanhMucVaDichVu($query,false,true)); }
    if ($action === 'chi-tiet') {
        $dong = chiTietDanhMucDichVu(maDanhMucHoacDichVu($query['ma_dm_dv'] ?? null));
        if ($dong === null) { throw new LoiDichVu('Không tìm thấy danh mục dịch vụ.',404); } return $dong;
    }
    if ($action === 'them') {
        $duLieuDauVao = duLieuDanhMucHoacDichVu($body,false,true);
        return giaoDichDanhMucVaDichVu(static function(PDO $pdo) use ($duLieuDauVao): array { return yeuCauDanhMucDichVu(themDanhMucDichVu($duLieuDauVao,$pdo),$pdo); });
    }
    if (!in_array($action,['cap-nhat','cap-nhat-trang-thai'],true)) { throw new LoiDichVu('Không tìm thấy API.',404); }
    $id = maDanhMucHoacDichVu($body['Ma_DM_DV'] ?? null); unset($body['Ma_DM_DV']);
    if ($action === 'cap-nhat-trang-thai') {
        if (array_keys($body)!==['Trang_Thai']) { throw new LoiDichVu('Thuộc tính ngoài contract trạng thái.',400); }
        $duLieuDauVao = ['Trang_Thai'=>trangThaiDichVuHopLe($body['Trang_Thai'])];
    } else { $duLieuDauVao = duLieuDanhMucHoacDichVu($body,false,false); }
    return giaoDichDanhMucVaDichVu(static function(PDO $pdo) use ($id,$duLieuDauVao): array {
        $hienTai = yeuCauDanhMucDichVu($id,$pdo);
        $id = $hienTai['Ma_DM_DV'];
        if (isset($duLieuDauVao['Ten_DM_DV'])) { kiemTraTrungTenDanhMucHoacDichVu($duLieuDauVao['Ten_DM_DV'],null,$id,$pdo); }
        capNhatDanhMucHoacDichVu(false,$id,$duLieuDauVao,$hienTai,$pdo); return yeuCauDanhMucDichVu($id,$pdo);
    });
}
