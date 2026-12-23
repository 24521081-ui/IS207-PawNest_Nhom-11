<?php
declare(strict_types=1);

require_once __DIR__ . '/ThaoTacDichVu.php';

/** Tiền lấy từ hóa đơn phát hành và snapshot từng chi tiết, theo đúng đơn vị tiền của booking. */
function docKhoanThuLichLeTan(PDO $pdo, array $actor, string $id, bool $khoa = false): array
{
    $scope = dieuKienNhomLichDichVu('cho-thanh-toan');
    $duDieuKien = truyVanDichVu($pdo, "SELECT d.Ma_DL FROM Dat_Lich d WHERE d.Ma_DL=? AND d.Ma_CN=? AND $scope"
        . ($khoa ? ' FOR UPDATE OF d' : ''), [$id,$actor['Ma_CN']])->fetchColumn();
    if (!$duDieuKien) throw new LoiXacThuc('Lịch không thuộc chi nhánh hoặc không còn khoản phải thu.',404);

    $d = chiTietVongDoiDichVu($pdo,$actor,$id);
    $hoaDon = $d['Hoa_Don'];
    $paid = $d['Chi_Phi']['Da_Thanh_Toan'];
    $due = $d['Chi_Phi']['Con_Lai'];
    $cents = static fn(string $s): int => (int)str_replace('.','',$s);
    if ($cents($due) <= 0 || $cents($paid) < 0) throw new LoiXacThuc('Cần kiểm tra lại công nợ lịch hẹn.',409);
    $pets = [];
    $charges = [];
    foreach ($d['Chi_Tiet'] as $line) {
        if ($line['Trang_Thai'] !== 'Hoàn Thành') continue;
        $pet = $line['Ma_TC'];
        $pets[$pet] = ['id'=>$pet,'name'=>$line['Ten_TC']];
        $charges[] = ['id'=>$line['Ma_CT_DV'],'kind'=>'grooming','label'=>$line['Ten_DV'],
            'amount'=>$line['Don_Gia_Khi_Dat'],'petIds'=>[$pet]];
    }
    foreach ($d['Phong'] as $room) {
        if ($room['Trang_Thai'] !== 'Hoàn Thành') continue;
        foreach ($room['Thu_Cung'] as $pet) {
            $pets[$pet['Ma_TC']] = ['id'=>$pet['Ma_TC'],'name'=>$pet['Ten_TC']];
        }
        $charges[] = ['id'=>$room['Ma_CT_DP'],'kind'=>'lodging','label'=>$room['Ten_Phong'],
            'amount'=>$room['Thanh_Tien'],'petIds'=>array_column($room['Thu_Cung'],'Ma_TC')];
    }
    foreach ($d['Phu_Thu'] as $fee) {
        if ($fee['Trang_Thai'] !== 'Đã Xác Nhận') continue;
        $charges[] = ['id'=>$fee['Ma_PT'],'kind'=>'fee','label'=>$fee['Noi_Dung'],'amount'=>$fee['So_Tien'],'petIds'=>[]];
    }
    $gross = array_sum(array_map($cents,array_column($charges,'amount')));
    if ($gross - $cents($hoaDon['Giam_Gia']) !== $cents($hoaDon['Tong_Tien'])) {
        throw new LoiXacThuc('Chi tiết dịch vụ không khớp với hóa đơn đã phát hành.',409);
    }
    $types = array_column($charges,'kind');
    $labels = array_filter([in_array('grooming',$types,true) ? 'Grooming' : '',
        in_array('lodging',$types,true) ? 'Lưu trú' : '']);
    $deposit = array_sum(array_map(static fn(array $t): int => $t['Loai_GD'] === 'Đặt Cọc' && $t['Trang_Thai'] === 'Thành Công'
        ? $cents($t['So_Tien']) : 0, $d['Thanh_Toan']));
    $dangDoiSoat = array_filter($d['Thanh_Toan'], static fn(array $t): bool =>
        in_array($t['Trang_Thai'], ['Chờ Xác Nhận','Chưa Rõ','Thanh Toán Muộn','Cần Hoàn Tiền'],true));
    return ['id'=>$id,'branchCode'=>$actor['Ma_CN'],'customerId'=>$d['Dat_Lich']['Ma_KH'],
        'customer'=>$d['Khach_Hang']['Ho_Ten'] ?? '', 'phone'=>$d['Khach_Hang']['SDT'] ?? '',
        'invoiceId'=>$hoaDon['Ma_HD'],'eligible'=>!$dangDoiSoat,'pets'=>array_values($pets),'charges'=>$charges,
        'serviceLabel'=>implode(' + ',$labels),'discount'=>$hoaDon['Giam_Gia'],'prepaid'=>$paid,'due'=>$due,
        'prepaidLabel'=>$deposit > 0 && $deposit === $cents($paid) ? 'Đã đặt cọc' : 'Đã thanh toán trước'];
}


/** Chuẩn hóa chứng từ đã ghi, gồm cả phiếu lưu trước đợt cập nhật mẫu in. */
function chuanHoaPhieuLeTan(array $phieu): array
{
    $donVi = static fn(string $tien): int => (int)str_replace('.','',$tien);
    $lich = $phieu['booking'];
    $giam = $donVi($phieu['giam_san_pham']) + $donVi($lich['discount'] ?? '0.00');
    $daTra = $donVi($lich['prepaid'] ?? '0.00');
    $phieu['tong_cong'] = tienBookingTuDonVi($donVi($phieu['can_thu']) + $giam + $daTra);
    $phieu['giam_gia'] = tienBookingTuDonVi($giam);
    $phieu['da_thanh_toan_truoc'] = tienBookingTuDonVi($daTra);
    foreach ($phieu['items'] as &$dong) {
        $dong['Thanh_Tien'] = tienBookingTuDonVi($donVi($dong['Gia_Ban'])*(int)$dong['So_Luong']);
    }
    unset($dong);
    return $phieu;
}
