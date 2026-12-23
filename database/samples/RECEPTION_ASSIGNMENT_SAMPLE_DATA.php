<?php
declare(strict_types=1);

require_once __DIR__.'/../../app/Controllers/DatLichController.php';

function lichMauPhanCong(DateTimeImmutable $now): array
{
    $start = $now->modify('-'.$now->format('w').' days')->modify('+7 days')->setTime(0,0);
    $end = $start->modify('+7 days');
    $rows = [];
    $morning = $now->setTime(9,0);
    foreach ([
        ['lich_su',8,'KH00004','TC14'],
        ['dang_lam',9,'KH00003','TC13'],
    ] as [$stage,$hour,$customer,$pet]) {
        $scheduled = $now->setTime($hour,0);
        if ($stage==='lich_su' && $scheduled->modify('+65 minutes')>$now) continue;
        if ($stage==='dang_lam' && ($now<$morning || $now>=$morning->modify('+1 hour'))) continue;
        $key = 'V6-'.$now->format('Ymd').'-'.$stage;
        $rows[] = ['Ma_DL'=>$key,'Ma_Mau'=>$key,'So'=>$hour,'Buoc'=>$stage,'Ma_CN'=>'CN02','Ma_KH'=>$customer,
            'Thu_1'=>$pet,'Thu_2'=>null,'DV'=>'DV01','LP'=>null,'So_Gio'=>1,'Ngay'=>0,'Gio'=>$hour,
            'Theo_Khung_Gio'=>true,'Voucher'=>null,'Phu_Thu'=>0];
    }
    foreach (kichBanTuanLeTan($start) as $row) {
        $date = $start->modify($row['Ngay'].' days');
        if ($date<$start || $date>=$end || !str_starts_with($row['Ma_DL'],'DLrx')
            || ($row['DV']===null && $row['So']%3!==1)) continue;
        $row['Ngay'] = (int)$now->setTime(0,0)->diff($date)->format('%r%a');
        $row['Ma_Mau'] = 'V6-'.$date->format('Ymd').'-'.$row['So'];
        $rows[] = $row;
    }
    foreach ([[1,'KH00003','TC13'],[3,'KH00004','TC24'],[5,'KH00007','TC07']] as [$offset,$customer,$pet]) {
        $date = $start->modify("+$offset days");
        $key = 'V6-'.$date->format('Ymd').'-cat-tia';
        $rows[] = ['Ma_DL'=>$key,'Ma_Mau'=>$key,'So'=>90,'Buoc'=>'sap_nhan','Ma_CN'=>'CN02','Ma_KH'=>$customer,
            'Thu_1'=>$pet,'Thu_2'=>null,'DV'=>'DV02','LP'=>null,'So_Gio'=>2,
            'Ngay'=>(int)$now->setTime(0,0)->diff($date)->format('%r%a'),'Gio'=>9,'Theo_Khung_Gio'=>true,
            'Voucher'=>null,'Phu_Thu'=>0,'Phut_Dat_Truoc'=>240+$offset*17];
    }
    return $rows;
}

function trungGioMauPhanCong(array $tasks, string $employee, string $from, string $to): bool
{
    foreach ($tasks as $task) {
        if ($task['Ma_NV']===$employee && $task['Bat_Dau_Du_Kien'] < $to && $task['Ket_Thuc_Du_Kien'] > $from) return true;
    }
    return false;
}

function nhanVienCaMau(PDO $db, string $branch, string $skill, string $from, string $to): ?string
{
    $day = substr($from,0,10);
    $snapshot = duLieuPhanCongLeTan($db,$branch,$day);
    foreach ($snapshot['Nhan_Vien'] as $employee) {
        $shift = $employee['Ca'];
        $id = $employee['Ma_NV'];
        if ($shift && $from >= $day.' '.$shift['Bat_Dau'] && $to <= $day.' '.$shift['Ket_Thuc']
            && in_array($skill,$employee['Ky_Nang'],true) && !trungGioMauPhanCong($snapshot['Cong_Viec'],$id,$from,$to)) return $id;
    }
    return null;
}

function doiNhanVienMauLeTan(PDO $db): array
{
    $emails = ['cs02@pawnest.test', 'booking-final-care-cn02-2@example.invalid',
        'booking-final-care-cn02-3@example.invalid', 'booking-final-care-cn02-4@example.invalid'];
    return array_map(fn($email)=>nhanVienMau($db,'CN02','VT03',$email),$emails);
}

