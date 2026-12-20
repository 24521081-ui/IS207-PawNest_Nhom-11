<form class="button-row" method="get" action="index.php">
    <input type="hidden" name="trang" value="<?= h($catalogRoute) ?>">
    <label class="field">Chi nhánh
        <select name="cn">
            <option value="">Tất cả chi nhánh</option>
            <?php foreach ($danhMucChiNhanh as $key => $name): ?>
                <option value="<?= h($key) ?>"<?= $key === $chiNhanhDanhMuc ? ' selected' : '' ?>><?= h($name) ?></option>
            <?php endforeach; ?>
        </select>
    </label>
    <?php if ($catalogRoute === 'dich-vu'): ?>
        <label class="field">Loài
            <select name="loai-thu">
                <option value="">Tất cả</option>
                <option value="cho"<?= $loaiDichVu === 'Chó' ? ' selected' : '' ?>>Chó</option>
                <option value="meo"<?= $loaiDichVu === 'Mèo' ? ' selected' : '' ?>>Mèo</option>
            </select>
        </label>
    <?php endif; ?>
    <div><button class="btn outline sm" type="submit">Lọc <?= $catalogRoute === 'dich-vu' ? 'dịch vụ' : 'theo chi nhánh' ?></button></div>
</form>
<?php if ($danhMucDichVu === null): ?>
    <?php if (http_response_code() === 404): ?>
        <p class="notice" role="status">Chi nhánh này không có trong danh sách đang hoạt động. Hãy chọn chi nhánh khác.</p>
    <?php else: ?>
        <p class="notice" role="status">Chưa tải được danh mục. <a class="link" href="<?= h(url($catalogRoute, $chiNhanhDanhMuc === '' ? [] : ['cn'=>$chiNhanhDanhMuc])) ?>">Thử tải lại</a></p>
    <?php endif; ?>
<?php elseif (!$danhMucDichVu): ?>
    <p class="notice" role="status">Chưa có mục phù hợp với chi nhánh đã chọn.</p>
<?php endif; ?>
