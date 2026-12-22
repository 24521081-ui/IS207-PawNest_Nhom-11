<?php
declare(strict_types=1);
require_once __DIR__ . '/../../app/Services/KyBaoCaoHeThong.php';
require_once __DIR__ . '/../../app/Controllers/TongQuanHeThongController.php';
$count = 0;
function check(bool $condition, string $name): void { global $count; if (!$condition) throw new RuntimeException($name); $count++; }
$zone = new DateTimeZone('Asia/Ho_Chi_Minh');
foreach ([
    ['month','2026-12-21 13:24:30','2026-12-01 00:00:00','2026-11-01 00:00:00','2026-11-21 13:24:30'],
    ['month','2026-03-31 14:00:00','2026-03-01 00:00:00','2026-02-01 00:00:00','2026-02-28 14:00:00'],
    ['year','2024-02-29 08:00:00','2024-01-01 00:00:00','2023-01-01 00:00:00','2023-02-28 08:00:00'],
    ['quarter','2026-05-31 09:00:00','2026-04-01 00:00:00','2026-01-01 00:00:00','2026-02-28 09:00:00'],
    ['quarter','2026-01-01 00:00:00','2026-01-01 00:00:00','2025-10-01 00:00:00','2025-10-01 00:00:00'],
    ['previousMonth','2026-01-15 08:00:00','2025-12-01 00:00:00','2025-11-01 00:00:00','2025-12-01 00:00:00'],
    ['last7','2026-01-03 11:12:13','2025-12-28 00:00:00','2025-12-21 00:00:00','2025-12-27 11:12:13'],
    ['today','2026-01-01 11:12:13','2026-01-01 00:00:00','2025-12-31 00:00:00','2025-12-31 11:12:13'],
] as [$period,$reference,$current,$previous,$cutoff]) {
    $result = KyBaoCaoHeThong::ranges($period, new DateTimeImmutable($reference, $zone));
    check($result['current'][0]->format('Y-m-d H:i:s') === $current, "$period current start");
    check($result['previous'][0]->format('Y-m-d H:i:s') === $previous, "$period previous start");
    check($result['previous'][1]->format('Y-m-d H:i:s') === $cutoff, "$period previous end");
}
foreach (['VT01','VT02','VT03','VT04','VT05',''] as $role) {
    try { tongQuanHeThong(['Ma_VT'=>$role], true, []); throw new LogicException('role accepted'); }
    catch (RuntimeException $error) { check($error->getCode() === 403, "deny $role"); }
}
foreach ([['executivePeriod'=>'bogus'],['executivePeriod'=>[]],['executiveBranch'=>[]],['executiveBranch'=>'fake'],['executiveBranch'=>str_repeat('A',21)]] as $input) {
    try { tongQuanHeThong(['Ma_VT'=>'VT06'], true, $input); throw new LogicException('input accepted'); }
    catch (InvalidArgumentException $error) { check($error->getCode() === 400, 'invalid filter'); }
}
$projection = tongQuanHeThong(['Ma_VT'=>'VT06'], true, []);
check($projection['tabs'] === [] && $projection['branches'] === [], 'preview has no business fixture');
check($projection['status'] === 'unconnected', 'missing is not zero');
echo json_encode(['passed'=>$count,'timezone'=>'Asia/Ho_Chi_Minh','liveDatabase'=>'NOT_TESTED'], JSON_PRETTY_PRINT) . PHP_EOL;
