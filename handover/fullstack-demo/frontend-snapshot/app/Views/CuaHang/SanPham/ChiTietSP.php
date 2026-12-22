<?php $p = $sanPham; ?>
<div class="container">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <a href="<?= h(url('san-pham',['thu-cung'=>$p['species']==='cat'?'meo':'cho'])) ?>">Cửa hàng</a> / <?= h($p['name']) ?></div>
    <div class="detail">
        <div class="detail-photo"><img src="<?= h(anh($p['img'])) ?>" alt="<?= h($p['name']) ?>"></div>
        <div>
            <div class="brand"><?= h($p['brand']) ?></div><h1><?= h($p['name']) ?></h1><span class="pill">Dữ liệu mẫu</span>
            <div class="price"><?= tien($p['price']) ?></div>
            <p>Một lựa chọn <?= $p['group']==='Thức ăn'?'dinh dưỡng cho bữa ăn hằng ngày':'tiện dụng, dễ sử dụng và chăm chút từng chi tiết' ?> dành cho người bạn nhỏ. Sản phẩm minh họa trong bộ sưu tập PawNest.</p>
            <div id="product-stock" data-product-id="<?= (int) $p['id'] ?>">
                <label class="field">Phân loại (SKU)<select id="variant">
                    <option value="standard"><?= h($p['variant']) ?> · SKU mẫu <?= (int) $p['id'] ?>A</option>
                    <option value="preview">Phân loại xem trước · SKU mẫu <?= (int) $p['id'] ?>B</option>
                </select></label>
                <p id="stock-message" role="status">Đang tải tồn mẫu theo chi nhánh…</p>
                <div id="stock-branches" class="choice-grid"></div>
                <p id="stock-selection" class="hint" aria-live="polite">Chọn chi nhánh để tiếp tục.</p>
                <button id="stock-retry" class="btn outline sm" type="button" hidden>Thử tải lại</button>
            </div>
            <div class="row" style="justify-content:flex-start"><span>Số lượng</span><div class="qty"><button type="button" onclick="changeQuantity(-1)" aria-label="Giảm số lượng">−</button><span id="q">1</span><button type="button" onclick="changeQuantity(1)" aria-label="Tăng số lượng">+</button></div><span class="hint">Tối đa 20 sản phẩm / đơn demo</span></div>
            <div class="button-row" style="margin:25px 0"><button type="button" class="btn" data-stock-buy onclick="addCart(<?= $p['id'] ?>,quantity)" disabled><?= icon('cart') ?> Thêm vào giỏ</button><button type="button" class="btn outline" data-stock-buy onclick="buyProduct(<?= $p['id'] ?>)" disabled>Mua ngay</button></div>
            <p class="hint"><?= icon('truck') ?> Giao hàng nội thành TP.HCM · Phí mẫu 30.000 ₫<br>Giỏ demo chưa lưu chi nhánh. Ảnh, giá và số lượng tồn chỉ dùng để thử giao diện.</p>
        </div>
    </div>
    <section class="section"><h2>Sản phẩm liên quan</h2><div class="product-grid"><?php $related=array_slice(array_values(array_filter($products,fn($x) => $x['id']!==$p['id'] && ($x['species']===$p['species'] || $x['species']==='both'))),0,4); foreach ($related as $item) theSanPham($item); ?></div></section>
</div>
