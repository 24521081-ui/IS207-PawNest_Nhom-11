<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') exit(1);
require dirname(__DIR__).'/Config/database.php';
date_default_timezone_set('Asia/Ho_Chi_Minh');
$schema = $argv[1] ?? '';
$branch = $argv[2] ?? '';
$first = DateTimeImmutable::createFromFormat('!Y-m-d',$argv[3] ?? '');
if (!preg_match('/\Apn_[a-z0-9_]{1,40}\z/',$schema) || !preg_match('/\ACN0[1-4]\z/',$branch)
    || !$first || $first->format('Y-m-d')!==$argv[3] || $first->format('N')!=='1') {
    throw new InvalidArgumentException('Cần tên schema S2, chi nhánh và ngày thứ hai, ví dụ pn_s2 CN01 2026-12-28.');
}
putenv('PAWNEST_DB_NAME='.$schema);
$db = database();
$db->beginTransaction();
try {
    $q = $db->prepare("SELECT n.Ma_NV FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK)
        WHERE n.Ma_CN=? AND n.Trang_Thai='Đang Làm Việc' AND t.Ma_VT='VT03'
        AND t.Trang_Thai='Hoạt Động' ORDER BY n.Ma_NV FOR UPDATE");
    $q->execute([$branch]);
    $staff = $q->fetchAll(PDO::FETCH_COLUMN);
    if (count($staff)!==4) throw new RuntimeException('Lịch S2 cần đủ bốn nhân viên chăm sóc.');
    $check = $db->prepare('SELECT Ma_NV,Bat_Dau,Ket_Thuc FROM Ca_Lam WHERE Ma_CN=? AND Ngay=? FOR UPDATE');
    $add = $db->prepare('INSERT INTO Ca_Lam(Ma_CN,Ma_NV,Ngay,Bat_Dau,Ket_Thuc) VALUES(?,?,?,?,?)');
    $origin = new DateTimeImmutable('2026-07-01');
    $count = 0;
    for ($i=0; $i<7; ++$i) {
        $date = $first->modify("+$i days");
        $day = $date->format('Y-m-d');
        $offset = (int)$origin->diff($date)->format('%r%a');
        $check->execute([$branch,$day]);
        $rows = $check->fetchAll();
        $used = array_column($rows,'Ma_NV');
        $scheduled = array_column($rows,'Bat_Dau');
        foreach (['08:00:00'=>'15:00','10:00:00'=>'17:00','13:00:00'=>'20:00'] as $start=>$end) {
            $person = $staff[(($offset++ % 4)+4)%4];
            if (in_array($start,$scheduled,true)) continue;
            if (in_array($person,$used,true)) throw new RuntimeException("Cần kiểm tra phân ca đã chỉnh ngày $day.");
            $add->execute([$branch,$person,$day,$start,$end]);
            ++$count;
        }
    }
    $db->commit();
    echo "$branch +$count\n";
} catch (Throwable $error) {
    $db->rollBack();
    throw $error;
}
