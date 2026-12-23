<?php
declare(strict_types=1);

// Additive, repeat-safe fixture for the existing local fullstack demo only.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
putenv('PAWNEST_DB_NAME=pawnest_fullstack_demo_20261223_v2');
require dirname(__DIR__).'/Config/database.php';
$pdo=database();
if($pdo->query('SELECT DATABASE()')->fetchColumn()!=='pawnest_fullstack_demo_20261223_v2')throw new RuntimeException('Sai database demo.');
$pdo->beginTransaction();
try {
    foreach([1,2] as $number){
        $account='TK_VT03_DEMO'.$number;$employee='NV_VT03_DEMO'.$number;$email='care.support'.$number.'@pawnest.test';
        $q=$pdo->prepare('SELECT Ma_TK,Ma_VT,Trang_Thai FROM Tai_Khoan WHERE Ma_TK=? OR Email=? FOR UPDATE');$q->execute([$account,$email]);$existing=$q->fetchAll();
        if(!$existing){
            $q=$pdo->prepare("INSERT INTO Tai_Khoan(Ma_TK,Ma_VT,Email,Mat_Khau_Bam,Ho_Ten) VALUES (?,'VT03',?,?,?)");
            $q->execute([$account,$email,password_hash(bin2hex(random_bytes(24)),PASSWORD_DEFAULT),'Nhân viên hỗ trợ demo '.$number]);
            $q=$pdo->prepare("INSERT INTO Nhan_Vien(Ma_NV,Ma_TK,Ma_CN,Ghi_Chu) VALUES (?,?,'CN01','Nhân sự demo bổ sung để kiểm thử công suất grooming; không thay chính sách Backend.')");$q->execute([$employee,$account]);
        }else{
            if(count($existing)!==1||$existing[0]['Ma_TK']!==$account||$existing[0]['Ma_VT']!=='VT03'||$existing[0]['Trang_Thai']!=='Hoạt Động')throw new RuntimeException('Trùng mã/email hoặc fixture đã thay đổi; không ghi đè.');
            $q=$pdo->prepare("SELECT COUNT(*) FROM Nhan_Vien WHERE Ma_NV=? AND Ma_TK=? AND Ma_CN='CN01' AND Trang_Thai='Đang Làm Việc'");$q->execute([$employee,$account]);if((int)$q->fetchColumn()!==1)throw new RuntimeException('Fixture nhân sự không khớp; không ghi đè.');
        }
    }
    $pdo->commit();
}catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();throw $e;}
$count=(int)$pdo->query("SELECT COUNT(*) FROM Nhan_Vien n JOIN Tai_Khoan t USING(Ma_TK) WHERE n.Ma_CN='CN01' AND n.Trang_Thai='Đang Làm Việc' AND t.Ma_VT='VT03' AND t.Trang_Thai='Hoạt Động'")->fetchColumn();
echo json_encode(['database'=>'pawnest_fullstack_demo_20261223_v2','active_care_cn01'=>$count,'added_fixture_ids'=>['NV_VT03_DEMO1','NV_VT03_DEMO2'],'existing_accounts_reassigned'=>false],JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT),PHP_EOL;
