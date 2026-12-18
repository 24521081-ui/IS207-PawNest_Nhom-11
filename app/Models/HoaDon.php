<?php
declare(strict_types=1);

/** Phạm vi đọc F53, khác quyền tiếp nhận/hủy và không mở quyền ghi. */
function phamViPhieuBanHang(array $nguoiDung, array &$thamSo): string
{
    if ($nguoiDung['Ma_VT'] === 'VT01') {
        $thamSo[] = $nguoiDung['Ma_KH'];
        return ' AND d.Ma_KH=?';
    }
    if ($nguoiDung['Ma_VT'] === 'VT06') return '';
    $thamSo[] = $nguoiDung['Ma_CN'];
    return ' AND d.Ma_CN=?';
}

function docDonPhieuBanHang(PDO $pdo, string $maDH, array $nguoiDung): array
{
    $thamSo = [$maDH];
    $phamVi = phamViPhieuBanHang($nguoiDung, $thamSo);
    $lenh = $pdo->prepare('SELECT ' . implode(',', array_map(static fn(string $cot): string => 'd.' . trim($cot),
        explode(',', TRUONG_DON_HANG_KHACH))) . ',d.Kenh_Ban,d.Ma_KH,
        (d.Tien_Hang=(SELECT COALESCE(SUM(c.So_Luong*c.Don_Gia_Khi_Dat),0) FROM CT_Don_Hang c WHERE c.Ma_DH=d.Ma_DH)
            AND d.Giam_Tien_Hang>=0 AND d.Giam_Tien_Hang<=d.Tien_Hang
            AND d.Giam_Phi_Giao>=0 AND d.Giam_Phi_Giao<=d.Phi_Giao AND d.Tong_Tien>0
            AND NOT EXISTS(SELECT 1 FROM CT_Don_Hang c WHERE c.Ma_DH=d.Ma_DH
                AND (c.So_Luong=0 OR c.Don_Gia_Khi_Dat<0 OR TRIM(c.Ten_Hang_Khi_Dat)=\'\'))) AS Khop_So_Tien
        FROM Don_Hang d WHERE d.Ma_DH=?' . $phamVi);
    $lenh->execute($thamSo);
    return $lenh->fetch() ?: throw new LoiXacThuc('Không tìm thấy đơn trong phạm vi.', 404);
}

function danhSachDonPhieuBanHang(PDO $pdo, array $nguoiDung, array $loc): array
{
    $thamSo = [];
    $sql = 'SELECT d.Ma_DH,d.Ma_CN,d.Kenh_Ban,d.Trang_Thai,d.Ngay_Tao,d.Ngay_Hoan_Thanh,d.Tong_Tien
        FROM Don_Hang d WHERE 1=1' . phamViPhieuBanHang($nguoiDung, $thamSo);
    foreach (['ma_cn'=>'Ma_CN','kenh_ban'=>'Kenh_Ban'] as $khoa => $cot) {
        if ($loc[$khoa] !== '') { $sql .= ' AND d.' . $cot . '=?'; $thamSo[] = $loc[$khoa]; }
    }
    if ($loc['tu_khoa'] !== '') {
        $sql .= " AND d.Ma_DH LIKE ? ESCAPE '!'";
        $thamSo[] = '%' . strtr($loc['tu_khoa'], ['!'=>'!!','%'=>'!%','_'=>'!_']) . '%';
    }
    if ($loc['tu_ngay'] !== '') { $sql .= ' AND d.Ngay_Tao>=?'; $thamSo[] = $loc['tu_ngay']; }
    if ($loc['den_ngay'] !== '') { $sql .= ' AND d.Ngay_Tao<DATE_ADD(?, INTERVAL 1 DAY)'; $thamSo[] = $loc['den_ngay']; }
    $lenh = $pdo->prepare($sql . ' ORDER BY d.Ngay_Tao DESC,d.Ma_DH DESC LIMIT 21 OFFSET ?');
    foreach ($thamSo as $i => $giaTri) $lenh->bindValue($i + 1, $giaTri);
    $lenh->bindValue(count($thamSo) + 1, ($loc['page'] - 1) * 20, PDO::PARAM_INT);
    $lenh->execute();
    $cacDong = $lenh->fetchAll();
    return ['items'=>array_slice($cacDong, 0, 20),'page'=>$loc['page'],'has_more'=>count($cacDong)>20];
}

function docDongPhieuBanHang(PDO $pdo, string $maDH): array
{
    $lenh = $pdo->prepare('SELECT Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat,
        CAST(So_Luong*Don_Gia_Khi_Dat AS DECIMAL(25,2)) AS Thanh_Tien
        FROM CT_Don_Hang WHERE Ma_DH=? ORDER BY Ma_CT_DH');
    $lenh->execute([$maDH]);
    return $lenh->fetchAll();
}

/** Thông tin chi nhánh hiện tại, không giả làm snapshot tại ngày bán. */
function docChiNhanhPhieuBanHang(PDO $pdo, string $maCN): array
{
    $lenh = $pdo->prepare('SELECT Ma_CN,Ten_CN,Dia_Chi,Phuong_Xa,Tinh_Thanh,SDT,Email,NOW() AS Thoi_Diem_Doc
        FROM Chi_Nhanh WHERE Ma_CN=?');
    $lenh->execute([$maCN]);
    return $lenh->fetch();
}

function docHoaDonDaLuu(PDO $pdo, string $maDH): ?array
{
    $lenh = $pdo->prepare("SELECT Ma_HD,Ngay_Lap,Tong_Tien,Giam_Gia FROM Hoa_Don WHERE Ma_DH=? AND Trang_Thai='Đã Phát Hành'");
    $lenh->execute([$maDH]);
    return $lenh->fetch() ?: null;
}

/** Chỉ dùng nội bộ Service. Không chuyển nguyên bản các trường đối soát ra DTO. */
function docTaiChinhPhieuBanHang(PDO $pdo, string $maDH): array
{
    $lenh = $pdo->prepare("SELECT t.Ma_TT,t.Ma_DH,t.Loai_GD,t.Phuong_Thuc_TT,t.So_Tien,t.Trang_Thai,t.Thoi_Diem_TT,
        t.Cong_Thanh_Toan,t.Ma_Tham_Chieu_GD,t.Ma_TT_Goc,t.Ma_TH,t.Request_Key,t.Ghi_Chu,
        (t.Thoi_Diem_TT IS NOT NULL AND t.Thoi_Diem_TT<=NOW()) AS Co_Moc_Xac_Nhan,
        (g.Ma_DH=t.Ma_DH AND g.Loai_GD='Thanh Toán' AND g.Trang_Thai='Thành Công'
            AND r.Ma_DH=t.Ma_DH AND t.Phuong_Thuc_TT=g.Phuong_Thuc_TT
            AND t.So_Tien>0 AND t.Trang_Thai IN ('Cần Hoàn Tiền','Đã Hoàn Tiền')
            AND (t.Trang_Thai<>'Đã Hoàn Tiền' OR (t.Thoi_Diem_TT IS NOT NULL AND t.Thoi_Diem_TT<=NOW()))) AS Nguon_Tra_Hop_Le
        FROM Thanh_Toan t LEFT JOIN Thanh_Toan g ON g.Ma_TT=t.Ma_TT_Goc
        LEFT JOIN Tra_Hang r ON r.Ma_TH=t.Ma_TH WHERE t.Ma_DH=? ORDER BY t.Ngay_Tao,t.Ma_TT");
    $lenh->execute([$maDH]);
    return $lenh->fetchAll();
}

function tongHoanPhieuBanHang(PDO $pdo, string $maDH): array
{
    $lenh = $pdo->prepare("SELECT
        CAST(COALESCE(SUM(IF(Trang_Thai='Đã Hoàn Tiền',So_Tien,0)),0) AS DECIMAL(25,2)) AS Da_Hoan,
        CAST(COALESCE(SUM(IF(Trang_Thai='Cần Hoàn Tiền',So_Tien,0)),0) AS DECIMAL(25,2)) AS Cho_Hoan,
        (COALESCE(SUM(IF(Ma_TH IS NOT NULL,So_Tien,0)),0)<=(SELECT Tong_Tien FROM Don_Hang WHERE Ma_DH=?)) AS Trong_Gioi_Han_Tra
        FROM Thanh_Toan WHERE Ma_DH=? AND Loai_GD='Hoàn Tiền'");
    $lenh->execute([$maDH,$maDH]);
    return $lenh->fetch();
}
