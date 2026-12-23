<?php
declare(strict_types=1);
require_once __DIR__ . '/MaDinhDanh.php';
require_once __DIR__ . '/DiaChiKhachHang.php';

function khoaGioHang(PDO $pdo, string $maKH, bool $taoMoi): ?string
{
    $cauLenh = $pdo->prepare("SELECT Ma_GH, Trang_Thai FROM Gio_Hang WHERE Ma_KH = ? FOR UPDATE");
    $cauLenh->execute([$maKH]);
    $gio = $cauLenh->fetch();
    if ($gio) {
        if ($gio['Trang_Thai'] !== 'Hoạt Động') {
            throw new LoiXacThuc('Giỏ hàng đã ngừng hoạt động.', 409);
        }
        return $gio['Ma_GH'];
    }
    if (!$taoMoi) {
        return null;
    }
    $maGH = capMaDinhDanh($pdo,'GH');
    $pdo->prepare('INSERT INTO Gio_Hang (Ma_GH, Ma_KH) VALUES (?, ?)')->execute([$maGH, $maKH]);
    return $maGH;
}

function danhSachDongGioHang(PDO $pdo, string $maKH): array
{
    $cauLenh = $pdo->prepare("SELECT ct.Ma_SKU, ct.Ma_CN, ct.So_Luong, ct.Lan_Cap_Nhat, ct.Han_Luu, ct.Ma_Phien,
            s.Ma_SP, p.Ten_SP, s.Ten_Phan_Loai, s.Gia_Ban, CAST(s.Gia_Ban * ct.So_Luong AS DECIMAL(40,2)) AS Thanh_Tien, COALESCE(s.Duong_Dan_Anh, p.Duong_Dan_Anh) AS Duong_Dan_Anh,
            c.Ten_CN, COALESCE(t.SL_Kha_Dung, CAST(0 AS DECIMAL(16,3))) AS SL_Kha_Dung,
            (s.Trang_Thai = 'Hoạt Động' AND p.Trang_Thai = 'Hoạt Động' AND p.Loai_SP IN ('Bán Hàng','Cả Hai')
             AND c.Trang_Thai = 'Hoạt Động' AND COALESCE(k.Trang_Thai = 'Hoạt Động', 0)) AS Dang_Ban
        FROM Gio_Hang g JOIN CT_Gio_Hang ct USING (Ma_GH)
        JOIN Phien_Ban_SP s ON s.Ma_SKU = ct.Ma_SKU JOIN San_Pham p ON p.Ma_SP = s.Ma_SP
        JOIN Chi_Nhanh c ON c.Ma_CN = ct.Ma_CN LEFT JOIN Kho k ON k.Ma_CN = c.Ma_CN
        LEFT JOIN Ton_Kho t ON t.Ma_Kho = k.Ma_Kho AND t.Ma_SKU = s.Ma_SKU
        WHERE g.Ma_KH = ? AND g.Trang_Thai = 'Hoạt Động' AND ct.Han_Luu > NOW(6)
        ORDER BY ct.Ngay_Them DESC, ct.Ma_SKU, ct.Ma_CN");
    $cauLenh->execute([$maKH]);
    return $cauLenh->fetchAll();
}

function khoaDongGioHang(PDO $pdo, string $maGH, string $maSKU, string $maCN): ?array
{
    $cauLenh = $pdo->prepare('SELECT So_Luong, Ma_Phien FROM CT_Gio_Hang
        WHERE Ma_GH = ? AND Ma_SKU = ? AND Ma_CN = ? AND Han_Luu > NOW(6) FOR UPDATE');
    $cauLenh->execute([$maGH, $maSKU, $maCN]);
    return $cauLenh->fetch() ?: null;
}

function luuDongGioHang(PDO $pdo, string $maGH, string $maSKU, string $maCN, int $soLuong): void
{
    $phienBan = bin2hex(random_bytes(16));
    $cauLenh = $pdo->prepare('INSERT INTO CT_Gio_Hang
        (Ma_GH, Ma_SKU, Ma_CN, So_Luong, Lan_Cap_Nhat, Han_Luu, Ma_Phien)
        VALUES (?, ?, ?, ?, NOW(6), NOW(6) + INTERVAL 48 HOUR, ?) AS moi
        ON DUPLICATE KEY UPDATE Ngay_Them = IF(CT_Gio_Hang.Han_Luu <= NOW(6), NOW(), CT_Gio_Hang.Ngay_Them),
            So_Luong = moi.So_Luong, Lan_Cap_Nhat = moi.Lan_Cap_Nhat, Han_Luu = moi.Han_Luu, Ma_Phien = moi.Ma_Phien');
    $cauLenh->execute([$maGH, $maSKU, $maCN, $soLuong, $phienBan]);
}

function xoaDongGioHang(PDO $pdo, string $maGH, string $maSKU, string $maCN, ?string $phienBan): void
{
    $cauLenh = $pdo->prepare('DELETE FROM CT_Gio_Hang WHERE Ma_GH = ? AND Ma_SKU = ? AND Ma_CN = ? AND Ma_Phien <=> ?');
    $cauLenh->execute([$maGH, $maSKU, $maCN, $phienBan]);
}
