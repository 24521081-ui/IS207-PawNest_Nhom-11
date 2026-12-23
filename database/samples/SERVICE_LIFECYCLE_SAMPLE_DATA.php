<?php
declare(strict_types=1);

// Chỉ chạy từ CLI trên bản development. SQL đi kèm là danh sách kịch bản chỉ đọc.
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__.'/../../app/Controllers/VongDoiDichVuController.php';
require_once __DIR__.'/RECEPTION_DEMO_WEEK.php';
require_once __DIR__.'/RECEPTION_ASSIGNMENT_SAMPLE_DATA.php';
require_once __DIR__.'/RECEPTION_INTAKE_SAMPLE_DATA.php';
require_once __DIR__.'/RECEPTION_VISITS_20261223.php';

function kiemTraMau(bool $ok, string $message): void
{
    if (!$ok) {
        throw new RuntimeException($message);
    }
}

function xuMau(string $value): int
{
    return (int)str_replace('.', '', $value);
}

/** Chỉ chỉnh đồng hồ phiên CLI cho timestamp mặc định, trigger và hóa đơn lịch sử. */
function thoiDiemMau(PDO $db, DateTimeImmutable $time, DateTimeImmutable $now): void
{
    kiemTraMau($time <= $now, 'Không được ghi sự kiện thực tế trong tương lai.');
    $db->exec('SET SESSION timestamp = '.$time->getTimestamp());
}

function lichMau(PDO $db, array $row, DateTimeImmutable $now): array
{
    $minute = $now->setTime((int)$now->format('H'), (int)$now->format('i'));
    $slot = $minute->setTime((int)$minute->format('H'), (int)$minute->format('i') < 30 ? 0 : 30);
    // Ngoài giờ, minh họa công việc cuối ca còn mở, không xếp Grooming ban đêm.
    $start = !empty($row['Theo_Khung_Gio']) ? $minute->modify($row['Ngay'].' days')->setTime((int)$row['Gio'],0) : match ($row['Buoc']) {
        'sap_nhan' => $row['Gio'] === null ? $minute->modify('+30 minutes')
            : $minute->modify($row['Ngay'].' days')->setTime((int)$row['Gio'], 0),
        'da_nhan' => $minute->modify('-10 minutes'),
        'dang_o' => $minute->modify('-6 hours'),
        'mot_phan' => $minute->modify('-2 hours'),
        'cho_tra' => $minute->modify('-255 minutes'),
        'dang_lam' => $slot->format('H:i') < '08:00' ? $slot->modify('-1 day')->setTime(18,0)
            : min($slot, $slot->setTime(18,0)),
        default => $minute->modify($row['Ngay'].' days')->setTime((int)$row['Gio'], 0),
    };
    if ($row['LP'] && $row['Buoc']==='dang_o' && empty($row['Theo_Khung_Gio'])) {
        $policy = chinhSachGrooming();
        [$openHour,$openMinute] = array_map('intval',explode(':',$policy['gio_mo']));
        [$closeHour,$closeMinute] = array_map('intval',explode(':',$policy['gio_dong']));
        $open = $start->setTime($openHour,$openMinute);
        $close = $start->setTime($closeHour,$closeMinute)->modify('-1 hour');
        $start = $start<$open ? ($open<=$now ? $open : $close->modify('-1 day')) : min($start,$close);
    }
    // Sau chiến dịch, giữ ví dụ lịch sử nằm trong đợt phát hành gốc.
    if ($row['Voucher']) {
        $until = truyVanDichVu($db, 'SELECT Ket_Thuc FROM Voucher WHERE Ma_Voucher=? FOR UPDATE',
            [$row['Voucher']])->fetchColumn();
        kiemTraMau((bool)$until, 'Thiếu voucher nền.');
        $start = min($start, (new DateTimeImmutable($until))->modify('-5 days')->setTime((int)$row['Gio'], 0));
    }
    $leadMinutes = $row['Phut_Dat_Truoc'] ?? 0;
    $created = match ($row['Buoc']) {
        'giu_cho' => $now,
        'het_han', 'da_huy' => $now->modify('-20 minutes'),
        'cho_duyet' => $now->modify('-3 minutes'),
        default => min($now->modify('-'.(120+$leadMinutes).' minutes'), $start->modify('-'.(180+$leadMinutes).' minutes')),
    };
    return [$created, $start, $start->modify('+'.$row['So_Gio'].' hours')];
}

