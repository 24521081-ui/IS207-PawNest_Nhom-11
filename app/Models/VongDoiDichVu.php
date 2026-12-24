<?php

declare(strict_types=1);

const NOI_DUNG_PHI_DOI_GIO_GROOMING = 'Phụ phí đổi lịch Grooming';
require_once __DIR__ . '/LuuTruDatLich.php';
require_once __DIR__ . '/PhanCongLeTan.php';
require_once __DIR__ . '/TiepNhanDatLich.php';
require_once __DIR__ . '/NhiemVuLuuTru.php';

function phamViVongDoiDichVu(array $actor, array &$params, string $alias = 'd'): string
{
    if (!in_array($alias, ['d', 'l'], true)) throw new LogicException('Invalid internal alias');
    return match ($actor['Ma_VT']) {
        'VT01' => ($actor['Ma_KH'] ?? null) ? (function () use (&$params, $actor, $alias) {
            $params[] = $actor['Ma_KH'];
            return "$alias.Ma_KH=?";
        })() : throw new LoiXacThuc('Thiếu hồ sơ khách hàng.', 403),
        'VT02', 'VT05' => ($actor['Ma_CN'] ?? null) ? (function () use (&$params, $actor, $alias) {
            $params[] = $actor['Ma_CN'];
            return "$alias.Ma_CN=?";
        })() : throw new LoiXacThuc('Thiếu phạm vi chi nhánh.', 403),
        'VT03' => ($actor['Ma_CN'] ?? null) && ($actor['Ma_NV'] ?? null) ? (function () use (&$params, $actor, $alias) {
            array_push($params, $actor['Ma_CN'], $actor['Ma_NV'], $actor['Ma_NV']);
            return "$alias.Ma_CN=? AND (EXISTS(SELECT 1 FROM CT_Dat_DV s JOIN PC_DV pc ON pc.Ma_CT_DV=s.Ma_CT_DV WHERE s.Ma_DL=$alias.Ma_DL AND pc.Ma_NV_Thuc_Hien=?) OR EXISTS(SELECT 1 FROM CT_Dat_Phong r JOIN PC_Luu_Tru pc ON pc.Ma_CT_DP=r.Ma_CT_DP WHERE r.Ma_DL=$alias.Ma_DL AND pc.Ma_NV_Thuc_Hien=?))";
        })() : throw new LoiXacThuc('Thiếu hồ sơ chăm sóc.', 403),
        'VT06' => '1=1',
        default => throw new LoiXacThuc('Không có quyền quản lý dịch vụ.', 403)
    };
}

function tongHopTienDichVu(array $header, string $extras, string $paid, ?array $invoice): array
{
    $c = static fn($s) => (int)str_replace('.', '', (string)$s);
    $net = max(0, $c($header['Tong_Tien']) - $c($header['Giam_Gia']) + $c($extras));
    if ($invoice && $invoice['Trang_Thai'] === 'Đã Phát Hành') $net = $c($invoice['Tong_Tien']);
    return ['Truoc_Giam' => $header['Tong_Tien'], 'Giam_Gia' => $header['Giam_Gia'], 'Phu_Thu' => $extras, 'Sau_Giam' => tienBookingTuDonVi($net), 'Da_Thanh_Toan' => $paid, 'Con_Lai' => tienBookingTuDonVi(max(0, $net - $c($paid)))];
}

function dieuKienNhomLichDichVu(string $group): string
{
    $expired = "(d.Trang_Thai='Chờ Duyệt' AND d.Han_Thanh_Toan IS NOT NULL AND d.Han_Thanh_Toan<=NOW() AND (d.Tien_Coc_Yeu_Cau<=0 OR COALESCE((SELECT SUM(t.So_Tien) FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Loai_GD='Đặt Cọc' AND t.Trang_Thai='Thành Công'),0)<d.Tien_Coc_Yeu_Cau))";
    return match ($group) {
        'sap-toi' => "(d.Trang_Thai IN ('Chờ Duyệt','Đã Xác Nhận') AND NOT $expired)",
        'dang-thuc-hien' => "d.Trang_Thai='Đang Thực Hiện'",
        'hoan-thanh' => "d.Trang_Thai='Hoàn Thành'",
        'da-huy' => "(d.Trang_Thai IN ('Đã Hủy','Từ Chối') OR $expired)",
        'cho-duyet' => "(d.Trang_Thai='Chờ Duyệt' AND d.Tien_Coc_Yeu_Cau>0 AND COALESCE((SELECT SUM(t.So_Tien) FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Loai_GD='Đặt Cọc' AND t.Trang_Thai='Thành Công'),0)>=d.Tien_Coc_Yeu_Cau)",
        'co-voucher' => "d.Ma_Voucher IS NOT NULL AND d.Trang_Thai NOT IN ('Đã Hủy','Từ Chối') AND NOT $expired",
        'den-hom-nay' => "d.Trang_Thai='Đã Xác Nhận' AND DATE(COALESCE((SELECT MIN(r.Nhan_Phong_Du_Kien) FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL),(SELECT MIN(s.Bat_Dau_Du_Kien) FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL)))=CURDATE()",
        'tra-hom-nay' => "d.Trang_Thai='Đang Thực Hiện' AND DATE(COALESCE((SELECT MAX(r.Tra_Phong_Du_Kien) FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL),(SELECT MAX(s.Ket_Thuc_Du_Kien) FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL)))=CURDATE()",
        'dang-lam' => "d.Trang_Thai='Đang Thực Hiện' AND (EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL AND r.Trang_Thai='Đang Lưu Trú') OR EXISTS(SELECT 1 FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL AND s.Trang_Thai='Đang Thực Hiện'))",
        'sap-tra' => "(d.Trang_Thai='Đang Thực Hiện' AND EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL AND r.Trang_Thai='Đang Lưu Trú' AND r.Tra_Phong_Du_Kien<=DATE_ADD(NOW(),INTERVAL 1 DAY)))",
        'cho-tiep-nhan' => "d.Trang_Thai='Đã Xác Nhận'",
        'doi-soat' => "EXISTS(SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Trang_Thai IN ('Chưa Rõ','Thanh Toán Muộn'))",
        'da-thu' => "EXISTS(SELECT 1 FROM Hoa_Don h WHERE h.Ma_DL=d.Ma_DL AND h.Trang_Thai='Đã Phát Hành' AND h.Tong_Tien<=COALESCE((SELECT SUM(IF(t.Loai_GD='Hoàn Tiền',-t.So_Tien,t.So_Tien)) FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Trang_Thai='Thành Công' AND t.Loai_GD IN ('Đặt Cọc','Thanh Toán','Hoàn Tiền')),0))",
        'cho-thanh-toan' => "(d.Trang_Thai='Đang Thực Hiện' AND EXISTS(SELECT 1 FROM Hoa_Don h WHERE h.Ma_DL=d.Ma_DL AND h.Trang_Thai='Đã Phát Hành' AND h.Tong_Tien>COALESCE((SELECT SUM(IF(t.Loai_GD='Hoàn Tiền',-t.So_Tien,t.So_Tien)) FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Trang_Thai='Thành Công' AND t.Loai_GD IN ('Đặt Cọc','Thanh Toán','Hoàn Tiền')),0)))",
        'da-phan-cong' => "(d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện') AND (EXISTS(SELECT 1 FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL AND s.Trang_Thai='Đã Giữ Chỗ') OR EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú'))) AND NOT " . dieuKienNhomLichDichVu('cho-phan-cong') . " AND (EXISTS(SELECT 1 FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) WHERE s.Ma_DL=d.Ma_DL) OR EXISTS(SELECT 1 FROM PC_Luu_Tru p JOIN CT_Dat_Phong r USING(Ma_CT_DP) WHERE r.Ma_DL=d.Ma_DL)))",
        'cho-phan-cong' => "(d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện') AND (EXISTS(SELECT 1 FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL AND s.Trang_Thai='Đã Giữ Chỗ' AND NOT EXISTS(SELECT 1 FROM PC_DV p WHERE p.Ma_CT_DV=s.Ma_CT_DV)) OR EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND NOT EXISTS(SELECT 1 FROM PC_Luu_Tru p WHERE p.Ma_CT_DP=r.Ma_CT_DP))))",
        default => '1=1'
    };
}

