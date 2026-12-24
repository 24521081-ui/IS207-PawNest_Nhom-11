<?php
declare(strict_types=1);

/** Caller owns the existing booking transaction and employee locks. */
function docCaChamSoc(PDO $pdo, string $maNV, string $maCN, string $ngay): array
{
    $q = $pdo->prepare('SELECT CONCAT(Ngay,\' \',Bat_Dau) Bat_Dau,CONCAT(Ngay,\' \',Ket_Thuc) Ket_Thuc FROM Ca_Lam WHERE Ma_NV=? AND Ma_CN=? AND Ngay=?');
    $q->execute([$maNV, $maCN, $ngay]);
    $ca = $q->fetch(PDO::FETCH_ASSOC);
    if (!$ca) throw new LoiXacThuc('Nhân viên chưa được phân ca trong ngày tại chi nhánh.', 409);
    return $ca;
}

function kiemTraTrongCaChamSoc(PDO $pdo, string $maNV, string $maCN, string $tu, string $den): void
{
    $ngay = substr($tu, 0, 10);
    $ca = docCaChamSoc($pdo, $maNV, $maCN, $ngay);
    if ($den < $tu || substr($den, 0, 10) !== $ngay || $tu < $ngay.' 08:00:00' || $den > $ngay.' 20:00:00'
        || $tu < $ca['Bat_Dau'] || $den > $ca['Ket_Thuc']) {
        throw new LoiXacThuc('Công việc phải bắt đầu và kết thúc trong ca nhân viên, trong giờ 08:00–20:00.', 409);
    }
}

function dieuKienLichHieuLucPhanCong(string $alias = 'd'): string
{
    if (!preg_match('/\A[A-Za-z_]+\z/', $alias)) throw new LogicException('Invalid internal SQL alias');
    return "($alias.Trang_Thai IN ('Đã Xác Nhận','Đang Thực Hiện','Hoàn Thành') OR ($alias.Trang_Thai='Chờ Duyệt' AND $alias.Tien_Coc_Yeu_Cau>0 AND COALESCE((SELECT SUM(tt.So_Tien) FROM Thanh_Toan tt WHERE tt.Ma_DL=$alias.Ma_DL AND tt.Loai_GD='Đặt Cọc' AND tt.Trang_Thai='Thành Công'),0)>=$alias.Tien_Coc_Yeu_Cau))";
}

