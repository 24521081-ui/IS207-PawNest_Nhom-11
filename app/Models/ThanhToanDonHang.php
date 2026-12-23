<?php
declare(strict_types=1);
require_once __DIR__ . '/MaDinhDanh.php';
require_once __DIR__ . '/../Services/ThanhToanDemo.php';

function ghiYeuCauThanhToanDemo(PDO $pdo, string $maDH, string $tien, ?string $maGH, array $cacDong, string $phuongThuc = 'Trực Tuyến'): void
{
    soTienThanhToanVND($tien);
    $duLieu = ['gio' => $maGH, 'dong' => [], 'demo' => true];
    if ($maGH !== null) {
        foreach ($cacDong as $sku => $dong) $duLieu['dong'][] = [$sku, $dong['version']];
    }
    $lenh = $pdo->prepare("INSERT INTO Thanh_Toan (Ma_TT,Ma_DH,Loai_GD,Phuong_Thuc_TT,So_Tien,
        Cong_Thanh_Toan,Ma_Tham_Chieu_GD,Request_Key,Ghi_Chu)
        VALUES (?,?,'Thanh Toán',?,?,'PAWNEST_DEMO',?,?,?)");
    $lenh->execute([capMaDinhDanh($pdo,'TT'), $maDH, $phuongThuc, $tien, $maDH,
        hash('sha256', 'thu-demo:' . $maDH), json_encode($duLieu, JSON_THROW_ON_ERROR)]);
}

function soTienThanhToanVND(string $tien): int
{
    if (!preg_match('/\A([1-9][0-9]{0,12})\.00\z/', $tien, $phan) || (int) $phan[1] > 2147483647) {
        throw new LoiXacThuc('Thanh toán demo chỉ nhận số tiền VND nguyên, dương và trong giới hạn. Hãy chọn COD nếu cần.', 409);
    }
    return (int) $phan[1];
}

