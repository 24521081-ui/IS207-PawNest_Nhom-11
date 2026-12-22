<?php
declare(strict_types=1);
require_once __DIR__ . '/../Models/TongQuanHeThong.php';
require_once __DIR__ . '/../Services/KyBaoCaoHeThong.php';

/** Server projection for the existing guarded HTML route, not a new HTTP API. */
function tongQuanHeThong(array $actor, bool $preview, array $input): array
{
    if (($actor['Ma_VT'] ?? '') !== 'VT06') throw new RuntimeException('Không có quyền xem báo cáo hệ thống.', 403);
    $period = $input['executivePeriod'] ?? 'month';
    $branch = $input['executiveBranch'] ?? '';
    if (!is_string($period) || !in_array($period, KyBaoCaoHeThong::PERIODS, true)
        || !is_string($branch) || strlen($branch) > 20) {
        throw new InvalidArgumentException('Bộ lọc không hợp lệ.', 400);
    }
    $branches = [];
    $directoryStatus = $preview ? 'unconnected' : 'ready';
    if (!$preview) {
        try { $branches = TongQuanHeThong::branches(database()); }
        catch (Throwable $error) { $directoryStatus = 'error'; /* Do not expose SQL or connection details. */ }
    }
    if ($branch !== '' && !in_array($branch, array_column($branches, 'id'), true)) {
        throw new InvalidArgumentException('Không xác minh được chi nhánh đã chọn.', 400);
    }
    // Calendar display uses an explicit zone. Reporting integration remains blocked pending BE-TIMEZONE.
    $reference = new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh'));
    $ranges = KyBaoCaoHeThong::ranges($period, $reference);
    $serialize = static fn(array $range): array => array_map(static fn(DateTimeImmutable $date): string => $date->format(DateTimeInterface::ATOM), $range);
    return ['version'=>'2.4', 'status'=>'unconnected', 'directoryStatus'=>$directoryStatus,
        'branches'=>$branches, 'branch'=>$branch, 'period'=>$period,
        'ranges'=>['current'=>$serialize($ranges['current']), 'previous'=>$serialize($ranges['previous'])],
        'granularity'=>$ranges['granularity'], 'reference'=>$reference->format(DateTimeInterface::ATOM),
        'preview'=>$preview, 'tabs'=>[],
        'message'=>'Chưa kết nối nguồn thống kê đã đối soát. Các chỉ số chưa có dữ liệu xác thực.'];
}
