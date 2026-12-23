<?php
declare(strict_types=1);

const PHI_DOI_GIO_GROOMING = '50000.00';

function xepNhanVienDoiGio(array $jobs, int $budget): ?array
{
    usort($jobs,static fn($a,$b)=>count($a['workers'])<=>count($b['workers']));
    $placed=[];
    $search=static function(int $index) use (&$search,&$placed,&$budget,$jobs): bool {
        if (!isset($jobs[$index])) return true;
        if (--$budget<0) return false;
        $job=$jobs[$index];
        foreach ($job['workers'] as $worker) {
            if (array_filter($placed,static fn($old)=>$old['Ma_NV']===$worker && $old['Tu']<$job['Den'] && $job['Tu']<$old['Den'])) continue;
            $placed[]=$job+['Ma_NV'=>$worker];
            if ($search($index+1)) return true;
            array_pop($placed);
            if ($budget<0) return false;
        }
        return false;
    };
    return $search(0) ? $placed : null;
}

function phuongAnDoiGioGrooming(PDO $pdo, array $actor, string $id, string $day): array
{
    $detail = chiTietVongDoiDichVu($pdo,$actor,$id);
    $head = $detail['Dat_Lich'];
    $jobs = array_values(array_filter($detail['Chi_Tiet'],static fn($job)=>$job['Trang_Thai']!=='Đã Hủy'));
    $now = $pdo->query('SELECT NOW()')->fetchColumn();
    $today = substr($now,0,10);
    $policy = chinhSachGrooming();
    $lastDay = (new DateTimeImmutable($today))->modify('+'.$policy['dat_truoc_ngay'].' days')->format('Y-m-d');
    if ($day<$today || $day>$lastDay) throw new LoiXacThuc('Ngày điều chỉnh nằm ngoài thời hạn đặt lịch.',400);
    $original = $jobs ? min(array_column($jobs,'Bat_Dau_Du_Kien')) : null;
    $activeRooms=array_filter($detail['Phong'],static fn($room)=>$room['Trang_Thai']!=='Đã Hủy');
    $adjusted=(float)($detail['Phi_Doi_Gio_Grooming']??0)>0;
    yeuCauTrangThaiDichVu($head['Trang_Thai']==='Đã Xác Nhận' && !$detail['Tiep_Nhan'] && !$detail['Hoa_Don'] && !$activeRooms
        && $original && ($adjusted || $original<substr($now,0,16).':00')
        && !array_filter($jobs,static fn($job)=>$job['Trang_Thai']!=='Đã Giữ Chỗ')
        && !array_filter($detail['Phan_Cong'],static fn($job)=>$job['Trang_Thai']!=='Đã Hủy'
            && ($job['Bat_Dau_Thuc_Te'] || $job['Trang_Thai']!=='Đã Phân Công')),
        'Lịch Grooming không còn đủ điều kiện điều chỉnh.');
    $snapshot = duLieuPhanCongLeTan($pdo,$head['Ma_CN'],$day);
    $result = ['Ngay'=>$day,'Den_Ngay'=>$lastDay,'Phi'=>PHI_DOI_GIO_GROOMING,'Gio_Hen_Hien_Tai'=>$original,'slots'=>[]];
    $staff = array_filter($snapshot['Nhan_Vien'],static fn($employee)=>$employee['Ca'] && $employee['Ky_Nang']);
    if (!array_filter(array_column($snapshot['Nhan_Vien'],'Ca'))) return $result+['Ly_Do'=>'CHUA_CO_CA'];
    $skills = array_merge([], ...array_column($staff,'Ky_Nang'));
    if (array_diff(array_column($jobs,'Ma_DV'),$skills)) return $result+['Ly_Do'=>'THIEU_CHUYEN_MON'];
    $pets = array_unique(array_column($jobs,'Ma_TC'));
    $marks = implode(',',array_fill(0,count($pets),'?'));
    $open = $day.' '.$policy['gio_mo'].':00';
    $close = $day.' '.$policy['gio_dong'].':00';
    $active = dieuKienGiuChoDatLich('d');
    $busyGrooming = truyVanDichVu($pdo,"SELECT d.Ma_CN,s.Ma_TC,p.Ma_NV_Thuc_Hien Ma_NV,
        LEAST(s.Bat_Dau_Du_Kien,COALESCE(p.Bat_Dau_Thuc_Te,s.Bat_Dau_Du_Kien)) Tu,
        CASE WHEN p.Trang_Thai='Đang Thực Hiện' AND p.Ket_Thuc_Thuc_Te IS NULL AND s.Ket_Thuc_Du_Kien<=NOW()
            THEN '9999-12-31 23:59:59' ELSE GREATEST(s.Ket_Thuc_Du_Kien,COALESCE(p.Ket_Thuc_Thuc_Te,s.Ket_Thuc_Du_Kien)) END Den
        FROM CT_Dat_DV s JOIN Dat_Lich d USING(Ma_DL) LEFT JOIN PC_DV p USING(Ma_CT_DV)
        WHERE s.Ma_DL<>? AND s.Trang_Thai<>'Đã Hủy' AND ($active OR d.Trang_Thai='Hoàn Thành')
        AND (d.Ma_CN=? OR s.Ma_TC IN ($marks)) AND s.Bat_Dau_Du_Kien<?",
        [$id,$head['Ma_CN'],...$pets,$close])->fetchAll();
    $busyGrooming = array_values(array_filter($busyGrooming,static fn($row)=>$row['Den']>$open));
    $busyPets = truyVanDichVu($pdo,"SELECT x.Ma_TC,r.Nhan_Phong_Du_Kien Tu,
        CASE WHEN r.Nhan_Phong_Thuc_Te IS NOT NULL AND r.Tra_Phong_Thuc_Te IS NULL AND r.Tra_Phong_Du_Kien<=NOW()
            THEN '9999-12-31 23:59:59' ELSE GREATEST(r.Tra_Phong_Du_Kien,COALESCE(r.Tra_Phong_Thuc_Te,r.Tra_Phong_Du_Kien)) END Den
        FROM CT_Dat_Phong r JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP) JOIN Dat_Lich d USING(Ma_DL)
        WHERE x.Ma_TC IN ($marks) AND r.Trang_Thai<>'Đã Hủy' AND ($active OR d.Trang_Thai='Hoàn Thành') AND r.Nhan_Phong_Du_Kien<?",
        [...$pets,$close])->fetchAll();
    $busyStaff = array_filter($snapshot['Cong_Viec'],static fn($task)=>$task['Loai']==='cleaning' && $task['Bat_Dau_Du_Kien']);
    $staffLimit = congSuatDanhNghiaGrooming($head['Ma_CN'],$pdo)['Cong_Suat_Danh_Nghia'];
    if (!$staffLimit) return $result;
    foreach ($jobs as &$job) {
        $job['offset'] = strtotime($job['Bat_Dau_Du_Kien'])-strtotime($original);
        $job['duration'] = strtotime($job['Ket_Thuc_Du_Kien'])-strtotime($job['Bat_Dau_Du_Kien']);
    }
    unset($job);
    for ($slot=strtotime($open); $slot<strtotime($close); $slot+=$policy['buoc_giao_phut']*60) {
        if ($slot<=strtotime($now) || $slot===strtotime($original)) continue;
        $placed = [];
        foreach ($jobs as $job) {
            $start = date('Y-m-d H:i:s',$slot+$job['offset']);
            $end = date('Y-m-d H:i:s',$slot+$job['offset']+$job['duration']);
            if ($end>$close || $job['duration']<=0) break;
            $overlapping = array_filter([...$busyGrooming,...$busyPets,...$placed],static fn($row)=>$row['Tu']<$end && $start<$row['Den']);
            if (in_array($job['Ma_TC'],array_column($overlapping,'Ma_TC'),true)) break;
            $events = [$start=>1,$end=>-1];
            foreach ($overlapping as $row) if (($row['Ma_CN']??null)===$head['Ma_CN']) {
                $from=max($start,$row['Tu']);$to=min($end,$row['Den']);
                $events[$from]=($events[$from]??0)+1;$events[$to]=($events[$to]??0)-1;
            }
            ksort($events);
            $load = 0;
            foreach ($events as $delta) {
                $load += $delta;
                if ($load>$staffLimit) break 2;
            }
            $workers=[];
            foreach ($staff as $employee) {
                $worker=$employee['Ma_NV'];$shift=$employee['Ca'];
                if ($start<$day.' '.$shift['Bat_Dau'] || $end>$day.' '.$shift['Ket_Thuc']
                    || !in_array($job['Ma_DV'],$employee['Ky_Nang'],true) || in_array($worker,array_column($overlapping,'Ma_NV'),true)
                    || array_filter($busyStaff,static fn($task)=>$task['Ma_NV']===$worker && $task['Bat_Dau_Du_Kien']<$end && $start<$task['Ket_Thuc_Du_Kien'])) continue;
                $workers[]=$worker;
            }
            if (!$workers) break;
            $placed[] = ['Ma_CT_DV'=>$job['Ma_CT_DV'],'Ma_TC'=>$job['Ma_TC'],'Ma_CN'=>$head['Ma_CN'],'Tu'=>$start,'Den'=>$end,'workers'=>$workers];
        }
        if (count($placed)===count($jobs) && ($assigned=xepNhanVienDoiGio($placed,$policy['max_nodes']))) {
            $start = date('Y-m-d H:i:s',$slot);
            $result['slots'][] = ['id'=>$start,'startAt'=>$start,'endAt'=>max(array_column($assigned,'Den')),'jobs'=>$assigned];
        }
    }
    return $result;
}

