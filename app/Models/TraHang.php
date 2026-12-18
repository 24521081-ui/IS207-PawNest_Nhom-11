<?php
declare(strict_types=1);

const TRANG_THAI_TRA_HANG = ['Chờ Duyệt','Đã Duyệt','Từ Chối','Đã Nhận Hàng','Hoàn Thành','Đã Hủy'];
const TRUONG_TRA_HANG = 't.Ma_TH,t.Ma_DH,t.Ly_Do,t.Minh_Chung,t.Ma_NV_Duyet,t.Ma_NV_Nhan,t.Trang_Thai,
    t.Ngay_Tao,t.Ngay_Duyet,t.Ngay_Nhan,t.Ly_Do_Tu_Choi,t.Tien_Hoan_Hang,t.Tien_Hoan_Phi_Giao,t.Tong_Tien_Hoan,
    d.Ma_CN';

/** Scope không lấy Ma_KH/Ma_CN/Ma_NV từ request. Nhân viên kho đọc theo chi nhánh. */
function phamViTraHang(array $nguoiDung, array &$thamSo): string
{
    if ($nguoiDung['Ma_VT'] === 'VT01') { $thamSo[] = $nguoiDung['Ma_KH']; return ' AND d.Ma_KH=?'; }
    if ($nguoiDung['Ma_VT'] === 'VT06') return '';
    $thamSo[] = $nguoiDung['Ma_CN'];
    return ' AND d.Ma_CN=?';
}

