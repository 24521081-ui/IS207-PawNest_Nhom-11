<?php
declare(strict_types=1);
require_once __DIR__ . '/ThuCung.php';
require_once __DIR__ . '/DichVu.php';
require_once __DIR__ . '/LoaiPhong.php';
require_once __DIR__ . '/LichGrooming.php';
require_once __DIR__ . '/GiuChoDatLich.php';

// Chỉ SELECT. Caller lấy Ma_KH từ phiên, không từ Booking Context client.
function layThuCungKhoiTaoDatLich(string $maKH, array $maTCs, PDO $pdo): array
{
    $yeuCau = implode(' UNION ALL ', array_fill(0, count($maTCs), 'SELECT ? AS Ma_Yeu_Cau'));
    $cot = implode(', ', array_map(static fn(string $ten): string => 't.' . trim($ten),
        explode(',', COT_THU_CUNG_KHACH_HANG)));
    $lenh = $pdo->prepare('SELECT ' . $cot . ' FROM (' . $yeuCau . ') r
        LEFT JOIN Thu_Cung t ON t.Ma_TC = r.Ma_Yeu_Cau AND t.Ma_KH = ? AND t.Dang_Hoat_Dong = 1');
    $lenh->execute([...$maTCs, $maKH]);
    $thuCung = [];
    $daChon = [];
    foreach ($lenh->fetchAll(PDO::FETCH_ASSOC) as $dong) {
        if ($dong['Ma_TC'] === null) {
            throw new LoiXacThuc('Không tìm thấy hồ sơ thú cưng hợp lệ.', 404);
        }
        if (isset($daChon[$dong['Ma_TC']])) {
            throw new LoiXacThuc('Danh sách thú cưng không được trùng lặp.', 400);
        }
        $daChon[$dong['Ma_TC']] = true;
        $thuCung[] = chuanHoaDuLieuThuCung($dong);
    }
    return $thuCung;
}

function danhSachChiNhanhPhuHopDatLich(array $pets, string $hinhThuc, PDO $pdo, string $maKH): array
{
    $canGrooming = $hinhThuc !== 'luu-tru';
    $canLuuTru = $hinhThuc !== 'spa';
    $dichVu = $canGrooming ? danhSachDichVu([], true, $pdo) : [];
    $loaiPhong = $canLuuTru ? danhSachLoaiPhongDatLich($pdo) : [];
    $cauHinh = [];
    if ($canGrooming) {
        foreach ($pdo->query('SELECT Ma_CN, Ma_DV FROM Dich_Vu_Chi_Nhanh WHERE Dang_Mo = 1')->fetchAll(PDO::FETCH_ASSOC) as $dong) {
            $cauHinh[$dong['Ma_CN']][$dong['Ma_DV']] = true;
        }
    }
    $ketQua = [];
    $canBoSung = [];
    foreach (danhSachChiNhanhHoatDong('', $pdo) as $cn) {
        $phuHop = true;
        $coThuGrooming = false;
        foreach ($pets as $pet) {
            if ($canGrooming) {
                $coDichVu = false;
                foreach ($dichVu as $dv) {
                    if (isset($cauHinh[$cn['Ma_CN']][$dv['Ma_DV']])
                        && kiemTraLoaiThuCungPhuHop($dv, $pet['Loai'])) {
                        $coDichVu = true;
                        break;
                    }
                }
                $coThuGrooming = $coThuGrooming || $coDichVu;
                if (!$coDichVu && $hinhThuc === 'spa') {
                    $phuHop = false;
                }
            }
            if ($canLuuTru) {
                $coPhong = false;
                $thieuCanNang = false;
                foreach ($loaiPhong as $loai) {
                    if (!in_array($cn['Ma_CN'], array_column($loai['Chi_Nhanh'], 'Ma_CN'), true)) {
                        continue;
                    }
                    $kiemTra = kiemTraTieuChuanLuuTru($loai, [$pet + ['Ma_KH' => $maKH]]);
                    if ($kiemTra['Phu_Hop']) {
                        $coPhong = true;
                        break;
                    }
                    if ($kiemTra['Ly_Do'] === ['THIEU_CAN_NANG']) {
                        $thieuCanNang = true;
                    }
                }
                if (!$coPhong) {
                    $phuHop = false;
                    if ($thieuCanNang) {
                        $canBoSung[$pet['Ma_TC']] = ['Ma_TC' => $pet['Ma_TC'],
                            'Ly_Do' => 'Cần bổ sung cân nặng để kiểm tra loại phòng có giới hạn.'];
                    }
                }
            }
        }
        if ($canGrooming && !$coThuGrooming) $phuHop = false;
        if ($phuHop) {
            $ketQua[] = $cn;
        }
    }
    return ['Chi_Nhanh' => $ketQua, 'Can_Bo_Sung' => array_values($canBoSung)];
}

// Booking dùng các gói hợp lệ đang có, kể cả không có gói1h theo quyết định giá F26 mới.
// Không đổi publication gate1h của catalog F17.
function danhSachLoaiPhongDatLich(PDO $pdo): array
{
    $types=danhSachLoaiPhong([],false,$pdo);$rates=[];$branches=[];
    foreach($pdo->query('SELECT Ma_BG,Ma_Loai_Phong,So_Gio,Don_Gia FROM Bang_Gia_Luu_Tru WHERE Dang_Hoat_Dong=1 AND Don_Gia>0 AND So_Gio IN (1,24,72,168) ORDER BY So_Gio,Ma_BG')->fetchAll(PDO::FETCH_ASSOC) as $r){
        $r['So_Gio']=(int)$r['So_Gio'];$rates[$r['Ma_Loai_Phong']][]=$r;
    }
    foreach($pdo->query("SELECT DISTINCT p.Ma_Loai_Phong,n.Ma_CN,n.Ten_CN FROM Phong p JOIN Chi_Nhanh n ON n.Ma_CN=p.Ma_CN WHERE p.Trang_Thai<>'Ngừng Hoạt Động' AND n.Trang_Thai='Hoạt Động' ORDER BY n.Ma_CN")->fetchAll(PDO::FETCH_ASSOC) as $r)$branches[$r['Ma_Loai_Phong']][]=['Ma_CN'=>$r['Ma_CN'],'Ten_CN'=>$r['Ten_CN']];
    $out=[];foreach($types as $type)if(isset($rates[$type['Ma_Loai_Phong']],$branches[$type['Ma_Loai_Phong']]))$out[]=$type+['Goi_Gia'=>$rates[$type['Ma_Loai_Phong']],'Chi_Nhanh'=>$branches[$type['Ma_Loai_Phong']]];
    return $out;
}

function kiemTraKhoiTaoDatLich(string $maKH, array $maTCs, string $hinhThuc, string $maCN, PDO $pdo): array
{
    $pets = layThuCungKhoiTaoDatLich($maKH, $maTCs, $pdo);
    $cn = chiTietChiNhanh($maCN, $pdo);
    if ($cn === null) {
        throw new LoiXacThuc('Không tìm thấy chi nhánh.', 404);
    }
    if ($cn['Trang_Thai'] !== 'Hoạt Động') {
        throw new LoiXacThuc('Chi nhánh đã ngừng hoạt động.', 409);
    }
    $ungVien = danhSachChiNhanhPhuHopDatLich($pets, $hinhThuc, $pdo, $maKH);
    foreach ($ungVien['Chi_Nhanh'] as $dong) {
        if ($dong['Ma_CN'] === $cn['Ma_CN']) {
            return ['Khach_Hang' => ['Ma_KH' => $maKH], 'Thu_Cung' => $pets,
                'Hinh_Thuc' => $hinhThuc, 'Chi_Nhanh' => $dong];
        }
    }
    throw new LoiXacThuc($ungVien['Can_Bo_Sung']
        ? 'Cần bổ sung thông tin thú cưng hoặc chọn chi nhánh cung cấp phù hợp.'
        : 'Chi nhánh không cung cấp catalog phù hợp cho toàn bộ thú cưng đã chọn.', 409);
}

function congSuatDanhNghiaGrooming(string $maCN, PDO $pdo): array
{
    $reserve = chinhSachGrooming()['nhan_vien_luu_tru'];
    try {
        $q = $pdo->prepare("SELECT COUNT(*) FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK
            WHERE n.Ma_CN=? AND n.Trang_Thai='Đang Làm Việc' AND t.Ma_VT='VT03' AND t.Trang_Thai='Hoạt Động'");
        $q->execute([$maCN]);
        $count = (int) $q->fetchColumn();
    } catch (PDOException $e) {
        return ['Nhan_Vien_Cham_Soc_Active' => null, 'Danh_Cho_Luu_Tru' => $reserve,
            'Cong_Suat_Danh_Nghia' => null, 'Da_Xac_Minh_Ca_Lam' => false,
            'Mo_Hinh' => 'DANH_NGHIA_TRONG_GIO_PHUC_VU', 'Da_Doc_Nguon' => false,
            'Ly_Do' => 'Chưa đọc được nguồn nhân sự danh nghĩa; không tự coi là công suất bằng 0.'];
    }
    return ['Nhan_Vien_Cham_Soc_Active' => $count, 'Danh_Cho_Luu_Tru' => $reserve,
        'Cong_Suat_Danh_Nghia' => max(0, $count - $reserve), 'Da_Xac_Minh_Ca_Lam' => false,
        'Mo_Hinh' => 'DANH_NGHIA_TRONG_GIO_PHUC_VU', 'Da_Doc_Nguon' => true,
        'Ly_Do' => 'Dùng care active đúng chi nhánh trong giờ phục vụ theo chính sách B.2; không xác minh có mặt theo ca.'];
}

// Mỗi CT một row; PC unique là thông tin bổ sung, không phải một công việc khác.
function lichDaChiemGrooming(string $maCN, array $maTCs, string $batDau, string $ketThuc, PDO $pdo): array
{
    $marks = implode(',', array_fill(0, count($maTCs), '?'));
    $effective=dieuKienGiuChoDatLich('d');
    $q = $pdo->prepare("SELECT c.Ma_CT_DV,c.Ma_TC,c.Bat_Dau_Du_Kien,c.Ket_Thuc_Du_Kien,c.Trang_Thai,
        d.Ma_CN,d.Han_Thanh_Toan,($effective) AS Giu_Co_Hieu_Luc,d.Trang_Thai AS Trang_Thai_Luot,p.Trang_Thai AS Trang_Thai_PC,p.Bat_Dau_Thuc_Te,p.Ket_Thuc_Thuc_Te
        FROM CT_Dat_DV c JOIN Dat_Lich d ON d.Ma_DL=c.Ma_DL LEFT JOIN PC_DV p ON p.Ma_CT_DV=c.Ma_CT_DV
        WHERE (d.Ma_CN=? OR c.Ma_TC IN ($marks)) AND ((c.Bat_Dau_Du_Kien<? AND c.Ket_Thuc_Du_Kien>?)
        OR (p.Bat_Dau_Thuc_Te<? AND (p.Ket_Thuc_Thuc_Te IS NULL OR p.Ket_Thuc_Thuc_Te>?))) ORDER BY c.Ma_CT_DV");
    $q->execute([$maCN, ...$maTCs, $ketThuc, $batDau, $ketThuc, $batDau]);
    $rows = [];
    $inconsistent = false;
    foreach ($q->fetchAll(PDO::FETCH_ASSOC) as $r) {
        $running = $r['Bat_Dau_Thuc_Te'] !== null && $r['Ket_Thuc_Thuc_Te'] === null;
        $rawHeld = in_array($r['Trang_Thai'], ['Đã Giữ Chỗ','Đang Thực Hiện'], true);
        $held = $rawHeld && (bool)$r['Giu_Co_Hieu_Luc'];
        $terminal = in_array($r['Trang_Thai_Luot'], ['Đã Hủy','Từ Chối','Hoàn Thành'], true);
        $childClosed = in_array($r['Trang_Thai'], ['Hoàn Thành','Đã Hủy'], true);
        if (($terminal && ($rawHeld || $running)) || ($childClosed && $running)
            || $running
            || ($rawHeld && !$held && $r['Han_Thanh_Toan']===null && !$terminal)
            || ($r['Trang_Thai'] === 'Chờ Xác Nhận' && $r['Trang_Thai_Luot'] === 'Đã Xác Nhận')) {
            $inconsistent = true;
        }
        if (($held && !$terminal) || $running) $rows[$r['Ma_CT_DV']] = $r;
    }
    $petBusy=[];
    $q=$pdo->prepare("SELECT x.Ma_TC,c.Nhan_Phong_Du_Kien,c.Tra_Phong_Du_Kien,c.Nhan_Phong_Thuc_Te,c.Tra_Phong_Thuc_Te FROM CT_TC_Dat_Phong x
        JOIN CT_Dat_Phong c ON c.Ma_CT_DP=x.Ma_CT_DP JOIN Dat_Lich d ON d.Ma_DL=c.Ma_DL
        WHERE d.Ma_CN<>? AND x.Ma_TC IN ($marks) AND
        ((c.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND $effective AND c.Nhan_Phong_Du_Kien<? AND c.Tra_Phong_Du_Kien>?)
        OR(c.Nhan_Phong_Thuc_Te IS NOT NULL AND c.Tra_Phong_Thuc_Te IS NULL AND c.Nhan_Phong_Thuc_Te<?))");
    $q->execute([$maCN,...$maTCs,$ketThuc,$batDau,$ketThuc]);$tz=new DateTimeZone(chinhSachGrooming()['timezone']);
    foreach($q->fetchAll(PDO::FETCH_ASSOC) as $row){
        if($row['Nhan_Phong_Thuc_Te']!==null&&$row['Tra_Phong_Thuc_Te']===null){$inconsistent=true;continue;}
        $a=new DateTimeImmutable($row['Nhan_Phong_Du_Kien'],$tz);$b=new DateTimeImmutable($row['Tra_Phong_Du_Kien'],$tz);
        $petBusy[]=['start'=>intdiv($a->getTimestamp(),60),'end'=>intdiv($b->getTimestamp()+59,60),'pet'=>$row['Ma_TC'],'units'=>0];
    }
    return ['Chi_Tiet' => array_values($rows), 'Khoang_Thu_Ban'=>$petBusy, 'Can_Doi_Soat' => $inconsistent];
}

function baoGiaLuaChonGrooming(string $maKH, array $maTCs, string $maCN, array $selected, PDO $pdo): array
{
    $context = kiemTraKhoiTaoDatLich($maKH, $maTCs, 'spa', $maCN, $pdo);
    foreach($context['Thu_Cung'] as $pet){
        if($pet['Can_Nang_Kg']===null||!is_numeric($pet['Can_Nang_Kg'])||(float)$pet['Can_Nang_Kg']<=0)throw new LoiXacThuc('Cần bổ sung cân nặng hợp lệ cho thú cưng trước khi đặt lịch.',409);
    }
    // Canonical hóa bằng collation DB; không dùng dedupe của helper để giấu DV lặp trong thú.
    $all = [];
    foreach ($selected as $s) array_push($all, ...$s['ma_dv']);
    $all = array_values(array_unique($all, SORT_STRING));
    $mapping = [];
    foreach (array_chunk($all, 50) as $chunk) {
        $derived = implode(' UNION ALL ', array_fill(0, count($chunk), 'SELECT ? AS Ma_Yeu_Cau'));
        $q = $pdo->prepare('SELECT r.Ma_Yeu_Cau,d.Ma_DV FROM (' . $derived . ') r LEFT JOIN Dich_Vu d ON d.Ma_DV=r.Ma_Yeu_Cau');
        $q->execute($chunk);
        foreach ($q->fetchAll(PDO::FETCH_ASSOC) as $r) {
            if ($r['Ma_DV'] === null) throw new LoiXacThuc('Không tìm thấy dịch vụ.', 404);
            $mapping[$r['Ma_Yeu_Cau']] = $r['Ma_DV'];
        }
    }
    $services = [];
    foreach (array_chunk(array_values(array_unique(array_values($mapping))), 50) as $chunk) {
        foreach (layThongTinNhieuDichVu($chunk, $context['Chi_Nhanh']['Ma_CN'], $pdo) as $dv) $services[$dv['Ma_DV']] = $dv;
    }
    $quoted = [];
    $total = 0;
    $minutes = 0;
    $petsSeen = [];
    // Lấy canonical pet theo từng selection cùng owner, reject alias trùng.
    // SQL không cam kết thứ tự; map lại từng ID input bằng scoped join riêng theo tập.
    $derived = implode(' UNION ALL ', array_fill(0, count($selected), 'SELECT ? AS Ma_Yeu_Cau'));
    $q = $pdo->prepare('SELECT r.Ma_Yeu_Cau,t.Ma_TC FROM (' . $derived . ') r JOIN Thu_Cung t ON t.Ma_TC=r.Ma_Yeu_Cau AND t.Ma_KH=? AND t.Dang_Hoat_Dong=1');
    $q->execute([...array_column($selected, 'ma_tc'), $maKH]);
    $petMap = array_column($q->fetchAll(PDO::FETCH_ASSOC), 'Ma_TC', 'Ma_Yeu_Cau');
    if (count($petMap) !== count($selected)) throw new LoiXacThuc('Không tìm thấy hồ sơ thú cưng hợp lệ.', 404);
    $pets = array_column($context['Thu_Cung'], null, 'Ma_TC');
    foreach ($selected as $s) {
        $id = $petMap[$s['ma_tc']] ?? null;
        if ($id === null || !isset($pets[$id]) || isset($petsSeen[$id])) throw new LoiXacThuc('Lựa chọn thú cưng không khớp Context.', 400);
        $petsSeen[$id] = true;
        $dvSeen = [];
        $lines = [];
        $petTotal = 0;
        $petMinutes = 0;
        foreach ($s['ma_dv'] as $raw) {
            $dv = $services[$mapping[$raw]];
            if (isset($dvSeen[$dv['Ma_DV']])) throw new LoiXacThuc('Dịch vụ bị trùng trong cùng thú cưng.', 400);
            $dvSeen[$dv['Ma_DV']] = true;
            if (!$dv['Du_Dieu_Kien_Cung_Cap'] || !kiemTraDichVuHoatDong($dv) || !kiemTraLoaiThuCungPhuHop($dv, $pets[$id]['Loai'])) {
                throw new LoiXacThuc('Dịch vụ không tương thích hoặc không được cung cấp tại chi nhánh.', 409);
            }
            $price = (int) str_replace('.', '', $dv['Gia_DV']);
            $duration = (int) $dv['Thoi_Luong_Phut'];
            if ($duration <= 0) throw new LoiXacThuc('Thời lượng dịch vụ không hợp lệ.', 409);
            if ($total > 999999999999999 - $price) throw new LoiXacThuc('Tổng tiền vượt giới hạn dữ liệu.', 400);
            $total += $price;
            $petTotal += $price;
            $minutes += $duration;
            $petMinutes += $duration;
            $lines[] = ['Ma_DV' => $dv['Ma_DV'], 'Ten_DV' => $dv['Ten_DV'],
                'Gia_DV' => $dv['Gia_DV'], 'Thoi_Luong_Phut' => $duration];
        }
        $money = static fn(int $n): string => intdiv($n, 100) . '.' . str_pad((string) ($n % 100), 2, '0', STR_PAD_LEFT);
        $quoted[] = ['Ma_TC' => $id, 'Ten_TC' => $pets[$id]['Ten_TC'], 'Dich_Vu' => $lines,
            'Tong_Tien' => $money($petTotal), 'Tong_Phut' => $petMinutes];
    }
    if (count($petsSeen) !== count($pets)) throw new LoiXacThuc('Mỗi thú cưng phải chọn ít nhất một dịch vụ.', 400);
    return ['Context'=>$context,'Thu_Cung'=>$quoted,'Tong_Tien'=>$money($total),'Tong_Phut_Cong_Viec'=>$minutes];
}

function baoGiaGrooming(string $maKH, array $body, PDO $pdo): array
{
    $base=baoGiaLuaChonGrooming($maKH,$body['ma_thu_cung'],$body['ma_cn'],$body['lua_chon'],$pdo);
    $context=$base['Context'];$quoted=$base['Thu_Cung'];$minutes=$base['Tong_Phut_Cong_Viec'];
    $pets=array_column($context['Thu_Cung'],null,'Ma_TC');
    $tz = new DateTimeZone(chinhSachGrooming()['timezone']);
    $delivery = new DateTimeImmutable($body['gio_giao_mong_muon']);
    $delivery = $delivery->setTimezone($tz);
    [$hour, $minute] = array_map('intval', explode(':', chinhSachGrooming()['gio_dong']));
    $end = $delivery->setTime($hour, $minute);
    $lastDay = $end->modify('+' . chinhSachGrooming()['so_ngay_tim_thay_the'] . ' days');
    $occupancy = lichDaChiemGrooming($context['Chi_Nhanh']['Ma_CN'], array_keys($pets),
        $delivery->format('Y-m-d H:i:s'), $lastDay->format('Y-m-d H:i:s'), $pdo);
    $capacity = congSuatDanhNghiaGrooming($context['Chi_Nhanh']['Ma_CN'], $pdo);
    $schedule = lapPhuongAnGrooming($quoted, $context['Chi_Nhanh']['Ma_CN'], $delivery, $capacity, $occupancy);
    $alternative = null;
    if ($schedule['Ket_Qua'] === 'INFEASIBLE' && $capacity['Cong_Suat_Danh_Nghia'] > 0) {
        [$openHour, $openMinute] = array_map('intval', explode(':', chinhSachGrooming()['gio_mo']));
        $horizon = (new DateTimeImmutable('now', $tz))->modify('+' . chinhSachGrooming()['dat_truoc_ngay'] . ' days');
        for ($day = 1; $day <= chinhSachGrooming()['so_ngay_tim_thay_the']; $day++) {
            $candidate = $delivery->modify('+' . $day . ' days')->setTime($openHour, $openMinute);
            if ($candidate > $horizon) break;
            $option = lapPhuongAnGrooming($quoted, $context['Chi_Nhanh']['Ma_CN'], $candidate, $capacity, $occupancy);
            if ($option['Ket_Qua'] === 'FEASIBLE') {
                $alternative = ['Gio_Giao' => $candidate->format(DateTimeInterface::ATOM),
                    'Can_Khach_Xac_Nhan' => true, 'Phuong_An' => $option];
                break;
            }
            if (in_array($option['Ket_Qua'], ['SEARCH_LIMIT', 'CAPACITY_UNKNOWN'], true)) break;
        }
    }
    $data = ['Context' => $context, 'Thu_Cung' => $quoted, 'Tong_Tien' => $base['Tong_Tien'], 'Tong_Phut_Cong_Viec' => $minutes,
        'Gio_Giao_Mong_Muon' => $delivery->format(DateTimeInterface::ATOM),
        ...$schedule, 'Phuong_An_Thay_The' => $alternative,
        'Cong_Suat' => $capacity, 'Can_Doi_Soat_Lich' => $occupancy['Can_Doi_Soat'],
        'So_Chi_Tiet_Dang_Chiem' => count($occupancy['Chi_Tiet']), 'Cho_Phep_Ghi' => $schedule['Ket_Qua'] === 'FEASIBLE',
        'Gioi_Han' => ['Công suất danh nghĩa, không xác minh có mặt theo ca. Sức chứa khu chờ chưa được mô hình hóa.',
            'Phương án thay thế chỉ tìm tối đa 7 ngày tiếp theo trong horizon, chưa tự đổi giờ giao.',
            'Hồ sơ thú cưng hiển thị hiện hành; chống gửi trùng theo Ma_DL và phương án tạm, không bảo đảm replay khi mất căn cứ.'],
        'Chinh_Sach' => chinhSachGrooming()];
    return $data;
}

// Điều phối thuần trên dữ liệu đã đọc; không ghi DB hoặc phân công nhân viên.
function lapPhuongAnGrooming(array $quoted, string $maCN, DateTimeImmutable $delivery, ?array $capacity, array $occupancy, array $options = []): array
{
    $policy = chinhSachGrooming();
    $tz = new DateTimeZone($policy['timezone']);
    $delivery = $delivery->setTimezone($tz);
    [$hour, $minute] = array_map('intval', explode(':', $policy['gio_dong']));
    $end = $delivery->setTime($hour, $minute);
    $window = ['start' => intdiv($delivery->getTimestamp(), 60), 'end' => intdiv($end->getTimestamp(), 60)];
    $occupied = $occupancy['Khoang_Thu_Ban']??[];
    $unknown = !is_int($capacity['Cong_Suat_Danh_Nghia'] ?? null) || ($occupancy['Can_Doi_Soat'] ?? false);
    foreach ($occupancy['Chi_Tiet'] as $row) {
        $start = new DateTimeImmutable($row['Bat_Dau_Du_Kien'], $tz);
        $finish = new DateTimeImmutable($row['Ket_Thuc_Du_Kien'], $tz);
        if ($row['Bat_Dau_Thuc_Te'] !== null) {
            if ($row['Ket_Thuc_Thuc_Te'] === null) { $unknown = true; continue; }
            $actualStart = new DateTimeImmutable($row['Bat_Dau_Thuc_Te'], $tz);
            $actualEnd = new DateTimeImmutable($row['Ket_Thuc_Thuc_Te'], $tz);
            $start = min($start, $actualStart);
            $finish = max($finish, $actualEnd);
        }
        if ($finish <= $start) { $unknown = true; continue; }
        // Làm tròn ra ngoài bảo thủ với lịch DB có giây, không cắt mất phần giao nhau.
        $occupied[] = ['start' => intdiv($start->getTimestamp(), 60),
            'end' => intdiv($finish->getTimestamp() + 59, 60), 'pet' => $row['Ma_TC'],
            'units' => $row['Ma_CN'] === $maCN ? 1 : 0];
    }
    $jobs = array_map(static fn($p) => ['id' => $p['Ma_TC'], 'duration' => $p['Tong_Phut']], $quoted);
    $calendar = $unknown ? null : [($window + ['units' => $capacity['Cong_Suat_Danh_Nghia']])];
    $result = deXuatLichGrooming($jobs, [$window], $calendar, $occupied, $options);
    $reasons = ['FEASIBLE' => 'Có phương án theo công suất danh nghĩa; chưa giữ tài nguyên.',
        'INFEASIBLE' => 'Không đủ công suất hoặc khoảng liên tục trong ngày đã chọn.',
        'SEARCH_LIMIT' => 'Hết ngân sách tìm kiếm, chưa kết luận không có lịch.',
        'CAPACITY_UNKNOWN' => 'Chưa xác định được nguồn công suất hoặc occupancy cần đối soát.',
        'INVALID_INPUT' => 'Dữ liệu lập lịch không hợp lệ.'];
    $plan = [];
    $pickup = null;
    $wait = 0;
    if ($result['status'] === 'FEASIBLE') {
        $pickupMinute = max(array_column($result['plan'], 'end'));
        $deliveryMinute = min(array_column($result['plan'], 'start'));
        $format = static fn(int $n): string => (new DateTimeImmutable('@' . ($n * 60)))->setTimezone($tz)->format(DateTimeInterface::ATOM);
        $pickup = $format($pickupMinute);
        $byPet = array_column($quoted, null, 'Ma_TC');
        foreach ($result['plan'] as $block) {
            $cursor = $block['start'];
            $details = [];
            foreach ($byPet[$block['id']]['Dich_Vu'] as $dv) {
                $finish = $cursor + $dv['Thoi_Luong_Phut'];
                $details[] = ['Ma_DV' => $dv['Ma_DV'], 'Bat_Dau' => $format($cursor), 'Ket_Thuc' => $format($finish),
                    'Thoi_Luong_Phut' => $dv['Thoi_Luong_Phut'], 'Don_Gia_Khi_Dat' => $dv['Gia_DV']];
                $cursor = $finish;
            }
            if ($cursor !== $block['end']) throw new LogicException('Invalid grooming service decomposition');
            $before = $block['start'] - $deliveryMinute;
            $after = $pickupMinute - $block['end'];
            $wait += $before + $after;
            $plan[] = ['Ma_TC' => $block['id'], 'Bat_Dau' => $format($block['start']), 'Ket_Thuc' => $format($block['end']),
                'Cho_Truoc_Phut' => $before, 'Cho_Sau_Phut' => $after, 'Tong_Cho_Phut' => $before + $after, 'Dich_Vu' => $details];
        }
    }
    return ['Ket_Qua' => $result['status'], 'Ly_Do' => $reasons[$result['status']], 'Lich_De_Xuat' => $plan,
        'Gio_Giao_De_Xuat' => $pickup === null ? null : $format($deliveryMinute),
        'Gio_Nhan_Du_Kien' => $pickup, 'Tong_Cho_Phut' => $pickup === null ? null : $wait,
        'Thoi_Gian_Nhom_Phut' => $pickup === null ? null : $pickupMinute - $deliveryMinute,
        'So_Nut_Tim_Kiem' => $result['nodes'], 'Toi_Uu_Toan_Cuc' => false, 'Da_Kiem_Suc_Chua_Khu_Cho' => false];
}

function layYeuCauGroomingDaTao(string $maDL, string $maKH, PDO $pdo): ?array
{
    $q=$pdo->prepare('SELECT Ma_DL,Ma_KH,Ma_CN,Trang_Thai,Tong_Tien,Giam_Gia,Tien_Coc_Yeu_Cau,Ma_Voucher,Han_Thanh_Toan,
        (SELECT COUNT(*) FROM CT_Dat_Phong p WHERE p.Ma_DL=Dat_Lich.Ma_DL) AS So_Chi_Tiet_Phong FROM Dat_Lich WHERE Ma_DL=? AND Ma_KH=?');
    $q->execute([$maDL,$maKH]);$header=$q->fetch(PDO::FETCH_ASSOC);
    if(!$header)return null;
    $q=$pdo->prepare('SELECT c.Ma_CT_DV,c.Ma_TC,c.Ma_DV,v.Ten_DV,c.Bat_Dau_Du_Kien,c.Ket_Thuc_Du_Kien,c.Don_Gia_Khi_Dat,c.Trang_Thai,
        TIMESTAMPDIFF(MINUTE,c.Bat_Dau_Du_Kien,c.Ket_Thuc_Du_Kien) AS Thoi_Luong_Phut,t.Ten_TC,t.Loai,t.Can_Nang_Kg
        FROM CT_Dat_DV c JOIN Thu_Cung t ON t.Ma_TC=c.Ma_TC JOIN Dich_Vu v ON v.Ma_DV=c.Ma_DV WHERE c.Ma_DL=? ORDER BY c.Ma_CT_DV');
    $q->execute([$maDL]);$rows=$q->fetchAll(PDO::FETCH_ASSOC);
    $q=$pdo->prepare('SELECT MIN(Bat_Dau_Du_Kien) AS Gio_Giao,MAX(Ket_Thuc_Du_Kien) AS Gio_Nhan FROM CT_Dat_DV WHERE Ma_DL=?');
    $q->execute([$maDL]);$times=$q->fetch(PDO::FETCH_ASSOC);
    return ['Dat_Lich'=>$header,'Chi_Tiet'=>$rows,...$times];
}

function khoaDuLieuGrooming(array $plan, PDO $pdo): void
{
    // Helper giao dịch kho còn yêu cầu Kho hoạt động; booking chỉ cần CN hoạt động.
    $branch=chiTietChiNhanh($plan['Quote']['Context']['Chi_Nhanh']['Ma_CN'],$pdo,true);
    if(!$branch || $branch['Trang_Thai']!=='Hoạt Động')throw new LoiXacThuc('Chi nhánh không còn hoạt động.',409);
    $pets=$plan['Input']['ma_thu_cung'];sort($pets,SORT_STRING);
    $marks=implode(',',array_fill(0,count($pets),'?'));
    $q=$pdo->prepare("SELECT Ma_TC FROM Thu_Cung WHERE Ma_TC IN ($marks) ORDER BY Ma_TC FOR UPDATE");$q->execute($pets);$q->fetchAll();
    $services=array_values(array_unique(array_column($plan['Chi_Tiet'],'Ma_DV')));sort($services,SORT_STRING);
    $marks=implode(',',array_fill(0,count($services),'?'));
    foreach (["SELECT Ma_DM_DV FROM Danh_Muc_Dich_Vu WHERE Ma_DM_DV IN (SELECT Ma_DM_DV FROM Dich_Vu WHERE Ma_DV IN ($marks)) ORDER BY Ma_DM_DV FOR SHARE",
        "SELECT Ma_DV FROM Dich_Vu WHERE Ma_DV IN ($marks) ORDER BY Ma_DV FOR SHARE"] as $sql){
        $q=$pdo->prepare($sql);$q->execute($services);$q->fetchAll();
    }
    $q=$pdo->prepare("SELECT Ma_DV FROM Dich_Vu_Chi_Nhanh WHERE Ma_CN=? AND Ma_DV IN ($marks) ORDER BY Ma_DV FOR SHARE");
    $q->execute([$plan['Quote']['Context']['Chi_Nhanh']['Ma_CN'],...$services]);$q->fetchAll();
}

// Caller sở hữu transaction; không giữ công suất hoặc gọi procedure duyệt lịch.
function chenYeuCauGrooming(string $maDL, string $maKH, array $plan, PDO $pdo): void
{
    chenHeaderDatLich($maDL,$maKH,$plan['Quote']['Context']['Chi_Nhanh']['Ma_CN'],$plan['Quote']['Tong_Tien'],$pdo);
    chenChiTietGrooming($maDL,$plan['Chi_Tiet'],$pdo);
}

function chenHeaderDatLich(string $maDL,string $maKH,string $maCN,string $tongTien,PDO $pdo):void
{
    $q=$pdo->prepare("INSERT INTO Dat_Lich(Ma_DL,Ma_KH,Ma_CN,Tong_Tien,Trang_Thai) VALUES(?,?,?,?,'Chờ Duyệt')");
    $q->execute([$maDL,$maKH,$maCN,$tongTien]);
}

function chenChiTietGrooming(string $maDL,array $details,PDO $pdo):void
{
    $q=$pdo->prepare("INSERT INTO CT_Dat_DV(Ma_CT_DV,Ma_DL,Ma_TC,Ma_DV,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Don_Gia_Khi_Dat,Trang_Thai) VALUES(?,?,?,?,?,?,?,'Chờ Xác Nhận')");
    foreach($details as $d)$q->execute([$d['Ma_CT_DV'],$maDL,$d['Ma_TC'],$d['Ma_DV'],$d['Bat_Dau_Du_Kien'],$d['Ket_Thuc_Du_Kien'],$d['Don_Gia_Khi_Dat']]);
}
