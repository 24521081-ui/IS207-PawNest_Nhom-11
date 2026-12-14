<?php
declare(strict_types=1);
require_once __DIR__ . '/ChiNhanh.php';

class TonKhoException extends RuntimeException {}

// Các guard cũng áp dụng cho caller PHP, không phụ thuộc HTTP/Session.
function maTonKho(mixed $value): string
{
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')
        || trim($value) === '' || mb_strlen(trim($value), 'UTF-8') > 20
        || preg_match('/[\x00-\x1F\x7F]/', $value)) {
        throw new TonKhoException('Mã SKU hoặc chi nhánh không hợp lệ.', 400);
    }
    return trim($value);
}

function soLuongMuaTonKho(mixed $value): int
{
    // CT_Don_Hang dùng INT có dấu; không ép float, bool hay scientific notation.
    if ((!is_int($value) && !is_string($value))
        || !preg_match('/^[1-9][0-9]{0,9}$/D', (string) $value)
        || strlen((string) $value) === 10 && strcmp((string) $value, '2147483647') > 0) {
        throw new TonKhoException('Số lượng phải là số nguyên từ 1 đến 2147483647.', 400);
    }
    return (int) $value;
}

function danhSachMaTonKho(array $values): array
{
    if (!$values || !array_is_list($values)) {
        throw new TonKhoException('Danh sách SKU phải là mảng không rỗng.', 400);
    }
    $ids = array_values(array_unique(array_map('maTonKho', $values)));
    if (count($ids) > 50) {
        throw new TonKhoException('Mỗi request tối đa 50 SKU duy nhất.', 400);
    }
    sort($ids, SORT_STRING);
    return $ids;
}

function kiemTraSKUBanTonKho(array $ids, PDO $pdo): array
{
    $requested = implode(' UNION ALL ', array_fill(0, count($ids), 'SELECT ? AS Ma_SKU'));
    $stmt = $pdo->prepare('SELECT s.Ma_SKU, s.Trang_Thai AS SKU_Trang_Thai,
            p.Ma_SP, p.Trang_Thai AS SP_Trang_Thai, p.Loai_SP
        FROM (' . $requested . ') r LEFT JOIN Phien_Ban_SP s ON s.Ma_SKU = r.Ma_SKU
        LEFT JOIN San_Pham p ON p.Ma_SP = s.Ma_SP ORDER BY s.Ma_SKU');
    $stmt->execute($ids);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as $row) {
        if ($row['Ma_SKU'] === null) {
            throw new TonKhoException('Không tìm thấy SKU.', 404);
        }
        if ($row['Ma_SP'] === null) {
            throw new TonKhoException('Dữ liệu sản phẩm không toàn vẹn.', 500);
        }
        if ($row['SKU_Trang_Thai'] !== 'Hoạt Động' || $row['SP_Trang_Thai'] !== 'Hoạt Động'
            || !in_array($row['Loai_SP'], ['Bán Hàng', 'Cả Hai'], true)) {
            throw new TonKhoException('SKU hoặc sản phẩm không được phép bán.', 409);
        }
    }
    // Dùng mã chuẩn từ DB (collation MySQL có thể không phân biệt hoa/thường).
    return array_values(array_unique(array_column($rows, 'Ma_SKU')));
}

function khoBanHangTonKho(string $maCN, PDO $pdo): array
{
    $branch = chiTietChiNhanh($maCN, $pdo);
    if ($branch === null) {
        throw new TonKhoException('Không tìm thấy chi nhánh.', 404);
    }
    $warehouse = layKhoTheoChiNhanh($branch['Ma_CN'], $pdo);
    if ($branch['Trang_Thai'] !== 'Hoạt Động') {
        throw new TonKhoException('Chi nhánh ngừng hoạt động.', 409);
    }
    if ($warehouse === null) {
        throw new TonKhoException('Chi nhánh hoạt động thiếu kho tương ứng.', 500);
    }
    if ($warehouse['Trang_Thai'] !== 'Hoạt Động') {
        throw new TonKhoException('Kho ngừng hoạt động.', 409);
    }
    return $warehouse;
}

