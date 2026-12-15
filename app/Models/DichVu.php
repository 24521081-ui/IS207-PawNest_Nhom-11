<?php
declare(strict_types=1);
require_once __DIR__ . '/DanhMucDichVu.php';

function truongDichVu(bool $public = false): string
{
    return 'd.Ma_DV,d.Ma_DM_DV,m.Ten_DM_DV,d.Ten_DV,d.Gia_DV,d.Thoi_Luong_Phut,d.Loai_TC_Tiep_Nhan,d.Mo_Ta'
        . ($public ? '' : ',d.Trang_Thai,m.Trang_Thai AS Danh_Muc_Trang_Thai,d.Ngay_Tao,d.Ngay_Cap_Nhat');
}

function dieuKienDichVu(array $filters, bool $public, array &$params): string
{
    $dieuKienLoc = [];
    if ($public) { $dieuKienLoc[] = "d.Trang_Thai='Hoạt Động' AND m.Trang_Thai='Hoạt Động'"; }
    foreach (['ma_dv'=>'d.Ma_DV','ma_dm_dv'=>'d.Ma_DM_DV','trang_thai'=>'d.Trang_Thai'] as $khoa=>$cot) {
        if (isset($filters[$khoa])) { $dieuKienLoc[] = "$cot=?"; $params[] = $filters[$khoa]; }
    }
    if (isset($filters['loai_tc'])) {
        $dieuKienLoc[] = "d.Loai_TC_Tiep_Nhan IN (?, 'Cả Hai')"; $params[] = $filters['loai_tc'];
    }
    if (isset($filters['keyword'])) {
        $dieuKienLoc[] = "d.Ten_DV LIKE ? ESCAPE '!'";
        $params[] = '%' . str_replace(['!','%','_'], ['!!','!%','!_'], $filters['keyword']) . '%';
    }
    if ($public) {
        $dieuKienLoc[] = "EXISTS (SELECT 1 FROM Dich_Vu_Chi_Nhanh x JOIN Chi_Nhanh c ON c.Ma_CN=x.Ma_CN
            WHERE x.Ma_DV=d.Ma_DV AND x.Dang_Mo=1 AND c.Trang_Thai='Hoạt Động'"
            . (isset($filters['ma_cn']) ? ' AND c.Ma_CN=?' : '') . ')';
        if (isset($filters['ma_cn'])) { $params[] = $filters['ma_cn']; }
    }
    return $dieuKienLoc ? ' WHERE ' . implode(' AND ', $dieuKienLoc) : '';
}

function danhSachDichVu(array $filters = [], bool $public = false, ?PDO $pdo = null): array
{
    $params = [];
    $dieuKienLoc = dieuKienDichVu($filters, $public, $params);
    $cauLenh = ($pdo ?? database())->prepare('SELECT ' . truongDichVu($public)
        . ' FROM Dich_Vu d JOIN Danh_Muc_Dich_Vu m ON m.Ma_DM_DV=d.Ma_DM_DV' . $dieuKienLoc . ' ORDER BY d.Ten_DV,d.Ma_DV');
    $cauLenh->execute($params);
    return $cauLenh->fetchAll(PDO::FETCH_ASSOC);
}

