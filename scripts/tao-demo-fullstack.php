<?php
declare(strict_types=1);

// CLI only. A completed seed is a no-op; never reset an existing database.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once dirname(__DIR__) . '/Config/database.php';
$tenDemo = $argv[1] ?? 'pawnest_fullstack_demo_20261223_v2';
if (!preg_match('/\Apawnest_fullstack_demo_[a-z0-9_]{1,40}\z/', $tenDemo)) {
    throw new RuntimeException('Tên database phải bắt đầu pawnest_fullstack_demo_.');
}
if (getenv('PAWNEST_DB_NAME')) throw new RuntimeException('Chạy seed bằng kết nối nguồn mặc định, không đặt PAWNEST_DB_NAME.');
$pdo = database();
$kiemTra = $pdo->prepare('SELECT COUNT(*) FROM information_schema.SCHEMATA WHERE SCHEMA_NAME=?');
$kiemTra->execute([$tenDemo]);
if ((int) $kiemTra->fetchColumn() !== 0) {
    $daXong = $pdo->prepare("SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA=? AND TABLE_NAME='Demo_Fullstack_Metadata'");
    $daXong->execute([$tenDemo]);
    if (!$daXong->fetchColumn()) throw new RuntimeException('Database đã tồn tại nhưng seed chưa hoàn tất; chọn tên demo mới, không ghi đè.');
    $meta = $pdo->query("SELECT * FROM $tenDemo.Demo_Fullstack_Metadata WHERE Phien_Ban='vt03-vt04-v1'")->fetch();
    if (!$meta) throw new RuntimeException('Không đúng phiên bản demo; không ghi đè.');
    echo json_encode(['database'=>$tenDemo,'seed'=>'already-complete','metadata'=>$meta],JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT),"\n";
    exit;
}
$pdo->exec("CREATE DATABASE `$tenDemo` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci");
$pdo->exec("USE `$tenDemo`");
$pdo->exec("SET time_zone='+07:00'");
$pdo->exec('SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED');
$pdo->exec("CREATE TABLE Demo_Fullstack_Metadata (Phien_Ban VARCHAR(40) PRIMARY KEY, Ngay_Goc DATE NOT NULL, Tao_Luc DATETIME NOT NULL)");
date_default_timezone_set('Asia/Ho_Chi_Minh');
$ngayGoc = new DateTimeImmutable('today');