function timYeuCauTraHang(PDO $pdo, string $maTH, array $nguoiDung): ?array
{
    $thamSo = [$maTH];
    $phamVi = phamViTraHang($nguoiDung, $thamSo);
    $lenh = $pdo->prepare('SELECT ' . TRUONG_TRA_HANG . " FROM Tra_Hang t JOIN Don_Hang d ON d.Ma_DH=t.Ma_DH
        WHERE t.Ma_TH=?" . $phamVi);
    $lenh->execute($thamSo);
    return $lenh->fetch() ?: null;
}

function khoaYeuCauTraHang(PDO $pdo, string $maTH): array
{
    $lenh = $pdo->prepare('SELECT * FROM Tra_Hang WHERE Ma_TH=? FOR UPDATE');
    $lenh->execute([$maTH]);
    return $lenh->fetch() ?: throw new LoiXacThuc('Không tìm thấy yêu cầu trả hàng.', 404);
}

function danhSachYeuCauTraHang(PDO $pdo, array $nguoiDung, array $loc): array
{
    $thamSo = [];
    $sql = 'SELECT ' . TRUONG_TRA_HANG . " FROM Tra_Hang t JOIN Don_Hang d ON d.Ma_DH=t.Ma_DH
        WHERE 1=1" . phamViTraHang($nguoiDung, $thamSo);
    if ($loc['trang_thai'] !== '') { $sql .= ' AND t.Trang_Thai=?'; $thamSo[] = $loc['trang_thai']; }
    if ($loc['tu_khoa'] !== '') {
        $sql .= " AND (t.Ma_TH LIKE ? ESCAPE '!' OR t.Ma_DH LIKE ? ESCAPE '!')";
        $tim = '%' . strtr($loc['tu_khoa'], ['!'=>'!!','%'=>'!%','_'=>'!_']) . '%';
        array_push($thamSo, $tim, $tim);
    }
    $lenh = $pdo->prepare($sql . ' ORDER BY t.Ngay_Tao DESC,t.Ma_TH DESC LIMIT 21 OFFSET ?');
    foreach ($thamSo as $i => $giaTri) $lenh->bindValue($i + 1, $giaTri);
    $lenh->bindValue(count($thamSo) + 1, ($loc['page'] - 1) * 20, PDO::PARAM_INT);
    $lenh->execute();
    $dong = $lenh->fetchAll();
    return ['items'=>array_slice($dong, 0, 20),'has_more'=>count($dong)>20,'page'=>$loc['page']];
}

function cacYeuCauCuaDon(PDO $pdo, string $maDH, bool $khoa = false): array
{
    $lenh = $pdo->prepare('SELECT Ma_TH,Ma_DH,Trang_Thai,Ly_Do,Ngay_Tao FROM Tra_Hang WHERE Ma_DH=?
        ORDER BY Ngay_Tao,Ma_TH' . ($khoa ? ' FOR UPDATE' : ''));
    $lenh->execute([$maDH]);
    return $lenh->fetchAll();
}

function docDongTraHang(PDO $pdo, string $maTH): array
{
    $lenh = $pdo->prepare('SELECT c.Ma_CT_DH,d.Ma_SKU,d.Ten_Hang_Khi_Dat,d.So_Luong,d.Don_Gia_Khi_Dat,d.Tien_Giam_Phan_Bo,
        c.SL_Yeu_Cau,c.SL_Thuc_Nhan,c.SL_Nhap_Lai,c.Ly_Do,c.Ghi_Chu_Kiem_Tra,c.Tien_Hoan
        FROM CT_Tra_Hang c JOIN CT_Don_Hang d ON d.Ma_DH=c.Ma_DH AND d.Ma_CT_DH=c.Ma_CT_DH
        WHERE c.Ma_TH=? ORDER BY d.Ma_SKU');
    $lenh->execute([$maTH]);
    return $lenh->fetchAll();
}

function traHangDuToanDon(PDO $pdo, string $maTH, string $maDH): bool
{
    $lenh = $pdo->prepare('SELECT COUNT(*) AS Tong,SUM(t.Ma_CT_DH IS NOT NULL AND t.SL_Yeu_Cau=d.So_Luong) AS Du
        FROM CT_Don_Hang d LEFT JOIN CT_Tra_Hang t ON t.Ma_DH=d.Ma_DH AND t.Ma_CT_DH=d.Ma_CT_DH AND t.Ma_TH=?
        WHERE d.Ma_DH=?');
    $lenh->execute([$maTH,$maDH]);
    $dong = $lenh->fetch();
    return (int) $dong['Tong'] > 0 && (int) $dong['Tong'] === (int) $dong['Du'];
}

function traHangDaPhatSinh(PDO $pdo, string $maTH): bool
{
    $lenh = $pdo->prepare("SELECT EXISTS(SELECT 1 FROM CT_Tra_Hang WHERE Ma_TH=?
        AND (SL_Thuc_Nhan IS NOT NULL OR SL_Nhap_Lai IS NOT NULL OR Tien_Hoan<>0))
        OR EXISTS(SELECT 1 FROM Bien_Dong_TK WHERE Ma_Chung_Tu_Tham_Chieu=? AND Loai_Bien_Dong='RETURN_IN')
        OR EXISTS(SELECT 1 FROM Thanh_Toan WHERE Ma_TH=?)
        OR EXISTS(SELECT 1 FROM Tra_Hang WHERE Ma_TH=? AND (Ngay_Nhan IS NOT NULL OR Ma_NV_Nhan IS NOT NULL
            OR Tien_Hoan_Hang<>0 OR Tien_Hoan_Phi_Giao<>0))");
    $lenh->execute([$maTH,$maTH,$maTH,$maTH]);
    return (bool) $lenh->fetchColumn();
}

function docMocNhanVaHanTra(PDO $pdo, string $maDH): array
{
    $lenh = $pdo->prepare("SELECT Ngay_Hoan_Thanh,DATE_ADD(Ngay_Hoan_Thanh,INTERVAL 7 DAY) AS Han_Tra_Hang,
        (Ngay_Hoan_Thanh IS NOT NULL AND Ngay_Hoan_Thanh>=Ngay_Tao AND Ngay_Hoan_Thanh<=NOW()
            AND Ngay_Hoan_Thanh>=(SELECT MAX(Thoi_Diem_Phat_Sinh) FROM Bien_Dong_TK
                WHERE Ma_Chung_Tu_Tham_Chieu=Don_Hang.Ma_DH AND Loai_Bien_Dong=IF(Don_Hang.Kenh_Ban='POS','POS_OUT','ORDER_OUT'))) AS Moc_Hop_Le,
        (NOW()<=DATE_ADD(Ngay_Hoan_Thanh,INTERVAL 7 DAY)) AS Trong_Han
        FROM Don_Hang WHERE Ma_DH=?");
    $lenh->execute([$maDH]);
    return $lenh->fetch();
}

function ghiKetQuaXetTraHang(PDO $pdo, string $maTH, string $trangThai, ?string $maNV, ?string $lyDo): void
{
    if ($trangThai === 'Đã Hủy') {
        $pdo->prepare("UPDATE Tra_Hang SET Trang_Thai='Đã Hủy' WHERE Ma_TH=?")->execute([$maTH]);
    } else {
        $pdo->prepare('UPDATE Tra_Hang SET Trang_Thai=?,Ma_NV_Duyet=?,Ngay_Duyet=NOW(),Ly_Do_Tu_Choi=? WHERE Ma_TH=?')
            ->execute([$trangThai,$maNV,$lyDo,$maTH]);
    }
}

function coQuyenDocAnhTraHang(PDO $pdo, array $nguoiDung, string $duongDan): bool
{
    if (!in_array($nguoiDung['Ma_VT'] ?? '', ['VT01','VT04','VT05','VT06'], true)) return false;
    if ($nguoiDung['Ma_VT'] !== 'VT01' && empty($nguoiDung['Ma_NV'])) return false;
    $thamSo = [$duongDan];
    $sql = "SELECT 1 FROM Tra_Hang t JOIN Don_Hang d ON d.Ma_DH=t.Ma_DH
        WHERE t.Minh_Chung=?" . phamViTraHang($nguoiDung, $thamSo) . ' LIMIT 1';
    $lenh = $pdo->prepare($sql);
    $lenh->execute($thamSo);
    return $lenh->fetchColumn() !== false;
}

function luuMinhChungTraHang(PDO $pdo, string $maTH, string $duongDan): void
{
    $pdo->prepare('UPDATE Tra_Hang SET Minh_Chung=? WHERE Ma_TH=?')->execute([$duongDan,$maTH]);
}

function docTaiChinhTraHang(PDO $pdo, string $maDH): array
{
    $lenh = $pdo->prepare('SELECT Ma_TT,Loai_GD,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT,Ma_TT_Goc,Ma_TH,Ghi_Chu
        FROM Thanh_Toan WHERE Ma_DH=? ORDER BY Ngay_Tao,Ma_TT');
    $lenh->execute([$maDH]);
    $cacDong = $lenh->fetchAll();
    foreach ($cacDong as &$dong) {
        $ghiChu = json_decode($dong['Ghi_Chu'] ?? '', true);
        $dong['muc_dich'] = $dong['Loai_GD'] !== 'Hoàn Tiền' ? 'thu-goc' : ($dong['Ma_TH'] !== null ? 'tra-hang' : 'chua-phan-loai');
        if ($dong['Loai_GD'] === 'Hoàn Tiền' && $dong['Ma_TH'] === null
            && ($ghiChu['muc_dich'] ?? null) === 'hoan-phan-du' && ($ghiChu['ma_tt_goc'] ?? null) === $dong['Ma_TT_Goc']) {
            $dong['muc_dich'] = 'hoan-phan-du';
        }
        unset($dong['Ghi_Chu']);
    }
    unset($dong);
    return $cacDong;
}

function docDonTraHang(PDO $pdo, string $maDH, ?string $maKH, bool $khoa): ?array
{
    $lenh = $pdo->prepare('SELECT '.TRUONG_DON_HANG_KHACH.',Ma_KH,Kenh_Ban FROM Don_Hang WHERE Ma_DH=?'
        . ($maKH !== null ? ' AND Ma_KH=?' : '') . ($khoa ? ' FOR UPDATE' : ''));
    $lenh->execute($maKH !== null ? [$maDH,$maKH] : [$maDH]);
    return $lenh->fetch() ?: null;
}

function timDonTraHangKhachLe(PDO $pdo, array $nguoiDung, string $ma, bool $theoPhieu): string
{
    $thamSo = [$ma];
    $dieuKien = 'd.Ma_DH=?';
    if ($theoPhieu) {
        $dieuKien = "(h.Ma_HD=? OR (h.Ma_HD IS NULL AND d.Ma_DH=?))";
        $thamSo[] = $ma;
    }
    $phamVi = phamViTraHang($nguoiDung, $thamSo);
    $lenh = $pdo->prepare("SELECT DISTINCT d.Ma_DH FROM Don_Hang d
        LEFT JOIN Hoa_Don h ON h.Ma_DH=d.Ma_DH AND h.Trang_Thai='Đã Phát Hành'
        WHERE d.Kenh_Ban='POS' AND d.Ma_KH IS NULL AND $dieuKien" . $phamVi);
    $lenh->execute($thamSo);
    $ids = $lenh->fetchAll(PDO::FETCH_COLUMN);
    if (!$ids) throw new LoiXacThuc('Không tìm thấy đơn POS khách lẻ trong phạm vi.', 404);
    if (count($ids) !== 1) throw new LoiXacThuc('Mã phiếu chưa xác định duy nhất đơn gốc.', 409);
    return $ids[0];
}
