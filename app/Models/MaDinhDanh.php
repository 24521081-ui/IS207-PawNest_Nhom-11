<?php
declare(strict_types=1);

/**
 * Tự khởi tạo bảng Bo_Dem_Dinh_Danh và đồng bộ mốc đếm hiện có nếu bảng chưa tồn tại
 * hoặc chưa đủ 18 tiền tố. Tuyệt đối chỉ chạy ngoài transaction để tránh implicit commit.
 */
function damBaoBoDemDinhDanh(PDO $pdo): void
{
    static $daKhoiTao = [];
    $idKetNoi = spl_object_id($pdo);
    if (isset($daKhoiTao[$idKetNoi]) || $pdo->inTransaction()) {
        return;
    }
    try {
        $soDong = (int) $pdo->query('SELECT COUNT(*) FROM Bo_Dem_Dinh_Danh')->fetchColumn();
        if ($soDong >= 18) {
            $daKhoiTao[$idKetNoi] = true;
            return;
        }
    } catch (PDOException $loi) {
        if ($loi->getCode() !== '42S02') {
            return;
        }
    }
    try {
        $pdo->exec('CREATE TABLE IF NOT EXISTS Bo_Dem_Dinh_Danh (
            Tien_To CHAR(2) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
            So_Cuoi BIGINT UNSIGNED NOT NULL
        ) ENGINE=InnoDB');
        $pdo->exec("INSERT INTO Bo_Dem_Dinh_Danh(Tien_To,So_Cuoi)
            SELECT Tien_To,So_Cuoi FROM (
                SELECT 'KH' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_KH,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Khach_Hang WHERE REGEXP_LIKE(Ma_KH,'^KH[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'TC' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_TC,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Thu_Cung WHERE REGEXP_LIKE(Ma_TC,'^TC[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'DL' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_DL,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Dat_Lich WHERE REGEXP_LIKE(Ma_DL,'^DL[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'DH' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_DH,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Don_Hang WHERE REGEXP_LIKE(Ma_DH,'^DH[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'HD' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_HD,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Hoa_Don WHERE REGEXP_LIKE(Ma_HD,'^HD[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'TT' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_TT,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Thanh_Toan WHERE REGEXP_LIKE(Ma_TT,'^TT[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'DV' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_CT_DV,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM CT_Dat_DV WHERE REGEXP_LIKE(Ma_CT_DV,'^DV[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'DP' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_CT_DP,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM CT_Dat_Phong WHERE REGEXP_LIKE(Ma_CT_DP,'^DP[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'DM' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_DM_SP,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Danh_Muc_San_Pham WHERE REGEXP_LIKE(Ma_DM_SP,'^DM[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'SK' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_SKU,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Phien_Ban_SP WHERE REGEXP_LIKE(Ma_SKU,'^SK[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'SP' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_SP,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM San_Pham WHERE REGEXP_LIKE(Ma_SP,'^SP[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'TH' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_TH,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Tra_Hang WHERE REGEXP_LIKE(Ma_TH,'^TH[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'GH' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_GH,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Gio_Hang WHERE REGEXP_LIKE(Ma_GH,'^GH[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'NV' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_NV,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Nhan_Vien WHERE REGEXP_LIKE(Ma_NV,'^NV[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'PC' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_PC_DV,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM PC_DV WHERE REGEXP_LIKE(Ma_PC_DV,'^PC[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'PT' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_PT,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Phu_Thu_Dat_Lich WHERE REGEXP_LIKE(Ma_PT,'^PT[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'DN' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_CT_PNH,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM CT_PNH WHERE REGEXP_LIKE(Ma_CT_PNH,'^DN[0-9]{1,18}\$','i')
                UNION ALL
                SELECT 'TK' AS Tien_To, COALESCE(MAX(CAST(SUBSTRING(Ma_TK,3) AS UNSIGNED)),0) AS So_Cuoi
                FROM Tai_Khoan WHERE REGEXP_LIKE(Ma_TK,'^TK[0-9]{1,18}\$','i')
            ) AS nguon
            ON DUPLICATE KEY UPDATE So_Cuoi=GREATEST(Bo_Dem_Dinh_Danh.So_Cuoi,nguon.So_Cuoi)");
        $daKhoiTao[$idKetNoi] = true;
    } catch (PDOException) {
        // Nếu DB chưa đủ quyền hoặc thiếu bảng nguồn, để capMaDinhDanh() báo lỗi 503 khi ghi.
    }
}

/**
 * Khóa từng dãy trên InnoDB. Mã báo giá đặt lịch được dành ngay cả trước khi ghi
 * Dat_Lich. Các caller đang có transaction giữ khóa đến commit hoặc rollback.
 */
function capMaDinhDanh(PDO $pdo, string $tienTo): string
{
    if (!in_array($tienTo, ['KH','TC','DL','DH','HD','TT','DV','DP','DM','SK','SP','TH','GH','NV','PC','PT','DN','TK','PN','KK','HH'], true)) {
        throw new InvalidArgumentException('Loại mã không hợp lệ.');
    }
    $nguonKhoiTao = [
        'PN' => ['Phieu_NH', 'Ma_PNH'],
        'KK' => ['Phieu_Kiem_Ke', 'Ma_PKK'],
        'HH' => ['Hao_Hut_Vat_Tu', 'Ma_HH'],
    ];
    $tuMoGiaoDich = !$pdo->inTransaction();
    if ($tuMoGiaoDich) {
        damBaoBoDemDinhDanh($pdo);
        $pdo->beginTransaction();
    }
    try {
        $lenh = $pdo->prepare('UPDATE Bo_Dem_Dinh_Danh SET So_Cuoi=So_Cuoi+1 WHERE Tien_To=? AND So_Cuoi<?');
        $lenh->execute([$tienTo,999999999999999999]);
        $daCap = $lenh->rowCount() === 1;

        if (!$daCap && isset($nguonKhoiTao[$tienTo])) {
            [$bang, $cot] = $nguonKhoiTao[$tienTo];
            $maxStmt = $pdo->prepare("SELECT COALESCE(MAX(CAST(SUBSTRING($cot, 3) AS UNSIGNED)), 0) FROM $bang WHERE $cot REGEXP ?");
            $maxStmt->execute(['^' . $tienTo . '[0-9]+$']);
            $moc = (int) $maxStmt->fetchColumn();
            $maxStmt->closeCursor();
            $khoiTao = $pdo->prepare('INSERT IGNORE INTO Bo_Dem_Dinh_Danh (Tien_To, So_Cuoi) VALUES (?, ?)');
            $khoiTao->execute([$tienTo, $moc]);
            $lenh->execute([$tienTo, 999999999999999999]);
            $daCap = $lenh->rowCount() === 1;
        }

        $doc = $pdo->prepare('SELECT So_Cuoi FROM Bo_Dem_Dinh_Danh WHERE Tien_To=? FOR UPDATE');
        $doc->execute([$tienTo]);
        $so = $doc->fetchColumn();
        $doc->closeCursor();
        if ($so === false) throw new LoiXacThuc('Cần nạp migration bộ đếm mã định danh trước khi ghi.',503);
        if (!$daCap) throw new LoiXacThuc('Dãy mã định danh đã hết.',409);
        if ($tuMoGiaoDich) $pdo->commit();
        return $tienTo . str_pad((string)$so,4,'0',STR_PAD_LEFT);
    } catch (Throwable $loi) {
        if ($tuMoGiaoDich && $pdo->inTransaction()) $pdo->rollBack();
        if ($loi instanceof PDOException && $loi->getCode() === '42S02') {
            throw new LoiXacThuc('Cần nạp migration bộ đếm mã định danh trước khi ghi.',503);
        }
        throw $loi;
    }
}

/** Đọc lại lịch cũ và lịch đã cấp mã số qua cùng API. */
function maDatLichHopLe(mixed $id): bool
{
    return is_string($id) && preg_match('/\ADL[A-Za-z0-9]{1,18}\z/',$id) === 1;
}