function danhMucDichVuCongKhai(array $filters = [], ?PDO $pdo = null): array
{
    $params = [];
    $dieuKienLoc = dieuKienDichVu($filters, true, $params);
    $cauLenh = ($pdo ?? database())->prepare('SELECT m.Ma_DM_DV,m.Ten_DM_DV,m.Mo_Ta FROM Danh_Muc_Dich_Vu m
        WHERE EXISTS (SELECT 1 FROM Dich_Vu d' . $dieuKienLoc . ' AND d.Ma_DM_DV=m.Ma_DM_DV) ORDER BY m.Ten_DM_DV,m.Ma_DM_DV');
    $cauLenh->execute($params);
    return $cauLenh->fetchAll(PDO::FETCH_ASSOC);
}

function layThongTinDichVu(string $maDV, ?PDO $pdo = null, bool $lock = false): array
{
    $pdo ??= database();
    if ($lock) { chiNhanhYeuCauTransaction($pdo); }
    $cauLenh = $pdo->prepare('SELECT ' . truongDichVu() . ' FROM Dich_Vu d JOIN Danh_Muc_Dich_Vu m ON m.Ma_DM_DV=d.Ma_DM_DV
        WHERE d.Ma_DV=?' . ($lock ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$maDV]);
    $row = $cauLenh->fetch(PDO::FETCH_ASSOC);
    if (!$row) { throw new LoiDichVu('Không tìm thấy dịch vụ.', 404); }
    return $row;
}

function kiemTraDichVuTonTai(string $maDV, ?PDO $pdo = null): bool
{
    $cauLenh = ($pdo ?? database())->prepare('SELECT 1 FROM Dich_Vu WHERE Ma_DV=?');
    $cauLenh->execute([$maDV]); return (bool) $cauLenh->fetchColumn();
}

function layGiaDichVu(string $maDV, ?PDO $pdo = null): string { return layThongTinDichVu($maDV,$pdo)['Gia_DV']; }
function layThoiLuongDichVu(string $maDV, ?PDO $pdo = null): int { return layThongTinDichVu($maDV,$pdo)['Thoi_Luong_Phut']; }

function kiemTraDichVuHoatDong(array $row): bool
{
    return $row['Trang_Thai'] === 'Hoạt Động' && $row['Danh_Muc_Trang_Thai'] === 'Hoạt Động';
}

function kiemTraLoaiThuCungPhuHop(array $row, string $loai): bool
{
    if (!in_array($loai, ['Chó','Mèo'], true)) { throw new LoiDichVu('Loại thú cưng không hợp lệ.',400); }
    return $row['Loai_TC_Tiep_Nhan'] === $loai || $row['Loai_TC_Tiep_Nhan'] === 'Cả Hai';
}

function chiNhanhCungCapDichVu(string $maDV, ?PDO $pdo = null): array
{
    $cauLenh = ($pdo ?? database())->prepare("SELECT c.Ma_CN,c.Ten_CN FROM Chi_Nhanh c
        JOIN Dich_Vu_Chi_Nhanh x ON x.Ma_CN=c.Ma_CN JOIN Dich_Vu d ON d.Ma_DV=x.Ma_DV
        JOIN Danh_Muc_Dich_Vu m ON m.Ma_DM_DV=d.Ma_DM_DV WHERE d.Ma_DV=? AND x.Dang_Mo=1
        AND c.Trang_Thai='Hoạt Động' AND d.Trang_Thai='Hoạt Động' AND m.Trang_Thai='Hoạt Động' ORDER BY c.Ma_CN");
    $cauLenh->execute([$maDV]); return $cauLenh->fetchAll(PDO::FETCH_ASSOC);
}

function kiemTraDichVuTaiChiNhanh(string $maDV, string $maCN, ?PDO $pdo = null): bool
{
    $pdo ??= database();
    layThongTinDichVu($maDV,$pdo); // Mã thiếu khác dịch vụ có thật nhưng không được cung cấp.
    if (chiTietChiNhanh($maCN,$pdo) === null) { throw new LoiDichVu('Không tìm thấy chi nhánh.',404); }
    return danhSachDichVu(['ma_dv'=>$maDV,'ma_cn'=>$maCN],true,$pdo) !== [];
}

function layDichVuTheoChiNhanh(string $maCN, array $filters = [], ?PDO $pdo = null): array
{
    $pdo ??= database();
    if (chiTietChiNhanh($maCN,$pdo)===null) { throw new LoiDichVu('Không tìm thấy chi nhánh.',404); }
    return danhSachDichVu(array_replace($filters,['ma_cn'=>$maCN]),true,$pdo);
}

function layThongTinNhieuDichVu(array $ids, ?string $maCN = null, ?PDO $pdo = null): array
{
    if (!$ids || !array_is_list($ids)) { throw new LoiDichVu('Danh sách mã dịch vụ không hợp lệ.',400); }
    foreach ($ids as $maBanGhi) {
        if (!is_string($maBanGhi) || !mb_check_encoding($maBanGhi,'UTF-8') || trim($maBanGhi)==='' || mb_strlen($maBanGhi,'UTF-8')>20 || preg_match('/[\x00-\x1F\x7F]/',$maBanGhi)) {
            throw new LoiDichVu('Mã dịch vụ không hợp lệ.',400);
        }
    }
    $ids = array_values(array_unique(array_map('trim',$ids)));
    if (count($ids)>50) { throw new LoiDichVu('Tối đa 50 dịch vụ duy nhất.',400); }
    $pdo ??= database();
    if ($maCN !== null && chiTietChiNhanh($maCN,$pdo)===null) { throw new LoiDichVu('Không tìm thấy chi nhánh.',404); }
    $derived = implode(' UNION ALL ',array_fill(0,count($ids),'SELECT ? AS Ma_DV'));
    $canSupply = $maCN === null ? 'NULL' : "EXISTS (SELECT 1 FROM Dich_Vu_Chi_Nhanh x JOIN Chi_Nhanh c ON c.Ma_CN=x.Ma_CN
        WHERE x.Ma_DV=d.Ma_DV AND c.Ma_CN=? AND x.Dang_Mo=1 AND c.Trang_Thai='Hoạt Động'
        AND d.Trang_Thai='Hoạt Động' AND m.Trang_Thai='Hoạt Động')";
    $cauLenh = $pdo->prepare('SELECT ' . truongDichVu() . ','.$canSupply.' AS Du_Dieu_Kien_Cung_Cap
        FROM ('.$derived.') r LEFT JOIN Dich_Vu d ON d.Ma_DV=r.Ma_DV
        LEFT JOIN Danh_Muc_Dich_Vu m ON m.Ma_DM_DV=d.Ma_DM_DV ORDER BY d.Ma_DV');
    $cauLenh->execute($maCN === null ? $ids : [$maCN,...$ids]);
    $ketQua = [];
    foreach ($cauLenh->fetchAll(PDO::FETCH_ASSOC) as $row) {
        if ($row['Ma_DV']===null) { throw new LoiDichVu('Không tìm thấy dịch vụ.',404); }
        $row['Du_Dieu_Kien_Cung_Cap'] = $row['Du_Dieu_Kien_Cung_Cap'] === null ? null : (bool) $row['Du_Dieu_Kien_Cung_Cap'];
        $ketQua[$row['Ma_DV']] = $row;
    }
    return array_values($ketQua);
}

function cauHinhDichVuChiNhanh(string $maCN, ?string $maDV = null, ?PDO $pdo = null): array
{
    $cauLenh = ($pdo ?? database())->prepare('SELECT ' . truongDichVu() . ",c.Ma_CN,c.Trang_Thai AS Chi_Nhanh_Trang_Thai,
        (x.Ma_DV IS NOT NULL) AS Da_Cau_Hinh,COALESCE(x.Dang_Mo,0) AS Dang_Mo,
        (COALESCE(x.Dang_Mo,0)=1 AND c.Trang_Thai='Hoạt Động' AND d.Trang_Thai='Hoạt Động'
        AND m.Trang_Thai='Hoạt Động') AS Du_Dieu_Kien_Cung_Cap
        FROM Dich_Vu d JOIN Danh_Muc_Dich_Vu m ON m.Ma_DM_DV=d.Ma_DM_DV
        JOIN Chi_Nhanh c ON c.Ma_CN=? LEFT JOIN Dich_Vu_Chi_Nhanh x ON x.Ma_CN=c.Ma_CN AND x.Ma_DV=d.Ma_DV"
        . ($maDV === null ? '' : ' WHERE d.Ma_DV=?') . ' ORDER BY d.Ten_DV,d.Ma_DV');
    $cauLenh->execute($maDV === null ? [$maCN] : [$maCN,$maDV]);
    return array_map('dtoCauHinhDichVu',$cauLenh->fetchAll(PDO::FETCH_ASSOC));
}

function dtoCauHinhDichVu(array $row): array
{
    foreach (['Da_Cau_Hinh','Dang_Mo','Du_Dieu_Kien_Cung_Cap'] as $khoa) { $row[$khoa] = (bool) $row[$khoa]; }
    return $row;
}

function cauHinhChiNhanhTheoDichVu(string $maDV, ?PDO $pdo = null): array
{
    $cauLenh = ($pdo ?? database())->prepare("SELECT c.Ma_CN,c.Ten_CN,c.Trang_Thai AS Chi_Nhanh_Trang_Thai,
        (x.Ma_DV IS NOT NULL) AS Da_Cau_Hinh,COALESCE(x.Dang_Mo,0) AS Dang_Mo,
        (COALESCE(x.Dang_Mo,0)=1 AND c.Trang_Thai='Hoạt Động' AND d.Trang_Thai='Hoạt Động'
        AND m.Trang_Thai='Hoạt Động') AS Du_Dieu_Kien_Cung_Cap
        FROM Chi_Nhanh c JOIN Dich_Vu d ON d.Ma_DV=? JOIN Danh_Muc_Dich_Vu m ON m.Ma_DM_DV=d.Ma_DM_DV
        LEFT JOIN Dich_Vu_Chi_Nhanh x ON x.Ma_CN=c.Ma_CN AND x.Ma_DV=d.Ma_DV ORDER BY c.Ma_CN");
    $cauLenh->execute([$maDV]); return array_map('dtoCauHinhDichVu',$cauLenh->fetchAll(PDO::FETCH_ASSOC));
}

function themDichVu(array $input, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);
    kiemTraTrungTenDanhMucHoacDichVu($input['Ten_DV'],$input['Ma_DM_DV'],null,$pdo);
    $maBanGhi = sinhMaDanhMucHoacDichVu(true,$pdo);
    $pdo->prepare('INSERT INTO Dich_Vu (Ma_DV,Ma_DM_DV,Ten_DV,Gia_DV,Thoi_Luong_Phut,Loai_TC_Tiep_Nhan,Mo_Ta) VALUES (?,?,?,?,?,?,?)')
        ->execute([$maBanGhi,$input['Ma_DM_DV'],$input['Ten_DV'],$input['Gia_DV'],$input['Thoi_Luong_Phut'],$input['Loai_TC_Tiep_Nhan'],$input['Mo_Ta'] ?? null]);
    return $maBanGhi;
}

function ghiCauHinhDichVu(string $branch, string $service, bool $open, PDO $pdo): void
{
    chiNhanhYeuCauTransaction($pdo);
    if ($open) {
        $pdo->prepare('INSERT INTO Dich_Vu_Chi_Nhanh (Ma_CN,Ma_DV,Dang_Mo) VALUES (?,?,1) ON DUPLICATE KEY UPDATE Dang_Mo=1')->execute([$branch,$service]);
    } else { $pdo->prepare('UPDATE Dich_Vu_Chi_Nhanh SET Dang_Mo=0 WHERE Ma_CN=? AND Ma_DV=? AND Dang_Mo<>0')->execute([$branch,$service]); }
}
