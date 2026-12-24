<?php
declare(strict_types=1);
require_once __DIR__.'/../Models/VongDoiDichVu.php';
require_once __DIR__.'/GiuChoDatLichController.php';
require_once __DIR__.'/../Models/ThaoTacDichVu.php';
require_once __DIR__.'/../Models/VoucherDichVu.php';
require_once __DIR__.'/../Models/PhanCongLeTan.php';
require_once __DIR__.'/../Models/DoiGioGrooming.php';

function ngayPhanCongHopLe(mixed $value): string
{
    if (is_string($value) && preg_match('/\A(20\d\d)-(\d\d)-(\d\d)\z/', $value, $parts)
        && checkdate((int)$parts[2],(int)$parts[3],(int)$parts[1])) return $value;
    throw new LoiXacThuc('Ngày phân công không hợp lệ.',400);
}

function xuLyGhiVongDoiDichVu(string $action,array $body):array
{
    if ($action==='doi-gio-grooming') {
        $actor=yeuCauVaiTroNhanVien(['VT02']);
        if (empty($actor['Ma_CN'])) throw new LoiXacThuc('Thiếu chi nhánh.',403);
        if (array_diff(array_keys($body),['ma_dl','bat_dau','ma_yeu_cau','gio_hen_hien_tai']) || !is_string($body['ma_dl']??null) || !preg_match('/\A[A-Za-z0-9]{1,20}\z/',$body['ma_dl'])
            || !is_string($body['bat_dau']??null) || !preg_match('/\A(20\d\d-\d\d-\d\d) \d\d:\d\d:00\z/',$body['bat_dau'],$parts)
            || !is_string($body['ma_yeu_cau']??null) || !preg_match('/\A[a-f0-9]{32}\z/',$body['ma_yeu_cau'])) {
            throw new LoiXacThuc('Dữ liệu hoặc xác nhận đổi giờ không hợp lệ.',400);
        }
        if (array_key_exists('gio_hen_hien_tai',$body) && (!is_string($body['gio_hen_hien_tai'])
            || !preg_match('/\A20\d\d-\d\d-\d\d \d\d:\d\d:\d\d\z/',$body['gio_hen_hien_tai']))) {
            throw new LoiXacThuc('Giờ hẹn hiện hành không hợp lệ.',400);
        }
        ngayPhanCongHopLe($parts[1]);
        try { return luuDoiGioGrooming(database(),$actor,$body); }
        catch (LoiDatLich $e) { throw new LoiXacThuc($e->getMessage(),$e->getCode()); }
    }
    if ($action === 'hoan-doi-ca') {
        $actor = yeuCauVaiTroNhanVien(['VT02']);
        if (empty($actor['Ma_CN'])) throw new LoiXacThuc('Thiếu chi nhánh.',403);
        $keys = ['ngay','ma_nv','ma_nv_doi','phien_ban','phien_ban_doi'];
        if (count($body)!==count($keys) || array_diff($keys,array_keys($body))) throw new LoiXacThuc('Dữ liệu hoán đổi ca không hợp lệ.',400);
        ngayPhanCongHopLe($body['ngay']);
        foreach (['ma_nv','ma_nv_doi'] as $key) {
            if (!is_string($body[$key]) || trim($body[$key])==='' || strlen($body[$key])>20) throw new LoiXacThuc('Mã nhân viên không hợp lệ.',400);
        }
        if ($body['ma_nv']===$body['ma_nv_doi'] || !is_int($body['phien_ban']) || !is_int($body['phien_ban_doi'])) {
            throw new LoiXacThuc('Dữ liệu hoán đổi ca không hợp lệ.',400);
        }
        try {
            return ketQuaPhanCongLeTan(hoanDoiCaLeTan(database(),$actor,$body));
        } catch (LoiDatLich $failure) {
            throw new LoiXacThuc($failure->getMessage(),$failure->getCode());
        }
    }
    if($action==='danh-dau-da-doc'){
        $actor=yeuCauVaiTro(['VT01','VT02','VT03','VT05','VT06']);
        if(array_keys($body)!==['ma_thong_bao']||!is_string($body['ma_thong_bao'])||!preg_match('/\A[a-f0-9]{64}\z/',$body['ma_thong_bao']))throw new LoiXacThuc('Mã thông báo không hợp lệ.',400);
        $summary=xuLyDocVongDoiDichVu('tong-quan',[]);
        $key=$body['ma_thong_bao'];
        if(!in_array($key,array_column($summary['Thong_Bao'],'Ma_Thong_Bao'),true))throw new LoiXacThuc('Thông báo không có trong phạm vi hiện tại.',404);
        $_SESSION['service_notifications_read'][$key]=true;
        $_SESSION['service_notifications_read']=array_slice($_SESSION['service_notifications_read'],-200,null,true);
        return ['Ma_Thong_Bao'=>$key,'Da_Doc'=>true];
    }
    if($action==='xac-nhan-ve-sinh'){
        $actor=yeuCauVaiTroNhanVien(['VT02','VT03','VT05']);
        if(array_keys($body)!==['ma_phong']||!is_string($body['ma_phong'])||$body['ma_phong']===''||strlen($body['ma_phong'])>20)throw new LoiXacThuc('Mã phòng không hợp lệ.',400);
        if(empty($actor['Ma_CN']))throw new LoiXacThuc('Thiếu chi nhánh.',403);
        $pdo=database();return giaoDichBooking($actor['Ma_CN'],[],$pdo,function()use($pdo,$actor,$body){
            $p=truyVanDichVu($pdo,'SELECT Ma_Phong,Trang_Thai FROM Phong WHERE Ma_Phong=? AND Ma_CN=? FOR UPDATE',[$body['ma_phong'],$actor['Ma_CN']])->fetch(PDO::FETCH_ASSOC);
            if(!$p)throw new LoiXacThuc('Không tìm thấy phòng trong chi nhánh.',404);
            $cleaning = viecVeSinhCuaPhong($pdo,$body['ma_phong']);
            if ($actor['Ma_VT']==='VT03') {
                $assigned = $cleaning ? $cleaning['Ma_NV'] : truyVanDichVu($pdo,"SELECT pc.Ma_NV_Thuc_Hien FROM CT_Dat_Phong r LEFT JOIN PC_Luu_Tru pc USING(Ma_CT_DP) WHERE r.Ma_Phong=? AND r.Trang_Thai='Hoàn Thành' AND r.Tra_Phong_Thuc_Te IS NOT NULL ORDER BY r.Tra_Phong_Thuc_Te DESC,r.Ma_CT_DP DESC LIMIT 1",[$body['ma_phong']])->fetchColumn();
                if ($assigned!==$actor['Ma_NV']) throw new LoiXacThuc('Phòng không thuộc công việc được giao.',403);
            }
            yeuCauTrangThaiDichVu(in_array($p['Trang_Thai'],['Đang Vệ Sinh','Sẵn Sàng'],true),'Phòng không trong trạng thái vệ sinh.');
            yeuCauTrangThaiDichVu(!truyVanDichVu($pdo,"SELECT 1 FROM CT_Dat_Phong WHERE Ma_Phong=? AND (Trang_Thai='Đang Lưu Trú' OR (Nhan_Phong_Thuc_Te IS NOT NULL AND Tra_Phong_Thuc_Te IS NULL))",[$body['ma_phong']])->fetchColumn(),'Phòng còn thú cưng lưu trú.');
            if($p['Trang_Thai']==='Đang Vệ Sinh')truyVanDichVu($pdo,"UPDATE Phong SET Trang_Thai='Sẵn Sàng' WHERE Ma_Phong=?",[$body['ma_phong']]);
            if ($cleaning) truyVanDichVu($pdo,'UPDATE Cong_Viec_Ve_Sinh SET Ket_Thuc_Thuc_Te=NOW() WHERE Ma_CT_DP=?',[$cleaning['Ma_CT_DP']]);
            return ['Ma_Phong'=>$body['ma_phong'],'Trang_Thai'=>'Sẵn Sàng'];
        });
    }
    $roles=match($action){
        'huy-lich'=>['VT02'],
        'ghi-nhat-ky','bat-dau-grooming','hoan-thanh-grooming','bat-dau-nhiem-vu-luu-tru','xac-nhan-nhiem-vu-luu-tru'=>['VT03'],
        'phan-hoi-phu-thu','ap-dung-voucher'=>['VT01'],
        'phan-cong','xac-nhan-lich','check-in','phan-cong-grooming','phan-cong-luu-tru','hoan-thanh-luu-tru','de-xuat-phu-thu','lap-hoa-don','thanh-toan-con-lai-thu','ban-giao'=>['VT02','VT05'],
        default=>throw new LoiXacThuc('Không tìm thấy chức năng.',404)
    };
    $actor=in_array('VT01',$roles,true)?yeuCauVaiTro($roles):yeuCauVaiTroNhanVien($roles);
    $keys=match($action){
        'huy-lich'=>['ma_dl','ben_huy'],
        'phan-cong'=>['ma_dl','phan_cong'],
        'bat-dau-nhiem-vu-luu-tru','xac-nhan-nhiem-vu-luu-tru'=>['ma_dl','ma_nvlt'],
        'ap-dung-voucher'=>['ma_dl','ma_voucher'],
        'phan-cong-grooming','phan-cong-luu-tru'=>['ma_dl','ma_ct','ma_nv'],
        'bat-dau-grooming','hoan-thanh-grooming','hoan-thanh-luu-tru'=>['ma_dl','ma_ct'],
        'ghi-nhat-ky'=>['ma_dl','ma_ct','ma_tc','noi_dung','loai_hoat_dong'],
        'de-xuat-phu-thu'=>['ma_dl','noi_dung','so_tien'],
        'phan-hoi-phu-thu'=>['ma_dl','ma_pt','dong_y'],default=>['ma_dl']
    };
    $optional=in_array($action,['phan-cong-grooming','phan-cong-luu-tru'],true)?['ma_nv_truoc']:[];
    if ($action==='huy-lich') {
        $optional=['ly_do'];
        $reason=$body['ly_do']??'';
        if (!in_array($body['ben_huy']??null,['khach-hang','chi-nhanh'],true)
            || !is_string($reason) || mb_strlen($reason)>1000
            || ($body['ben_huy']==='chi-nhanh' && !preg_match('/\S/u',$reason))) {
            throw new LoiXacThuc('Chọn bên hủy và nhập lý do khi chi nhánh hủy (tối đa 1.000 ký tự).',400);
        }
    }
    if ($action==='check-in') $optional=['ma_thu_cung','xac_nhan_huy'];
    if (in_array($action,['hoan-thanh-grooming','xac-nhan-nhiem-vu-luu-tru'],true)) $optional=['ghi_chu'];
    if(array_diff(array_keys($body),array_merge($keys,$optional))||array_diff($keys,array_keys($body)))throw new LoiXacThuc('Dữ liệu thao tác không hợp lệ.',400);
    foreach($body as $key=>$v){
        if ($action==='huy-lich' && in_array($key,['ben_huy','ly_do'],true)) continue;
        if ($key === 'ghi_chu') {
            if (!is_string($v) || mb_strlen($v) > 2000) throw new LoiXacThuc('Ghi chú tối đa 2.000 ký tự.',400);
            $body[$key] = trim($v);
            continue;
        }
        if ($key==='ma_thu_cung') {
            if (!is_array($v) || !array_is_list($v) || !$v || count($v)>chinhSachGrooming()['max_pets']) {
                throw new LoiXacThuc('Danh sách thú cưng tiếp nhận không hợp lệ.',400);
            }
            foreach ($v as $pet) {
                if (!is_string($pet) || $pet==='' || strlen($pet)>20) throw new LoiXacThuc('Mã thú cưng không hợp lệ.',400);
            }
            if (count($v)!==count(array_unique($v))) throw new LoiXacThuc('Danh sách thú cưng bị trùng.',400);
            continue;
        }
        if ($key==='xac_nhan_huy') {
            if (!is_bool($v) || !isset($body['ma_thu_cung'])) throw new LoiXacThuc('Thiếu danh sách thú cưng đã xác nhận.',400);
            continue;
        }
        if($key==='phan_cong'){
            if(!is_array($v)||!array_is_list($v)||!$v)throw new LoiXacThuc('Thiếu danh sách phân công.',400);
            foreach($v as $i=>$job){
                $row=(array)$job;
                if(!is_object($job)||count($row)!==4||array_diff(['loai','ma_ct','ma_nv','ma_nv_truoc'],array_keys($row))||!in_array($row['loai'],['spa','luu-tru'],true))throw new LoiXacThuc('Dòng phân công không hợp lệ.',400);
                foreach($row as $field=>$value)if(!is_string($value)||strlen($value)>20||($field!=='ma_nv_truoc'&&trim($value)===''))throw new LoiXacThuc('Mã phân công không hợp lệ.',400);
                $body[$key][$i]=$row;
            }
            continue;
        }
        if($key==='ma_nv_truoc'&&$v==='')continue;
        if($key==='dong_y'){if(!is_bool($v))throw new LoiXacThuc('Phản hồi không hợp lệ.',400);continue;}
        if(!is_string($v)||trim($v)===''||mb_strlen($v)>match($key){'noi_dung'=>$action==='ghi-nhat-ky'?2000:200,'ma_nvlt'=>40,'loai_hoat_dong','ma_voucher'=>30,'so_tien'=>16,default=>20})throw new LoiXacThuc('Trường dữ liệu không hợp lệ.',400);
        $body[$key]=trim($v);
    }
    if(isset($body['loai_hoat_dong'])&&!in_array($body['loai_hoat_dong'],['Ăn Uống','Vệ Sinh','Vận Động','Nghỉ Ngơi','Sức Khỏe','Khác'],true))throw new LoiXacThuc('Loại hoạt động không hợp lệ.',400);
    if(isset($body['so_tien'])&&(!preg_match('/\A[1-9][0-9]{0,9}(?:\.[0-9]{2})?\z/',$body['so_tien'])))throw new LoiXacThuc('Số tiền phụ thu không hợp lệ.',400);
    if($action==='ap-dung-voucher')return apDungVoucherDichVu(database(),$actor,$body['ma_dl'],$body['ma_voucher']);
    return ghiVongDoiDichVu(database(),$actor,$action,$body);
}

