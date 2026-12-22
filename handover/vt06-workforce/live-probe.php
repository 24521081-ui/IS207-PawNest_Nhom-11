<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';
require_once __DIR__ . '/../../app/Models/NhanSuHeThong.php';
require_once __DIR__ . '/../../app/Services/NhanSuHeThongProjection.php';
try {
    $model = new NhanSuHeThong(database());
    $overview = NhanSuHeThongProjection::overview($model->overview());
    $directory = $model->directory(['q'=>'','branch'=>'','role'=>'','page'=>1,'size'=>7]);
    echo json_encode(['status'=>'PASSED_READ_ONLY','branchCount'=>$overview['totals']['branches'],'eligibleEmployees'=>$overview['totals']['total'],'directoryCount'=>$directory['total'],'overviewConsistent'=>$overview['totals']['total']===array_sum(array_column($overview['branches'],'total'))],JSON_PRETTY_PRINT) . PHP_EOL;
} catch (Throwable $error) {
    echo json_encode(['status'=>'BLOCKED','reason'=>'Live database connection/schema unavailable','errorClass'=>get_class($error)],JSON_PRETTY_PRINT) . PHP_EOL;
}
