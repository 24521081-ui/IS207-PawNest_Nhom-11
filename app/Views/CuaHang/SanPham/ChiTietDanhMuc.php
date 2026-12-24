<?php
$p = $sanPham;
$description = array_values(array_filter(array_map('trim', explode('•', $p['description'] ?? '')), 'strlen'));
$variants = array_map(static function (array $variant): array {
    $variant['image'] = anhDanhMuc($variant['image'] ?? null);
    return $variant;
}, $bienTheSanPham ?? []);
$baseImage = $p['image'] ?? $p['fallbackImage'];
$image = $variants[0]['image'] ?? $baseImage;
$pictures = array_values(array_unique(array_filter([$image, $baseImage, ...array_column($variants, 'image')])));
$data = ['product'=>$p['id'], 'name'=>$p['name'], 'baseImage'=>$baseImage, 'fallbackImage'=>$p['fallbackImage'],
    'variants'=>$variants, 'branches'=>$danhMucChiNhanh];
$imageAttribution = match ($p['fallbackImage']) {
    anh('cat-wet-commons.jpg') => ['Elleff Groom', 'https://commons.wikimedia.org/wiki/File:Cat_food2.jpg', '3.0', ' · thu nhỏ'],
    anh('khay-cat-minh-hoa.jpg') => ['ModProducts LLC', 'https://commons.wikimedia.org/wiki/File:Modkat_Cat_Litter_Box_White_by_Modko.jpg', '1.0', ''],
    anh('cat-ve-sinh-commons.jpg') => ['CambridgeBayWeather', 'https://commons.wikimedia.org/wiki/File:Fresh_cat_litter_close_up.JPG', '3.0', ' · thu nhỏ'],
    default => null,
};
$related = array_values(array_filter($danhMucSanPham ?? [], static fn(array $product): bool =>
    $product['id'] !== $p['id'] && $product['category'] === $p['category']));
?>
<div class="container">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <a href="<?= h(url('san-pham')) ?>">Cửa hàng</a> / <?= h($p['name']) ?></div>
    <div class="detail catalog-detail">
        <div class="detail-photo" data-product-gallery>
            <div class="catalog-main-photo">
                <img id="product-gallery-main" <?= $image !== null ? 'src="' . h($image) . '"' : 'hidden' ?> alt="<?= h($p['name']) ?>">
                <p data-gallery-empty<?= $image !== null ? ' hidden' : '' ?>>Chưa có ảnh sản phẩm.</p>
                <small class="product-photo-credit" data-gallery-credit<?= $image !== null && $image === $p['fallbackImage'] ? '' : ' hidden' ?>>Ảnh minh họa</small>
            </div>
            <?php if ($pictures): ?>
                <div class="product-thumbnails" aria-label="Ảnh sản phẩm">
                    <?php foreach ($pictures as $picture): ?>
                        <button type="button" data-gallery-src="<?= h($picture) ?>" aria-label="<?= $picture === $p['fallbackImage'] ? 'Xem ảnh minh họa' : 'Xem ảnh sản phẩm ' . ($picture === $image ? 'chính' : (array_search($picture, $pictures, true) + 1)) ?>" aria-pressed="<?= $picture === $image ? 'true' : 'false' ?>"><img src="<?= h($picture) ?>" alt=""></button>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
            <?php if ($imageAttribution): ?>
                <small class="hint">Ảnh minh họa của <a href="<?= h($imageAttribution[1]) ?>"><?= h($imageAttribution[0]) ?></a> · <a href="<?= h('https://creativecommons.org/licenses/by-sa/' . $imageAttribution[2] . '/') ?>">CC BY-SA <?= h($imageAttribution[2]) ?></a><?= h($imageAttribution[3]) ?></small>
            <?php endif; ?>
        </div>
        <div class="catalog-buy">
            <p class="catalog-category"><?= h($p['category']) ?></p>
            <h1><?= h($p['name']) ?></h1>
            <?php if ($description): ?>
                <p><?= h(array_shift($description)) ?></p>
                <?php if ($description): ?><ul><?php foreach ($description as $point): ?><li><?= h($point) ?></li><?php endforeach; ?></ul><?php endif; ?>
            <?php endif; ?>
            <?php if ($bienTheSanPham === null): ?>
                <p class="notice" role="status">Chưa tải được tồn kho theo chi nhánh. <a class="link" href="<?= h(urlChiTietSanPham($p)) ?>">Thử tải lại</a></p>
            <?php elseif (!$variants): ?>
                <p class="notice">Sản phẩm hiện chưa có phân loại đang bán.</p>
            <?php else: ?>
                <?php $muaNhanh = false; require __DIR__ . '/ChonMua.php'; ?>
                <script id="catalog-stock-data" type="application/json"><?= json_encode($data, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?></script>
                <noscript><p>Bật JavaScript để xem giá theo phân loại và tồn theo chi nhánh.</p></noscript>
            <?php endif; ?>
        </div>
    </div>
    <?php if ($related): ?>
        <section class="section" aria-labelledby="related-title">
            <h2 id="related-title">Sản phẩm cùng nhóm</h2>
            <div class="product-grid"><?php foreach (array_slice($related, 0, 4) as $relatedItem) theSanPham($relatedItem); ?></div>
        </section>
    <?php endif; ?>
</div>
