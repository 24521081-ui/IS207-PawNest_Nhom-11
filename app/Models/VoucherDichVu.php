<?php
declare(strict_types=1);
require_once __DIR__.'/ThaoTacDichVu.php';

/** No usage table: a held/paid booking is the durable voucher reservation. */
function apDungVoucherDichVu(PDO $pdo,array $actor,string $id,string $code):array
{
    $h=layDatCocDatLich($id,$actor['Ma_KH'],$pdo);if(!$h)throw new LoiXacThuc('Không tìm thấy lịch của bạn.',404);
    return giaoDichBooking($h['Dat_Lich']['Ma_CN'],[],$pdo,function()use($pdo,$actor,$id,$code){
        $h=layDatCocDatLich($id,$actor['Ma_KH'],$pdo,true);
        yeuCauTrangThaiDichVu($h&&$h['Trang_Thai_Giu']==='DANG_GIU'&&$h['Dat_Lich']['Trang_Thai']==='Chờ Duyệt','Chỉ áp voucher khi còn giữ chỗ và chưa đủ cọc.');
        $v=truyVanDichVu($pdo,'SELECT *,NOW()>=Bat_Dau AND NOW()<Ket_Thuc Con_Han FROM Voucher WHERE Ma_Voucher=? FOR UPDATE',[$code])->fetch(PDO::FETCH_ASSOC);
        yeuCauTrangThaiDichVu($v&&$v['Dang_Hoat_Dong']&&$v['Con_Han']&&in_array($v['Pham_Vi_Ap_Dung'],['Grooming','Lưu Trú'],true)&&$v['Loai']!=='Phí Giao','Voucher không đủ điều kiện dịch vụ.');
        $paid="COALESCE((SELECT SUM(t.So_Tien) FROM Thanh_Toan t WHERE t.Ma_DL=d.Ma_DL AND t.Loai_GD='Đặt Cọc' AND t.Trang_Thai='Thành Công'),0)>=d.Tien_Coc_Yeu_Cau AND d.Tien_Coc_Yeu_Cau>0";
        $rows=truyVanDichVu($pdo,"SELECT Ma_KH FROM Don_Hang WHERE Ma_Voucher=? AND Trang_Thai<>'Đã Hủy' UNION ALL SELECT d.Ma_KH FROM Dat_Lich d WHERE d.Ma_Voucher=? AND d.Ma_DL<>? AND (($paid) OR (d.Trang_Thai NOT IN ('Đã Hủy','Từ Chối') AND (d.Han_Thanh_Toan IS NULL OR d.Han_Thanh_Toan>NOW() OR d.Trang_Thai<>'Chờ Duyệt')))",[$code,$code,$id])->fetchAll(PDO::FETCH_COLUMN);
        yeuCauTrangThaiDichVu(($v['SL_Phat_Hanh']===null||count($rows)<(int)$v['SL_Phat_Hanh'])&&($v['Gioi_Han_Moi_KH']===null||count(array_filter($rows,static fn($kh)=>$kh===$actor['Ma_KH']))<(int)$v['Gioi_Han_Moi_KH']),'Voucher đã hết lượt.');
        $sql=$v['Pham_Vi_Ap_Dung']==='Grooming'?'SELECT COALESCE(SUM(Don_Gia_Khi_Dat),0) FROM CT_Dat_DV WHERE Ma_DL=?':'SELECT COALESCE(SUM(Thanh_Tien),0) FROM CT_Dat_Phong WHERE Ma_DL=?';
        $c=static fn($s)=>(int)str_replace('.','',(string)$s);$subtotal=$c(truyVanDichVu($pdo,$sql,[$id])->fetchColumn());
        yeuCauTrangThaiDichVu($subtotal>0&&$subtotal>=$c($v['Don_Toi_Thieu']),'Phần dịch vụ của voucher chưa đạt giá trị tối thiểu.');
        // DECIMAL percentage multiplication avoids overflow at the monetary column limit.
        $discount=$v['Loai']==='Cố Định'?$c($v['Gia_Tri']):(int)truyVanDichVu($pdo,'SELECT FLOOR(CAST(? AS DECIMAL(18,0))*CAST(? AS DECIMAL(15,2))/100)',[(string)$subtotal,$v['Gia_Tri']])->fetchColumn();
        if($v['Giam_Toi_Da']!==null)$discount=min($discount,$c($v['Giam_Toi_Da']));$discount=min($subtotal,$discount);
        $net=$c($h['Dat_Lich']['Tong_Tien'])-$discount;
        yeuCauTrangThaiDichVu($net>0,'Tổng sau giảm cần lớn hơn 0 để dùng cổng đặt cọc hiện hành.');
        $deposit=soTienCocThu(tienBookingTuDonVi($net));
        yeuCauTrangThaiDichVu(count($h['Thanh_Toan'])===1&&$h['Thanh_Toan'][0]['Cong_Thanh_Toan']==='PAWNEST_DEMO','Cổng hiện tại không hỗ trợ đổi số tiền giao dịch.');
        truyVanDichVu($pdo,'UPDATE Dat_Lich SET Ma_Voucher=?,Giam_Gia=?,Tien_Coc_Yeu_Cau=? WHERE Ma_DL=?',[$code,tienBookingTuDonVi($discount),$deposit,$id]);
        truyVanDichVu($pdo,"UPDATE Thanh_Toan SET So_Tien=? WHERE Ma_TT=? AND Trang_Thai IN ('Chờ Xác Nhận','Thất Bại')",[$deposit,$h['Thanh_Toan'][0]['Ma_TT']]);
        return chiTietVongDoiDichVu($pdo,$actor,$id);
    });
}
