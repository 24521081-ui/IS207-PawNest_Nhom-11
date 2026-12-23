<?php
declare(strict_types=1);

function tenKhachBookingMau(): array
{
    return [
        1 => ['a', 'Nguyễn Hoàng Anh'],
        2 => ['b', 'Trần Minh Thư'],
        3 => ['c', 'Phạm Minh An'],
        4 => ['d', 'Lê Ngọc Mai'],
    ];
}

function chuanHoaTenKhachBookingMau(PDO $pdo): int
{
    $count = 0;
    $statement = $pdo->prepare("UPDATE Khach_Hang k JOIN Tai_Khoan t USING(Ma_TK)
        SET k.Ho_Ten=IF(k.Ho_Ten=?, ?, k.Ho_Ten),
            t.Ho_Ten=IF(t.Ho_Ten=?, ?, t.Ho_Ten)
        WHERE k.Ma_KH=? AND t.Ma_VT='VT01' AND k.Ghi_Chu='BOOKING_FINAL_SAMPLE'
        AND k.Email=? AND t.Email=? AND (k.Ho_Ten=? OR t.Ho_Ten=?)");
    foreach (tenKhachBookingMau() as $number => [$suffix,$name]) {
        $old = 'Booking demo '.strtoupper($suffix);
        $email = "booking-final-$suffix@example.invalid";
        $statement->execute([$old,$name,$old,$name,sprintf('KHbf%016d',$number),$email,$email,$old,$old]);
        $count += $statement->rowCount();
    }
    return $count;
}

function kichBanTuanLeTan(DateTimeImmutable $reference): array
{
    $pets = [
        ['KH00001','TC01','TC11','LP02'], ['KH00002','TC12',null,'LP01'],
        ['KH00003','TC03','TC23','LP02'], ['KH00004','TC24',null,'LP03'],
        ['KH00005','TC05',null,'LP03'], ['KH00008','TC08',null,'LP01'],
        ['KH00009','TC19',null,'LP03'], ['KH00010','TC10',null,'LP03'],
        ['KH00005','TC25',null,'LP02'], ['KH00002','TC22',null,'LP02'],
        ['KH00007','TC07',null,'LP02'], ['KH00010','TC20',null,'LP01'],
    ];
    $first = $reference->modify('-'.$reference->format('w').' days')->setTime(0,0);
    $policy = chinhSachGrooming();
    [$open] = array_map('intval', explode(':', $policy['gio_mo']));
    $hours = [1,1,1,2,3,4,5,5,6,7,8,8];
    $rows = [];
    foreach ([-6,-5,-2,0,1,2,3,4,5,6,8,11,13] as $offset) {
        $focus = $offset >= 0 && $offset <= 6;
        $date = $first->modify("$offset days");
        $total = $focus ? count($pets)-($offset%3) : 3;
        $rotation = (int)$date->format('z')+(int)$date->format('Y');
        for ($index=0; $index<$total; $index++) {
            [$customer,$pet,$second,$room] = $pets[($index+$rotation*2)%count($pets)];
            $hour = $open+$hours[$index];
            $start = $date->setTime($hour,0);
            $end = $start->modify('+4 hours');
            if ($end->format('H:i')>$policy['gio_dong']) continue;
            $stage = $end->modify('+5 minutes') <= $reference ? 'lich_su' : 'sap_nhan';
            $rows[] = [
                'So'=>$index+1, 'Buoc'=>$stage, 'Ma_CN'=>'CN02', 'Ma_KH'=>$customer, 'Thu_1'=>$pet,
                'Thu_2'=>$second, 'DV'=>null, 'LP'=>$room, 'So_Gio'=>4, 'Ngay'=>(int)$reference->setTime(0,0)->diff($date)->format('%r%a'),
                'Gio'=>$hour, 'Voucher'=>null, 'Phu_Thu'=>0,
                'Phut_Dat_Truoc'=>($rotation*13+$index*29)%221,
                'Ma_DL'=>'DLrw'.$date->format('Ymd').sprintf('%04d',$index+1),
            ];
        }
    }
    $limits = [[2,1,0],[1,1,0],[2,0,1],[3,1,1],[2,1,0],[1,1,0],[3,1,1]];
    $selected = [];
    foreach ([...kichBanBoSungTuanLeTan($reference, $first, $open), ...$rows] as $row) {
        $day = $reference->modify(sprintf('%+d days',$row['Ngay']));
        if ($day >= $first && $day < $first->modify('+7 days')) {
            $weekday = (int)$day->format('w');
            $category = $row['DV'] ? ($row['LP'] ? 2 : 0) : 1;
            if ($limits[$weekday][$category] <= 0) continue;
            $limits[$weekday][$category]--;
        }
        $selected[] = $row;
    }
    return $selected;
}

function kichBanBoSungTuanLeTan(DateTimeImmutable $reference, DateTimeImmutable $first, int $openingHour): array
{
    $candidates = [
        ['KH00001','TC21',null,'LP02'], ['KH00003','TC13',null,'LP03'],
        ['KH00004','TC14',null,'LP02'], ['KH00005','TC15',null,'LP01'],
        ['KH00006','TC06','TC16','LP02'], ['KH00001','TC11',null,'LP01'],
        ['KH00002','TC12',null,'LP01'], ['KH00003','TC03',null,'LP01'],
        ['KH00004','TC24',null,'LP03'], ['KH00005','TC25',null,'LP02'],
        ['KH00007','TC07',null,'LP02'], ['KH00009','TC19',null,'LP03'],
        ['KH00010','TC20',null,'LP01'], ['KH00002','TC22',null,'LP02'],
        ['KH00001','TC01',null,'LP01'], ['KH00003','TC23',null,'LP02'],
    ];
    $rows = [];
    $today = $reference->setTime(0, 0);
    $policy = chinhSachGrooming();
    $make = static function (DateTimeImmutable $date, int $index, array $pet, int $hour, int $duration, ?string $service, ?string $room, string $stage) use ($today): array {
        return [
            'So'=>$index, 'Buoc'=>$stage, 'Ma_CN'=>'CN02', 'Ma_KH'=>$pet[0], 'Thu_1'=>$pet[1],
            'Thu_2'=>$pet[2], 'DV'=>$service, 'LP'=>$room, 'So_Gio'=>$duration,
            'Ngay'=>(int)$today->diff($date)->format('%r%a'), 'Gio'=>$hour, 'Theo_Khung_Gio'=>true,
            'Voucher'=>null, 'Phu_Thu'=>0, 'Phut_Dat_Truoc'=>((int)$date->format('z')*17+$index*37)%223,
            'Ma_DL'=>'DLrx'.$date->format('Ymd').sprintf('%04d',$index),
        ];
    };
    $firstArrival = $today->setTime($openingHour, 0);
    if ($firstArrival <= $reference && $reference < $firstArrival->modify('+3 hours')) {
        $rows[] = $make($today,90,$candidates[3],$openingHour,3,null,'LP01','da_nhan');
        $rows[] = $make($today,91,$candidates[2],$openingHour,2,null,'LP02','sap_nhan');
    }
    if ($firstArrival->modify('+5 minutes') <= $reference) {
        $rows[] = $make($today->modify('-1 day'),92,$candidates[0],$openingHour,24,null,'LP02','cho_tra');
    }
    $offsets = [0,0,1,2,2,3,4,4,5,5,6,7,7,8,9,9];
    for ($day=0; $day<7; $day++) {
        $date=$first->modify("$day days");
        $total=$date==$today ? count($candidates) : count($candidates)-($day%3);
        for ($index=0; $index<$total; $index++) {
            $pet=$candidates[($index + 3*(int)$date->format('z')) % count($candidates)];
            $hour=$openingHour+$offsets[$index];
            $start=$date->setTime($hour,0);
            $duration=$index%4===0?2:3;
            $end=$start->modify("+$duration hours");
            if ($end->format('H:i')>$policy['gio_dong']) continue;
            $service=$index%5===0 || $index%7===3 ? 'DV01' : null;
            $room=$service && $index%5===0 && !$pet[2] ? null : $pet[3];
            $stage=$end->modify('+5 minutes') <= $reference ? 'lich_su' : 'sap_nhan';
            $rows[]=$make($date,$index+1,$pet,$hour,$duration,$service,$room,$stage);
        }
    }
    return $rows;
}

