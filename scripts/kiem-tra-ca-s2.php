<?php
declare(strict_types=1);

// Đọc các case cố định trước khi nhân viên thao tác. Không tua đồng hồ hoặc ghi dữ liệu.
if (PHP_SAPI !== 'cli') exit(1);
require_once __DIR__.'/../Config/database.php';
require_once __DIR__.'/../app/Core/XacThuc.php';
require_once __DIR__.'/../app/Models/ThaoTacDichVu.php';

$schema = $argv[1] ?? '';
$cn = $argv[2] ?? '';
if (!preg_match('/\Apn_[a-z0-9_]{1,40}\z/', $schema) || !in_array($cn, ['CN01','CN02'], true)) {
    throw new InvalidArgumentException('php scripts/kiem-tra-ca-s2.php pn_s2 CN01|CN02');
}
putenv('PAWNEST_DB_NAME='.$schema);
$pdo = database();
$pdo->exec("SET time_zone='+07:00'");
$pdo->exec('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
$bayGio = $pdo->query('SELECT NOW()')->fetchColumn();
$test = $cn === 'CN01';
$ma = $test ? '81' : '82';
$ngay = $test ? '2026-12-24' : '2026-12-25';
$kho = $test ? 'K01' : 'K02';
$loi = 0;
echo "$schema $cn $bayGio +07\n";

function doiChieuCa(string $ten, bool $dung): void
{
    global $loi;
    if (!$dung) ++$loi;
    echo ($dung ? 'OK ' : 'LỆCH ').$ten."\n";
}

$doc = static fn(string $sql, array $args = []) => truyVanDichVu($pdo, $sql, $args);
$lich = $doc("SELECT d.Ma_DL,d.Trang_Thai,d.Thoi_Diem_Tiep_Nhan,d.Thoi_Diem_Ban_Giao,
        h.Tong_Tien-h.Tien_Da_Thu_Rong AS Con_Thu
    FROM Dat_Lich d LEFT JOIN vw_tong_hop_hoa_don h USING(Ma_DL)
    WHERE d.Ma_CN=? AND d.Ma_DL BETWEEN ? AND ?", [$cn,"DL{$ma}01","DL{$ma}48"])->fetchAll();
$lich = array_column($lich, null, 'Ma_DL');
doiChieuCa('17 lịch đúng chi nhánh', count($lich) === 17);
$dv = $doc("SELECT c.*,p.Ma_NV_Thuc_Hien,p.Bat_Dau_Thuc_Te,p.Ket_Thuc_Thuc_Te
    FROM CT_Dat_DV c JOIN PC_DV p USING(Ma_CT_DV) JOIN Dat_Lich d USING(Ma_DL)
    WHERE d.Ma_CN=? AND c.Ma_DL BETWEEN ? AND ? ORDER BY c.Ma_CT_DV", [$cn,"DL{$ma}01","DL{$ma}08"])->fetchAll();
doiChieuCa('G1–G8 có 9 dịch vụ', count($dv) === 9);
foreach ($dv as $d) {
    $id = $d['Ma_DL'];
    $so = (int)substr($id, -2);
    $xong = in_array($so, [1,3], true) && $bayGio >= $d['Ket_Thuc_Du_Kien'];
    $dangLam = $so === 2 && $bayGio >= $d['Bat_Dau_Du_Kien'] && $bayGio < $d['Ket_Thuc_Du_Kien'];
    $mucTieu = $xong ? 'Hoàn Thành' : ($dangLam ? 'Đang Thực Hiện' : 'Đã Giữ Chỗ');
    $daNhan = $xong || $dangLam;
    $hopLe = $d['Trang_Thai'] === $mucTieu
        && ($d['Bat_Dau_Thuc_Te'] !== null) === $daNhan
        && ($d['Ket_Thuc_Thuc_Te'] !== null) === $xong
        && isset($lich[$id]['Thoi_Diem_Tiep_Nhan']) === $daNhan
        && isset($lich[$id]['Thoi_Diem_Ban_Giao']) === ($so === 3 && $xong);
    if ($xong) $hopLe = $hopLe && ($lich[$id]['Con_Thu'] ?? null) === ($so === 1 ? '90000.00' : '0.00');
    doiChieuCa("$id {$d['Ma_CT_DV']} $mucTieu", $hopLe);
    kiemTraLichChamSoc($pdo, $d['Ma_NV_Thuc_Hien'], $cn, $d['Bat_Dau_Du_Kien'], $d['Ket_Thuc_Du_Kien'], ['spa:'.$d['Ma_CT_DV']]);
}
$tra = $bayGio >= "$ngay 09:30:00";
$phong = $doc("SELECT r.Trang_Thai,COUNT(*) n FROM CT_Dat_Phong r JOIN Dat_Lich d USING(Ma_DL)
    WHERE d.Ma_CN=? AND d.Ma_DL BETWEEN ? AND ? GROUP BY r.Trang_Thai",
    [$cn,"DL{$ma}40","DL{$ma}48"])->fetchAll(PDO::FETCH_KEY_PAIR);
doiChieuCa('L1–L2 và R2', ($phong['Đang Lưu Trú'] ?? 0) === ($tra ? 5 : 7)
    && ($phong['Đã Giữ Chỗ'] ?? 0) === 2 && ($phong['Hoàn Thành'] ?? 0) === ($tra ? 2 : 0)
    && (!$tra || (($lich["DL{$ma}40"]['Con_Thu'] ?? null) === '125000.00'
        && isset($lich["DL{$ma}41"]['Thoi_Diem_Ban_Giao']))));
$trong = $doc("SELECT COUNT(*) FROM Phong p WHERE p.Ma_CN=? AND p.Trang_Thai='Sẵn Sàng'
    AND NOT EXISTS (SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_Phong=p.Ma_Phong
        AND r.Trang_Thai IN ('Đang Lưu Trú','Đã Giữ Chỗ'))", [$cn])->fetchColumn();
$don = $doc("SELECT COUNT(*) FROM Cong_Viec_Ve_Sinh v JOIN CT_Dat_Phong r USING(Ma_CT_DP)
    JOIN Phong p USING(Ma_Phong) WHERE p.Ma_CN=? AND p.Trang_Thai='Đang Vệ Sinh'
    AND v.Ket_Thuc_Thuc_Te IS NULL", [$cn])->fetchColumn();
doiChieuCa('R1 và R3', $trong === 9 && $don === ($tra ? 2 : 0));
$viec = $doc("SELECT v.*,pc.Ma_NV_Thuc_Hien FROM Nhat_Ky_Luu_Tru v JOIN PC_Luu_Tru pc USING(Ma_CT_DP)
    JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN Dat_Lich d USING(Ma_DL)
    WHERE d.Ma_CN=? AND v.Ma_CT_DP BETWEEN ? AND ? AND v.Loai_Ban_Ghi='Nhiệm Vụ'",
    [$cn,"DP{$ma}40","DP{$ma}46"])->fetchAll();
$dung = count($viec) === 10;
foreach ($viec as $v) {
    $id = $v['Ma_NVLT'];
    $nv = $id === 'NVLT82423' ? 'NV0012' : $v['Ma_NV_Thuc_Hien'];
    kiemTraLichChamSoc($pdo, $nv, $cn, $v['Bat_Dau_Du_Kien'], $v['Ket_Thuc_Du_Kien'], ['luu-tru:'.$id]);
    $xong = $bayGio >= $v['Ket_Thuc_Du_Kien'] && !in_array($id, ["NVLT{$ma}422","NVLT{$ma}423"], true);
    $dung = $dung && $v['Trang_Thai'] === ($xong ? 'Hoàn Thành' : 'Chưa Thực Hiện');
}
doiChieuCa('L3 và các việc đến hạn, kể cả phương án giao ca 17h', $dung);
doiChieuCa('L4', $doc("SELECT COUNT(*) FROM Nhat_Ky_Luu_Tru WHERE Ma_CT_DP=? AND Loai_Ban_Ghi='Phát Sinh'",
    ["DP{$ma}42"])->fetchColumn() === (int)($bayGio >= "$ngay 09:20:00"));
$ca = duLieuPhanCongLeTan($pdo, $cn, '2026-12-26');
$doi = phuongAnHoanDoiCa($ca, $test ? 'NV0004' : 'NV0011');
doiChieuCa('S1', in_array($test ? 'NV0005' : 'NV0012', array_column($doi, 'Ma_NV'), true));
$ton = $doc("SELECT SL_Kha_Dung FROM Ton_Kho WHERE Ma_Kho=? AND Dinh_Muc_Ton_Toi_Thieu=8
    AND Ma_SKU IN ('SKU011','SKU022','SKU032','SKU042') ORDER BY Ma_SKU", [$kho])->fetchAll(PDO::FETCH_COLUMN);
doiChieuCa('K1–K4', $ton === ['45.000','9.000','4.000','0.000']);
doiChieuCa('K5', (bool)$doc("SELECT 1 FROM Phieu_NH WHERE Ma_Kho=? AND Ma_PNH=? AND Trang_Thai='Nháp'",
    [$kho,$test ? 'PN0005' : 'PN0035'])->fetchColumn());
$lech = $doc("SELECT SUM(ABS(SL_Thuc_Te-SL_He_Thong)) FROM Phieu_Kiem_Ke JOIN CT_Kiem_Ke USING(Ma_PKK)
    WHERE Ma_Kho=? AND Trang_Thai='Nháp' AND Ma_PKK IN (?,?) GROUP BY Ma_PKK ORDER BY Ma_PKK",
    [$kho,...($test ? ['KK0012','KK0013'] : ['KK0025','KK0026'])])->fetchAll(PDO::FETCH_COLUMN);
doiChieuCa('K6 và K7', $lech === ['0.000','1.000']);
$donHang = $doc("SELECT Trang_Thai FROM Don_Hang WHERE Ma_CN=? AND Ma_DH IN (?,?,?,?,?)
    ORDER BY Ma_DH", [$cn,...($test ? ['DH0001','DH0002','DH0003','DH0004','DH0561']
        : ['DH0961','DH0962','DH0963','DH0964','DH1491'])])->fetchAll(PDO::FETCH_COLUMN);
doiChieuCa('O1–O5', $donHang === ['Chờ Xử Lý','Đang Chuẩn Bị','Hoàn Thành','Đã Hủy','Hoàn Thành']);
$pdo->exec('COMMIT');
if ($loi) exit(1);
echo $bayGio < '2026-12-25 10:00:00' ? "G2 còn theo kế hoạch. Chưa xác minh bước bắt đầu.\n" : "Đã đối chiếu theo giờ MySQL.\n";
