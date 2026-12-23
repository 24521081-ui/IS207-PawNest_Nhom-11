<?php
declare(strict_types=1);

// CLI cho bản sao demo có dữ liệu V3 và Booking Final. Chỉ ghi DML.
require_once dirname(__DIR__,2) . '/app/Models/ThanhToanLeTan.php';
require_once dirname(__DIR__,2) . '/app/Models/DonHang.php';

if (PHP_SAPI !== 'cli' || getenv('APP_ENV') !== 'development') {
    exit("Yêu cầu PHP CLI và APP_ENV=development.\n");
}
$options = getopt('', ['port:', 'apply']);
$port = (string)($options['port'] ?? '');
if (!ctype_digit($port) || $port === '3306' || $port !== getenv('PAWNEST_DB_PORT')
    || !in_array(getenv('PAWNEST_DB_HOST') ?: '127.0.0.1',['127.0.0.1','localhost','::1'],true)) {
    exit("Cần cổng MySQL cô lập trùng PAWNEST_DB_PORT trên loopback.\n");
}
$pdo = database();
if ((int)$pdo->query('SELECT @@port')->fetchColumn() !== (int)$port) throw new RuntimeException('Sai cổng MySQL.');
$pdo->exec("SET time_zone='+07:00'");
$branch = 'CN02';
$customer = truyVanDichVu($pdo,'SELECT Ma_KH FROM Khach_Hang WHERE Email=? AND Ghi_Chu=?',
    ['booking-final-b@example.invalid','BOOKING_FINAL_SAMPLE'])->fetchColumn();
