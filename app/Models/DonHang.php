<?php
declare(strict_types=1);
require_once __DIR__ . '/MaDinhDanh.php';

const TRUONG_DON_HANG_KHACH = 'Ma_DH, Ma_CN, Ma_PTG, Ma_Voucher, Phuong_Thuc_TT, Trang_Thai, Ten_Nguoi_Nhan,
    SDT_Nguoi_Nhan, Dia_Chi_Giao_Hang, Tien_Hang, Phi_Giao, Giam_Tien_Hang, Giam_Phi_Giao, Tong_Tien,
    Loi_Nhan, Han_Thanh_Toan, Ngay_Tao, Ngay_Hoan_Thanh, Ma_NV_Ho_Tro';

function docDonMuaHang(PDO $pdo, string $cot, string $ma, ?string $maKH, bool $khoa): ?array
{
    $cauLenh = $pdo->prepare('SELECT ' . TRUONG_DON_HANG_KHACH . ', Ma_KH FROM Don_Hang WHERE '
        . ($cot === 'Request_Key' ? 'Request_Key' : 'Ma_DH') . " = ? AND Kenh_Ban = 'Trực Tuyến'"
        . ($maKH !== null ? ' AND Ma_KH = ?' : '') . ($khoa ? ' FOR UPDATE' : ''));
    $cauLenh->execute($maKH === null ? [$ma] : [$ma, $maKH]);
    return $cauLenh->fetch() ?: null;
}