function layTonKhoTheoSKU(string $maSKU, ?PDO $pdo = null): array
{
    $maSKU = maTonKho($maSKU);
    $pdo ??= database();
    [$maSKU] = kiemTraSKUBanTonKho([$maSKU], $pdo);
    $stmt = $pdo->prepare("SELECT c.Ma_CN, c.Ten_CN, k.Ma_Kho, k.Trang_Thai AS Kho_Trang_Thai,
            COALESCE(t.SL_Kha_Dung, CAST(0 AS DECIMAL(16,3))) AS SL_Kha_Dung
        FROM Chi_Nhanh c LEFT JOIN Kho k ON k.Ma_CN = c.Ma_CN
        LEFT JOIN Ton_Kho t ON t.Ma_Kho = k.Ma_Kho AND t.Ma_SKU = ?
        WHERE c.Trang_Thai = 'Hoạt Động' ORDER BY c.Ma_CN ASC");
    $stmt->execute([$maSKU]);
    $result = [];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        if ($row['Ma_Kho'] === null) {
            throw new TonKhoException('Chi nhánh hoạt động thiếu kho tương ứng.', 500);
        }
        if ($row['Kho_Trang_Thai'] === 'Hoạt Động') {
            $result[] = ['Ma_CN' => $row['Ma_CN'], 'Ten_CN' => $row['Ten_CN'],
                'SL_Kha_Dung' => (string) $row['SL_Kha_Dung']];
        }
    }
    return $result;
}

function layTonKhoNhieuSKU(array $maSKUs, string $maCN, ?PDO $pdo = null): array
{
    $ids = danhSachMaTonKho($maSKUs);
    $maCN = maTonKho($maCN);
    $pdo ??= database();
    $ids = kiemTraSKUBanTonKho($ids, $pdo);
    $warehouse = khoBanHangTonKho($maCN, $pdo);
    $marks = implode(',', array_fill(0, count($ids), '?'));
    $stmt = $pdo->prepare('SELECT s.Ma_SKU,
            COALESCE(t.SL_Kha_Dung, CAST(0 AS DECIMAL(16,3))) AS SL_Kha_Dung
        FROM Phien_Ban_SP s LEFT JOIN Ton_Kho t ON t.Ma_SKU = s.Ma_SKU AND t.Ma_Kho = ?
        WHERE s.Ma_SKU IN (' . $marks . ') ORDER BY s.Ma_SKU ASC');
    $stmt->execute([$warehouse['Ma_Kho'], ...$ids]);
    return array_map(static fn(array $row): array => ['Ma_SKU' => $row['Ma_SKU'],
        'SL_Kha_Dung' => (string) $row['SL_Kha_Dung']], $stmt->fetchAll(PDO::FETCH_ASSOC));
}

function laySoLuongKhaDung(string $maSKU, string $maCN, ?PDO $pdo = null): string
{
    return layTonKhoNhieuSKU([$maSKU], $maCN, $pdo)[0]['SL_Kha_Dung'];
}

function duSoLuongTonKho(string $available, int $quantity): bool
{
    // So số nguyên mua với phần nguyên DECIMAL không âm: không float/làm tròn tăng.
    if (!preg_match('/^([0-9]+)\.[0-9]{3}$/D', $available, $match)) {
        throw new TonKhoException('Dữ liệu tồn kho không hợp lệ.', 500);
    }
    $whole = ltrim($match[1], '0') ?: '0';
    $requested = (string) $quantity;
    return strlen($whole) > strlen($requested)
        || strlen($whole) === strlen($requested) && strcmp($whole, $requested) >= 0;
}

function kiemTraDuTonKho(string $maSKU, string $maCN, int|string $soLuong, ?PDO $pdo = null): bool
{
    $quantity = soLuongMuaTonKho($soLuong);
    return duSoLuongTonKho(laySoLuongKhaDung($maSKU, $maCN, $pdo), $quantity);
}
