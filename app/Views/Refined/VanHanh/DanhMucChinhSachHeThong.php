<?php
/** VT06 — Danh mục & chính sách (4 Tab: Dịch vụ | Loại phòng | Sản phẩm | Chính sách). */
$initialCatalogTab = $executiveCatalogTab ?? 'services';
$roomsUrl = $staffUrl('van-hanh-phong');
$roomPricesUrl = $staffUrl('van-hanh-gia-phong');
?>
<section id="vt06-catalog" class="vt06-page" data-initial-tab="<?= h($initialCatalogTab) ?>" data-rooms-url="<?= h($roomsUrl) ?>" data-prices-url="<?= h($roomPricesUrl) ?>" aria-label="Danh mục và chính sách">
    <div class="vt06-header">
        <h2>Danh mục &amp; chính sách</h2>
    </div>

    <div class="exec-tabs" role="tablist" aria-label="Phân mục danh mục và chính sách">
        <button type="button" role="tab" id="vt06-cat-tab-services" data-cat-tab="services" aria-selected="<?= $initialCatalogTab === 'services' ? 'true' : 'false' ?>">Dịch vụ</button>
        <button type="button" role="tab" id="vt06-cat-tab-room-types" data-cat-tab="room-types" aria-selected="<?= $initialCatalogTab === 'room-types' ? 'true' : 'false' ?>">Loại phòng</button>
        <button type="button" role="tab" id="vt06-cat-tab-products" data-cat-tab="products" aria-selected="<?= $initialCatalogTab === 'products' ? 'true' : 'false' ?>">Sản phẩm</button>
        <button type="button" role="tab" id="vt06-cat-tab-policies" data-cat-tab="policies" aria-selected="<?= $initialCatalogTab === 'policies' ? 'true' : 'false' ?>">Chính sách</button>
    </div>

    <!-- TAB 1: DỊCH VỤ -->
    <div id="vt06-cat-panel-services" role="tabpanel" aria-labelledby="vt06-cat-tab-services"<?= $initialCatalogTab !== 'services' ? ' hidden' : '' ?>>
        <div class="vt06-kpis" id="vt06-svc-kpis"></div>

        <div class="vt06-charts">
            <section class="vt06-chart" aria-labelledby="vt06-svc-left-title">
                <div class="vt06-section-head">
                    <h3 id="vt06-svc-left-title">Mức độ sử dụng dịch vụ</h3>
                </div>
                <div id="vt06-svc-left-plot" class="vt06-plot"></div>
            </section>
            <section class="vt06-chart" aria-labelledby="vt06-svc-right-title">
                <div class="vt06-section-head">
                    <h3 id="vt06-svc-right-title">Lượt sử dụng theo chi nhánh</h3>
                </div>
                <div id="vt06-svc-right-plot" class="vt06-plot"></div>
            </section>
        </div>

        <div class="vt06-section-head">
            <h3>Danh sách dịch vụ</h3>
            <div class="vt06-section-actions">
                <button type="button" class="vt06-btn" id="vt06-svc-cat-btn">Danh mục DV</button>
                <button type="button" class="vt06-btn" id="vt06-svc-add-btn">+ Thêm dịch vụ</button>
            </div>
        </div>

        <div class="vt06-toolbar">
            <div class="vt06-toolbar-left">
                <input type="search" id="vt06-svc-search" class="vt06-search" placeholder="Tìm tên, mã dịch vụ, danh mục…" aria-label="Tìm dịch vụ">
                <select id="vt06-svc-cat-filter" aria-label="Lọc danh mục dịch vụ"><option value="">Tất cả danh mục</option></select>
                <select id="vt06-svc-status-filter" aria-label="Lọc trạng thái dịch vụ">
                    <option value="">Tất cả trạng thái</option>
                    <option value="Hoạt Động">Hoạt động</option>
                    <option value="Ngừng Hoạt Động">Ngừng hoạt động</option>
                </select>
            </div>
        </div>

        <div class="vt06-table-wrap">
            <table class="vt06-table" id="vt06-svc-table">
                <thead>
                    <tr>
                        <th>Mã DV</th>
                        <th>Tên dịch vụ</th>
                        <th>Danh mục</th>
                        <th>Loại thú cưng</th>
                        <th class="num">Thời lượng</th>
                        <th class="num">Giá dịch vụ</th>
                        <th>Trạng thái</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    </div>

    <!-- TAB 2: LOẠI PHÒNG -->
    <div id="vt06-cat-panel-room-types" role="tabpanel" aria-labelledby="vt06-cat-tab-room-types"<?= $initialCatalogTab !== 'room-types' ? ' hidden' : '' ?>>
        <div class="vt06-kpis" id="vt06-rt-kpis"></div>

        <div class="vt06-charts">
            <section class="vt06-chart" aria-labelledby="vt06-rt-left-title">
                <div class="vt06-section-head">
                    <h3 id="vt06-rt-left-title">Cơ cấu phòng và nhu cầu</h3>
                </div>
                <div id="vt06-rt-left-plot" class="vt06-plot"></div>
            </section>
            <section class="vt06-chart" aria-labelledby="vt06-rt-right-title">
                <div class="vt06-section-head">
                    <h3 id="vt06-rt-right-title">Lượt lưu trú theo loại phòng</h3>
                </div>
                <div id="vt06-rt-right-plot" class="vt06-plot"></div>
            </section>
        </div>

        <div class="vt06-section-head">
            <h3>Danh sách loại phòng</h3>
            <div class="vt06-section-actions">
                <a class="vt06-btn" href="<?= h($roomsUrl) ?>">Quản lý phòng</a>
                <a class="vt06-btn" href="<?= h($roomPricesUrl) ?>">Bảng giá gói lưu trú</a>
            </div>
        </div>

        <div class="vt06-toolbar">
            <div class="vt06-toolbar-left">
                <input type="search" id="vt06-rt-search" class="vt06-search" placeholder="Tìm mã, tên loại phòng…" aria-label="Tìm loại phòng">
            </div>
            <button type="button" class="vt06-btn" id="vt06-rt-add-btn" style="height:36px">+ Thêm loại phòng</button>
        </div>

        <div class="vt06-table-wrap">
            <table class="vt06-table" id="vt06-rt-table">
                <thead>
                    <tr>
                        <th>Mã loại</th>
                        <th>Tên loại phòng</th>
                        <th>Tiếp nhận</th>
                        <th class="num">Sức chứa</th>
                        <th class="num">Cân nặng tối đa</th>
                        <th class="num">Số phòng</th>
                        <th class="num">Lượt lưu trú (tháng)</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    </div>

    <!-- TAB 3: SẢN PHẨM -->
    <div id="vt06-cat-panel-products" role="tabpanel" aria-labelledby="vt06-cat-tab-products"<?= $initialCatalogTab !== 'products' ? ' hidden' : '' ?>>
        <div class="vt06-kpis" id="vt06-prd-kpis"></div>

        <div class="vt06-charts">
            <section class="vt06-chart" aria-labelledby="vt06-prd-left-title">
                <div class="vt06-section-head">
                    <h3 id="vt06-prd-left-title">Kết quả theo nhóm hàng</h3>
                    <div class="vt06-section-actions" id="vt06-prd-cross-chip"></div>
                </div>
                <div id="vt06-prd-left-plot" class="vt06-plot"></div>
            </section>
            <section class="vt06-chart" aria-labelledby="vt06-prd-right-title">
                <div class="vt06-section-head">
                    <h3 id="vt06-prd-right-title">Sản phẩm bán chạy</h3>
                </div>
                <div id="vt06-prd-right-plot" class="vt06-plot"></div>
            </section>
        </div>

        <div class="vt06-section-head">
            <h3>Danh sách sản phẩm</h3>
            <div class="vt06-section-actions">
                <button type="button" class="vt06-btn" id="vt06-prd-cat-btn">Danh mục SP</button>
                <button type="button" class="vt06-btn" id="vt06-prd-add-btn">+ Thêm sản phẩm</button>
            </div>
        </div>

        <div class="vt06-toolbar">
            <div class="vt06-toolbar-left">
                <input type="search" id="vt06-prd-search" class="vt06-search" placeholder="Tìm mã, tên sản phẩm…" aria-label="Tìm sản phẩm">
                <select id="vt06-prd-cat-filter" aria-label="Lọc danh mục sản phẩm"><option value="">Tất cả danh mục</option></select>
                <select id="vt06-prd-type-filter" aria-label="Lọc loại sản phẩm">
                    <option value="">Tất cả loại SP</option>
                    <option value="Bán Hàng">Bán hàng</option>
                    <option value="Vật Tư">Vật tư</option>
                    <option value="Cả Hai">Cả hai</option>
                </select>
                <select id="vt06-prd-status-filter" aria-label="Lọc trạng thái sản phẩm">
                    <option value="">Tất cả trạng thái</option>
                    <option value="Hoạt Động">Hoạt động</option>
                    <option value="Ngừng Hoạt Động">Ngừng hoạt động</option>
                </select>
            </div>
        </div>

        <div class="vt06-table-wrap">
            <table class="vt06-table" id="vt06-prd-table">
                <thead>
                    <tr>
                        <th>Mã SP</th>
                        <th>Tên sản phẩm</th>
                        <th>Danh mục</th>
                        <th>Loại SP</th>
                        <th>ĐVT</th>
                        <th class="num">SL bán (tháng)</th>
                        <th class="num">Doanh thu (tháng)</th>
                        <th>Trạng thái</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    </div>

    <!-- TAB 4: CHÍNH SÁCH -->
    <div id="vt06-cat-panel-policies" role="tabpanel" aria-labelledby="vt06-cat-tab-policies"<?= $initialCatalogTab !== 'policies' ? ' hidden' : '' ?>>
        <div class="vt06-notice-line">
            <strong>Trạng thái lưu trữ:</strong> CSDL hiện chưa có bảng <code>Chinh_Sach</code>. Nội dung bên dưới là tài liệu tham chiếu nghiệp vụ hiện hành của hệ thống PawNest (chế độ chỉ đọc; chưa lưu chỉnh sửa xuống DB).
        </div>
        <div class="vt06-policy-grid">
            <aside class="vt06-policy-list" aria-label="Danh mục chính sách nội bộ">
                <input type="search" id="vt06-pol-search" class="vt06-search" style="width:100%;min-width:0" placeholder="Tìm chính sách, điều khoản…" aria-label="Tìm chính sách">
                <div class="vt06-policy-items" id="vt06-pol-items"></div>
            </aside>
            <article class="vt06-policy-doc" id="vt06-pol-doc"></article>
        </div>
    </div>

    <p class="exec-status" role="status" id="vt06-cat-status">Đang tải dữ liệu danh mục…</p>
