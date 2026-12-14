<?php
declare(strict_types=1);
require_once __DIR__ . '/../Models/TonKho.php';

function xuLyTonKho(string $action, array $query, ?PDO $pdo = null): array
{
    $sku = $action === 'nhieu-sku' ? null : maTonKho($query['ma_sku'] ?? null);
    if ($action === 'theo-sku') {
        return ['Ma_SKU' => $sku, 'Chi_Nhanh' => layTonKhoTheoSKU($sku, $pdo)];
    }
    $branch = maTonKho($query['ma_cn'] ?? null);
    if ($action === 'nhieu-sku') {
        if (!isset($query['ma_sku']) || !is_array($query['ma_sku'])) {
            throw new TonKhoException('ma_sku phải là danh sách SKU.', 400);
        }
        return ['Ma_CN' => $branch, 'Danh_Sach_SKU' => layTonKhoNhieuSKU($query['ma_sku'], $branch, $pdo)];
    }
    if (!in_array($action, ['kha-dung', 'kiem-tra-so-luong'], true)) {
        throw new TonKhoException('Không tìm thấy API.', 404);
    }
    $quantity = $action === 'kiem-tra-so-luong' ? soLuongMuaTonKho($query['so_luong'] ?? null) : null;
    $available = laySoLuongKhaDung($sku, $branch, $pdo);
    $result = ['Ma_SKU' => $sku, 'Ma_CN' => $branch, 'SL_Kha_Dung' => $available];
    if ($quantity !== null) {
        $result['SL_Yeu_Cau'] = $quantity;
        $result['Du_Ton_Kho'] = duSoLuongTonKho($available, $quantity);
    }
    return $result;
}
