<?php
declare(strict_types=1);
require_once __DIR__ . '/PhanCaChamSoc.php';

function coNguonCaLam(PDO $pdo): bool
{
    return (int)$pdo->query("SELECT COUNT(*) FROM information_schema.TABLES
        WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('Ca_Lam','Cong_Viec_Ve_Sinh')")->fetchColumn() === 2;
}

function duLieuPhanCongLeTan(PDO $pdo, string $branch, string $day): array
{
    $staff = truyVanDichVu($pdo, "SELECT n.Ma_NV, t.Ho_Ten, t.SDT FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
        WHERE n.Ma_CN=? AND n.Trang_Thai='Đang Làm Việc' AND t.Ma_VT='VT03' AND t.Trang_Thai='Hoạt Động'
        ORDER BY t.Ho_Ten, n.Ma_NV", [$branch])->fetchAll();
    $enabled = coNguonCaLam($pdo);
    $shifts = $enabled ? truyVanDichVu($pdo, 'SELECT * FROM Ca_Lam WHERE Ma_CN=? AND Ngay=?', [$branch,$day])->fetchAll() : [];
    $activeBooking = dieuKienLichHieuLucPhanCong('d');
    $tasks = truyVanDichVu($pdo, "SELECT CONCAT('grooming:',s.Ma_CT_DV) Id, s.Ma_CT_DV Ma_Cong_Viec,
        pc.Ma_NV_Thuc_Hien Ma_NV, 'grooming' Loai, d.Ma_DL, tc.Ten_TC Tieu_De, v.Ten_DV Dich_Vu,
        d.Trang_Thai IN ('Đang Thực Hiện','Hoàn Thành') Da_Tiep_Nhan,
        tc.Loai Loai_Thu, tc.Giong, tc.Can_Nang_Kg, tc.Ghi_Chu_Suc_Khoe, k.Ho_Ten Khach_Hang, k.SDT SDT_Khach_Hang,
        s.Bat_Dau_Du_Kien, s.Ket_Thuc_Du_Kien, pc.Thoi_Diem_Giao, pc.Bat_Dau_Thuc_Te, pc.Ket_Thuc_Thuc_Te,
        CASE WHEN pc.Trang_Thai='Hoàn Thành' THEN 'completed'
             WHEN pc.Trang_Thai='Đang Thực Hiện' THEN 'running' ELSE 'assigned' END Trang_Thai
        FROM CT_Dat_DV s JOIN Dat_Lich d USING(Ma_DL)
        LEFT JOIN PC_DV pc ON pc.Ma_CT_DV=s.Ma_CT_DV AND pc.Trang_Thai<>'Đã Hủy'
        JOIN Thu_Cung tc USING(Ma_TC) JOIN Dich_Vu v USING(Ma_DV) JOIN Khach_Hang k ON k.Ma_KH=d.Ma_KH
        WHERE d.Ma_CN=? AND s.Bat_Dau_Du_Kien>=? AND s.Bat_Dau_Du_Kien<DATE_ADD(?, INTERVAL 1 DAY)
        AND $activeBooking
        AND s.Trang_Thai<>'Đã Hủy'", [$branch,$day,$day])->fetchAll();
    if ($enabled) {
        $cleaning = truyVanDichVu($pdo, "SELECT CONCAT('cleaning:',v.Ma_CT_DP) Id, v.Ma_CT_DP Ma_Cong_Viec,
            v.Ma_NV, 'cleaning' Loai, d.Ma_DL, p.Ma_Phong Tieu_De, l.Ten_Loai_Phong Dich_Vu,
            p.Ten_Phong, p.Trang_Thai Trang_Thai_Phong, v.Bat_Dau_Du_Kien, v.Ket_Thuc_Du_Kien,
            NULL Thoi_Diem_Giao, v.Bat_Dau_Thuc_Te, v.Ket_Thuc_Thuc_Te,
            CASE WHEN v.Ket_Thuc_Thuc_Te IS NOT NULL THEN 'completed'
                 WHEN v.Bat_Dau_Thuc_Te IS NOT NULL THEN 'running' ELSE 'assigned' END Trang_Thai
            FROM Cong_Viec_Ve_Sinh v JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN Dat_Lich d USING(Ma_DL)
            JOIN Phong p USING(Ma_Phong) JOIN Loai_Phong l USING(Ma_Loai_Phong)
            WHERE d.Ma_CN=? AND p.Ma_CN=d.Ma_CN AND r.Trang_Thai<>'Đã Hủy' AND d.Trang_Thai NOT IN ('Đã Hủy','Từ Chối')
            AND DATE(COALESCE(v.Bat_Dau_Du_Kien,v.Bat_Dau_Thuc_Te,v.Ngay_Tao))=?",
            [$branch,$day])->fetchAll();
        $stay = truyVanDichVu($pdo,"SELECT CONCAT('stay:',v.Ma_NVLT) Id,v.Ma_CT_DP Ma_Cong_Viec,
            COALESCE(v.Ma_NV,pc.Ma_NV_Thuc_Hien) Ma_NV,'stay' Loai,d.Ma_DL,t.Ten_TC Tieu_De,v.Ten_Cong_Viec Dich_Vu,
            d.Trang_Thai IN ('Đang Thực Hiện','Hoàn Thành') Da_Tiep_Nhan,
            t.Loai Loai_Thu,t.Giong,t.Can_Nang_Kg,t.Ghi_Chu_Suc_Khoe,k.Ho_Ten Khach_Hang,k.SDT SDT_Khach_Hang,
            p.Ten_Phong,p.Trang_Thai Trang_Thai_Phong,v.Bat_Dau_Du_Kien,v.Ket_Thuc_Du_Kien,pc.Thoi_Diem_Giao,
            v.Bat_Dau_Thuc_Te,v.Thoi_Diem Ket_Thuc_Thuc_Te,
            CASE WHEN v.Thoi_Diem IS NOT NULL THEN 'completed' WHEN v.Bat_Dau_Thuc_Te IS NOT NULL THEN 'running'
                 ELSE 'assigned' END Trang_Thai
            FROM Nhat_Ky_Luu_Tru v JOIN PC_Luu_Tru pc USING(Ma_CT_DP) JOIN CT_Dat_Phong r USING(Ma_CT_DP)
            JOIN Dat_Lich d ON d.Ma_DL=r.Ma_DL JOIN Khach_Hang k ON k.Ma_KH=d.Ma_KH
            JOIN Phong p ON p.Ma_Phong=r.Ma_Phong JOIN Thu_Cung t ON t.Ma_TC=v.Ma_TC
            WHERE d.Ma_CN=? AND v.Loai_Ban_Ghi='Nhiệm Vụ' AND v.Trang_Thai<>'Đã Hủy' AND r.Trang_Thai<>'Đã Hủy'
            AND $activeBooking AND v.Bat_Dau_Du_Kien>=? AND v.Bat_Dau_Du_Kien<DATE_ADD(?, INTERVAL 1 DAY)",
            [$branch,$day,$day])->fetchAll();
        $tasks = [...$tasks,...$cleaning,...$stay];
    }
    $byShift = array_column($shifts,null,'Ma_NV');
    foreach ($staff as &$employee) {
        $id = $employee['Ma_NV'];
        $employee['Ca'] = $byShift[$id] ?? null;
    }
    unset($employee);
    $now = $pdo->query('SELECT NOW()')->fetchColumn();
    return ['Ma_CN'=>$branch,'Ngay'=>$day,'Bay_Gio'=>$now,'Co_Nguon_Ca'=>$enabled,'Nhan_Vien'=>$staff,'Cong_Viec'=>$tasks];
}

function caCoTheNhanCongViec(array $tasks, array $employee, array $shift, string $now): bool
{
    usort($tasks, static fn($a,$b) => strcmp((string)$a['Bat_Dau_Du_Kien'], (string)$b['Bat_Dau_Du_Kien']));
    $end = $shift['Ngay'].' '.$shift['Bat_Dau'];
    $limit = $shift['Ngay'].' '.$shift['Ket_Thuc'];
    foreach ($tasks as $task) {
        $start = $task['Bat_Dau_Du_Kien'];
        $finish = $task['Ket_Thuc_Du_Kien'];
        if ($task['Trang_Thai'] !== 'assigned' || $task['Bat_Dau_Thuc_Te'] || !$start || !$finish
            || $start <= $now || $start < $end || $finish > $limit) return false;
        $end = $finish;
    }
    return true;
}

function phuongAnHoanDoiCa(array $snapshot, string $source): array
{
    $staff = array_column($snapshot['Nhan_Vien'],null,'Ma_NV');
    $employee = $staff[$source] ?? null;
    $from = $employee['Ca'] ?? null;
    $now = $snapshot['Bay_Gio'];
    if (!$from || $from['Ngay'].' '.$from['Bat_Dau'] <= $now) return [];
    $tasks = [];
    foreach ($snapshot['Cong_Viec'] as $task) $tasks[$task['Ma_NV']][] = $task;
    $result = [];
    foreach ($staff as $id => $target) {
        $to = $target['Ca'];
        if ($id === $source || !$to || $to['Ngay'].' '.$to['Bat_Dau'] <= $now) continue;
        $keep = caCoTheNhanCongViec($tasks[$source]??[], $employee, $to, $now)
            && caCoTheNhanCongViec($tasks[$id]??[], $target, $from, $now);
        if (!$keep && (!caCoTheNhanCongViec($tasks[$source]??[], $target, $from, $now)
            || !caCoTheNhanCongViec($tasks[$id]??[], $employee, $to, $now))) continue;
        $result[] = ['Ma_NV'=>$id,'Ho_Ten'=>$target['Ho_Ten'],'Ca'=>$to,'Giu_Phan_Cong'=>$keep];
    }
    return $result;
}

function hoanDoiCaLeTan(PDO $pdo, array $actor, array $input): array
{
    return giaoDichBooking($actor['Ma_CN'], [], $pdo, function() use ($pdo,$actor,$input) {
        $branch = $actor['Ma_CN'];
        $desk = truyVanDichVu($pdo,"SELECT n.Ma_NV FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
            WHERE n.Ma_NV=? AND n.Ma_CN=? AND t.Ma_VT='VT02' AND n.Trang_Thai='Đang Làm Việc'
            AND t.Trang_Thai='Hoạt Động' FOR UPDATE",[$actor['Ma_NV'],$branch])->fetchColumn();
        if (!$desk) throw new LoiXacThuc('Phiên lễ tân không còn quyền tại chi nhánh.',403);
        $ids = [$input['ma_nv'],$input['ma_nv_doi']];
        foreach ($ids as $id) nhanVienChamSocHopLe($pdo,$id,$branch);
        truyVanDichVu($pdo,'SELECT Ma_Ca FROM Ca_Lam WHERE Ma_CN=? AND Ngay=? ORDER BY Ma_Ca FOR UPDATE',[$branch,$input['ngay']])->fetchAll();
        $snapshot = duLieuPhanCongLeTan($pdo,$branch,$input['ngay']);
        $from = array_column($snapshot['Nhan_Vien'],null,'Ma_NV')[$ids[0]]['Ca'] ?? null;
        $option = array_column(phuongAnHoanDoiCa($snapshot,$ids[0]),null,'Ma_NV')[$ids[1]] ?? null;
        $to = $option['Ca'] ?? null;
        yeuCauTrangThaiDichVu($from && $to && (int)$from['Phien_Ban'] === $input['phien_ban']
            && (int)$to['Phien_Ban'] === $input['phien_ban_doi'], 'Ca đã thay đổi hoặc không đủ điều kiện hoán đổi.');
        foreach ([[$from,$to],[$to,$from]] as [$current,$next]) {
            truyVanDichVu($pdo,'UPDATE Ca_Lam SET Bat_Dau=?,Ket_Thuc=?,Phien_Ban=Phien_Ban+1 WHERE Ma_Ca=?',
                [$next['Bat_Dau'],$next['Ket_Thuc'],$current['Ma_Ca']]);
        }
        foreach ($snapshot['Cong_Viec'] as $task) {
            $index = array_search($task['Ma_NV'],$ids,true);
            if ($index === false || $option['Giu_Phan_Cong']) continue;
            if ($task['Loai'] === 'stay') {
                $room = $task['Ma_Cong_Viec'];
                if (isset($moved[$room])) continue;
                $busy = truyVanDichVu($pdo,"SELECT Ma_NK FROM Nhat_Ky_Luu_Tru WHERE Ma_CT_DP=?
                    AND (Trang_Thai='Đang Thực Hiện' OR (Trang_Thai='Chưa Thực Hiện' AND DATE(Bat_Dau_Du_Kien)<>?)) FOR UPDATE",
                    [$room,$input['ngay']])->fetchColumn();
                yeuCauTrangThaiDichVu(!$busy,'Chuyển ca ảnh hưởng nhiệm vụ khác của phòng.');
                truyVanDichVu($pdo,'UPDATE PC_Luu_Tru SET Ma_NV_Thuc_Hien=?,Ma_NV_Giao=?,Thoi_Diem_Giao=NOW() WHERE Ma_CT_DP=?',
                    [$ids[1-$index],$actor['Ma_NV'],$room]);
                $moved[$room] = true;
                continue;
            }
            if ($task['Loai'] === 'grooming') {
                truyVanDichVu($pdo,'UPDATE PC_DV SET Ma_NV_Thuc_Hien=?,Ma_NV_Giao=?,Thoi_Diem_Giao=NOW() WHERE Ma_CT_DV=?',
                    [$ids[1-$index],$actor['Ma_NV'],$task['Ma_Cong_Viec']]);
            } else {
                truyVanDichVu($pdo,'UPDATE Cong_Viec_Ve_Sinh SET Ma_NV=? WHERE Ma_CT_DP=?',[$ids[1-$index],$task['Ma_Cong_Viec']]);
            }
        }
        return duLieuPhanCongLeTan($pdo,$branch,$input['ngay']);
    });
}

function ketQuaPhanCongLeTan(array $snapshot): array
{
    foreach ($snapshot['Nhan_Vien'] as &$employee) {
        $employee['Hoan_Doi'] = phuongAnHoanDoiCa($snapshot,$employee['Ma_NV']);
    }
    unset($employee);
    return $snapshot;
}

function ghiYeuCauVeSinhPhong(PDO $pdo, string $roomDetail): void
{
    if (!coNguonCaLam($pdo)) return;
    truyVanDichVu($pdo,"INSERT INTO Cong_Viec_Ve_Sinh (Ma_CT_DP,Ma_NV)
        SELECT r.Ma_CT_DP,p.Ma_NV_Thuc_Hien FROM CT_Dat_Phong r LEFT JOIN PC_Luu_Tru p USING(Ma_CT_DP)
        WHERE r.Ma_CT_DP=? AND r.Tra_Phong_Thuc_Te IS NOT NULL
        ON DUPLICATE KEY UPDATE Ngay_Tao=Cong_Viec_Ve_Sinh.Ngay_Tao",[$roomDetail]);
}

function viecVeSinhCuaPhong(PDO $pdo, string $room): ?array
{
    if (!coNguonCaLam($pdo)) return null;
    return truyVanDichVu($pdo,"SELECT v.* FROM Cong_Viec_Ve_Sinh v JOIN CT_Dat_Phong r USING(Ma_CT_DP)
        WHERE r.Ma_Phong=? AND r.Tra_Phong_Thuc_Te IS NOT NULL AND v.Ket_Thuc_Thuc_Te IS NULL
        ORDER BY r.Tra_Phong_Thuc_Te DESC,r.Ma_CT_DP DESC LIMIT 1",[$room])->fetch() ?: null;
}
