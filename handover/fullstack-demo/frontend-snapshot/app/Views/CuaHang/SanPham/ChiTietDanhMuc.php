<?php
$p = $sanPham;
$image = $p['image'];
$data = ['product'=>$p['id'], 'variants'=>$bienTheSanPham, 'branches'=>$danhMucChiNhanh];
?>
<div class="container">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <a href="<?= h(url('san-pham')) ?>">Cửa hàng</a> / <?= h($p['name']) ?></div>
    <div class="detail catalog-detail<?= $image === null ? ' detail-without-photo' : '' ?>">
        <?php if ($image !== null): ?>
            <div class="detail-photo">
                <img src="<?= h($image) ?>" alt="<?= h($p['illustrative'] ? 'Ảnh minh họa ' . $p['name'] : $p['name']) ?>">
            </div>
        <?php endif; ?>
        <div>
            <div class="brand"><?= h($p['category']) ?></div>
            <h1><?= h($p['name']) ?></h1>
            <?php if ($p['illustrative'] && $image === 'tainguyen/images/products/cat-ve-sinh-commons.jpg'): ?>
                <p class="hint">Ảnh của <a class="link" href="https://commons.wikimedia.org/wiki/File:Fresh_cat_litter_close_up.JPG">CambridgeBayWeather</a> · <a class="link" href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></p>
            <?php endif; ?>
            <?php if ($p['description']): ?><p><?= h($p['description']) ?></p><?php endif; ?>
            <?php if ($bienTheSanPham === null): ?>
                <p class="notice" role="status">Chưa tải được tồn kho theo chi nhánh. <a class="link" href="<?= h(url('chi-tiet-san-pham', ['id'=>$p['id']])) ?>">Thử tải lại</a></p>
            <?php elseif (!$bienTheSanPham): ?>
                <p class="notice">Sản phẩm hiện chưa có phân loại đang bán.</p>
            <?php else: ?>
                <?php $muaNhanh = false; require __DIR__ . '/ChonMua.php'; ?>
                <script id="catalog-stock-data" type="application/json"><?= json_encode($data, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?></script>
                <noscript><p>Bật JavaScript để xem giá theo SKU và tồn theo chi nhánh.</p></noscript>
            <?php endif; ?>
        </div>
    </div>
</div>
