<?php
declare(strict_types=1);

function coNguonTiepNhanDatLich(PDO $pdo): bool
{
    return (bool)$pdo->query("SELECT 1 FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Dat_Lich' AND COLUMN_NAME='Thoi_Diem_Tiep_Nhan'")->fetchColumn();
}

function coNguonBanGiaoDatLich(PDO $pdo): bool
{
    return (bool)$pdo->query("SELECT 1 FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Dat_Lich' AND COLUMN_NAME='Thoi_Diem_Ban_Giao'")->fetchColumn();
}

function maThuDangSuDungDichVu(array $detail): array
{
    $pets = [];
    foreach ($detail['Chi_Tiet'] as $line) {
        if ($line['Trang_Thai']!=='Đã Hủy') $pets[$line['Ma_TC']]=true;
    }
    foreach ($detail['Phong'] as $room) {
        if ($room['Trang_Thai']==='Đã Hủy') continue;
        foreach ($room['Thu_Cung'] as $pet) $pets[$pet['Ma_TC']]=true;
    }
    return array_keys($pets);
}

function lyDoChanTiepNhanMotPhan(PDO $pdo, array $detail): ?string
{
    $head=$detail['Dat_Lich'];
    if ($detail['Thanh_Toan'] || (float)$head['Tien_Coc_Yeu_Cau']>0 || $head['Ma_Voucher'] || (float)$head['Giam_Gia']>0) {
        return 'Cần có phân bổ cọc và giảm giá theo thú cưng trước khi tiếp nhận một phần.';
    }
    if ($detail['Hoa_Don'] || $detail['Phu_Thu'] || !coNguonTiepNhanDatLich($pdo)) {
        return 'Lịch chưa đủ dữ liệu để tiếp nhận một phần.';
    }
    return null;
}

/** Runs inside the existing Booking lock and transaction. */
function chuanBiTiepNhanDatLich(PDO $pdo,array $actor,array $body,array $head,string $now): string
{
    $id=$head['Ma_DL'];
    $detail=chiTietVongDoiDichVu($pdo,$actor,$id);
    $active=maThuDangSuDungDichVu($detail);
    $selected=$body['ma_thu_cung']??$active;
    yeuCauTrangThaiDichVu($selected && !array_diff($selected,$active),'Danh sách thú cưng đã thay đổi. Vui lòng tải lại lịch.');
    $services=array_values(array_filter($detail['Chi_Tiet'],static fn($line)=>$line['Trang_Thai']==='Đã Giữ Chỗ'));
    $rooms=array_values(array_filter($detail['Phong'],static fn($room)=>$room['Trang_Thai']==='Đã Giữ Chỗ'));
    yeuCauTrangThaiDichVu(!array_filter([...$detail['Chi_Tiet'],...$detail['Phong']],
        static fn($line)=>!in_array($line['Trang_Thai'],['Đã Hủy','Đã Giữ Chỗ'],true)),
        'Lịch có dịch vụ không còn ở trạng thái giữ chỗ.');
    $arrival=min([...array_column($services,'Bat_Dau_Du_Kien'),...array_column($rooms,'Nhan_Phong_Du_Kien'),'9999-12-31 23:59:59']);
    yeuCauTrangThaiDichVu($arrival!=='9999-12-31 23:59:59','Lịch không còn dịch vụ chờ tiếp nhận.');
    $excluded=array_diff($active,$selected);
    if ($excluded) {
        yeuCauTrangThaiDichVu($actor['Ma_VT']!=='VT02','Lễ tân phải tiếp nhận toàn bộ thú cưng trong lượt đặt.');
        yeuCauTrangThaiDichVu(($body['xac_nhan_huy']??false)===true,'Cần xác nhận hủy dịch vụ của thú cưng không được chọn.');
        $reason=lyDoChanTiepNhanMotPhan($pdo,$detail);
        yeuCauTrangThaiDichVu($reason===null,$reason??'');
        $keptRooms=[];
        foreach ($rooms as $room) {
            $occupants=array_column($room['Thu_Cung'],'Ma_TC');
            $kept=array_intersect($occupants,$selected);
            yeuCauTrangThaiDichVu(!$kept||count($kept)===count($occupants),
                'Cần chính sách phân bổ giá khi chỉ một phần thú cưng sử dụng phòng chung.');
            if ($kept) {
                $keptRooms[]=$room;
            } else {
                truyVanDichVu($pdo,"UPDATE CT_Dat_Phong SET Trang_Thai='Đã Hủy' WHERE Ma_CT_DP=?",[$room['Ma_CT_DP']]);
            }
        }
        $rooms=$keptRooms;
        foreach ($services as $line) {
            if (!in_array($line['Ma_TC'],$excluded,true)) continue;
            truyVanDichVu($pdo,"UPDATE PC_DV SET Trang_Thai='Đã Hủy' WHERE Ma_CT_DV=? AND Trang_Thai='Đã Phân Công'",[$line['Ma_CT_DV']]);
            truyVanDichVu($pdo,"UPDATE CT_Dat_DV SET Trang_Thai='Đã Hủy' WHERE Ma_CT_DV=?",[$line['Ma_CT_DV']]);
        }
        truyVanDichVu($pdo,"UPDATE Dat_Lich SET Tong_Tien=(SELECT COALESCE(SUM(Don_Gia_Khi_Dat),0)
            FROM CT_Dat_DV WHERE Ma_DL=? AND Trang_Thai<>'Đã Hủy')+(SELECT COALESCE(SUM(Thanh_Tien),0)
            FROM CT_Dat_Phong WHERE Ma_DL=? AND Trang_Thai<>'Đã Hủy') WHERE Ma_DL=?",[$id,$id,$id]);
    }
    $remaining=array_values(array_filter($services,static fn($job)=>in_array($job['Ma_TC'],$selected,true)));
    if ($remaining && min(array_column($remaining,'Bat_Dau_Du_Kien'))<substr($now,0,16).':00') {
        yeuCauTrangThaiDichVu(!$rooms,'Giờ Grooming trong lịch kết hợp đã qua. Cần kiểm tra lại phương án phục vụ.');
        throw new LoiXacThuc('Giờ Grooming đã qua. Vui lòng xác nhận lịch mới trước khi tiếp nhận.',409);
    }
    return $arrival;
}
