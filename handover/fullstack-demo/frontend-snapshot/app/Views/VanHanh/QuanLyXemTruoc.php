<?php
$screenData = $screens[$screen];
$lookupScreens = ['branch'=>'chi-nhanh','product'=>'san-pham','account'=>'tai-khoan','type'=>'loai-phong'];
$lookupRows = [];
foreach ($lookupScreens as $field => $lookup) {
    if (isset($screenData['fields'][$field])) $lookupRows[$field] = ['screen'=>$lookup, 'rows'=>$screens[$lookup]['rows']];
}
$skuRows = $screen === 'san-pham' ? $screens['sku']['rows'] : [];
require __DIR__ . '/BangVaForm.php';
