<?php
declare(strict_types=1);

const TRUONG_DON_HANG_KHACH = 'Ma_DH, Ma_CN, Ma_PTG, Ma_Voucher, Phuong_Thuc_TT, Trang_Thai, Ten_Nguoi_Nhan,
    SDT_Nguoi_Nhan, Dia_Chi_Giao_Hang, Tien_Hang, Phi_Giao, Giam_Tien_Hang, Giam_Phi_Giao, Tong_Tien,
    Loi_Nhan, Han_Thanh_Toan, Ngay_Tao';

function docDonMuaHang(PDO $pdo, string $cot, string $ma, ?string $maKH, bool $khoa): ?array
{
    $cauLenh = $pdo->prepare('SELECT ' . TRUONG_DON_HANG_KHACH . ', Ma_KH FROM Don_Hang WHERE '
        . ($cot === 'Request_Key' ? 'Request_Key' : 'Ma_DH') . " = ? AND Kenh_Ban = 'Trực Tuyến'"
        . ($maKH !== null ? ' AND Ma_KH = ?' : '') . ($khoa ? ' FOR UPDATE' : ''));
    $cauLenh->execute($maKH === null ? [$ma] : [$ma, $maKH]);
    return $cauLenh->fetch() ?: null;
}

function docCacDongDonHang(PDO $pdo, string $maDH): array
{
    $cauLenh = $pdo->prepare('SELECT Ma_SKU, So_Luong, Don_Gia_Khi_Dat, Ten_Hang_Khi_Dat
        FROM CT_Don_Hang WHERE Ma_DH = ? ORDER BY Ma_SKU');
    $cauLenh->execute([$maDH]);
    return $cauLenh->fetchAll();
}

function danhSachDonMuaHang(PDO $pdo, string $maKH, int $trang, bool $dangXuLy = false): array
{
    $cauLenh = $pdo->prepare('SELECT ' . TRUONG_DON_HANG_KHACH . " FROM Don_Hang
        WHERE Ma_KH = ? AND Kenh_Ban = 'Trực Tuyến'"
        . ($dangXuLy ? " AND Trang_Thai IN ('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao')" : '')
        . ' ORDER BY Ngay_Tao DESC, Ma_DH DESC LIMIT 21 OFFSET ?');
    $cauLenh->bindValue(1, $maKH);
    $cauLenh->bindValue(2, ($trang - 1) * 20, PDO::PARAM_INT);
    $cauLenh->execute();
    $cacDon = $cauLenh->fetchAll();
    return ['items' => array_slice($cacDon, 0, 20), 'has_more' => count($cacDon) > 20, 'page' => $trang];
}

/** Phạm vi chi nhánh do Controller xác định từ phiên nhân viên. Chỉ đọc. */
function danhSachDonHangVanHanh(PDO $pdo,?string $branch,int $page,string $search,string $status,string $group):array
{
    $where=["Kenh_Ban='Trực Tuyến'"];$params=[];
    if($branch!==null){$where[]='Ma_CN=?';$params[]=$branch;}
    if($status!==''){$where[]='Trang_Thai=?';$params[]=$status;}
    if($group==='dang-xu-ly')$where[]="Trang_Thai IN ('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao')";
    if($search!==''){
        $needle='%'.str_replace(['!','%','_'],['!!','!%','!_'],$search).'%';
        $where[]="(Ma_DH LIKE ? ESCAPE '!' OR Ten_Nguoi_Nhan LIKE ? ESCAPE '!' OR SDT_Nguoi_Nhan LIKE ? ESCAPE '!')";
        array_push($params,$needle,$needle,$needle);
    }
    $condition=implode(' AND ',$where);
    $q=$pdo->prepare("SELECT COUNT(*) FROM Don_Hang WHERE $condition");$q->execute($params);$total=(int)$q->fetchColumn();
    $offset=($page-1)*20;
    $q=$pdo->prepare("SELECT ".TRUONG_DON_HANG_KHACH." FROM Don_Hang WHERE $condition ORDER BY Ngay_Tao DESC,Ma_DH DESC LIMIT 20 OFFSET $offset");
    $q->execute($params);
    return ['items'=>$q->fetchAll(),'pagination'=>['page'=>$page,'total'=>$total,'total_pages'=>(int)ceil($total/20)]];
}

function docDonHangVanHanh(PDO $pdo,?string $branch,string $id):array
{
    $q=$pdo->prepare('SELECT '.TRUONG_DON_HANG_KHACH." FROM Don_Hang WHERE Ma_DH=? AND Kenh_Ban='Trực Tuyến'".($branch===null?'':' AND Ma_CN=?'));
    $q->execute($branch===null?[$id]:[$id,$branch]);$row=$q->fetch();
    if(!$row)throw new LoiXacThuc('Không tìm thấy đơn trong phạm vi của bạn.',404);
    return $row+['items'=>docCacDongDonHang($pdo,$id)];
}

function donHangDaXuatKho(PDO $pdo, string $maDH): bool
{
    $cauLenh = $pdo->prepare("SELECT 1 FROM Bien_Dong_TK WHERE Loai_Bien_Dong = 'ORDER_OUT'
        AND Ma_Chung_Tu_Tham_Chieu = ? LIMIT 1 FOR UPDATE");
    $cauLenh->execute([$maDH]);
    return $cauLenh->fetchColumn() !== false;
}

function kiemTraThanhToanTruocKhiHuy(PDO $pdo, string $maDH): bool
{
    $cauLenh = $pdo->prepare("SELECT Trang_Thai FROM Thanh_Toan WHERE Ma_DH = ? AND Loai_GD <> 'Hoàn Tiền' FOR UPDATE");
    $cauLenh->execute([$maDH]);
    foreach ($cauLenh->fetchAll(PDO::FETCH_COLUMN) as $trangThai) {
        if (!in_array($trangThai, ['Thất Bại', 'Hết Hạn'], true)) {
            return false;
        }
    }
    return true;
}

function ghiDonMuaHang(PDO $pdo, array $thamSo, array $cacDong): string
{
    $maDH = 'DH' . bin2hex(random_bytes(9));
    $pdo->prepare("INSERT INTO Don_Hang (Ma_DH, Ma_KH, Ma_CN, Ma_PTG, Ma_Voucher, Kenh_Ban, Phuong_Thuc_TT,
        Trang_Thai, Ten_Nguoi_Nhan, SDT_Nguoi_Nhan, Dia_Chi_Giao_Hang, Tien_Hang, Phi_Giao, Giam_Tien_Hang,
        Giam_Phi_Giao, Khoang_Cach_Giao, Loi_Nhan, Request_Key)
        VALUES (?, ?, ?, ?, ?, 'Trực Tuyến', 'COD', 'Chờ Xử Lý', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
        ->execute([$maDH, ...$thamSo]);
    $cauLenh = $pdo->prepare('INSERT INTO CT_Don_Hang (Ma_DH, Ma_SKU, Ten_Hang_Khi_Dat, So_Luong, Don_Gia_Khi_Dat)
        VALUES (?, ?, ?, ?, ?)');
    foreach ($cacDong as $maSKU => $dong) {
        $cauLenh->execute([$maDH, $maSKU, $dong['name'], $dong['quantity'], $dong['price']]);
    }
    return $maDH;
}

function apDungVoucherDonHang(PDO $pdo, ?string $maVoucher, string $maKH, string $tienHang, string $phiGiao): array
{
    if ($maVoucher === null) {
        return [null, '0.00', '0.00'];
    }
    $cauLenh = $pdo->prepare("CALL sp_kiem_tra_voucher(?, ?, 'Sản Phẩm', 'Trực Tuyến', ?, ?, @pawnest_giam)");
    $cauLenh->execute([$maVoucher, $maKH, $tienHang, $phiGiao]);
    $cauLenh->closeCursor();
    $cauLenh = $pdo->prepare('SELECT Ma_Voucher, Loai, @pawnest_giam AS Giam FROM Voucher WHERE Ma_Voucher = ?');
    $cauLenh->execute([$maVoucher]);
    $voucher = $cauLenh->fetch();
    if (!$voucher || $voucher['Giam'] === null) {
        throw new RuntimeException('Procedure voucher không trả kết quả.');
    }
    $giam = (string) $voucher['Giam'];
    return $voucher['Loai'] === 'Phí Giao' ? [$voucher['Ma_Voucher'], '0.00', $giam] : [$voucher['Ma_Voucher'], $giam, '0.00'];
}

function timPhuongThucGiao(PDO $pdo, string $ma, bool $khoa): ?array
{
    $cauLenh = $pdo->prepare('SELECT Ma_PTG, Phi_Co_Ban, Don_Gia_Km, Khoang_Cach_Toi_Da FROM Phuong_Thuc_Giao
        WHERE Ma_PTG = ? AND Dang_Hoat_Dong = 1' . ($khoa ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$ma]);
    return $cauLenh->fetch() ?: null;
}

function docPhiGiao(PDO $pdo, array $phuongThuc, float $km): string
{
    if ($phuongThuc['Khoang_Cach_Toi_Da'] !== null && $km > (float) $phuongThuc['Khoang_Cach_Toi_Da']) {
        throw new LoiXacThuc('Địa chỉ vượt quá phạm vi giao hàng của phương thức đã chọn.', 409);
    }
    $cauLenh = $pdo->prepare('SELECT fn_tinh_phi_giao_hang(?, ?, ?)');
    $cauLenh->execute([$phuongThuc['Phi_Co_Ban'], $km, $phuongThuc['Don_Gia_Km']]);
    return (string) $cauLenh->fetchColumn();
}

function goiXuLyTonDonHang(PDO $pdo, string $maDH, bool $huy = false): void
{
    $cauLenh = $pdo->prepare($huy ? 'CALL sp_huy_don_hang(?, NULL)' : 'CALL sp_giu_cho_don_hang(?, NULL)');
    $cauLenh->execute([$maDH]);
    $cauLenh->closeCursor();
}

function ghiYeuCauTraToanDon(PDO $pdo, string $maDH, string $lyDo): string
{
    $cauLenh = $pdo->prepare("SELECT 1 FROM Tra_Hang WHERE Ma_DH = ? AND Trang_Thai NOT IN ('Từ Chối', 'Đã Hủy') LIMIT 1 FOR UPDATE");
    $cauLenh->execute([$maDH]);
    if ($cauLenh->fetchColumn() !== false) {
        throw new LoiXacThuc('Đơn hàng đã có yêu cầu trả.', 409);
    }
    $maTH = 'TH' . bin2hex(random_bytes(9));
    $pdo->prepare('INSERT INTO Tra_Hang (Ma_TH, Ma_DH, Ly_Do) VALUES (?, ?, ?)')->execute([$maTH, $maDH, $lyDo]);
    $cauLenh = $pdo->prepare('INSERT INTO CT_Tra_Hang (Ma_TH, Ma_DH, Ma_CT_DH, SL_Yeu_Cau)
        SELECT ?, Ma_DH, Ma_CT_DH, So_Luong FROM CT_Don_Hang WHERE Ma_DH = ?');
    $cauLenh->execute([$maTH, $maDH]);
    if (!$cauLenh->rowCount()) {
        throw new LoiXacThuc('Đơn hàng không có sản phẩm để trả.', 409);
    }
    return $maTH;
}