/** A room reservation itself is not a continuous employee task. */
function docLichNhanVienChamSoc(PDO $pdo, string $maNV, string $ngay): array
{
    $active = dieuKienLichHieuLucPhanCong('d');
    $q = $pdo->prepare("SELECT CONCAT('spa:',s.Ma_CT_DV) Ma_Viec,s.Bat_Dau_Du_Kien,s.Ket_Thuc_Du_Kien,
        p.Bat_Dau_Thuc_Te,p.Ket_Thuc_Thuc_Te FROM PC_DV p JOIN CT_Dat_DV s USING(Ma_CT_DV) JOIN Dat_Lich d USING(Ma_DL)
        WHERE p.Ma_NV_Thuc_Hien=? AND p.Trang_Thai<>'Đã Hủy' AND s.Trang_Thai<>'Đã Hủy' AND $active
        AND (DATE(s.Bat_Dau_Du_Kien)=? OR DATE(p.Bat_Dau_Thuc_Te)=? OR (p.Bat_Dau_Thuc_Te IS NOT NULL AND p.Ket_Thuc_Thuc_Te IS NULL))");
    $q->execute([$maNV, $ngay, $ngay]);
    $rows = $q->fetchAll(PDO::FETCH_ASSOC);
    if (hoTroNhiemVuLuuTru($pdo)) {
        $q = $pdo->prepare("SELECT CONCAT('luu-tru:',v.Ma_NVLT) Ma_Viec,v.Bat_Dau_Du_Kien,v.Ket_Thuc_Du_Kien,
            v.Bat_Dau_Thuc_Te,v.Thoi_Diem Ket_Thuc_Thuc_Te FROM Nhat_Ky_Luu_Tru v JOIN PC_Luu_Tru p USING(Ma_CT_DP)
            JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN Dat_Lich d ON d.Ma_DL=r.Ma_DL
            WHERE COALESCE(v.Ma_NV,p.Ma_NV_Thuc_Hien)=? AND v.Loai_Ban_Ghi='Nhiệm Vụ' AND v.Trang_Thai<>'Đã Hủy' AND r.Trang_Thai<>'Đã Hủy' AND $active
            AND (DATE(v.Bat_Dau_Du_Kien)=? OR DATE(v.Bat_Dau_Thuc_Te)=? OR (v.Bat_Dau_Thuc_Te IS NOT NULL AND v.Thoi_Diem IS NULL))");
        $q->execute([$maNV, $ngay, $ngay]);
        $rows = array_merge($rows, $q->fetchAll(PDO::FETCH_ASSOC));
    }
    $cleaning = $pdo->prepare("SELECT CONCAT('cleaning:',Ma_CT_DP) Ma_Viec,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien,
        Bat_Dau_Thuc_Te,Ket_Thuc_Thuc_Te FROM Cong_Viec_Ve_Sinh WHERE Ma_NV=? AND DATE(Bat_Dau_Du_Kien)=?");
    $cleaning->execute([$maNV,$ngay]);
    return array_merge($rows,$cleaning->fetchAll(PDO::FETCH_ASSOC));
}

function khoangTrungNhauChamSoc(string $tu, string $den, array $lich): bool
{
    foreach ($lich as $viec) {
        $a = $viec['Bat_Dau_Du_Kien'] ?? null;
        $b = $viec['Ket_Thuc_Du_Kien'] ?? null;
        if ($a && $b && $tu < $b && $den > $a) return true;
    }
    return false;
}

function chonNhanVienChoCacViecGrooming(array $jobs, array $busyByStaff): ?array
{
    usort($jobs, static fn($a, $b) => (count($a['candidates']) <=> count($b['candidates'])) ?: strcmp($a['Bat_Dau_Du_Kien'], $b['Bat_Dau_Du_Kien']));
    $placed = [];
    $budget = 20000;
    $search = static function (int $idx) use (&$search, &$placed, &$budget, $jobs, $busyByStaff): bool {
        if (!isset($jobs[$idx])) return true;
        if (--$budget < 0) return false;
        $job = $jobs[$idx];
        foreach ($job['candidates'] as $nv) {
            $conflict = false;
            foreach ($placed as $old) {
                if ($old['Ma_NV'] === $nv && $old['Bat_Dau_Du_Kien'] < $job['Ket_Thuc_Du_Kien'] && $job['Bat_Dau_Du_Kien'] < $old['Ket_Thuc_Du_Kien']) {
                    $conflict = true;
                    break;
                }
            }
            if ($conflict) continue;
            $placed[] = $job + ['Ma_NV' => $nv];
            if ($search($idx + 1)) return true;
            array_pop($placed);
            if ($budget < 0) return false;
        }
        return false;
    };
    return $search(0) ? $placed : null;
}

/**
 * Tự động phân công nhân viên VT03 theo Ca_Lam và khung giờ khả dụng cho lịch đặt mới/xác nhận.
 * Chạy bên trong transaction giaoDichBooking đã khóa chi nhánh. Idempotent, không sửa các lịch khác.
 */
function tuDongPhanCongDatLich(PDO $pdo, string $maDL, ?string $maNVGiao = null): void
{
    $q = $pdo->prepare('SELECT Ma_DL, Ma_CN, Trang_Thai FROM Dat_Lich WHERE Ma_DL=? FOR UPDATE');
    $q->execute([$maDL]);
    $header = $q->fetch(PDO::FETCH_ASSOC);
    if (!$header || in_array($header['Trang_Thai'], ['Đã Hủy', 'Từ Chối', 'Hoàn Thành'], true)) return;
    $branch = $header['Ma_CN'];

    $staffStmt = $pdo->prepare("SELECT n.Ma_NV FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
        WHERE n.Ma_CN=? AND n.Trang_Thai='Đang Làm Việc' AND t.Ma_VT='VT03' AND t.Trang_Thai='Hoạt Động'
        ORDER BY n.Ma_NV FOR UPDATE");
    $staffStmt->execute([$branch]);
    $staffIds = $staffStmt->fetchAll(PDO::FETCH_COLUMN);
    if (!$staffIds) return;

    if ($maNVGiao === null || $maNVGiao === '') {
        $assignerStmt = $pdo->prepare("SELECT n.Ma_NV FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
            WHERE n.Ma_CN=? AND n.Trang_Thai='Đang Làm Việc' AND t.Trang_Thai='Hoạt Động'
            AND t.Ma_VT IN ('VT02','VT05','VT03')
            ORDER BY FIELD(t.Ma_VT,'VT02','VT05','VT03'), n.Ma_NV LIMIT 1");
        $assignerStmt->execute([$branch]);
        $maNVGiao = (string)($assignerStmt->fetchColumn() ?: $staffIds[0]);
    }

    $hasCaLam = (int)$pdo->query("SELECT COUNT(*) FROM information_schema.TABLES
        WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Ca_Lam'")->fetchColumn() === 1;
    if (!$hasCaLam) return;

    // 1. Tự động phân công Grooming (CT_Dat_DV -> PC_DV)
    $dvStmt = $pdo->prepare("SELECT s.Ma_CT_DV, s.Ma_TC, s.Bat_Dau_Du_Kien, s.Ket_Thuc_Du_Kien,
            p.Ma_PC_DV, p.Trang_Thai AS PC_Trang_Thai
        FROM CT_Dat_DV s LEFT JOIN PC_DV p ON p.Ma_CT_DV=s.Ma_CT_DV
        WHERE s.Ma_DL=? AND s.Trang_Thai IN ('Đã Giữ Chỗ','Đang Thực Hiện')
        AND (p.Ma_PC_DV IS NULL OR p.Trang_Thai='Đã Hủy')
        ORDER BY s.Bat_Dau_Du_Kien, s.Ma_CT_DV FOR UPDATE");
    $dvStmt->execute([$maDL]);
    $unassignedGrooming = $dvStmt->fetchAll(PDO::FETCH_ASSOC);

    if ($unassignedGrooming) {
        $byDay = [];
        foreach ($unassignedGrooming as $job) {
            $byDay[substr($job['Bat_Dau_Du_Kien'], 0, 10)][] = $job;
        }
        $shiftStmt = $pdo->prepare('SELECT Ma_NV, Ngay, Bat_Dau, Ket_Thuc FROM Ca_Lam WHERE Ma_CN=? AND Ngay=?');
        foreach ($byDay as $day => $dayJobs) {
            $shiftStmt->execute([$branch, $day]);
            $shifts = [];
            foreach ($shiftStmt->fetchAll(PDO::FETCH_ASSOC) as $s) {
                $shifts[$s['Ma_NV']] = [$s['Ngay'] . ' ' . $s['Bat_Dau'], $s['Ngay'] . ' ' . $s['Ket_Thuc']];
            }
            if (!$shifts) continue;

            $busyByStaff = [];
            $loadByStaff = [];
            foreach ($staffIds as $nv) {
                if (!isset($shifts[$nv])) continue;
                $busy = docLichNhanVienChamSoc($pdo, $nv, $day);
                $busyByStaff[$nv] = $busy;
                $mins = 0;
                foreach ($busy as $b) {
                    if (!empty($b['Bat_Dau_Du_Kien']) && !empty($b['Ket_Thuc_Du_Kien'])) {
                        $mins += max(0, (int)((strtotime($b['Ket_Thuc_Du_Kien']) - strtotime($b['Bat_Dau_Du_Kien'])) / 60));
                    }
                }
                $loadByStaff[$nv] = ['count' => count($busy), 'mins' => $mins];
            }

            $prepared = [];
            foreach ($dayJobs as $job) {
                $tu = $job['Bat_Dau_Du_Kien'];
                $den = $job['Ket_Thuc_Du_Kien'];
                if ($den <= $tu || substr($den, 0, 10) !== $day || $tu < $day . ' 08:00:00' || $den > $day . ' 20:00:00') {
                    continue;
                }
                $candidates = [];
                foreach ($staffIds as $nv) {
                    if (!isset($shifts[$nv])) continue;
                    [$shiftStart, $shiftEnd] = $shifts[$nv];
                    if ($tu < $shiftStart || $den > $shiftEnd) continue;
                    if (khoangTrungNhauChamSoc($tu, $den, $busyByStaff[$nv])) continue;
                    $candidates[] = $nv;
                }
                usort($candidates, static fn($a, $b) =>
                    ($loadByStaff[$a]['count'] <=> $loadByStaff[$b]['count'])
                    ?: ($loadByStaff[$a]['mins'] <=> $loadByStaff[$b]['mins'])
                    ?: strcmp($a, $b)
                );
                if ($candidates) {
                    $prepared[] = $job + ['candidates' => $candidates];
                }
            }

            if ($prepared) {
                $plan = chonNhanVienChoCacViecGrooming($prepared, $busyByStaff);
                if ($plan === null) {
                    // Fallback: phân công tuần tự các việc có ứng viên hợp lệ, không ép trùng lịch
                    $plan = [];
                    $picked = [];
                    foreach ($prepared as $job) {
                        foreach ($job['candidates'] as $nv) {
                            $conflict = false;
                            foreach ($picked as $old) {
                                if ($old['Ma_NV'] === $nv && $old['Bat_Dau_Du_Kien'] < $job['Ket_Thuc_Du_Kien'] && $job['Bat_Dau_Du_Kien'] < $old['Ket_Thuc_Du_Kien']) {
                                    $conflict = true;
                                    break;
                                }
                            }
                            if (!$conflict) {
                                $picked[] = $job + ['Ma_NV' => $nv];
                                $plan[] = $job + ['Ma_NV' => $nv];
                                break;
                            }
                        }
                    }
                }
                $insPC = $pdo->prepare('INSERT INTO PC_DV(Ma_PC_DV,Ma_CT_DV,Ma_NV_Giao,Ma_NV_Thuc_Hien) VALUES(?,?,?,?)');
                $updPC = $pdo->prepare("UPDATE PC_DV SET Ma_NV_Giao=?,Ma_NV_Thuc_Hien=?,Thoi_Diem_Giao=NOW(),Trang_Thai='Đã Phân Công',Bat_Dau_Thuc_Te=NULL,Ket_Thuc_Thuc_Te=NULL WHERE Ma_CT_DV=?");
                foreach ($plan as $item) {
                    if (!empty($item['Ma_PC_DV'])) {
                        $updPC->execute([$maNVGiao, $item['Ma_NV'], $item['Ma_CT_DV']]);
                    } else {
                        $insPC->execute([capMaDinhDanh($pdo, 'PC'), $item['Ma_CT_DV'], $maNVGiao, $item['Ma_NV']]);
                    }
                }
            }
        }
    }

    // 2. Tự động phân công Lưu trú (CT_Dat_Phong -> PC_Luu_Tru) và sinh nhiệm vụ lưu trú dự kiến
    $roomStmt = $pdo->prepare("SELECT r.Ma_CT_DP, r.Nhan_Phong_Du_Kien, r.Tra_Phong_Du_Kien
        FROM CT_Dat_Phong r LEFT JOIN PC_Luu_Tru p ON p.Ma_CT_DP=r.Ma_CT_DP
        WHERE r.Ma_DL=? AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND p.Ma_CT_DP IS NULL
        ORDER BY r.Nhan_Phong_Du_Kien, r.Ma_CT_DP FOR UPDATE");
    $roomStmt->execute([$maDL]);
    $unassignedRooms = $roomStmt->fetchAll(PDO::FETCH_ASSOC);

    if ($unassignedRooms) {
        $activeStayLoad = [];
        $loadStmt = $pdo->prepare("SELECT p.Ma_NV_Thuc_Hien, COUNT(*) AS cnt
            FROM PC_Luu_Tru p JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN Dat_Lich d USING(Ma_DL)
            WHERE d.Ma_CN=? AND r.Trang_Thai IN ('Đã Giữ Chỗ','Đang Lưu Trú') AND " . dieuKienLichHieuLucPhanCong('d') . "
            GROUP BY p.Ma_NV_Thuc_Hien");
        $loadStmt->execute([$branch]);
        foreach ($loadStmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $activeStayLoad[$row['Ma_NV_Thuc_Hien']] = (int)$row['cnt'];
        }

        $insStay = $pdo->prepare('INSERT INTO PC_Luu_Tru(Ma_CT_DP,Ma_NV_Giao,Ma_NV_Thuc_Hien) VALUES(?,?,?)');
        $shiftRangeStmt = $pdo->prepare('SELECT Ma_NV, Ngay FROM Ca_Lam WHERE Ma_CN=? AND Ngay BETWEEN ? AND ?');

        foreach ($unassignedRooms as $room) {
            $startDay = substr($room['Nhan_Phong_Du_Kien'], 0, 10);
            $endDay = substr($room['Tra_Phong_Du_Kien'], 0, 10);
            $shiftRangeStmt->execute([$branch, $startDay, $endDay]);
            $daysCovered = [];
            $hasStartDay = [];
            foreach ($shiftRangeStmt->fetchAll(PDO::FETCH_ASSOC) as $s) {
                $nv = $s['Ma_NV'];
                if (!in_array($nv, $staffIds, true)) continue;
                $daysCovered[$nv] = ($daysCovered[$nv] ?? 0) + 1;
                if ($s['Ngay'] === $startDay) $hasStartDay[$nv] = true;
            }
            $candidates = array_keys($daysCovered);
            if (!$candidates) continue;

            $dayTaskCounts = [];
            foreach ($candidates as $nv) {
                $dayTaskCounts[$nv] = count(docLichNhanVienChamSoc($pdo, $nv, $startDay));
            }
            usort($candidates, static fn($a, $b) =>
                ((int)!empty($hasStartDay[$b]) <=> (int)!empty($hasStartDay[$a]))
                ?: ($daysCovered[$b] <=> $daysCovered[$a])
                ?: (($activeStayLoad[$a] ?? 0) <=> ($activeStayLoad[$b] ?? 0))
                ?: ($dayTaskCounts[$a] <=> $dayTaskCounts[$b])
                ?: strcmp($a, $b)
            );
            $chosen = $candidates[0];
            $insStay->execute([$room['Ma_CT_DP'], $maNVGiao, $chosen]);
            $activeStayLoad[$chosen] = ($activeStayLoad[$chosen] ?? 0) + 1;
        }
    }

    if (function_exists('taoNhiemVuLuuTruDuKien') && hoTroNhiemVuLuuTru($pdo)) {
        taoNhiemVuLuuTruDuKien($pdo, $maDL);
    }
}

/** Half-open intervals permit adjacent tasks. Exclusions are the entire proposed batch. */
function kiemTraLichChamSoc(PDO $pdo, string $maNV, string $maCN, string $tu, string $den, array $boQua = [], bool $thucTe = false): void
{
    kiemTraTrongCaChamSoc($pdo, $maNV, $maCN, $tu, $den);
    foreach (docLichNhanVienChamSoc($pdo, $maNV, substr($tu, 0, 10)) as $viec) {
        if (in_array($viec['Ma_Viec'], $boQua, true)) continue;
        $trung = $tu < $viec['Ket_Thuc_Du_Kien'] && $den > $viec['Bat_Dau_Du_Kien'];
        if ($thucTe && $viec['Bat_Dau_Thuc_Te']) {
            $trung = $trung || (!$viec['Ket_Thuc_Thuc_Te'])
                || ($tu < $viec['Ket_Thuc_Thuc_Te'] && $den > $viec['Bat_Dau_Thuc_Te']);
        }
        if ($trung) throw new LoiXacThuc('Nhân viên có công việc chăm sóc hoặc Grooming trùng lịch.', 409);
    }
}
