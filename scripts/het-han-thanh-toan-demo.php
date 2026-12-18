<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once dirname(__DIR__) . '/app/Controllers/ThanhToanDonHangController.php';
try {
    if (!moiTruongDemo()) throw new RuntimeException('Demo disabled');
    $pdo = database();
    $ids = $pdo->query("SELECT d.Ma_DH FROM Don_Hang d JOIN Thanh_Toan t ON t.Ma_DH=d.Ma_DH
        WHERE d.Trang_Thai='Chờ Thanh Toán' AND d.Han_Thanh_Toan<=NOW() AND t.Cong_Thanh_Toan='PAWNEST_DEMO'
        AND t.Trang_Thai='Chờ Xác Nhận' ORDER BY d.Han_Thanh_Toan LIMIT 30")->fetchAll(PDO::FETCH_COLUMN);
    $loi = 0;
    foreach ($ids as $id) { try { xuLyThanhToanDemo($pdo,$id,null); } catch (Throwable) { ++$loi; } }
    fwrite(STDOUT, sprintf("Đã kiểm %d đơn demo hết hạn, %d lỗi.\n",count($ids),$loi));
    exit($loi ? 1 : 0);
} catch (Throwable) { fwrite(STDERR,"Không thể xử lý hết hạn demo.\n"); exit(1); }