if (!$customer) throw new RuntimeException('Thiếu khách hàng mẫu Booking Final.');
$employee = 'NV006';
$apply = isset($options['apply']);
$grooming = [
    ['TCbf0000000000000002','DV02'],
    ['TCbf0000000000000003','DV01'],
];
$service = [];
foreach ($grooming as [$pet,$code]) {
    $row = truyVanDichVu($pdo,"SELECT s.Gia_DV,s.Thoi_Luong_Phut FROM Dich_Vu s JOIN Dich_Vu_Chi_Nhanh cn USING(Ma_DV)
        JOIN Thu_Cung t ON t.Ma_KH=? AND t.Ma_TC=? AND t.Dang_Hoat_Dong=1
        WHERE s.Ma_DV=? AND cn.Ma_CN=? AND cn.Dang_Mo=1 AND s.Trang_Thai='Hoạt Động'",[$customer,$pet,$code,$branch])->fetch();
    if (!$row) throw new RuntimeException('Thiếu dịch vụ hoặc thú cưng mẫu Booking Final.');
    $service[] = ['pet'=>$pet,'code'=>$code] + $row;
}
$day = new DateTimeImmutable('today',new DateTimeZone('Asia/Ho_Chi_Minh'));
$variants = [
    'G'=>[true,false,2], 'L'=>[false,true,2], 'K'=>[true,true,2], 'S'=>[true,true,2],
    'F'=>[true,true,2], 'M'=>[true,false,1], 'P'=>[false,true,1],
];
$summary = [];
giaoDichBooking($branch,array_column($service,'pet'),$pdo,function () use (
    $pdo,$branch,$customer,$employee,$apply,$service,$day,$variants,&$summary
) {
    $donViTien = static fn(string $value): int => (int)str_replace('.','',$value);
    foreach ($variants as $tag=>[$includeGrooming,$includeRoom,$soThu]) {
        $thu = array_slice($service,0,$soThu);
        $maCu = 'DLVT02DEMO' . $tag;
        $nhan = 'RECEPTION_CHECKOUT_SAMPLE ' . $tag;
        $id = $maCu;
        $future = $tag === 'S';
        $start = $day->modify($future ? '+10 days' : '-' . (3 + count($summary)*3) . ' days')->setTime(9,0);
        $end = $start->modify('+24 hours');
        $startAt = $start->format('Y-m-d H:i:s');
        $endAt = $end->format('Y-m-d H:i:s');
        $existing = truyVanDichVu($pdo,'SELECT Ma_DL,Ma_KH,Ma_CN,Ghi_Chu FROM Dat_Lich
            WHERE Ma_DL=? OR (Ghi_Chu=? AND Ma_KH=? AND Ma_CN=?)',
            [$maCu,$nhan,$customer,$branch])->fetchAll();
        if ($existing) {
            $row = $existing[0];
            if (count($existing) !== 1 || $row['Ma_KH'] !== $customer || $row['Ma_CN'] !== $branch
                || !in_array($row['Ghi_Chu'],['RECEPTION_CHECKOUT_SAMPLE',$nhan],true)) {
                throw new RuntimeException('Mã mẫu đã thuộc dữ liệu khác.');
            }
            $summary[$row['Ma_DL']] = 'existing';
            continue;
        }
        if ($future && $includeGrooming) {
            $busy = lichDaChiemGrooming($branch,array_column($thu,'pet'),$startAt,$endAt,$pdo);
            if ($busy['Can_Doi_Soat'] || $busy['Khoang_Thu_Ban'] || array_intersect(array_column($busy['Chi_Tiet'],'Ma_TC'),array_column($thu,'pet'))) {
                $summary[$id] = 'skipped: pets unavailable';
                continue;
            }
            $includeGrooming = (congSuatDanhNghiaGrooming($branch,$pdo)['Cong_Suat_Danh_Nghia'] ?? 0) > 0 && !$busy['Chi_Tiet'];
        }
        $room = null;
        if ($includeRoom) {
            $room = truyVanDichVu($pdo,"SELECT p.Ma_Phong,b.Ma_BG,b.So_Gio,b.Don_Gia FROM Phong p
                JOIN Loai_Phong l USING(Ma_Loai_Phong) JOIN Bang_Gia_Luu_Tru b USING(Ma_Loai_Phong)
                WHERE p.Ma_Phong LIKE 'PBF02%' AND p.Ma_CN=? AND p.Trang_Thai='Sẵn Sàng' AND b.So_Gio=24
                  AND l.Suc_Chua_Toi_Da>=? AND (l.Loai_TC_Tiep_Nhan IS NULL OR l.Loai_TC_Tiep_Nhan='Chó') AND b.Dang_Hoat_Dong=1
                  AND NOT EXISTS (SELECT 1 FROM CT_Dat_Phong q WHERE q.Ma_Phong=p.Ma_Phong AND q.Trang_Thai<>'Đã Hủy'
                    AND q.Nhan_Phong_Du_Kien<? AND q.Tra_Phong_Du_Kien>?)
                ORDER BY p.Ma_Phong,b.Ma_BG LIMIT 1",[$branch,$soThu,$endAt,$startAt])->fetch();
            if (!$room) throw new RuntimeException('Không có phòng demo phù hợp cho kịch bản ' . $id);
        }
        $subtotal = ($includeGrooming ? array_sum(array_map($donViTien,array_column($thu,'Gia_DV'))) : 0)
            + $donViTien($room['Don_Gia'] ?? '0.00');
        $deposit = tienBookingTuDonVi(intdiv($subtotal,2));
        if (!$apply) {
            $summary[$nhan] = 'preview';
            continue;
        }
        $id = capMaDinhDanh($pdo,'DL');
        $summary[$id] = 'created';

        truyVanDichVu($pdo,'INSERT INTO Dat_Lich
            (Ma_DL,Ma_KH,Ma_CN,Trang_Thai,Tong_Tien,Tien_Coc_Yeu_Cau,Ghi_Chu,Ma_NV_Duyet,Ngay_Duyet)
            VALUES (?,?,?,?,?,?,?,?,?)',[$id,$customer,$branch,$future ? 'Đã Xác Nhận' : 'Đang Thực Hiện',
                tienBookingTuDonVi($subtotal),$deposit,$nhan,$employee,
                min($day,$start)->modify('-1 day')->format('Y-m-d H:i:s')]);
        if ($includeGrooming) {
            $current = $start->modify('+2 hours');
            foreach ($thu as $index=>$line) {
                $finish = $current->modify('+' . $line['Thoi_Luong_Phut'] . ' minutes');
                truyVanDichVu($pdo,'INSERT INTO CT_Dat_DV
                    (Ma_CT_DV,Ma_DL,Ma_DV,Ma_TC,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Don_Gia_Khi_Dat,Trang_Thai)
                    VALUES (?,?,?,?,?,?,?,?)',[$id.'DV'.$index,$id,$line['code'],$line['pet'],
                        $current->format('Y-m-d H:i:s'),$finish->format('Y-m-d H:i:s'),$line['Gia_DV'],
                        $future ? 'Đã Giữ Chỗ' : 'Hoàn Thành']);
                $current = $finish;
            }
        }
        if ($room) {
            truyVanDichVu($pdo,'INSERT INTO CT_Dat_Phong
                (Ma_CT_DP,Ma_DL,Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Nhan_Phong_Thuc_Te,Tra_Phong_Thuc_Te,
                    Don_Gia_Khi_Dat,Ma_BG,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,So_Luong_Tinh_Gia,Trang_Thai)
                VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)',
                [$id.'P',$id,$room['Ma_Phong'],$startAt,$endAt,$future ? null : $startAt,$future ? null : $endAt,
                    $room['Don_Gia'],$room['Ma_BG'],$room['So_Gio'],$future ? 'Đã Giữ Chỗ' : 'Hoàn Thành']);
            foreach ($thu as $line) {
                truyVanDichVu($pdo,'INSERT INTO CT_TC_Dat_Phong (Ma_CT_DP,Ma_TC) VALUES (?,?)',[$id.'P',$line['pet']]);
            }
        }
        truyVanDichVu($pdo,"INSERT INTO Thanh_Toan
            (Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT,Ma_NV_Duyet)
            VALUES (?,?,'Đặt Cọc','Chuyển Khoản',?,'Thành Công',?,?)",
            [capMaDinhDanh($pdo,'TT'),$id,$deposit,min($day,$start)->modify('-1 day')->format('Y-m-d H:i:s'),$employee]);
        if ($tag === 'F') {
            truyVanDichVu($pdo,"INSERT INTO Phu_Thu_Dat_Lich
                (Ma_PT,Ma_DL,Ma_NV_De_Xuat,Loai_Phu_Thu,Noi_Dung,So_Tien,Trang_Thai,Ngay_Phan_Hoi)
                VALUES (?,?,?,'Chăm Sóc Bổ Sung','Chăm sóc bổ sung đã xác nhận',50000,'Đã Xác Nhận',?)",
                [$id.'F',$id,$employee,$endAt]);
        }
        if (!$future) {
            $cmd = truyVanDichVu($pdo,'CALL sp_lap_hoa_don_dat_lich(?,?)',[capMaDinhDanh($pdo,'HD'),$id]);
            $cmd->closeCursor();
        }
    }
    $khachVangThu = truyVanDichVu($pdo,"SELECT Ma_KH FROM Khach_Hang
        WHERE Ho_Ten='Nguyễn Gia Linh' AND SDT='0900000019' AND Ghi_Chu='RECEPTION_CHECKOUT_SAMPLE'")->fetchColumn();
    if ($apply && !$khachVangThu) {
        $khachVangThu = capMaDinhDanh($pdo,'KH');
        truyVanDichVu($pdo,"INSERT INTO Khach_Hang (Ma_KH,Ho_Ten,SDT,Ghi_Chu)
            VALUES (?,'Nguyễn Gia Linh','0900000019','RECEPTION_CHECKOUT_SAMPLE')",[$khachVangThu]);
    }
    foreach (['online'=>[$customer,false],'online_stock'=>[$khachVangThu,true]] as $scenario=>[$buyer,$holdAll]) {
        $key = hash('sha256',$holdAll ? 'reception-checkout-demo-online-stock-cn02' : 'reception-checkout-demo-online-cn02');
        $order = truyVanDichVu($pdo,'SELECT Ma_DH FROM Don_Hang WHERE Ma_CN=? AND Request_Key=?',[$branch,$key])->fetchColumn();
        if (!$order && $apply) {
            $sort = $holdAll ? 't.SL_Kha_Dung,s.Ma_SKU' : 's.Ma_SKU';
            $sku = truyVanDichVu($pdo,"SELECT s.Ma_SKU,s.Gia_Ban,p.Ten_SP,s.Ten_Phan_Loai,FLOOR(t.SL_Kha_Dung) AS So_Luong
                FROM Ton_Kho t JOIN Kho k USING(Ma_Kho) JOIN Phien_Ban_SP s USING(Ma_SKU) JOIN San_Pham p USING(Ma_SP)
                WHERE k.Ma_CN=? AND t.SL_Kha_Dung>=1 AND s.Trang_Thai='Hoạt Động' AND p.Trang_Thai='Hoạt Động'
                  AND p.Loai_SP IN ('Bán Hàng','Cả Hai') ORDER BY $sort LIMIT 1",[$branch])->fetch();
            $khach = truyVanDichVu($pdo,'SELECT Ho_Ten,SDT FROM Khach_Hang WHERE Ma_KH=?',[$buyer])->fetch();
            if (!$sku || !$khach) throw new RuntimeException('Thiếu SKU hoặc khách hàng mẫu.');
            $delivery = timPhuongThucGiao($pdo,'PTG01',true);
            if (!$delivery) throw new RuntimeException('Thiếu phương thức giao hàng demo.');
            $quantity = $holdAll ? (int)$sku['So_Luong'] : 1;
            $subtotal = tienBookingTuDonVi($donViTien($sku['Gia_Ban'])*$quantity);
            $ship = docPhiGiao($pdo,$delivery,5);
            $order = ghiDonMuaHang($pdo,[$buyer,$branch,$delivery['Ma_PTG'],null,$khach['Ho_Ten'],$khach['SDT'] ?? '0900000000',
                '12 Đường Demo, Phú Nhuận, TP. Hồ Chí Minh',$subtotal,$ship,'0.00','0.00','5.00',
                'RECEPTION_CHECKOUT_SAMPLE',$key],[$sku['Ma_SKU']=>['price'=>$sku['Gia_Ban'],'quantity'=>$quantity,
                'name'=>$sku['Ten_SP'] . ' · ' . $sku['Ten_Phan_Loai']]]);
            goiXuLyTonDonHang($pdo,$order);
        }
        $summary[$scenario] = $order ?: 'preview';
    }
    $voucher = 'VT02DEMO10';
    $voucherName = 'Voucher thử thanh toán VT02';
    $tenVoucher = truyVanDichVu($pdo,'SELECT Ten_Voucher FROM Voucher WHERE Ma_Voucher=?',[$voucher])->fetchColumn();
    if ($tenVoucher !== false && $tenVoucher !== $voucherName) throw new RuntimeException('Mã voucher mẫu đã được dùng.');
    if ($tenVoucher === false && $apply) {
        truyVanDichVu($pdo,"INSERT INTO Voucher
            (Ma_Voucher,Ten_Voucher,Loai,Gia_Tri,Don_Toi_Thieu,Giam_Toi_Da,Bat_Dau,Ket_Thuc,Pham_Vi_Ap_Dung,SL_Phat_Hanh,Gioi_Han_Moi_KH)
            VALUES (?,?,'Phần Trăm',10,300000,50000,CURDATE(),DATE_ADD(CURDATE(),INTERVAL 30 DAY),'Sản Phẩm',20,NULL)",
            [$voucher,$voucherName]);
    }
    $summary['voucher'] = $tenVoucher !== false ? 'existing' : ($apply ? 'created' : 'preview');
});
echo json_encode($summary,JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR).PHP_EOL;
