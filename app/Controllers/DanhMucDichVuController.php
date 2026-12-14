<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/Auth.php';
require_once __DIR__ . '/../Models/DichVu.php';

function maGrooming(mixed $value): string
{
    if (!is_string($value) || !mb_check_encoding($value,'UTF-8') || trim($value)===''
        || mb_strlen(trim($value),'UTF-8')>20 || preg_match('/[\x00-\x1F\x7F]/',$value)) {
        throw new DichVuException('Mã không hợp lệ.',400);
    }
    return trim($value);
}

function trangThaiGrooming(mixed $value): string
{
    if (!is_string($value) || !in_array($value,['Hoạt Động','Ngừng Hoạt Động'],true)) { throw new DichVuException('Trạng thái không hợp lệ.',400); }
    return $value;
}

function loaiThuCungGrooming(mixed $value): string
{
    if (!is_string($value) || !in_array($value,['Chó','Mèo','Cả Hai'],true)) { throw new DichVuException('Loại thú cưng phải là Chó, Mèo hoặc Cả Hai.',400); }
    return $value;
}

function boLocGrooming(array $query, bool $public, bool $category = false): array
{
    $allowed = $category && !$public ? ['keyword','trang_thai'] : ['keyword','ma_cn','ma_dm_dv','loai_tc'];
    if (!$public && !$category) { $allowed = ['keyword','ma_dm_dv','loai_tc','trang_thai']; }
    $filters = [];
    foreach ($allowed as $key) {
        if (!array_key_exists($key,$query)) { continue; }
        $value = $query[$key];
        if ($key === 'keyword') {
            if (!is_string($value) || !mb_check_encoding($value,'UTF-8') || mb_strlen($value,'UTF-8')>255) { throw new DichVuException('Từ khóa không hợp lệ.',400); }
            $filters[$key] = chuanHoaTenDichVu($value);
        } else { $filters[$key] = match($key) { 'trang_thai'=>trangThaiGrooming($value),'loai_tc'=>loaiThuCungGrooming($value),default=>maGrooming($value) }; }
    }
    return $filters;
}

function giaGrooming(mixed $value): string
{
    if ((!is_string($value) && !is_int($value)) || !preg_match('/^[0-9]{1,13}(?:\.[0-9]{1,2})?$/D',(string)$value)) { throw new DichVuException('Giá phải là số không âm, tối đa 13 số nguyên và 2 số lẻ.',400); }
    $parts = explode('.',(string)$value);
    return (ltrim($parts[0],'0') ?: '0') . '.' . str_pad($parts[1] ?? '',2,'0');
}

function thoiLuongGrooming(mixed $value): int
{
    if ((!is_int($value) && !is_string($value)) || !preg_match('/^[1-9][0-9]{0,9}$/D',(string)$value)
        || strlen((string)$value)===10 && strcmp((string)$value,'4294967295')>0) { throw new DichVuException('Thời lượng phải là số nguyên phút từ 1 đến 4294967295.',400); }
    return (int)$value;
}

function duLieuGrooming(array $body, bool $service, bool $create): array
{
    $required = $service ? ['Ma_DM_DV','Ten_DV','Gia_DV','Thoi_Luong_Phut','Loai_TC_Tiep_Nhan'] : ['Ten_DM_DV'];
    $allowed = [...$required,'Mo_Ta'];
    if (!$body || array_diff(array_keys($body),$allowed) || $create && array_diff($required,array_keys($body))) { throw new DichVuException('Thiếu thuộc tính bắt buộc hoặc có thuộc tính ngoài contract.',400); }
    $input = [];
    foreach ($body as $key=>$value) {
        $input[$key] = match($key) {
            'Ma_DM_DV'=>maGrooming($value),'Gia_DV'=>giaGrooming($value),'Thoi_Luong_Phut'=>thoiLuongGrooming($value),
            'Loai_TC_Tiep_Nhan'=>loaiThuCungGrooming($value),default=>$value,
        };
        if (in_array($key,['Ten_DM_DV','Ten_DV'],true)) {
            if (!is_string($value) || !mb_check_encoding($value,'UTF-8') || preg_match('/[\x00-\x1F\x7F]/',str_replace(["\n","\r","\t"],'',$value))) { throw new DichVuException('Tên không hợp lệ.',400); }
            $value = chuanHoaTenDichVu($value);
            if ($value==='' || mb_strlen($value,'UTF-8')>($service?150:100)) { throw new DichVuException('Tên rỗng hoặc vượt giới hạn.',400); }
            $input[$key] = $value;
        }
        if ($key === 'Mo_Ta' && $value !== null && (!is_string($value) || !mb_check_encoding($value,'UTF-8') || strlen($value)>65535 || str_contains($value,"\0"))) { throw new DichVuException('Mô tả phải là chuỗi UTF-8 tối đa 65535 byte hoặc null.',400); }
    }
    return $input;
}

