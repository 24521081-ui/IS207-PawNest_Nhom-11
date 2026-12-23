<?php
declare(strict_types=1);

function giamLichMauLeTan(PDO $db, DateTimeImmutable $now): array
{
    $first = $now->modify('-'.$now->format('w').' days')->format('Y-m-d');
    $last = (new DateTimeImmutable($first))->modify('+6 days')->format('Y-m-d');
    $rows = truyVanDichVu($db,"SELECT d.Ma_DL,d.Ghi_Chu,d.Trang_Thai,DATE(COALESCE(
        (SELECT MIN(r.Nhan_Phong_Du_Kien) FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL),
        (SELECT MIN(s.Bat_Dau_Du_Kien) FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL))) Ngay,
        EXISTS(SELECT 1 FROM CT_Dat_DV s WHERE s.Ma_DL=d.Ma_DL) Grooming,
        EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL) Luu_Tru,
        (d.Trang_Thai='Đã Xác Nhận' AND (d.Ghi_Chu REGEXP '^SERVICE_LIFECYCLE_SAMPLE DL(rw|rx)[0-9]{12}$'
         OR (d.Ghi_Chu REGEXP '^SERVICE_LIFECYCLE_SAMPLE S[0-9]{2}$' AND d.Ma_DL REGEXP '^DL(rw|rx)[0-9]{12}$'))
         AND d.Ma_Voucher IS NULL AND d.Giam_Gia=0
         AND NOT EXISTS(SELECT 1 FROM Tiep_Nhan_Dat_Lich t WHERE t.Ma_DL=d.Ma_DL)
         AND NOT EXISTS(SELECT 1 FROM Hoa_Don h WHERE h.Ma_DL=d.Ma_DL)
         AND NOT EXISTS(SELECT 1 FROM Phu_Thu_Dat_Lich p WHERE p.Ma_DL=d.Ma_DL)
         AND NOT EXISTS(SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=d.Ma_DL AND (r.Nhan_Phong_Thuc_Te IS NOT NULL OR r.Tra_Phong_Thuc_Te IS NOT NULL OR r.Trang_Thai<>'Đã Giữ Chỗ'))
         AND NOT EXISTS(SELECT 1 FROM CT_Dat_DV s LEFT JOIN PC_DV p USING(Ma_CT_DV) WHERE s.Ma_DL=d.Ma_DL
             AND (s.Trang_Thai<>'Đã Giữ Chỗ' OR p.Bat_Dau_Thuc_Te IS NOT NULL OR p.Ket_Thuc_Thuc_Te IS NOT NULL))
         AND (SELECT COUNT(*) FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL)=1
         AND EXISTS(SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Cong_Thanh_Toan='PAWNEST_DEMO'
             AND t.Request_Key=CONCAT('booking-demo:',d.Ma_DL) AND t.Loai_GD='Đặt Cọc' AND t.Trang_Thai='Thành Công')) Co_The_Huy
        FROM Dat_Lich d WHERE d.Ma_CN='CN02' AND d.Ghi_Chu LIKE 'SERVICE_LIFECYCLE_SAMPLE %'
        AND d.Trang_Thai NOT IN ('Đã Hủy','Từ Chối') HAVING Ngay BETWEEN ? AND ?
        ORDER BY Ngay,Co_The_Huy,Grooming DESC,Luu_Tru DESC,Ma_DL",[$first,$last])->fetchAll();
    $counts = $seen = $cancelled = [];
    foreach ($rows as $row) {
        $day = $row['Ngay'];
        $group = $row['Grooming'].':'.$row['Luu_Tru'];
        $count = $counts[$day]??0;
        $keep = !$row['Co_The_Huy'] || ($count<3 && !isset($seen[$day][$group]))
            || in_array($row['Ma_DL'],['DLrx202612230004','DLrw202612230012'],true)
            || in_array($row['Ghi_Chu'],['SERVICE_LIFECYCLE_SAMPLE DLrx202612230004','SERVICE_LIFECYCLE_SAMPLE DLrw202612230012'],true);
        if (($row['Ma_DL']==='DLrx202612230006' || $row['Ghi_Chu']==='SERVICE_LIFECYCLE_SAMPLE DLrx202612230006') && $row['Co_The_Huy']) $keep=false;
        if ($keep) {
            $counts[$day]=$count+1;
            $seen[$day][$group]=true;
            continue;
        }
        $id=$row['Ma_DL'];
        truyVanDichVu($db,"UPDATE PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) SET p.Trang_Thai='Đã Hủy' WHERE s.Ma_DL=?",[$id]);
        foreach (['CT_Dat_DV','CT_Dat_Phong'] as $table) {
            truyVanDichVu($db,"UPDATE $table SET Trang_Thai='Đã Hủy' WHERE Ma_DL=?",[$id]);
        }
        truyVanDichVu($db,"UPDATE Dat_Lich SET Trang_Thai='Đã Hủy',Ly_Do_Huy='Thu gọn lịch mẫu lễ tân' WHERE Ma_DL=?",[$id]);
        truyVanDichVu($db,"INSERT INTO Thanh_Toan(Ma_TT,Ma_DL,Loai_GD,So_Tien,Phuong_Thuc_TT,Cong_Thanh_Toan,Ma_TT_Goc,
            Trang_Thai,Thoi_Diem_TT,Request_Key,Ghi_Chu)
            SELECT ?,Ma_DL,'Hoàn Tiền',So_Tien,Phuong_Thuc_TT,'PAWNEST_DEMO',Ma_TT,
                'Đã Hoàn Tiền',NOW(),CONCAT('reception-sample-refund:',Ma_DL),'Hoàn cọc mô phỏng khi thu gọn mẫu'
            FROM Thanh_Toan WHERE Ma_DL=? AND Loai_GD='Đặt Cọc'",[capMaDinhDanh($db,'TT'),$id]);
        $cancelled[]=$id;
    }
    return $cancelled;
}

