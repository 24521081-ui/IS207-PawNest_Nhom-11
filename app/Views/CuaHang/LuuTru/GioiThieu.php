<?php
$gioiThieuPhong = [
    ['Cozy', 'Nhỏ gọn & riêng tư', 'Thiết kế nhiều ngăn ấm cúng với hộc nghỉ riêng, phù hợp cho bé mèo hoặc chó giống nhỏ thích không gian yên tĩnh và an toàn.', 'cozy.png'],
    ['Nest', 'Thoáng rộng & tiện nghi', 'Rộng rãi với cầu leo gỗ, cột cào móng và khu ăn uống tách biệt — lý tưởng cho bé năng động hoặc cặp bạn thân cùng nhà.', 'nest.png'],
    ['Suite', 'Hạng cao cấp nhất', 'Căn hộ mái nhà gỗ 2 tầng có ban công quan sát, trụ cào và ngăn đồ riêng phía dưới — cho các bé thỏa sức vui chơi như ở nhà.', 'suite.png'],
];
?>
<section class="stay-gallery" aria-labelledby="stay-gallery-title">
    <div class="stay-gallery-paws" aria-hidden="true">
        <span><?= icon('paw') ?></span>
        <span><?= icon('paw') ?></span>
        <span><?= icon('paw') ?></span>
        <span><?= icon('paw') ?></span>
    </div>
    <div class="stay-gallery-intro">
        <span class="grooming-script">PawNest</span>
        <h2 id="stay-gallery-title">Không gian lưu trú ấm áp</h2>
        <p>Mỗi hạng phòng tại PawNest đều được thiết kế thông thoáng, sạch sẽ và có giờ chơi riêng mỗi ngày — giúp bé luôn thoải mái, ăn ngon và ngủ sâu trong suốt chuyến đi xa của bạn.</p>
    </div>
    <div class="stay-gallery-rooms">
        <?php foreach ($gioiThieuPhong as [$tenPhong, $loiDan, $moTa, $anhPhong]): ?>
            <article class="stay-gallery-room" data-room="<?= h(strtolower($tenPhong)) ?>">
                <div class="stay-gallery-art">
                    <img src="tainguyen/images/rooms/<?= h($anhPhong) ?>" alt="Chuồng gỗ hạng <?= h($tenPhong) ?>"
                         width="1728" height="2304" loading="lazy" decoding="async">
                </div>
                <div class="stay-gallery-copy">
                    <span class="grooming-script"><?= h($loiDan) ?></span>
                    <h3><?= h($tenPhong) ?></h3>
                    <p><?= h($moTa) ?></p>
                </div>
            </article>
        <?php endforeach; ?>
    </div>
</section>
