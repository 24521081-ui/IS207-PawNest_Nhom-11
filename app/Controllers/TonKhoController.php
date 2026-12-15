<?php
declare(strict_types=1);
require_once __DIR__ . '/../Models/TonKho.php';

function xuLyTonKho(string $action, array $query, ?PDO $pdo = null): array
{
    $sku = $action === 'nhieu-sku' ? null : maTonKho($query['ma_sku'] ?? null);
    if ($action === 'theo-sku') {
        return ['Ma_SKU' => $sku, 'Chi_Nhanh' => layTonKhoTheoSKU($sku, $pdo)];
    }
    $chiNhanh = maTonKho($query['ma_cn'] ?? null);
    if ($action === 'nhieu-sku') {
        if (!isset($query['ma_sku']) || !is_array($query['ma_sku'])) {
            throw new LoiTonKho('ma_sku phải là danh sách SKU.', 400);
        }
        return ['Ma_CN' => $chiNhanh, 'Danh_Sach_SKU' => layTonKhoNhieuSKU($query['ma_sku'], $chiNhanh, $pdo)];
    }
    if (!in_array($action, ['kha-dung', 'kiem-tra-so-luong'], true)) {
        throw new LoiTonKho('Không tìm thấy API.', 404);
    }
    $soLuong = $action === 'kiem-tra-so-luong' ? soLuongMuaTonKho($query['so_luong'] ?? null) : null;
    $khaDung = laySoLuongKhaDung($sku, $chiNhanh, $pdo);
    $ketQua = ['Ma_SKU' => $sku, 'Ma_CN' => $chiNhanh, 'SL_Kha_Dung' => $khaDung];
    if ($soLuong !== null) {
        $ketQua['SL_Yeu_Cau'] = $soLuong;
        $ketQua['Du_Ton_Kho'] = duSoLuongTonKho($khaDung, $soLuong);
    }
    return $ketQua;
}