function docYeuCauDemo(PDO $pdo, string $maDH, bool $khoa = false): ?array
{
    $lenh = $pdo->prepare("SELECT Ma_TT,Ma_DH,Phuong_Thuc_TT,So_Tien,Ma_Tham_Chieu_GD,Trang_Thai,Ghi_Chu,Thoi_Diem_TT FROM Thanh_Toan
        WHERE Cong_Thanh_Toan='PAWNEST_DEMO' AND Loai_GD='Thanh Toán' AND Ma_DH=?" . ($khoa ? ' FOR UPDATE' : ''));
    $lenh->execute([$maDH]);
    return $lenh->fetch() ?: null;
}

function docGiaoDichCuaDon(PDO $pdo, string $maDH, bool $khoa = false): array
{
    $lenh = $pdo->prepare("SELECT Ma_TT,Loai_GD,Phuong_Thuc_TT,So_Tien,Trang_Thai,Thoi_Diem_TT,Cong_Thanh_Toan
        FROM Thanh_Toan WHERE Ma_DH=? ORDER BY Ngay_Tao, Ma_TT" . ($khoa ? ' FOR UPDATE' : ''));
    $lenh->execute([$maDH]);
    return $lenh->fetchAll();
}

function ghiCanHoanTienDon(PDO $pdo, array $goc, string $soTien, string $mucDich = 'huy-don'): void
{
    if (!in_array($mucDich, ['huy-don', 'hoan-phan-du'], true)) {
        throw new LogicException('Mục đích hoàn tiền không hợp lệ.');
    }
    // Phân loại tại yêu cầu hoàn con, giữ giao dịch Thành Công bất biến.
    $khoa = hash('sha256', 'yeu-cau-hoan-don:' . $goc['Ma_TT']);
    $ghiChu = json_encode(['muc_dich' => $mucDich, 'ma_tt_goc' => $goc['Ma_TT']], JSON_THROW_ON_ERROR);
    $lenh = $pdo->prepare("INSERT INTO Thanh_Toan
        (Ma_TT,Ma_DH,Loai_GD,Phuong_Thuc_TT,So_Tien,Ma_TT_Goc,Trang_Thai,Request_Key,Ghi_Chu)
        VALUES (?,?,'Hoàn Tiền',?,?,?,'Cần Hoàn Tiền',?,?) AS moi
        ON DUPLICATE KEY UPDATE
            Ghi_Chu=IF(Thanh_Toan.Trang_Thai='Cần Hoàn Tiền'
                AND (?='huy-don' OR Thanh_Toan.Ghi_Chu=moi.Ghi_Chu), moi.Ghi_Chu, Thanh_Toan.Ghi_Chu),
            So_Tien=IF(Thanh_Toan.Trang_Thai='Cần Hoàn Tiền',
                GREATEST(Thanh_Toan.So_Tien,moi.So_Tien),Thanh_Toan.So_Tien)");
    $lenh->execute([capMaDinhDanh($pdo,'TT'), $goc['Ma_DH'], $goc['Phuong_Thuc_TT'], $soTien, $goc['Ma_TT'], $khoa, $ghiChu, $mucDich]);
}

function batDauGiaoDichDonHang(PDO $pdo): void
{
    if ($pdo->inTransaction()) throw new LogicException('Không mở transaction đơn hàng lồng nhau.');
    $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    $pdo->beginTransaction();
}

function nemLoiGiaoDichDonHang(Throwable $loi): never
{
    if ($loi instanceof PDOException && ($loi->getCode() === '45000'
        || in_array((int) ($loi->errorInfo[1] ?? 0), [1205, 1213], true))) {
        throw new LoiXacThuc('Đơn, giao dịch hoặc tồn đang thay đổi hoặc chưa đủ điều kiện. Kiểm tra lại trạng thái trước khi thử lại.', 409);
    }
    throw $loi;
}

/** DTO dùng chung cho tiếp nhận, thực xuất và hiển thị, không công bố Ghi_Chu nội bộ. */
function dieuKienTaiChinhDon(PDO $pdo, array $don, bool $khoa = false, bool $banGiao = false): array
{
    $lenh = $pdo->prepare('SELECT Ma_TT, Ma_DH, Loai_GD, Phuong_Thuc_TT, So_Tien, Trang_Thai,
        Cong_Thanh_Toan, Ma_Tham_Chieu_GD, Ma_TT_Goc, Ma_TH, Request_Key, Ghi_Chu
        FROM Thanh_Toan WHERE Ma_DH=? ORDER BY Ngay_Tao, Ma_TT' . ($khoa ? ' FOR UPDATE' : ''));
    $lenh->execute([$don['Ma_DH']]);
    return danhGiaTaiChinhDon($don, $lenh->fetchAll(), $banGiao);
}

/** Cùng quy tắc LR-01; bên đọc phiếu tách hoàn trả có nguồn hợp lệ trước khi đánh giá khoản thu gốc. */
function danhGiaTaiChinhDon(array $don, array $giaoDich, bool $banGiao = false): array
{
    $ketQua = ['du_dieu_kien' => false, 'thong_bao' => 'Đơn chưa đủ điều kiện tài chính.',
        'tien_thua' => '0.00', 'trang_thai_hoan' => null];
    if ($don['Trang_Thai'] === 'Đã Hủy') {
        return array_replace($ketQua, ['thong_bao' => 'Đơn đã hủy, không thể tiếp tục xử lý.']);
    }
    $cacKhoanThu = array_values(array_filter($giaoDich, static fn(array $dong): bool => $dong['Loai_GD'] !== 'Hoàn Tiền'));
    $cacKhoanHoan = array_values(array_filter($giaoDich, static fn(array $dong): bool => $dong['Loai_GD'] === 'Hoàn Tiền'));
    if (($don['Kenh_Ban'] ?? 'Trực Tuyến') === 'POS') {
        $thu = $cacKhoanThu[0] ?? null;
        if (count($cacKhoanThu) !== 1 || $thu['Loai_GD'] !== 'Thanh Toán' || $thu['Trang_Thai'] !== 'Thành Công'
            || $thu['So_Tien'] !== $don['Tong_Tien'] || $thu['Phuong_Thuc_TT'] !== $don['Phuong_Thuc_TT']
            || !in_array($thu['Cong_Thanh_Toan'] ?? null,['POS_CASH','POS_TRANSFER','PAWNEST_DEMO'],true)) return $ketQua;
        if ($thu['Cong_Thanh_Toan']==='PAWNEST_DEMO' && (!moiTruongDemo() || ($don['Ma_KH']!==null && !duLieuDemoChoPhep($don['Ma_KH'])))) return $ketQua;
        return array_replace($ketQua,['du_dieu_kien'=>true,'thong_bao'=>'Đơn POS đã xác nhận thu.']);
    }
    if ($don['Phuong_Thuc_TT'] === 'COD') {
        if ($cacKhoanHoan) return $ketQua;
        foreach ($cacKhoanThu as $thu) {
            if (($thu['Cong_Thanh_Toan'] ?? null) === 'PAWNEST_DEMO' && !duLieuDemoChoPhep($don['Ma_KH'] ?? null)) return $ketQua;
            if (($thu['Cong_Thanh_Toan'] ?? null) === 'PAWNEST_DEMO' && $thu['Trang_Thai'] === 'Chờ Xác Nhận' && duLieuDemoChoPhep($don['Ma_KH'] ?? null)) continue;
            if (!in_array($thu['Trang_Thai'], ['Thành Công','Thất Bại','Hết Hạn'], true)) return $ketQua;
        }
        if ($banGiao && $don['Ma_PTG'] === 'PTG03') {
            $daThu = array_filter($cacKhoanThu, static fn(array $thu): bool => $thu['Trang_Thai'] === 'Thành Công'
                && $thu['Phuong_Thuc_TT'] === 'COD' && $thu['So_Tien'] === $don['Tong_Tien']);
            if (count($daThu) !== 1) {
                return array_replace($ketQua, ['thong_bao' => 'BLOCKED: COD nhận tại cửa hàng cần xác nhận đủ thực thu trước bàn giao.']);
            }
        }
        return array_replace($ketQua, ['du_dieu_kien' => true, 'thong_bao' => 'COD theo điều kiện nhận hàng của đơn.']);
    }
    if ($don['Phuong_Thuc_TT'] !== 'Trực Tuyến' || count($cacKhoanThu) !== 1) return $ketQua;
    $thu = $cacKhoanThu[0];
    if ($thu['Trang_Thai'] !== 'Thành Công' || !in_array($thu['Cong_Thanh_Toan'], ['payOS','PAWNEST_DEMO'], true)
        || $thu['Phuong_Thuc_TT'] !== 'Trực Tuyến' || $thu['So_Tien'] !== $don['Tong_Tien']) return $ketQua;
    $doiSoat = json_decode($thu['Ghi_Chu'] ?? '', true);
    if (!is_array($doiSoat)) return array_replace($ketQua, ['thong_bao' => 'BLOCKED: dữ liệu thanh toán cũ cần đối soát tài chính.']);
    if (isset($doiSoat['yeu_cau_huy'])) {
        return array_replace($ketQua, ['thong_bao' => 'Đơn đang có yêu cầu hủy, chờ hoàn tất đối soát.']);
    }
    if (($thu['Cong_Thanh_Toan'] ?? null) === 'PAWNEST_DEMO' && (!($doiSoat['demo'] ?? false) || !duLieuDemoChoPhep($don['Ma_KH'] ?? null))) return $ketQua;
    $canThu = soTienThanhToanVND($don['Tong_Tien']);
    $daNhan = $doiSoat['da_nhan'] ?? null;
    // Dữ liệu legacy không chứng minh được số thực nhận phải được đối soát lại.
    if (!is_int($daNhan) || $daNhan < $canThu || empty($doiSoat['lien_ket']) || empty($thu['Ma_Tham_Chieu_GD'])) {
        return array_replace($ketQua, ['thong_bao' => 'BLOCKED: cần đối soát số tiền thực nhận và liên kết thanh toán.']);
    }
    $phanDu = $daNhan - $canThu;
    if ($phanDu === 0) {
        if ($cacKhoanHoan || !empty($doiSoat['can_hoan'])) return $ketQua;
    } else {
        if (count($cacKhoanHoan) !== 1 || empty($doiSoat['can_hoan'])) return $ketQua;
        $hoan = $cacKhoanHoan[0];
        $phanLoai = json_decode($hoan['Ghi_Chu'] ?? '', true);
        if (($phanLoai['muc_dich'] ?? null) !== 'hoan-phan-du' || ($phanLoai['ma_tt_goc'] ?? null) !== $thu['Ma_TT']
            || $hoan['Ma_TT_Goc'] !== $thu['Ma_TT'] || $hoan['Ma_TH'] !== null
            || $hoan['Request_Key'] !== hash('sha256', 'yeu-cau-hoan-don:' . $thu['Ma_TT'])
            || $hoan['So_Tien'] !== $phanDu . '.00' || $hoan['Phuong_Thuc_TT'] !== $thu['Phuong_Thuc_TT']
            || !in_array($hoan['Trang_Thai'], ['Cần Hoàn Tiền','Đã Hoàn Tiền'], true)) {
            return array_replace($ketQua, ['thong_bao' => 'BLOCKED: yêu cầu hoàn chưa chứng minh được là hoàn riêng phần tiền thừa.']);
        }
        $ketQua['tien_thua'] = $hoan['So_Tien'];
        $ketQua['trang_thai_hoan'] = $hoan['Trang_Thai'];
    }
    $thongBao = $phanDu === 0 ? 'Đã thanh toán đủ.' : 'Đã thanh toán đủ. Tiền thừa ' . $ketQua['tien_thua']
        . ($ketQua['trang_thai_hoan'] === 'Cần Hoàn Tiền' ? ' đang chờ hoàn riêng.' : ' đã hoàn riêng.');
    return array_replace($ketQua, ['du_dieu_kien' => true, 'thong_bao' => $thongBao]);
}

function timDonDangChoTheoDongGio(PDO $pdo, string $maKH, string $maCN, string $maGH, array $cacDong): ?string
{
    $lenh = $pdo->prepare("SELECT d.Ma_DH,t.Ghi_Chu FROM Don_Hang d JOIN Thanh_Toan t ON t.Ma_DH=d.Ma_DH
        WHERE d.Ma_KH=? AND d.Ma_CN=? AND d.Trang_Thai='Chờ Thanh Toán'
        AND t.Cong_Thanh_Toan IN ('payOS','PAWNEST_DEMO') AND t.Loai_GD='Thanh Toán'");
    $lenh->execute([$maKH,$maCN]);
    foreach ($lenh->fetchAll() as $don) {
        $duLieu = json_decode($don['Ghi_Chu'] ?? '', true, 16);
        if (($duLieu['gio'] ?? null) !== $maGH) continue;
        foreach ($duLieu['dong'] ?? [] as [$sku, $phien]) {
            if (isset($cacDong[$sku]) && $cacDong[$sku]['version'] === $phien) return $don['Ma_DH'];
        }
    }
    return null;
}
