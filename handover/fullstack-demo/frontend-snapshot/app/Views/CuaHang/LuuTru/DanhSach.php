<div class="container customer-service">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / Lưu trú</div>
    <section class="customer-service-intro" aria-labelledby="stay-title">
        <div>
            <h1 id="stay-title">Lưu trú thú cưng</h1>
            <p>Xem các loại phòng, cân nặng phù hợp và thông tin cần chuẩn bị trước ngày gửi thú cưng.</p>
            <a href="<?= h(url('dat-lich', ['dich-vu' => 'luu-tru'])) ?>" class="btn">Đặt lịch lưu trú <?= icon('arrow') ?></a>
        </div>
        <img src="tainguyen/images/trang-chu/meo-con-tren-tru-leo-7330190.webp" width="1200" height="800" alt="Hai chú mèo con nghỉ trên trụ leo" fetchpriority="high">
    </section>

<section class="section">
<div class="section-head">
<div>
<h2>Các loại phòng lưu trú</h2>
</div>
</div>
<?php
$catalogRoute = 'luu-tru';
require dirname(__DIR__) . '/LocChiNhanh.php';
?>
<div class="customer-room-list">
<?php foreach ($danhMucDichVu ?? [] as $room): ?>
    <div class="panel">
        <h3><?= h($room['name']) ?></h3>
        <p>Tối đa <?= h($room['capacity']) ?> bé<?= $room['weight'] !== null ? ' · ' . h($room['weight']) . ' kg mỗi bé' : '' ?></p>
        <?php if ($room['species']): ?><p><?= h($room['species']) ?></p><?php endif; ?>
        <?php if ($room['description']): ?><p><?= h($room['description']) ?></p><?php endif; ?>
        <?php if ($room['packages']): ?>
            <ul>
                <?php foreach ($room['packages'] as $package): ?>
                    <li><?= h($package['name']) ?> · <?= h($package['hours']) ?> giờ · <b><?= tien($package['price']) ?></b></li>
                <?php endforeach; ?>
            </ul>
        <?php else: ?>
            <p class="hint">Chưa có giá gói đang áp dụng.</p>
        <?php endif; ?>
    </div>
<?php endforeach; ?>
</div>
<?php if ($danhMucDichVu): ?><p class="hint">Danh sách này hiển thị loại phòng và giá gói. Phòng trống theo ngày trong form đặt lịch hiện dùng dữ liệu mẫu.</p><?php endif; ?>
</section>
</div>
