<?php
declare(strict_types=1);
require_once __DIR__.'/VongDoiDichVu.php';
require_once __DIR__.'/PhanCongLeTan.php';
require_once __DIR__.'/TiepNhanDatLich.php';
require_once __DIR__.'/DoiGioGrooming.php';
require_once __DIR__.'/PhanCaChamSoc.php';
require_once __DIR__.'/../Services/ThanhToanDichVu.php';

function truyVanDichVu(PDO $pdo,string $sql,array $params=[]):PDOStatement
{
    $q=$pdo->prepare($sql);$q->execute($params);return $q;
}

function yeuCauTrangThaiDichVu(bool $condition,string $message):void
{
    if(!$condition)throw new LoiXacThuc($message,409);
}

/** Caller owns the booking transaction. Staff rows are locked before assignment. */
function nhanVienChamSocHopLe(PDO $pdo,string $id,string $branch):array
{
    $n=truyVanDichVu($pdo,'SELECT n.Ma_NV,n.Ma_CN,n.Trang_Thai,t.Ma_VT,t.Trang_Thai Tai_Khoan_Trang_Thai,t.Ho_Ten FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK WHERE n.Ma_NV=? FOR UPDATE',[$id])->fetch(PDO::FETCH_ASSOC);
    yeuCauTrangThaiDichVu($n&&$n['Ma_CN']===$branch&&$n['Trang_Thai']==='Đang Làm Việc'&&$n['Ma_VT']==='VT03'&&$n['Tai_Khoan_Trang_Thai']==='Hoạt Động','Nhân viên chăm sóc không còn đủ điều kiện tại chi nhánh.');return $n;
}