function nhanVienMau(PDO $db, string $branch, string $role, string $email): string
{
    $id = truyVanDichVu($db, "SELECT n.Ma_NV FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
        WHERE n.Ma_CN=? AND t.Ma_VT=? AND t.Email=? AND t.Trang_Thai='Hoạt Động'
        AND n.Trang_Thai='Đang Làm Việc' FOR UPDATE", [$branch,$role,$email])->fetchColumn();
    kiemTraMau((bool)$id, "Thiếu nhân sự demo hợp lệ $role tại $branch.");
    return $id;
}

/** Dùng báo giá thật cho cả lịch quá khứ. Mốc đặt trước được tính theo Ngay_Tao của mẫu. */
function baoGiaMau(PDO $db, array $row, array $pets, DateTimeImmutable $start, DateTimeImmutable $end,
    DateTimeImmutable $now): array
{
    $kh = $row['Ma_KH'];
    $cn = $row['Ma_CN'];
    $room = $spa = null;
    $roomCost = $spaCost = 0;
    if ($row['LP']) {
        $input = kiemTraInputLuuTru([
            'hinh_thuc'=>'luu-tru', 'ma_cn'=>$cn, 'ma_thu_cung'=>$pets,
            'nhan_phong'=>$start->format(DATE_ATOM), 'tra_phong'=>$end->format(DATE_ATOM),
            'nhom_phong'=>[['Ma_Loai_Phong'=>$row['LP'], 'Ma_TC'=>$pets, 'Dong_Y_O_Chung'=>count($pets)>1]],
        ], true, false);
        khoaDuLieuLuuTru(['Input'=>$input, 'Quote'=>['Context'=>['Chi_Nhanh'=>['Ma_CN'=>$cn]]]], $db);
        $quote = baoGiaLuuTru($kh, $input, $db);
        $room = taoPhuongAnLuuTru($kh, $input, $quote, $db);
        $roomCost = xuMau($quote['Bao_Gia']['Tong_Tien']);
    }
    if ($row['DV']) {
        $clients = $room ? [$pets[0]] : $pets;
        $delivery = match ($row['Buoc']) {
            'mot_phan' => $now->modify('+1 day')->setTime(11, 0),
            default => $room ? $start->modify('+1 hour') : $start,
        };
        $input = kiemTraYeuCauGrooming([
            'hinh_thuc'=>'spa', 'ma_thu_cung'=>$clients, 'ma_cn'=>$cn,
            'lua_chon'=>array_map(fn($pet)=>['ma_tc'=>$pet, 'ma_dv'=>[$row['DV']]], $clients),
            'gio_giao_mong_muon'=>$delivery->format(DATE_ATOM),
        ], false, false);
        khoaDuLieuGrooming(['Input'=>$input, 'Quote'=>['Context'=>['Chi_Nhanh'=>['Ma_CN'=>$cn]]],
            'Chi_Tiet'=>[['Ma_DV'=>$row['DV']]]], $db);
        $quote = baoGiaGrooming($kh, $input, $db);
        kiemTraMau($quote['Ket_Qua']==='FEASIBLE' && $quote['Gio_Giao_De_Xuat']===$input['gio_giao_mong_muon'],
            "Không còn công suất đúng giờ tại $cn. Kết quả: ".$quote['Ket_Qua'].'. '.$quote['Ly_Do']);
        $spa = taoDuLieuPhuongAnGrooming($kh, $input, $quote, $db);
        $spaCost = xuMau($quote['Tong_Tien']);
        if ($room) {
            $windows = cuaSoGroomingTrongLuuTru($start, $end);
            $last = new DateTimeImmutable($quote['Gio_Nhan_Du_Kien']);
            kiemTraMau((bool)array_filter($windows, fn($w)=>$w['start']*60 <= $delivery->getTimestamp()
                && $w['end']*60 >= $last->getTimestamp()), 'Grooming nằm ngoài kỳ lưu trú.');
        }
    }
    return [$room, $spa, $roomCost, $spaCost];
}

function giuChoMau(PDO $db, array $row, ?array $room, ?array $spa, int $roomCost, int $spaCost): void
{
    $id = $row['Ma_DL'];
    $discount = 0;
    if ($row['Voucher']) {
        $scope = $room ? 'Lưu Trú' : 'Grooming';
        $subtotal = tienBookingTuDonVi($room ? $roomCost : $spaCost);
        truyVanDichVu($db, "CALL sp_kiem_tra_voucher(?,?,?,'Trực Tuyến',?,0,@giam_mau)",
            [$row['Voucher'],$row['Ma_KH'],$scope,$subtotal])->closeCursor();
        $discount = xuMau($db->query('SELECT @giam_mau')->fetchColumn());
        kiemTraMau($discount>0, 'Voucher không tạo khoản giảm hợp lệ.');
    }
    $deposit = soTienCocThu(tienBookingTuDonVi($roomCost+$spaCost-$discount));
    chenHeaderDatLich($id, $row['Ma_KH'], $row['Ma_CN'], tienBookingTuDonVi($roomCost+$spaCost), $db);
    if ($room) {
        chenChiTietLuuTru($id, $room, $db);
    }
    if ($spa) {
        chenChiTietGrooming($id, $spa['Chi_Tiet'], $db);
    }
    truyVanDichVu($db, 'UPDATE Dat_Lich SET Han_Thanh_Toan=NOW()+INTERVAL 300 SECOND,
        Tien_Coc_Yeu_Cau=?,Ma_Voucher=?,Giam_Gia=?,Ghi_Chu=? WHERE Ma_DL=?',
        [$deposit,$row['Voucher'],tienBookingTuDonVi($discount),$row['Nhan'],$id]);
    foreach (['CT_Dat_DV','CT_Dat_Phong'] as $table) {
        truyVanDichVu($db, "UPDATE $table SET Trang_Thai='Đã Giữ Chỗ' WHERE Ma_DL=?", [$id]);
    }
    truyVanDichVu($db, "INSERT INTO Thanh_Toan
        (Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Cong_Thanh_Toan,Request_Key,Ghi_Chu)
        VALUES(?,?,'Đặt Cọc','Trực Tuyến',?,'PAWNEST_DEMO',?,'Dữ liệu mẫu, giao dịch thử')",
        [capMaDinhDanh($db,'TT'),$id,$deposit,'booking-demo:'.$id]);
}

function ghiChamSocMau(PDO $db, array $row, array $pets, ?array $room, ?array $spa, string $desk,
    DateTimeImmutable $start, DateTimeImmutable $end, DateTimeImmutable $now): DateTimeImmutable
{
    $id = $row['Ma_DL'];
    $stage = $row['Buoc'];
    $cn = $row['Ma_CN'];
    $number = substr($cn,2);
    $care = nhanVienMau($db, $cn, 'VT03', "cs$number@pawnest.test");
    $done = in_array($stage,['lich_su','con_no','cho_tra'],true);
    if ($room) {
        $dp = $room['Chi_Tiet_Phong'][0]['Ma_CT_DP'];
        truyVanDichVu($db,'INSERT INTO PC_Luu_Tru(Ma_CT_DP,Ma_NV_Giao,Ma_NV_Thuc_Hien) VALUES(?,?,?)',
            [$dp,$desk,$care]);
        $notes = [[15,'Nghỉ Ngơi','Đã làm quen với phòng và ổ nằm.'],[45,'Ăn Uống','Đã ăn hết phần ăn và uống nước.']];
        if (str_starts_with($row['Nhan'],'SERVICE_LIFECYCLE_SAMPLE DLrw')) {
            $notes[] = [60,'Vệ Sinh','Đã thay tấm lót và dọn khu vực nghỉ.'];
            $notes[] = [75,'Sức Khỏe','Quan sát tỉnh táo, ăn uống bình thường.'];
        }
        foreach ($notes as [$minutes,$kind,$text]) {
            thoiDiemMau($db, $start->modify("+$minutes minutes"), $now);
            foreach ($pets as $pet) {
                truyVanDichVu($db, 'INSERT INTO Nhat_Ky_Luu_Tru(Ma_CT_DP,Ma_TC,Ma_NV,Loai_Hoat_Dong,Noi_Dung)
                    VALUES(?,?,?,?,?)', [$dp,$pet,$care,$kind,$text]);
            }
        }
    }
    if ($stage!=='mot_phan') {
        foreach ($spa['Chi_Tiet']??[] as $i=>$line) {
            $worker = $i ? nhanVienMau($db,$cn,'VT03',"booking-final-care-cn$number-2@example.invalid") : $care;
            $from = $line['Bat_Dau_Du_Kien'];
            $to = $line['Ket_Thuc_Du_Kien'];
            $ct = $line['Ma_CT_DV'];
            if (isset($row['Ma_Mau'])) {
                $worker = nhanVienCaMau($db,$cn,$row['DV'],$from,$to);
                kiemTraMau($worker!==null,'Không có ca mẫu phù hợp cho Grooming.');
            }
            $busy = truyVanDichVu($db, "SELECT 1 FROM PC_DV pc JOIN CT_Dat_DV s USING(Ma_CT_DV)
                WHERE pc.Ma_NV_Thuc_Hien=? AND pc.Trang_Thai<>'Đã Hủy'
                AND ((s.Bat_Dau_Du_Kien<? AND s.Ket_Thuc_Du_Kien>?) OR
                    (pc.Bat_Dau_Thuc_Te<? AND (pc.Ket_Thuc_Thuc_Te IS NULL OR pc.Ket_Thuc_Thuc_Te>?))) LIMIT 1",
                [$worker,$to,$from,$to,$from])->fetchColumn();
            kiemTraMau(!$busy, 'Nhân viên đã có việc trùng giờ.');
            if ($room) {
                thoiDiemMau($db, $start->modify('+5 minutes'), $now);
            }
            truyVanDichVu($db, 'INSERT INTO PC_DV(Ma_PC_DV,Ma_CT_DV,Ma_NV_Giao,Ma_NV_Thuc_Hien) VALUES(?,?,?,?)',
                ['PC'.substr($ct,2),$ct,$desk,$worker]);
            if ($stage==='da_giao') {
                continue;
            }
            thoiDiemMau($db, new DateTimeImmutable($from), $now);
            truyVanDichVu($db, "UPDATE CT_Dat_DV SET Trang_Thai='Đang Thực Hiện' WHERE Ma_CT_DV=?", [$ct]);
            truyVanDichVu($db, "UPDATE PC_DV SET Trang_Thai='Đang Thực Hiện',Bat_Dau_Thuc_Te=NOW() WHERE Ma_CT_DV=?", [$ct]);
            if ($stage!=='dang_lam') {
                $finish = new DateTimeImmutable($to);
                thoiDiemMau($db, $finish, $now);
                truyVanDichVu($db, "UPDATE CT_Dat_DV SET Trang_Thai='Hoàn Thành' WHERE Ma_CT_DV=?", [$ct]);
                truyVanDichVu($db, "UPDATE PC_DV SET Trang_Thai='Hoàn Thành',Ket_Thuc_Thuc_Te=NOW() WHERE Ma_CT_DV=?", [$ct]);
                if (!$room) {
                    $end = $finish;
                }
            }
        }
    }
    if ($room && $done) {
        thoiDiemMau($db, $end, $now);
        truyVanDichVu($db, "UPDATE CT_Dat_Phong SET Trang_Thai='Hoàn Thành',Tra_Phong_Thuc_Te=NOW() WHERE Ma_CT_DP=?", [$dp]);
    }
    return $end;
}

function ketToanMau(PDO $db, array $row, string $desk, DateTimeImmutable $finish, DateTimeImmutable $now): void
{
    $id = $row['Ma_DL'];
    $actor = ['Ma_VT'=>'VT02','Ma_NV'=>$desk,'Ma_CN'=>$row['Ma_CN']];
    if ($row['Phu_Thu']) {
        $spaEnd = new DateTimeImmutable(truyVanDichVu($db, 'SELECT MAX(pc.Ket_Thuc_Thuc_Te)
            FROM CT_Dat_DV s JOIN PC_DV pc USING(Ma_CT_DV) WHERE s.Ma_DL=?', [$id])->fetchColumn());
        thoiDiemMau($db, $spaEnd->modify('-20 minutes'), $now);
        truyVanDichVu($db, "INSERT INTO Phu_Thu_Dat_Lich(Ma_PT,Ma_DL,Ma_NV_De_Xuat,Loai_Phu_Thu,Noi_Dung,So_Tien)
            VALUES(?,?,?,'Chăm Sóc Bổ Sung','Gỡ rối lông bổ sung',?)", ['PT'.substr($id,2),$id,$desk,$row['Phu_Thu']]);
        thoiDiemMau($db, $spaEnd->modify('-15 minutes'), $now);
        truyVanDichVu($db, "UPDATE Phu_Thu_Dat_Lich SET Trang_Thai='Đã Xác Nhận',Ngay_Phan_Hoi=NOW()
            WHERE Ma_DL=? AND Trang_Thai='Chờ Xác Nhận'", [$id]);
    }
    thoiDiemMau($db, $finish->modify('+1 minute'), $now);
    truyVanDichVu($db, 'CALL sp_lap_hoa_don_dat_lich(?,?)', [capMaDinhDanh($db,'HD'),$id])->closeCursor();
    $data = chiTietVongDoiDichVu($db,$actor,$id);
    $bill = $data['Hoa_Don'];
    $head = $data['Dat_Lich'];
    $net = xuMau($head['Tong_Tien'])-xuMau($head['Giam_Gia'])+(int)$row['Phu_Thu']*100;
    $balance = $data['Chi_Phi']['Con_Lai'];
    kiemTraMau($bill['Trang_Thai']==='Đã Phát Hành' && xuMau($bill['Tong_Tien'])===$net
        && xuMau($balance)===$net-xuMau($head['Tien_Coc_Yeu_Cau']) && xuMau($balance)>0,
        'Hóa đơn, cọc hoặc số dư không khớp.');
    if ($row['Buoc']==='con_no') {
        return;
    }
    thoiDiemMau($db, $finish->modify('+3 minutes'), $now);
    ghiThanhToanConLaiThu($db, $id, $balance);
    kiemTraMau(chiTietVongDoiDichVu($db,$actor,$id)['Chi_Phi']['Con_Lai']==='0.00','Còn công nợ.');
    if ($row['Buoc']==='lich_su') {
        // Ảnh chụp sau bàn giao và vệ sinh. Không đổi trạng thái hiện tại của phòng nền.
        thoiDiemMau($db, $finish->modify('+5 minutes'), $now);
        if (coNguonBanGiaoDatLich($db)) {
            truyVanDichVu($db,'INSERT INTO Ban_Giao_Dat_Lich(Ma_DL,Ma_NV,Thoi_Diem) VALUES(?,?,NOW())',[$id,$desk]);
        }
        truyVanDichVu($db, "UPDATE Dat_Lich SET Trang_Thai='Hoàn Thành' WHERE Ma_DL=?", [$id]);
    }
}

function taoMauDichVu(PDO $db, array $row, DateTimeImmutable $now): void
{
    $id = $row['Ma_DL'];
    $cn = $row['Ma_CN'];
    $kh = $row['Ma_KH'];
    $stage = $row['Buoc'];
    $number = substr($cn,2);
    $desk = nhanVienMau($db, $cn, 'VT02', "lt$number@pawnest.test");
    $email = truyVanDichVu($db, "SELECT t.Email FROM Khach_Hang k JOIN Tai_Khoan t USING(Ma_TK)
        WHERE k.Ma_KH=? AND t.Ma_VT='VT01' AND t.Trang_Thai='Hoạt Động' FOR SHARE", [$kh])->fetchColumn();
    $expected = str_starts_with($kh,'KHbf') ? 'booking-final-'.chr(96+(int)substr($kh,-1)).'@example.invalid'
        : strtolower($kh).'@pawnest.test';
    kiemTraMau($email===$expected, 'Thiếu hoặc sai danh tính khách mẫu.');
    [$created,$start,$end] = lichMau($db,$row,$now);
    $pets = array_values(array_filter([$row['Thu_1'],$row['Thu_2']]));
    kiemTraMau($start>$created && (!$row['DV'] || $start->getTimestamp()-$created->getTimestamp()>=3600),
        'Không đủ thời gian đặt trước.');
    [$room,$spa,$roomCost,$spaCost] = baoGiaMau($db,$row,$pets,$start,$end,$now);
    thoiDiemMau($db,$created,$now);
    giuChoMau($db,$row,$room,$spa,$roomCost,$spaCost);
    if ($stage==='giu_cho') {
        return;
    }
    if (in_array($stage,['het_han','da_huy'],true)) {
        $expired = $stage==='het_han';
        thoiDiemMau($db,$created->modify($expired?'+301 seconds':'+90 seconds'),$now);
        giaiPhongGiuCho($id,$expired?'Hết hạn giữ chỗ':'Khách hủy giữ chỗ',$db);
        return;
    }
    thoiDiemMau($db,$created->modify('+60 seconds'),$now);
    $paid = truyVanDichVu($db, "UPDATE Thanh_Toan SET Trang_Thai='Thành Công',Thoi_Diem_TT=NOW(),
        Ma_Tham_Chieu_GD=CONCAT('DEMO-',Ma_TT) WHERE Ma_DL=? AND Cong_Thanh_Toan='PAWNEST_DEMO'
        AND Loai_GD='Đặt Cọc' AND Trang_Thai='Chờ Xác Nhận'", [$id]);
    kiemTraMau($paid->rowCount()===1 && layDatCocDatLich($id,$kh,$db)['Trang_Thai_Giu']==='DA_DAT_COC',
        'Chưa đủ cọc thử.');
    if ($stage==='cho_duyet') {
        return;
    }
    thoiDiemMau($db,$created->modify('+10 minutes'),$now);
    truyVanDichVu($db, "UPDATE Dat_Lich SET Trang_Thai='Đã Xác Nhận',Ma_NV_Duyet=?,Ngay_Duyet=NOW()
        WHERE Ma_DL=?", [$desk,$id]);
    if ($stage==='sap_nhan') {
        return;
    }
    if ($stage!=='da_giao') {
        thoiDiemMau($db,$room ? $start : $start->modify('-5 minutes'),$now);
        truyVanDichVu($db, "UPDATE Dat_Lich SET Trang_Thai='Đang Thực Hiện' WHERE Ma_DL=?", [$id]);
        if (coNguonTiepNhanDatLich($db)) {
            truyVanDichVu($db,'INSERT INTO Tiep_Nhan_Dat_Lich(Ma_DL,Ma_NV,Gio_Hen,Thoi_Diem) VALUES(?,?,?,NOW())',
                [$id,$desk,$start->format('Y-m-d H:i:s')]);
        }
        truyVanDichVu($db, "UPDATE CT_Dat_Phong SET Trang_Thai='Đang Lưu Trú',Nhan_Phong_Thuc_Te=NOW()
            WHERE Ma_DL=?", [$id]);
        if ($stage==='da_nhan') {
            return;
        }
    } else {
        thoiDiemMau($db,$created->modify('+15 minutes'),$now);
    }
    $finish = ghiChamSocMau($db,$row,$pets,$room,$spa,$desk,$start,$end,$now);
    if (in_array($stage,['con_no','cho_tra','lich_su'],true)) {
        ketToanMau($db,$row,$desk,$finish,$now);
    }
}

/** Cả khách trùng lịch khác loại và dữ liệu đã hoàn tất đều cần kiểm khi dựng lịch sử. */
function kiemTraTrungMau(PDO $db, string $id): void
{
    $active = dieuKienGiuChoDatLich('d');
    $sql = "WITH tai_nguyen AS (
        SELECT s.Ma_DL,s.Ma_TC,NULL Ma_Phong,
            LEAST(s.Bat_Dau_Du_Kien,COALESCE(pc.Bat_Dau_Thuc_Te,s.Bat_Dau_Du_Kien)) tu,
            GREATEST(s.Ket_Thuc_Du_Kien,COALESCE(pc.Ket_Thuc_Thuc_Te,s.Ket_Thuc_Du_Kien)) den
        FROM CT_Dat_DV s JOIN Dat_Lich d USING(Ma_DL) LEFT JOIN PC_DV pc USING(Ma_CT_DV)
        WHERE s.Trang_Thai<>'Đã Hủy' AND ($active OR s.Trang_Thai='Hoàn Thành' OR pc.Bat_Dau_Thuc_Te IS NOT NULL)
        UNION ALL
        SELECT r.Ma_DL,x.Ma_TC,r.Ma_Phong,
            LEAST(r.Nhan_Phong_Du_Kien,COALESCE(r.Nhan_Phong_Thuc_Te,r.Nhan_Phong_Du_Kien)),
            GREATEST(r.Tra_Phong_Du_Kien,COALESCE(r.Tra_Phong_Thuc_Te,r.Tra_Phong_Du_Kien))
        FROM CT_Dat_Phong r JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP) JOIN Dat_Lich d USING(Ma_DL)
        WHERE r.Trang_Thai<>'Đã Hủy' AND ($active OR r.Trang_Thai='Hoàn Thành' OR r.Nhan_Phong_Thuc_Te IS NOT NULL)
    ) SELECT 1 FROM tai_nguyen a JOIN tai_nguyen b ON a.Ma_DL<>b.Ma_DL
        AND (a.Ma_TC=b.Ma_TC OR a.Ma_Phong=b.Ma_Phong) AND a.tu<b.den AND a.den>b.tu WHERE a.Ma_DL=? LIMIT 1";
    kiemTraMau(!truyVanDichVu($db,$sql,[$id])->fetchColumn(), "Trùng phòng hoặc thú cưng của $id.");
}

function nhanLichMau(array $row): string
{
    $key = $row['Ma_Mau'] ?? $row['Ma_DL'];
    return 'SERVICE_LIFECYCLE_SAMPLE ' . (str_starts_with($key,'DLdeca') ? 'S'.sprintf('%02d',$row['So']) : $key);
}

function timMaLichMau(PDO $db, array $row): string|false
{
    $old = 'SERVICE_LIFECYCLE_SAMPLE ' . ($row['Ma_Mau'] ?? 'S'.sprintf('%02d',$row['So']));
    return truyVanDichVu($db,'SELECT Ma_DL FROM Dat_Lich WHERE Ma_CN=? AND Ma_KH=?
        AND (Ghi_Chu=? OR (Ma_DL=? AND Ghi_Chu=?)) ORDER BY Ma_DL LIMIT 1',
        [$row['Ma_CN'],$row['Ma_KH'],nhanLichMau($row),$row['Ma_DL'],$old])->fetchColumn();
}

function napMauDichVu(PDO $db, array $rows, bool $extra, ?DateTimeImmutable $reference = null, ?array &$unavailable = null): array
{
    $created = [];
    foreach ($rows as $row) {
        $row['Nhan'] = nhanLichMau($row);
        $id = $row['Ma_DL'];
        if (timMaLichMau($db,$row)) continue;
        if ($extra && $row['Buoc']==='giu_cho') {
            $held = truyVanDichVu($db, "SELECT 1 FROM Dat_Lich WHERE Ma_KH=? AND Ghi_Chu=?
                AND Trang_Thai='Chờ Duyệt' AND Han_Thanh_Toan>NOW() LIMIT 1",[$row['Ma_KH'],$row['Nhan']])->fetchColumn();
            kiemTraMau(!$held,'Đã có lượt S14 còn hạn. Kiểm tra lịch cũ trước khi tạo lượt khác.');
        }
        try {
            if ($unavailable !== null) $db->exec('SAVEPOINT reception_sample_candidate');
            $row['Ma_DL'] = capMaDinhDanh($db,'DL');
            $now = $reference ?? new DateTimeImmutable($db->query('SELECT NOW()')->fetchColumn());
            taoMauDichVu($db,$row,$now);
            if ($unavailable !== null) {
                kiemTraTrungMau($db,$row['Ma_DL']);
                $db->exec('RELEASE SAVEPOINT reception_sample_candidate');
            }
            $created[] = $row['Ma_DL'];
        } catch (Throwable $e) {
            if ($unavailable !== null && (($e instanceof LoiLuuTru && $e->getCode()===409)
                || ($e instanceof RuntimeException && (str_starts_with($e->getMessage(),'Trùng phòng hoặc thú cưng của ')
                    || str_starts_with($e->getMessage(),'Không còn công suất đúng giờ tại ')
                    || $e->getMessage()==='Không có ca mẫu phù hợp cho Grooming.'
                    || $e->getMessage()==='Nhân viên đã có việc trùng giờ.')))) {
                $db->exec('ROLLBACK TO SAVEPOINT reception_sample_candidate');
                $db->exec('RELEASE SAVEPOINT reception_sample_candidate');
                $unavailable[$id]=$e->getMessage();
                continue;
            }
            throw new RuntimeException($row['Nhan'].' / '.$e->getMessage(),0,$e);
        } finally {
            $db->exec('SET SESSION timestamp = 0');
        }
    }
    foreach ($created as $id) {
        kiemTraTrungMau($db,$id);
    }
    return $created;
}

try {
    date_default_timezone_set(chinhSachGrooming()['timezone']);
    $rowsFile = __DIR__.'/SERVICE_LIFECYCLE_SAMPLE_DATA.sql';
    $options = getopt('', ['apply','port:','hold:','near:','overview','calendar','demo-week','phan-cong','phong-demo:','tiep-nhan-demo','luot-den-20261223','date:'], $index);
    kiemTraMau($index===$argc && isset($options['port']) && ctype_digit($options['port']),
        'Cách dùng: php database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php --port=3306 [--apply] [--hold=0001 | --near=0001 | --overview | --calendar | --demo-week | --phan-cong | --phong-demo=YYYY-MM-DD | --tiep-nhan-demo | --luot-den-20261223] [--date=YYYY-MM-DD]');
    $config = __DIR__.'/../../Config/database.local.php';
    $local = is_file($config) ? require $config : [];
    $host = getenv('PAWNEST_DB_HOST') ?: ($local['host']??'127.0.0.1');
    kiemTraMau(in_array($host,['localhost','127.0.0.1','::1'],true), 'Chỉ dùng MySQL loopback.');
    $db = database();
    $db->exec("SET time_zone='+07:00'");
    $info = $db->query('SELECT DATABASE() db,@@port port,@@foreign_key_checks fk,@@unique_checks ck')->fetch();
    kiemTraMau($info['db']==='paw_nest' && (string)$info['port']===$options['port'] && $info['fk'] && $info['ck'],
        'Sai DB, cổng hoặc ràng buộc.');
    if (isset($options['luot-den-20261223'])) {
        kiemTraMau(!array_diff(array_keys($options),['port','apply','luot-den-20261223']) && coNguonTiepNhanDatLich($db),
            'Chọn riêng bộ sửa lượt mẫu 23/12 và áp dụng migration tiếp nhận.');
        $apply=isset($options['apply']);
        kiemTraMau(!$apply || getenv('APP_ENV')==='development' && getenv('PAWNEST_DEMO_PAYMENT')==='1',
            'Cần APP_ENV=development và PAWNEST_DEMO_PAYMENT=1.');
        if ($apply) {
            $result=giaoDichBooking('CN02',['TC03','TC13','TC20','TC23'],$db,fn()=>chuanHoaLuotDenLeTan20261223($db));
        } else {
            $db->beginTransaction();
            $result=chuanHoaLuotDenLeTan20261223($db);
            $db->rollBack();
        }
        echo json_encode(['port'=>$info['port'],'apply'=>$apply]+$result,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR).PHP_EOL;
        exit;
    }
    if (isset($options['tiep-nhan-demo'])) {
        kiemTraMau(!array_diff(array_keys($options),['port','apply','tiep-nhan-demo']) && coNguonTiepNhanDatLich($db)
            && coNguonCaLam($db),'Chọn riêng seed tiếp nhận và áp dụng migration tiếp nhận, ca làm.');
        $apply=isset($options['apply']);
        kiemTraMau(!$apply || getenv('APP_ENV')==='development' && getenv('PAWNEST_DEMO_PAYMENT')==='1',
            'Cần APP_ENV=development và PAWNEST_DEMO_PAYMENT=1.');
        $now=new DateTimeImmutable($db->query('SELECT NOW()')->fetchColumn());
        $work=function()use($db,$now){
            $marker='SERVICE_LIFECYCLE_SAMPLE TIEP-NHAN-3-3-'.$now->format('Ymd');
            $seeded=truyVanDichVu($db,'SELECT 1 FROM Dat_Lich WHERE Ma_CN=? AND Ma_KH=? AND Ghi_Chu=?',['CN02','KH00003',$marker])->fetchColumn();
            return ['retired'=>$seeded?[]:giamLichMauLeTan($db,$now),'finished'=>hoanTatGroomingMauCu($db,$now),
                'partial'=>napLichTiepNhanBaThu($db,$now,true),'full'=>napLichTiepNhanBaThu($db,$now,false)];
        };
        if ($apply) {
            $result=giaoDichBooking('CN02',['TC03','TC13','TC23'],$db,$work);
        } else {
            $db->beginTransaction();
            $result=$work();
            $db->rollBack();
        }
        echo json_encode(['port'=>$info['port'],'apply'=>$apply]+$result,JSON_THROW_ON_ERROR).PHP_EOL;
        exit;
    }
    if (isset($options['phong-demo'])) {
        $day = $options['phong-demo'];
        $date = is_string($day) ? DateTimeImmutable::createFromFormat('!Y-m-d',$day) : false;
        $today = $db->query('SELECT CURDATE()')->fetchColumn();
        kiemTraMau(!array_diff(array_keys($options),['port','apply','phong-demo']) && $date && $date->format('Y-m-d')===$day
            && $day >= $today && $day <= (new DateTimeImmutable($today))->modify('+'.chinhSachGrooming()['dat_truoc_ngay'].' days')->format('Y-m-d'),
            'Chọn ngày demo trong thời hạn đặt lịch, không kèm bộ dữ liệu khác.');
        kiemTraMau(coNguonCaLam($db),'Cần chạy migration phân công lễ tân trước.');
        $apply = isset($options['apply']);
        kiemTraMau(!$apply || getenv('APP_ENV')==='development','Cần APP_ENV=development.');
        if ($apply) {
            $counts = giaoDichBooking('CN02',[],$db,fn()=>chuanHoaPhongMauLeTan($db,$day));
        } else {
            $db->beginTransaction();
            $counts = chuanHoaPhongMauLeTan($db,$day);
            $db->rollBack();
        }
        echo json_encode(['port'=>$info['port'],'branch'=>'CN02','apply'=>$apply,'date'=>$day]+$counts,JSON_THROW_ON_ERROR).PHP_EOL;
        exit;
    }
    $rows = $db->query(file_get_contents($rowsFile))->fetchAll();
    kiemTraMau(count($rows)===24 && count(array_unique(array_column($rows,'Ma_DL')))===24,'Danh sách mẫu không đủ.');
    kiemTraMau(!isset($options['hold'],$options['near']), 'Chỉ chọn một kịch bản bổ sung.');
    $extra = isset($options['hold']) || isset($options['near']);
    $overview = isset($options['overview']);
    $calendar = isset($options['calendar']);
    $demoWeek = isset($options['demo-week']);
    $assignment = isset($options['phan-cong']);
    $reception = $overview || $calendar || $demoWeek || $assignment;
    kiemTraMau((int)$overview+(int)$calendar+(int)$demoWeek+(int)$assignment<=1 && (!$reception || !$extra)
        && (!isset($options['date']) || ($reception && !$assignment)),
        'Chọn một bộ dữ liệu mẫu.');
    $reference = null;
    if ($reception) {
        $now = new DateTimeImmutable($db->query('SELECT NOW()')->fetchColumn());
        $day = $options['date'] ?? $now->format('Y-m-d');
        $reference = is_string($day) ? DateTimeImmutable::createFromFormat('!Y-m-d', $day) : false;
        kiemTraMau($reference && $reference->format('Y-m-d') === $day && $reference <= $now,
            'Ngày tham chiếu phải có định dạng YYYY-MM-DD và không được ở tương lai.');
        $reference = $day === $now->format('Y-m-d') ? $now : $reference->setTime(11, 0);
        if ($assignment) {
            $rows = lichMauPhanCong($reference);
        } elseif ($demoWeek) {
            $rows = kichBanTuanLeTan($reference);
        } else {
            $file = $calendar ? 'RECEPTION_CALENDAR_SAMPLE_DATA.sql' : 'RECEPTION_OVERVIEW_SAMPLE_DATA.sql';
            $rows = $db->query(file_get_contents(__DIR__.'/'.$file))->fetchAll();
            foreach ($rows as &$row) {
                $row['Ma_DL'] = sprintf('%s%s%06d', $calendar?'DLcal':'DLdes', $reference->format('Ymd'), $row['So']);
            }
            unset($row);
        }
    }
    if ($extra) {
        $run = $options['hold'] ?? $options['near'];
        $hold = isset($options['hold']);
        kiemTraMau(is_string($run) && preg_match('/^[0-9]{4}$/D',$run)===1 && $run!=='0000',
            'Mã lượt từ 0001 đến 9999.');
        $rows = [array_column($rows,null,'So')[$hold ? 14 : 3]];
        $rows[0]['Ma_DL'] = ($hold ? 'DLdecb' : 'DLdecc').str_pad($run,14,'0',STR_PAD_LEFT);
    }
    $apply = isset($options['apply']);
    $created = [];
    $unavailable = $demoWeek || $assignment ? [] : null;
    $renamed = 0;
    $assignmentTotals = [];
    if ($apply) {
        kiemTraMau(getenv('APP_ENV')==='development' && getenv('PAWNEST_DEMO_PAYMENT')==='1',
            'Cần APP_ENV=development và PAWNEST_DEMO_PAYMENT=1.');
        if (!getenv('PAWNEST_DEMO_PAYMENT_SECRET')) {
            putenv('PAWNEST_DEMO_PAYMENT_SECRET='.bin2hex(random_bytes(32)));
        }
        yeuCauCongThanhToanDichVuThu();
        kiemTraMau(luuTruSanSangGhi($db) && (int)$db->query("SELECT COUNT(*) FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='PC_Luu_Tru'")->fetchColumn()===4,
            'Thiếu cấu trúc Booking Final hoặc PC_Luu_Tru.');
        $pets = array_unique(array_filter([...array_column($rows,'Thu_1'),...array_column($rows,'Thu_2')]));
        $created = giaoDichBooking($reception?'CN02':'CN01',$pets,$db,function() use ($db,$rows,$extra,$reference,$demoWeek,$assignment,&$unavailable,&$renamed,&$assignmentTotals) {
            if ($assignment) kiemTraMau(coNguonCaLam($db),'Cần chạy migration phân công lễ tân trước.');
            if ($demoWeek || $assignment) $renamed=chuanHoaTenKhachBookingMau($db);
            if ($assignment) $assignmentTotals = napMauPhanCongLeTan($db,$reference);
            $created = napMauDichVu($db,$rows,$extra,$reference,$unavailable);
            if ($assignment) foreach (napMauPhanCongLeTan($db,$reference) as $key=>$count) $assignmentTotals[$key] += $count;
            return $created;
        });
    }
    $states = [];
    foreach ($rows as $r) {
        $id = timMaLichMau($db,$r);
        $receipt = $id ? layDatCocDatLich($id,$r['Ma_KH'],$db) : null;
        $states[$id ?: ($r['Ma_Mau'] ?? $r['Ma_DL'])] = [$r['Buoc'],$receipt['Dat_Lich']['Trang_Thai']??null,
            $receipt['Trang_Thai_Giu']??null,$receipt['Dat_Lich']['Giay_Con_Lai']??null];
    }
    echo json_encode(['port'=>$info['port'],'apply'=>$apply,'created'=>count($created),
        ...($reception ? ['reference'=>$reference->format(DATE_ATOM),'branch'=>'CN02'] : []),
        ...($demoWeek || $assignment ? ['renamed'=>$renamed,'unavailable'=>$unavailable] : []),
        ...($assignment ? ['assignment'=>$assignmentTotals] : []),'states'=>$states],
        JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR).PHP_EOL;
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage().PHP_EOL);
    exit(1);
}
