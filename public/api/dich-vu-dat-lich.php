<?php
declare(strict_types=1);
date_default_timezone_set('Asia/Ho_Chi_Minh');
require_once dirname(__DIR__,2).'/app/Controllers/VongDoiDichVuController.php';
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');$code=200;$data=null;$token=null;
try{
    $token=layCsrfToken();yeuCauVaiTro(['VT01','VT02','VT03','VT05','VT06']);
    if(!in_array($_SERVER['REQUEST_METHOD'],['GET','POST'],true)){header('Allow: GET, POST');throw new LoiXacThuc('Sai phương thức HTTP.',405);}
    $action=$_GET['action']??'';if(!is_string($action))throw new LoiXacThuc('Chức năng không hợp lệ.',400);$query=$_GET;unset($query['action']);
    if($_SERVER['REQUEST_METHOD']==='POST'){
        kiemTraCsrf();if($query)throw new LoiXacThuc('Chỉ nhận JSON body.',400);
        if(!str_starts_with(strtolower($_SERVER['CONTENT_TYPE']??''),'application/json'))throw new LoiXacThuc('Cần JSON body.',415);
        $raw=file_get_contents('php://input',false,null,0,16385);if(strlen($raw)>16384)throw new LoiXacThuc('Yêu cầu quá lớn.',413);
        try{$body=json_decode($raw,false,32,JSON_THROW_ON_ERROR);}catch(JsonException){throw new LoiXacThuc('JSON không hợp lệ.',400);}
        if(!$body instanceof stdClass)throw new LoiXacThuc('Cần JSON object.',400);
        $data=xuLyGhiVongDoiDichVu($action,(array)$body);
    }else {
        $pdo=database();
        $pdo->exec('SET TRANSACTION READ ONLY');
        $pdo->beginTransaction();
        try {
            $data=xuLyDocVongDoiDichVu($action,$query);
            $pdo->commit();
        }catch(Throwable $e){
            if($pdo->inTransaction())$pdo->rollBack();
            throw $e;
        }
    }
    $message='Đã cập nhật dữ liệu dịch vụ.';
}catch(LoiXacThuc $e){$code=$e->getCode();$message=$e->getMessage();}catch(Throwable $e){$code=500;$message='Chưa tải được dữ liệu dịch vụ.';error_log('PawNest service read '.get_class($e).' '.$e->getCode());}
http_response_code($code);echo json_encode(['success'=>$code<400,'message'=>$message,'data'=>$data,'csrf_token'=>$token],JSON_UNESCAPED_UNICODE);
