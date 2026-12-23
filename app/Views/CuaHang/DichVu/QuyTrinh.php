<?php
$cacBuocCatTia = [
    'Vệ sinh cơ bản',
    'Chải lông gỡ rối',
    'Tắm xả massage',
    'Sấy khô & tạo kiểu',
    'Hoàn thiện & xịt dưỡng',
];
?>
<section class="grooming-process" aria-labelledby="grooming-process-title">
    <div class="grooming-process-intro">
        <span class="grooming-script">Từng bước nhẹ nhàng</span>
        <h2 id="grooming-process-title">Quy trình cắt tỉa lông</h2>
    </div>
    <ol class="grooming-process-steps" role="list">
        <?php foreach ($cacBuocCatTia as $viTri => $tenBuoc): ?>
            <li>
                <span class="grooming-process-number" aria-hidden="true"><?= sprintf('%02d', $viTri + 1) ?></span>
                <span class="grooming-process-name"><?= h($tenBuoc) ?></span>
            </li>
        <?php endforeach; ?>
    </ol>
</section>
