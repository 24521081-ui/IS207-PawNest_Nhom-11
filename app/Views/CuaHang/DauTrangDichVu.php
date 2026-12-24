<?php
$hienLuuTru = $trang === 'luu-tru';
$tieuDeDichVu = $hienLuuTru ? 'Lưu trú thú cưng' : 'Spa & Grooming';
$anhDichVu = $hienLuuTru ? 'banners/pawnest-stay-wood.png' : 'banners/pawnest-grooming-spa.jpg';
?>
<section class="pet-page-banner service-banner <?= $hienLuuTru ? 'service-banner-stay' : 'service-banner-spa' ?>" aria-labelledby="service-banner-title">
    <img class="service-banner-photo" src="tainguyen/images/<?= h($anhDichVu) ?>"
         width="<?= $hienLuuTru ? 2986 : 700 ?>" height="<?= $hienLuuTru ? 1280 : 240 ?>" alt="" fetchpriority="high">
    <div class="service-banner-paws" aria-hidden="true">
        <?php for ($i = 0; $i < 4; $i++): ?><span><?= icon('paw') ?></span><?php endfor; ?>
    </div>
    <div class="container service-banner-copy">
        <h1 id="service-banner-title"><?= h($tieuDeDichVu) ?></h1>
        <a class="service-banner-price-link" href="#<?= $hienLuuTru ? 'goi-luu-tru' : 'bang-gia-grooming' ?>">Xem bảng giá <span aria-hidden="true">↓</span></a>
    </div>
</section>
<div class="container service-page-nav">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <a href="<?= h(url('dich-vu')) ?>">Dịch vụ</a> / <span aria-current="page"><?= h($tieuDeDichVu) ?></span></div>
    <nav class="service-page-tabs" aria-label="Loại dịch vụ">
        <a href="<?= h(url('dich-vu', ['cn'=>$chiNhanhDanhMuc])) ?>"<?= $hienLuuTru ? '' : ' aria-current="page"' ?>>Spa &amp; Grooming</a>
        <a href="<?= h(url('luu-tru', ['cn'=>$chiNhanhDanhMuc])) ?>"<?= $hienLuuTru ? ' aria-current="page"' : '' ?>>Lưu trú</a>
    </nav>
</div>
