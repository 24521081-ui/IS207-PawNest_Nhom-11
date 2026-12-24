<?php
$category = thamSo('nhom');
$type = thamSo('loai-sp');
$brand = thamSo('thuong-hieu');
$wetTypes = ['Pate / thức ăn ướt', 'Pate & Thức ăn ướt'];
$price = thamSo('price'); $sort = thamSo('sort', 'featured'); $query = trim(thamSo('q'));
$phanLoai = $phanLoaiDanhMuc;
$speciesProducts = array_filter($danhMucSanPham ?? [], static fn($p) =>
    $loaiDanhMuc === '' || in_array($phanLoai[$p['id']][0] ?? null, [$loaiDanhMuc, 'chung'], true));
$productTypes = $brands = [];
foreach ($speciesProducts as $product) {
    $meta = $phanLoai[$product['id']] ?? [];
    if (!empty($meta[1])) $productTypes[] = in_array($meta[1], $wetTypes, true) ? $wetTypes[1] : $meta[1];
    if (!empty($meta[2])) $brands[] = $meta[2];
}
$productTypes = array_unique($productTypes);
$brands = array_unique($brands);
sort($brands, SORT_NATURAL | SORT_FLAG_CASE);
$priceRanges = ['under-100'=>'Dưới 100.000 ₫', '100-300'=>'100.000 – 300.000 ₫', '300-500'=>'300.000 – 500.000 ₫', 'over-500'=>'Trên 500.000 ₫'];
$everydayTypes = ['Bát ăn / bình nước', 'Đệm nằm', 'Dụng cụ vệ sinh'];
$list = array_values(array_filter($speciesProducts, static function ($p) use ($category, $type, $brand, $price, $query, $phanLoai, $everydayTypes, $wetTypes) {
    $productType = $phanLoai[$p['id']][1] ?? '';
    $matchesGroup = $category === 'Đồ dùng hằng ngày' ? in_array($productType, $everydayTypes, true) : $p['category'] === $category;
    $matchesType = $type === '' || $productType === $type || (in_array($type, $wetTypes, true) && in_array($productType, $wetTypes, true));
    $min = (float) $p['price'];
    $matchesPrice = match ($price) {
        'under-100' => $min < 100000,
        '100-300' => $min >= 100000 && $min < 300000,
        '300-500' => $min >= 300000 && $min <= 500000,
        'over-500' => $min > 500000,
        'low' => $min < 200000,
        'mid' => $min >= 200000 && $min <= 400000,
        'high' => $min > 400000,
        default => true,
    };
    return ($category === '' || $matchesGroup) && $matchesType && $matchesPrice
        && ($brand === '' || ($phanLoai[$p['id']][2] ?? '') === $brand)
        && ($query === '' || mb_stripos($p['name'], $query, 0, 'UTF-8') !== false);
}));
if ($sort === 'asc') usort($list, fn($a,$b) => $a['price'] <=> $b['price']);
if ($sort === 'desc') usort($list, fn($a,$b) => $b['price'] <=> $a['price']);
if ($sort === 'name') {
    // Dùng Collator tiếng Việt khi PHP có intl; vẫn chạy được trên XAMPP chưa bật intl.
    if (class_exists('Collator')) { $collator = new Collator('vi_VN'); usort($list, fn($a,$b) => $collator->compare($a['name'],$b['name'])); }
    else usort($list, fn($a,$b) => strnatcasecmp($a['name'],$b['name']));
}
$totalProducts = count($list);
$pageCount = max(1, (int) ceil($totalProducts / 8));
$catalogPage = min($pageCount, max(1, (int) thamSo('page', '1')));
$list = array_slice($list, ($catalogPage - 1) * 8, 8);
$speciesParams = $loaiDanhMuc === '' ? [] : ['thu-cung'=>$loaiDanhMuc];
$catalogParams = $speciesParams + array_filter(['nhom'=>$category,'loai-sp'=>$type,'thuong-hieu'=>$brand,'price'=>$price,'sort'=>$sort,'q'=>$query], static fn ($value) => $value !== '');
?>
<section class="pet-catalog-hero" aria-labelledby="catalog-title">
    <img class="pet-catalog-photo" src="tainguyen/images/banners/pawnest-christmas-catalog.jpg"
         width="1200" height="509" alt="" fetchpriority="high">
    <div class="container pet-catalog-copy">
        <div>
            <p class="pet-catalog-greeting" lang="en">Merry Christmas</p>
            <h1 id="catalog-title"><?= h($loaiDanhMuc === '' ? 'Tất cả sản phẩm' : 'Đồ dùng ' . mb_strtolower($tenDanhMuc, 'UTF-8')) ?></h1>
            <nav class="pet-catalog-switch" aria-label="Danh mục thú cưng">
                <a href="<?= h(url('san-pham')) ?>"<?= $loaiDanhMuc === '' ? ' aria-current="page"' : '' ?>>Tất cả</a>
                <a href="<?= h(url('san-pham', ['thu-cung'=>'cho'])) ?>"<?= $loaiDanhMuc === 'cho' ? ' aria-current="page"' : '' ?>>Cho chó</a>
                <a href="<?= h(url('san-pham', ['thu-cung'=>'meo'])) ?>"<?= $loaiDanhMuc === 'meo' ? ' aria-current="page"' : '' ?>>Cho mèo</a>
            </nav>
        </div>
    </div>
