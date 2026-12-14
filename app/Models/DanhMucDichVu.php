<?php
declare(strict_types=1);
require_once __DIR__ . '/ChiNhanh.php';

class DichVuException extends RuntimeException {}

function chiTietDanhMucDichVu(string $id, ?PDO $pdo = null, bool $lock = false): ?array
{
    $pdo ??= database();
    if ($lock) { chiNhanhYeuCauTransaction($pdo); }
    $stmt = $pdo->prepare('SELECT Ma_DM_DV,Ten_DM_DV,Mo_Ta,Trang_Thai,Ngay_Tao,Ngay_Cap_Nhat
        FROM Danh_Muc_Dich_Vu WHERE Ma_DM_DV=?' . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$id]);
    return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
}

function danhSachDanhMucDichVu(array $filters = [], ?PDO $pdo = null): array
{
    $where = []; $params = [];
    if (isset($filters['trang_thai'])) { $where[] = 'Trang_Thai=?'; $params[] = $filters['trang_thai']; }
    if (isset($filters['keyword'])) {
        $where[] = "Ten_DM_DV LIKE ? ESCAPE '!'";
        $params[] = '%' . str_replace(['!','%','_'], ['!!','!%','!_'], $filters['keyword']) . '%';
    }
    $stmt = ($pdo ?? database())->prepare('SELECT Ma_DM_DV,Ten_DM_DV,Mo_Ta,Trang_Thai,Ngay_Tao,Ngay_Cap_Nhat
        FROM Danh_Muc_Dich_Vu' . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY Ten_DM_DV,Ma_DM_DV');
    $stmt->execute($params);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function chuanHoaTenDichVu(string $value): string
{
    return trim(preg_replace('/\s+/u', ' ', $value));
}

function kiemTraTrungTenGrooming(string $name, ?string $category, ?string $exclude, PDO $pdo): void
{
    $isService = $category !== null;
    $table = $isService ? 'Dich_Vu' : 'Danh_Muc_Dich_Vu';
    $id = $isService ? 'Ma_DV' : 'Ma_DM_DV';
    $field = $isService ? 'Ten_DV' : 'Ten_DM_DV';
    $stmt = $pdo->prepare("SELECT $id,$field FROM $table" . ($isService ? ' WHERE Ma_DM_DV=?' : ''));
    $stmt->execute($isService ? [$category] : []);
    // Chuẩn hóa whitespace trong PHP, so collation hiện có tại MySQL, không bỏ dấu thủ công.
    $equal = $pdo->prepare('SELECT CONVERT(? USING utf8mb4) COLLATE utf8mb4_0900_ai_ci = CONVERT(? USING utf8mb4) COLLATE utf8mb4_0900_ai_ci');
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        if ($row[$id] === $exclude) { continue; }
        $equal->execute([chuanHoaTenDichVu($name), chuanHoaTenDichVu($row[$field])]);
        if ((int) $equal->fetchColumn() === 1) { throw new DichVuException('Tên đã tồn tại trong phạm vi danh mục.', 409); }
    }
}

function sinhMaGrooming(bool $service, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);
    if ((int) $pdo->query("SELECT IS_USED_LOCK('paw_nest:f18:write')=CONNECTION_ID()")->fetchColumn() !== 1) {
        throw new LogicException('Sinh mã cần khóa ghi F18.');
    }
    $table = $service ? 'Dich_Vu' : 'Danh_Muc_Dich_Vu';
    $field = $service ? 'Ma_DV' : 'Ma_DM_DV';
    $prefix = $service ? 'DV' : 'DMDV';
    $max = '0';
    foreach ($pdo->query("SELECT $field FROM $table")->fetchAll(PDO::FETCH_COLUMN) as $id) {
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
    if (strlen($id) > 20) { throw new DichVuException('Đã hết phạm vi mã grooming.', 409); }
    return $id;
}

function themDanhMucDichVu(array $input, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);
    kiemTraTrungTenGrooming($input['Ten_DM_DV'], null, null, $pdo);
    $id = sinhMaGrooming(false, $pdo);
    $pdo->prepare('INSERT INTO Danh_Muc_Dich_Vu (Ma_DM_DV,Ten_DM_DV,Mo_Ta) VALUES (?,?,?)')
        ->execute([$id,$input['Ten_DM_DV'],$input['Mo_Ta'] ?? null]);
    return $id;
}

// Identifier chỉ lấy từ allowlist nội bộ; giá trị luôn bind.
function capNhatGrooming(bool $service, string $id, array $input, array $current, PDO $pdo): void
{
    chiNhanhYeuCauTransaction($pdo);
    $allowed = $service ? ['Ma_DM_DV','Ten_DV','Gia_DV','Thoi_Luong_Phut','Loai_TC_Tiep_Nhan','Mo_Ta','Trang_Thai']
        : ['Ten_DM_DV','Mo_Ta','Trang_Thai'];
    if (array_diff(array_keys($input), $allowed)) { throw new LogicException('Field ngoài allowlist SQL.'); }
    $changed = array_filter($input, static fn($value, $key) => $current[$key] !== $value, ARRAY_FILTER_USE_BOTH);
    if (!$changed) { return; }
    $table = $service ? 'Dich_Vu' : 'Danh_Muc_Dich_Vu'; $pk = $service ? 'Ma_DV' : 'Ma_DM_DV';
    $set = implode(',', array_map(static fn($key) => "$key=?", array_keys($changed)));
    $pdo->prepare("UPDATE $table SET $set WHERE $pk=?")->execute([...array_values($changed),$id]);
}