function hoanTatGroomingMauCu(PDO $db, DateTimeImmutable $now): int
{
    $count=0;
    $rows=truyVanDichVu($db,"SELECT s.Ma_CT_DV,s.Ket_Thuc_Du_Kien FROM CT_Dat_DV s JOIN Dat_Lich d USING(Ma_DL)
        JOIN PC_DV p USING(Ma_CT_DV) WHERE d.Ma_CN='CN02' AND d.Ma_KH='KH00003' AND s.Ma_TC='TC13'
        AND d.Ghi_Chu='SERVICE_LIFECYCLE_SAMPLE V6-20261223-dang_lam' AND d.Trang_Thai='Đang Thực Hiện'
        AND s.Trang_Thai='Đang Thực Hiện' AND p.Trang_Thai='Đang Thực Hiện' AND p.Bat_Dau_Thuc_Te=s.Bat_Dau_Du_Kien
        AND p.Ket_Thuc_Thuc_Te IS NULL AND s.Ket_Thuc_Du_Kien<=NOW()
        AND NOT EXISTS(SELECT 1 FROM Tiep_Nhan_Dat_Lich t WHERE t.Ma_DL=d.Ma_DL)
        AND EXISTS(SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Cong_Thanh_Toan='PAWNEST_DEMO'
            AND t.Request_Key=CONCAT('booking-demo:',d.Ma_DL) AND t.Trang_Thai='Thành Công')")->fetchAll();
    try {
        foreach ($rows as $row) {
            $id=$row['Ma_CT_DV'];
            thoiDiemMau($db,new DateTimeImmutable($row['Ket_Thuc_Du_Kien']),$now);
            $count+=truyVanDichVu($db,"UPDATE PC_DV SET Trang_Thai='Hoàn Thành',Ket_Thuc_Thuc_Te=NOW() WHERE Ma_CT_DV=?",[$id])->rowCount();
            truyVanDichVu($db,"UPDATE CT_Dat_DV SET Trang_Thai='Hoàn Thành' WHERE Ma_CT_DV=?",[$id]);
        }
    } finally {
        $db->exec('SET SESSION timestamp=DEFAULT');
    }
    return $count;
}

function napLichTiepNhanBaThu(PDO $db, DateTimeImmutable $now, bool $partial): array
{
    $marker = 'SERVICE_LIFECYCLE_SAMPLE TIEP-NHAN-'.($partial?'2-3':'3-3').'-'.$now->format('Ymd');
    $id=truyVanDichVu($db,'SELECT Ma_DL FROM Dat_Lich WHERE Ma_CN=? AND Ma_KH=? AND Ghi_Chu=?',['CN02','KH00003',$marker])->fetchColumn();
    if ($id) return ['id'=>$id,'created'=>false];
    $id=capMaDatLich($db);
    $desk=nhanVienMau($db,'CN02','VT02','lt02@pawnest.test');
    $pets=['TC03','TC13','TC23'];
    $day=$partial?$now:$now->modify('+1 day');
    for ($hour=9; $hour<=17; $hour++) {
        $start=$day->setTime($hour,0);
        if ($start<$now->modify('+20 minutes')) continue;
        $row=['Ma_DL'=>$id,'Ma_CN'=>'CN02','Ma_KH'=>'KH00003','DV'=>'DV01','LP'=>null,'Voucher'=>null,'Nhan'=>$marker,'Buoc'=>'sap_nhan'];
        $db->exec('SAVEPOINT reception_intake');
        try {
            $created=min($now->modify('-20 minutes'),$start->modify('-2 hours'));
            thoiDiemMau($db,$created,$now);
            [, $spa, , $cost]=baoGiaMau($db,$row,$pets,$start,$start->modify('+3 hours'),$now);
            if ($partial) {
                chenHeaderDatLich($id,'KH00003','CN02',tienBookingTuDonVi($cost),$db);
                chenChiTietGrooming($id,$spa['Chi_Tiet'],$db);
                truyVanDichVu($db,'UPDATE Dat_Lich SET Ghi_Chu=? WHERE Ma_DL=?',[$marker,$id]);
                truyVanDichVu($db,"UPDATE CT_Dat_DV SET Trang_Thai='Đã Giữ Chỗ' WHERE Ma_DL=?",[$id]);
            } else {
                giuChoMau($db,$row,null,$spa,0,$cost);
                thoiDiemMau($db,$created->modify('+1 minute'),$now);
                truyVanDichVu($db,"UPDATE Thanh_Toan SET Trang_Thai='Thành Công',Thoi_Diem_TT=NOW(),
                    Ma_Tham_Chieu_GD=CONCAT('DEMO-',Ma_TT) WHERE Ma_DL=?",[$id]);
            }
            thoiDiemMau($db,$created->modify('+2 minutes'),$now);
            truyVanDichVu($db,"UPDATE Dat_Lich SET Trang_Thai='Đã Xác Nhận',Ma_NV_Duyet=?,Ngay_Duyet=NOW() WHERE Ma_DL=?",[$desk,$id]);
            foreach ($spa['Chi_Tiet'] as $line) {
                $worker=nhanVienCaMau($db,'CN02','DV01',$line['Bat_Dau_Du_Kien'],$line['Ket_Thuc_Du_Kien']);
                if (!$worker) throw new LoiDatLich('Không có ca phù hợp cho mẫu tiếp nhận.',409);
                luuPhanCongDichVu($db,['Ma_NV'=>$desk],['Ma_DL'=>$id,'Ma_CN'=>'CN02'],[
                    ['loai'=>'spa','ma_ct'=>$line['Ma_CT_DV'],'ma_nv'=>$worker,'ma_nv_truoc'=>''],
                ]);
            }
            kiemTraTrungMau($db,$id);
            $db->exec('RELEASE SAVEPOINT reception_intake');
            return ['id'=>$id,'created'=>true,'start'=>$start->format(DATE_ATOM)];
        } catch (LoiXacThuc|RuntimeException $error) {
            $db->exec('ROLLBACK TO SAVEPOINT reception_intake');
            $db->exec('RELEASE SAVEPOINT reception_intake');
            $last=$error->getMessage();
        } finally {
            $db->exec('SET SESSION timestamp=DEFAULT');
        }
    }
    throw new RuntimeException($marker.' / '.($last??'Không còn giờ trong ngày.'));
}
