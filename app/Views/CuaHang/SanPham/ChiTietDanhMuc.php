<?php
$p = $sanPham;
$image = $p['image'];
$variants = $bienTheSanPham === null ? null : array_map(static function (array $variant): array {
    $variant['image'] = anhDanhMuc($variant['image'] ?? null);
    return $variant;
}, $bienTheSanPham);
$pictures = array_values(array_unique(array_filter([$image, ...array_column($variants ?? [], 'image')])));
$image = $pictures[0] ?? null;
$data = ['product'=>$p['id'], 'variants'=>$variants, 'branches'=>$danhMucChiNhanh];
?>
<div class="container">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <a href="<?= h(url('san-pham')) ?>">Cửa hàng</a> / <?= h($p['name']) ?></div>
    <div class="detail catalog-detail<?= $image === null ? ' detail-without-photo' : '' ?>">
        <?php if ($image !== null): ?>
            <div class="detail-photo">
                <img id="product-gallery-main" src="<?= h($image) ?>" alt="<?= h($p['name']) ?>">
                <?php if (count($pictures) > 1): ?>
                    <div class="product-thumbnails" aria-label="Ảnh sản phẩm">
                        <?php foreach ($pictures as $i => $picture): ?>
                            <button type="button" data-gallery-src="<?= h($picture) ?>" aria-label="Xem ảnh <?= $i + 1 ?>" aria-pressed="<?= $i === 0 ? 'true' : 'false' ?>"><img src="<?= h($picture) ?>" alt=""></button>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </div>
        <?php endif; ?>
        <div>
            <div class="brand"><?= h($p['category']) ?></div>
            <h1><?= h($p['name']) ?></h1>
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
