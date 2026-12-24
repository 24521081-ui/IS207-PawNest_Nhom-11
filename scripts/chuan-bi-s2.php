<?php
declare(strict_types=1);

// Script CLI cho bộ S2 riêng. Mỗi lần chạy chỉ xử lý một chi nhánh.
if (PHP_SAPI !== 'cli') exit(1);
date_default_timezone_set('Asia/Ho_Chi_Minh');
require_once __DIR__.'/../Config/database.php';
require_once __DIR__.'/../app/Controllers/DatLichController.php';
require_once __DIR__.'/../app/Models/ThaoTacDichVu.php';
require_once __DIR__.'/../app/Models/MaDinhDanh.php';
require_once __DIR__.'/../app/Models/GiuChoDatLich.php';

$schema = $argv[1] ?? '';
$branch = $argv[2] ?? '';
if (!preg_match('/\A(?:pn_|pawnest_fullstack_demo_)[a-z0-9_]{1,40}\z/', $schema)
    || !in_array($branch,['CN01','CN02'],true)) {
    throw new InvalidArgumentException('php scripts/chuan-bi-s2.php pn_pa3b CN01|CN02');
}
putenv('PAWNEST_DB_NAME='.$schema);
$pdo = database();
$pdo->exec("SET time_zone='+07:00'");
$day = $branch==='CN01' ? '2026-12-24' : '2026-12-25';
$previous = date('Y-m-d',strtotime($day.' -1 day'));
$now = $pdo->query('SELECT NOW()')->fetchColumn();
if ($pdo->query('SELECT DATABASE()')->fetchColumn()!==$schema || $now < '2026-12-24 18:00:00') {
    throw new RuntimeException('Kiểm tra schema và mốc chuẩn bị S2.');
}
function querySample(string $sql, array $params=[]): PDOStatement
{
    return truyVanDichVu(database(),$sql,$params);
}
function addMinutes(string $time,int $minutes): string
{
    return date('Y-m-d H:i:s',strtotime($time)+60*$minutes);
}
function paySample(string $booking,string $kind,int $amount,string $time,string $employee): void
{
    querySample("INSERT INTO Thanh_Toan(Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT,Ngay_Tao,Ngay_Cap_Nhat,Ma_NV_Duyet,Cong_Thanh_Toan)
        VALUES(?,?,?,?,?,'Thành Công',?,?,?,?,'PAWNEST_DEMO')",
        [capMaDinhDanh(database(),'TT'),$booking,$kind,$kind==='Đặt Cọc'?'Chuyển Khoản':'Tiền Mặt',$amount,$time,$time,$time,$employee]);
}
function billSample(string $booking,string $time,string $employee,bool $handover): void
{
    $row = querySample('SELECT Tong_Tien,Tien_Coc_Yeu_Cau FROM Dat_Lich WHERE Ma_DL=?',[$booking])->fetch();
    $invoice = capMaDinhDanh(database(),'HD');
    querySample('INSERT INTO Hoa_Don(Ma_HD,Ma_DL,Tong_Tien,Ngay_Lap,Ngay_Tao,Ngay_Cap_Nhat) VALUES(?,?,?,?,?,?)',
        [$invoice,$booking,$row['Tong_Tien'],$time,$time,$time]);
    querySample("INSERT INTO CTHD(Ma_HD,Ten_Khoan_Thu,So_Luong,Don_Gia,Loai_Khoan_Thu,Don_Vi_Tinh)
        SELECT ?,d.Ten_DV,1,c.Don_Gia_Khi_Dat,'Grooming','Lần' FROM CT_Dat_DV c JOIN Dich_Vu d USING(Ma_DV)
        WHERE c.Ma_DL=? AND c.Trang_Thai='Hoàn Thành'
        UNION ALL SELECT ?,CONCAT('Lưu trú ',p.Ten_Phong),c.So_Luong_Tinh_Gia,c.Don_Gia_Khi_Dat,'Lưu Trú','Gói'
        FROM CT_Dat_Phong c JOIN Phong p USING(Ma_Phong) WHERE c.Ma_DL=? AND c.Trang_Thai='Hoàn Thành'",
        [$invoice,$booking,$invoice,$booking]);
    querySample("UPDATE Hoa_Don SET Trang_Thai='Đã Phát Hành',Ngay_Cap_Nhat=? WHERE Ma_HD=?",[$time,$invoice]);
    if ($handover) {
        paySample($booking,'Thanh Toán',(int)($row['Tong_Tien']-$row['Tien_Coc_Yeu_Cau']),$time,$employee);
        querySample("UPDATE Dat_Lich SET Trang_Thai='Hoàn Thành',Ma_NV_Ban_Giao=?,Thoi_Diem_Ban_Giao=?,Ngay_Cap_Nhat=? WHERE Ma_DL=?",
            [$employee,$time,$time,$booking]);
    }
}

