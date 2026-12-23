<?php
declare(strict_types=1);

// Explicit local demo target; no defaults, no DROP/UPDATE of existing business data.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$tenDB = $argv[1] ?? '';
if (!preg_match('/\Apawnest_fullstack_demo_[a-z0-9_]{1,40}\z/', $tenDB)) throw new RuntimeException('Cần tên database fullstack demo cụ thể.');
putenv('PAWNEST_DB_NAME='.$tenDB);
require dirname(__DIR__).'/Config/database.php';
$pdo = database();
if ($pdo->query('SELECT DATABASE()')->fetchColumn() !== $tenDB) throw new RuntimeException('Sai database đích.');
$pdo->exec("SET time_zone='+07:00'");
$ngay = $pdo->query('SELECT CURRENT_DATE()')->fetchColumn();
$sql = file_get_contents(dirname(__DIR__).'/database/migrations/20261223_Nhiem_Vu_Luu_Tru.sql');
$pdo->exec($sql);
$pdo->beginTransaction();
try {
    $phong = $pdo->query("SELECT dp.Ma_CT_DP,dp.Ma_DL,x.Ma_TC,dp.Nhan_Phong_Du_Kien,dp.Tra_Phong_Du_Kien,pc.Ma_NV_Thuc_Hien,d.Ma_CN
        FROM CT_Dat_Phong dp JOIN PC_Luu_Tru pc USING(Ma_CT_DP) JOIN CT_TC_Dat_Phong x USING(Ma_CT_DP)
        JOIN Dat_Lich d ON d.Ma_DL=dp.Ma_DL JOIN Nhan_Vien n ON n.Ma_NV=pc.Ma_NV_Thuc_Hien
        JOIN Tai_Khoan t ON t.Ma_TK=n.Ma_TK WHERE d.Trang_Thai='Đang Thực Hiện' AND dp.Trang_Thai='Đang Lưu Trú'
        AND dp.Nhan_Phong_Thuc_Te<=NOW() AND dp.Tra_Phong_Thuc_Te IS NULL AND n.Ma_CN=d.Ma_CN
        AND n.Trang_Thai='Đang Làm Việc' AND t.Ma_VT='VT03' AND t.Trang_Thai='Hoạt Động' ORDER BY dp.Ma_CT_DP,x.Ma_TC")->fetchAll();
    $them = 0;
    foreach ($phong as $p) {
        // Materialize today and tomorrow only within the existing booked interval.
        foreach ([0,1] as $buoc) {
            $mocNgay = (new DateTimeImmutable($ngay))->modify('+'.$buoc.' days')->format('Y-m-d');
            foreach ([['08:00','08:15','Cho ăn sáng','Ăn Uống'],['12:00','12:15','Cho ăn trưa','Ăn Uống'],['14:30','14:40','Thay nước','Ăn Uống']] as [$tu,$den,$ten,$loai]) {
                $batDau = $mocNgay.' '.$tu.':00'; $ketThuc = $mocNgay.' '.$den.':00';
                if ($batDau < $p['Nhan_Phong_Du_Kien'] || $ketThuc > $p['Tra_Phong_Du_Kien']) continue;
                $q=$pdo->prepare('SELECT Ma_NVLT FROM Nhiem_Vu_Luu_Tru WHERE Ma_CT_DP=? AND Ma_TC=? AND Bat_Dau_Du_Kien=? AND Ten_Cong_Viec=?');
                $q->execute([$p['Ma_CT_DP'],$p['Ma_TC'],$batDau,$ten]);
                if ($q->fetchColumn() !== false) continue;
                $q=$pdo->prepare('INSERT INTO Nhiem_Vu_Luu_Tru(Ma_NVLT,Ma_CT_DP,Ma_TC,Ten_Cong_Viec,Loai_Hoat_Dong,Bat_Dau_Du_Kien,Ket_Thuc_Du_Kien) VALUES(?,?,?,?,?,?,?)');
                $q->execute(['NVLT'.bin2hex(random_bytes(16)),$p['Ma_CT_DP'],$p['Ma_TC'],$ten,$loai,$batDau,$ketThuc]);
                ++$them;
            }
        }
    }
    $pdo->commit();
    echo json_encode(['database'=>$tenDB,'ngay'=>$ngay,'them'=>$them,'phan_cong'=>$phong],JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT),PHP_EOL;
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    throw $e;
}
