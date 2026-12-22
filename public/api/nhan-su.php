<?php
declare(strict_types=1);
require_once dirname(__DIR__,2) . '/app/Core/Auth.php';
require_once dirname(__DIR__,2) . '/app/Controllers/NhanSuHeThongController.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
$data = null; $token = null; $status = 200;
try {
    $actor = requireRole(['VT06']);
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
        header('Allow: GET'); throw new RuntimeException('Sai phương thức HTTP.',405);
    }
    // Validate before connecting/querying. No preview-role or client role override is accepted.
    workforceFilters($_GET);
    $token = csrfToken();
    session_write_close();
    $data = workforceRead($actor,$_GET,database());
    $message = 'Đã tải dữ liệu nhân sự.';
} catch (AuthError | InvalidArgumentException $error) {
    $status = $error->getCode() >= 400 && $error->getCode() <= 499 ? $error->getCode() : 400;
    $message = $error->getMessage();
} catch (RuntimeException $error) {
    $code = $error->getCode();
    $status = in_array($code,[403,404,405],true) ? $code : 500;
    $message = $status === 500 ? 'Không thể tải dữ liệu nhân sự. Vui lòng thử lại.' : $error->getMessage();
} catch (Throwable $error) {
    $status = 500; $message = 'Không thể tải dữ liệu nhân sự. Vui lòng thử lại.';
    error_log('PawNest workforce: ' . get_class($error));
}
http_response_code($status);
echo json_encode(['success'=>$status < 400,'message'=>$message,'data'=>$data,'csrf_token'=>$token],JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
