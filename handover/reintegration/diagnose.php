<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/../../Config/database.php';
$localPath=__DIR__ . '/../../Config/database.local.php';
$local = require $localPath;
$result = ['php'=>PHP_VERSION, 'session_path'=>ini_get('session.save_path'),
    'local_host'=>$local['host']??null,'local_port'=>$local['port']??null,
    'environment_overrides'=>array_values(array_filter(['PAWNEST_DB_HOST','PAWNEST_DB_PORT','PAWNEST_DB_USER','PAWNEST_DB_PASSWORD'], fn($k)=>getenv($k)!==false))];
try {
    if (isset($argv[1])) {
        $candidate=require $argv[1];
        $db=new PDO('mysql:host='.$candidate['host'].';port='.$candidate['port'].';dbname=paw_nest;charset=utf8mb4',$candidate['user'],$candidate['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
        if (($argv[2]??'')==='--apply') {
            foreach(['host','port','user','password'] as $key) $local[$key]=$candidate[$key];
            file_put_contents($localPath,"<?php\nreturn ".var_export($local,true).";\n");
            $result['local_connection_updated']=true;
        }
    } else $db=database();
    $result['database']=$db->query('SELECT VERSION() version, DATABASE() db, @@port port, @@character_set_connection charset')->fetch();
    $result['accounts']=$db->query("SELECT t.Email,t.Ma_VT,t.Trang_Thai,n.Ma_NV,n.Ma_CN,n.Trang_Thai employee_status FROM Tai_Khoan t LEFT JOIN Nhan_Vien n ON n.Ma_TK=t.Ma_TK WHERE t.Ma_VT IN ('VT02','VT03','VT04','VT05','VT06') ORDER BY t.Ma_VT,t.Email")->fetchAll();
} catch (PDOException $e) { $result['database_error']=['sqlstate'=>$e->getCode(),'driver_code'=>$e->errorInfo[1]??null]; }
echo json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);
