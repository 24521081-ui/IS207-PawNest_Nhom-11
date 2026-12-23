<form class="catalog-purchase" data-catalog-purchase novalidate>
    <p class="price" data-purchase-price aria-live="polite"></p>
    <label class="field">Phân loại
        <select name="sku" required></select>
    </label>
    <label class="field">Chọn chi nhánh
        <select name="branch" aria-describedby="purchase-stock" required>
            <option value="">Chọn chi nhánh</option>
        </select>
    </label>
    <p class="purchase-stock hint" data-purchase-stock id="purchase-stock" aria-live="polite"></p>
    <button class="btn outline sm" type="button" data-purchase-retry hidden>Thử tải lại tồn kho</button>
    <?php if (!$muaNhanh): ?>
        <div class="quantity-control">
            <label for="purchase-quantity">Số lượng</label>
            <div>
                <button type="button" data-purchase-step="-1" aria-label="Giảm số lượng">−</button>
                <input id="purchase-quantity" name="quantity" type="number" inputmode="numeric" min="1" step="1" value="1" required>
                <button type="button" data-purchase-step="1" aria-label="Tăng số lượng">+</button>
            </div>
        </div>
    <?php endif; ?>
    <div class="button-row">
        <button class="btn" type="submit" disabled><?= icon('cart') ?> Thêm vào giỏ hàng</button>
        <?php if (!$muaNhanh): ?><button class="btn outline" type="button" data-buy-now disabled>Mua ngay</button><?php endif; ?>
    </div>
    <p class="error" role="status" data-purchase-status hidden></p>
</form>
