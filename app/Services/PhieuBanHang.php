<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/Models/HoaDon.php';

/** Không ghi chứng từ. Dữ liệu luôn được đọc trong cùng snapshot của Controller. */
function duLieuPhieuBanHang(PDO $pdo, array $don, bool $chiDieuKien = false): array
{
    $dieuKien = ['cho_phep'=>false,'trang_thai'=>'KHONG_DU_DIEU_KIEN','ly_do'=>'Đơn chưa hoàn thành và bàn giao đủ hàng.'];
    $tuChoi = static fn(string $lyDo, string $trangThai = 'BLOCKED'): array => [
        'Ma_DH'=>$don['Ma_DH'],'dieu_kien'=>array_replace($dieuKien, ['trang_thai'=>$trangThai,'ly_do'=>$lyDo])];
    if ($don['Trang_Thai'] !== 'Hoàn Thành') return $tuChoi($dieuKien['ly_do'], 'KHONG_DU_DIEU_KIEN');
    if (!(bool) docMocNhanVaHanTra($pdo, $don['Ma_DH'])['Moc_Hop_Le'] || !donDaXuatDuHang($pdo, $don)) {
        return $tuChoi('PENDING: thiếu mốc nhận hàng hợp lệ hoặc chứng từ thực xuất đủ toàn đơn.', 'PENDING');
    }
    if (!(bool) $don['Khop_So_Tien']) return $tuChoi('PENDING: số tiền hoặc các dòng giao dịch gốc không khớp.', 'PENDING');
    if ($don['Phuong_Thuc_TT'] === 'COD') {
        $thuDemo = docYeuCauDemo($pdo,$don['Ma_DH']);
        if (!duLieuDemoChoPhep($don['Ma_KH']) || !$thuDemo || $thuDemo['Trang_Thai'] !== 'Thành Công' || $thuDemo['So_Tien'] !== $don['Tong_Tien'] || $thuDemo['Thoi_Diem_TT'] === null) return $tuChoi('BLOCKED: thiếu xác minh thực thu COD.');
    }
    $giaoDich = docTaiChinhPhieuBanHang($pdo, $don['Ma_DH']);
    $giaoDichGoc = [];
    foreach ($giaoDich as $dong) {
        if (($dong['Trang_Thai'] === 'Thành Công' || $dong['Trang_Thai'] === 'Đã Hoàn Tiền') && !(bool) $dong['Co_Moc_Xac_Nhan']) {
            return $tuChoi('PENDING: giao dịch chưa có mốc xác nhận hợp lệ.', 'PENDING');
        }
        if ($dong['Loai_GD'] !== 'Hoàn Tiền' && $dong['Loai_GD'] !== 'Thanh Toán') {
            return $tuChoi('PENDING: loại giao dịch thu không đúng thanh toán đơn hàng.', 'PENDING');
        }
        if ($dong['Loai_GD'] === 'Hoàn Tiền' && $dong['Ma_TH'] !== null) {
            if (!(bool) $dong['Nguon_Tra_Hop_Le']) return $tuChoi('PENDING: giao dịch hoàn trả chưa có nguồn và xác nhận hợp lệ.', 'PENDING');
        } else {
            $giaoDichGoc[] = $dong;
        }
    }
    try {
        if ($don['Kenh_Ban']==='POS') {
            $thuPOS=array_values(array_filter($giaoDichGoc,static fn($t)=>$t['Loai_GD']==='Thanh Toán' && $t['Trang_Thai']==='Thành Công'));
            if (count($thuPOS)!==1 || count($giaoDichGoc)!==1 || $thuPOS[0]['So_Tien']!==$don['Tong_Tien'] || $thuPOS[0]['Phuong_Thuc_TT']!==$don['Phuong_Thuc_TT'] || !in_array($thuPOS[0]['Cong_Thanh_Toan'],['POS_CASH','POS_TRANSFER','PAWNEST_DEMO'],true)) return $tuChoi('POS thiếu chứng từ thanh toán hợp lệ.');
            if ($thuPOS[0]['Cong_Thanh_Toan']==='PAWNEST_DEMO' && (!moiTruongDemo() || ($don['Ma_KH']!==null && !duLieuDemoChoPhep($don['Ma_KH'])))) return $tuChoi('POS demo ngoài môi trường demo.');
            $taiChinh=['du_dieu_kien'=>true,'thong_bao'=>'Đơn POS đã thu và thực xuất.','tien_thua'=>'0.00'];
        } else $taiChinh = danhGiaTaiChinhDon($don, $giaoDichGoc, true);
    } catch (LoiXacThuc $loi) {
        return $tuChoi('PENDING: số tiền giao dịch gốc cần đối soát theo hợp đồng thanh toán.', 'PENDING');
    }
    if (!$taiChinh['du_dieu_kien']) return $tuChoi($taiChinh['thong_bao']);
    $tongHoan = tongHoanPhieuBanHang($pdo, $don['Ma_DH']);
    if (!(bool) $tongHoan['Trong_Gioi_Han_Tra']) return $tuChoi('PENDING: tổng hoàn trả vượt giá trị bán gốc.', 'PENDING');
    $hoaDon = docHoaDonDaLuu($pdo, $don['Ma_DH']);
    if ($hoaDon && $hoaDon['Tong_Tien'] !== $don['Tong_Tien']) return $tuChoi('PENDING: hóa đơn đã lưu lệch tổng giao dịch gốc.', 'PENDING');
    $ketQua = ['Ma_DH'=>$don['Ma_DH'],'dieu_kien'=>[
        'cho_phep'=>true,'trang_thai'=>'SAN_SANG','ly_do'=>$taiChinh['thong_bao']]];
    if ($chiDieuKien) return $ketQua;
    $thu = array_values(array_filter($giaoDich, static fn(array $dong): bool => $dong['Loai_GD'] !== 'Hoàn Tiền'))[0];
    $doiSoat = json_decode($thu['Ghi_Chu'], true);
    $hoanTien = [];
    foreach ($giaoDich as $dong) {
        if ($dong['Loai_GD'] !== 'Hoàn Tiền') continue;
        $hoanTien[] = array_intersect_key($dong, array_flip(['Ma_TT','Ma_TT_Goc','Ma_TH','So_Tien','Trang_Thai','Thoi_Diem_TT']))
            + ['loai'=>$dong['Ma_TH'] !== null ? 'tra-hang' : 'hoan-phan-du'];
    }
    return $ketQua + ['loai'=>'PHIEU_BAN_HANG_NOI_BO','ma_phieu'=>$hoaDon['Ma_HD'] ?? $don['Ma_DH'],
        'nguon_ma_phieu'=>$hoaDon ? 'Hoa_Don' : 'Don_Hang','hoa_don_da_luu'=>$hoaDon ? ['Ma_HD'=>$hoaDon['Ma_HD'],'Ngay_Lap'=>$hoaDon['Ngay_Lap']] : null,
        'demo'=>($thu['Cong_Thanh_Toan'] ?? null)==='PAWNEST_DEMO',
        'don_hang'=>array_intersect_key($don, array_flip(['Ma_DH','Ma_CN','Kenh_Ban','Trang_Thai','Ngay_Tao','Ngay_Hoan_Thanh','Ma_Voucher',
            'Tien_Hang','Phi_Giao','Giam_Tien_Hang','Giam_Phi_Giao','Tong_Tien'])),
        'chi_nhanh'=>docChiNhanhPhieuBanHang($pdo, $don['Ma_CN']),
        'khach_hang'=>['Ten_Nguoi_Nhan'=>$don['Ten_Nguoi_Nhan'],'SDT_Nguoi_Nhan'=>$don['SDT_Nguoi_Nhan'],
            'Dia_Chi_Giao_Hang'=>$don['Dia_Chi_Giao_Hang']],
        'items'=>docDongPhieuBanHang($pdo, $don['Ma_DH']),
        'thanh_toan'=>['Ma_TT'=>$thu['Ma_TT'],'Phuong_Thuc_TT'=>$thu['Phuong_Thuc_TT'],
            'Trang_Thai'=>$thu['Trang_Thai'],'Thoi_Diem_TT'=>$thu['Thoi_Diem_TT'],
            'tien_thanh_toan_goc'=>$thu['So_Tien'],'tien_thuc_nhan'=>$doiSoat['tien_khach_dua']
                ?? (isset($doiSoat['da_nhan']) ? $doiSoat['da_nhan'] . '.00' : $thu['So_Tien']),
            'tien_thua'=>$doiSoat['tien_thua'] ?? $taiChinh['tien_thua'],'da_hoan'=>$tongHoan['Da_Hoan'],'cho_hoan'=>$tongHoan['Cho_Hoan']],
        'tra_hang'=>cacYeuCauCuaDon($pdo, $don['Ma_DH']),'hoan_tien'=>$hoanTien,
        'ghi_chu'=>['Phiếu nội bộ, không phải hóa đơn điện tử. Tổng bán gốc giữ nguyên; hoàn trả trình bày riêng.',
            'Thông tin chi nhánh tại thời điểm tra cứu. V3 chưa lưu snapshot tên, địa chỉ và liên hệ chi nhánh tại ngày bán.',
            'Dữ liệu được tổng hợp khi xem, không phải bản chứng từ đã lưu trữ bất biến.']];
}
