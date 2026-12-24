<?php
declare(strict_types=1);
require_once __DIR__ . '/TonKho.php';

function docSanPhamCongKhai(PDO $db): array
{
    return $db->query("
        SELECT p.Ma_SP id, p.Ten_SP name, d.Ten_DM_SP category, p.Mo_Ta description,
            p.Duong_Dan_Anh image, MIN(NULLIF(TRIM(s.Duong_Dan_Anh), '')) variantImage, MIN(s.Gia_Ban) price, MAX(s.Gia_Ban) maxPrice
        FROM San_Pham p
        JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP
        JOIN Phien_Ban_SP s ON s.Ma_SP = p.Ma_SP AND s.Trang_Thai = 'Hoạt Động'
        WHERE p.Trang_Thai = 'Hoạt Động' AND p.Loai_SP IN ('Bán Hàng', 'Cả Hai')
        GROUP BY p.Ma_SP, p.Ten_SP, d.Ten_DM_SP, p.Mo_Ta, p.Duong_Dan_Anh
        ORDER BY p.Ma_SP")->fetchAll();
}

function docChiNhanhCongKhai(PDO $db): array
{
    return $db->query("
        SELECT Ma_CN id, Ten_CN name FROM Chi_Nhanh
        WHERE Trang_Thai = 'Hoạt Động' ORDER BY Ma_CN")->fetchAll();
}

function docSkuTheoChiNhanh(PDO $db, ?string $productId = null): array
{
    $truyVan = $db->prepare("
        SELECT s.Ma_SP product, s.Ma_SKU id, s.Ten_Phan_Loai name, s.Gia_Ban price, s.Duong_Dan_Anh image
        FROM Phien_Ban_SP s
        JOIN San_Pham p ON p.Ma_SP = s.Ma_SP
        WHERE s.Trang_Thai = 'Hoạt Động'
            AND p.Trang_Thai = 'Hoạt Động' AND p.Loai_SP IN ('Bán Hàng', 'Cả Hai')"
        . ($productId !== null ? ' AND s.Ma_SP = ?' : '') . ' ORDER BY s.Ma_SKU');
    $truyVan->execute($productId !== null ? [$productId] : []);
    $cacDong = $truyVan->fetchAll();
    if (!$cacDong) return [];
    $cacChiNhanh = array_column(layTonKhoTheoSKU($cacDong[0]['id'], $db), 'Ma_CN');
    $tonTheoSku = [];
    $cacLo = array_chunk(array_column($cacDong, 'id'), 50);
    foreach ($cacChiNhanh as $maCN) {
        foreach ($cacLo as $lo) {
            foreach (layTonKhoNhieuSKU($lo, $maCN, $db) as $ton) {
                $tonTheoSku[$ton['Ma_SKU']][$maCN] = $ton['SL_Kha_Dung'];
            }
        }
    }
    $cacBienThe = [];
    foreach ($cacDong as $dong) {
        $cacBienThe[$dong['product']][] = ['id'=>$dong['id'], 'name'=>$dong['name'], 'price'=>$dong['price'],
            'stock'=>$tonTheoSku[$dong['id']] ?? [], 'image'=>$dong['image']];
    }
    return $cacBienThe;
}

function docDichVuChamSocCongKhai(PDO $db, ?string $branch): array
{
    $truyVan = $db->prepare("
        SELECT d.Ma_DV id, d.Ten_DV name, d.Gia_DV price, d.Thoi_Luong_Phut minutes,
            d.Loai_TC_Tiep_Nhan species, d.Mo_Ta description, dm.Ten_DM_DV group_name
        FROM Dich_Vu d JOIN Danh_Muc_Dich_Vu dm ON dm.Ma_DM_DV = d.Ma_DM_DV
        WHERE d.Trang_Thai = 'Hoạt Động' AND dm.Trang_Thai = 'Hoạt Động' AND EXISTS (
            SELECT 1 FROM Dich_Vu_Chi_Nhanh dc JOIN Chi_Nhanh c ON c.Ma_CN = dc.Ma_CN
            WHERE dc.Ma_DV = d.Ma_DV AND dc.Dang_Mo = 1 AND c.Trang_Thai = 'Hoạt Động'"
            . ($branch === null ? '' : ' AND dc.Ma_CN = ?') . ') ORDER BY d.Ma_DV');
    $truyVan->execute($branch === null ? [] : [$branch]);
    return $truyVan->fetchAll();
}

function docLuuTruCongKhai(PDO $db, ?string $branch): array
{
    $truyVan = $db->prepare("
        SELECT l.Ma_Loai_Phong id, l.Ten_Loai_Phong name, l.Mo_Ta description,
            l.Loai_TC_Tiep_Nhan species, l.Suc_Chua_Toi_Da capacity, l.Can_Nang_Toi_Da_Kg weight,
            g.Ten_Goi package, g.So_Gio hours, g.Don_Gia price
        FROM Loai_Phong l
        LEFT JOIN Bang_Gia_Luu_Tru g ON g.Ma_Loai_Phong = l.Ma_Loai_Phong AND g.Dang_Hoat_Dong = 1
        WHERE EXISTS (
            SELECT 1 FROM Phong p JOIN Chi_Nhanh c ON c.Ma_CN = p.Ma_CN
            WHERE p.Ma_Loai_Phong = l.Ma_Loai_Phong AND p.Trang_Thai <> 'Ngừng Hoạt Động'
                AND c.Trang_Thai = 'Hoạt Động'"
            . ($branch === null ? '' : ' AND p.Ma_CN = ?') . ') ORDER BY l.Ma_Loai_Phong, g.So_Gio');
    $truyVan->execute($branch === null ? [] : [$branch]);
    $cacPhong = [];
    foreach ($truyVan->fetchAll() as $dong) {
        $cacPhong[$dong['id']] ??= [
            'id'=>$dong['id'], 'name'=>$dong['name'], 'description'=>$dong['description'], 'species'=>$dong['species'],
            'capacity'=>$dong['capacity'], 'weight'=>$dong['weight'], 'packages'=>[],
        ];
        if ($dong['hours'] !== null) {
            $cacPhong[$dong['id']]['packages'][] = ['name'=>$dong['package'], 'hours'=>$dong['hours'], 'price'=>$dong['price']];
        }
    }
    return array_values($cacPhong);
}