// Kiểm tra toàn bộ phương án dưới khóa của giaoDichBooking, kể cả khi đổi chéo người.
function luuPhanCongDichVu(PDO $pdo,array $actor,array $header,array $jobs):void
{
    $id=$header['Ma_DL'];$changes=[];$checked=[];$slots=[];$lichChamSoc=[];
    foreach($jobs as $job){
        $ct=$job['ma_ct'];$nv=$job['ma_nv'];$spa=$job['loai']==='spa';
        if(!isset($checked[$nv]))$checked[$nv]=nhanVienChamSocHopLe($pdo,$nv,$header['Ma_CN']);
        [$table,$key,$pc]=$spa?['CT_Dat_DV','Ma_CT_DV','PC_DV']:['CT_Dat_Phong','Ma_CT_DP','PC_Luu_Tru'];
        yeuCauTrangThaiDichVu(!isset($changes[$pc][$ct]),'Trùng dòng phân công.');
        $row=truyVanDichVu($pdo,"SELECT * FROM $table WHERE Ma_DL=? AND $key=? FOR UPDATE",[$id,$ct])->fetch(PDO::FETCH_ASSOC);
        yeuCauTrangThaiDichVu($row&&($row['Trang_Thai']==='Đã Giữ Chỗ'||(!$spa&&$row['Trang_Thai']==='Đang Lưu Trú')),'Công việc không thuộc lịch hoặc không còn cho phép phân công.');
        $current=(string)truyVanDichVu($pdo,"SELECT Ma_NV_Thuc_Hien FROM $pc WHERE $key=? FOR UPDATE",[$ct])->fetchColumn();
        yeuCauTrangThaiDichVu($current===$nv||$current===($job['ma_nv_truoc']??''),'Phân công đã thay đổi. Tải lại lịch trước khi chuyển người phụ trách.');
        $changes[$pc][$ct]=[$current,$nv];
        if($spa){
            $slots[$ct]=[$nv,$row['Bat_Dau_Du_Kien'],$row['Ket_Thuc_Du_Kien']];
            $lichChamSoc['spa:'.$ct]=$slots[$ct];
        }elseif(hoTroNhiemVuLuuTru($pdo)){
            $tasks=truyVanDichVu($pdo,"SELECT * FROM Nhat_Ky_Luu_Tru WHERE Ma_CT_DP=? AND Loai_Ban_Ghi='Nhiệm Vụ' AND Trang_Thai IN ('Chưa Thực Hiện','Đang Thực Hiện') FOR UPDATE",[$ct])->fetchAll(PDO::FETCH_ASSOC);
            $shift = truyVanDichVu($pdo,'SELECT Ngay,Bat_Dau,Ket_Thuc FROM Ca_Lam WHERE Ma_NV=? AND Ngay=CURDATE() AND Ma_CN=? FOR UPDATE',
                [$nv,$header['Ma_CN']])->fetch();
            if ($row['Trang_Thai']==='Đang Lưu Trú') {
                yeuCauTrangThaiDichVu((bool)$shift,'Chưa có ca nhận phòng hôm nay.');
            }
            foreach($tasks as $task){
                yeuCauTrangThaiDichVu($current===$nv || $task['Trang_Thai']!=='Đang Thực Hiện','Không chuyển phòng có nhiệm vụ đang thực hiện.');
                if (!$shift || $task['Bat_Dau_Du_Kien'] >= $shift['Ngay'].' '.$shift['Ket_Thuc']) continue;
                $lichChamSoc['luu-tru:'. $task['Ma_NVLT']]=[$nv,$task['Bat_Dau_Du_Kien'],$task['Ket_Thuc_Du_Kien']];
            }
        }
    }
    foreach($lichChamSoc as $key=>[$nv,$tu,$den]){
        kiemTraLichChamSoc($pdo,$nv,$header['Ma_CN'],$tu,$den,array_keys($lichChamSoc));
        foreach($lichChamSoc as $other=>[$nguoi,$batDau,$ketThuc]){
            yeuCauTrangThaiDichVu($key===$other||$nv!==$nguoi||$tu>=$ketThuc||$den<=$batDau,'Các công việc phân công trùng lịch trên cùng nhân viên.');
        }
    }
    if($slots){
        $limit=congSuatDanhNghiaGrooming($header['Ma_CN'],$pdo)['Cong_Suat_Danh_Nghia'];
        yeuCauTrangThaiDichVu($limit>0,'Chi nhánh không còn đủ nhân sự cho Grooming.');
        $assigned=truyVanDichVu($pdo,"SELECT s.Ma_CT_DV,s.Bat_Dau_Du_Kien,s.Ket_Thuc_Du_Kien FROM CT_Dat_DV s
            JOIN PC_DV p USING(Ma_CT_DV) JOIN Dat_Lich d USING(Ma_DL) WHERE d.Ma_CN=? AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện')
            AND p.Trang_Thai IN ('Đã Phân Công','Đang Thực Hiện') AND s.Bat_Dau_Du_Kien<? AND s.Ket_Thuc_Du_Kien>?",
            [$header['Ma_CN'],max(array_column($slots,2)),min(array_column($slots,1))])->fetchAll(PDO::FETCH_NUM);
        // Tính số công việc đồng thời theo khung [bắt đầu, kết thúc), bỏ bản cũ khi đổi người.
        $events=[];
        foreach($assigned as [$key,$from,$to])if(!isset($slots[$key])){
            $events[$from]=($events[$from]??0)+1;
            $events[$to]=($events[$to]??0)-1;
        }
        foreach($slots as [,$from,$to]){
            $events[$from]=($events[$from]??0)+1;
            $events[$to]=($events[$to]??0)-1;
        }
        ksort($events);$count=0;
        foreach($events as $at=>$delta){
            $count+=$delta;
            if($count>$limit)foreach($slots as [,$from,$to])yeuCauTrangThaiDichVu($at<$from||$at>=$to,'Vượt công suất Grooming tại chi nhánh.');
        }
    }
    $shiftSource = $slots && coNguonCaLam($pdo);
    foreach($slots as $ct=>[$nv,$start,$end]){
        if ($shiftSource) {
            $shift = truyVanDichVu($pdo,'SELECT Ngay,Bat_Dau,Ket_Thuc FROM Ca_Lam WHERE Ma_NV=? AND Ma_CN=? AND Ngay=DATE(?)',
                [$nv,$header['Ma_CN'],$start])->fetch();
            yeuCauTrangThaiDichVu(!$shift || ($start >= $shift['Ngay'].' '.$shift['Bat_Dau'] && $end <= $shift['Ngay'].' '.$shift['Ket_Thuc']),
                'Thời gian Grooming nằm ngoài ca của nhân viên.');
            $cleaning = truyVanDichVu($pdo,"SELECT 1 FROM Cong_Viec_Ve_Sinh v JOIN CT_Dat_Phong r USING(Ma_CT_DP)
                JOIN Dat_Lich d USING(Ma_DL) WHERE v.Ma_NV=? AND d.Ma_CN=? AND d.Trang_Thai NOT IN ('Đã Hủy','Từ Chối')
                AND r.Trang_Thai<>'Đã Hủy' AND v.Ket_Thuc_Thuc_Te IS NULL AND v.Bat_Dau_Du_Kien<? AND v.Ket_Thuc_Du_Kien>? LIMIT 1",
                [$nv,$header['Ma_CN'],$end,$start])->fetchColumn();
            yeuCauTrangThaiDichVu(!$cleaning,'Nhân viên có công việc dọn phòng trùng giờ.');
        }
        foreach($slots as $other=>[$worker,$from,$to]){
            yeuCauTrangThaiDichVu($ct===$other||$nv!==$worker||$start>=$to||$end<=$from,'Hai công việc Grooming trùng giờ.');
        }
        $overlap=truyVanDichVu($pdo,"SELECT s.Ma_CT_DV FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV)
            JOIN Dat_Lich d USING(Ma_DL) WHERE p.Ma_NV_Thuc_Hien=? AND p.Trang_Thai IN ('Đã Phân Công','Đang Thực Hiện')
            AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện') AND s.Bat_Dau_Du_Kien<? AND s.Ket_Thuc_Du_Kien>?",[$nv,$end,$start])->fetchAll(PDO::FETCH_COLUMN);
        yeuCauTrangThaiDichVu(!array_diff($overlap,array_keys($slots)),'Nhân viên có lịch Grooming trùng giờ.');
    }
    foreach($changes as $pc=>$rows)foreach($rows as $ct=>[$old,$nv]){
        if($old===$nv)continue;
        $key=$pc==='PC_DV'?'Ma_CT_DV':'Ma_CT_DP';
        if($old!==''){
            truyVanDichVu($pdo,"UPDATE $pc SET Ma_NV_Giao=?,Ma_NV_Thuc_Hien=?,Thoi_Diem_Giao=NOW() WHERE $key=?",[$actor['Ma_NV'],$nv,$ct]);
        }elseif($pc==='PC_DV'){
            truyVanDichVu($pdo,'INSERT INTO PC_DV(Ma_PC_DV,Ma_CT_DV,Ma_NV_Giao,Ma_NV_Thuc_Hien) VALUES(?,?,?,?)',[capMaDinhDanh($pdo,'PC'),$ct,$actor['Ma_NV'],$nv]);
        }else{
            truyVanDichVu($pdo,'INSERT INTO PC_Luu_Tru(Ma_CT_DP,Ma_NV_Giao,Ma_NV_Thuc_Hien) VALUES(?,?,?)',[$ct,$actor['Ma_NV'],$nv]);
        }
    }
}

/** Gọi sau khi đã khóa lịch, kiểm tra lại nhân viên và chi nhánh trong giaoDichBooking. */
function huyLichTruocTiepNhan(PDO $pdo,array $h,string $staff,array $body):void
{
    $id=$h['Ma_DL'];
    $branch=$body['ben_huy']==='chi-nhanh';
    $reason=($branch?'Chi nhánh':'Khách hàng').' • '.$staff.' • '.trim($body['ly_do']??'');
    yeuCauTrangThaiDichVu(in_array($h['Trang_Thai'],['Chờ Duyệt','Đã Xác Nhận'],true)
        && !$h['Thoi_Diem_Tiep_Nhan'] && !$h['Thoi_Diem_Ban_Giao']
        && !truyVanDichVu($pdo,'SELECT 1 FROM Hoa_Don WHERE Ma_DL=? FOR UPDATE',[$id])->fetchColumn(),
        'Chỉ được hủy lịch chưa tiếp nhận, chưa lập hóa đơn.');
    foreach (['CT_Dat_DV','CT_Dat_Phong'] as $table) {
        $states=truyVanDichVu($pdo,"SELECT Trang_Thai FROM $table WHERE Ma_DL=? FOR UPDATE",[$id])->fetchAll(PDO::FETCH_COLUMN);
        yeuCauTrangThaiDichVu(!array_diff($states,['Đã Giữ Chỗ','Đã Hủy']),'Dịch vụ đã bắt đầu.');
    }
    $payments=truyVanDichVu($pdo,'SELECT * FROM Thanh_Toan WHERE Ma_DL=? FOR UPDATE',[$id])->fetchAll();
    $deposits=[];
    foreach ($payments as $payment) {
        if (in_array($payment['Trang_Thai'],['Thất Bại','Hết Hạn'],true)) continue;
        yeuCauTrangThaiDichVu($payment['Loai_GD']==='Đặt Cọc' && $payment['Trang_Thai']==='Thành Công',
            'Cần đối soát giao dịch trước khi hủy.');
        $deposits[]=$payment;
    }
    yeuCauTrangThaiDichVu($h['Trang_Thai']==='Đã Xác Nhận' || ($deposits &&
        layDatCocDatLich($id,$h['Ma_KH'],$pdo,true)['Trang_Thai_Giu']==='DA_DAT_COC'),'Lịch chưa đủ cọc.');
    if ($branch && $deposits) {
        yeuCauCongThanhToanDichVuThu();
        foreach ($deposits as $deposit) {
            yeuCauTrangThaiDichVu($deposit['Cong_Thanh_Toan']==='PAWNEST_DEMO','Giao dịch cần đối soát ngoài cổng thử nghiệm.');
            truyVanDichVu($pdo,"INSERT INTO Thanh_Toan
                (Ma_TT,Ma_DL,Loai_GD,Phuong_Thuc_TT,So_Tien,Cong_Thanh_Toan,Ma_TT_Goc,Ma_NV_Duyet,Trang_Thai,Thoi_Diem_TT,Request_Key,Ghi_Chu)
                VALUES(?,?,'Hoàn Tiền',?,?,'PAWNEST_DEMO',?,?,'Đã Hoàn Tiền',NOW(),?,?)",
                [capMaDinhDanh($pdo,'TT'),$id,$deposit['Phuong_Thuc_TT'],$deposit['So_Tien'],$deposit['Ma_TT'],$staff,
                 'huy-lich:'.$deposit['Ma_TT'],$reason]);
        }
    }
    truyVanDichVu($pdo,"UPDATE PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV)
        SET p.Trang_Thai='Đã Hủy' WHERE s.Ma_DL=? AND p.Trang_Thai='Đã Phân Công'",[$id]);
    if (hoTroNhiemVuLuuTru($pdo)) {
        truyVanDichVu($pdo,"UPDATE Nhat_Ky_Luu_Tru v JOIN CT_Dat_Phong r USING(Ma_CT_DP)
            SET v.Trang_Thai='Đã Hủy' WHERE r.Ma_DL=? AND v.Loai_Ban_Ghi='Nhiệm Vụ' AND v.Trang_Thai='Chưa Thực Hiện'",[$id]);
    }
    foreach (['CT_Dat_DV','CT_Dat_Phong'] as $table) {
        truyVanDichVu($pdo,"UPDATE $table SET Trang_Thai='Đã Hủy' WHERE Ma_DL=? AND Trang_Thai='Đã Giữ Chỗ'",[$id]);
    }
    truyVanDichVu($pdo,"UPDATE Dat_Lich SET Trang_Thai='Đã Hủy',Ly_Do_Huy=? WHERE Ma_DL=?",[$reason,$id]);
}

function ghiVongDoiDichVu(PDO $pdo,array $actor,string $action,array $body):array
{
    $id=$body['ma_dl'];$params=[$id];$scope=phamViVongDoiDichVu($actor,$params);
    $h=truyVanDichVu($pdo,"SELECT d.* FROM Dat_Lich d WHERE d.Ma_DL=? AND $scope",$params)->fetch(PDO::FETCH_ASSOC);
    if(!$h)throw new LoiXacThuc('Không tìm thấy lịch trong phạm vi của bạn.',404);
    return giaoDichBooking($h['Ma_CN'],[],$pdo,function()use($pdo,$actor,$action,$body,$id){
        $params=[$id];$scope=phamViVongDoiDichVu($actor,$params);
        $h=truyVanDichVu($pdo,"SELECT d.* FROM Dat_Lich d WHERE d.Ma_DL=? AND $scope FOR UPDATE",$params)->fetch(PDO::FETCH_ASSOC);
        if(!$h)throw new LoiXacThuc('Không tìm thấy lịch trong phạm vi của bạn.',404);
        $role=$actor['Ma_VT'];$care=$role==='VT03';
        if($role!=='VT01'){
            $staff=truyVanDichVu($pdo,'SELECT n.Ma_CN,n.Trang_Thai,t.Ma_VT,t.Trang_Thai Tai_Khoan_Trang_Thai FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK WHERE n.Ma_NV=? FOR UPDATE',[$actor['Ma_NV']])->fetch(PDO::FETCH_ASSOC);
            if(!$staff||$staff['Ma_CN']!==$h['Ma_CN']||$staff['Ma_VT']!==$role||$staff['Trang_Thai']!=='Đang Làm Việc'||$staff['Tai_Khoan_Trang_Thai']!=='Hoạt Động')throw new LoiXacThuc('Quyền nhân viên đã thay đổi.',403);
        }
        $now=$pdo->query('SELECT NOW()')->fetchColumn();
        if($care)nhanVienChamSocHopLe($pdo,$actor['Ma_NV'],$h['Ma_CN']);
        if(in_array($action,['bat-dau-nhiem-vu-luu-tru','xac-nhan-nhiem-vu-luu-tru'],true)){
            thucHienNhiemVuLuuTru($pdo,$actor,$h,$action,$body['ma_nvlt'],$now,$body['ghi_chu'] ?? '');
        }elseif($action==='huy-lich'){
            if ($role!=='VT02') throw new LoiXacThuc('Không có quyền hủy lịch.',403);
            huyLichTruocTiepNhan($pdo,$h,$actor['Ma_NV'],$body);
        }elseif($action==='xac-nhan-lich'){
            if($h['Trang_Thai']==='Đã Xác Nhận'){
                tuDongPhanCongDatLich($pdo,$id,$actor['Ma_NV']);
                return chiTietVongDoiDichVu($pdo,$actor,$id);
            }
            $receipt=layDatCocDatLich($id,$h['Ma_KH'],$pdo,true);
            yeuCauTrangThaiDichVu($h['Trang_Thai']==='Chờ Duyệt'&&$receipt['Trang_Thai_Giu']==='DA_DAT_COC','Lịch phải đủ cọc và còn chờ duyệt.');
            truyVanDichVu($pdo,"UPDATE Dat_Lich SET Trang_Thai='Đã Xác Nhận',Ma_NV_Duyet=? WHERE Ma_DL=?",[$actor['Ma_NV'],$id]);
            tuDongPhanCongDatLich($pdo,$id,$actor['Ma_NV']);
        }elseif($action==='check-in'){
            if($h['Trang_Thai']==='Đang Thực Hiện'){
                yeuCauTrangThaiDichVu($role!=='VT02','Lượt đặt đã được tiếp nhận.');
                $existing=chiTietVongDoiDichVu($pdo,$actor,$id);
                if (isset($body['ma_thu_cung'])) {
                    $active=maThuDangSuDungDichVu($existing);
                    yeuCauTrangThaiDichVu(count($active)===count($body['ma_thu_cung'])
                        && !array_diff($active,$body['ma_thu_cung']),'Lịch đã được tiếp nhận với danh sách thú cưng khác.');
                }
                return $existing;
            }
            yeuCauTrangThaiDichVu($h['Trang_Thai']==='Đã Xác Nhận','Lịch chưa được xác nhận.');
            $arrival=chuanBiTiepNhanDatLich($pdo,$actor,$body,$h,$now);
            $rooms=truyVanDichVu($pdo,"SELECT r.*,p.Trang_Thai Vat_Ly FROM CT_Dat_Phong r JOIN Phong p USING(Ma_Phong)
                WHERE r.Ma_DL=? AND r.Trang_Thai='Đã Giữ Chỗ' FOR UPDATE",[$id])->fetchAll(PDO::FETCH_ASSOC);
            foreach($rooms as $room){
                $arrivalLimit=$role==='VT02'?$arrival:$room['Nhan_Phong_Du_Kien'];
                yeuCauTrangThaiDichVu($now>=$arrivalLimit&&$now<$room['Tra_Phong_Du_Kien'],'Chưa đến giờ nhận hoặc đã quá giờ trả phòng. Cần điều chỉnh lịch trước khi tiếp nhận.');
                if ($role==='VT02' && $now<$room['Nhan_Phong_Du_Kien']) {
                    $held=dieuKienGiuChoDatLich('d');
                    yeuCauTrangThaiDichVu(!truyVanDichVu($pdo,"SELECT 1 FROM CT_Dat_Phong r JOIN Dat_Lich d USING(Ma_DL)
                        WHERE r.Ma_Phong=? AND r.Ma_DL<>? AND r.Trang_Thai='Đã Giữ Chỗ' AND ($held)
                        AND r.Nhan_Phong_Du_Kien<? AND r.Tra_Phong_Du_Kien>? LIMIT 1",
                        [$room['Ma_Phong'],$id,$room['Nhan_Phong_Du_Kien'],$now])->fetchColumn(),'Phòng còn lịch giữ chỗ trước giờ nhận phòng.');
                }
                yeuCauTrangThaiDichVu($room['Vat_Ly']==='Sẵn Sàng'&&!truyVanDichVu($pdo,"SELECT 1 FROM CT_Dat_Phong WHERE Ma_Phong=? AND (Trang_Thai='Đang Lưu Trú' OR (Nhan_Phong_Thuc_Te IS NOT NULL AND Tra_Phong_Thuc_Te IS NULL))",[$room['Ma_Phong']])->fetchColumn(),'Phòng chưa sẵn sàng hoặc còn thú cưng.');
            }
            if(!$rooms){
                $first=truyVanDichVu($pdo,"SELECT MIN(Bat_Dau_Du_Kien) FROM CT_Dat_DV WHERE Ma_DL=? AND Trang_Thai='Đã Giữ Chỗ'",[$id])->fetchColumn();
                yeuCauTrangThaiDichVu($first&&substr($first,0,10)===substr($now,0,10),'Chỉ tiếp nhận Grooming trong ngày đã hẹn.');
            }
            truyVanDichVu($pdo,"UPDATE Dat_Lich SET Trang_Thai='Đang Thực Hiện' WHERE Ma_DL=?",[$id]);
            truyVanDichVu($pdo,'UPDATE Dat_Lich SET Ma_NV_Tiep_Nhan=?,Gio_Hen_Tiep_Nhan=?,Thoi_Diem_Tiep_Nhan=? WHERE Ma_DL=?',
                [$actor['Ma_NV'],$arrival,$now,$id]);
            truyVanDichVu($pdo,"UPDATE CT_Dat_Phong SET Trang_Thai='Đang Lưu Trú',Nhan_Phong_Thuc_Te=NOW() WHERE Ma_DL=? AND Trang_Thai='Đã Giữ Chỗ'",[$id]);
            taoNhiemVuKhiNhanPhong($pdo,$id,$now);
        }elseif(in_array($action,['phan-cong-grooming','phan-cong-luu-tru','phan-cong'],true)){
            yeuCauTrangThaiDichVu(in_array($h['Trang_Thai'],['Đã Xác Nhận','Đang Thực Hiện'],true),'Lịch không cho phép phân công.');
            $jobs=$body['phan_cong']??[($body+['loai'=>$action==='phan-cong-grooming'?'spa':'luu-tru'])];
            luuPhanCongDichVu($pdo,$actor,$h,$jobs);
        }elseif(in_array($action,['bat-dau-grooming','hoan-thanh-grooming'],true)){
            yeuCauTrangThaiDichVu($h['Trang_Thai']==='Đang Thực Hiện','Cần check-in trước khi chăm sóc.');
            $row=truyVanDichVu($pdo,'SELECT s.Trang_Thai,s.Bat_Dau_Du_Kien,s.Ket_Thuc_Du_Kien,pc.Trang_Thai Tien_Do,pc.Bat_Dau_Thuc_Te,pc.Ma_NV_Thuc_Hien FROM CT_Dat_DV s JOIN PC_DV pc ON pc.Ma_CT_DV=s.Ma_CT_DV WHERE s.Ma_DL=? AND s.Ma_CT_DV=? FOR UPDATE',[$id,$body['ma_ct']])->fetch(PDO::FETCH_ASSOC);
            if(!$row||$row['Ma_NV_Thuc_Hien']!==$actor['Ma_NV'])throw new LoiXacThuc('Bạn không được phân công dịch vụ này.',403);
            $start=$action==='bat-dau-grooming';$next=$start?'Đang Thực Hiện':'Hoàn Thành';
            if($row['Trang_Thai']!==$next){
                kiemTraLichChamSoc($pdo,$actor['Ma_NV'],$h['Ma_CN'],$row['Bat_Dau_Du_Kien'],$row['Ket_Thuc_Du_Kien'],['spa:'.$body['ma_ct']]);
                $denThucTe=$start?(new DateTimeImmutable($now))->modify('+'.(strtotime($row['Ket_Thuc_Du_Kien'])-strtotime($row['Bat_Dau_Du_Kien'])).' seconds')->format('Y-m-d H:i:s'):$now;
                kiemTraLichChamSoc($pdo,$actor['Ma_NV'],$h['Ma_CN'],$start?$now:($row['Bat_Dau_Thuc_Te']??$now),$denThucTe,['spa:'.$body['ma_ct']],true);
                yeuCauTrangThaiDichVu($row['Trang_Thai']===($start?'Đã Giữ Chỗ':'Đang Thực Hiện'),'Tiến độ Grooming không hợp lệ.');
                yeuCauTrangThaiDichVu($now>=$row['Bat_Dau_Du_Kien'],'Chưa đến giờ thực hiện Grooming.');
                if($start){
                    yeuCauTrangThaiDichVu($now<$row['Ket_Thuc_Du_Kien']&&$row['Tien_Do']==='Đã Phân Công','Đã quá khung giờ hoặc phân công không hợp lệ. Cần điều chỉnh lịch.');
                    $capacity=congSuatDanhNghiaGrooming($h['Ma_CN'],$pdo)['Cong_Suat_Danh_Nghia'];
                    $running=truyVanDichVu($pdo,"SELECT pc.Ma_NV_Thuc_Hien FROM PC_DV pc JOIN CT_Dat_DV s USING(Ma_CT_DV) JOIN Dat_Lich d USING(Ma_DL) WHERE d.Ma_CN=? AND d.Trang_Thai='Đang Thực Hiện' AND pc.Trang_Thai='Đang Thực Hiện'",[$h['Ma_CN']])->fetchAll(PDO::FETCH_COLUMN);
                    yeuCauTrangThaiDichVu(count($running)<$capacity&&!in_array($actor['Ma_NV'],$running,true),'Nhân viên đang làm Grooming hoặc chi nhánh đã hết công suất.');
                }else{
                    yeuCauTrangThaiDichVu($row['Tien_Do']==='Đang Thực Hiện'&&$row['Bat_Dau_Thuc_Te']&&$now>=$row['Bat_Dau_Thuc_Te'],'Chưa ghi nhận bắt đầu thực tế.');
                }
                truyVanDichVu($pdo,'UPDATE CT_Dat_DV SET Trang_Thai=? WHERE Ma_CT_DV=?',[$next,$body['ma_ct']]);
                $note = $body['ghi_chu'] ?? '';
                if (!$start && $note !== '') {
                    truyVanDichVu($pdo,"UPDATE PC_DV SET Trang_Thai=?,Ket_Thuc_Thuc_Te=NOW(),
                        Ghi_Chu=CONCAT_WS('\n',NULLIF(Ghi_Chu,''),?) WHERE Ma_CT_DV=?",[$next,$note,$body['ma_ct']]);
                } else {
                    truyVanDichVu($pdo,'UPDATE PC_DV SET Trang_Thai=?,'.($start?'Bat_Dau_Thuc_Te':'Ket_Thuc_Thuc_Te').'=NOW() WHERE Ma_CT_DV=?',[$next,$body['ma_ct']]);
                }
            }
        }elseif(in_array($action,['ghi-nhat-ky','hoan-thanh-luu-tru'],true)){
            yeuCauTrangThaiDichVu($h['Trang_Thai']==='Đang Thực Hiện','Lịch chưa check-in hoặc đã kết thúc.');
            $r=truyVanDichVu($pdo,'SELECT r.*,pc.Ma_NV_Thuc_Hien FROM CT_Dat_Phong r JOIN PC_Luu_Tru pc ON pc.Ma_CT_DP=r.Ma_CT_DP WHERE r.Ma_DL=? AND r.Ma_CT_DP=? FOR UPDATE',[$id,$body['ma_ct']])->fetch(PDO::FETCH_ASSOC);
            if(!$r||($care&&$r['Ma_NV_Thuc_Hien']!==$actor['Ma_NV']))throw new LoiXacThuc('Không được phân công phòng này.',403);
            if($r['Trang_Thai']!=='Hoàn Thành')yeuCauTrangThaiDichVu($r['Nhan_Phong_Thuc_Te']&&$now>=$r['Nhan_Phong_Thuc_Te']&&!$r['Tra_Phong_Thuc_Te']&&$now>=$r['Nhan_Phong_Du_Kien'],'Chưa tiếp nhận thực tế hoặc đã trả phòng.');
            if($action==='ghi-nhat-ky'){
                yeuCauTrangThaiDichVu($r['Trang_Thai']==='Đang Lưu Trú','Phòng không đang lưu trú.');
                if(!truyVanDichVu($pdo,'SELECT 1 FROM CT_TC_Dat_Phong WHERE Ma_CT_DP=? AND Ma_TC=?',[$body['ma_ct'],$body['ma_tc']])->fetchColumn())throw new LoiXacThuc('Thú cưng không thuộc phòng.',404);
                truyVanDichVu($pdo,"INSERT INTO Nhat_Ky_Luu_Tru(Ma_CT_DP,Ma_TC,Ma_NV,Noi_Dung,Loai_Hoat_Dong,Loai_Ban_Ghi,Thoi_Diem) VALUES(?,?,?,?,?,'Phát Sinh',NOW())",[$body['ma_ct'],$body['ma_tc'],$actor['Ma_NV'],$body['noi_dung'],$body['loai_hoat_dong']]);
            }elseif($r['Trang_Thai']!=='Hoàn Thành'){
                yeuCauTrangThaiDichVu($r['Trang_Thai']==='Đang Lưu Trú','Phòng không đang lưu trú.');
                yeuCauTrangThaiDichVu($now>=$r['Tra_Phong_Du_Kien'],'Chưa đến giờ trả phòng. Cần điều chỉnh lịch nếu trả sớm.');
                yeuCauTrangThaiDichVu(!truyVanDichVu($pdo,"SELECT 1 FROM CT_TC_Dat_Phong x JOIN CT_Dat_DV s USING(Ma_TC) WHERE x.Ma_CT_DP=? AND s.Ma_DL=? AND s.Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy')",[$body['ma_ct'],$id])->fetchColumn(),'Thú cưng trong phòng còn lịch Grooming chưa hoàn tất.');
                kiemTraNhiemVuTraPhong($pdo,$body['ma_ct'],$now);
                truyVanDichVu($pdo,"UPDATE CT_Dat_Phong SET Trang_Thai='Hoàn Thành',Tra_Phong_Thuc_Te=NOW() WHERE Ma_CT_DP=?",[$body['ma_ct']]);
                ghiYeuCauVeSinhPhong($pdo,$body['ma_ct']);
            }
        }elseif($action==='de-xuat-phu-thu'){
            yeuCauTrangThaiDichVu($h['Trang_Thai']==='Đang Thực Hiện','Chỉ đề xuất phụ thu khi đang phục vụ.');
            yeuCauTrangThaiDichVu(!truyVanDichVu($pdo,'SELECT 1 FROM Hoa_Don WHERE Ma_DL=?',[$id])->fetchColumn(),'Hóa đơn đã chốt.');
            truyVanDichVu($pdo,'INSERT INTO Phu_Thu_Dat_Lich(Ma_PT,Ma_DL,Ma_NV_De_Xuat,Noi_Dung,So_Tien) VALUES(?,?,?,?,?)',[capMaDinhDanh($pdo,'PT'),$id,$actor['Ma_NV'],$body['noi_dung'],$body['so_tien']]);
        }elseif($action==='phan-hoi-phu-thu'){
            yeuCauTrangThaiDichVu(!truyVanDichVu($pdo,'SELECT 1 FROM Hoa_Don WHERE Ma_DL=?',[$id])->fetchColumn(),'Hóa đơn đã chốt.');
            $r=truyVanDichVu($pdo,'SELECT Trang_Thai FROM Phu_Thu_Dat_Lich WHERE Ma_DL=? AND Ma_PT=? FOR UPDATE',[$id,$body['ma_pt']])->fetchColumn();
            if(!$r)throw new LoiXacThuc('Không tìm thấy phụ thu.',404);
            $next=$body['dong_y']?'Đã Xác Nhận':'Từ Chối';yeuCauTrangThaiDichVu($r==='Chờ Xác Nhận'||$r===$next,'Phụ thu đã được phản hồi.');
            if($r!==$next)truyVanDichVu($pdo,'UPDATE Phu_Thu_Dat_Lich SET Trang_Thai=?,Ngay_Phan_Hoi=NOW() WHERE Ma_PT=?',[$next,$body['ma_pt']]);
        }elseif($action==='lap-hoa-don'){
            if(!truyVanDichVu($pdo,'SELECT Ma_HD FROM Hoa_Don WHERE Ma_DL=?',[$id])->fetchColumn()){
                yeuCauTrangThaiDichVu($h['Trang_Thai']==='Đang Thực Hiện','Lịch chưa đang thực hiện.');
                $open=(int)truyVanDichVu($pdo,"SELECT (SELECT COUNT(*) FROM CT_Dat_DV WHERE Ma_DL=? AND Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy'))+(SELECT COUNT(*) FROM CT_Dat_Phong WHERE Ma_DL=? AND Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy'))+(SELECT COUNT(*) FROM Phu_Thu_Dat_Lich WHERE Ma_DL=? AND Trang_Thai='Chờ Xác Nhận')",[$id,$id,$id])->fetchColumn();
                yeuCauTrangThaiDichVu($open===0,'Còn dịch vụ hoặc phụ thu chưa xử lý.');
                $q=truyVanDichVu($pdo,'CALL sp_lap_hoa_don_dat_lich(?,?)',[capMaDinhDanh($pdo,'HD'),$id]);$q->closeCursor();
            }
        }elseif($action==='thanh-toan-con-lai-thu'){
            yeuCauCongThanhToanDichVuThu();
            $data=chiTietVongDoiDichVu($pdo,$actor,$id);
            yeuCauTrangThaiDichVu($data['Hoa_Don']&&$data['Hoa_Don']['Trang_Thai']==='Đã Phát Hành','Cần hóa đơn đã phát hành.');
            $amount=$data['Chi_Phi']['Con_Lai'];
            ghiThanhToanConLaiThu($pdo,$id,$amount);
        }elseif($action==='ban-giao'){
            if($h['Trang_Thai']==='Hoàn Thành')return chiTietVongDoiDichVu($pdo,$actor,$id);
            $data=chiTietVongDoiDichVu($pdo,$actor,$id);
            $unfinished=array_filter([...$data['Chi_Tiet'],...$data['Phong']],
                static fn($line)=>!in_array($line['Trang_Thai'],['Hoàn Thành','Đã Hủy'],true));
            yeuCauTrangThaiDichVu($h['Trang_Thai']==='Đang Thực Hiện' && !$unfinished
                && ($data['Hoa_Don']['Trang_Thai']??null)==='Đã Phát Hành' && $data['Chi_Phi']['Con_Lai']==='0.00',
                'Cần hoàn tất dịch vụ, phát hành hóa đơn và thanh toán trước khi bàn giao.');
            truyVanDichVu($pdo,"UPDATE CT_Dat_Phong SET Tra_Phong_Thuc_Te=NOW() WHERE Ma_DL=? AND Trang_Thai='Hoàn Thành' AND Tra_Phong_Thuc_Te IS NULL",[$id]);
            foreach (truyVanDichVu($pdo,"SELECT Ma_CT_DP FROM CT_Dat_Phong WHERE Ma_DL=? AND Trang_Thai='Hoàn Thành'",[$id])->fetchAll(PDO::FETCH_COLUMN) as $roomDetail) {
                kiemTraNhiemVuTraPhong($pdo,$roomDetail,$now);
                ghiYeuCauVeSinhPhong($pdo,$roomDetail);
            }
            truyVanDichVu($pdo,"UPDATE Phong p JOIN CT_Dat_Phong r ON r.Ma_Phong=p.Ma_Phong SET p.Trang_Thai='Đang Vệ Sinh' WHERE r.Ma_DL=? AND r.Trang_Thai='Hoàn Thành' AND p.Trang_Thai='Sẵn Sàng'",[$id]);
            yeuCauTrangThaiDichVu(!array_filter($data['Phu_Thu'],static fn($p)=>$p['Trang_Thai']==='Chờ Xác Nhận'),'Còn phụ thu chưa xử lý.');
            truyVanDichVu($pdo,'UPDATE Dat_Lich SET Ma_NV_Ban_Giao=?,Thoi_Diem_Ban_Giao=? WHERE Ma_DL=?',[$actor['Ma_NV'],$now,$id]);
            truyVanDichVu($pdo,"UPDATE Dat_Lich SET Trang_Thai='Hoàn Thành' WHERE Ma_DL=?",[$id]);
        }else throw new LoiXacThuc('Không tìm thấy chức năng.',404);
        return chiTietVongDoiDichVu($pdo,$actor,$id);
    });
}
