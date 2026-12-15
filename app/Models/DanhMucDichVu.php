<?php
declare(strict_types=1);
require_once __DIR__ . '/ChiNhanh.php';

class LoiDichVu extends RuntimeException {}

function chiTietDanhMucDichVu(string $id, ?PDO $pdo = null, bool $lock = false): ?array
{
    $pdo ??= database();
    if ($lock) { chiNhanhYeuCauTransaction($pdo); }
    $cauLenh = $pdo->prepare('SELECT Ma_DM_DV,Ten_DM_DV,Mo_Ta,Trang_Thai,Ngay_Tao,Ngay_Cap_Nhat
        FROM Danh_Muc_Dich_Vu WHERE Ma_DM_DV=?' . ($lock ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$id]);
    return $cauLenh->fetch(PDO::FETCH_ASSOC) ?: null;
}

function danhSachDanhMucDichVu(array $filters = [], ?PDO $pdo = null): array
{
    $dieuKienLoc = []; $thamSoTruyVan = [];
    if (isset($filters['trang_thai'])) { $dieuKienLoc[] = 'Trang_Thai=?'; $thamSoTruyVan[] = $filters['trang_thai']; }
    if (isset($filters['keyword'])) {
        $dieuKienLoc[] = "Ten_DM_DV LIKE ? ESCAPE '!'";
        $thamSoTruyVan[] = '%' . str_replace(['!','%','_'], ['!!','!%','!_'], $filters['keyword']) . '%';
    }
    $cauLenh = ($pdo ?? database())->prepare('SELECT Ma_DM_DV,Ten_DM_DV,Mo_Ta,Trang_Thai,Ngay_Tao,Ngay_Cap_Nhat
        FROM Danh_Muc_Dich_Vu' . ($dieuKienLoc ? ' WHERE ' . implode(' AND ', $dieuKienLoc) : '') . ' ORDER BY Ten_DM_DV,Ma_DM_DV');
    $cauLenh->execute($thamSoTruyVan);
    return $cauLenh->fetchAll(PDO::FETCH_ASSOC);
}

function chuanHoaTenDichVu(string $value): string
{
    return trim(preg_replace('/\s+/u', ' ', $value));
}

function kiemTraTrungTenDanhMucHoacDichVu(string $name, ?string $category, ?string $exclude, PDO $pdo): void
{
    $isService = $category !== null;
    $table = $isService ? 'Dich_Vu' : 'Danh_Muc_Dich_Vu';
    $id = $isService ? 'Ma_DV' : 'Ma_DM_DV';
    $truong = $isService ? 'Ten_DV' : 'Ten_DM_DV';
    $cauLenh = $pdo->prepare("SELECT $id,$truong FROM $table" . ($isService ? ' WHERE Ma_DM_DV=?' : ''));
    $cauLenh->execute($isService ? [$category] : []);
    // Chuẩn hóa whitespace trong PHP, so collation hiện có tại MySQL, không bỏ dấu thủ công.
    $equal = $pdo->prepare('SELECT CONVERT(? USING utf8mb4) COLLATE utf8mb4_0900_ai_ci = CONVERT(? USING utf8mb4) COLLATE utf8mb4_0900_ai_ci');
    foreach ($cauLenh->fetchAll(PDO::FETCH_ASSOC) as $dong) {
        if ($dong[$id] === $exclude) { continue; }
        $equal->execute([chuanHoaTenDichVu($name), chuanHoaTenDichVu($dong[$truong])]);
        if ((int) $equal->fetchColumn() === 1) { throw new LoiDichVu('Tên đã tồn tại trong phạm vi danh mục.', 409); }
    }
}

function sinhMaDanhMucHoacDichVu(bool $service, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);
    if ((int) $pdo->query("SELECT IS_USED_LOCK('paw_nest:f18:write')=CONNECTION_ID()")->fetchColumn() !== 1) {
        throw new LogicException('Sinh mã cần khóa ghi F18.');
    }
    $table = $service ? 'Dich_Vu' : 'Danh_Muc_Dich_Vu';
    $truong = $service ? 'Ma_DV' : 'Ma_DM_DV';
    $prefix = $service ? 'DV' : 'DMDV';
    $max = '0';
    foreach ($pdo->query("SELECT $truong FROM $table")->fetchAll(PDO::FETCH_COLUMN) as $id) {
        if (!preg_match('/^' . $prefix . '([0-9]+)$/D', $id, $m)) { continue; }
        $number = ltrim($m[1], '0') ?: '0';
        if (strlen($number) > strlen($max) || strlen($number) === strlen($max) && strcmp($number, $max) > 0) { $max = $number; }
    }
    $next = $max; $carry = true;
    for ($i = strlen($next)-1; $i >= 0 && $carry; $i--) {
        if ($next[$i] === '9') { $next[$i] = '0'; }
        else { $next[$i] = (string) ((int) $next[$i]+1); $carry = false; }
    }
    if ($carry) { $next = '1' . $next; }
    $id = $prefix . str_pad($next, 2, '0', STR_PAD_LEFT);
    if (strlen($id) > 20) { throw new LoiDichVu('Đã hết phạm vi mã grooming.', 409); }
    return $id;
}

function themDanhMucDichVu(array $input, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);
    kiemTraTrungTenDanhMucHoacDichVu($input['Ten_DM_DV'], null, null, $pdo);
    $id = sinhMaDanhMucHoacDichVu(false, $pdo);
    $pdo->prepare('INSERT INTO Danh_Muc_Dich_Vu (Ma_DM_DV,Ten_DM_DV,Mo_Ta) VALUES (?,?,?)')
        ->execute([$id,$input['Ten_DM_DV'],$input['Mo_Ta'] ?? null]);
    return $id;
}

// Identifier chỉ lấy từ allowlist nội bộ; giá trị luôn bind.
function capNhatDanhMucHoacDichVu(bool $service, string $id, array $input, array $current, PDO $pdo): void
{
    chiNhanhYeuCauTransaction($pdo);
    $duocPhep = $service ? ['Ma_DM_DV','Ten_DV','Gia_DV','Thoi_Luong_Phut','Loai_TC_Tiep_Nhan','Mo_Ta','Trang_Thai']
        : ['Ten_DM_DV','Mo_Ta','Trang_Thai'];
    if (array_diff(array_keys($input), $duocPhep)) { throw new LogicException('Field ngoài allowlist SQL.'); }
    $thayDoi = array_filter($input, static fn($value, $key) => $current[$key] !== $value, ARRAY_FILTER_USE_BOTH);
    if (!$thayDoi) { return; }
    $table = $service ? 'Dich_Vu' : 'Danh_Muc_Dich_Vu'; $pk = $service ? 'Ma_DV' : 'Ma_DM_DV';
    $set = implode(',', array_map(static fn($key) => "$key=?", array_keys($thayDoi)));
    $pdo->prepare("UPDATE $table SET $set WHERE $pk=?")->execute([...array_values($thayDoi),$id]);
}
