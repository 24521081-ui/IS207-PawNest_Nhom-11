<form class="catalog-purchase" data-catalog-purchase novalidate>
    <p class="price" data-purchase-price aria-live="polite"></p>
    <label class="field">Phân loại (SKU)
        <select name="sku" required></select>
    </label>
    <fieldset class="catalog-branches">
        <legend>Tồn khả dụng theo chi nhánh</legend>
        <div data-purchase-branches></div>
    </fieldset>
    <?php if (!$muaNhanh): ?>
        <label class="catalog-quantity field">Số lượng
            <input name="quantity" type="number" inputmode="numeric" min="1" step="1" value="1" required>
        </label>
    <?php endif; ?>
    <div class="button-row">
        <button class="btn" type="submit" disabled><?= icon('cart') ?> Thêm vào giỏ hàng</button>
        <?php if (!$muaNhanh): ?><button class="btn outline" type="button" data-buy-now disabled>Mua ngay</button><?php endif; ?>
    </div>
    <p class="error" role="status" data-purchase-status hidden></p>
</form>
