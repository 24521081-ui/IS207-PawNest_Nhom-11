<?php
/** VT06 — Hàng hóa & cung ứng (2 Tab: Tồn kho chi nhánh | Nhà cung cấp) + nút Yêu cầu trả hàng (TH01). */
$initialSupplyTab = $executiveSupplyTab ?? 'inventory';
$returnsUrl = $staffUrl('tong-quan-ly-tra-hang');
?>
<section id="vt06-supply" class="vt06-page" data-initial-tab="<?= h($initialSupplyTab) ?>" data-returns-url="<?= h($returnsUrl) ?>" aria-label="Hàng hóa và cung ứng">
    <div class="vt06-header">
        <h2>Hàng hóa &amp; cung ứng</h2>
        <div class="vt06-header-right">
            <a class="vt06-btn vt06-returns-btn" id="vt06-returns-link" href="<?= h($returnsUrl) ?>">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>
                <span>Yêu cầu trả hàng</span>
                <span class="vt06-badge-count" id="vt06-returns-count" hidden></span>
            </a>
        </div>
    </div>

    <div class="exec-tabs" role="tablist" aria-label="Phân mục hàng hóa và cung ứng">
        <button type="button" role="tab" id="vt06-sup-tab-inventory" data-sup-tab="inventory" aria-controls="vt06-sup-panel-inventory" aria-selected="<?= $initialSupplyTab === 'inventory' ? 'true' : 'false' ?>" tabindex="<?= $initialSupplyTab === 'inventory' ? '0' : '-1' ?>">Tồn kho chi nhánh</button>
        <button type="button" role="tab" id="vt06-sup-tab-suppliers" data-sup-tab="suppliers" aria-controls="vt06-sup-panel-suppliers" aria-selected="<?= $initialSupplyTab === 'suppliers' ? 'true' : 'false' ?>" tabindex="<?= $initialSupplyTab === 'suppliers' ? '0' : '-1' ?>">Nhà cung cấp</button>
    </div>

    <!-- TAB 1: TỒN KHO CHI NHÁNH -->
    <div id="vt06-sup-panel-inventory" role="tabpanel" aria-labelledby="vt06-sup-tab-inventory"<?= $initialSupplyTab !== 'inventory' ? ' hidden' : '' ?>>
        <div class="vt06-kpis" id="vt06-inv-kpis"></div>

        <section class="vt06-chart vt06-inv-chart" aria-labelledby="vt06-inv-chart-title">
            <div class="vt06-section-head">
                <h3 id="vt06-inv-chart-title">Phân bổ tồn kho</h3>
                <div class="vt06-section-actions">
                    <select id="vt06-inv-chart-mode" aria-label="Tiêu chí phân bổ tồn kho">
                        <option value="value">Giá trị tồn</option>
                        <option value="shortage">Thiếu hàng</option>
                    </select>
                </div>
            </div>
            <div id="vt06-inv-plot" class="vt06-plot"></div>
        </section>

        <section aria-labelledby="vt06-inv-table-title">
            <div class="vt06-section-head">
                <h3 id="vt06-inv-table-title">Tình trạng kho chi nhánh</h3>
            </div>
            <div class="vt06-table-wrap">
                <table class="vt06-table" id="vt06-inv-table">
                    <thead>
                        <tr>
                            <th>Chi nhánh</th>
                            <th class="num">Giá trị tồn</th>
                            <th class="num">An toàn</th>
                            <th class="num">Theo dõi</th>
                            <th class="num">Cần bổ sung</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                    <tfoot></tfoot>
                </table>
            </div>
        </section>
    </div>

    <!-- TAB 2: NHÀ CUNG CẤP (Master-Detail 32% / 68%) -->
    <div id="vt06-sup-panel-suppliers" role="tabpanel" aria-labelledby="vt06-sup-tab-suppliers"<?= $initialSupplyTab !== 'suppliers' ? ' hidden' : '' ?>>
        <div class="vt06-sup-layout">
            <aside class="vt06-sup-master" aria-label="Danh sách sản phẩm">
                <div class="vt06-sup-filters">
                    <input type="search" id="vt06-sup-search" class="vt06-search" placeholder="Tìm tên hoặc mã sản phẩm…" aria-label="Tìm sản phẩm">
                    <select id="vt06-sup-cat" aria-label="Lọc nhóm hàng">
                        <option value="">Tất cả nhóm hàng</option>
                    </select>
                </div>
                <div class="vt06-sup-list" id="vt06-sup-product-list" role="listbox" aria-label="Chọn sản phẩm"></div>
            </aside>

            <div class="vt06-sup-detail" id="vt06-sup-detail">
                <div class="vt06-sup-detail-empty">Chọn một sản phẩm bên trái để xem so sánh giá nhập và thông tin nhà cung cấp.</div>
            </div>
        </div>
    </div>

    <p class="exec-status" role="status" id="vt06-sup-status">Đang tải dữ liệu tồn kho và cung ứng…</p>
</section>

<!-- Slide-over Glass Detail Panel (Chi tiết kho chi nhánh) -->
<aside id="vt06-sup-drawer" class="vt06-drawer" aria-labelledby="vt06-sup-drawer-title" hidden>
    <header class="vt06-drawer-head">
        <h2 id="vt06-sup-drawer-title">Chi tiết kho chi nhánh</h2>
        <button type="button" class="vt06-drawer-close" id="vt06-sup-drawer-close" aria-label="Đóng bảng chi tiết">×</button>
    </header>
    <div class="vt06-drawer-body" id="vt06-sup-drawer-body"></div>
    <footer class="vt06-drawer-foot" id="vt06-sup-drawer-foot"></footer>
</aside>

<!-- Confirmation / Unsaved Changes Dialog -->
<dialog id="vt06-sup-modal" class="vt06-modal" aria-labelledby="vt06-sup-modal-title">
    <div class="vt06-modal-head">
        <h3 id="vt06-sup-modal-title">Xác nhận</h3>
        <button type="button" class="vt06-drawer-close" id="vt06-sup-modal-close" aria-label="Đóng hộp thoại">×</button>
    </div>
    <div class="vt06-modal-body" id="vt06-sup-modal-body"></div>
    <div class="vt06-modal-foot" id="vt06-sup-modal-foot"></div>
</dialog>
