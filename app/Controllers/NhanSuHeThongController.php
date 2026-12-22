<?php
declare(strict_types=1);
require_once __DIR__ . '/../Models/NhanSuHeThong.php';
require_once __DIR__ . '/../Services/NhanSuHeThongProjection.php';

function workforceAuthorize(array $actor): void
{
    if (($actor['Ma_VT'] ?? '') !== 'VT06') throw new RuntimeException('Bạn không có quyền xem nhân sự hệ thống.', 403);
}

function workforceFilters(array $input): array
{
    $action = $input['action'] ?? 'overview';
    if (!is_string($action) || !in_array($action, ['overview','directory','employee'], true)) throw new InvalidArgumentException('Không tìm thấy chức năng.', 400);
    $allowed = match ($action) { 'overview'=>['action'], 'directory'=>['action','q','branch','role','page','size'], 'employee'=>['action','id'] };
    if (array_diff(array_keys($input), $allowed)) throw new InvalidArgumentException('Tham số không hợp lệ.', 400);
    $result = ['action'=>$action];
    foreach (['q'=>100,'branch'=>20,'role'=>20,'id'=>20] as $key=>$length) {
        $value = $input[$key] ?? '';
        if (!is_string($value) || !mb_check_encoding($value,'UTF-8') || mb_strlen($value) > $length || preg_match('/[\x00-\x1F\x7F]/u',$value)) throw new InvalidArgumentException('Bộ lọc không hợp lệ.', 400);
        $result[$key] = trim($value);
    }
    if ($result['role'] !== '' && !in_array($result['role'], array_column(NhanSuHeThongProjection::ROLES,'id'), true)) throw new InvalidArgumentException('Vai trò không hợp lệ.', 400);
    foreach (['page'=>1,'size'=>7] as $key=>$default) {
        $value = $input[$key] ?? (string)$default;
        if (!is_string($value) || !preg_match('/^[1-9][0-9]{0,5}$/D',$value)) throw new InvalidArgumentException('Phân trang không hợp lệ.', 400);
        $result[$key] = (int)$value;
    }
    if (!in_array($result['size'],[6,7],true)) throw new InvalidArgumentException('Kích thước trang không hợp lệ.',400);
    if ($action === 'employee' && $result['id'] === '') throw new InvalidArgumentException('Thiếu mã nhân viên.',400);
    return $result;
}

function workforceRead(array $actor, array $input, PDO $db): array
{
    workforceAuthorize($actor);
    $filters = workforceFilters($input);
    $model = new NhanSuHeThong($db);
    if ($filters['action'] === 'overview') return NhanSuHeThongProjection::overview($model->overview());
    if ($filters['action'] === 'directory') return $model->directory($filters);
    return $model->employee($filters['id']) ?? throw new RuntimeException('Không tìm thấy nhân viên trong phạm vi.',404);
}

function workforceBootstrap(array $actor, bool $preview): array
{
    workforceAuthorize($actor);
    return ['version'=>'1.3','preview'=>$preview,'api'=>$preview?null:'api/nhan-su.php','roles'=>NhanSuHeThongProjection::ROLES,
        'overview'=>['status'=>$preview?'unconnected':'loading','branches'=>[],'totals'=>null],
        'message'=>$preview?'Bản xem trước chưa kết nối dữ liệu nhân sự.':''];
}
