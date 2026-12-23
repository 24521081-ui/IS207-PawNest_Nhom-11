<?php

declare(strict_types=1);

// Included only by the CLI fullstack seed, inside its transaction on the new DB.
if (PHP_SAPI !== 'cli' || !isset($pdo, $ngayGoc) || !$pdo->inTransaction()) {
    throw new RuntimeException('Chỉ chạy qua tao-demo-fullstack.php.');
}
for ($i = 11; $i <= 20; ++$i) {
    ghiDemo($pdo, 'INSERT INTO Khach_Hang (Ma_KH,Ho_Ten,SDT,Email) VALUES (?,?,?,?)',
        [sprintf('KH%02d', $i), ['Hà Linh','Ngọc Mai','Anh Khoa','Hải Yến','Tuấn Tú','Thảo Vy','Khánh An','Minh Châu','Bảo Trân','Nhật Minh'][$i-11], '09000000'.$i, 'kh'.$i.'@pawnest.test']);
}
for ($i = 26; $i <= 30; ++$i) {
    ghiDemo($pdo, 'INSERT INTO Thu_Cung (Ma_TC,Ma_KH,Ten_TC,Loai,Giong,Can_Nang_Kg) VALUES (?,?,?,?,?,?)',
        ['TC'.$i, 'KH'.($i-10), ['Bí','Cam','Gạo','Su','Sóc'][$i-26], $i%2?'Mèo':'Chó', $i%2?'Mèo ta':'Poodle', (string)($i-24)]);
}
// Distribute profiles over all 20 owners without touching the source database.
for ($i = 11; $i <= 20; ++$i) ghiDemo($pdo,'UPDATE Thu_Cung SET Ma_KH=? WHERE Ma_TC=?',['KH'.$i,'TC'.$i]);
foreach ($pdo->query('SELECT Ma_TC FROM Thu_Cung ORDER BY Ma_TC')->fetchAll() as $n => $pet) {
    ghiDemo($pdo, 'UPDATE Thu_Cung SET Ngay_Sinh=?,Gioi_Tinh=?,Ghi_Chu_Suc_Khoe=? WHERE Ma_TC=?',
        [$ngayGoc->modify('-'.(6+$n*3).' months')->format('Y-m-d'), $n%2?'Đực':'Cái',
            $n%3===0?'Ăn khẩu phần hạt mềm; theo dõi da nhạy cảm.':'Sức khỏe ổn định; theo dõi ăn uống, nước sạch mỗi ca.', $pet['Ma_TC']]);
}
$tenDichVu = ['Tắm dưỡng da','Sấy lông nhẹ','Gỡ rối lông','Chải lông mèo','Vệ sinh bàn chân','Dưỡng đệm chân','Vệ sinh mắt','Chăm sóc lông rụng','Tắm thảo mộc'];
foreach ($tenDichVu as $n => $ten) {
    $ma = sprintf('DV%02d', $n+7);
    ghiDemo($pdo,'INSERT INTO Dich_Vu (Ma_DV,Ma_DM_DV,Ten_DV,Gia_DV,Thoi_Luong_Phut) VALUES (?,?,?,?,?)',[$ma,'DMDV03',$ten,90000+$n*10000,20]);
    ghiDemo($pdo,"INSERT INTO Dich_Vu_Chi_Nhanh VALUES ('CN01',?,1)",[$ma]);
}
$bayGio = new DateTimeImmutable();
$dichVu = $pdo->query('SELECT * FROM Dich_Vu ORDER BY Ma_DV')->fetchAll();
// Fifteen assigned grooming jobs: 8 today, 4 tomorrow, 3 the following day.
// One running job, completed history and separate waiting/check-in states.
$moc = $bayGio->modify('-190 minutes');
for ($i = 1; $i <= 15; ++$i) {
    $pet = sprintf('TC%02d', $i+10);
    $dv = $dichVu[$i-1];
    $batDau = $i<=8 ? $moc : $ngayGoc->modify('+'.($i<=12?1:2).' days')->setTime(9+($i<=12?$i-9:$i-13)*2,0);
    if ($i===3) $batDau=$bayGio->modify('-5 minutes');
    $ketThuc=$batDau->modify('+'.$dv['Thoi_Luong_Phut'].' minutes');
    if ($i<=8) $moc=$ketThuc->modify('+10 minutes');
    $status=$i<=2?'Hoàn Thành':($i===3?'Đang Thực Hiện':'Đã Giữ Chỗ');
    $booking=$i>=6?'Đã Xác Nhận':'Đang Thực Hiện';
    $id=sprintf('FS-G%02d',$i); $ct=sprintf('FS-DV%02d',$i);
    ghiDemo($pdo,"INSERT INTO Dat_Lich (Ma_DL,Ma_KH,Ma_CN,Trang_Thai,Tong_Tien,Tien_Coc_Yeu_Cau,Ma_NV_Duyet,Ngay_Duyet,Ghi_Chu,Ngay_Tao) SELECT ?,Ma_KH,'CN01',?,?,0,'NV005',?, ?,? FROM Thu_Cung WHERE Ma_TC=?",
        [$id,$booking,$dv['Gia_DV'],$ngayGoc->modify('-2 days')->format('Y-m-d 08:00:00'),'Lịch demo grooming đã duyệt; kiểm tra hướng dẫn chăm sóc trước khi làm.',$ngayGoc->modify('-3 days')->format('Y-m-d 08:00:00'),$pet]);
    ghiDemo($pdo,'INSERT INTO CT_Dat_DV (Ma_CT_DV,Ma_DL,Ma_DV,Ma_TC,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Don_Gia_Khi_Dat,Trang_Thai) VALUES (?,?,?,?,?,?,?,?)',
        [$ct,$id,$dv['Ma_DV'],$pet,$batDau->format('Y-m-d H:i:s'),$ketThuc->format('Y-m-d H:i:s'),$dv['Gia_DV'],$status]);
    ghiDemo($pdo,"INSERT INTO PC_DV (Ma_PC_DV,Ma_CT_DV,Ma_NV_Giao,Ma_NV_Thuc_Hien,Thoi_Diem_Giao,Trang_Thai,Bat_Dau_Thuc_Te,Ket_Thuc_Thuc_Te) VALUES (?,?,'NV005','NV003',?,?,?,?)",
        ['FS-PC'.$i,$ct,$ngayGoc->modify('-1 day')->format('Y-m-d 08:00:00'),$i<=2?'Hoàn Thành':($i===3?'Đang Thực Hiện':'Đã Phân Công'),$i<=3?$batDau->format('Y-m-d H:i:s'):null,$i<=2?$ketThuc->format('Y-m-d H:i:s'):null]);
}
// Ten separate occupied suites, one pet per room: no mixed-owner room or overlaps.
for ($i=1; $i<=10; ++$i) {
    $id=sprintf('FS-S%02d',$i);$ct=sprintf('FS-R%02d',$i);$room=sprintf('FS-P%02d',$i);$pet=sprintf('TC%02d',$i);
    $from=$ngayGoc->modify('-1 day')->format('Y-m-d 09:00:00');
    $to=$ngayGoc->modify('+2 days')->format('Y-m-d 09:00:00');
    ghiDemo($pdo,"INSERT INTO Phong (Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc) VALUES (?,'CN01','LP03',?,'B')",[$room,'Suite '.sprintf('%02d',$i)]);
    ghiDemo($pdo,"INSERT INTO Dat_Lich (Ma_DL,Ma_KH,Ma_CN,Tong_Tien,Ma_NV_Duyet,Ngay_Duyet,Ghi_Chu,Ngay_Tao) SELECT ?,Ma_KH,'CN01',1290000,'NV005',?,'Lưu trú 3 ngày; theo dõi ăn, nước và sức khỏe mỗi ca.',? FROM Thu_Cung WHERE Ma_TC=?",[$id,$ngayGoc->modify('-3 days')->format('Y-m-d 08:00:00'),$ngayGoc->modify('-4 days')->format('Y-m-d 08:00:00'),$pet]);
    ghiDemo($pdo,"INSERT INTO CT_Dat_Phong (Ma_CT_DP,Ma_DL,Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,Don_Gia_Khi_Dat,Ma_BG,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,So_Luong_Tinh_Gia) VALUES (?,?,?,?,?,1290000,'BG33',72,55000,1)",[$ct,$id,$room,$from,$to]);
    ghiDemo($pdo,'INSERT INTO CT_TC_Dat_Phong (Ma_CT_DP,Ma_TC) VALUES (?,?)',[$ct,$pet]);
    goiDemo($pdo,'sp_xac_nhan_dat_phong',[$ct]);
    ghiDemo($pdo,"UPDATE Dat_Lich SET Trang_Thai='Đang Thực Hiện' WHERE Ma_DL=?",[$id]);
    ghiDemo($pdo,"UPDATE CT_Dat_Phong SET Trang_Thai='Đang Lưu Trú',Nhan_Phong_Thuc_Te=? WHERE Ma_CT_DP=?",[$from,$ct]);
    ghiDemo($pdo,"INSERT INTO PC_Luu_Tru VALUES (?,'NV005','NV003',?)",[$ct,$ngayGoc->modify('-2 days')->format('Y-m-d 08:00:00')]);
    $logs=[['Ăn Uống','Đã cho ăn theo khẩu phần; ăn hết, không nôn.'],['Ăn Uống','Đã thay nước sạch, rửa bát uống.'],['Vệ Sinh','Đã vệ sinh khay và thay tấm lót.'],['Sức Khỏe','Tỉnh táo, vận động bình thường, theo dõi da và phân.']];
    foreach ([-1,0] as $day) foreach ($logs as $n=>[$loai,$noiDung]) {
        $time=$day===-1?$ngayGoc->modify('-1 day')->setTime(10+$n,0):$bayGio->modify('-'.(45-$n*10).' minutes');
        ghiDemo($pdo,"INSERT INTO Nhat_Ky_Luu_Tru (Ma_CT_DP,Ma_TC,Ma_NV,Loai_Hoat_Dong,Noi_Dung,Thoi_Diem) VALUES (?,?,'NV003',?,?,?)",[$ct,$pet,$loai,$noiDung,$time->format('Y-m-d H:i:s')]);
    }
}
