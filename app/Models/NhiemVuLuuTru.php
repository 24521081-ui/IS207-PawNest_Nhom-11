<?php
declare(strict_types=1);
require_once __DIR__.'/PhanCaChamSoc.php';

/** Kiểm tra khả năng đọc nhiệm vụ trên schema PA3-B. */
function hoTroNhiemVuLuuTru(PDO $pdo): bool
{
    $q = $pdo->query("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Nhat_Ky_Luu_Tru' AND COLUMN_NAME='Ma_NVLT'");
    return (int)$q->fetchColumn() === 1;
}

function docNhiemVuLuuTru(PDO $pdo, array $actor, string $maDL): array
{
    $q = $pdo->prepare("SELECT v.Ma_NVLT,v.Ma_CT_DP,v.Ma_TC,t.Ten_TC,r.Ma_Phong,r.Ten_Phong,
        d.Ma_DL,d.Ma_CN,pc.Ma_NV_Thuc_Hien,tk.Ho_Ten Ten_Nhan_Vien,
        v.Ten_Cong_Viec,v.Loai_Hoat_Dong,v.Bat_Dau_Du_Kien,v.Ket_Thuc_Du_Kien,v.Trang_Thai,
        v.Bat_Dau_Thuc_Te,v.Thoi_Diem Ket_Thuc_Thuc_Te,v.Ma_NV Ma_NV_Bat_Dau,
        IF(v.Thoi_Diem IS NULL,NULL,v.Ma_NV) Ma_NV_Xac_Nhan,
        IF(v.Thoi_Diem IS NULL,NULL,CAST(v.Ma_NK AS CHAR)) Ma_NK
        FROM Nhat_Ky_Luu_Tru v JOIN CT_Dat_Phong dp USING(Ma_CT_DP)
        JOIN Phong r ON r.Ma_Phong=dp.Ma_Phong JOIN Dat_Lich d ON d.Ma_DL=dp.Ma_DL
        JOIN CT_TC_Dat_Phong x ON x.Ma_CT_DP=v.Ma_CT_DP AND x.Ma_TC=v.Ma_TC
        JOIN Thu_Cung t ON t.Ma_TC=v.Ma_TC JOIN PC_Luu_Tru pc ON pc.Ma_CT_DP=v.Ma_CT_DP
        JOIN Nhan_Vien nv ON nv.Ma_NV=pc.Ma_NV_Thuc_Hien JOIN Tai_Khoan tk ON tk.Ma_TK=nv.Ma_TK
        WHERE v.Loai_Ban_Ghi='Nhiệm Vụ' AND d.Ma_DL=? AND d.Ma_CN=? AND pc.Ma_NV_Thuc_Hien=? AND nv.Ma_CN=d.Ma_CN
        AND nv.Trang_Thai='Đang Làm Việc' AND tk.Ma_VT='VT03' AND tk.Trang_Thai='Hoạt Động'
        ORDER BY v.Bat_Dau_Du_Kien,v.Ma_NVLT");
    $q->execute([$maDL,$actor['Ma_CN'],$actor['Ma_NV']]);
    return $q->fetchAll(PDO::FETCH_ASSOC);
}

/** Called only inside ghiVongDoiDichVu's existing locked booking transaction. */
function thucHienNhiemVuLuuTru(PDO $pdo, array $actor, array $header, string $action, string $maNVLT, string $now, string $ghiChu = ''): void
{
    if (!hoTroNhiemVuLuuTru($pdo)) throw new LoiXacThuc('Database chưa hỗ trợ nhiệm vụ chăm sóc lưu trú.',409);
    $v = truyVanDichVu($pdo,"SELECT v.*,dp.Trang_Thai Trang_Thai_Phong,dp.Nhan_Phong_Thuc_Te,dp.Tra_Phong_Thuc_Te,
        dp.Nhan_Phong_Du_Kien,dp.Tra_Phong_Du_Kien,pc.Ma_NV_Thuc_Hien
        FROM Nhat_Ky_Luu_Tru v JOIN CT_Dat_Phong dp USING(Ma_CT_DP) JOIN PC_Luu_Tru pc USING(Ma_CT_DP)
        JOIN CT_TC_Dat_Phong x ON x.Ma_CT_DP=v.Ma_CT_DP AND x.Ma_TC=v.Ma_TC
        WHERE v.Loai_Ban_Ghi='Nhiệm Vụ' AND v.Ma_NVLT=? AND dp.Ma_DL=? FOR UPDATE",[$maNVLT,$header['Ma_DL']])->fetch(PDO::FETCH_ASSOC);
    if (!$v || $v['Ma_NV_Thuc_Hien'] !== $actor['Ma_NV'] || ($v['Ma_NV'] && $v['Ma_NV'] !== $actor['Ma_NV'])) throw new LoiXacThuc('Nhiệm vụ không thuộc phân công của bạn.',404);
    // Replays do not change timestamps or append another journal entry.
    if ($action === 'xac-nhan-nhiem-vu-luu-tru' && $v['Trang_Thai'] === 'Hoàn Thành') return;
    yeuCauTrangThaiDichVu($v['Trang_Thai'] !== 'Hoàn Thành' && $v['Trang_Thai'] !== 'Đã Hủy','Nhiệm vụ đã kết thúc.');
    yeuCauTrangThaiDichVu($header['Trang_Thai'] === 'Đang Thực Hiện' && $v['Trang_Thai_Phong'] === 'Đang Lưu Trú'
        && $v['Nhan_Phong_Thuc_Te'] && $v['Nhan_Phong_Thuc_Te'] <= $now && !$v['Tra_Phong_Thuc_Te'], 'Thú cưng chưa tiếp nhận hoặc đã kết thúc lưu trú.');
    yeuCauTrangThaiDichVu(substr($v['Bat_Dau_Du_Kien'],0,10) === substr($now,0,10), 'Chỉ thực hiện nhiệm vụ trong ngày được giao.');
    yeuCauTrangThaiDichVu($v['Bat_Dau_Du_Kien'] >= $v['Nhan_Phong_Du_Kien'] && $v['Ket_Thuc_Du_Kien'] <= $v['Tra_Phong_Du_Kien'], 'Nhiệm vụ nằm ngoài thời gian lưu trú.');
    $boQua = ['luu-tru:'.$maNVLT];
    kiemTraLichChamSoc($pdo,$actor['Ma_NV'],$header['Ma_CN'],$v['Bat_Dau_Du_Kien'],$v['Ket_Thuc_Du_Kien'],$boQua);
    if ($v['Trang_Thai'] === 'Đang Thực Hiện' && $action === 'bat-dau-nhiem-vu-luu-tru') return;
    $dangLam = $v['Trang_Thai'] === 'Đang Thực Hiện';
    $denThucTe = $dangLam ? $now : (new DateTimeImmutable($now))->modify('+'.(strtotime($v['Ket_Thuc_Du_Kien'])-strtotime($v['Bat_Dau_Du_Kien'])).' seconds')->format('Y-m-d H:i:s');
    kiemTraLichChamSoc($pdo,$actor['Ma_NV'],$header['Ma_CN'],$dangLam?$v['Bat_Dau_Thuc_Te']:$now,$denThucTe,$boQua,true);
    if ($v['Trang_Thai'] === 'Đang Thực Hiện') {
        yeuCauTrangThaiDichVu($v['Ma_NV'] === $actor['Ma_NV'] && $v['Bat_Dau_Thuc_Te'] <= $now,'Người thực hiện hoặc thời gian bắt đầu không còn hợp lệ.');
        if ($action === 'bat-dau-nhiem-vu-luu-tru') return;
    } else {
        yeuCauTrangThaiDichVu($action === 'bat-dau-nhiem-vu-luu-tru','Cần bắt đầu nhiệm vụ trước khi xác nhận.');
        truyVanDichVu($pdo,"UPDATE Nhat_Ky_Luu_Tru SET Trang_Thai='Đang Thực Hiện',Bat_Dau_Thuc_Te=?,Ma_NV=? WHERE Ma_NVLT=? AND Trang_Thai='Chưa Thực Hiện'",[$now,$actor['Ma_NV'],$maNVLT]);
        return;
    }
    $noiDung = 'Hoàn thành: '.$v['Ten_Cong_Viec'];
    if ($ghiChu !== '') $noiDung .= "\n".$ghiChu;
    $updated = truyVanDichVu($pdo,"UPDATE Nhat_Ky_Luu_Tru SET Trang_Thai='Hoàn Thành',Thoi_Diem=?,Noi_Dung=?
        WHERE Ma_NVLT=? AND Ma_NV=? AND Trang_Thai='Đang Thực Hiện'",[$now,$noiDung,$maNVLT,$actor['Ma_NV']]);
    yeuCauTrangThaiDichVu($updated->rowCount() === 1,'Nhiệm vụ đã thay đổi.');
}

function taoNhiemVuLuuTruDuKien(PDO $pdo, string $maDL, ?string $fromCutoff = null): void
{
    if (!hoTroNhiemVuLuuTru($pdo)) return;
    $q = $pdo->prepare("SELECT r.Ma_CT_DP, x.Ma_TC, r.Nhan_Phong_Du_Kien, r.Tra_Phong_Du_Kien,
            d.Ma_CN, pc.Ma_NV_Thuc_Hien
        FROM CT_Dat_Phong r
        JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP)
        JOIN Dat_Lich d USING(Ma_DL)
        JOIN PC_Luu_Tru pc USING(Ma_CT_DP)
        WHERE r.Ma_DL=? AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú')
        ORDER BY r.Ma_CT_DP, x.Ma_TC");
    $q->execute([$maDL]);
    $pets = $q->fetchAll(PDO::FETCH_ASSOC);
    if (!$pets) return;

    $slots = [
        ['08:00', 'Cho ăn sáng', 'Ăn Uống'],
        ['10:00', 'Vệ sinh', 'Vệ Sinh'],
        ['14:00', 'Vận động', 'Vận Động'],
        ['17:00', 'Cho ăn chiều', 'Ăn Uống'],
    ];
    $shiftStmt = $pdo->prepare('SELECT Ngay, Bat_Dau, Ket_Thuc FROM Ca_Lam WHERE Ma_NV=? AND Ma_CN=? AND Ngay=?');
    $existsStmt = $pdo->prepare("SELECT 1 FROM Nhat_Ky_Luu_Tru
        WHERE Ma_CT_DP=? AND Ma_TC=? AND Loai_Ban_Ghi='Nhiệm Vụ' AND Ten_Cong_Viec=?
        AND Trang_Thai<>'Đã Hủy' AND DATE(Bat_Dau_Du_Kien)=? LIMIT 1");
    $insert = $pdo->prepare("INSERT INTO Nhat_Ky_Luu_Tru
        (Loai_Ban_Ghi,Ma_NVLT,Ma_CT_DP,Ma_TC,Ten_Cong_Viec,Loai_Hoat_Dong,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,Trang_Thai)
        VALUES ('Nhiệm Vụ',?,?,?,?,?,?,?,'Chưa Thực Hiện') ON DUPLICATE KEY UPDATE Ma_NVLT=Ma_NVLT");

    $busyCache = [];
    $offsets = [];
    foreach ($pets as $pet) {
        $room = $pet['Ma_CT_DP'];
        $nv = $pet['Ma_NV_Thuc_Hien'];
        $branch = $pet['Ma_CN'];
        $offset = $offsets[$room] ?? 0;
        $offsets[$room] = $offset + 15;
        $from = $fromCutoff !== null ? max($fromCutoff, $pet['Nhan_Phong_Du_Kien']) : $pet['Nhan_Phong_Du_Kien'];

        for ($day = substr($from, 0, 10); $day <= substr($pet['Tra_Phong_Du_Kien'], 0, 10); $day = date('Y-m-d', strtotime($day . ' +1 day'))) {
            $shiftStmt->execute([$nv, $branch, $day]);
            $shift = $shiftStmt->fetch(PDO::FETCH_ASSOC);
            if (!$shift) continue;
            $shiftStart = $day . ' ' . $shift['Bat_Dau'];
            $shiftEnd = $day . ' ' . $shift['Ket_Thuc'];
            $windowStart = max($from, $pet['Nhan_Phong_Du_Kien'], $shiftStart, $day . ' 08:00:00');
            $windowEnd = min($pet['Tra_Phong_Du_Kien'], $shiftEnd, $day . ' 20:00:00');
            if ($windowEnd <= $windowStart) continue;

            $cacheKey = $nv . '|' . $day;
            if (!isset($busyCache[$cacheKey])) {
                $busyCache[$cacheKey] = docLichNhanVienChamSoc($pdo, $nv, $day);
            }

            foreach ($slots as [$time, $name, $type]) {
                $existsStmt->execute([$room, $pet['Ma_TC'], $name, $day]);
                if ($existsStmt->fetchColumn()) continue;

                $baseTs = strtotime("$day $time") + 60 * $offset;
                $minTs = strtotime($windowStart);
                $maxEndTs = strtotime($windowEnd);
                $chosenStart = null;
                $chosenEnd = null;

                // Tìm khung 15 phút gần nhất trong ca làm & thời gian lưu trú, không trùng lịch nhân viên
                $stepOffsets = [0, 15, 30, 45, 60, 75, 90, -15, -30, -45, -60];
                foreach ($stepOffsets as $deltaMin) {
                    $candStartTs = $baseTs + $deltaMin * 60;
                    $candEndTs = $candStartTs + 900;
                    if ($candStartTs < $minTs || $candEndTs > $maxEndTs) continue;
                    $candStart = date('Y-m-d H:i:s', $candStartTs);
                    $candEnd = date('Y-m-d H:i:s', $candEndTs);
                    if (!khoangTrungNhauChamSoc($candStart, $candEnd, $busyCache[$cacheKey])) {
                        $chosenStart = $candStart;
                        $chosenEnd = $candEnd;
                        break;
                    }
                }
                if ($chosenStart === null) continue;

                $id = 'NVLT' . substr(hash('sha256', implode('|', [$room, $pet['Ma_TC'], $chosenStart, $name])), 0, 32);
                $insert->execute([$id, $room, $pet['Ma_TC'], $name, $type, $chosenStart, $chosenEnd]);
                $busyCache[$cacheKey][] = ['Bat_Dau_Du_Kien' => $chosenStart, 'Ket_Thuc_Du_Kien' => $chosenEnd];
            }
        }
    }
}

function taoNhiemVuKhiNhanPhong(PDO $pdo, string $maDL, string $now): void
{
    taoNhiemVuLuuTruDuKien($pdo, $maDL, $now);
}

function kiemTraNhiemVuTraPhong(PDO $pdo, string $room, string $cutoff): void
{
    $open = truyVanDichVu($pdo,"SELECT Ma_NK FROM Nhat_Ky_Luu_Tru WHERE Ma_CT_DP=? AND Loai_Ban_Ghi='Nhiệm Vụ'
        AND (Trang_Thai='Đang Thực Hiện' OR (Trang_Thai='Chưa Thực Hiện' AND Ket_Thuc_Du_Kien<=?)) FOR UPDATE",
        [$room,$cutoff])->fetchColumn();
    yeuCauTrangThaiDichVu(!$open,'Còn nhiệm vụ đang làm hoặc đã đến hạn.');
    truyVanDichVu($pdo,"UPDATE Nhat_Ky_Luu_Tru SET Trang_Thai='Đã Hủy'
        WHERE Ma_CT_DP=? AND Trang_Thai='Chưa Thực Hiện' AND Ket_Thuc_Du_Kien>?",[$room,$cutoff]);
}