function nguonCongViecChamSoc(): string
{
    return "SELECT s.Ma_DL,s.Ma_CT_DV Ma_CT,s.Trang_Thai,s.Bat_Dau_Du_Kien Bat_Dau,s.Ket_Thuc_Du_Kien Ket_Thuc,pc.Ma_NV_Thuc_Hien Ma_NV,'spa' Loai FROM CT_Dat_DV s JOIN PC_DV pc USING(Ma_CT_DV)
        UNION ALL SELECT r.Ma_DL,r.Ma_CT_DP,r.Trang_Thai,r.Nhan_Phong_Du_Kien,r.Tra_Phong_Du_Kien,pc.Ma_NV_Thuc_Hien,'luu-tru' FROM CT_Dat_Phong r JOIN PC_Luu_Tru pc USING(Ma_CT_DP)";
}

function dieuKienCongViecChamSoc(string $group): string
{
    return match ($group) {
        'hom-nay' => "w.Trang_Thai<>'Đã Hủy' AND w.Bat_Dau<DATE_ADD(CURDATE(),INTERVAL 1 DAY) AND w.Ket_Thuc>=CURDATE()",
        'sap-toi' => "w.Trang_Thai='Đã Giữ Chỗ' AND w.Bat_Dau>=CURDATE()+INTERVAL 1 DAY",
        'qua-han' => "w.Trang_Thai IN ('Đã Giữ Chỗ','Đang Thực Hiện','Đang Lưu Trú') AND w.Ket_Thuc<=NOW()",
        'chua-bat-dau' => "w.Trang_Thai='Đã Giữ Chỗ'",
        'dang-lam' => "w.Trang_Thai IN ('Đang Thực Hiện','Đang Lưu Trú')",
        'sap-den-han' => "w.Trang_Thai IN ('Đang Thực Hiện','Đang Lưu Trú') AND w.Ket_Thuc<=DATE_ADD(NOW(),INTERVAL 1 DAY)",
        'da-xong' => "w.Trang_Thai='Hoàn Thành'",
        default => '1=1'
    };
}

function mocLichHenLeTan(PDO $pdo, string $id, ?array $arrival, ?string $handover, ?array $times=null): array
{
    $times ??= truyVanDichVu($pdo, "SELECT MIN(Tu) Gio_Giao,MAX(Den) Gio_Nhan FROM (
        SELECT Bat_Dau_Du_Kien Tu,Ket_Thuc_Du_Kien Den FROM CT_Dat_DV WHERE Ma_DL=? AND Trang_Thai<>'Đã Hủy'
        UNION ALL SELECT Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien FROM CT_Dat_Phong WHERE Ma_DL=? AND Trang_Thai<>'Đã Hủy') lich", [$id, $id])->fetch();
    $times['Gio_Giao'] = $arrival['Gio_Hen'] ?? $times['Gio_Giao'];
    $times['Su_Kien_Le_Tan'] = [];
    foreach (['receive' => [$times['Gio_Giao'], $arrival['Thoi_Diem'] ?? null], 'handover' => [$times['Gio_Nhan'], $handover]] as $type => [$planned, $actual]) {
        if ($planned) $times['Su_Kien_Le_Tan'][] = ['Ma_Su_Kien' => $id . ':' . $type, 'Loai' => $type, 'Du_Kien' => $planned, 'Thuc_Te' => $actual];
    }
    return $times;
}

