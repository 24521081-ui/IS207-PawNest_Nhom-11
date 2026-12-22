<?php
declare(strict_types=1);
require dirname(__DIR__,2) . '/Config/database.php';
try {
    $db=database();
    $identity=$db->query('SELECT DATABASE() AS db, @@port AS port')->fetch();
    $accounts=$db->query("SELECT t.Ma_TK,t.Ma_VT,t.Email,t.Ho_Ten,t.Trang_Thai,n.Ma_CN FROM Tai_Khoan t LEFT JOIN Nhan_Vien n ON n.Ma_TK=t.Ma_TK WHERE t.Ma_VT IN ('VT02','VT03','VT04','VT05','VT06') ORDER BY t.Ma_VT,t.Email")->fetchAll();
    echo json_encode(['database'=>$identity,'accounts'=>$accounts],JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT);
} catch(Throwable $error) { echo json_encode(['error'=>get_class($error),'code'=>$error->getCode()]);exit(1); }
