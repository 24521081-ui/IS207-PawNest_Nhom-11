<?php
declare(strict_types=1);

/** Caller owns the existing booking transaction and employee locks. */
function docCaChamSoc(PDO $pdo, string $maNV, string $maCN, string $ngay): array
{
    $q = $pdo->prepare('SELECT CONCAT(Ngay,\' \',Bat_Dau) Bat_Dau,CONCAT(Ngay,\' \',Ket_Thuc) Ket_Thuc FROM Ca_Lam WHERE Ma_NV=? AND Ma_CN=? AND Ngay=?');
    $q->execute([$maNV, $maCN, $ngay]);
    $ca = $q->fetch(PDO::FETCH_ASSOC);
    if (!$ca) throw new LoiXacThuc('Nhân viên chưa được phân ca trong ngày tại chi nhánh.', 409);
    return $ca;
}

function kiemTraTrongCaChamSoc(PDO $pdo, string $maNV, string $maCN, string $tu, string $den): void
{
    $ngay = substr($tu, 0, 10);
    $ca = docCaChamSoc($pdo, $maNV, $maCN, $ngay);
    if ($den < $tu || substr($den, 0, 10) !== $ngay || $tu < $ngay.' 08:00:00' || $den > $ngay.' 20:00:00'
        || $tu < $ca['Bat_Dau'] || $den > $ca['Ket_Thuc']) {
        throw new LoiXacThuc('Công việc phải bắt đầu và kết thúc trong ca nhân viên, trong giờ 08:00–20:00.', 409);
    }
}

/** A room reservation itself is not a continuous employee task. */
function docLichNhanVienChamSoc(PDO $pdo, string $maNV, string $ngay): array
{
    $q = $pdo->prepare("SELECT CONCAT('spa:',s.Ma_CT_DV) Ma_Viec,s.Bat_Dau_Du_Kien,s.Ket_Thuc_Du_Kien,
        p.Bat_Dau_Thuc_Te,p.Ket_Thuc_Thuc_Te FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) JOIN Dat_Lich d USING(Ma_DL)
        WHERE p.Ma_NV_Thuc_Hien=? AND s.Trang_Thai<>'Đã Hủy' AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành')
        AND (DATE(s.Bat_Dau_Du_Kien)=? OR DATE(p.Bat_Dau_Thuc_Te)=? OR (p.Bat_Dau_Thuc_Te IS NOT NULL AND p.Ket_Thuc_Thuc_Te IS NULL))");
    $q->execute([$maNV, $ngay, $ngay]);
    $rows = $q->fetchAll(PDO::FETCH_ASSOC);
    if (hoTroNhiemVuLuuTru($pdo)) {
        $q = $pdo->prepare("SELECT CONCAT('luu-tru:',v.Ma_NVLT) Ma_Viec,v.Bat_Dau_Du_Kien,v.Ket_Thuc_Du_Kien,
            v.Bat_Dau_Thuc_Te,v.Thoi_Diem Ket_Thuc_Thuc_Te FROM Nhat_Ky_Luu_Tru v JOIN PC_Luu_Tru p USING(Ma_CT_DP)
            JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN Dat_Lich d ON d.Ma_DL=r.Ma_DL
            WHERE COALESCE(v.Ma_NV,p.Ma_NV_Thuc_Hien)=? AND v.Loai_Ban_Ghi='Nhiệm Vụ' AND v.Trang_Thai<>'Đã Hủy' AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành')
            AND (DATE(v.Bat_Dau_Du_Kien)=? OR DATE(v.Bat_Dau_Thuc_Te)=? OR (v.Bat_Dau_Thuc_Te IS NOT NULL AND v.Thoi_Diem IS NULL))");
        $q->execute([$maNV, $ngay, $ngay]);
        $rows = array_merge($rows, $q->fetchAll(PDO::FETCH_ASSOC));
    }
    $cleaning = $pdo->prepare("SELECT CONCAT('cleaning:',Ma_CT_DP) Ma_Viec,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,
        Bat_Dau_Thuc_Te,Ket_Thuc_Thuc_Te FROM Cong_Viec_Ve_Sinh WHERE Ma_NV=? AND DATE(Bat_Dau_Du_Kien)=?");
    $cleaning->execute([$maNV,$ngay]);
    return array_merge($rows,$cleaning->fetchAll(PDO::FETCH_ASSOC));
}

/** Half-open intervals permit adjacent tasks. Exclusions are the entire proposed batch. */
function kiemTraLichChamSoc(PDO $pdo, string $maNV, string $maCN, string $tu, string $den, array $boQua = [], bool $thucTe = false): void
{
    kiemTraTrongCaChamSoc($pdo, $maNV, $maCN, $tu, $den);
    foreach (docLichNhanVienChamSoc($pdo, $maNV, substr($tu, 0, 10)) as $viec) {
        if (in_array($viec['Ma_Viec'], $boQua, true)) continue;
        $trung = $tu < $viec['Ket_Thuc_Du_Kien'] && $den > $viec['Bat_Dau_Du_Kien'];
        if ($thucTe && $viec['Bat_Dau_Thuc_Te']) {
            $trung = $trung || (!$viec['Ket_Thuc_Thuc_Te'])
                || ($tu < $viec['Ket_Thuc_Thuc_Te'] && $den > $viec['Bat_Dau_Thuc_Te']);
        }
        if ($trung) throw new LoiXacThuc('Nhân viên có công việc chăm sóc hoặc Grooming trùng lịch.', 409);
    }
}