</section>
<div class="container catalog-content">
        <div class="shop-paw-layer" aria-hidden="true">
            <span class="paw-watermark"><?= icon('paw') ?></span>
            <span class="paw-watermark"><?= icon('paw') ?></span>
        </div>
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <?= h($loaiDanhMuc === '' ? 'Cửa hàng' : $tenDanhMuc) ?></div>
    <?php if ($danhMucSanPham === null): ?>
        <p class="notice" role="status">Chưa tải được danh mục sản phẩm. <a class="link" href="<?= h(url('san-pham', $catalogParams)) ?>">Thử tải lại</a></p>
    <?php else: ?>
    <div class="catalog">
        <aside class="filters">
            <form id="product-filters" method="get" action="index.php">
                <input type="hidden" name="trang" value="san-pham">
                <?php if ($loaiDanhMuc !== ''): ?><input type="hidden" name="thu-cung" value="<?= h($loaiDanhMuc) ?>"><?php endif; ?>
                <?php if ($category !== ''): ?><input type="hidden" name="nhom" value="<?= h($category) ?>"><?php endif; ?>
                <details open><summary><b>Bộ lọc sản phẩm</b></summary>
                    <h3>Loại sản phẩm</h3>
                    <?php foreach ($productTypes as $productType): ?>
                        <label><input type="radio" name="loai-sp" value="<?= h($productType) ?>"<?= ($type === $productType || ($productType === $wetTypes[1] && $type === $wetTypes[0])) ? ' checked' : '' ?>><?= h($productType) ?></label>
                    <?php endforeach; ?>
                    <?php if ($brands): ?>
                        <h3><label for="catalog-brand">Thương hiệu</label></h3>
                        <select id="catalog-brand" name="thuong-hieu">
                            <option value="">Tất cả thương hiệu</option>
                            <?php foreach ($brands as $brandName): ?><option value="<?= h($brandName) ?>"<?= $brand === $brandName ? ' selected' : '' ?>><?= h($brandName) ?></option><?php endforeach; ?>
                        </select>
                    <?php endif; ?>
                    <h3>Khoảng giá</h3>
                    <?php foreach ($priceRanges as $value=>$name): ?><label><input type="radio" name="price" value="<?= $value ?>"<?= $price === $value ? ' checked' : '' ?>><?= h($name) ?></label><?php endforeach; ?>
                    <input type="hidden" name="sort" value="<?= h($sort) ?>">
                    <a class="link catalog-reset" href="<?= h(url('san-pham', $speciesParams + ($query !== '' ? ['q'=>$query] : []))) ?>">Xóa bộ lọc</a>
                    <noscript><button class="btn sm" type="submit">Áp dụng bộ lọc</button></noscript>
                </details>
            </form>
        </aside>
        <div class="catalog-results">
            <div class="catalog-search" role="search" aria-label="Tìm trong cửa hàng">
                <label for="catalog-search-input">Tìm sản phẩm</label>
                <div class="catalog-search-controls">
                    <input id="catalog-search-input" form="product-filters" type="search" name="q" value="<?= h($query) ?>" placeholder="Nhập tên sản phẩm">
                    <button class="btn" form="product-filters" type="submit">Tìm</button>
                    <?php if ($query !== ''): ?>
                        <a class="link" href="<?= h(url('san-pham', array_diff_key($catalogParams, ['q'=>true]))) ?>">Xóa tìm kiếm</a>
                    <?php endif; ?>
                </div>
            </div>
            <div class="toolbar"><span><?= $totalProducts ?> sản phẩm</span><select class="sort" id="product-sort" aria-label="Sắp xếp"><?php foreach (['featured'=>'Nổi bật','asc'=>'Giá tăng dần','desc'=>'Giá giảm dần','name'=>'Tên A–Z'] as $value=>$name): ?><option value="<?= $value ?>" <?= $sort === $value ? 'selected' : '' ?>><?= h($name) ?></option><?php endforeach; ?></select></div>
            <?php if ($list): ?><div class="product-grid"><?php foreach ($list as $p) theSanPham($p, $bienTheGioHang[$p['id']] ?? []); ?></div>
            <?php else: ?><div class="empty"><img class="empty-cartoon" src="<?= h(anh('art/cat.svg')) ?>" alt=""><h3><?= h($loaiDanhMuc === '' ? 'Chưa tìm thấy món đồ phù hợp' : 'Chưa tìm thấy sản phẩm ' . mb_strtolower($tenDanhMuc, 'UTF-8')) ?></h3><p>Thử từ khóa khác hoặc xóa bộ lọc.</p></div><?php endif; ?>
            <?php if ($pageCount > 1): ?>
                <div class="button-row catalog-pages" aria-label="Trang sản phẩm">
                    <?php for ($page = 1; $page <= $pageCount; $page++): ?>
                        <a class="btn sm<?= $page === $catalogPage ? '' : ' outline' ?>" href="<?= h(url('san-pham', $catalogParams + ['page'=>$page])) ?>"<?= $page === $catalogPage ? ' aria-current="page"' : '' ?>><?= $page ?></a>
                    <?php endfor; ?>
                </div>
            <?php endif; ?>
        </div>
    </div>
    <?php endif; ?>
</div>