// Chỉ Controller sở hữu TX ghi F18; các Model dùng cùng PDO, không commit con.
function giaoDichGrooming(callable $work, ?PDO $pdo = null): array
{
    $pdo ??= database();
    if ($pdo->inTransaction()) { throw new LogicException('Không mở transaction F18 lồng nhau.'); }
    if ((int)$pdo->query("SELECT GET_LOCK('paw_nest:f18:write',5)")->fetchColumn() !== 1) { throw new DichVuException('Dịch vụ đang được cập nhật. Vui lòng thử lại.',409); }
    try {
        $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED'); $pdo->beginTransaction();
        $result = $work($pdo); $pdo->commit(); return $result;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) { $pdo->rollBack(); } throw $e;
    } finally {
        try { $pdo->query("SELECT RELEASE_LOCK('paw_nest:f18:write')")->fetchColumn(); }
        catch (Throwable $e) { error_log('PawNest grooming lock: ' . get_class($e) . ' ' . $e->getCode()); }
    }
}

function yeuCauDanhMucGrooming(string $id, PDO $pdo, bool $active = false): array
{
    $row = chiTietDanhMucDichVu($id,$pdo,true);
    if ($row === null) { throw new DichVuException('Không tìm thấy danh mục dịch vụ.',404); }
    if ($active && $row['Trang_Thai'] !== 'Hoạt Động') { throw new DichVuException('Danh mục ngừng hoạt động.',409); }
    return $row;
}

function xuLyDanhMucDichVu(string $action, array $query = [], array $body = []): array
{
    if ($action === 'danh-sach-cong-khai') { return danhMucDichVuCongKhai(boLocGrooming($query,true,true)); }
    yeuCauVaiTroNhanVien(['VT06']);
    if ($action === 'danh-sach') { return danhSachDanhMucDichVu(boLocGrooming($query,false,true)); }
    if ($action === 'chi-tiet') {
        $row = chiTietDanhMucDichVu(maGrooming($query['ma_dm_dv'] ?? null));
        if ($row === null) { throw new DichVuException('Không tìm thấy danh mục dịch vụ.',404); } return $row;
    }
    if ($action === 'them') {
        $input = duLieuGrooming($body,false,true);
        return giaoDichGrooming(static function(PDO $pdo) use ($input): array { return yeuCauDanhMucGrooming(themDanhMucDichVu($input,$pdo),$pdo); });
    }
    if (!in_array($action,['cap-nhat','cap-nhat-trang-thai'],true)) { throw new DichVuException('Không tìm thấy API.',404); }
    $id = maGrooming($body['Ma_DM_DV'] ?? null); unset($body['Ma_DM_DV']);
    if ($action === 'cap-nhat-trang-thai') {
        if (array_keys($body)!==['Trang_Thai']) { throw new DichVuException('Thuộc tính ngoài contract trạng thái.',400); }
        $input = ['Trang_Thai'=>trangThaiGrooming($body['Trang_Thai'])];
    } else { $input = duLieuGrooming($body,false,false); }
    return giaoDichGrooming(static function(PDO $pdo) use ($id,$input): array {
        $current = yeuCauDanhMucGrooming($id,$pdo);
        $id = $current['Ma_DM_DV'];
        if (isset($input['Ten_DM_DV'])) { kiemTraTrungTenGrooming($input['Ten_DM_DV'],null,$id,$pdo); }
        capNhatGrooming(false,$id,$input,$current,$pdo); return yeuCauDanhMucGrooming($id,$pdo);
    });
}
