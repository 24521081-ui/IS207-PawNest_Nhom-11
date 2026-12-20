<div class="container customer-service">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / Grooming</div>
    <section class="customer-service-intro" aria-labelledby="grooming-title">
        <div>
            <h1 id="grooming-title"><?= $trang === 'chi-tiet-dich-vu' && count($danhMucDichVu ?? []) === 1 ? h($danhMucDichVu[0]['name']) : 'Spa &amp; Grooming' ?></h1>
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
<div class="service-price-table">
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
        <td><?php if ($trang === 'dich-vu'): ?><a class="link" href="<?= h(url('chi-tiet-dich-vu', ['id'=>$service['id'], 'cn'=>$chiNhanhDanhMuc])) ?>"><?= h($service['name']) ?></a><?php else: ?><b><?= h($service['name']) ?></b><?php endif; ?>
            <?php if ($service['description']): ?><p class="hint"><?= h($service['description']) ?></p><?php endif; ?>
            <?php if ($service['species']): ?><p class="hint"><?= h($service['species']) ?></p><?php endif; ?>
        </td>
        <td><?= h($service['minutes']) ?> phút</td>
        <td><?= tien($service['price']) ?></td>
    </tr>
<?php endforeach; ?>
</tbody>
</table>
</div>
<p class="hint">Chọn chi nhánh và thú cưng trong form đặt lịch để kiểm tra khung giờ phù hợp.</p>
<?php else: ?><p role="status">Chưa có dịch vụ để hiển thị cho lựa chọn này.</p><?php endif; ?>
</section>
<section class="section" aria-labelledby="grooming-media">
    <h2 id="grooming-media">Các thao tác chăm sóc</h2>
    <div class="service-media">
        <figure><img src="tainguyen/images/trang-chu/pawnest-ga1.webp" loading="lazy" alt="Lau khô lông chó bằng khăn"><figcaption>Lau khô sau khi tắm · Ảnh minh họa</figcaption></figure>
        <figure><img src="tainguyen/images/trang-chu/pawnest-ga2.webp" loading="lazy" alt="Chải bộ lông mèo"><figcaption>Chải lông cho mèo · Ảnh minh họa</figcaption></figure>
    </div>
</section>
</div>
