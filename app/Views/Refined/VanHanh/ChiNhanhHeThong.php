<?php
/** VT06 — Mạng lưới chi nhánh (2 Tab: Hiệu quả hoạt động & Thông tin chi nhánh). */
$branchPeriod = thamSo('period') ?: 'month';
if (!in_array($branchPeriod, ['today', 'last7', 'month', 'previousMonth', 'quarter', 'year'], true)) {
    $branchPeriod = 'month';
}
$branchTab = thamSo('tab') === 'info' ? 'info' : 'performance';
?>
<section id="vt06-branches" class="vt06-page" data-initial-tab="<?= h($branchTab) ?>" data-initial-period="<?= h($branchPeriod) ?>" aria-label="Mạng lưới chi nhánh">
    <div class="vt06-header">
        <h2>Mạng lưới chi nhánh</h2>
        <div class="vt06-header-right" id="vt06-br-period-wrap">
            <label>
                <span class="exec-sr">Kỳ phân tích</span>
                <select id="vt06-br-period" aria-label="Kỳ phân tích">
                    <option value="today"<?= $branchPeriod === 'today' ? ' selected' : '' ?>>Hôm nay</option>
                    <option value="last7"<?= $branchPeriod === 'last7' ? ' selected' : '' ?>>7 ngày qua</option>
                    <option value="month"<?= $branchPeriod === 'month' ? ' selected' : '' ?>>Tháng này</option>
                    <option value="previousMonth"<?= $branchPeriod === 'previousMonth' ? ' selected' : '' ?>>Tháng trước</option>
                    <option value="quarter"<?= $branchPeriod === 'quarter' ? ' selected' : '' ?>>Quý này</option>
                    <option value="year"<?= $branchPeriod === 'year' ? ' selected' : '' ?>>Năm nay</option>
                </select>
            </label>
        </div>
    </div>
    <p class="vt06-range" id="vt06-br-range"></p>

    <div class="exec-tabs" role="tablist" aria-label="Phân mục mạng lưới chi nhánh">
        <button type="button" role="tab" id="vt06-br-tab-performance" data-br-tab="performance" aria-selected="<?= $branchTab === 'performance' ? 'true' : 'false' ?>">Hiệu quả hoạt động</button>
        <button type="button" role="tab" id="vt06-br-tab-info" data-br-tab="info" aria-selected="<?= $branchTab === 'info' ? 'true' : 'false' ?>">Thông tin chi nhánh</button>
    </div>

    <!-- Tab 1: Hiệu quả hoạt động -->
    <div id="vt06-br-panel-performance" role="tabpanel" aria-labelledby="vt06-br-tab-performance"<?= $branchTab !== 'performance' ? ' hidden' : '' ?>>
        <div class="vt06-kpis" id="vt06-br-perf-kpis"></div>

        <div class="vt06-charts">
            <section class="vt06-chart" aria-labelledby="vt06-br-left-title">
                <div class="vt06-section-head">
                    <h3 id="vt06-br-left-title">Kết quả kinh doanh</h3>
                    <div class="vt06-section-actions">
                        <select id="vt06-br-left-mode" aria-label="Chế độ biểu đồ kết quả kinh doanh">
                            <option value="profit">Lợi nhuận</option>
                            <option value="compare">Đối chiếu kỳ</option>
                        </select>
                    </div>
                </div>
                <div id="vt06-br-left-plot" class="vt06-plot"></div>
            </section>

            <section class="vt06-chart" aria-labelledby="vt06-br-right-title">
                <div class="vt06-section-head">
                    <h3 id="vt06-br-right-title">Kết quả phục vụ</h3>
                    <div class="vt06-section-actions">
                        <select id="vt06-br-right-mode" aria-label="Chế độ biểu đồ kết quả phục vụ">
                            <option value="pets">Thú cưng</option>
                            <option value="orders">Đơn hàng</option>
                        </select>
                    </div>
                </div>
                <div id="vt06-br-right-plot" class="vt06-plot"></div>
            </section>
        </div>

        <section aria-labelledby="vt06-br-perf-table-title">
            <div class="vt06-section-head">
                <h3 id="vt06-br-perf-table-title">Kết quả hoạt động chi nhánh</h3>
            </div>
            <div class="vt06-table-wrap">
                <table class="vt06-table" id="vt06-br-perf-table">
                    <thead></thead>
                    <tbody></tbody>
                    <tfoot></tfoot>
                </table>
            </div>
        </section>
    </div>

    <!-- Tab 2: Thông tin chi nhánh -->
    <div id="vt06-br-panel-info" role="tabpanel" aria-labelledby="vt06-br-tab-info"<?= $branchTab !== 'info' ? ' hidden' : '' ?>>
        <div class="vt06-kpis" id="vt06-br-info-kpis"></div>

        <div class="vt06-toolbar">
            <div class="vt06-toolbar-left">
                <input type="search" id="vt06-br-search" class="vt06-search" placeholder="Tìm mã, tên, địa chỉ, SĐT chi nhánh…" aria-label="Tìm chi nhánh">
                <select id="vt06-br-status-filter" aria-label="Lọc trạng thái chi nhánh">
                    <option value="">Tất cả trạng thái</option>
                    <option value="Hoạt Động">Hoạt động</option>
                    <option value="Ngừng Hoạt Động">Ngừng hoạt động</option>
                </select>
            </div>
            <div class="vt06-toolbar-right">
                <button type="button" class="vt06-btn" id="vt06-br-add">+ Thêm chi nhánh</button>
            </div>
        </div>

        <div class="vt06-table-wrap">
            <table class="vt06-table" id="vt06-br-info-table">
                <thead>
                    <tr>
                        <th>Mã CN</th>
                        <th>Tên chi nhánh</th>
                        <th>Địa chỉ</th>
                        <th>Quản lý</th>
                        <th>Liên hệ</th>
                        <th class="num">Phòng lưu trú</th>
                        <th>Trạng thái</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    </div>

    <p class="exec-status" role="status" id="vt06-br-status">Đang tải dữ liệu mạng lưới chi nhánh…</p>