function danhSachVongDoiDichVu(PDO $pdo, array $actor, array $filter): array
{
    $params = [];
    $where = [phamViVongDoiDichVu($actor, $params)];
    if (!empty($filter['nhom'])) $where[] = dieuKienNhomLichDichVu($filter['nhom']);
    if ($actor['Ma_VT'] === 'VT03') {
        $workCondition = dieuKienCongViecChamSoc($filter['viec'] ?? '');
        $workSource = nguonCongViecChamSoc();
        $workParams = [$actor['Ma_NV']];
        if (!empty($filter['loai'])) {
            $workCondition = "($workCondition) AND w.Loai=?";
            $workParams[] = $filter['loai'];
        }
        $where[] = "EXISTS(SELECT 1 FROM ($workSource) w WHERE w.Ma_DL=d.Ma_DL AND w.Ma_NV=? AND $workCondition)";
        array_push($params, ...$workParams);
    } elseif (!empty($filter['loai'])) {
        $where[] = $filter['loai'] === 'ket-hop' ? 'EXISTS(SELECT 1 FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL) AND EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL)' : ($filter['loai'] === 'spa' ? 'EXISTS(SELECT 1 FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL)' : 'EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL)');
    }
    foreach (['trang_thai' => 'Trang_Thai', 'ma_cn' => 'Ma_CN'] as $key => $column) if (isset($filter[$key]) && $filter[$key] !== '') {
        $where[] = "d.$column=?";
        $params[] = $filter[$key];
    }
    if (!empty($filter['q'])) {
        $needle = '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $filter['q']) . '%';
        $groom = "EXISTS(SELECT 1 FROM CT_Dat_DV s " . ($actor['Ma_VT'] === 'VT03' ? "JOIN PC_DV pc USING(Ma_CT_DV) " : "") . "WHERE s.Ma_DL=d.Ma_DL AND s.Ma_TC=t.Ma_TC" . ($actor['Ma_VT'] === 'VT03' ? " AND pc.Ma_NV_Thuc_Hien=?" : "") . ")";
        $room = "EXISTS(SELECT 1 FROM CT_Dat_Phong r JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP) " . ($actor['Ma_VT'] === 'VT03' ? "JOIN PC_Luu_Tru pc USING(Ma_CT_DP) " : "") . "WHERE r.Ma_DL=d.Ma_DL AND x.Ma_TC=t.Ma_TC" . ($actor['Ma_VT'] === 'VT03' ? " AND pc.Ma_NV_Thuc_Hien=?" : "") . ")";
        $search = "d.Ma_DL LIKE ? ESCAPE '!' OR EXISTS(SELECT 1 FROM Thu_Cung t WHERE t.Ma_KH=d.Ma_KH AND (t.Ten_TC LIKE ? ESCAPE '!' OR t.Ma_TC LIKE ? ESCAPE '!') AND ($groom OR $room))";
        array_push($params, $needle, $needle, $needle);
        if ($actor['Ma_VT'] === 'VT03') array_push($params, $actor['Ma_NV'], $actor['Ma_NV']);
        if (in_array($actor['Ma_VT'], ['VT02', 'VT05', 'VT06'], true)) {
            $search .= " OR EXISTS(SELECT 1 FROM Khach_Hang k WHERE k.Ma_KH=d.Ma_KH AND (k.Ho_Ten LIKE ? ESCAPE '!' OR k.SDT LIKE ? ESCAPE '!'))";
            array_push($params, $needle, $needle);
        }
        $where[] = "($search)";
    }
    $dateType = $filter['ngay'] ?? 'tao';
    $range = [];
    foreach (['tu_ngay' => '>=', 'den_ngay' => '<='] as $key => $op) if (isset($filter[$key])) {
        $column = match ($dateType) {
            'giao-dich' => 'COALESCE(t.Thoi_Diem_TT,t.Ngay_Tao)',
            'dich-vu' => $key === 'tu_ngay' ? 'x.b' : 'x.a',
            default => 'd.Ngay_Tao'
        };
        $range[] = "DATE($column)$op?";
        $params[] = $filter[$key];
    }
    if ($range) {
        $when = implode(' AND ', $range);
        $where[] = match ($dateType) {
            'giao-dich' => "EXISTS(SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND $when)",
            'dich-vu' => "EXISTS(SELECT 1 FROM (SELECT Ma_DL,Bat_Dau_Du_Kien a,Ket_Thuc_Du_Kien b FROM CT_Dat_DV UNION ALL SELECT Ma_DL,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien FROM CT_Dat_Phong) x WHERE x.Ma_DL=d.Ma_DL AND $when)",
            default => $when
        };
    }
    $condition = implode(' AND ', $where);
    $q = $pdo->prepare("SELECT COUNT(*) FROM Dat_Lich d WHERE $condition");
    $q->execute($params);
    $count = (int)$q->fetchColumn();
    $page = $filter['page'];
    $limit = $filter['page_size'];
    $offset = ($page - 1) * $limit;
    $q = $pdo->prepare("SELECT d.Ma_DL,d.Ma_KH,d.Ma_CN,n.Ten_CN,d.Trang_Thai,d.Ngay_Tao,d.Ngay_Cap_Nhat,d.Tong_Tien,d.Giam_Gia,d.Ma_Voucher,d.Tien_Coc_Yeu_Cau,d.Han_Thanh_Toan,
        (NOT EXISTS(SELECT 1 FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL AND s.Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy')) AND NOT EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL AND r.Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy'))) Da_Xong,
        EXISTS(SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Trang_Thai IN ('Chưa Rõ','Thanh Toán Muộn')) Can_Doi_Soat,
        EXISTS(SELECT 1 FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL AND s.Trang_Thai='Đang Thực Hiện') Dang_Grooming,
        EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL AND r.Trang_Thai='Đang Lưu Trú') Dang_Luu_Tru,
        (SELECT COUNT(*) FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL AND s.Trang_Thai<>'Đã Hủy') So_Dich_Vu,(SELECT COUNT(*) FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL AND r.Trang_Thai<>'Đã Hủy') So_Phong,
        (SELECT MIN(Ket_Thuc_Du_Kien) FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL AND s.Trang_Thai IN ('Đã Giữ Chỗ','Đang Thực Hiện')) Han_Grooming,
        (SELECT MIN(Tra_Phong_Du_Kien) FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL AND r.Trang_Thai='Đang Lưu Trú' AND r.Tra_Phong_Thuc_Te IS NULL) Han_Tra_Phong,
        COALESCE((SELECT SUM(IF(t.Loai_GD='Hoàn Tiền',-t.So_Tien,t.So_Tien)) FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL
          AND ((t.Loai_GD='Hoàn Tiền' AND t.Trang_Thai IN ('Thành Công','Đã Hoàn Tiền'))
              OR (t.Loai_GD IN ('Đặt Cọc','Thanh Toán') AND t.Trang_Thai='Thành Công'))),0) Da_Thanh_Toan,
        COALESCE((SELECT SUM(p.So_Tien) FROM Phu_Thu_Dat_Lich p WHERE p.Ma_DL=d.Ma_DL AND p.Trang_Thai='Đã Xác Nhận'),0) Phu_Thu
        FROM Dat_Lich d JOIN Chi_Nhanh n ON n.Ma_CN=d.Ma_CN WHERE $condition ORDER BY d.Ngay_Tao DESC,d.Ma_DL DESC LIMIT $limit OFFSET $offset");
    $q->execute($params);
    $items = $q->fetchAll(PDO::FETCH_ASSOC);
    // Đọc theo tập mã đã kiểm tra quyền và phân trang, tránh quét toàn bộ Thu_Cung cho từng lịch.
    $ids=array_column($items,'Ma_DL');
    $marks=implode(',',array_fill(0,count($ids),'?'));
    $pets=$info=$times=[];
    if ($ids) {
        $lines="SELECT s.Ma_DL,s.Ma_TC,s.Bat_Dau_Du_Kien a,s.Ket_Thuc_Du_Kien b,0 phong
            FROM CT_Dat_DV s JOIN Dat_Lich d USING(Ma_DL)
            WHERE s.Ma_DL IN ($marks) AND (d.Trang_Thai IN ('Đã Hủy','Từ Chối') OR s.Trang_Thai<>'Đã Hủy')
            UNION ALL
            SELECT r.Ma_DL,x.Ma_TC,r.Nhan_Phong_Du_Kien,r.Tra_Phong_Du_Kien,1
            FROM CT_Dat_Phong r JOIN Dat_Lich d USING(Ma_DL) LEFT JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP)
            WHERE r.Ma_DL IN ($marks) AND (d.Trang_Thai IN ('Đã Hủy','Từ Chối') OR r.Trang_Thai<>'Đã Hủy')";
        $q=truyVanDichVu($pdo,"SELECT l.*,t.Ten_TC,t.Loai FROM ($lines) l LEFT JOIN Thu_Cung t USING(Ma_TC)
            ORDER BY l.Ma_DL,l.Ma_TC",[...$ids,...$ids]);
        foreach ($q as $line) {
            $id=$line['Ma_DL'];
            if ($line['Ma_TC']!==null) $pets[$id][$line['Ma_TC']]=array_intersect_key($line,array_flip(['Ma_TC','Ten_TC','Loai']));
            $times[$id]['start']=min($times[$id]['start']??$line['a'],$line['a']);
            $times[$id]['end']=max($times[$id]['end']??$line['b'],$line['b']);
            if ($line['phong']) $times[$id]['room']=max($times[$id]['room']??$line['b'],$line['b']);
        }
        $q=truyVanDichVu($pdo,"SELECT d.Ma_DL,d.Gio_Hen_Tiep_Nhan,d.Thoi_Diem_Tiep_Nhan,d.Thoi_Diem_Ban_Giao,
            d.Ly_Do_Huy,d.Han_Thanh_Toan>NOW() con_han,k.Ho_Ten,k.SDT,
            h.Ma_HD,h.Tong_Tien,h.Giam_Gia,h.Trang_Thai,
            COALESCE((SELECT SUM(t.So_Tien) FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL
                AND t.Loai_GD='Đặt Cọc' AND t.Trang_Thai='Thành Công'),0.00) coc,
            (EXISTS(SELECT 1 FROM CT_Dat_DV s LEFT JOIN PC_DV pc USING(Ma_CT_DV) WHERE s.Ma_DL=d.Ma_DL
                AND s.Trang_Thai='Đã Giữ Chỗ' AND pc.Ma_PC_DV IS NULL)
             OR EXISTS(SELECT 1 FROM CT_Dat_Phong r LEFT JOIN PC_Luu_Tru pc USING(Ma_CT_DP) WHERE r.Ma_DL=d.Ma_DL
                AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND pc.Ma_CT_DP IS NULL)) thieu,
            (SELECT COUNT(*) FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) WHERE s.Ma_DL=d.Ma_DL)
            +(SELECT COUNT(*) FROM PC_Luu_Tru p JOIN CT_Dat_Phong r USING(Ma_CT_DP) WHERE r.Ma_DL=d.Ma_DL) so_pc
            FROM Dat_Lich d JOIN Khach_Hang k USING(Ma_KH) LEFT JOIN Hoa_Don h USING(Ma_DL)
            WHERE d.Ma_DL IN ($marks)",$ids);
        foreach ($q as $record) $info[$record['Ma_DL']]=$record;
        if ($actor['Ma_VT']==='VT05') {
            $q=truyVanDichVu($pdo,"SELECT s.Ma_DL,p.Ma_NV_Thuc_Hien FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV)
                WHERE s.Ma_DL IN ($marks) AND s.Trang_Thai<>'Đã Hủy' AND p.Trang_Thai<>'Đã Hủy'
                UNION ALL SELECT r.Ma_DL,p.Ma_NV_Thuc_Hien FROM PC_Luu_Tru p JOIN CT_Dat_Phong r USING(Ma_CT_DP)
                WHERE r.Ma_DL IN ($marks) AND r.Trang_Thai<>'Đã Hủy'",[...$ids,...$ids]);
            foreach ($q as $pc) $info[$pc['Ma_DL']]['phu_trach'][]=$pc['Ma_NV_Thuc_Hien'];
        }
    }
    foreach ($items as &$row) {
        $id=$row['Ma_DL'];
        $meta=$info[$id];
        $rooms=(int)$row['So_Phong'];
        $groom=(int)$row['So_Dich_Vu'];
        $row['Hinh_Thuc']=$rooms && $groom?'ket-hop':($rooms?'luu-tru':($groom?'spa':'chua-xac-dinh'));
        $history=in_array($row['Trang_Thai'],['Đã Hủy','Từ Chối'],true);
        $row['Thu_Cung']=array_values($pets[$id]??[]);
        $clock=['Gio_Giao'=>$times[$id]['start']??null,'Gio_Nhan'=>$times[$id]['end']??null];
        if ($actor['Ma_VT']!=='VT02' || $history) {
            $row+=$clock;
            $row['Gio_Nhan']=$times[$id]['room']??$clock['Gio_Nhan'];
        }
        $arrival=null;
        if ($meta['Thoi_Diem_Tiep_Nhan']) {
            $arrival=['Gio_Hen'=>$meta['Gio_Hen_Tiep_Nhan'],'Thoi_Diem'=>$meta['Thoi_Diem_Tiep_Nhan']];
            $row['Gio_Giao']=$arrival['Gio_Hen'];
            $row['Gio_Tiep_Nhan_Thuc_Te']=$arrival['Thoi_Diem'];
        }
        if (in_array($actor['Ma_VT'],['VT01','VT02','VT05'],true) && $row['Trang_Thai']==='Hoàn Thành') {
            $row['Gio_Ban_Giao_Thuc_Te']=$meta['Thoi_Diem_Ban_Giao'];
        }
        if ($actor['Ma_VT']==='VT02') {
            if ($history) $row['Su_Kien_Le_Tan']=[];
            else $row=array_replace($row,mocLichHenLeTan($pdo,$id,$arrival,$meta['Thoi_Diem_Ban_Giao'],$clock));
        }
        $invoice=$meta['Ma_HD']?array_intersect_key($meta,array_flip(['Ma_HD','Tong_Tien','Giam_Gia','Trang_Thai'])):null;
        $row['Hoa_Don']=$invoice;
        $row['Chi_Phi']=tongHopTienDichVu($row,$row['Phu_Thu'],$row['Da_Thanh_Toan'],$invoice);
        $row['Da_Coc']=$meta['coc'];
        $paid=$row['Tien_Coc_Yeu_Cau']>0 && $meta['coc']>=$row['Tien_Coc_Yeu_Cau'];
        $row['Trang_Thai_Giu']=match(true) {
            $row['Han_Thanh_Toan']===null && $row['Trang_Thai']==='Chờ Duyệt'=>null,
            $row['Trang_Thai']==='Đã Hủy'=>$meta['Ly_Do_Huy']==='Hết hạn giữ chỗ'?'HET_HAN':'DA_HUY',
            $paid=>'DA_DAT_COC', (bool)$meta['con_han']=>'DANG_GIU',default=>'HET_HAN'
        };
        if (in_array($actor['Ma_VT'],['VT02','VT05','VT06'],true)) {
            $row['Khach_Hang']=['Ho_Ten'=>$meta['Ho_Ten'],'SDT'=>$meta['SDT']];
            $row['Can_Phan_Cong']=(bool)$meta['thieu'];
            $row['So_Phan_Cong']=(int)$meta['so_pc'];
            if ($actor['Ma_VT']==='VT05') $row['NV_Phu_Trach']=$meta['phu_trach']??[];
        }
        if ($actor['Ma_VT']==='VT01' && $row['Trang_Thai']==='Đã Xác Nhận') {
            $row['Da_Phan_Cong']=(int)$meta['so_pc']===$rooms+$groom;
        }
        unset($row['Ma_KH']);
    }
    unset($row);
    if ($actor['Ma_VT'] === 'VT03') foreach ($items as &$item) {
        $detail = chiTietVongDoiDichVu($pdo, $actor, $item['Ma_DL']);
        $pets = [];
        $q = $pdo->prepare("SELECT w.Ma_CT FROM ($workSource) w WHERE w.Ma_DL=? AND w.Ma_NV=? AND $workCondition");
        $q->execute([$item['Ma_DL'], ...$workParams]);
        $allowed = $q->fetchAll(PDO::FETCH_COLUMN);
        $detail['Chi_Tiet'] = array_values(array_filter($detail['Chi_Tiet'], static fn($s) => in_array($s['Ma_CT_DV'], $allowed, true)));
        $detail['Phong'] = array_values(array_filter($detail['Phong'], static fn($r) => in_array($r['Ma_CT_DP'], $allowed, true)));
        foreach ($detail['Chi_Tiet'] as $s) $pets[$s['Ma_TC']] = array_intersect_key($s, array_flip(['Ma_TC', 'Ten_TC', 'Loai']));
        foreach ($detail['Phong'] as $r) foreach ($r['Thu_Cung'] as $p) $pets[$p['Ma_TC']] = array_intersect_key($p, array_flip(['Ma_TC', 'Ten_TC', 'Loai']));
        $item = array_intersect_key($item, array_flip(['Ma_DL', 'Ma_CN', 'Ten_CN', 'Trang_Thai', 'Ngay_Tao', 'Hinh_Thuc', 'Gio_Giao', 'Gio_Nhan']));
        $item['Thu_Cung'] = array_values($pets);
        $item['Cong_Viec'] = [];
        foreach ($detail['Chi_Tiet'] as $s) $item['Cong_Viec'][] = ['Loai' => 'Grooming', 'Ten' => $s['Ten_DV'], 'Thu_Cung' => $s['Ten_TC'], 'Tu' => $s['Bat_Dau_Du_Kien'], 'Den' => $s['Ket_Thuc_Du_Kien'], 'Trang_Thai' => $s['Trang_Thai']];
        foreach ($detail['Phong'] as $r) $item['Cong_Viec'][] = ['Loai' => 'Lưu trú', 'Ten' => $r['Ten_Phong'], 'Thu_Cung' => implode(', ', array_column($r['Thu_Cung'], 'Ten_TC')), 'Tu' => $r['Nhan_Phong_Du_Kien'], 'Den' => $r['Tra_Phong_Du_Kien'], 'Trang_Thai' => $r['Trang_Thai']];
        $item['Gio_Giao'] = min(array_column($item['Cong_Viec'], 'Tu'));
        $item['Gio_Nhan'] = max(array_column($item['Cong_Viec'], 'Den'));
        $item['Hinh_Thuc'] = $detail['Chi_Tiet'] && $detail['Phong'] ? 'ket-hop' : ($detail['Chi_Tiet'] ? 'spa' : 'luu-tru');
    }
    unset($item);
    $totals = null;
    if ($dateType === 'giao-dich' && in_array($actor['Ma_VT'], ['VT02', 'VT05', 'VT06'], true)) {
        $period = $range ? ' AND ' . $when : '';
        $q = $pdo->prepare("SELECT COALESCE(SUM(IF(t.Loai_GD='Đặt Cọc',t.So_Tien,0)),0) Coc,COALESCE(SUM(IF(t.Loai_GD='Thanh Toán',t.So_Tien,0)),0) Con_Lai,COALESCE(SUM(IF(t.Loai_GD='Hoàn Tiền',t.So_Tien,0)),0) Hoan FROM Thanh_Toan t JOIN Dat_Lich d USING(Ma_DL) WHERE $condition AND (t.Trang_Thai='Thành Công' OR (t.Loai_GD='Hoàn Tiền' AND t.Trang_Thai='Đã Hoàn Tiền')) $period");
        $q->execute(array_merge($params, $range ? array_slice($params, -count($range)) : []));
        $totals = $q->fetch(PDO::FETCH_ASSOC);
    }
    return ['Tong_Giao_Dich' => $totals, 'items' => $items, 'pagination' => ['page' => $page, 'page_size' => $limit, 'total' => $count, 'total_pages' => (int)ceil($count / $limit)]];
}

