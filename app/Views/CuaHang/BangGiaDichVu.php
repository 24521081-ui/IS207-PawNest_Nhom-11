<?php
$laBangGiaLuuTru = $trang === 'luu-tru';
$maBangGia = $laBangGiaLuuTru ? 'goi-luu-tru' : 'bang-gia-grooming';
$tenBangGia = $laBangGiaLuuTru ? 'Lưu trú thú cưng' : 'Spa & Grooming';

if ($laBangGiaLuuTru) {
    $hangTheoMaPhong = array_column($danhMucDichVu ?? [], null, 'id');
    $mauTheBangGia = [
        ['LP01', 'Cozy', 'M3 10 12 2l9 8v11H3Z M9 21v-6a3 3 0 0 1 6 0v6'],
        ['LP02', 'Nest', 'M3 10 12 2l9 8v11H3Z M8 15h8m-8 3h8'],
        ['LP03', 'Suite', 'M3 10 12 2l9 8v11H3Z M12 7l1 2 2 .3-1.5 1.5.4 2.2-1.9-1-1.9 1 .4-2.2L9 9.3l2-.3Z'],
    ];
} else {
    $mauTheBangGia = [
        ['Tắm và spa', 'Tắm & Spa', 'M2 11h20v3a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5Zm4 8-1 2m13-2 1 2M5 11V5a2 2 0 0 1 4 0 M15 7a1 1 0 1 0 2 0 1 1 0 0 0-2 0m3-3a1 1 0 1 0 2 0 1 1 0 0 0-2 0'],
        ['Cắt tỉa', 'Cắt tỉa lông', 'M7 6a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0m0 12a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0m-.6-10.4L17 19M6.4 16.4 17 5m4-2v18m-3-16h3m-2 4h2m-2 6h2m-3 4h3'],
        ['Vệ sinh', 'Vệ sinh cơ bản', 'M12 10c-2 0-5 3-5 6 0 2 2 3 5 2 3 1 5 0 5-2 0-3-3-6-5-6Z M6 10a1.4 1.4 0 1 0-2.8 0 1.4 1.4 0 1 0 2.8 0m5-3a1.4 1.4 0 1 0-2.8 0 1.4 1.4 0 1 0 2.8 0m5 0a1.4 1.4 0 1 0-2.8 0 1.4 1.4 0 1 0 2.8 0m4.8 3a1.4 1.4 0 1 0-2.8 0 1.4 1.4 0 1 0 2.8 0M4 3v3M2.5 4.5h3M20 2v4m-2-2h4'],
    ];
}
?>
<section class="service-price-cards" id="<?= h($maBangGia) ?>" aria-labelledby="<?= h($maBangGia) ?>-title">
    <div class="service-price-paws" aria-hidden="true">
        <?php for ($i = 0; $i < 5; $i++): ?><span><?= icon('paw') ?></span><?php endfor; ?>
    </div>
    <div class="service-price-intro">
        <span class="service-price-brand" aria-hidden="true">PawNest</span>
        <h2 id="<?= h($maBangGia) ?>-title">Bảng giá</h2>
        <p><?= h($tenBangGia) ?></p>
    </div>
    <?php if ($danhMucDichVu === null): ?>
        <p class="service-price-status" role="status">Hiện chưa tải được bảng giá. Bạn vui lòng thử lại sau.</p>
    <?php else: ?>
        <div class="service-price-card-list">
            <?php foreach ($mauTheBangGia as [$ma, $tenThe, $hinh]): ?>
                <?php
                $phongBangGia = $laBangGiaLuuTru ? ($hangTheoMaPhong[$ma] ?? null) : null;
                $cacDongGia = $laBangGiaLuuTru ? ($phongBangGia['packages'] ?? []) : ($serviceGroups[$ma] ?? []);
                if ($laBangGiaLuuTru) {
                    $cacGoiTheoGio = array_column($cacDongGia, 'price', 'hours');
                    $giaNoiBat = $cacGoiTheoGio[24] ?? null;
                } else {
                    usort($cacDongGia, static fn(array $a, array $b): int => $a['price'] <=> $b['price']);
                    $giaNoiBat = $cacDongGia[0]['price'] ?? null;
                }
                ?>
                <article class="service-price-card">
                    <div class="service-price-card-heading">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="<?= h($hinh) ?>"></path></svg>
                        <h3><?php if ($phongBangGia): ?><a href="<?= h(url('chi-tiet-luu-tru', ['id'=>$ma, 'cn'=>$chiNhanhDanhMuc])) ?>"><?= h($phongBangGia['name']) ?></a><?php else: ?><?= h($tenThe) ?><?php endif; ?></h3>
                        <?php if ($phongBangGia): ?>
                            <p><?= h($phongBangGia['capacity']) ?> bé<?php if ($phongBangGia['weight'] !== null): ?> · Tối đa <?= h((float) $phongBangGia['weight']) ?> kg mỗi bé<?php endif; ?></p>
                        <?php endif; ?>
                    </div>
                    <?php if ($giaNoiBat !== null): ?>
                        <div class="price-pill-banner">
                            <span><?= $laBangGiaLuuTru ? '1 ngày (24h)' : 'Chỉ từ' ?></span>
                            <strong><?= number_format((float) $giaNoiBat, 0, ',', '.') ?></strong>
                            <small><?= $laBangGiaLuuTru ? 'VNĐ' : 'VNĐ / bé' ?></small>
                        </div>
                    <?php endif; ?>

                    <?php if ($cacDongGia): ?>
                        <ul class="service-price-rows">
                            <?php foreach ($cacDongGia as $dongGia): ?>
                                <li>
                                    <?php if ($laBangGiaLuuTru): ?>
                                        <span><?= h($dongGia['name']) ?> (<?= h($dongGia['hours']) ?>h)</span>
                                    <?php else: ?>
                                        <div class="service-price-item">
                                            <span class="service-price-check"><?= icon('check') ?></span>
                                            <div>
                                                <a href="<?= h(url('chi-tiet-dich-vu', ['id'=>$dongGia['id'], 'cn'=>$chiNhanhDanhMuc])) ?>"><?= h($dongGia['name']) ?></a>
                                                <small><?= h($dongGia['minutes']) ?> phút</small>
                                            </div>
                                        </div>
                                    <?php endif; ?>
                                    <strong><?= tien($dongGia['price']) ?></strong>
                                </li>
                            <?php endforeach; ?>
                        </ul>
                    <?php else: ?>
                        <p class="service-price-status">Chưa có giá đang áp dụng.</p>
                    <?php endif; ?>
                </article>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</section>
<div class="service-price-booking">
    <a href="<?= h(url('dat-lich', $laBangGiaLuuTru ? $bookingStay : $bookingGrooming)) ?>">
        <?= $laBangGiaLuuTru ? 'Đặt lịch Lưu trú' : 'Đặt lịch Spa &amp; Grooming' ?> <span aria-hidden="true">→</span>
    </a>
</div>