</section>

<!-- Slide-over Glass Detail Panel -->
<aside id="vt06-br-drawer" class="vt06-drawer" aria-labelledby="vt06-br-drawer-title" hidden>
    <div class="vt06-drawer-head">
        <h2 id="vt06-br-drawer-title">Chi tiết chi nhánh</h2>
        <button type="button" class="vt06-drawer-close" id="vt06-br-drawer-close" aria-label="Đóng chi tiết">×</button>
    </div>
    <div class="vt06-drawer-body" id="vt06-br-drawer-body"></div>
    <div class="vt06-drawer-foot" id="vt06-br-drawer-foot"></div>
</aside>

<!-- Modal Thêm / Sửa Chi nhánh -->
<dialog id="vt06-br-modal" class="vt06-modal" aria-labelledby="vt06-br-modal-title">
    <form id="vt06-br-form" method="dialog">
        <div class="vt06-modal-head">
            <h3 id="vt06-br-modal-title">Thêm chi nhánh</h3>
            <button type="button" class="vt06-drawer-close" id="vt06-br-modal-close" aria-label="Đóng">×</button>
        </div>
        <div class="vt06-modal-body">
            <div class="vt06-form-grid">
                <label class="vt06-form-field full">Tên chi nhánh *<input type="text" name="Ten_CN" maxlength="96" required></label>
                <label class="vt06-form-field full">Địa chỉ cụ thể (số nhà, tên đường) *<input type="text" name="Dia_Chi" maxlength="255" required></label>
                <label class="vt06-form-field">Tỉnh / Thành phố *<input type="text" name="Tinh_Thanh" maxlength="100" required></label>
                <label class="vt06-form-field">Phường / Xã *<input type="text" name="Phuong_Xa" maxlength="100" required></label>
                <label class="vt06-form-field">Số điện thoại (10 số) *<input type="tel" name="SDT" pattern="0[0-9]{9}" maxlength="20" required></label>
                <label class="vt06-form-field">Email *<input type="email" name="Email" maxlength="254" required></label>
            </div>
            <p class="vt06-form-error" id="vt06-br-form-error" role="alert"></p>
        </div>
        <div class="vt06-modal-foot">
            <button type="button" class="vt06-btn" id="vt06-br-modal-cancel">Hủy</button>
            <button type="submit" class="vt06-btn vt06-btn-primary" id="vt06-br-modal-save">Lưu thông tin</button>
        </div>
    </form>
</dialog>
