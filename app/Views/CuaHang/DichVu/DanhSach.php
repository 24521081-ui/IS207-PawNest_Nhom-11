<?php
$groomingDetail = $trang === 'chi-tiet-dich-vu' && count($danhMucDichVu ?? []) === 1;
$service = $groomingDetail ? $danhMucDichVu[0] : null;
$bookingGrooming = ['dich-vu'=>'spa', 'cn'=>$chiNhanhDanhMuc] + ($service ? ['goi'=>$service['id']] : []);
$loaiDichVu = match (thamSo('loai-thu')) {
    'cho'=>'Chó',
    'meo'=>'Mèo',
    default=>'',
};
$serviceGroups = [];
foreach ($danhMucDichVu ?? [] as $item) {
    if (!$groomingDetail && $loaiDichVu !== '' && !in_array($item['species'], [$loaiDichVu, 'Cả Hai'], true)) continue;
    $serviceGroups[$item['group_name']][] = $item;
}
?>
<div class="container service-editorial">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <?php if ($service): ?><a href="<?= h(url('dich-vu')) ?>">Grooming</a> / <?= h($service['name']) ?><?php else: ?>Grooming<?php endif; ?></div>
    <section class="service-cover service-cover-grooming" aria-labelledby="grooming-title">
        <img src="tainguyen/images/trang-chu/pawnest-dv1.webp" width="1080" height="720" alt="Cắt tỉa lông cho chó Yorkshire" fetchpriority="high">
        <div>
            <h1 id="grooming-title"><?= h($service['name'] ?? 'Spa & Grooming') ?></h1>
            <p><?= h(($service['description'] ?? '') ?: 'Tắm, vệ sinh và cắt tỉa lông theo nhu cầu của từng bé. Bạn có thể xem thời lượng, giá và chọn chi nhánh trước khi đặt lịch.') ?></p>
            <a href="<?= h(url('dat-lich', $bookingGrooming)) ?>" class="btn">Đặt lịch Grooming <?= icon('arrow') ?></a>
            <?php if (!$service): ?><a class="service-cover-secondary" href="#bang-gia-grooming">Xem bảng giá</a><?php endif; ?>
        </div>
    </section>
    <p class="service-image-note">Ảnh minh họa thao tác chăm sóc</p>

    <section class="service-editorial-section service-rates" id="bang-gia-grooming" aria-labelledby="grooming-rate-title">
        <div>
            <h2 id="grooming-rate-title"><?= $service ? 'Thông tin dịch vụ' : 'Dịch vụ và bảng giá' ?></h2>
            <p>Xem từng dịch vụ theo tên, thời lượng và giá. Khung giờ được kiểm tra theo chi nhánh và thú cưng đã chọn.</p>
            <?php if (!$service): $catalogRoute = 'dich-vu'; require dirname(__DIR__) . '/LocChiNhanh.php'; endif; ?>
        </div>
        <?php if ($serviceGroups): ?>
        <div class="service-rate-groups">
            <?php foreach ($serviceGroups as $group => $items): ?>
                <section>
                    <h3><?= h($group) ?></h3>
                    <table class="service-price-grid"><thead><tr><th scope="col">Dịch vụ</th><th scope="col">Thời lượng</th><th scope="col">Giá / bé</th></tr></thead>
                        <tbody><?php foreach ($items as $item): ?>
                            <tr><td>
                                <?php if ($service): ?><strong><?= h($item['name']) ?></strong><?php else: ?><a class="link" href="<?= h(url('chi-tiet-dich-vu', ['id'=>$item['id'], 'cn'=>$chiNhanhDanhMuc])) ?>"><?= h($item['name']) ?></a><?php endif; ?>
                                <?php if ($item['description'] && !$service): ?><small><?= h($item['description']) ?></small><?php endif; ?>
                                <?php if ($item['species']): ?><small><?= h($item['species']) ?></small><?php endif; ?>
                            </td><td><?= h($item['minutes']) ?> phút</td><td><?= tien($item['price']) ?></td></tr>
                        <?php endforeach; ?></tbody>
                    </table>
                </section>
            <?php endforeach; ?>
        </div>
        <?php elseif ($danhMucDichVu && $loaiDichVu !== ''): ?>
            <p class="notice" role="status">Chưa tìm thấy dịch vụ phù hợp với loài đã chọn tại chi nhánh này.</p>
        <?php endif; ?>
    </section>

    <section class="service-editorial-section service-two-column" aria-labelledby="grooming-process">
        <div>
            <h2 id="grooming-process">Một buổi chăm sóc</h2>
            <ol class="service-steps">
                <li><strong>Chọn cách chăm sóc</strong><p>Xem bảng giá rồi chọn tắm, vệ sinh hoặc cắt tỉa theo nhu cầu.</p></li>
                <li><strong>Trao đổi khi bàn giao</strong><p>Mang ảnh kiểu tỉa bạn muốn và báo trước những vùng bé nhạy cảm.</p></li>
                <li><strong>Xem lại tiến độ</strong><p>Mở Lịch đặt trong tài khoản để theo dõi các cập nhật từ chi nhánh.</p></li>
            </ol>
        </div>
        <div class="service-media">
            <figure><img src="tainguyen/images/trang-chu/pawnest-ga1.webp" width="800" height="1000" loading="lazy" alt="Người chăm sóc lau khô lông chó bằng khăn"><figcaption>Lau khô sau khi tắm · Ảnh minh họa</figcaption></figure>
            <figure><img src="tainguyen/images/trang-chu/pawnest-ga2.webp" width="840" height="560" loading="lazy" alt="Một chú mèo đang được chải lông"><figcaption>Chải lông cho mèo · Ảnh minh họa</figcaption></figure>
        </div>
    </section>

    <section class="service-editorial-section service-faq" aria-labelledby="grooming-faq">
        <h2 id="grooming-faq">Trước khi đưa bé đến</h2>
        <details><summary>Làm sao biết chi nhánh còn giờ?</summary><p>Chọn thú cưng, chi nhánh và dịch vụ trong form đặt lịch để kiểm tra.</p></details>
        <details><summary>Có thể ghi chú kiểu tỉa mình muốn không?</summary><p>Chuẩn bị ảnh tham khảo và trao đổi với nhân viên khi bàn giao bé.</p></details>
        <a href="<?= h(url('dat-lich', $bookingGrooming)) ?>" class="btn">Đặt lịch Grooming <?= icon('arrow') ?></a>
    </section>
</div>
