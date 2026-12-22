<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
date_default_timezone_set('Asia/Ho_Chi_Minh');
ini_set('session.save_path',sys_get_temp_dir());
require_once __DIR__.'/../../app/Controllers/XacThucController.php';
require_once __DIR__.'/../../app/Controllers/VongDoiDichVuController.php';
batDauPhienXacThuc();
$password=getenv('PAWNEST_VT02_PASSWORD');
if($password===false || $password==='')throw new RuntimeException('Set PAWNEST_VT02_PASSWORD to the existing demo password.');
$user=dangNhapTaiKhoan(['identifier'=>'letan.demo@pawnest.local','password'=>$password]);
$results=[];
foreach(['danh-sach','phong','tong-quan'] as $action){
 try{$data=xuLyDocVongDoiDichVu($action,[]);$results[]=['action'=>$action,'passed'=>true,'rows'=>count($data)];}
 catch(Throwable $e){$results[]=['action'=>$action,'type'=>get_class($e),'code'=>$e->getCode(),'message'=>$e->getMessage(),'file'=>basename($e->getFile()),'line'=>$e->getLine()];}
}
$json=json_encode($results,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT);
file_put_contents(__DIR__.'/service-current-errors.json',$json);
ketThucPhienXacThuc();
echo $json;
