<?php
$category = thamSo('nhom');
$type = thamSo('loai-sp');
$price = thamSo('price'); $sort = thamSo('sort', 'featured'); $query = trim(thamSo('q'));
$phanLoai = $phanLoaiDanhMuc;
$speciesProducts = array_filter($danhMucSanPham ?? [], static fn($p) =>
    $loaiDanhMuc === '' || in_array($phanLoai[$p['id']][0] ?? null, [$loaiDanhMuc, 'chung'], true));
$categories = array_unique(array_column($speciesProducts, 'category'));
$everydayTypes = ['Bát ăn / bình nước', 'Đệm nằm', 'Dụng cụ vệ sinh'];
$list = array_values(array_filter($speciesProducts, static function ($p) use ($category, $type, $price, $query, $phanLoai, $everydayTypes) {
    $productType = $phanLoai[$p['id']][1] ?? '';
    $matchesGroup = $category === 'Đồ dùng hằng ngày' ? in_array($productType, $everydayTypes, true) : $p['category'] === $category;
    return ($category === '' || $matchesGroup) && ($type === '' || $productType === $type)
        && ($price === '' || ($price === 'low' ? $p['price'] < 200000 : ($price === 'mid' ? $p['price'] >= 200000 && $p['price'] <= 400000 : $p['price'] > 400000)))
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
$catalogParams = $speciesParams + array_filter(['nhom'=>$category,'loai-sp'=>$type,'price'=>$price,'sort'=>$sort,'q'=>$query], static fn ($value) => $value !== '');
?>
<?php if ($loaiDanhMuc !== ''): ?>
<section class="pet-catalog-hero" aria-labelledby="catalog-title">
    <img class="pet-catalog-photo" src="tainguyen/images/banners/pawnest-christmas-catalog.jpg"
         width="1200" height="509" alt="" fetchpriority="high">
    <div class="container pet-catalog-copy">
        <div>
            <p class="pet-catalog-greeting" lang="en">Merry Christmas</p>
            <h1 id="catalog-title"><?= h('Đồ dùng ' . mb_strtolower($tenDanhMuc, 'UTF-8')) ?></h1>
            <nav class="pet-catalog-switch" aria-label="Danh mục thú cưng">
                <a href="<?= h(url('san-pham', ['thu-cung'=>'cho'])) ?>"<?= $loaiDanhMuc === 'cho' ? ' aria-current="page"' : '' ?>>Cho chó</a>
                <a href="<?= h(url('san-pham', ['thu-cung'=>'meo'])) ?>"<?= $loaiDanhMuc === 'meo' ? ' aria-current="page"' : '' ?>>Cho mèo</a>
            </nav>
        </div>
    </div>
</section>
<?php endif; ?>
<div class="container">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <?= h($loaiDanhMuc === '' ? 'Cửa hàng' : $tenDanhMuc) ?></div>
    <?php if ($loaiDanhMuc === ''): ?>
    <section class="catalog-banner" aria-labelledby="catalog-title">
        <div>
            <h1 id="catalog-title">Đồ dùng cho chó mèo</h1>
            <p>Tìm thức ăn, đồ chơi và đồ dùng hằng ngày cho thú cưng.</p>
            <nav aria-label="Danh mục thú cưng">
                <a href="<?= h(url('san-pham', ['thu-cung'=>'cho'])) ?>"<?= $loaiDanhMuc === 'cho' ? ' aria-current="page"' : '' ?>>Cho chó</a>
                <a href="<?= h(url('san-pham', ['thu-cung'=>'meo'])) ?>"<?= $loaiDanhMuc === 'meo' ? ' aria-current="page"' : '' ?>>Cho mèo</a>
            </nav>
        </div>
        <img src="tainguyen/images/trang-chu/pawnest-ga3.webp" alt="" fetchpriority="high">
    </section>
    <?php endif; ?>
    <?php if ($danhMucSanPham === null): ?>
        <p class="notice" role="status">Chưa tải được danh mục sản phẩm. <a class="link" href="<?= h(url('san-pham', $catalogParams)) ?>">Thử tải lại</a></p>
    <?php else: ?>
    <div class="catalog">
        <aside class="filters">
            <form id="product-filters" method="get" action="index.php">
                <input type="hidden" name="trang" value="san-pham">
                <?php if ($loaiDanhMuc !== ''): ?><input type="hidden" name="thu-cung" value="<?= h($loaiDanhMuc) ?>"><?php endif; ?>
                <?php if ($type !== ''): ?><input type="hidden" name="loai-sp" value="<?= h($type) ?>"><?php endif; ?>
                <details open><summary><b>Bộ lọc sản phẩm</b></summary>
                    <h3>Nhóm sản phẩm</h3>
                    <?php if ($category === 'Đồ dùng hằng ngày'): ?><label><input type="radio" name="nhom" value="<?= h($category) ?>" checked><?= h($category) ?></label><?php endif; ?>
                    <?php foreach ($categories as $name): ?><label><input type="radio" name="nhom" value="<?= h($name) ?>" <?= $category === $name ? 'checked' : '' ?>><?= h($name) ?></label><?php endforeach; ?>
                    <h3>Khoảng giá</h3><?php foreach (['low'=>'Dưới 200.000 ₫','mid'=>'200.000 – 400.000 ₫','high'=>'Trên 400.000 ₫'] as $value=>$name): ?><label><input type="radio" name="price" value="<?= $value ?>" <?= $price === $value ? 'checked' : '' ?>><?= h($name) ?></label><?php endforeach; ?>
                    <?php if ($query !== ''): ?><input type="hidden" name="q" value="<?= h($query) ?>"><?php endif; ?>
                    <input type="hidden" name="sort" value="<?= h($sort) ?>">
                    <a class="link" style="display:block;margin:20px 0" href="<?= h(url('san-pham', $speciesParams)) ?>">Xóa bộ lọc</a>
                    <noscript><button class="btn sm" type="submit">Áp dụng bộ lọc</button></noscript>
                </details>
            </form>
        </aside>
        <div>
            <div class="toolbar"><span><?= $totalProducts ?> sản phẩm</span><select class="sort" id="product-sort" aria-label="Sắp xếp"><?php foreach (['featured'=>'Nổi bật','asc'=>'Giá tăng dần','desc'=>'Giá giảm dần','name'=>'Tên A–Z'] as $value=>$name): ?><option value="<?= $value ?>" <?= $sort === $value ? 'selected' : '' ?>><?= h($name) ?></option><?php endforeach; ?></select></div>
            <?php if ($list): ?><div class="product-grid"><?php foreach ($list as $p) theSanPham($p, $bienTheGioHang[$p['id']] ?? []); ?></div>
            <?php else: ?><div class="empty"><img class="empty-cartoon" src="<?= h(anh('art/cat.svg')) ?>" alt=""><h3><?= h($loaiDanhMuc === '' ? 'Chưa tìm thấy món đồ phù hợp' : 'Chưa tìm thấy sản phẩm ' . mb_strtolower($tenDanhMuc, 'UTF-8')) ?></h3><p>Thử đổi hoặc xóa bộ lọc để khám phá thêm nhé.</p></div><?php endif; ?>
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
