<?php
$phanHeKho = match ($trang) {
    'warehouse-inbound','branch-approvals' => 'nhap-kho',
    'warehouse-outbound','warehouse-orders' => thamSo('tab') === 'loss' ? 'hao-hut' : 'xuat-hang',
    'warehouse-stocktake' => 'kiem-ke',
    'warehouse-movements' => 'bien-dong',
    'le-tan-pos','branch-pos','system-pos' => 'pos',
    default => 'ton-kho',
};
?>
<section id="kho-truc-tiep" class="admin-console" data-phan-he="<?= h($phanHeKho) ?>" aria-live="polite">
    <div class="admin-loading"><span class="admin-spinner" aria-hidden="true"></span><span>Đang tải dữ liệu kho…</span></div>
</section>
<noscript>Cần bật JavaScript để tra cứu và xử lý chứng từ kho.</noscript>