function chayTepSql(PDO $pdo, string $duongDan, string $tenDemo): void
{
    $noiDung = file_get_contents($duongDan);
    $noiDung = preg_replace('/\bUSE\s+paw_nest\s*;/i', "USE `$tenDemo`;", $noiDung);
    $ketThuc = ';'; $cau = '';
    foreach (preg_split('/\r\n|\n|\r/', $noiDung) as $dong) {
        if (preg_match('/^\s*DELIMITER\s+(\S+)/i', $dong, $khop)) { $ketThuc = $khop[1]; continue; }
        if (preg_match('/^\s*--/', $dong) || trim($dong) === '') continue;
        $cau .= $dong . "\n";
        if (str_ends_with(rtrim($cau), $ketThuc)) {
            $sql = substr(rtrim($cau), 0, -strlen($ketThuc));
            if (trim($sql) !== '') { $lenh = $pdo->query($sql); $lenh->closeCursor(); }
            $cau = '';
        }
    }
    if (trim($cau) !== '') throw new RuntimeException('SQL chưa kết thúc: ' . basename($duongDan));
}
function ghiDemo(PDO $pdo, string $sql, array $giaTri = []): void
{
    $pdo->prepare($sql)->execute($giaTri);
}
function goiDemo(PDO $pdo, string $thuTuc, array $giaTri): void
{
    $lenh = $pdo->prepare('CALL ' . $thuTuc . '(' . implode(',', array_fill(0, count($giaTri), '?')) . ')');
    $lenh->execute($giaTri); $lenh->closeCursor();
}
function mocDemo(PDO $pdo, int $ngay, int $gio = 9): void
{
    global $ngayGoc;
    $pdo->exec('SET timestamp=' . $ngayGoc->modify(($ngay-23).' days')->setTime($gio,0)->getTimestamp());
}
try {
    foreach (['01_Tables.sql','02_Functions.sql','03_Triggers.sql','04_Procedures.sql','05_Views.sql'] as $tep) {
        chayTepSql($pdo, dirname(__DIR__) . '/database/' . $tep, $tenDemo);
    }
    // Reuse dependency and catalog INSERTs from the checked-in sample, without its business transactions/events.
    $mau = file_get_contents(dirname(__DIR__) . '/database/08_Sample_Data_v3.sql');
    $pdo->beginTransaction();
    foreach (['Chi_Nhanh','Kho','Tai_Khoan','Khach_Hang','Nhan_Vien','Danh_Muc_San_Pham','San_Pham','Phien_Ban_SP','Phuong_Thuc_Giao','Thu_Cung','Danh_Muc_Dich_Vu','Dich_Vu','Dich_Vu_Chi_Nhanh','Loai_Phong','Bang_Gia_Luu_Tru'] as $bang) {
        if (!preg_match('/^INSERT INTO ' . $bang . '\s.*?;/ms', $mau, $khop)) throw new RuntimeException('Thiếu sample ' . $bang);
        $pdo->exec($khop[0]);
    }
    // One SKU per product in this demo. Remove only unreferenced extra variants inside the new database.
    $pdo->exec("DELETE FROM Phien_Ban_SP WHERE Ma_SKU LIKE '%2'");
    $them = [
        ['SP25','DMSP06','Bông vệ sinh tai','Gói','100 miếng',45000,29000],
        ['SP26','DMSP06','Lược gỡ rối grooming','Cái','Cán gỗ',125000,80000],
        ['SP27','DMSP03','Dung dịch khử khuẩn chuồng','Chai','1 lít',98000,65000],
        ['SP28','DMSP03','Túi nhặt chất thải','Cuộn','20 túi',25000,15000],
        ['SP29','DMSP03','Tấm lót vệ sinh','Gói','50 miếng',120000,82000],
        ['SP30','DMSP06','Khăn microfiber grooming','Cái','60 × 90 cm',75000,49000],
        ['SP31','DMSP06','Găng tay grooming','Hộp','100 chiếc',85000,55000],
        ['SP32','DMSP06','Kéo tỉa lông bo tròn','Cái','16 cm',210000,140000],
        ['SP33','DMSP03','Nước lau sàn an toàn thú cưng','Chai','1 lít',99000,65000],
        ['SP34','DMSP03','Cát vệ sinh đậu nành','Túi','6 lít',145000,95000],
        ['SP35','DMSP06','Bàn chải răng thú cưng','Cái','Đầu mềm',35000,20000],
        ['SP36','DMSP06','Kem dưỡng đệm chân','Hộp','50 g',89000,60000],
        ['SP37','DMSP03','Bát nước chống trượt','Cái','500 ml',65000,40000],
        ['SP38','DMSP06','Tạp dề grooming','Cái','Chống thấm',120000,80000],
        ['SP39','DMSP06','Máy mài móng','Cái','USB',250000,175000],
        ['SP40','DMSP03','Túi vận chuyển thú cưng','Cái','Cỡ vừa',320000,220000],
    ];
    foreach ($them as [$sp,$dm,$ten,$donVi,$phanLoai,$gia,$von]) {
        ghiDemo($pdo,"INSERT INTO San_Pham (Ma_SP,Ma_DM_SP,Ten_SP,Loai_SP,Don_Vi_Tinh) VALUES (?,?,?,'Vật Tư',?)",[$sp,$dm,$ten,$donVi]);
        ghiDemo($pdo,'INSERT INTO Phien_Ban_SP (Ma_SKU,Ma_SP,Ten_Phan_Loai,Gia_Ban,Gia_Von_Tham_Chieu) VALUES (?,?,?,?,?)',['SKU'.substr($sp,2).'1',$sp,$phanLoai,$gia,$von]);
    }
    ghiDemo($pdo,"UPDATE Tai_Khoan SET Email='kho.demo@pawnest.test',Ho_Ten='Lê Hà My',Mat_Khau_Bam=? WHERE Ma_TK='TK_K01'",[password_hash('PawNestKho!2026',PASSWORD_DEFAULT)]);
    ghiDemo($pdo,"UPDATE Tai_Khoan SET Email='chamsoc.demo@pawnest.test',Mat_Khau_Bam=? WHERE Ma_TK='TK_CS01'",[password_hash('PawNestCare!2026',PASSWORD_DEFAULT)]);
    $pdo->exec("INSERT INTO Ton_Kho (Ma_Kho,Ma_SKU,Dinh_Muc_Ton_Toi_Thieu) SELECT 'K01',Ma_SKU,10 FROM Phien_Ban_SP");
    $sanPham = $pdo->query('SELECT s.*,p.Ten_SP,p.Don_Vi_Tinh FROM Phien_Ban_SP s JOIN San_Pham p USING(Ma_SP) ORDER BY s.Ma_SP')->fetchAll();
    $nhaCungCap = ['Pet Food Việt Nam','Royal Pet Distribution','Phụ kiện Happy Paws','Groom Pro Việt Nam','Vệ sinh An Tâm','Pet Wellness Sài Gòn'];
    // 15 approved receipts / 40 lines, then 5 drafts. All stock starts at zero.
    for ($i=1; $i<=20; ++$i) {
        mocDemo($pdo, min(22, $i+1));
        $ma = sprintf('VT04-N%02d',$i);
        ghiDemo($pdo,"INSERT INTO Phieu_NH (Ma_PNH,Ma_Kho,Ma_NV_Lap,Nha_Cung_Cap,Ghi_Chu) VALUES (?,'K01','NV004',?,?)",[$ma,$nhaCungCap[($i-1)%6],'Lô demo tháng 12 · Kiểm tra bao bì, số lượng và hạn dùng']);
        $chiSo = $i<=15 ? array_filter(range(0,39),static fn($n)=>$n%15===$i-1) : [$i-16,$i+7];
        foreach ($chiSo as $n) {
            $sp = $sanPham[$n];
            ghiDemo($pdo,'INSERT INTO CT_PNH (Ma_CT_PNH,Ma_PNH,Ma_SKU,So_Luong,Don_Gia_Nhap) VALUES (?,?,?,?,?)',
                [sprintf('VT04-L%02d-%02d',$i,$n),$ma,$sp['Ma_SKU'],$n<4?20:($n<12?10+$n-3:40+$n*2),$sp['Gia_Von_Tham_Chieu']]);
        }
        if ($i<=15) goiDemo($pdo,'sp_xac_nhan_nhap_kho',[$ma,'NV005']);
    }
    // The current schema represents outbound documents as online orders, not a Phieu_Xuat table.
    // 15 orders: 4 exports and 11 prepared. Exactly 19 HOLD/OUT entries.
    for ($i=1; $i<=15; ++$i) {
        mocDemo($pdo, 15+intdiv($i,2), $i%2?10:14);
        $sp = $sanPham[$i-1]; $ma=sprintf('VT04-X%02d',$i);
        $sl=$i<=4?20:($i<=12?10:2); $tien=(int)$sp['Gia_Ban']*$sl;
        ghiDemo($pdo,"INSERT INTO Don_Hang (Ma_DH,Ma_KH,Ma_CN,Ma_NV_Ho_Tro,Ma_PTG,Kenh_Ban,Phuong_Thuc_TT,Trang_Thai,Ten_Nguoi_Nhan,SDT_Nguoi_Nhan,Dia_Chi_Giao_Hang,Tien_Hang,Loi_Nhan) VALUES (?,'KH01','CN01','NV004','PTG01','Trực Tuyến','COD','Chờ Xử Lý',?,'0900000001','11 Đường Demo, TP. Hồ Chí Minh',?,'Đơn demo phục vụ xuất kho')",[$ma,'Khách demo '.$i,$tien]);
        ghiDemo($pdo,'INSERT INTO CT_Don_Hang (Ma_DH,Ma_SKU,Ten_Hang_Khi_Dat,So_Luong,Don_Gia_Khi_Dat) VALUES (?,?,?,?,?)',[$ma,$sp['Ma_SKU'],$sp['Ten_SP'],$sl,$sp['Gia_Ban']]);
        goiDemo($pdo,'sp_giu_cho_don_hang',[$ma,'NV004']);
        ghiDemo($pdo,"UPDATE Don_Hang SET Trang_Thai='Đang Chuẩn Bị' WHERE Ma_DH=?",[$ma]);
        if ($i<=4) {
            goiDemo($pdo,'sp_xuat_kho_don_hang',[$ma,'NV004']);
            if ($i<=2) {
                ghiDemo($pdo,"UPDATE Don_Hang SET Trang_Thai='Hoàn Thành',Ngay_Hoan_Thanh=NOW() WHERE Ma_DH=?",[$ma]);
                ghiDemo($pdo,"INSERT INTO Thanh_Toan (Ma_TT,Ma_DH,Phuong_Thuc_TT,So_Tien,Cong_Thanh_Toan,Trang_Thai,Thoi_Diem_TT,Ghi_Chu) VALUES (?,?,'COD',?,'COD_DEMO_SEED','Thành Công',NOW(),'Dữ liệu thu COD giả lập, không có giao dịch tiền thật')",['VT04-TT'.$i,$ma,$tien]);
            }
        }
    }
    // One approved adjustment (+1), two drafts and two cancelled sessions.
    for ($i=1;$i<=5;++$i) {
        mocDemo($pdo,min(22,20+$i),16);
        $ma='VT04-KK'.$i;
        ghiDemo($pdo,"INSERT INTO Phieu_Kiem_Ke (Ma_PKK,Ma_Kho,Ma_NV_Lap,Ghi_Chu) VALUES (?,'K01','NV004',?)",[$ma,['','Đối chiếu khăn cuối ca','Kiểm kê kệ thức ăn và phụ kiện','Hủy do chọn nhầm phạm vi kiểm đếm','Kiểm đếm vật tư grooming','Hủy do trùng kế hoạch'][$i]]);
        $danhSach=$i===1?[$sanPham[39]]:array_slice($sanPham,$i===2?10:20,5);
        foreach ($danhSach as $sp) {
            $lenh=$pdo->prepare("SELECT SL_Ton_Thuc_Te,COALESCE((SELECT MAX(Ma_BD_TK) FROM Bien_Dong_TK WHERE Ma_Kho='K01' AND Ma_SKU=?),0) AS Moc FROM Ton_Kho WHERE Ma_Kho='K01' AND Ma_SKU=?");
            $lenh->execute([$sp['Ma_SKU'],$sp['Ma_SKU']]);$ton=$lenh->fetch();
            ghiDemo($pdo,'INSERT INTO CT_Kiem_Ke (Ma_PKK,Ma_SKU,SL_He_Thong,SL_Thuc_Te,Ma_BD_Cuoi,Ly_Do) VALUES (?,?,?,?,?,?)',[$ma,$sp['Ma_SKU'],$ton['SL_Ton_Thuc_Te'],$i===1?(int)$ton['SL_Ton_Thuc_Te']+1:0,$ton['Moc'],$i===1?'Tìm thấy một khăn còn nguyên bao bì ở kệ dự phòng':null]);
        }
        if($i===1) goiDemo($pdo,'sp_xac_nhan_kiem_ke',[$ma,'NV005']);
        if(in_array($i,[3,5],true)) ghiDemo($pdo,"UPDATE Phieu_Kiem_Ke SET Trang_Thai='Đã Hủy' WHERE Ma_PKK=?",[$ma]);
    }
    $pdo->exec('SET timestamp=0');
    require __DIR__ . '/du-lieu-demo-cham-soc.php';
    ghiDemo($pdo,'INSERT INTO Demo_Fullstack_Metadata VALUES (?,?,NOW())',['vt03-vt04-v1',$ngayGoc->format('Y-m-d')]);
    $pdo->commit();
    echo json_encode(['database'=>$tenDemo,'san_pham'=>(int)$pdo->query('SELECT COUNT(*) FROM San_Pham')->fetchColumn(),'phieu_nhap'=>(int)$pdo->query('SELECT COUNT(*) FROM Phieu_NH')->fetchColumn(),'chung_tu_xuat'=>(int)$pdo->query('SELECT COUNT(*) FROM Don_Hang')->fetchColumn(),'bien_dong'=>(int)$pdo->query('SELECT COUNT(*) FROM Bien_Dong_TK')->fetchColumn(),'kiem_ke'=>(int)$pdo->query('SELECT COUNT(*) FROM Phieu_Kiem_Ke')->fetchColumn()],JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT),"\n";
} catch (Throwable $loi) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    $pdo->exec('SET timestamp=0');
    fwrite(STDERR,'Tạo demo thất bại; database mới được giữ để kiểm tra, không tự xóa: '.$loi->getMessage()."\n");
    exit(1);
}
