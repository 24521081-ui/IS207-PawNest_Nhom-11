<?php
/** VT06 — Giá lưu trú theo gói (đồng bộ chuẩn trắng tối giản Danh mục & chính sách). */
$roomsUrl = $staffUrl('van-hanh-phong');
$roomTypesUrl = $staffUrl('van-hanh-loai-phong');
?>
<section id="vt06-room-prices" class="vt06-page" aria-label="Giá lưu trú theo gói">
    <div class="vt06-header">
        <h2>Giá lưu trú theo gói</h2>
        <div class="vt06-header-right">
            <a class="vt06-btn" href="<?= h($roomsUrl) ?>">Quản lý phòng</a>
            <a class="vt06-btn" href="<?= h($roomTypesUrl) ?>">Loại phòng</a>
        </div>
    </div>

    <div class="vt06-kpis" id="vt06-prices-kpis">
        <article><h3>Tổng số gói giá</h3><div class="vt06-kpi-val">—</div></article>
        <article><h3>Đang áp dụng</h3><div class="vt06-kpi-val">—</div></article>
        <article><h3>Ngừng áp dụng</h3><div class="vt06-kpi-val">—</div></article>
        <article><h3>Loại phòng đã có giá</h3><div class="vt06-kpi-val">—</div></article>
    </div>

    <div class="vt06-section-head">
        <h3>Bảng giá gói lưu trú</h3>
        <div class="vt06-section-actions">
            <span id="vt06-prices-count" class="vt06-range" style="margin:0"></span>
        </div>
    </div>

    <div class="vt06-toolbar">
        <div class="vt06-toolbar-left">
            <input type="search" id="vt06-prices-search" class="vt06-search" placeholder="Tìm mã bảng giá, tên gói, loại phòng…" aria-label="Tìm gói giá">
            <select id="vt06-prices-type-filter" aria-label="Lọc theo loại phòng">
                <option value="">Tất cả loại phòng</option>
            </select>
            <select id="vt06-prices-status-filter" aria-label="Lọc theo trạng thái">
                <option value="">Tất cả trạng thái</option>
                <option value="1">Đang áp dụng</option>
                <option value="0">Ngừng áp dụng</option>
            </select>
        </div>
        <div class="vt06-toolbar-right">
            <button type="button" class="vt06-btn" id="vt06-prices-add-btn">+ Thêm gói giá</button>
        </div>
    </div>

    <div class="vt06-table-wrap">
        <table class="vt06-table" id="vt06-prices-table">
            <thead>
                <tr>
                    <th>Mã bảng giá</th>
                    <th>Tên gói</th>
                    <th>Loại phòng</th>
                    <th class="num">Số giờ</th>
                    <th class="num">Đơn giá</th>
                    <th>Trạng thái</th>
                    <th class="num">Thao tác</th>
                </tr>
            </thead>
            <tbody>
                <tr><td colspan="7">Đang tải bảng giá lưu trú…</td></tr>
            </tbody>
        </table>
    </div>
</section>

<aside id="vt06-price-drawer" class="vt06-drawer" hidden aria-label="Chi tiết gói giá lưu trú">
    <div class="vt06-drawer-head">
        <h2 id="vt06-price-drawer-title">Chi tiết gói giá</h2>
        <button type="button" class="vt06-drawer-close" id="vt06-price-drawer-close" aria-label="Đóng">×</button>
    </div>
    <div class="vt06-drawer-body" id="vt06-price-drawer-body"></div>
    <div class="vt06-drawer-foot" id="vt06-price-drawer-foot"></div>
</aside>

<dialog id="vt06-price-modal" class="vt06-modal" aria-labelledby="vt06-price-modal-title">
    <form id="vt06-price-form" method="dialog" novalidate>
        <div class="vt06-modal-head">
            <h3 id="vt06-price-modal-title">Thêm gói giá</h3>
            <button type="button" class="vt06-drawer-close" id="vt06-price-modal-close" aria-label="Đóng">×</button>
        </div>
        <div class="vt06-modal-body">
            <div class="vt06-form-grid">
                <label class="vt06-form-field full">
                    Loại phòng
                    <select name="Ma_Loai_Phong" id="vt06-price-type" required></select>
                </label>
                <label class="vt06-form-field full">
                    Tên gói
                    <input type="text" name="Ten_Goi" id="vt06-price-name" required maxlength="100" placeholder="VD: Gói 24 giờ tiêu chuẩn">
                </label>
                <label class="vt06-form-field">
                    Số giờ
                    <select name="So_Gio" id="vt06-price-hours" required>
                        <option value="1">1 giờ</option>
                        <option value="24">24 giờ (1 ngày)</option>
                        <option value="72">72 giờ (3 ngày)</option>
                        <option value="168">168 giờ (7 ngày)</option>
                    </select>
                </label>
                <label class="vt06-form-field">
                    Đơn giá (₫)
                    <input type="number" name="Don_Gia" id="vt06-price-amount" required min="1" step="1000" placeholder="VD: 250000">
                </label>
            </div>
            <p class="vt06-form-error" id="vt06-price-form-error" role="alert"></p>
        </div>
        <div class="vt06-modal-foot">
            <button type="button" class="vt06-btn" id="vt06-price-modal-cancel">Hủy</button>
            <button type="submit" class="vt06-btn vt06-btn-primary" id="vt06-price-modal-save">Lưu gói giá</button>
        </div>
    </form>
</dialog>
