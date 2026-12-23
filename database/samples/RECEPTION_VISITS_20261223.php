<?php
declare(strict_types=1);

// Correction for the five named, verified Phú Nhuận fixtures of 23/12.
function chuanHoaLuotDenLeTan20261223(PDO $db): array
{
    $actor=['Ma_VT'=>'VT02','Ma_CN'=>'CN02','Ma_NV'=>nhanVienMau($db,'CN02','VT02','lt02@pawnest.test')];
    $resolve = static function(string $maCu,string $nhanCu,string $nhanMoi) use ($db): string {
        $rows = truyVanDichVu($db,"SELECT Ma_DL FROM Dat_Lich WHERE Ma_CN='CN02'
            AND (Ghi_Chu=? OR (Ma_DL=? AND Ghi_Chu=?)) FOR UPDATE",[$nhanMoi,$maCu,$nhanCu])->fetchAll(PDO::FETCH_COLUMN);
        if (count($rows) !== 1) throw new RuntimeException('Thiếu lượt mẫu xác định duy nhất: '.$nhanMoi);
        return $rows[0];
    };
    $retained = $resolve('DLb525f464c26d24fef9','SERVICE_LIFECYCLE_SAMPLE TIEP-NHAN-2-3-20261223','SERVICE_LIFECYCLE_SAMPLE TIEP-NHAN-2-3-20261223');
    $grooming = $resolve('DLrx202612230001','SERVICE_LIFECYCLE_SAMPLE S01','SERVICE_LIFECYCLE_SAMPLE DLrx202612230001');
    $stay = $resolve('DLrw202612230012','SERVICE_LIFECYCLE_SAMPLE S12','SERVICE_LIFECYCLE_SAMPLE DLrw202612230012');
    $running = $resolve('DLdc11acc5ca26f82314','SERVICE_LIFECYCLE_SAMPLE V6-20261223-dang_lam','SERVICE_LIFECYCLE_SAMPLE V6-20261223-dang_lam');
    $incoming = $resolve('DLrx202612230004','SERVICE_LIFECYCLE_SAMPLE S04','SERVICE_LIFECYCLE_SAMPLE DLrx202612230004');
    $targets=[
        $running=>['KH00003',['SERVICE_LIFECYCLE_SAMPLE V6-20261223-dang_lam'],$retained,'Đang Thực Hiện'],
        $incoming=>['KH00003',['SERVICE_LIFECYCLE_SAMPLE S04','SERVICE_LIFECYCLE_SAMPLE DLrx202612230004'],$retained,'Đã Xác Nhận'],
        $stay=>['KH00010',['SERVICE_LIFECYCLE_SAMPLE S12','SERVICE_LIFECYCLE_SAMPLE DLrw202612230012'],$grooming,'Đã Xác Nhận'],
    ];
    $read=fn(string $id)=>chiTietVongDoiDichVu($db,$actor,$id);
    $markerOf=fn(string $id)=>truyVanDichVu($db,"SELECT Ghi_Chu FROM Dat_Lich WHERE Ma_DL=? AND Ma_CN='CN02' FOR UPDATE",[$id])->fetchColumn();
    $reason=fn(string $id)=>'Chuẩn hóa lượt đến mẫu 23/12/2026. Lượt thay thế '.$targets[$id][2];
    $keep=$read($retained);
    kiemTraMau($keep['Dat_Lich']['Ma_KH']==='KH00003' && $markerOf($retained)==='SERVICE_LIFECYCLE_SAMPLE TIEP-NHAN-2-3-20261223'
        && ($keep['Tiep_Nhan']['Gio_Hen']??null)==='2026-12-23 15:00:00','Lượt mẫu giữ lại của Hoàng Nam không khớp.');
    $primary=$read($grooming);
    kiemTraMau($primary['Dat_Lich']['Ma_KH']==='KH00010' && in_array($markerOf($grooming),['SERVICE_LIFECYCLE_SAMPLE S01','SERVICE_LIFECYCLE_SAMPLE DLrx202612230001'],true)
        && ($primary['Tiep_Nhan']['Gio_Hen']??null)==='2026-12-23 15:00:00'
        && maThuDangSuDungDichVu($primary)===['TC20'],'Lượt mẫu Grooming của Đức Anh không khớp.');
    $removed=[];
    foreach ($targets as $id=>[$customer,$marker,$replacement,$state]) {
        $old=$read($id);
        $head=$old['Dat_Lich'];
        kiemTraMau($head['Ma_KH']===$customer && in_array($markerOf($id),$marker,true),'Sai danh tính lượt mẫu '.$id);
        if ($head['Trang_Thai']==='Đã Hủy' && $head['Ly_Do_Huy']===$reason($id)) continue;
        $deposit=kiemTraCocLuotDenMau($db,$old);
        kiemTraMau($head['Trang_Thai']===$state && !$old['Tiep_Nhan'] && !$old['Ban_Giao'] && !$old['Nhat_Ky'] && !$old['Phan_Cong_Luu_Tru']
            && !array_filter($old['Phong'],fn($room)=>$room['Nhan_Phong_Thuc_Te'] || $room['Tra_Phong_Thuc_Te']),
            'Lượt mẫu đã có thao tác thực tế: '.$id);
        if ($state==='Đã Xác Nhận') {
            kiemTraMau(!array_filter($old['Phan_Cong'],fn($job)=>$job['Bat_Dau_Thuc_Te'] || $job['Ket_Thuc_Thuc_Te']),
                'Dịch vụ mẫu đã được thực hiện: '.$id);
        }
        if ($id===$stay) {
            kiemTraCocLuotDenMau($db,$primary);
            chuyenPhongLuotDenMau($db,$primary,$old,$deposit);
        }
        // Keep the completed synthetic task for traceability and release only pending work.
        truyVanDichVu($db,"UPDATE PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) SET p.Trang_Thai='Đã Hủy'
            WHERE s.Ma_DL=? AND s.Trang_Thai='Đã Giữ Chỗ' AND p.Trang_Thai='Đã Phân Công'",[$id]);
        foreach (['CT_Dat_DV','CT_Dat_Phong'] as $table) {
            truyVanDichVu($db,"UPDATE $table SET Trang_Thai='Đã Hủy' WHERE Ma_DL=? AND Trang_Thai='Đã Giữ Chỗ'",[$id]);
        }
        truyVanDichVu($db,"UPDATE Dat_Lich SET Trang_Thai='Đã Hủy',Ly_Do_Huy=? WHERE Ma_DL=?",[$reason($id),$id]);
        truyVanDichVu($db,"INSERT INTO Thanh_Toan(Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Cong_Thanh_Toan,
            Ma_TT_Goc,Trang_Thai,Thoi_Diem_TT,Request_Key,Ghi_Chu)
            SELECT ?,Ma_DL,'Hoàn Tiền',Phuong_Thuc_TT,So_Tien,'PAWNEST_DEMO',Ma_TT,
            'Đã Hoàn Tiền',NOW(),CONCAT('reception-visit-refund:',Ma_DL),? FROM Thanh_Toan WHERE Ma_TT=?",[capMaDinhDanh($db,'TT'),$reason($id),$deposit]);
        $removed[]=$id;
    }
    return ['retired'=>$removed,'hoang_nam'=>$read($retained)['Su_Kien_Le_Tan'],'duc_anh'=>$read($grooming)['Su_Kien_Le_Tan']];
}

function kiemTraCocLuotDenMau(PDO $db,array $detail): string
{
    $head=$detail['Dat_Lich'];
    $id=$head['Ma_DL'];
    $deposit=truyVanDichVu($db,"SELECT Ma_TT FROM Thanh_Toan WHERE Ma_DL=? AND Loai_GD='Đặt Cọc' AND Trang_Thai='Thành Công'
        AND Cong_Thanh_Toan='PAWNEST_DEMO' AND Request_Key=CONCAT('booking-demo:',Ma_DL) AND So_Tien=?",[$id,$head['Tien_Coc_Yeu_Cau']])->fetchColumn();
    kiemTraMau($deposit && count($detail['Thanh_Toan'])===1 && !$head['Ma_Voucher'] && (float)$head['Giam_Gia']===0.0
        && !$detail['Hoa_Don'] && !$detail['Phu_Thu'],'Lượt có giao dịch ngoài mẫu hoặc đã phát sinh hóa đơn: '.$id);
    return $deposit;
}

function chuyenPhongLuotDenMau(PDO $db,array $primary,array $old,string $deposit): void
{
    $head=$primary['Dat_Lich'];
    $id=$head['Ma_DL'];
    $room=$old['Phong'][0]??null;
    kiemTraMau($head['Trang_Thai']==='Đang Thực Hiện' && !$primary['Phong'] && !$primary['Ban_Giao']
        && count($old['Phong'])===1 && !$old['Chi_Tiet'] && !$old['Phan_Cong_Luu_Tru']
        && $room['Trang_Thai']==='Đã Giữ Chỗ' && $room['Ma_Phong']==='PBF020103'
        && $room['Nhan_Phong_Du_Kien']==='2026-12-23 16:00:00' && $room['Tra_Phong_Du_Kien']==='2026-12-23 20:00:00'
        && array_column($room['Thu_Cung'],'Ma_TC')===['TC20'],'Lượt mẫu lưu trú của Đức Anh không khớp.');
    $now=$db->query('SELECT NOW()')->fetchColumn();
    kiemTraMau($now>=$primary['Tiep_Nhan']['Gio_Hen'] && $now<$room['Tra_Phong_Du_Kien'],'Chạy sửa mẫu trong thời gian của lượt đang tiếp nhận.');
    $oldRoom=$room['Ma_CT_DP'];
    $physical=$room['Ma_Phong'];
    $held=dieuKienGiuChoDatLich('d');
    kiemTraMau(truyVanDichVu($db,'SELECT Trang_Thai FROM Phong WHERE Ma_Phong=? FOR UPDATE',[$physical])->fetchColumn()==='Sẵn Sàng'
        && !truyVanDichVu($db,"SELECT 1 FROM CT_Dat_Phong r JOIN Dat_Lich d USING(Ma_DL)
            WHERE r.Ma_Phong=? AND r.Ma_CT_DP<>? AND (r.Trang_Thai='Đang Lưu Trú' OR
            (r.Trang_Thai='Đã Giữ Chỗ' AND $held AND r.Nhan_Phong_Du_Kien<? AND r.Tra_Phong_Du_Kien>?)) LIMIT 1",
            [$physical,$oldRoom,$room['Tra_Phong_Du_Kien'],$now])->fetchColumn(),'Phòng mẫu đang có lượt khác.');
    $newRoom='DP'.substr(hash('sha256','reception-visit:'.$oldRoom),0,18);
    // Combo package inserts require the parent in its construction state. The change is transactional.
    truyVanDichVu($db,"UPDATE Dat_Lich SET Trang_Thai='Chờ Duyệt',Han_Thanh_Toan=NULL,Tong_Tien=Tong_Tien+? WHERE Ma_DL=?",[$room['Thanh_Tien'],$id]);
    truyVanDichVu($db,"INSERT INTO CT_Dat_Phong(Ma_CT_DP,Ma_DL,Ma_Phong,Nhan_Phong_Du_Kien,Tra_Phong_Du_Kien,
        Don_Gia_Khi_Dat,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,So_Luong_Tinh_Gia,Trang_Thai)
        VALUES(?,?,?,?,?,0,1,0,1,'Chờ Xác Nhận')",[$newRoom,$id,$physical,$room['Nhan_Phong_Du_Kien'],$room['Tra_Phong_Du_Kien']]);
    truyVanDichVu($db,'INSERT INTO CT_TC_Dat_Phong(Ma_CT_DP,Ma_TC) VALUES(?,?)',[$newRoom,'TC20']);
    $packages=truyVanDichVu($db,'INSERT INTO CT_Goi_Gia_Dat_Phong(Ma_CT_DP,Ma_BG,So_Luong,Don_Gia_Khi_Dat)
        SELECT ?,Ma_BG,So_Luong,Don_Gia_Khi_Dat FROM CT_Goi_Gia_Dat_Phong WHERE Ma_CT_DP=?',[$newRoom,$oldRoom]);
    kiemTraMau($packages->rowCount()>0 && truyVanDichVu($db,'SELECT Thanh_Tien FROM CT_Dat_Phong WHERE Ma_CT_DP=?',[$newRoom])->fetchColumn()===$room['Thanh_Tien'],
        'Gói phòng đã thay đổi.');
    truyVanDichVu($db,"UPDATE CT_Dat_Phong SET Trang_Thai='Đã Giữ Chỗ' WHERE Ma_CT_DP=?",[$newRoom]);
    truyVanDichVu($db,"UPDATE CT_Dat_Phong SET Trang_Thai='Đang Lưu Trú',Nhan_Phong_Thuc_Te=? WHERE Ma_CT_DP=?",[$now,$newRoom]);
    truyVanDichVu($db,"UPDATE Dat_Lich SET Trang_Thai='Đang Thực Hiện',Han_Thanh_Toan=?,Tien_Coc_Yeu_Cau=Tien_Coc_Yeu_Cau+?
        WHERE Ma_DL=?",[$head['Han_Thanh_Toan'],$old['Dat_Lich']['Tien_Coc_Yeu_Cau'],$id]);
    // Restore the same net demo deposit on the combined visit, paired with the old visit's refund.
    truyVanDichVu($db,"INSERT INTO Thanh_Toan(Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Cong_Thanh_Toan,
        Trang_Thai,Thoi_Diem_TT,Request_Key,Ghi_Chu)
        SELECT ?,?,'Đặt Cọc',Phuong_Thuc_TT,So_Tien,'PAWNEST_DEMO',
        'Thành Công',NOW(),CONCAT('reception-visit-credit:',Ma_DL),CONCAT('Cọc mô phỏng từ ',Ma_TT)
        FROM Thanh_Toan WHERE Ma_TT=?",[capMaDinhDanh($db,'TT'),$id,$deposit]);
}
