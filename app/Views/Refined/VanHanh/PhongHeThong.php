<?php
/** VT06 — Quản lý phòng lưu trú (đồng bộ chuẩn trắng tối giản Danh mục & chính sách). */
$roomTypesUrl = $staffUrl('van-hanh-loai-phong');
$roomPricesUrl = $staffUrl('van-hanh-gia-phong');
?>
<section id="vt06-rooms" class="vt06-page" aria-label="Quản lý phòng lưu trú">
    <div class="vt06-header">
        <h2>Quản lý phòng</h2>
        <div class="vt06-header-right">
            <a class="vt06-btn" href="<?= h($roomTypesUrl) ?>">Loại phòng</a>
            <a class="vt06-btn" href="<?= h($roomPricesUrl) ?>">Giá lưu trú theo gói</a>
        </div>
    </div>

    <div class="vt06-kpis" id="vt06-rooms-kpis">
        <article><h3>Tổng số phòng</h3><div class="vt06-kpi-val">—</div></article>
        <article><h3>Sẵn sàng</h3><div class="vt06-kpi-val">—</div></article>
        <article><h3>Đang vệ sinh / Bảo trì</h3><div class="vt06-kpi-val">—</div></article>
        <article><h3>Ngừng hoạt động</h3><div class="vt06-kpi-val">—</div></article>
    </div>

    <div class="vt06-section-head">
        <h3>Danh sách phòng vật lý</h3>
        <div class="vt06-section-actions">
            <span id="vt06-rooms-count" class="vt06-range" style="margin:0"></span>
        </div>
    </div>

    <div class="vt06-toolbar">
        <div class="vt06-toolbar-left">
            <input type="search" id="vt06-rooms-search" class="vt06-search" placeholder="Tìm mã phòng, tên phòng, khu vực…" aria-label="Tìm phòng">
            <select id="vt06-rooms-branch-filter" aria-label="Lọc theo chi nhánh">
                <option value="">Tất cả chi nhánh</option>
            </select>
            <select id="vt06-rooms-type-filter" aria-label="Lọc theo loại phòng">
                <option value="">Tất cả loại phòng</option>
            </select>
            <select id="vt06-rooms-status-filter" aria-label="Lọc theo trạng thái">
                <option value="">Tất cả trạng thái</option>
                <option value="Sẵn Sàng">Sẵn Sàng</option>
                <option value="Đang Vệ Sinh">Đang Vệ Sinh</option>
                <option value="Bảo Trì">Bảo Trì</option>
                <option value="Ngừng Hoạt Động">Ngừng Hoạt Động</option>
            </select>
        </div>
        <div class="vt06-toolbar-right">
            <button type="button" class="vt06-btn" id="vt06-rooms-add-btn">+ Thêm phòng</button>
        </div>
    </div>

    <div class="vt06-table-wrap">
        <table class="vt06-table" id="vt06-rooms-table">
            <thead>
                <tr>
                    <th>Mã phòng</th>
                    <th>Tên phòng</th>
                    <th>Chi nhánh</th>
                    <th>Loại phòng</th>
                    <th>Khu vực</th>
                    <th>Trạng thái</th>
                    <th class="num">Thao tác</th>
                </tr>
            </thead>
            <tbody>
                <tr><td colspan="7">Đang tải danh sách phòng…</td></tr>
            </tbody>
        </table>
    </div>
</section>

<aside id="vt06-room-drawer" class="vt06-drawer" hidden aria-label="Chi tiết phòng lưu trú">
    <div class="vt06-drawer-head">
        <h2 id="vt06-room-drawer-title">Chi tiết phòng</h2>
        <button type="button" class="vt06-drawer-close" id="vt06-room-drawer-close" aria-label="Đóng">×</button>
    </div>
    <div class="vt06-drawer-body" id="vt06-room-drawer-body"></div>
    <div class="vt06-drawer-foot" id="vt06-room-drawer-foot"></div>
</aside>

<dialog id="vt06-room-modal" class="vt06-modal" aria-labelledby="vt06-room-modal-title">
    <form id="vt06-room-form" method="dialog" novalidate>
        <div class="vt06-modal-head">
            <h3 id="vt06-room-modal-title">Thêm phòng</h3>
            <button type="button" class="vt06-drawer-close" id="vt06-room-modal-close" aria-label="Đóng">×</button>
        </div>
        <div class="vt06-modal-body">
            <div class="vt06-form-grid">
                <label class="vt06-form-field">
                    Chi nhánh
                    <select name="Ma_CN" id="vt06-room-branch" required></select>
                </label>
                <label class="vt06-form-field">
                    Loại phòng
                    <select name="Ma_Loai_Phong" id="vt06-room-type" required></select>
                </label>
                <label class="vt06-form-field">
                    Tên phòng
                    <input type="text" name="Ten_Phong" id="vt06-room-name" required maxlength="100" placeholder="VD: Phòng VIP 01">
                </label>
                <label class="vt06-form-field">
                    Khu vực (tối đa 10 ký tự)
                    <input type="text" name="Khu_Vuc" id="vt06-room-zone" required maxlength="10" placeholder="VD: Khu A">
                </label>
            </div>
            <p class="vt06-form-error" id="vt06-room-form-error" role="alert"></p>
        </div>
        <div class="vt06-modal-foot">
            <button type="button" class="vt06-btn" id="vt06-room-modal-cancel">Hủy</button>
            <button type="submit" class="vt06-btn vt06-btn-primary" id="vt06-room-modal-save">Lưu phòng</button>
        </div>
    </form>
</dialog>
