<?php
$stayDetail = $trang === 'chi-tiet-luu-tru' && count($danhMucDichVu ?? []) === 1;
$roomDetail = $stayDetail ? $danhMucDichVu[0] : null;
$bookingStay = ['dich-vu'=>'luu-tru', 'cn'=>$chiNhanhDanhMuc];
?>
<?php if ($trang === 'luu-tru') require dirname(__DIR__) . '/DauTrangDichVu.php'; ?>
<div class="container service-editorial">
    <?php if ($trang !== 'luu-tru'): ?>
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <?php if ($roomDetail): ?><a href="<?= h(url('luu-tru')) ?>">Lưu trú</a> / <?= h($roomDetail['name']) ?><?php else: ?>Lưu trú<?php endif; ?></div>
    <section class="service-cover service-cover-stay" aria-labelledby="stay-title">
        <img src="tainguyen/images/trang-chu/meo-con-tren-tru-leo-7330190.webp" width="1200" height="800" alt="Hai chú mèo nghỉ trên trụ leo" fetchpriority="high">
        <div>
            <h1 id="stay-title"><?= h($roomDetail['name'] ?? 'Lưu trú thú cưng') ?></h1>
            <p><?= h(($roomDetail['description'] ?? '') ?: 'Tìm loại phòng phù hợp với thú cưng, xem giá theo gói giờ và kiểm tra chỗ cho ngày bạn đi xa.') ?></p>
            <a href="<?= h(url('dat-lich', $bookingStay)) ?>" class="btn">Đặt lịch lưu trú <?= icon('arrow') ?></a>
            <a class="service-cover-secondary" href="#goi-luu-tru">Xem gói lưu trú</a>
        </div>
    </section>
    <p class="service-image-note">Ảnh minh họa thú cưng nghỉ ngơi</p>
    <?php endif; ?>

    <?php if ($trang === 'luu-tru'): ?>
        <?php require __DIR__ . '/GioiThieu.php'; ?>
        <?php require dirname(__DIR__) . '/BangGiaDichVu.php'; ?>
    <?php else: ?>
    <section class="service-editorial-section" id="goi-luu-tru" aria-labelledby="stay-rate-title">
        <div class="service-heading">
            <div><h2 id="stay-rate-title"><?= $roomDetail ? 'Thông tin phòng và giá' : 'Loại phòng và gói lưu trú' ?></h2>
            <p>Giá dưới đây theo từng gói giờ. Xem phòng còn trống và chi phí cả kỳ trong form đặt lịch.</p></div>
        </div>
        <?php
        // Ảnh theo ngữ cảnh chăm sóc. DTO hiện chưa có ảnh của từng loại phòng.
        $roomIllustrations = [
            'LP01'=>['phong-luu-tru-meo-stock.webp', 'Khu lưu trú có trụ leo và cửa sổ', true],
            'LP02'=>['meo-con-tren-tru-leo-7330190.webp', 'Hai chú mèo nghỉ trên trụ leo', false],
            'LP03'=>['meo-ngu-tren-sofa-7179533.jpg', 'Mèo nghỉ trên ghế', false],
        ];
        ?>
        <div class="stay-room-list">
            <?php foreach ($danhMucDichVu ?? [] as $room): ?>
                <article class="stay-room">
                    <figure>
                        <?php [$file, $alt, $creativeCommons] = $roomIllustrations[$room['id']] ?? $roomIllustrations['LP01']; ?>
                        <img src="tainguyen/images/trang-chu/<?= h($file) ?>" width="600" height="400" loading="lazy" alt="<?= h($alt) ?>">
                        <figcaption>Ảnh minh họa<?php if ($creativeCommons): ?> · <a href="https://commons.wikimedia.org/wiki/File:Inside_semi-communal_boarding_cattery.png">Kjellnz</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · đã cắt khung<?php endif; ?></figcaption>
                    </figure>
                    <div>
                        <h3><?php if ($roomDetail): echo h($room['name']); else: ?><a class="link" href="<?= h(url('chi-tiet-luu-tru', ['id'=>$room['id'], 'cn'=>$chiNhanhDanhMuc])) ?>"><?= h($room['name']) ?></a><?php endif; ?></h3>
                        <p>Tối đa <?= h($room['capacity']) ?> bé<?= $room['weight'] !== null ? ' · ' . h((float) $room['weight']) . ' kg mỗi bé' : '' ?><?= $room['species'] ? ' · ' . h($room['species']) : '' ?></p>
                        <?php if ($room['description']): ?><p><?= h($room['description']) ?></p><?php endif; ?>
                        <?php if ($room['packages']): ?>
                            <table class="service-price-grid"><thead><tr><th scope="col">Gói</th><th scope="col">Thời lượng</th><th scope="col">Đơn giá</th></tr></thead>
                                <tbody><?php foreach ($room['packages'] as $package): ?><tr><td><?= h($package['name']) ?></td><td><?= h($package['hours']) ?> giờ</td><td><?= tien($package['price']) ?></td></tr><?php endforeach; ?></tbody>
                            </table>
                        <?php else: ?><p class="hint">Chưa có giá gói đang áp dụng.</p><?php endif; ?>
                    </div>
                </article>
            <?php endforeach; ?>
        </div>
    </section>
    <?php endif; ?>
    <?php if ($trang !== 'luu-tru'): ?>
    <section class="service-editorial-section service-two-column" aria-labelledby="stay-arrival">
        <div><h2 id="stay-arrival">Từ lúc gửi đến lúc đón bé</h2>
            <ol class="service-steps">
                <li><strong>Kiểm tra thời gian nhận và trả</strong><p>Chọn thú cưng và chi nhánh để kiểm tra loại phòng còn trống cho cả kỳ.</p></li>
                <li><strong>Chuẩn bị khi bàn giao</strong><p>Ghi lại giờ ăn, thức ăn quen dùng và số điện thoại có thể liên hệ.</p></li>
                <li><strong>Theo dõi lịch lưu trú</strong><p>Xem thời gian đón bé và thông tin cập nhật trong mục Lịch đặt.</p></li>
            </ol>
        </div>
        <div class="service-feature-photo"><img src="tainguyen/images/trang-chu/meo-ngu-tren-sofa-7179533.jpg" width="1200" height="1800" loading="lazy" alt="Một chú mèo ngủ trên ghế"><p>Ảnh minh họa thú cưng nghỉ ngơi.</p></div>
    </section>
    <section class="service-editorial-section service-faq" aria-labelledby="stay-faq">
        <h2 id="stay-faq">Trước ngày gửi bé</h2>
        <details><summary>Làm sao biết loại phòng nào phù hợp?</summary><p>Kiểm tra loài, cân nặng và sức chứa trong danh mục. Form đặt lịch sẽ kiểm tra thêm các lựa chọn theo thời gian bạn chọn.</p></details>
        <details><summary>Mình xem chi phí cả kỳ ở đâu?</summary><p>Sau khi chọn ngày nhận, ngày trả và loại phòng, xem lại báo giá ngay trong form đặt lịch.</p></details>
        <a href="<?= h(url('dat-lich', $bookingStay)) ?>" class="btn">Kiểm tra phòng và đặt lịch <?= icon('arrow') ?></a>
    </section>
    <?php endif; ?>
</div>