function capNhatGioVaPhanCongGrooming(PDO $pdo,array $actor,string $id,array $schedule): void
{
    $jobs=[];
    foreach ($schedule as $job) {
        truyVanDichVu($pdo,'UPDATE CT_Dat_DV SET Bat_Dau_Du_Kien=?,Ket_Thuc_Du_Kien=? WHERE Ma_CT_DV=? AND Ma_DL=?',
            [$job['Tu'],$job['Den'],$job['Ma_CT_DV'],$id]);
        $previous=truyVanDichVu($pdo,'SELECT Ma_NV_Thuc_Hien FROM PC_DV WHERE Ma_CT_DV=?',[$job['Ma_CT_DV']])->fetchColumn();
        $jobs[]=['loai'=>'spa','ma_ct'=>$job['Ma_CT_DV'],'ma_nv'=>$job['Ma_NV'],'ma_nv_truoc'=>$previous?:''];
    }
    luuPhanCongDichVu($pdo,$actor,['Ma_DL'=>$id,'Ma_CN'=>$actor['Ma_CN']],$jobs);
}

function luuDoiGioGrooming(PDO $pdo, array $actor, array $input): array
{
    return giaoDichBooking($actor['Ma_CN'],[],$pdo,function() use ($pdo,$actor,$input) {
        $id=$input['ma_dl'];
        $desk=truyVanDichVu($pdo,"SELECT n.Ma_NV FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
            WHERE n.Ma_NV=? AND n.Ma_CN=? AND t.Ma_VT='VT02' AND n.Trang_Thai='Đang Làm Việc'
            AND t.Trang_Thai='Hoạt Động' FOR UPDATE",[$actor['Ma_NV'],$actor['Ma_CN']])->fetchColumn();
        if (!$desk) throw new LoiXacThuc('Quyền lễ tân đã thay đổi.',403);
        $detail=chiTietVongDoiDichVu($pdo,$actor,$id);
        $feeId='PT'.substr(hash('sha256',$id.'|'.$input['bat_dau'].'|'.$input['ma_yeu_cau']),0,18);
        foreach ($detail['Phu_Thu'] as $fee) {
            if ($fee['Ma_PT']===$feeId && $fee['Noi_Dung']===NOI_DUNG_PHI_DOI_GIO_GROOMING
                && $fee['Trang_Thai']==='Đã Xác Nhận') return $detail;
        }
        $plan=phuongAnDoiGioGrooming($pdo,$actor,$id,substr($input['bat_dau'],0,10));
        yeuCauTrangThaiDichVu(($input['gio_hen_hien_tai']??$plan['Gio_Hen_Hien_Tai'])===$plan['Gio_Hen_Hien_Tai'],
            'Giờ hẹn đã thay đổi. Vui lòng chọn lại.');
        $slot=array_column($plan['slots'],null,'id')[$input['bat_dau']]??null;
        yeuCauTrangThaiDichVu($slot!==null,'Khung giờ đã thay đổi. Vui lòng chọn lại.');
        capNhatGioVaPhanCongGrooming($pdo,$actor,$id,$slot['jobs']);
        truyVanDichVu($pdo,"INSERT INTO Phu_Thu_Dat_Lich(Ma_PT,Ma_DL,Ma_NV_De_Xuat,Loai_Phu_Thu,Noi_Dung,So_Tien,Trang_Thai,Ngay_Phan_Hoi)
            VALUES(?,?,?,'Khác',?,?,'Đã Xác Nhận',NOW())",
            [$feeId,$id,$actor['Ma_NV'],NOI_DUNG_PHI_DOI_GIO_GROOMING,PHI_DOI_GIO_GROOMING]);
        return chiTietVongDoiDichVu($pdo,$actor,$id);
    });
}
