<?php
declare(strict_types=1);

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
    if ($tuMoGiaoDich) $pdo->beginTransaction();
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