function hoatDongLeTan(PDO $pdo, string $chiNhanh): array
{
    $reception = coNguonTiepNhanDatLich($pdo) ? "UNION ALL
        SELECT t.Ma_DL,'tiep-nhan',t.Thoi_Diem_Tiep_Nhan,t.Ma_DL,NULL FROM Dat_Lich t JOIN lich USING(Ma_DL) WHERE t.Thoi_Diem_Tiep_Nhan IS NOT NULL" : '';
    $cleaning = coNguonCaLam($pdo) ? "UNION ALL
        SELECT r.Ma_DL, 'hoan-thanh-ve-sinh', v.Ket_Thuc_Thuc_Te, v.Ma_CT_DP,
            DATE(COALESCE(v.Bat_Dau_Du_Kien,v.Bat_Dau_Thuc_Te,v.Ngay_Tao))
        FROM Cong_Viec_Ve_Sinh v JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN lich USING(Ma_DL)" : '';
    return truyVanDichVu(
        $pdo,
        "WITH lich AS (
        SELECT Ma_DL, Ngay_Tao, Ngay_Cap_Nhat, Trang_Thai FROM Dat_Lich WHERE Ma_CN=?
    ), hoat_dong AS (
        SELECT Ma_DL, 'lich-moi' Loai, Ngay_Tao Thoi_Diem, Ma_DL Ma_Nguon, NULL Ngay_Cong_Viec FROM lich
        UNION ALL
        SELECT Ma_DL, 'ban-giao', Ngay_Cap_Nhat, Ma_DL, NULL FROM lich WHERE Trang_Thai='Hoàn Thành'
        UNION ALL
        SELECT t.Ma_DL, IF(t.Loai_GD='Đặt Cọc','dat-coc','thanh-toan'), t.Thoi_Diem_TT, t.Ma_TT, NULL
        FROM Thanh_Toan t JOIN lich USING(Ma_DL)
        WHERE t.Trang_Thai='Thành Công' AND t.Loai_GD IN ('Đặt Cọc','Thanh Toán')
        UNION ALL
        SELECT r.Ma_DL, 'nhan-phong', r.Nhan_Phong_Thuc_Te, r.Ma_CT_DP, NULL FROM CT_Dat_Phong r JOIN lich USING(Ma_DL)
        UNION ALL
        SELECT r.Ma_DL, 'tra-phong', r.Tra_Phong_Thuc_Te, r.Ma_CT_DP, NULL FROM CT_Dat_Phong r JOIN lich USING(Ma_DL)
        UNION ALL
        SELECT s.Ma_DL, 'bat-dau-grooming', p.Bat_Dau_Thuc_Te, s.Ma_CT_DV, DATE(s.Bat_Dau_Du_Kien)
        FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) JOIN lich USING(Ma_DL)
        WHERE p.Trang_Thai<>'Đã Hủy'
        UNION ALL
        SELECT s.Ma_DL, 'hoan-thanh-grooming', p.Ket_Thuc_Thuc_Te, s.Ma_CT_DV, DATE(s.Bat_Dau_Du_Kien)
        FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) JOIN lich USING(Ma_DL)
        WHERE p.Trang_Thai='Hoàn Thành'
        $cleaning
        $reception
    )
    SELECT Ma_DL, Loai, Thoi_Diem, Ma_Nguon, Ngay_Cong_Viec FROM hoat_dong
    WHERE Thoi_Diem<=NOW() ORDER BY Thoi_Diem DESC, Ma_DL DESC, Loai, Ma_Nguon LIMIT 8",
        [$chiNhanh]
    )->fetchAll(PDO::FETCH_ASSOC);
}

