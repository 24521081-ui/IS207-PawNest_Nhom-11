<div class="container customer-service">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / Lưu trú</div>
    <section class="customer-service-intro" aria-labelledby="stay-title">
        <div>
            <h1 id="stay-title"><?= $trang === 'chi-tiet-luu-tru' && count($danhMucDichVu ?? []) === 1 ? h($danhMucDichVu[0]['name']) : 'Lưu trú thú cưng' ?></h1>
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
        <h3><?php if ($trang === 'luu-tru'): ?><a class="link" href="<?= h(url('chi-tiet-luu-tru', ['id'=>$room['id'], 'cn'=>$chiNhanhDanhMuc])) ?>"><?= h($room['name']) ?></a><?php else: ?><?= h($room['name']) ?><?php endif; ?></h3>
        <p>Tối đa <?= h($room['capacity']) ?> bé<?= $room['weight'] !== null ? ' · ' . h($room['weight']) . ' kg mỗi bé' : '' ?></p>
        <?php if ($room['species']): ?><p><?= h($room['species']) ?></p><?php endif; ?>
        <?php if ($room['description']): ?><p><?= h($room['description']) ?></p><?php endif; ?>
        <?php if ($room['packages']): ?>
            <div class="service-price-table"><table>
                <thead><tr><th scope="col">Gói</th><th scope="col">Thời lượng</th><th scope="col">Giá</th></tr></thead><tbody>
                <?php foreach ($room['packages'] as $package): ?>
                    <tr><td><?= h($package['name']) ?></td><td><?= h($package['hours']) ?> giờ</td><td><?= tien($package['price']) ?></td></tr>
                <?php endforeach; ?>
            </tbody></table></div>
        <?php else: ?>
            <p class="hint">Chưa có giá gói đang áp dụng.</p>
        <?php endif; ?>
    </div>
<?php endforeach; ?>
</div>
<?php if (!$danhMucDichVu): ?><p role="status">Chưa có loại phòng để hiển thị cho lựa chọn này.</p><?php endif; ?>
<?php if ($danhMucDichVu): ?><p class="hint">Để biết còn phòng hay không, chọn chi nhánh, thú cưng và thời gian nhận–trả trong form đặt lịch.</p><?php endif; ?>
</section>
<section class="section" aria-labelledby="stay-media">
    <h2 id="stay-media">Tham khảo không gian lưu trú</h2>
    <div class="service-media"><figure>
        <img src="tainguyen/images/trang-chu/phong-luu-tru-meo-stock.webp" loading="lazy" alt="Không gian lưu trú cho mèo có trụ leo và cửa sổ">
        <figcaption>Ảnh minh họa, cắt khung từ ảnh của <a href="https://commons.wikimedia.org/wiki/File:Inside_semi-communal_boarding_cattery.png">Kjellnz</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></figcaption>
    </figure></div>
</section>
</div>