giaoDichBooking($branch,[],$pdo,function() use ($branch,$day,$previous,$now) {
    $test = $branch==='CN01';
    $prefix = $test ? 8100 : 8200;
    $desk = $test ? 'NV0001' : 'NV0008';
    $staff = $test ? ['NV0002','NV0003','NV0004','NV0005'] : ['NV0010','NV0011','NV0012','NV0009'];
    $created = "$previous 07:00:00";
    $customer = $test ? 401 : 411;
    $code = substr($branch,-2);
    $verified = querySample("SELECT COUNT(*) FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
        WHERE n.Ma_CN=? AND t.Email LIKE '%@pawnest.test' AND n.Trang_Thai='Đang Làm Việc' AND t.Trang_Thai='Hoạt Động'",[$branch])->fetchColumn();
    if ((int)$verified!==7) throw new RuntimeException('Thiếu nhân sự S2.');
    $future = $test ? '2026-12-25' : $day;
    $groom = [
        1=>[$day,'08:00',1,$staff[0]], 2=>[$future,'10:00',3,$test?'NV0004':$staff[1]],
        3=>[$day,'08:15',4,$staff[3]], 4=>[$day,'09:30',5,$staff[3]],
        5=>[$future,'12:30',1,$test?'NV0003':$staff[0]], 6=>[$future,'14:00',2,$test?'NV0004':$staff[2]],
        7=>[$future,'16:00',6,$test?'NV0005':$staff[2]], 8=>['2026-12-26','10:30',4,$test?'NV0004':'NV0011']
    ];
    foreach ($groom as $i=>[$date,$clock,$service,$worker]) {
        $booking = 'DL'.($prefix+$i);
        $pet = sprintf('%04d',$customer+$i-1);
        $start = "$date $clock:00";
        $lines = [];
        $total = 0;
        $from = $start;
        foreach ($i===8 ? [4,5] : [$service] as $j=>$num) {
            $dv = querySample('SELECT * FROM Dich_Vu WHERE Ma_DV=?',["DV0$num"])->fetch();
            $end = addMinutes($from,(int)$dv['Thoi_Luong_Phut']);
            $total += (int)$dv['Gia_DV'];
            $lines[] = [$dv,$from,$end,'DV'.($prefix+$i+20*$j)];
            $from = addMinutes($end,5);
        }
        $header = querySample('SELECT * FROM Dat_Lich WHERE Ma_DL=? FOR UPDATE',[$booking])->fetch();
        if (!$header) {
            if (!querySample('SELECT 1 FROM Ca_Lam WHERE Ma_NV=? AND Ma_CN=? AND Ngay=? AND Bat_Dau<=TIME(?) AND Ket_Thuc>=TIME(?)',
                [$worker,$branch,$date,$start,$end])->fetchColumn()) throw new RuntimeException("Ngoài ca $booking");
            kiemTraLichChamSoc(database(),$worker,$branch,$start,$end,[]);
            querySample("INSERT INTO Dat_Lich(Ma_DL,Ma_KH,Ma_CN,Trang_Thai,Tong_Tien,Tien_Coc_Yeu_Cau,Ma_NV_Duyet,Ngay_Duyet,Ngay_Tao,Ngay_Cap_Nhat)
                VALUES(?,?,?,'Đã Xác Nhận',?,?,?,?,?,?)",[$booking,'KH'.$pet,$branch,$total,$total/2,$desk,$created,$created,$created]);
            paySample($booking,'Đặt Cọc',$total/2,$created,$desk);
            foreach ($lines as [$dv,$from,$until,$detail]) {
                querySample("INSERT INTO CT_Dat_DV(Ma_CT_DV,Ma_DL,Ma_DV,Ma_TC,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Don_Gia_Khi_Dat,Trang_Thai,Ngay_Tao,Ngay_Cap_Nhat)
                    VALUES(?,?,?,?,?,?,?,'Đã Giữ Chỗ',?,?)",[$detail,$booking,$dv['Ma_DV'],'TC'.$pet,$from,$until,$dv['Gia_DV'],$created,$created]);
                querySample("INSERT INTO PC_DV(Ma_PC_DV,Ma_CT_DV,Ma_NV_Giao,Ma_NV_Thuc_Hien,Thoi_Diem_Giao)
                    VALUES(?,?,?,?,?)",[capMaDinhDanh(database(),'PC'),$detail,$desk,$worker,$created]);
            }
        } elseif ($header['Ma_CN']!==$branch || $header['Ma_KH']!=='KH'.$pet || $header['Ngay_Tao']!==$created) {
            throw new RuntimeException("Trùng mã $booking");
        } elseif ($header['Trang_Thai']!=='Đã Xác Nhận' || $header['Ngay_Cap_Nhat']!==$created) continue;
        // Chỉ chuyển lịch nguyên trạng, khi đã đến mốc cuối của case.
        if ($i>3 || $now<($i===2?$start:$end) || ($i===2 && $now>=$end)) continue;
        if (!querySample("SELECT 1 FROM CT_Dat_DV c JOIN PC_DV p USING(Ma_CT_DV)
            WHERE c.Ma_DL=? AND c.Ma_CT_DV=? AND c.Bat_Dau_Du_Kien=? AND c.Ket_Thuc_Du_Kien=? AND p.Ma_NV_Thuc_Hien=?
            AND p.Trang_Thai='Đã Phân Công' AND c.Trang_Thai='Đã Giữ Chỗ'",[$booking,$detail,$start,$end,$worker])->fetchColumn()) continue;
        kiemTraLichChamSoc(database(),$worker,$branch,$start,$end,['spa:'.$detail]);
        $done = $i!==2;
        querySample("UPDATE Dat_Lich SET Trang_Thai='Đang Thực Hiện',Ma_NV_Tiep_Nhan=?,Gio_Hen_Tiep_Nhan=?,Thoi_Diem_Tiep_Nhan=?,Ngay_Cap_Nhat=? WHERE Ma_DL=?",
            [$desk,$start,$start,$start,$booking]);
        $state = $done?'Hoàn Thành':'Đang Thực Hiện';
        querySample("UPDATE CT_Dat_DV SET Trang_Thai='Đang Thực Hiện',Ngay_Cap_Nhat=? WHERE Ma_CT_DV=?",[$start,$detail]);
        querySample('UPDATE PC_DV SET Trang_Thai=?,Bat_Dau_Thuc_Te=?,Ket_Thuc_Thuc_Te=? WHERE Ma_CT_DV=?',
            [$state,$start,$done?$end:null,$detail]);
        if ($done) {
            querySample("UPDATE CT_Dat_DV SET Trang_Thai='Hoàn Thành',Ngay_Cap_Nhat=? WHERE Ma_CT_DV=?",[$end,$detail]);
            billSample($booking,$end,$desk,$i===3);
        }
    }

    $rooms = querySample("SELECT Ma_Phong FROM Phong WHERE Ma_CN=? AND Ma_Loai_Phong='LP01' ORDER BY Ten_Phong",[$branch])->fetchAll(PDO::FETCH_COLUMN);
    if (count($rooms)!==10) throw new RuntimeException('Cần 10 phòng Cozy.');
    foreach (array_slice($rooms,0,9) as $index=>$room) {
        $slot = $prefix+40+$index;
        $booking = 'DL'.$slot;
        $detail = 'DP'.$slot;
        $pet = sprintf('%04d',($test ? 381 : 391)+$index);
        $held = $index>=7;
        $checkIn = $held ? '2026-12-27 09:00:00' : "$previous 09:30:00";
        $days = $held || $index<2 ? 1 : 3;
        $checkout = addMinutes($checkIn,1440*$days);
        $total = $days===3?720000:250000;
        $worker = $index===2 ? $staff[3] : $staff[0];
        $header = querySample('SELECT * FROM Dat_Lich WHERE Ma_DL=? FOR UPDATE',[$booking])->fetch();
        if (!$header) {
            if (querySample("SELECT 1 FROM CT_Dat_Phong WHERE Ma_Phong=? AND Trang_Thai<>'Đã Hủy'
                AND Nhan_Phong_Du_Kien<? AND Tra_Phong_Du_Kien>?",[$room,$checkout,$checkIn])->fetchColumn()) {
                throw new RuntimeException("Trùng phòng $room");
            }
            $stamp = $held ? null : $checkIn;
            querySample("INSERT INTO Dat_Lich(Ma_DL,Ma_KH,Ma_CN,Trang_Thai,Tong_Tien,Tien_Coc_Yeu_Cau,Ma_NV_Duyet,Ngay_Duyet,Ngay_Tao,
                Ngay_Cap_Nhat,Ma_NV_Tiep_Nhan,Gio_Hen_Tiep_Nhan,Thoi_Diem_Tiep_Nhan) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [$booking,'KH'.$pet,$branch,$held?'Đã Xác Nhận':'Đang Thực Hiện',$total,$total/2,$desk,$created,$created,$stamp??$created,$held?null:$desk,$stamp,$stamp]);
            paySample($booking,'Đặt Cọc',$total/2,$created,$desk);
            querySample("INSERT INTO CT_Dat_Phong(Ma_CT_DP,Ma_DL,Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Nhan_Phong_Thuc_Te,
                Don_Gia_Khi_Dat,Ma_BG,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,So_Luong_Tinh_Gia,Trang_Thai,Ngay_Tao,Ngay_Cap_Nhat)
                VALUES(?,?,?,?,?,?,?,?,?,30000,1,?,?,?)",[$detail,$booking,$room,$checkIn,$checkout,$stamp,$total,$days===3?'BG13':'BG12',
                24*$days,$held?'Đã Giữ Chỗ':'Đang Lưu Trú',$created,$stamp??$created]);
            querySample('INSERT INTO CT_TC_Dat_Phong(Ma_CT_DP,Ma_TC) VALUES(?,?)',[$detail,'TC'.$pet]);
            if ($held) continue;
            querySample('INSERT INTO PC_Luu_Tru(Ma_CT_DP,Ma_NV_Giao,Ma_NV_Thuc_Hien,Thoi_Diem_Giao) VALUES(?,?,?,?)',[$detail,$desk,$worker,$created]);
        } elseif ($header['Ma_CN']!==$branch || $header['Ma_KH']!=='KH'.$pet || $header['Ngay_Tao']!==$created) {
            throw new RuntimeException("Trùng mã $booking");
        } elseif ($held || $header['Trang_Thai']!=='Đang Thực Hiện') continue;
        $pc = querySample('SELECT * FROM PC_Luu_Tru WHERE Ma_CT_DP=? FOR UPDATE',[$detail])->fetch();
        if (!$pc || $pc['Ma_NV_Thuc_Hien']!==$worker || $pc['Thoi_Diem_Giao']!==$created) continue;
        $taskList = $index===2 ? [
            [$day,'08:40','Cho ăn sáng','Ăn Uống'],[$day,'10:00','Vệ sinh trong kỳ','Vệ Sinh'],
            [$future,'14:00','Vận động','Vận Động'],[$future,'17:00','Cho ăn chiều','Ăn Uống']
        ] : [[$day,['09:05','09:20','10:00','10:15','10:30','10:45','11:00'][$index],'Cho ăn sáng','Ăn Uống']];
        foreach ($taskList as $j=>[$date,$clock,$title,$type]) {
            $from = "$date $clock:00";
            $end = addMinutes($from,10);
            $task = 'NVLT'.$slot.$j;
            $saved = querySample('SELECT Ma_CT_DP,Ma_TC,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Trang_Thai
                FROM Nhat_Ky_Luu_Tru WHERE Ma_NVLT=? FOR UPDATE',[$task])->fetch();
            if ($saved && ($saved['Ma_CT_DP']!==$detail || $saved['Ma_TC']!=='TC'.$pet
                || $saved['Bat_Dau_Du_Kien']!==$from || $saved['Ket_Thuc_Du_Kien']!==$end)) {
                throw new RuntimeException("Nhiệm vụ $task đã đổi hoặc trùng mã. Dừng chuẩn bị.");
            }
            $current = $saved['Trang_Thai'] ?? null;
            if (!$current) {
                // Một ca khác có thể tiếp quản các việc cuối ngày.
                $assignee = !$test && $index===2 && $j===3 ? 'NV0012' : $worker;
                kiemTraLichChamSoc(database(),$assignee,$branch,$from,$end);
                querySample("INSERT INTO Nhat_Ky_Luu_Tru(Loai_Ban_Ghi,Ma_NVLT,Ma_CT_DP,Ma_TC,Loai_Hoat_Dong,Ten_Cong_Viec,
                    Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Trang_Thai) VALUES('Nhiệm Vụ',?,?,?,?,?,?,?,'Chưa Thực Hiện')",
                    [$task,$detail,'TC'.$pet,$type,$title,$from,$end]);
            }
            if ($now<$end || $j>=2 || ($current && $current!=='Chưa Thực Hiện')) continue;
            kiemTraLichChamSoc(database(),$worker,$branch,$from,$end,['luu-tru:'.$task]);
            querySample("UPDATE Nhat_Ky_Luu_Tru SET Trang_Thai='Đang Thực Hiện',Ma_NV=?,Bat_Dau_Thuc_Te=? WHERE Ma_NVLT=? AND Trang_Thai='Chưa Thực Hiện'",[$worker,$from,$task]);
            querySample("UPDATE Nhat_Ky_Luu_Tru SET Trang_Thai='Hoàn Thành',Thoi_Diem=?,Noi_Dung=? WHERE Ma_NVLT=? AND Ma_NV=?",[$end,'Hoàn thành: '.$title,$task,$worker]);
        }
        if ($index===2 && $now>="$day 09:20:00" && !querySample("SELECT 1 FROM Nhat_Ky_Luu_Tru WHERE Ma_CT_DP=? AND Loai_Ban_Ghi='Phát Sinh'",[$detail])->fetchColumn()) {
            querySample("INSERT INTO Nhat_Ky_Luu_Tru(Loai_Ban_Ghi,Ma_CT_DP,Ma_TC,Ma_NV,Loai_Hoat_Dong,Thoi_Diem,Noi_Dung)
                VALUES('Phát Sinh',?,?,?,'Sức Khỏe',?,'Thú uống nước bình thường, tiếp tục theo dõi.')",[$detail,'TC'.$pet,$worker,"$day 09:20:00"]);
        }
        if ($index<2 && $now>=$checkout && querySample("SELECT 1 FROM CT_Dat_Phong WHERE Ma_CT_DP=? AND Trang_Thai='Đang Lưu Trú' FOR UPDATE",[$detail])->fetchColumn()) {
            kiemTraNhiemVuTraPhong(database(),$detail,$checkout);
            querySample("UPDATE CT_Dat_Phong SET Trang_Thai='Hoàn Thành',Tra_Phong_Thuc_Te=?,Ngay_Cap_Nhat=? WHERE Ma_CT_DP=?",[$checkout,$checkout,$detail]);
            querySample("INSERT INTO Cong_Viec_Ve_Sinh(Ma_CT_DP,Ma_NV,Ngay_Tao) VALUES(?,?,?)",[$detail,$worker,$checkout]);
            querySample("UPDATE Phong SET Trang_Thai='Đang Vệ Sinh' WHERE Ma_Phong=? AND Ma_CN=? AND Trang_Thai='Sẵn Sàng'",[$room,$branch]);
            billSample($booking,$checkout,$desk,$index===1);
        }
    }
    foreach (['DL','DP','DV'] as $series) {
        querySample('UPDATE Bo_Dem_Dinh_Danh SET So_Cuoi=GREATEST(So_Cuoi,?) WHERE Tien_To=?',[$prefix+48,$series]);
    }
});
echo "$schema $branch $now\n";