function chiTietVongDoiDichVu(PDO $pdo, array $actor, string $id): array
{
    $params = [$id];
    $scope = phamViVongDoiDichVu($actor, $params);
    $q = $pdo->prepare("SELECT d.*,n.Ten_CN FROM Dat_Lich d JOIN Chi_Nhanh n ON n.Ma_CN=d.Ma_CN WHERE d.Ma_DL=? AND $scope");
    $q->execute($params);
    $header = $q->fetch(PDO::FETCH_ASSOC);
    if (!$header) throw new LoiXacThuc('Không tìm thấy lịch đặt trong phạm vi của bạn.', 404);
    if (str_starts_with((string)$header['Ghi_Chu'], 'SERVICE_LIFECYCLE_SAMPLE ') || in_array($header['Ghi_Chu'], ['Đặt lịch Grooming', 'Đặt phòng lưu trú', 'Đặt lịch Grooming kết hợp lưu trú'], true)) $header['Ghi_Chu'] = null;
    $data = layYeuCauLuuTruDaTao($id, $header['Ma_KH'], $pdo);
    $data['Dat_Lich'] = $header;
    if ($actor['Ma_VT'] === 'VT02') {
        $data['Khach_Hang'] = truyVanDichVu($pdo, 'SELECT Ho_Ten, SDT FROM Khach_Hang WHERE Ma_KH=?', [$header['Ma_KH']])->fetch(PDO::FETCH_ASSOC) ?: null;
    }
    $careNote = $actor['Ma_VT'] === 'VT03' ? 'pc.Ghi_Chu,' : '';
    $q = $pdo->prepare("SELECT pc.Ma_PC_DV,pc.Ma_CT_DV,pc.Ma_NV_Thuc_Hien,t.Ho_Ten,pc.Trang_Thai,pc.Bat_Dau_Thuc_Te,pc.Ket_Thuc_Thuc_Te,pc.Thoi_Diem_Giao,$careNote IF(n.Ma_CN<=>?,0,1) OR n.Trang_Thai<>'Đang Làm Việc' OR t.Ma_VT<>'VT03' OR t.Trang_Thai<>'Hoạt Động' Can_Phan_Cong_Lai FROM PC_DV pc JOIN CT_Dat_DV s ON s.Ma_CT_DV=pc.Ma_CT_DV JOIN Nhan_Vien n ON n.Ma_NV=pc.Ma_NV_Thuc_Hien JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK WHERE s.Ma_DL=?");
    $q->execute([$header['Ma_CN'], $id]);
    $data['Phan_Cong'] = $q->fetchAll(PDO::FETCH_ASSOC);
    $journalStaff = $actor['Ma_VT'] === 'VT02' ? ',tk.Ho_Ten Ho_Ten_Nhan_Vien' : '';
    $journalJoin = $journalStaff ? ' LEFT JOIN Nhan_Vien nv ON nv.Ma_NV=k.Ma_NV LEFT JOIN Tai_Khoan tk ON tk.Ma_TK=nv.Ma_TK' : '';
    $q = $pdo->prepare("SELECT k.Ma_NK,k.Ma_CT_DP,k.Ma_TC,t.Ten_TC,k.Noi_Dung,k.Duong_Dan_Anh,k.Thoi_Diem,k.Loai_Hoat_Dong$journalStaff
        FROM Nhat_Ky_Luu_Tru k JOIN CT_Dat_Phong r ON r.Ma_CT_DP=k.Ma_CT_DP
        JOIN Thu_Cung t ON t.Ma_TC=k.Ma_TC $journalJoin WHERE r.Ma_DL=? AND k.Thoi_Diem IS NOT NULL ORDER BY k.Thoi_Diem,k.Ma_NK");
    $q->execute([$id]);
    $data['Nhat_Ky'] = $q->fetchAll(PDO::FETCH_ASSOC);
    $q = $pdo->prepare('SELECT Ma_PT,Ma_CT_DP,Ma_CT_DV,Loai_Phu_Thu,Noi_Dung,So_Tien,Trang_Thai,Ngay_Tao,Ngay_Phan_Hoi FROM Phu_Thu_Dat_Lich WHERE Ma_DL=? ORDER BY Ngay_Tao,Ma_PT');
    $q->execute([$id]);
    $data['Phu_Thu'] = $q->fetchAll(PDO::FETCH_ASSOC);
    $q = $pdo->prepare('SELECT Ma_HD,Ngay_Lap,Tong_Tien,Giam_Gia,Trang_Thai FROM Hoa_Don WHERE Ma_DL=?');
    $q->execute([$id]);
    $invoice = $q->fetch(PDO::FETCH_ASSOC) ?: null;
    if ($invoice) {
        $q = $pdo->prepare('SELECT Ten_Khoan_Thu,So_Luong,Don_Gia,Thanh_Tien,Loai_Khoan_Thu,Don_Vi_Tinh FROM CTHD WHERE Ma_HD=? ORDER BY Ma_CTHD');
        $q->execute([$invoice['Ma_HD']]);
        $invoice['Chi_Tiet'] = $q->fetchAll(PDO::FETCH_ASSOC);
    }
    $data['Hoa_Don'] = $invoice;
    $receipt = layDatCocDatLich($id, $header['Ma_KH'], $pdo);
    $data['Trang_Thai_Giu'] = $header['Han_Thanh_Toan'] === null && $header['Trang_Thai'] === 'Chờ Duyệt' ? null : $receipt['Trang_Thai_Giu'];
    $data['Gio_Server'] = $receipt['Dat_Lich']['Gio_Server'];
    $data['Giay_Con_Lai'] = $receipt['Dat_Lich']['Giay_Con_Lai'];
    $q = $pdo->prepare('SELECT Ma_TT,Loai_GD,Phuong_Thuc_TT,So_Tien,Trang_Thai,Cong_Thanh_Toan,Thoi_Diem_TT,Ngay_Tao FROM Thanh_Toan WHERE Ma_DL=? ORDER BY Ngay_Tao,Ma_TT');
    $q->execute([$id]);
    $payments = $q->fetchAll(PDO::FETCH_ASSOC);
    $paid = 0;
    foreach ($payments as $payment) {
        $amount = (int)str_replace('.', '', $payment['So_Tien']);
        if ($payment['Loai_GD'] === 'Hoàn Tiền' && in_array($payment['Trang_Thai'], ['Thành Công', 'Đã Hoàn Tiền'], true)) $paid -= $amount;
        elseif (in_array($payment['Loai_GD'], ['Đặt Cọc', 'Thanh Toán'], true) && $payment['Trang_Thai'] === 'Thành Công') $paid += $amount;
    }
    $data['Thanh_Toan'] = $payments;
    $extras = 0;
    $rescheduleFees = 0;
    foreach ($data['Phu_Thu'] as $extra) {
        if ($extra['Trang_Thai'] !== 'Đã Xác Nhận') continue;
        $amount = (int)str_replace('.', '', $extra['So_Tien']);
        $extras += $amount;
        if ($extra['Loai_Phu_Thu'] === 'Khác' && $extra['Noi_Dung'] === NOI_DUNG_PHI_DOI_GIO_GROOMING) $rescheduleFees += $amount;
    }
    $data['Chi_Phi'] = tongHopTienDichVu($header, tienBookingTuDonVi($extras), tienBookingTuDonVi($paid), $invoice);
    if (in_array($actor['Ma_VT'], ['VT02', 'VT05', 'VT06'], true)) $data['Phi_Doi_Gio_Grooming'] = tienBookingTuDonVi($rescheduleFees);
    $q = $pdo->prepare("SELECT pc.Ma_CT_DP,pc.Ma_NV_Thuc_Hien,pc.Thoi_Diem_Giao,t.Ho_Ten,IF(n.Ma_CN<=>?,0,1) OR n.Trang_Thai<>'Đang Làm Việc' OR t.Ma_VT<>'VT03' OR t.Trang_Thai<>'Hoạt Động' Can_Phan_Cong_Lai FROM PC_Luu_Tru pc JOIN CT_Dat_Phong r ON r.Ma_CT_DP=pc.Ma_CT_DP JOIN Nhan_Vien n ON n.Ma_NV=pc.Ma_NV_Thuc_Hien JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK WHERE r.Ma_DL=?");
    $q->execute([$header['Ma_CN'], $id]);
    $data['Phan_Cong_Luu_Tru'] = $q->fetchAll(PDO::FETCH_ASSOC);
    if ($actor['Ma_VT'] === 'VT03') {
        $data['Ho_Tro_Nhiem_Vu_Luu_Tru'] = hoTroNhiemVuLuuTru($pdo);
        $data['Nhiem_Vu_Luu_Tru'] = $data['Ho_Tro_Nhiem_Vu_Luu_Tru'] ? docNhiemVuLuuTru($pdo, $actor, $id) : [];
        $owned = array_column(array_filter($data['Phan_Cong'], static fn($p) => $p['Ma_NV_Thuc_Hien'] === $actor['Ma_NV']), 'Ma_CT_DV');
        $data['Chi_Tiet'] = array_values(array_filter($data['Chi_Tiet'], static fn($s) => in_array($s['Ma_CT_DV'], $owned, true)));
        foreach ($data['Chi_Tiet'] as &$s) unset($s['Don_Gia_Khi_Dat']);
        unset($s);
        $data['Phan_Cong'] = array_values(array_filter($data['Phan_Cong'], static fn($p) => $p['Ma_NV_Thuc_Hien'] === $actor['Ma_NV']));
        $data['Phan_Cong_Luu_Tru'] = array_values(array_filter($data['Phan_Cong_Luu_Tru'], static fn($p) => $p['Ma_NV_Thuc_Hien'] === $actor['Ma_NV']));
        $rooms = array_column($data['Phan_Cong_Luu_Tru'], 'Ma_CT_DP');
        $data['Phong'] = array_values(array_filter($data['Phong'], static fn($r) => in_array($r['Ma_CT_DP'], $rooms, true)));
        foreach ($data['Phong'] as &$r) $r = array_intersect_key($r, array_flip(['Ma_CT_DP', 'Ma_Phong', 'Ten_Phong', 'Ten_Loai_Phong', 'Trang_Thai', 'Nhan_Phong_Du_Kien', 'Tra_Phong_Du_Kien', 'Nhan_Phong_Thuc_Te', 'Tra_Phong_Thuc_Te', 'Thu_Cung']));
        unset($r);
        $data['Nhat_Ky'] = array_values(array_filter($data['Nhat_Ky'], static fn($j) => in_array($j['Ma_CT_DP'], $rooms, true)));
        unset($data['Chi_Phi'], $data['Hoa_Don'], $data['Thanh_Toan'], $data['Phu_Thu']);
        $data['Dat_Lich'] = array_intersect_key($header, array_flip(['Ma_DL', 'Ma_CN', 'Ten_CN', 'Trang_Thai', 'Ghi_Chu']));
    }
    if ($actor['Ma_VT'] === 'VT03') {
        // Định mức chỉ đọc cho chi tiết được giao, theo loài và cân nặng hiện hành.
        foreach ($data['Chi_Tiet'] as &$s) {
            $q = $pdo->prepare("SELECT m.Ma_SKU,m.Luong_Tieu_Hao,m.Can_Nang_Tu,m.Can_Nang_Den,m.Ghi_Chu,p.Ten_SP FROM Dinh_Muc_Vat_Tu_DV m JOIN Phien_Ban_SP v USING(Ma_SKU) JOIN San_Pham p USING(Ma_SP) WHERE m.Ma_DV=? AND m.Loai_TC=? AND ?>=m.Can_Nang_Tu AND ?<m.Can_Nang_Den ORDER BY m.Ma_SKU");
            $q->execute([$s['Ma_DV'], $s['Loai'], $s['Can_Nang_Kg'], $s['Can_Nang_Kg']]);
            $s['Dinh_Muc'] = $q->fetchAll(PDO::FETCH_ASSOC);
        }
        unset($s);
    }
    if (in_array($actor['Ma_VT'], ['VT02', 'VT03', 'VT05', 'VT06'], true)) {
        $ids = array_unique(array_merge(array_column($data['Chi_Tiet'], 'Ma_TC'), ...array_map(static fn($r) => array_column($r['Thu_Cung'], 'Ma_TC'), $data['Phong'])));
        $data['Ho_So_Thu_Cung'] = [];
        if ($ids) {
            $marks = implode(',', array_fill(0, count($ids), '?'));
            $q = $pdo->prepare("SELECT Ma_TC,Ten_TC,Loai,Giong,Can_Nang_Kg,Ghi_Chu_Suc_Khoe FROM Thu_Cung WHERE Ma_TC IN ($marks)");
            $q->execute(array_values($ids));
            $data['Ho_So_Thu_Cung'] = $q->fetchAll(PDO::FETCH_ASSOC);
        }
    }
    if (in_array($actor['Ma_VT'], ['VT02', 'VT05'], true)) {
        $data['Tiep_Nhan'] = coNguonTiepNhanDatLich($pdo)
            ? (truyVanDichVu($pdo, 'SELECT Gio_Hen_Tiep_Nhan Gio_Hen,Thoi_Diem_Tiep_Nhan Thoi_Diem FROM Dat_Lich WHERE Ma_DL=? AND Thoi_Diem_Tiep_Nhan IS NOT NULL', [$id])->fetch() ?: null)
            : null;
        $data['Ban_Giao'] = coNguonBanGiaoDatLich($pdo)
            ? (truyVanDichVu($pdo, 'SELECT Thoi_Diem_Ban_Giao Thoi_Diem FROM Dat_Lich WHERE Ma_DL=? AND Thoi_Diem_Ban_Giao IS NOT NULL', [$id])->fetch() ?: null)
            : null;
        if ($actor['Ma_VT'] === 'VT02') {
            $data += mocLichHenLeTan($pdo, $id, $data['Tiep_Nhan'], $data['Ban_Giao']['Thoi_Diem'] ?? null);
            if (in_array($header['Trang_Thai'], ['Đã Hủy', 'Từ Chối'], true)) $data['Su_Kien_Le_Tan'] = [];
        } else {
            $data['Ly_Do_Chan_Tiep_Nhan_Mot_Phan'] = $header['Trang_Thai'] === 'Đã Xác Nhận' ? lyDoChanTiepNhanMotPhan($pdo, $data) : null;
        }
    }
    if ($actor['Ma_VT'] === 'VT01') {
        $data['Dat_Lich'] = array_intersect_key($header, array_flip(['Ma_DL', 'Ma_CN', 'Ten_CN', 'Trang_Thai', 'Ghi_Chu', 'Ngay_Tao', 'Tong_Tien', 'Giam_Gia', 'Ma_Voucher', 'Tien_Coc_Yeu_Cau', 'Han_Thanh_Toan']));
        $data['Dat_Lich']['Da_Phan_Cong'] = count($data['Phan_Cong']) + count($data['Phan_Cong_Luu_Tru']) === count($data['Phong']) + count($data['Chi_Tiet']);
        foreach ($data['Phan_Cong'] as &$p) $p = array_intersect_key($p, array_flip(['Ma_CT_DV', 'Trang_Thai', 'Bat_Dau_Thuc_Te', 'Ket_Thuc_Thuc_Te']));
        unset($p);
        unset($data['Phan_Cong_Luu_Tru']);
    }
    return $data;
}

function nhanSuDichVu(PDO $pdo, string $branch, array $services): array
{
    $q = $pdo->prepare("SELECT n.Ma_NV,t.Ho_Ten,
        (SELECT COUNT(*) FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) WHERE p.Ma_NV_Thuc_Hien=n.Ma_NV AND DATE(s.Bat_Dau_Du_Kien)=CURDATE() AND s.Trang_Thai<>'Đã Hủy')+
        (SELECT COUNT(*) FROM PC_Luu_Tru p JOIN CT_Dat_Phong r USING(Ma_CT_DP) WHERE p.Ma_NV_Thuc_Hien=n.Ma_NV AND r.Trang_Thai<>'Đã Hủy' AND r.Nhan_Phong_Du_Kien<CURDATE()+INTERVAL 1 DAY AND r.Tra_Phong_Du_Kien>=CURDATE()) Viec_Hom_Nay,
        (SELECT COUNT(*) FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) WHERE p.Ma_NV_Thuc_Hien=n.Ma_NV AND s.Trang_Thai IN ('Đã Giữ Chỗ','Đang Thực Hiện')) Grooming_Mo,
        (SELECT COUNT(DISTINCT r.Ma_CT_DP) FROM PC_Luu_Tru p JOIN CT_Dat_Phong r USING(Ma_CT_DP) WHERE p.Ma_NV_Thuc_Hien=n.Ma_NV AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú')) Phong_Mo,
        (SELECT COUNT(*) FROM PC_Luu_Tru p JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP) WHERE p.Ma_NV_Thuc_Hien=n.Ma_NV AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú')) So_Thu
        FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK) WHERE n.Ma_CN=? AND n.Trang_Thai='Đang Làm Việc' AND t.Ma_VT='VT03' AND t.Trang_Thai='Hoạt Động' ORDER BY t.Ho_Ten,n.Ma_NV");
    $q->execute([$branch]);
    $team = $q->fetchAll(PDO::FETCH_ASSOC);
    $busy = [];
    if ($services) {
        $q = $pdo->prepare("SELECT s.Ma_CT_DV,p.Ma_NV_Thuc_Hien FROM CT_Dat_DV s JOIN CT_Dat_DV b ON b.Ma_CT_DV<>s.Ma_CT_DV AND b.Bat_Dau_Du_Kien<s.Ket_Thuc_Du_Kien AND b.Ket_Thuc_Du_Kien>s.Bat_Dau_Du_Kien
            JOIN PC_DV p ON p.Ma_CT_DV=b.Ma_CT_DV JOIN Dat_Lich d ON d.Ma_DL=b.Ma_DL
            WHERE s.Ma_CT_DV IN (" . implode(',', array_fill(0, count($services), '?')) . ") AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện') AND p.Trang_Thai IN ('Đã Phân Công','Đang Thực Hiện')");
        $q->execute(array_column($services, 'Ma_CT_DV'));
        foreach ($q->fetchAll(PDO::FETCH_ASSOC) as $row) $busy[$row['Ma_NV_Thuc_Hien']][] = $row['Ma_CT_DV'];
    }
    $capacity = max(0, count($team) - chinhSachGrooming()['nhan_vien_luu_tru']);
    foreach ($team as &$member) {
        $member['Trung_Gio'] = $busy[$member['Ma_NV']] ?? [];
        $member['Cong_Suat_Grooming'] = $capacity;
    }
    return $team;
}