function xuLyDocVongDoiDichVu(string $action,array $query):array
{
    $actor=yeuCauVaiTro(['VT01','VT02','VT03','VT05','VT06']);$pdo=database();$pdo->exec("SET time_zone='+07:00'");
    if ($action==='khung-gio-doi-grooming') {
        $actor=yeuCauVaiTroNhanVien(['VT02']);
        if (empty($actor['Ma_CN'])) throw new LoiXacThuc('Thiếu chi nhánh.',403);
        if (count($query)!==2 || !is_string($query['ma_dl']??null) || !preg_match('/\A[A-Za-z0-9]{1,20}\z/',$query['ma_dl'])) {
            throw new LoiXacThuc('Mã lịch điều chỉnh không hợp lệ.',400);
        }
        $quote=phuongAnDoiGioGrooming($pdo,$actor,$query['ma_dl'],ngayPhanCongHopLe($query['ngay']??null));
        foreach ($quote['slots'] as &$slot) unset($slot['jobs']);
        unset($slot);
        return $quote;
    }
    if ($action === 'ca-lam') {
        $staff = yeuCauVaiTroNhanVien(['VT02','VT03','VT05']);
        $day = $query['ngay'] ?? '';
        if (!is_string($day) || array_diff(array_keys($query),['ngay'])) throw new LoiXacThuc('Ngày không hợp lệ.',400);
        ngayPhanCongHopLe($day);
        $self = $staff['Ma_VT']==='VT03';
        return truyVanDichVu($pdo,'SELECT Ma_NV,Ngay,Bat_Dau,Ket_Thuc,Phien_Ban FROM Ca_Lam
            WHERE Ma_CN=? AND Ngay BETWEEN ? AND DATE_ADD(?,INTERVAL 6 DAY)'.($self?' AND Ma_NV=?':'').' ORDER BY Ngay,Bat_Dau',
            [$staff['Ma_CN'],$day,$day,...($self?[$staff['Ma_NV']]:[])])->fetchAll();
    }
    if ($action === 'phan-cong-le-tan') {
        $reception = yeuCauVaiTroNhanVien(['VT02']);
        if (empty($reception['Ma_CN'])) throw new LoiXacThuc('Thiếu phạm vi chi nhánh.',403);
        if (array_diff(array_keys($query),['ngay'])) throw new LoiXacThuc('Bộ lọc phân công không hợp lệ.',400);
        return ketQuaPhanCongLeTan(duLieuPhanCongLeTan($pdo,$reception['Ma_CN'],ngayPhanCongHopLe($query['ngay']??null)));
    }
    if ($action === 'hoat-dong-le-tan') {
        $reception = yeuCauVaiTroNhanVien(['VT02']);
        if (empty($reception['Ma_CN'])) throw new LoiXacThuc('Thiếu phạm vi chi nhánh.',403);
        if ($query) throw new LoiXacThuc('Không nhận bộ lọc hoạt động lễ tân.',400);
        return hoatDongLeTan($pdo, $reception['Ma_CN']);
    }
    if($action==='phong'){
        yeuCauVaiTro(['VT02','VT03','VT05','VT06']);if($query)throw new LoiXacThuc('Không nhận bộ lọc phòng.',400);
        $params=[];$scope='1=1';if($actor['Ma_VT']!=='VT06'){
            if(empty($actor['Ma_CN']))throw new LoiXacThuc('Thiếu phạm vi chi nhánh.',403);$scope='p.Ma_CN=?';$params[]=$actor['Ma_CN'];
        }
        if($actor['Ma_VT']==='VT03'){
            $cleaningJoin = coNguonCaLam($pdo) ? 'LEFT JOIN Cong_Viec_Ve_Sinh vs USING(Ma_CT_DP)' : '';
            $cleaner = $cleaningJoin ? 'IF(vs.Ma_CT_DP IS NULL,pc.Ma_NV_Thuc_Hien,vs.Ma_NV)' : 'pc.Ma_NV_Thuc_Hien';
            $scope.=" AND (EXISTS(SELECT 1 FROM CT_Dat_Phong r JOIN PC_Luu_Tru pc USING(Ma_CT_DP) WHERE r.Ma_Phong=p.Ma_Phong AND pc.Ma_NV_Thuc_Hien=? AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú')) OR (p.Trang_Thai='Đang Vệ Sinh' AND (SELECT $cleaner FROM CT_Dat_Phong r LEFT JOIN PC_Luu_Tru pc USING(Ma_CT_DP) $cleaningJoin WHERE r.Ma_Phong=p.Ma_Phong AND r.Trang_Thai='Hoàn Thành' AND r.Tra_Phong_Thuc_Te IS NOT NULL ORDER BY r.Tra_Phong_Thuc_Te DESC,r.Ma_CT_DP DESC LIMIT 1)=?))";
            array_push($params,$actor['Ma_NV'],$actor['Ma_NV']);
        }
        $rooms=truyVanDichVu($pdo,"SELECT p.Ma_Phong,p.Ten_Phong,p.Ma_CN,n.Ten_CN,p.Ma_Loai_Phong,l.Ten_Loai_Phong,p.Trang_Thai FROM Phong p JOIN Chi_Nhanh n ON n.Ma_CN=p.Ma_CN JOIN Loai_Phong l ON l.Ma_Loai_Phong=p.Ma_Loai_Phong WHERE $scope ORDER BY p.Ma_CN,p.Ma_Phong",$params)->fetchAll(PDO::FETCH_ASSOC);
        $onlyMine=$actor['Ma_VT']==='VT03'?' AND pc.Ma_NV_Thuc_Hien=?':'';
        if($onlyMine)$params[]=$actor['Ma_NV'];
        $bookings=truyVanDichVu($pdo,"SELECT r.Ma_Phong,r.Ma_CT_DP,r.Ma_DL,r.Trang_Thai,r.Nhan_Phong_Du_Kien,r.Tra_Phong_Du_Kien,r.Nhan_Phong_Thuc_Te,r.Tra_Phong_Thuc_Te,t.Ho_Ten,
            (SELECT GROUP_CONCAT(c.Ten_TC ORDER BY c.Ma_TC SEPARATOR ', ') FROM CT_TC_Dat_Phong x JOIN Thu_Cung c USING(Ma_TC) WHERE x.Ma_CT_DP=r.Ma_CT_DP) Thu_Cung,
            (r.Nhan_Phong_Du_Kien>NOW()) Sap_Toi
            FROM Phong p JOIN CT_Dat_Phong r USING(Ma_Phong) JOIN Dat_Lich d ON d.Ma_DL=r.Ma_DL AND d.Ma_CN=p.Ma_CN
            LEFT JOIN PC_Luu_Tru pc USING(Ma_CT_DP) LEFT JOIN Nhan_Vien nv ON nv.Ma_NV=pc.Ma_NV_Thuc_Hien LEFT JOIN Tai_Khoan t ON t.Ma_TK=nv.Ma_TK
            WHERE $scope $onlyMine AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú','Hoàn Thành') AND d.Trang_Thai NOT IN ('Đã Hủy','Từ Chối')
            AND NOT ".dieuKienNhomLichDichVu('da-huy')." ORDER BY r.Nhan_Phong_Du_Kien",$params)->fetchAll(PDO::FETCH_ASSOC);
        $byRoom=[];
        foreach($bookings as $row)$byRoom[$row['Ma_Phong']][]=$row;
        $cleaning=[];
        if ($actor['Ma_VT']==='VT02' && coNguonCaLam($pdo)) {
            $jobs=truyVanDichVu($pdo,"SELECT r.Ma_Phong,v.Ma_CT_DP,v.Bat_Dau_Du_Kien,t.Ho_Ten
                FROM Cong_Viec_Ve_Sinh v JOIN CT_Dat_Phong r USING(Ma_CT_DP)
                JOIN Phong p USING(Ma_Phong) JOIN Dat_Lich d USING(Ma_DL)
                LEFT JOIN Nhan_Vien nv ON nv.Ma_NV=v.Ma_NV AND nv.Ma_CN=p.Ma_CN
                LEFT JOIN Tai_Khoan t ON t.Ma_TK=nv.Ma_TK
                WHERE p.Ma_CN=? AND d.Ma_CN=p.Ma_CN AND p.Trang_Thai='Đang Vệ Sinh'
                AND r.Trang_Thai='Hoàn Thành' AND r.Tra_Phong_Thuc_Te IS NOT NULL AND v.Ket_Thuc_Thuc_Te IS NULL
                ORDER BY r.Tra_Phong_Thuc_Te DESC,r.Ma_CT_DP DESC",[$actor['Ma_CN']])->fetchAll();
            foreach ($jobs as $job) $cleaning[$job['Ma_Phong']]??=$job;
        }
        foreach($rooms as &$room){
            $room['Lich']=$byRoom[$room['Ma_Phong']]??[];
            if (isset($cleaning[$room['Ma_Phong']])) $room['Ve_Sinh']=$cleaning[$room['Ma_Phong']];
        }
        return $rooms;
    }
    if($action==='nhan-vien'){
        yeuCauVaiTroNhanVien(['VT02','VT05']);
        if(array_diff(array_keys($query),['ma_dl'])||!is_string($query['ma_dl']??null)||strlen($query['ma_dl'])>20)throw new LoiXacThuc('Mã lịch không hợp lệ.',400);
        $detail=chiTietVongDoiDichVu($pdo,$actor,$query['ma_dl']);
        return nhanSuDichVu($pdo,$detail['Dat_Lich']['Ma_CN'],$detail['Chi_Tiet']);
    }
    if($action==='tong-quan'){
        if($query)throw new LoiXacThuc('Bộ lọc không hợp lệ.',400);
        $params=[];$scope=phamViVongDoiDichVu($actor,$params);
        $states=truyVanDichVu($pdo,"SELECT d.Trang_Thai,COUNT(*) So_Lich FROM Dat_Lich d WHERE $scope GROUP BY d.Trang_Thai",$params)->fetchAll(PDO::FETCH_ASSOC);
        $data=['Ngay_Hom_Nay'=>$pdo->query("SELECT DATE_FORMAT(CURDATE(),'%d/%m/%Y')")->fetchColumn(),'Trang_Thai'=>$states,'Nhom'=>[]];
        foreach(['sap-toi','dang-thuc-hien','hoan-thanh','da-huy','cho-duyet','cho-phan-cong','da-phan-cong','cho-tiep-nhan','cho-thanh-toan','co-voucher','sap-tra','den-hom-nay','tra-hom-nay','dang-lam'] as $group){
            if(in_array($group,['cho-phan-cong','da-phan-cong','cho-thanh-toan','da-thu','doi-soat'],true)&&!in_array($actor['Ma_VT'],['VT02','VT05','VT06'],true))continue;
            $condition=dieuKienNhomLichDichVu($group);
            $data['Nhom'][$group]=(int)truyVanDichVu($pdo,"SELECT COUNT(*) FROM Dat_Lich d WHERE $scope AND $condition",$params)->fetchColumn();
        }
        if($actor['Ma_VT']==='VT01'){
            $kh=[$actor['Ma_KH']];
            $data['Khach_Hang']=[
                'Thu_Cung'=>(int)truyVanDichVu($pdo,'SELECT COUNT(*) FROM Thu_Cung WHERE Ma_KH=? AND Dang_Hoat_Dong=1',$kh)->fetchColumn(),
                'Don_Hang'=>(int)truyVanDichVu($pdo,"SELECT COUNT(*) FROM Don_Hang WHERE Ma_KH=? AND Kenh_Ban='Trực Tuyến'",$kh)->fetchColumn(),
                'Don_Dang_Xu_Ly'=>(int)truyVanDichVu($pdo,"SELECT COUNT(*) FROM Don_Hang WHERE Ma_KH=? AND Kenh_Ban='Trực Tuyến' AND Trang_Thai IN ('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao')",$kh)->fetchColumn(),
                'Voucher_Dich_Vu_Da_Ap_Dung'=>$data['Nhom']['co-voucher']
            ];
        }
        if(in_array($actor['Ma_VT'],['VT02','VT05','VT06'],true)){
            // Một thú dùng nhiều dịch vụ trong cùng lịch chỉ đến hoặc về một lần.
            foreach(['den-hom-nay','tra-hom-nay'] as $group){
                $condition=dieuKienNhomLichDichVu($group);
                $data['So_Thu'][$group]=(int)truyVanDichVu($pdo,"SELECT COUNT(*) FROM Dat_Lich d JOIN (
                    SELECT Ma_DL,Ma_TC FROM CT_Dat_DV WHERE Trang_Thai<>'Đã Hủy'
                    UNION SELECT r.Ma_DL,x.Ma_TC FROM CT_Dat_Phong r JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP) WHERE r.Trang_Thai<>'Đã Hủy'
                ) pets USING(Ma_DL) WHERE $scope AND $condition",$params)->fetchColumn();
            }
            if($actor['Ma_VT']!=='VT06')$data['Nhan_Su']=nhanSuDichVu($pdo,$actor['Ma_CN'],[]);
            $branchScope=$actor['Ma_VT']==='VT06'?'1=1':'Ma_CN=?';
            $branchParams=$actor['Ma_VT']==='VT06'?[]:[$actor['Ma_CN']];
            $data['Phong_Cho_Ve_Sinh']=(int)truyVanDichVu($pdo,"SELECT COUNT(*) FROM Phong WHERE $branchScope AND Trang_Thai='Đang Vệ Sinh'",$branchParams)->fetchColumn();
            $data['Don_Dang_Xu_Ly']=(int)truyVanDichVu($pdo,"SELECT COUNT(*) FROM Don_Hang WHERE $branchScope AND Kenh_Ban='Trực Tuyến' AND Trang_Thai IN ('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao')",$branchParams)->fetchColumn();
        }
        if($actor['Ma_VT']==='VT03'){
            $work=nguonCongViecChamSoc();
            $data['Cong_Viec']=[];
            foreach(['hom-nay','chua-bat-dau','dang-lam','sap-den-han','da-xong','sap-toi','qua-han'] as $group){
                $condition=dieuKienCongViecChamSoc($group);
                $data['Cong_Viec'][$group]=(int)truyVanDichVu($pdo,"SELECT COUNT(*) FROM ($work) w JOIN Dat_Lich d ON d.Ma_DL=w.Ma_DL WHERE d.Ma_CN=? AND w.Ma_NV=? AND $condition",[$actor['Ma_CN'],$actor['Ma_NV']])->fetchColumn();
            }
        }
        $rows=truyVanDichVu($pdo,"SELECT d.Ma_DL,d.Trang_Thai,d.Ngay_Cap_Nhat,
            (SELECT COUNT(*) FROM Phu_Thu_Dat_Lich p WHERE p.Ma_DL=d.Ma_DL AND p.Trang_Thai='Chờ Xác Nhận') Phu_Thu_Cho,
            (SELECT MAX(k.Thoi_Diem) FROM Nhat_Ky_Luu_Tru k JOIN CT_Dat_Phong r ON r.Ma_CT_DP=k.Ma_CT_DP WHERE r.Ma_DL=d.Ma_DL) Nhat_Ky_Moi,
            COALESCE((SELECT SUM(t.So_Tien) FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Loai_GD='Đặt Cọc' AND t.Trang_Thai='Thành Công'),0)>=d.Tien_Coc_Yeu_Cau AND d.Tien_Coc_Yeu_Cau>0 Du_Coc
            FROM Dat_Lich d WHERE $scope ORDER BY d.Ngay_Cap_Nhat DESC,d.Ma_DL DESC LIMIT 20",$params)->fetchAll(PDO::FETCH_ASSOC);
        $data['Thong_Bao']=[];
        foreach($rows as $r){
            $message=match(true){
                $actor['Ma_VT']==='VT01'&&(int)$r['Phu_Thu_Cho']>0=>'Có phụ thu cần bạn phản hồi.',
                $actor['Ma_VT']==='VT03'&&in_array($r['Trang_Thai'],['Đã Xác Nhận','Đang Thực Hiện'],true)=>'Bạn có lịch được phân công.',
                in_array($actor['Ma_VT'],['VT02','VT05'],true)&&$r['Trang_Thai']==='Chờ Duyệt'&&(int)$r['Du_Coc']===1=>'Khách đã đặt cọc, cần xác nhận lịch.',
                $r['Trang_Thai']==='Hoàn Thành'=>'Đã hoàn tất và bàn giao thú cưng.',
                $actor['Ma_VT']==='VT01'&&$r['Nhat_Ky_Moi']!==null=>'Đã có cập nhật nhật ký chăm sóc.',
                $actor['Ma_VT']==='VT01'&&$r['Trang_Thai']==='Đã Xác Nhận'=>'Chi nhánh đã xác nhận lịch.',
                $actor['Ma_VT']==='VT01'&&$r['Trang_Thai']==='Đang Thực Hiện'=>'Thú cưng đang sử dụng dịch vụ.',
                $actor['Ma_VT']==='VT01'&&$r['Trang_Thai']==='Chờ Duyệt'&&(int)$r['Du_Coc']===1=>'Đã nhận đặt cọc, đang chờ xác nhận.',
                default=>null
            };
            if($message!==null)$data['Thong_Bao'][]=['Ma_DL'=>$r['Ma_DL'],'Noi_Dung'=>$message,'Thoi_Diem'=>($actor['Ma_VT']==='VT01'?$r['Nhat_Ky_Moi']:null)??$r['Ngay_Cap_Nhat']];
        }
        if($actor['Ma_VT']==='VT03'){
            $work=truyVanDichVu($pdo,"SELECT d.Ma_DL,MAX(w.Thoi_Diem_Giao) Thoi_Diem FROM Dat_Lich d JOIN(
                SELECT s.Ma_DL,p.Ma_NV_Thuc_Hien,p.Thoi_Diem_Giao FROM CT_Dat_DV s JOIN PC_DV p USING(Ma_CT_DV) WHERE s.Trang_Thai IN ('Đã Giữ Chỗ','Đang Thực Hiện')
                UNION ALL SELECT r.Ma_DL,p.Ma_NV_Thuc_Hien,p.Thoi_Diem_Giao FROM CT_Dat_Phong r JOIN PC_Luu_Tru p USING(Ma_CT_DP) WHERE r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú')
            ) w ON w.Ma_DL=d.Ma_DL WHERE d.Ma_CN=? AND w.Ma_NV_Thuc_Hien=? AND d.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện') GROUP BY d.Ma_DL ORDER BY Thoi_Diem DESC LIMIT 20",[$actor['Ma_CN'],$actor['Ma_NV']])->fetchAll(PDO::FETCH_ASSOC);
            $data['Thong_Bao']=array_values(array_filter($data['Thong_Bao'],static fn($n)=>$n['Noi_Dung']!=='Bạn có lịch được phân công.'));
            foreach($work as $w)$data['Thong_Bao'][]=$w+['Noi_Dung'=>'Bạn có lịch được phân công.'];
        }
        if(in_array($actor['Ma_VT'],['VT01','VT02','VT05','VT06'],true)){
            $orderScope=match($actor['Ma_VT']){
                'VT01'=>"o.Ma_KH=? AND o.Kenh_Ban='Trực Tuyến'",
                'VT02','VT05'=>"o.Ma_CN=?",
                default=>'1=1'
            };
            $orderParams=match($actor['Ma_VT']){'VT01'=>[$actor['Ma_KH']],'VT02','VT05'=>[$actor['Ma_CN']],default=>[]};
            $orderRows=truyVanDichVu($pdo,"SELECT o.Ma_DH,o.Trang_Thai,o.Ngay_Cap_Nhat Thoi_Diem FROM Don_Hang o WHERE $orderScope AND o.Kenh_Ban='Trực Tuyến' ORDER BY o.Ngay_Cap_Nhat DESC,o.Ma_DH LIMIT 20",$orderParams)->fetchAll(PDO::FETCH_ASSOC);
            foreach($orderRows as $order)$data['Thong_Bao'][]=['Ma_DH'=>$order['Ma_DH'],'Noi_Dung'=>'Đơn hàng · '.$order['Trang_Thai'],'Thoi_Diem'=>$order['Thoi_Diem']];
        }
        usort($data['Thong_Bao'],static fn($a,$b)=>strcmp($b['Thoi_Diem'],$a['Thoi_Diem']));
        $data['Thong_Bao']=array_slice($data['Thong_Bao'],0,20);
        $data['Chua_Doc']=0;
        foreach($data['Thong_Bao'] as &$notification){
            $key=hash('sha256',json_encode([$actor['Ma_TK'],$actor['Ma_CN']??null,$actor['Ma_VT'],$notification],JSON_THROW_ON_ERROR));
            $notification['Ma_Thong_Bao']=$key;
            $notification['Da_Doc']=isset($_SESSION['service_notifications_read'][$key]);
            if(!$notification['Da_Doc'])$data['Chua_Doc']++;
        }unset($notification);
        if(in_array($actor['Ma_VT'],['VT02','VT05','VT06'],true)){
            $data['Chi_Nhanh']=truyVanDichVu($pdo,"SELECT d.Ma_CN,n.Ten_CN,COUNT(*) So_Lich,
                COALESCE(SUM(h.Tong_Tien),0) Gia_Tri_Hoa_Don,COALESCE(SUM(t.paid),0) Da_Thu,
                COALESCE(SUM(IF(h.Ma_HD IS NULL,0,t.paid)),0) Da_Thu_Hoa_Don
                FROM Dat_Lich d JOIN Chi_Nhanh n ON n.Ma_CN=d.Ma_CN
                LEFT JOIN Hoa_Don h ON h.Ma_DL=d.Ma_DL AND h.Trang_Thai='Đã Phát Hành'
                LEFT JOIN (
                    SELECT Ma_DL,SUM(IF(Loai_GD='Hoàn Tiền',-So_Tien,So_Tien)) paid
                    FROM Thanh_Toan WHERE Ma_DL IS NOT NULL AND Trang_Thai='Thành Công'
                    AND Loai_GD IN ('Đặt Cọc','Thanh Toán','Hoàn Tiền') GROUP BY Ma_DL
                ) t ON t.Ma_DL=d.Ma_DL WHERE $scope GROUP BY d.Ma_CN,n.Ten_CN",$params)->fetchAll(PDO::FETCH_ASSOC);
        }
        return $data;
    }
    if($action==='chi-tiet'){
        if(array_diff(array_keys($query),['id'])||!is_string($query['id']??null)||trim($query['id'])===''||mb_strlen($query['id'])>20)throw new LoiXacThuc('Mã lịch không hợp lệ.',400);
        return chiTietVongDoiDichVu($pdo,$actor,$query['id']);
    }
    if($action!=='danh-sach')throw new LoiXacThuc('Không tìm thấy chức năng.',404);
    if(array_diff(array_keys($query),['page','page_size','q','trang_thai','tu_ngay','den_ngay','ma_cn','nhom','loai','viec','ngay']))throw new LoiXacThuc('Bộ lọc không hợp lệ.',400);
    foreach($query as $v)if(!is_string($v))throw new LoiXacThuc('Bộ lọc phải là chuỗi.',400);
    $filter=$query;foreach(['page'=>1,'page_size'=>20] as $key=>$default){$value=filter_var($query[$key]??$default,FILTER_VALIDATE_INT);if($value===false||$value<1||$value>($key==='page_size'?100:100000))throw new LoiXacThuc('Phân trang không hợp lệ.',400);$filter[$key]=$value;}
    if(isset($query['q'])&&mb_strlen($query['q'])>100)throw new LoiXacThuc('Từ khóa quá dài.',400);
    foreach(['tu_ngay','den_ngay'] as $key)if(isset($query[$key])){
        $date=DateTimeImmutable::createFromFormat('!Y-m-d',$query[$key]);
        if(!$date||$date->format('Y-m-d')!==$query[$key])throw new LoiXacThuc('Ngày lọc không hợp lệ.',400);
    }
    if(isset($query['tu_ngay'],$query['den_ngay'])&&$query['tu_ngay']>$query['den_ngay'])throw new LoiXacThuc('Khoảng ngày lọc không hợp lệ.',400);
    if(isset($query['trang_thai'])&&!in_array($query['trang_thai'],['','Chờ Duyệt','Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành','Đã Hủy','Từ Chối'],true))throw new LoiXacThuc('Trạng thái lọc không hợp lệ.',400);
    if(isset($query['ma_cn'])&&mb_strlen($query['ma_cn'])>20)throw new LoiXacThuc('Chi nhánh không hợp lệ.',400);
    if(isset($query['nhom'])&&!in_array($query['nhom'],['','sap-toi','dang-thuc-hien','hoan-thanh','da-huy','cho-duyet','cho-phan-cong','da-phan-cong','cho-tiep-nhan','cho-thanh-toan','co-voucher','sap-tra','den-hom-nay','tra-hom-nay','dang-lam','da-thu','doi-soat'],true))throw new LoiXacThuc('Nhóm lịch không hợp lệ.',400);
    if(in_array($query['nhom']??'',['cho-phan-cong','da-phan-cong','cho-thanh-toan','da-thu','doi-soat'],true)&&!in_array($actor['Ma_VT'],['VT02','VT05','VT06'],true))throw new LoiXacThuc('Không có quyền xem phân công.',403);
    if(($query['ngay']??'')==='giao-dich'&&!in_array($actor['Ma_VT'],['VT02','VT05','VT06'],true))throw new LoiXacThuc('Không có quyền lọc giao dịch.',403);
    if(isset($query['ngay'])&&!in_array($query['ngay'],['tao','dich-vu','giao-dich'],true))throw new LoiXacThuc('Kiểu ngày không hợp lệ.',400);
    if(isset($query['loai'])&&!in_array($query['loai'],['','spa','luu-tru','ket-hop'],true))throw new LoiXacThuc('Loại dịch vụ không hợp lệ.',400);
    if(isset($query['viec'])&&($actor['Ma_VT']!=='VT03'||!in_array($query['viec'],['','hom-nay','chua-bat-dau','dang-lam','sap-den-han','da-xong','sap-toi','qua-han'],true)))throw new LoiXacThuc('Bộ lọc công việc không hợp lệ.',400);
    // Branch filters can only narrow session scope; they never grant cross-branch access.
    return danhSachVongDoiDichVu($pdo,$actor,$filter);
}
