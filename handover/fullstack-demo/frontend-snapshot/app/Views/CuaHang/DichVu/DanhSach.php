<div class="container customer-service">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / Grooming</div>
    <section class="customer-service-intro" aria-labelledby="grooming-title">
        <div>
            <h1 id="grooming-title">Spa &amp; Grooming</h1>
            <p>Chọn buổi tắm, vệ sinh và cắt tỉa phù hợp với bộ lông của chó mèo nhà bạn.</p>
            <a href="<?= h(url('dat-lich', ['dich-vu' => 'spa'])) ?>" class="btn">Đặt lịch Grooming <?= icon('arrow') ?></a>
        </div>
        <img src="tainguyen/images/trang-chu/pawnest-dv1.webp" width="1080" height="720" alt="Người chăm sóc đang cắt tỉa lông cho chó" fetchpriority="high">
    </section>

<section class="section">
<div class="section-head">
<div>
<h2>Bảng giá dịch vụ</h2>
</div>
</div>
<?php $catalogRoute = 'dich-vu'; require dirname(__DIR__) . '/LocChiNhanh.php'; ?>
<?php if ($danhMucDichVu): ?>
<table class="table customer-services-table">
<thead>
<tr>
<th>Dịch vụ</th>
<th>Thời lượng</th>
<th>Giá / bé</th>
</tr>
</thead>
<tbody>
<?php foreach ($danhMucDichVu as $service): ?>
    <tr>
        <td><b><?= h($service['name']) ?></b>
            <?php if ($service['description']): ?><p class="hint"><?= h($service['description']) ?></p><?php endif; ?>
            <?php if ($service['species']): ?><p class="hint"><?= h($service['species']) ?></p><?php endif; ?>
        </td>
        <td><?= h($service['minutes']) ?> phút</td>
        <td><?= tien($service['price']) ?></td>
    </tr>
<?php endforeach; ?>
</tbody>
</table>
<p class="hint" style="margin-top:20px">Khung giờ và gói trong form đặt lịch hiện dùng dữ liệu mẫu.</p>
<?php endif; ?>
</section>
</div>