</section>

<!-- Slide-over Glass Detail Panel -->
<aside id="vt06-cat-drawer" class="vt06-drawer" aria-labelledby="vt06-cat-drawer-title" hidden>
    <div class="vt06-drawer-head">
        <h2 id="vt06-cat-drawer-title">Chi tiết</h2>
        <button type="button" class="vt06-drawer-close" id="vt06-cat-drawer-close" aria-label="Đóng chi tiết">×</button>
    </div>
    <div class="vt06-drawer-body" id="vt06-cat-drawer-body"></div>
    <div class="vt06-drawer-foot" id="vt06-cat-drawer-foot"></div>
</aside>

<!-- Shared Modal for CRUD Forms (Service, Service Category, Room Type, Product, Product Category, SKU) -->
<dialog id="vt06-cat-modal" class="vt06-modal" aria-labelledby="vt06-cat-modal-title">
    <div class="vt06-modal-head">
        <h3 id="vt06-cat-modal-title">Cập nhật</h3>
        <button type="button" class="vt06-drawer-close" id="vt06-cat-modal-close" aria-label="Đóng">×</button>
    </div>
    <div class="vt06-modal-body" id="vt06-cat-modal-body"></div>
    <div class="vt06-modal-foot" id="vt06-cat-modal-foot"></div>
</dialog>