function chuanHoaPhongMauLeTan(PDO $db, string $day): array
{
    $renamed = 0;
    foreach (['Cozy'=>['A',1,3,10],'Nest'=>['B',2,3,5],'Suite'=>['C',3,3,3]] as $type=>[$prefix,$group,$first,$last]) {
        for ($number=$first; $number<=$last; $number++) {
            $room = sprintf('PBF02%02d%02d',$group,$number);
            $name = sprintf('%s%03d',$prefix,$number);
            if (truyVanDichVu($db,'SELECT 1 FROM Phong WHERE Ma_CN=? AND Ten_Phong=?',['CN02',$name])->fetchColumn()) continue;
            $renamed += truyVanDichVu($db,'UPDATE Phong SET Ten_Phong=? WHERE Ma_CN=? AND Ma_Phong=? AND Ten_Phong=?',
                [$name,'CN02',$room,"Booking demo CN02 $type $number"])->rowCount();
        }
    }
    $shifts = 0;
    $staff = array_column(duLieuPhanCongLeTan($db,'CN02',$day)['Nhan_Vien'],null,'Ma_NV');
    foreach (doiNhanVienMauLeTan($db) as $index=>$id) {
        if (!isset($staff[$id]) || $staff[$id]['Ca'] || !in_array('DV01',$staff[$id]['Ky_Nang'],true)) continue;
        $start = [8,9,10,12][$index];
        $shifts += truyVanDichVu($db,'INSERT INTO Ca_Lam(Ma_CN,Ma_NV,Ngay,Bat_Dau,Ket_Thuc) VALUES(?,?,?,?,?)
            ON DUPLICATE KEY UPDATE Ma_Ca=Ma_Ca',['CN02',$id,$day,sprintf('%02d:00:00',$start),sprintf('%02d:00:00',$start+8)])->rowCount();
    }
    return ['renamed'=>$renamed,'shifts'=>$shifts]+boSungNhatKyPhongMau($db);
}

function boSungNhatKyPhongMau(PDO $db): array
{
    $now = $db->query('SELECT NOW()')->fetchColumn();
    $day = substr($now,0,10);
    $branch = 'CN02';
    $desk = nhanVienMau($db,$branch,'VT02','lt02@pawnest.test');
    $snapshot = duLieuPhanCongLeTan($db,$branch,$day);
    $counts = ['care'=>0,'journal'=>0];
    $workers = array_intersect_key(array_column($snapshot['Nhan_Vien'],null,'Ma_NV'),array_flip(doiNhanVienMauLeTan($db)));
    $stays = truyVanDichVu($db,"SELECT r.Ma_CT_DP FROM CT_Dat_Phong r JOIN Phong p USING(Ma_Phong) JOIN Dat_Lich d USING(Ma_DL)
        WHERE d.Ma_CN=? AND p.Ma_CN=d.Ma_CN AND r.Trang_Thai='Đang Lưu Trú' AND d.Trang_Thai='Đang Thực Hiện'
        AND r.Nhan_Phong_Thuc_Te<=NOW() AND r.Tra_Phong_Thuc_Te IS NULL
        AND ((p.Ten_Phong='A001' AND d.Ghi_Chu='SERVICE_LIFECYCLE_SAMPLE S07')
        OR (p.Ten_Phong='A002' AND (
            (d.Ma_DL=CONCAT('DLrx',DATE_FORMAT(r.Nhan_Phong_Du_Kien,'%Y%m%d'),'0090')
                AND d.Ghi_Chu='SERVICE_LIFECYCLE_SAMPLE S90')
            OR d.Ghi_Chu=CONCAT('SERVICE_LIFECYCLE_SAMPLE DLrx',DATE_FORMAT(r.Nhan_Phong_Du_Kien,'%Y%m%d'),'0090'))))
        AND EXISTS (SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Cong_Thanh_Toan='PAWNEST_DEMO' AND t.Trang_Thai='Thành Công')
        AND NOT EXISTS (SELECT 1 FROM PC_Luu_Tru pc WHERE pc.Ma_CT_DP=r.Ma_CT_DP)
        AND NOT EXISTS (SELECT 1 FROM Nhat_Ky_Luu_Tru k WHERE k.Ma_CT_DP=r.Ma_CT_DP)
        ORDER BY p.Ten_Phong FOR UPDATE",[$branch])->fetchAll(PDO::FETCH_COLUMN);
    $end = (new DateTimeImmutable($now))->modify('+1 minute')->format('Y-m-d H:i:s');
    foreach ($stays as $stay) {
        foreach ($workers as $id=>$worker) {
            $shift = $worker['Ca'];
            if (!$shift || $now<$day.' '.$shift['Bat_Dau'] || $end>$day.' '.$shift['Ket_Thuc']
                || trungGioMauPhanCong($snapshot['Cong_Viec'],$id,$now,$end)) continue;
            $inProgress = truyVanDichVu($db,"SELECT 1 FROM PC_DV WHERE Ma_NV_Thuc_Hien=?
                AND Trang_Thai='Đang Thực Hiện' AND Ket_Thuc_Thuc_Te IS NULL
                UNION ALL SELECT 1 FROM Cong_Viec_Ve_Sinh WHERE Ma_NV=?
                AND Bat_Dau_Thuc_Te IS NOT NULL AND Ket_Thuc_Thuc_Te IS NULL LIMIT 1",[$id,$id])->fetchColumn();
            if ($inProgress) continue;
            $counts['care'] += truyVanDichVu($db,'INSERT INTO PC_Luu_Tru(Ma_CT_DP,Ma_NV_Giao,Ma_NV_Thuc_Hien) VALUES(?,?,?)',
                [$stay,$desk,$id])->rowCount();
            $counts['journal'] += truyVanDichVu($db,"INSERT INTO Nhat_Ky_Luu_Tru(Ma_CT_DP,Ma_TC,Ma_NV,Loai_Hoat_Dong,Noi_Dung)
                SELECT Ma_CT_DP,Ma_TC,?,'Sức Khỏe','Thú cưng tỉnh táo, phản ứng bình thường.' FROM CT_TC_Dat_Phong WHERE Ma_CT_DP=?",
                [$id,$stay])->rowCount();
            unset($workers[$id]);
            break;
        }
    }
    return $counts;
}

function napMauPhanCongLeTan(PDO $db, DateTimeImmutable $now): array
{
    $branch = 'CN02';
    $desk = nhanVienMau($db,$branch,'VT02','lt02@pawnest.test');
    $team = doiNhanVienMauLeTan($db);
    $first = $now->modify('-'.$now->format('w').' days')->setTime(0,0);
    $startHours = ['08:00:00','09:00:00','10:00:00','12:00:00'];
    $endHours = ['16:00:00','17:00:00','18:00:00','20:00:00'];
    $counts = ['shifts'=>0,'grooming'=>0,'cleaning'=>0];
    foreach ($team as $id) {
        foreach (['DV01','DV02','ve-sinh'] as $skill) {
            truyVanDichVu($db,'INSERT INTO Ky_Nang_Ca_Lam VALUES(?,?) ON DUPLICATE KEY UPDATE Ky_Nang=Ky_Nang',[$id,$skill]);
        }
    }
    for ($offset=0; $offset<14; $offset++) {
        $day = $first->modify("+$offset days")->format('Y-m-d');
        $snapshot = duLieuPhanCongLeTan($db,$branch,$day);
        $tasks = $snapshot['Cong_Viec'];
        foreach ($team as $index=>$id) {
            $shift = ($index+($offset%2)*2)%count($team);
            $start = $startHours[$shift];
            $end = $endHours[$shift];
            foreach ($tasks as $task) {
                if ($task['Ma_NV']!==$id || !$task['Bat_Dau_Du_Kien'] || !$task['Ket_Thuc_Du_Kien']) continue;
                $start = min($start,substr($task['Bat_Dau_Du_Kien'],11));
                $end = max($end,substr($task['Ket_Thuc_Du_Kien'],11));
            }
            $counts['shifts'] += truyVanDichVu($db,"INSERT INTO Ca_Lam(Ma_CN,Ma_NV,Ngay,Bat_Dau,Ket_Thuc) VALUES(?,?,?,?,?)
                ON DUPLICATE KEY UPDATE Ma_Ca=Ma_Ca",[$branch,$id,$day,max('08:00:00',$start),min('20:00:00',$end)])->rowCount();
        }
        $staff = array_column(duLieuPhanCongLeTan($db,$branch,$day)['Nhan_Vien'],null,'Ma_NV');
        $work = truyVanDichVu($db,"SELECT s.Ma_CT_DV,s.Ma_DV,s.Ma_DL,s.Bat_Dau_Du_Kien,s.Ket_Thuc_Du_Kien
            FROM CT_Dat_DV s JOIN Dat_Lich d USING(Ma_DL) LEFT JOIN PC_DV p USING(Ma_CT_DV)
            WHERE d.Ma_CN=? AND d.Ghi_Chu LIKE 'SERVICE_LIFECYCLE_SAMPLE %' AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện')
            AND s.Trang_Thai='Đã Giữ Chỗ' AND p.Ma_CT_DV IS NULL AND DATE(s.Bat_Dau_Du_Kien)=? AND ?>=CURDATE()
            ORDER BY s.Bat_Dau_Du_Kien,s.Ma_CT_DV",[$branch,$day,$day])->fetchAll();
        foreach ($work as $task) {
            $from = $task['Bat_Dau_Du_Kien']; $to = $task['Ket_Thuc_Du_Kien'];
            foreach ($team as $id) {
                $person=$staff[$id]; $shift=$person['Ca'];
                if (!$shift || !in_array($task['Ma_DV'],$person['Ky_Nang'],true) || $from<$day.' '.$shift['Bat_Dau']
                    || $to>$day.' '.$shift['Ket_Thuc'] || trungGioMauPhanCong($tasks,$id,$from,$to)) continue;
                try {
                    luuPhanCongDichVu($db,['Ma_NV'=>$desk],['Ma_DL'=>$task['Ma_DL'],'Ma_CN'=>$branch],[
                        ['loai'=>'spa','ma_ct'=>$task['Ma_CT_DV'],'ma_nv'=>$id,'ma_nv_truoc'=>''],
                    ]);
                    $tasks[] = $task+['Ma_NV'=>$id];
                    $counts['grooming']++;
                    break;
                } catch (LoiXacThuc $failure) {
                    if ($failure->getCode()!==409) throw $failure;
                }
            }
        }
        $rooms = truyVanDichVu($db,"SELECT r.Ma_CT_DP,r.Ma_Phong,r.Tra_Phong_Du_Kien,r.Tra_Phong_Thuc_Te,d.Trang_Thai
            FROM CT_Dat_Phong r JOIN Dat_Lich d USING(Ma_DL) LEFT JOIN Cong_Viec_Ve_Sinh v USING(Ma_CT_DP)
            WHERE d.Ma_CN=? AND d.Ghi_Chu LIKE 'SERVICE_LIFECYCLE_SAMPLE %'
            AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành') AND r.Trang_Thai<>'Đã Hủy'
            AND v.Ma_CT_DP IS NULL AND DATE(COALESCE(r.Tra_Phong_Thuc_Te,r.Tra_Phong_Du_Kien))=?
            ORDER BY COALESCE(r.Tra_Phong_Thuc_Te,r.Tra_Phong_Du_Kien),r.Ma_CT_DP",[$branch,$day])->fetchAll();
        foreach ($rooms as $room) {
            $starts = new DateTimeImmutable($room['Tra_Phong_Thuc_Te'] ?? $room['Tra_Phong_Du_Kien']);
            $ends = $starts->modify('+30 minutes');
            $from = $starts->format('Y-m-d H:i:s'); $to = $ends->format('Y-m-d H:i:s');
            if (!$room['Tra_Phong_Thuc_Te'] && $starts<=$now) continue;
            $busyRoom = truyVanDichVu($db,"SELECT 1 FROM CT_Dat_Phong r JOIN Dat_Lich d USING(Ma_DL)
                WHERE r.Ma_Phong=? AND r.Ma_CT_DP<>? AND r.Trang_Thai<>'Đã Hủy'
                AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành')
                AND r.Nhan_Phong_Du_Kien<? AND r.Tra_Phong_Du_Kien>? LIMIT 1",
                [$room['Ma_Phong'],$room['Ma_CT_DP'],$to,$from])->fetchColumn();
            if ($busyRoom) continue;
            foreach (array_reverse($team) as $id) {
                $shift=$staff[$id]['Ca'];
                if (!$shift || $from<$day.' '.$shift['Bat_Dau'] || $to>$day.' '.$shift['Ket_Thuc']
                    || trungGioMauPhanCong($tasks,$id,$from,$to)) continue;
                $actualStart = $room['Tra_Phong_Thuc_Te'] && $starts<=$now ? $from : null;
                $actualEnd = $actualStart && $ends<=$now && $room['Trang_Thai']==='Hoàn Thành' ? $to : null;
                truyVanDichVu($db,'INSERT INTO Cong_Viec_Ve_Sinh
                    (Ma_CT_DP,Ma_NV,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Bat_Dau_Thuc_Te,Ket_Thuc_Thuc_Te,Ngay_Tao)
                    VALUES(?,?,?,?,?,?,?)',[$room['Ma_CT_DP'],$id,$from,$to,$actualStart,$actualEnd,$actualStart??$now->format('Y-m-d H:i:s')]);
                $tasks[] = ['Ma_NV'=>$id,'Bat_Dau_Du_Kien'=>$from,'Ket_Thuc_Du_Kien'=>$to];
                $counts['cleaning']++;
                break;
            }
        }
    }
    return $counts;
}
