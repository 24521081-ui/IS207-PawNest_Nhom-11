<?php
$catalogTabs = $managementTabs['services'][1];
?>
<div id="branch-service-catalog" class="mg">
    <h1>Dịch vụ</h1>
    <nav class="mg-tabs" aria-label="Dịch vụ">
        <?php foreach ($catalogTabs as $key => $label): ?>
            <a href="<?= h($managementPages[$key]['url']) ?>"<?= $key === 'services' ? ' aria-current="page"' : '' ?>><?= h($label) ?></a>
        <?php endforeach; ?>
    </nav>
    <?php if ($adminPreview): ?>
        <p>Đăng nhập bằng tài khoản quản lý chi nhánh để xem danh sách dịch vụ.</p>
    <?php else: ?>
        <div class="catalog-controls mg-tools">
            <label>Tìm kiếm<input type="search" placeholder="Mã, tên hoặc danh mục"></label>
            <label>Trạng thái<select>
                <option value="">Tất cả trạng thái</option>
                <option value="available">Đang nhận đặt</option>
                <option value="hidden">Đã ẩn</option>
                <option value="unavailable">Tạm ngừng nhận đặt</option>
            </select></label>
        </div>
        <p class="catalog-count" role="status">Đang tải danh sách dịch vụ…</p>
        <p data-catalog-error role="alert" hidden></p>
        <button class="staff-button staff-button-light" type="button" data-catalog-retry hidden>Thử lại</button>
        <div class="service-table-wrap catalog-scroll" role="region" aria-label="Danh sách dịch vụ" tabindex="0" hidden>
            <table class="service-table">
                <thead><tr>
                    <th scope="col">Mã</th>
                    <th scope="col">Tên dịch vụ</th>
                    <th scope="col">Danh mục</th>
                    <th scope="col" class="catalog-price">Giá</th>
                    <th scope="col">Điều kiện áp dụng</th>
                    <th scope="col">Trạng thái</th>
                    <th scope="col">Thao tác</th>
                </tr></thead>
                <tbody></tbody>
            </table>
        </div>
        <noscript>Cần bật JavaScript để xem và cập nhật dịch vụ.</noscript>
    <?php endif; ?>
</div>
