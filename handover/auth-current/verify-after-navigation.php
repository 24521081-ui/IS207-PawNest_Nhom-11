<?php
declare(strict_types=1);
if (PHP_SAPI!=='cli') { http_response_code(404);exit; }
require dirname(__DIR__,2).'/Config/database.php';
$expected=json_decode(file_get_contents(__DIR__.'/reset-five-results.json'),true,512,JSON_THROW_ON_ERROR);
$db=database();$db->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');$db->exec('SET TRANSACTION READ ONLY');$db->beginTransaction();
try {
    $checks=[];
    foreach ($expected['businessTablesUnchanged'] as $table=>$fingerprint) {
        if (!preg_match('/^[A-Za-z0-9_]+$/D',$table)) throw new RuntimeException('Unsupported table.');
        $rows=$db->query('SELECT * FROM `'.$table.'`')->fetchAll();
        $encoded=array_map(static fn($row)=>json_encode($row,JSON_THROW_ON_ERROR),$rows);sort($encoded,SORT_STRING);
        $current=['rows'=>count($rows),'sha256'=>hash('sha256',json_encode($encoded,JSON_THROW_ON_ERROR))];
        $checks[$table]=$current===$fingerprint;
    }
    $accounts=$db->query("SELECT t.Ma_TK,t.Ma_VT,t.Email,t.Trang_Thai,n.Ma_CN FROM Tai_Khoan t LEFT JOIN Nhan_Vien n ON n.Ma_TK=t.Ma_TK WHERE t.Email IN ('test.vt02@pawnest.local','test.vt03@pawnest.local','test.vt04@pawnest.local','test.vt05@pawnest.local','test.vt06@pawnest.local') ORDER BY t.Ma_VT")->fetchAll();
    $db->commit();
    $result=['businessTablesChecked'=>count($checks),'businessDataUnchanged'=>!in_array(false,$checks,true),'tableChecks'=>$checks,'accounts'=>$accounts];
    file_put_contents(__DIR__.'/after-navigation-results.json',json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE)."\n");echo json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);
}catch(Throwable $error){if($db->inTransaction())$db->rollBack();echo json_encode(['error'=>get_class($error)]);exit(1);}