function docDonCheckout(PDO $pdo, string $maKH, string $tienToKhoa): ?array
{
    $lenh = $pdo->prepare('SELECT ' . TRUONG_DON_HANG_KHACH . ", Ma_KH, Request_Key FROM Don_Hang
        WHERE Request_Key LIKE ? AND Ma_KH = ? AND Kenh_Ban = 'Trực Tuyến' FOR UPDATE");
    $lenh->execute([$tienToKhoa . '%', $maKH]);
    return $lenh->fetch() ?: null;
}

function docCacDongDonHang(PDO $pdo, string $maDH): array
{
    $cauLenh = $pdo->prepare('SELECT Ma_SKU, So_Luong, Don_Gia_Khi_Dat, Ten_Hang_Khi_Dat
        FROM CT_Don_Hang WHERE Ma_DH = ? ORDER BY Ma_SKU');
    $cauLenh->execute([$maDH]);
    return $cauLenh->fetchAll();
}

const TRANG_THAI_DON_HANG = ['Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao','Hoàn Thành','Đã Hủy'];

const DON_POS_DA_BAN = "d.Trang_Thai='Hoàn Thành' AND EXISTS (
    SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DH=d.Ma_DH AND t.Loai_GD='Thanh Toán'
    AND t.Trang_Thai='Thành Công' AND t.So_Tien=d.Tong_Tien)";

const NGUON_DON_LE_TAN = "FROM Don_Hang d LEFT JOIN Khach_Hang k ON k.Ma_KH=d.Ma_KH";
const TRANG_THAI_THU_DON_LE_TAN = "CASE
    WHEN EXISTS (SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DH=d.Ma_DH AND t.Loai_GD='Hoàn Tiền'
        AND t.Trang_Thai='Cần Hoàn Tiền') THEN 'Cần hoàn tiền'
    WHEN COALESCE((SELECT SUM(t.So_Tien) FROM Thanh_Toan t WHERE t.Ma_DH=d.Ma_DH
        AND t.Loai_GD='Hoàn Tiền' AND t.Trang_Thai IN ('Thành Công','Đã Hoàn Tiền')),0) >= d.Tong_Tien
        AND d.Tong_Tien>0 THEN 'Đã hoàn tiền'
    WHEN EXISTS (SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DH=d.Ma_DH AND t.Loai_GD='Hoàn Tiền'
        AND t.Trang_Thai IN ('Thành Công','Đã Hoàn Tiền')) THEN 'Đã hoàn tiền một phần'
    WHEN EXISTS (SELECT 1 FROM Thanh_Toan t WHERE t.Ma_DH=d.Ma_DH AND t.Loai_GD='Thanh Toán'
        AND t.Trang_Thai IN ('Thành Công','Cần Hoàn Tiền') AND t.So_Tien>=d.Tong_Tien) THEN 'Đã thanh toán'
    ELSE 'Chưa thanh toán' END";

function danhSachDonLeTan(PDO $pdo, string $chiNhanh, int $trang, string $tuKhoa = '',
    string $kenh = '', string $trangThai = '', bool $cuTruoc = false, ?string $maKhach = null, bool $dangXuLy = false): array
{
    $dieuKien = "d.Ma_CN=? AND (d.Kenh_Ban='Trực Tuyến' OR (d.Kenh_Ban='POS' AND " . DON_POS_DA_BAN . '))';
    $thamSo = [$chiNhanh];
    if ($dangXuLy) {
        $dieuKien .= " AND d.Kenh_Ban='Trực Tuyến' AND d.Trang_Thai IN ('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao')";
    }
    if ($maKhach !== null) {
        $dieuKien .= ' AND d.Ma_KH=?';
        $thamSo[] = $maKhach;
    }
    if ($kenh !== '') {
        $dieuKien .= ' AND d.Kenh_Ban=?';
        $thamSo[] = $kenh;
        if ($kenh === 'Trực Tuyến') $dieuKien .= " AND (d.Ma_PTG IS NULL OR d.Ma_PTG<>'" . MA_PHUONG_THUC_NHAN_TAI_CUA_HANG . "')";
    }
    if ($trangThai === 'da-thanh-toan-pos') {
        $dieuKien .= " AND d.Kenh_Ban='POS'";
    } elseif ($trangThai !== '') {
        $dieuKien .= " AND d.Kenh_Ban='Trực Tuyến' AND d.Trang_Thai=?";
        $thamSo[] = $trangThai;
    }
    if ($tuKhoa !== '') {
        $needle = '%' . strtr($tuKhoa, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
        $dieuKien .= " AND (d.Ma_DH LIKE ? ESCAPE '!'
            OR REPLACE(LOWER(k.Ho_Ten),'đ','d') COLLATE utf8mb4_0900_ai_ci LIKE REPLACE(LOWER(?),'đ','d') ESCAPE '!'
            OR REPLACE(LOWER(d.Ten_Nguoi_Nhan),'đ','d') COLLATE utf8mb4_0900_ai_ci LIKE REPLACE(LOWER(?),'đ','d') ESCAPE '!'";
        array_push($thamSo, $needle, $needle, $needle);
        if (preg_match('/^[+0-9\s.()\-]+$/u', $tuKhoa)) {
            $so = preg_replace('/\D/', '', $tuKhoa);
            if ($so !== '') {
                $so = '%' . preg_replace('/^84(?=\d{9}$)/', '0', $so) . '%';
                $dieuKien .= " OR REGEXP_REPLACE(k.SDT,'[^0-9]','') LIKE ? OR REGEXP_REPLACE(d.SDT_Nguoi_Nhan,'[^0-9]','') LIKE ?";
                array_push($thamSo, $so, $so);
            }
        }
        $dieuKien .= ')';
    }
    $lenh = $pdo->prepare('SELECT COUNT(*) ' . NGUON_DON_LE_TAN . ' WHERE ' . $dieuKien);
    $lenh->execute($thamSo);
    $tong = (int)$lenh->fetchColumn();
    $soTrang = (int)ceil($tong / 20);
    $trang = min($trang, max(1, $soTrang));
    $offset = ($trang - 1) * 20;
    $thuTu = $cuTruoc ? 'ASC' : 'DESC';
    $tomTat = $maKhach === null ? '' : ", (SELECT GROUP_CONCAT(ct.Ten_Hang_Khi_Dat ORDER BY ct.Ma_SKU SEPARATOR ' · ')
        FROM CT_Don_Hang ct WHERE ct.Ma_DH=d.Ma_DH) AS Tom_Tat";
    $lenh = $pdo->prepare("SELECT d.Ma_DH,d.Kenh_Ban,d.Ma_PTG,d.Ngay_Tao,d.Trang_Thai,d.Tong_Tien,
        COALESCE(k.Ho_Ten,d.Ten_Nguoi_Nhan) AS Ho_Ten, " . TRANG_THAI_THU_DON_LE_TAN . " AS Trang_Thai_Thu $tomTat "
        . NGUON_DON_LE_TAN . " WHERE $dieuKien ORDER BY d.Ngay_Tao $thuTu,d.Ma_DH $thuTu LIMIT 20 OFFSET $offset");
    $lenh->execute($thamSo);
    return ['items' => $lenh->fetchAll(), 'pagination' => ['page' => $trang, 'total' => $tong, 'total_pages' => $soTrang]];
}

function docDonLeTan(PDO $pdo, string $chiNhanh, string $maDon): array
{
    $cot = implode(',',array_map(static fn(string $ten): string => 'd.' . trim($ten), explode(',',TRUONG_DON_HANG_KHACH)));
    $lenh = $pdo->prepare("SELECT $cot, d.Ma_KH, d.Kenh_Ban, COALESCE(k.Ho_Ten,d.Ten_Nguoi_Nhan) AS Ho_Ten, "
        . TRANG_THAI_THU_DON_LE_TAN . ' AS Trang_Thai_Thu ' . NGUON_DON_LE_TAN
        . " WHERE d.Ma_DH=? AND d.Ma_CN=? AND (d.Kenh_Ban='Trực Tuyến' OR (d.Kenh_Ban='POS' AND " . DON_POS_DA_BAN . '))');
    $lenh->execute([$maDon,$chiNhanh]);
    return $lenh->fetch() ?: throw new LoiXacThuc('Không tìm thấy đơn trong phạm vi chi nhánh.',404);
}

function danhSachDonMuaHang(PDO $pdo, ?string $maKH, int $trang, array $loc = [], ?string $maCN = null, ?string $maNV = null): array
{
    $sql = 'SELECT ' . TRUONG_DON_HANG_KHACH . ",
        (SELECT tt.Trang_Thai FROM Thanh_Toan tt WHERE tt.Ma_DH=Don_Hang.Ma_DH AND tt.Loai_GD='Thanh Toán'
            ORDER BY tt.Ngay_Tao DESC,tt.Ma_TT DESC LIMIT 1) AS Trang_Thai_Thanh_Toan
        FROM Don_Hang WHERE Kenh_Ban='Trực Tuyến'";
    $thamSo = [];
    foreach (['Ma_KH' => $maKH, 'Ma_CN' => $maCN] as $cot => $ma) {
        if ($ma !== null) { $sql .= " AND $cot=?"; $thamSo[] = $ma; }
    }
    if ($maNV !== null) {
        $sql .= ' AND (Ma_NV_Ho_Tro IS NULL OR Ma_NV_Ho_Tro=?)';
        $thamSo[] = $maNV;
    }
    if (($loc['nhom'] ?? '') === 'dang-xu-ly') {
        $sql .= " AND Trang_Thai IN ('Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao')";
    }
    if (($loc['trang_thai'] ?? '') !== '') {
        $sql .= ' AND Trang_Thai=?';
        $thamSo[] = $loc['trang_thai'];
    }
    if (($loc['tu_khoa'] ?? '') !== '') {
        $sql .= " AND Ma_DH LIKE ? ESCAPE '!'";
        $thamSo[] = '%' . strtr($loc['tu_khoa'], ['!' => '!!','%' => '!%','_' => '!_']) . '%';
    }
    $lenh = $pdo->prepare($sql . ' ORDER BY Ngay_Tao DESC, Ma_DH DESC LIMIT 21 OFFSET ?');
    foreach ($thamSo as $i => $giaTri) $lenh->bindValue($i + 1, $giaTri);
    $lenh->bindValue(count($thamSo) + 1, ($trang - 1) * 20, PDO::PARAM_INT);
    $lenh->execute();
    $cacDon = $lenh->fetchAll();
    return ['items' => array_slice($cacDon, 0, 20), 'has_more' => count($cacDon) > 20, 'page' => $trang];
}

function docDonVanHanh(PDO $pdo, string $maDH, array $actor, bool $khoa): array
{
    $sql = 'SELECT ' . TRUONG_DON_HANG_KHACH . ", Ma_KH FROM Don_Hang
        WHERE Ma_DH=? AND Ma_CN=? AND Kenh_Ban='Trực Tuyến'";
    $thamSo = [$maDH,$actor['Ma_CN']];
    if ($actor['Ma_VT'] === 'VT02') {
        $sql .= ' AND (Ma_NV_Ho_Tro IS NULL OR Ma_NV_Ho_Tro=?)';
        $thamSo[] = $actor['Ma_NV'];
    }
    $lenh = $pdo->prepare($sql . ($khoa ? ' FOR UPDATE' : ''));
    $lenh->execute($thamSo);
    return $lenh->fetch() ?: throw new LoiXacThuc('Không tìm thấy đơn trong phạm vi được phép.', 404);
}

function docMocDonHang(PDO $pdo, string $maDH): array
{
    $lenh = $pdo->prepare("SELECT Loai_Bien_Dong, MIN(Thoi_Diem_Phat_Sinh) AS Thoi_Diem
        FROM Bien_Dong_TK WHERE Ma_Chung_Tu_Tham_Chieu=? AND Loai_Bien_Dong IN ('ORDER_HOLD','ORDER_RELEASE','ORDER_OUT')
        GROUP BY Loai_Bien_Dong ORDER BY Thoi_Diem,Loai_Bien_Dong");
    $lenh->execute([$maDH]);
    return $lenh->fetchAll();
}

function donConGiuDuTon(PDO $pdo, array $don): bool
{
    $lenh = $pdo->prepare("SELECT COUNT(*) AS Tong, SUM(b.Ma_BD_TK IS NOT NULL
        AND r.Ma_BD_TK IS NULL AND o.Ma_BD_TK IS NULL AND t.SL_Giu_Cho>=ct.So_Luong) AS Du
        FROM CT_Don_Hang ct
        JOIN Kho k ON k.Ma_CN=? AND k.Trang_Thai='Hoạt Động'
        JOIN Chi_Nhanh c ON c.Ma_CN=k.Ma_CN AND c.Trang_Thai='Hoạt Động'
        LEFT JOIN Ton_Kho t ON t.Ma_Kho=k.Ma_Kho AND t.Ma_SKU=ct.Ma_SKU
        LEFT JOIN Bien_Dong_TK b ON b.Ma_Kho=k.Ma_Kho AND b.Ma_SKU=ct.Ma_SKU AND b.Ma_Chung_Tu_Tham_Chieu=ct.Ma_DH
            AND b.Loai_Bien_Dong='ORDER_HOLD' AND b.SL_Bien_Dong_Giu_Cho=ct.So_Luong
        LEFT JOIN Bien_Dong_TK r ON r.Ma_Kho=k.Ma_Kho AND r.Ma_SKU=ct.Ma_SKU AND r.Ma_Chung_Tu_Tham_Chieu=ct.Ma_DH AND r.Loai_Bien_Dong='ORDER_RELEASE'
        LEFT JOIN Bien_Dong_TK o ON o.Ma_Kho=k.Ma_Kho AND o.Ma_SKU=ct.Ma_SKU AND o.Ma_Chung_Tu_Tham_Chieu=ct.Ma_DH AND o.Loai_Bien_Dong='ORDER_OUT'
        WHERE ct.Ma_DH=?");
    $lenh->execute([$don['Ma_CN'],$don['Ma_DH']]);
    $dong = $lenh->fetch();
    return (int) $dong['Tong'] > 0 && (int) $dong['Tong'] === (int) $dong['Du'];
}

/** Phạm vi chi nhánh do Controller xác định từ phiên nhân viên. Chỉ đọc. */
function danhSachDonHangVanHanh(PDO $pdo,?string $branch,int $page,string $search,string $status,string $group,bool $gomPos=false):array
{
    $where=$gomPos && $branch!==null ? [] : ["Kenh_Ban='Trực Tuyến'"];$params=[];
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
    $size=$gomPos?100:20;
    $offset=($page-1)*$size;
    $q=$pdo->prepare("SELECT Kenh_Ban,".TRUONG_DON_HANG_KHACH." FROM Don_Hang WHERE $condition ORDER BY Ngay_Tao DESC,Ma_DH DESC LIMIT $size OFFSET $offset");
    $q->execute($params);
    return ['items'=>$q->fetchAll(),'pagination'=>['page'=>$page,'total'=>$total,'total_pages'=>(int)ceil($total/$size)]];
}

function docDonHangVanHanh(PDO $pdo,?string $branch,string $id,bool $gomPos=false):array
{
    $kenh=$gomPos && $branch!==null ? '' : " AND Kenh_Ban='Trực Tuyến'";
    $q=$pdo->prepare('SELECT Kenh_Ban,'.TRUONG_DON_HANG_KHACH." FROM Don_Hang WHERE Ma_DH=?$kenh".($branch===null?'':' AND Ma_CN=?'));
    $q->execute($branch===null?[$id]:[$id,$branch]);$row=$q->fetch();
    if(!$row)throw new LoiXacThuc('Không tìm thấy đơn trong phạm vi của bạn.',404);
    if ($row['Kenh_Ban']==='POS') {
        $q=$pdo->prepare('SELECT Loai_GD,Trang_Thai,So_Tien,Thoi_Diem_TT,Ngay_Tao FROM Thanh_Toan WHERE Ma_DH=? ORDER BY Ngay_Tao,Ma_TT');
        $q->execute([$id]);
        $row['thanh_toan']=$q->fetchAll();
    }
    return $row+['items'=>docCacDongDonHang($pdo,$id)];
}

function donHangDaXuatKho(PDO $pdo, string $maDH): bool
{
    $cauLenh = $pdo->prepare("SELECT 1 FROM Bien_Dong_TK WHERE Loai_Bien_Dong = 'ORDER_OUT'
        AND Ma_Chung_Tu_Tham_Chieu = ? LIMIT 1 FOR UPDATE");
    $cauLenh->execute([$maDH]);
    return $cauLenh->fetchColumn() !== false;
}

function donDaXuatDuHang(PDO $pdo, array $don): bool
{
    $pos = ($don['Kenh_Ban'] ?? 'Trực Tuyến') === 'POS';
    $loai = $pos ? 'POS_OUT' : 'ORDER_OUT';
    $giu = $pos ? '0' : '-c.So_Luong';
    $lenh = $pdo->prepare("SELECT COUNT(*) AS Tong, SUM(b.Ma_BD_TK IS NOT NULL
        AND b.SL_Bien_Dong_Thuc_Te=-c.So_Luong AND b.SL_Bien_Dong_Giu_Cho=$giu) AS Du
        FROM CT_Don_Hang c JOIN Kho k ON k.Ma_CN=?
        LEFT JOIN Bien_Dong_TK b ON b.Ma_Kho=k.Ma_Kho AND b.Ma_SKU=c.Ma_SKU
            AND b.Ma_Chung_Tu_Tham_Chieu=c.Ma_DH AND b.Loai_Bien_Dong=?
        WHERE c.Ma_DH=?");
    $lenh->execute([$don['Ma_CN'],$loai,$don['Ma_DH']]);
    $dong = $lenh->fetch();
    return (int)$dong['Tong']>0 && (int)$dong['Tong']===(int)$dong['Du'];
}

function docBanGiaoDonHang(PDO $pdo, string $maDH): array
{
    $lenh = $pdo->prepare("SELECT b.Ma_SKU,b.Ma_Kho,b.Ma_NV_Ghi_Nhan,b.Thoi_Diem_Phat_Sinh,
        b.SL_Bien_Dong_Thuc_Te FROM Bien_Dong_TK b JOIN Kho k ON k.Ma_Kho=b.Ma_Kho
        JOIN Don_Hang d ON d.Ma_CN=k.Ma_CN AND d.Ma_DH=b.Ma_Chung_Tu_Tham_Chieu
        WHERE d.Ma_DH=? AND b.Loai_Bien_Dong='ORDER_OUT' ORDER BY b.Ma_SKU");
    $lenh->execute([$maDH]);
    return $lenh->fetchAll();
}

function ghiHoanThanhGiaoHang(PDO $pdo, string $maDH): void
{
    $pdo->prepare("UPDATE Don_Hang SET Trang_Thai='Hoàn Thành',Ngay_Hoan_Thanh=NOW() WHERE Ma_DH=?")
        ->execute([$maDH]);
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

function ghiDonMuaHang(PDO $pdo, array $thamSo, array $cacDong, string $phuongThuc = 'COD'): string
{
    $maDH = capMaDinhDanh($pdo,'DH');
    $pdo->prepare("INSERT INTO Don_Hang (Ma_DH, Ma_KH, Ma_CN, Ma_PTG, Ma_Voucher, Kenh_Ban, Phuong_Thuc_TT,
        Trang_Thai, Ten_Nguoi_Nhan, SDT_Nguoi_Nhan, Dia_Chi_Giao_Hang, Tien_Hang, Phi_Giao, Giam_Tien_Hang,
        Giam_Phi_Giao, Khoang_Cach_Giao, Loi_Nhan, Request_Key, Han_Thanh_Toan)
        VALUES (?, ?, ?, ?, ?, 'Trực Tuyến', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
            CASE WHEN ? = 'Trực Tuyến' THEN NOW() + INTERVAL 15 MINUTE ELSE NULL END)")
        ->execute([$maDH, ...array_slice($thamSo, 0, 4), $phuongThuc,
            $phuongThuc === 'COD' ? 'Chờ Xử Lý' : 'Chờ Thanh Toán', ...array_slice($thamSo, 4), $phuongThuc]);
    $cauLenh = $pdo->prepare('INSERT INTO CT_Don_Hang (Ma_DH, Ma_SKU, Ten_Hang_Khi_Dat, So_Luong, Don_Gia_Khi_Dat, Tien_Giam_Phan_Bo)
        VALUES (?, ?, ?, ?, ?, ?)');
    $tong = (int) str_replace('.', '', $thamSo[7]);
    $giam = (int) str_replace('.', '', $thamSo[9]);
    $luyKe = $daChia = 0;
    $phanBo = $pdo->prepare('SELECT (CAST(? AS DECIMAL(30,0))*CAST(? AS DECIMAL(30,0))) DIV CAST(? AS DECIMAL(30,0))');
    foreach ($cacDong as $maSKU => $dong) {
        $luyKe += (int) str_replace('.', '', $dong['price']) * $dong['quantity'];
        $phan = 0;
        if ($giam > 0) {
            // Phân bổ lũy kế để tổng giảm trên dòng khớp đầu đơn đến từng xu.
            $phanBo->execute([$luyKe, $giam, $tong]);
            $phan = (int) $phanBo->fetchColumn();
        }
        $giamDong = $phan - $daChia;
        $tienGiam = intdiv($giamDong, 100) . '.' . str_pad((string) ($giamDong % 100), 2, '0', STR_PAD_LEFT);
        $cauLenh->execute([$maDH, $maSKU, $dong['name'], $dong['quantity'], $dong['price'], $tienGiam]);
        $daChia = $phan;
    }
    return $maDH;
}

function apDungVoucherDonHang(PDO $pdo, ?string $maVoucher, string $maKH, string $tienHang, string $phiGiao): array
{
    if ($maVoucher === null) {
        return [null, '0.00', '0.00'];
    }
    $cauLenh = $pdo->prepare("CALL sp_kiem_tra_voucher(?, ?, 'Sản Phẩm', 'Trực Tuyến', ?, ?, @pawnest_giam)");
    try {
        $cauLenh->execute([$maVoucher, $maKH, $tienHang, $phiGiao]);
    } catch (PDOException $e) {
        if ($e->getCode() === '45000') {
            throw new LoiXacThuc('Voucher hết hạn, hết lượt hoặc không đủ điều kiện cho đơn này.', 409);
        }
        throw $e;
    } finally {
        $cauLenh->closeCursor();
    }
    $cauLenh = $pdo->prepare('SELECT Ma_Voucher, Loai, @pawnest_giam AS Giam FROM Voucher WHERE Ma_Voucher = ?');
    $cauLenh->execute([$maVoucher]);
    $voucher = $cauLenh->fetch();
    if (!$voucher || $voucher['Giam'] === null) {
        throw new RuntimeException('Procedure voucher không trả kết quả.');
    }
    $giam = (string) $voucher['Giam'];
    return $voucher['Loai'] === 'Phí Giao' ? [$voucher['Ma_Voucher'], '0.00', $giam] : [$voucher['Ma_Voucher'], $giam, '0.00'];
}

const MA_PHUONG_THUC_NHAN_TAI_CUA_HANG = 'PTG03';
const COT_PHUONG_THUC_GIAO = 'Ma_PTG, Ten_PTG, Phi_Co_Ban, Don_Gia_Km, Khoang_Cach_Toi_Da, Thoi_Gian_Du_Kien, Dang_Hoat_Dong';

function danhSachPhuongThucGiao(PDO $pdo): array
{
    $danhSach = $pdo->query('SELECT ' . COT_PHUONG_THUC_GIAO . '
        FROM Phuong_Thuc_Giao WHERE Dang_Hoat_Dong = 1 ORDER BY Ma_PTG')->fetchAll();
    return array_map(static fn (array $dong): array => $dong + ['Nhan_Tai_Cua_Hang' => laNhanTaiCuaHang($dong)], $danhSach);
}

function laNhanTaiCuaHang(array $phuongThuc): bool
{
    return $phuongThuc['Ma_PTG'] === MA_PHUONG_THUC_NHAN_TAI_CUA_HANG;
}

function timPhuongThucGiao(PDO $pdo, string $ma, bool $khoa): ?array
{
    $cauLenh = $pdo->prepare('SELECT ' . COT_PHUONG_THUC_GIAO . ' FROM Phuong_Thuc_Giao
        WHERE Ma_PTG = ? AND Dang_Hoat_Dong = 1' . ($khoa ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$ma]);
    return $cauLenh->fetch() ?: null;
}

function docPhiGiao(PDO $pdo, array $phuongThuc, ?float $km): string
{
    if (laNhanTaiCuaHang($phuongThuc)) {
        if ($phuongThuc['Phi_Co_Ban'] !== '0.00' || $phuongThuc['Don_Gia_Km'] !== '0.00') {
            throw new LoiXacThuc('Phương thức nhận tại cửa hàng chưa được cấu hình đúng.', 409);
        }
        return '0.00';
    }
    if ($km === null) {
        throw new LoiXacThuc('Chưa xác định được khoảng cách. Hãy kiểm tra địa chỉ hoặc chọn nhận tại cửa hàng.', 409);
    }
    if ($phuongThuc['Khoang_Cach_Toi_Da'] !== null && $km > (float) $phuongThuc['Khoang_Cach_Toi_Da']) {
        throw new LoiXacThuc('Địa chỉ vượt quá phạm vi giao hàng của phương thức đã chọn.', 409);
    }
    $cauLenh = $pdo->prepare('SELECT fn_tinh_phi_giao_hang(?, ?, ?)');
    $cauLenh->execute([$phuongThuc['Phi_Co_Ban'], (int) ceil($km), $phuongThuc['Don_Gia_Km']]);
    return (string) $cauLenh->fetchColumn();
}

function goiXuLyTonDonHang(PDO $pdo, string $maDH, bool $huy = false, ?string $maNV = null): void
{
    $cauLenh = $pdo->prepare($huy ? 'CALL sp_huy_don_hang(?, ?)' : 'CALL sp_giu_cho_don_hang(?, NULL)');
    $cauLenh->execute($huy ? [$maDH,$maNV] : [$maDH]);
    $cauLenh->closeCursor();
}

function ghiYeuCauTraToanDon(PDO $pdo, string $maDH, string $lyDo): string
{
    $cauLenh = $pdo->prepare("SELECT 1 FROM Tra_Hang WHERE Ma_DH = ? AND Trang_Thai NOT IN ('Từ Chối', 'Đã Hủy') LIMIT 1 FOR UPDATE");
    $cauLenh->execute([$maDH]);
    if ($cauLenh->fetchColumn() !== false) {
        throw new LoiXacThuc('Đơn hàng đã có yêu cầu trả.', 409);
    }
    $maTH = capMaDinhDanh($pdo,'TH');
    $pdo->prepare('INSERT INTO Tra_Hang (Ma_TH, Ma_DH, Ly_Do) VALUES (?, ?, ?)')->execute([$maTH, $maDH, $lyDo]);
    $cauLenh = $pdo->prepare('INSERT INTO CT_Tra_Hang (Ma_TH, Ma_DH, Ma_CT_DH, SL_Yeu_Cau)
        SELECT ?, Ma_DH, Ma_CT_DH, So_Luong FROM CT_Don_Hang WHERE Ma_DH = ?');
    $cauLenh->execute([$maTH, $maDH]);
    if (!$cauLenh->rowCount()) {
        throw new LoiXacThuc('Đơn hàng không có sản phẩm để trả.', 409);
    }
    return $maTH;
}
