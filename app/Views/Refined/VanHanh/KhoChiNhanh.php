<?php
/** VT05 (QLCN) — Quản lý Kho hàng chi nhánh (?trang=branch-kho) nối trực tiếp public/api/kho.php & public/api/nhan-vien.php */
$initialWarehouseTab = ($trang === 'branch-approvals' || thamSo('tab') === 'documents')
    ? 'documents'
    : (thamSo('tab') === 'movements' ? 'movements' : 'inventory');
$ordersUrl = $staffUrl(empty($adminPreview) ? 'quan-ly-don-mua' : 'branch-orders');
?>
<section id="vt05-warehouse-app" class="qlcn-page" data-initial-tab="<?= h($initialWarehouseTab) ?>" data-orders-url="<?= h($ordersUrl) ?>" aria-label="Quản lý kho hàng chi nhánh">
    <!-- Thanh Tab gạch chân navy -->
    <div class="qlcn-tabs" role="tablist" aria-label="Phân mục kho hàng">
        <button type="button" role="tab" class="qlcn-tab" id="vt05-wh-tab-inventory" data-wh-tab="inventory" aria-controls="vt05-wh-panel-inventory" aria-selected="<?= $initialWarehouseTab === 'inventory' ? 'true' : 'false' ?>">
            <span>Tồn kho</span>
        </button>
        <button type="button" role="tab" class="qlcn-tab" id="vt05-wh-tab-documents" data-wh-tab="documents" aria-controls="vt05-wh-panel-documents" aria-selected="<?= $initialWarehouseTab === 'documents' ? 'true' : 'false' ?>">
            <span>Phiếu kho</span>
            <span class="qlcn-tab-badge" id="vt05-wh-pending-badge" hidden>0</span>
        </button>
        <button type="button" role="tab" class="qlcn-tab" id="vt05-wh-tab-movements" data-wh-tab="movements" aria-controls="vt05-wh-panel-movements" aria-selected="<?= $initialWarehouseTab === 'movements' ? 'true' : 'false' ?>">
            <span>Biến động &amp; khác</span>
        </button>
    </div>

    <!-- TAB 1: TỒN KHO -->
    <div id="vt05-wh-panel-inventory" role="tabpanel" aria-labelledby="vt05-wh-tab-inventory"<?= $initialWarehouseTab !== 'inventory' ? ' hidden' : '' ?>>
        <div class="qlcn-section-head">
            <h2>Tổng quan tồn kho</h2>
            <div class="qlcn-section-right">
                <span class="qlcn-updated" id="vt05-inv-updated"></span>
            </div>
        </div>
        <div class="qlcn-kpis" id="vt05-inv-kpis" role="group" aria-label="Chỉ số tồn kho"></div>

        <div class="qlcn-section-head">
            <h3>Danh sách mặt hàng tồn kho</h3>
        </div>
        <div class="qlcn-toolbar">
            <div class="qlcn-toolbar-left">
                <input type="search" id="vt05-inv-search" class="qlcn-search" placeholder="Tìm sản phẩm, phân loại, mã SKU..." aria-label="Tìm sản phẩm hoặc mã SKU">
                <select id="vt05-inv-cat" aria-label="Lọc danh mục sản phẩm">
                    <option value="">Tất cả danh mục</option>
                </select>
                <select id="vt05-inv-state" aria-label="Lọc tình trạng tồn kho">
                    <option value="">Tất cả tình trạng</option>
                    <option value="SAFE">An toàn</option>
                    <option value="WATCH">Cần theo dõi</option>
                    <option value="NEED_REPLENISHMENT">Cần bổ sung</option>
                    <option value="OUT">Hết khả dụng</option>
                </select>
            </div>
            <div class="qlcn-toolbar-right">
                <button type="button" class="qlcn-btn" id="vt05-inv-reset" hidden>Xóa lọc</button>
            </div>
        </div>

        <div class="qlcn-table-wrap">
            <table class="qlcn-table" aria-label="Bảng tồn kho chi nhánh">
                <thead>
                    <tr>
                        <th style="width:34%">Sản phẩm</th>
                        <th class="num" style="width:13%">Tồn thực tế</th>
                        <th class="num" style="width:12%">Giữ chỗ</th>
                        <th class="num" style="width:13%">Khả dụng</th>
                        <th class="num" style="width:12%">Định mức</th>
                        <th style="width:16%">Tình trạng</th>
                    </tr>
                </thead>
                <tbody id="vt05-inv-tbody"></tbody>
            </table>
            <div id="vt05-inv-empty" class="qlcn-empty" role="status">Đang tải dữ liệu tồn kho…</div>
        </div>
        <div class="qlcn-pagination" id="vt05-inv-pagination" hidden></div>
    </div>

    <!-- TAB 2: PHIẾU KHO -->
    <div id="vt05-wh-panel-documents" role="tabpanel" aria-labelledby="vt05-wh-tab-documents"<?= $initialWarehouseTab !== 'documents' ? ' hidden' : '' ?>>
        <div class="qlcn-section-head">
            <h2>Tổng quan phiếu kho</h2>
            <div class="qlcn-section-right">
                <select id="vt05-doc-period" aria-label="Chọn kỳ thống kê phiếu kho">
                    <option value="today">Hôm nay</option>
                    <option value="last7">7 ngày qua</option>
                    <option value="month">Tháng này</option>
                    <option value="all" selected>Tất cả</option>
                </select>
            </div>
        </div>
        <div class="qlcn-kpis" id="vt05-doc-kpis" role="group" aria-label="Chỉ số phiếu kho"></div>

        <div class="qlcn-section-head">
            <h3>Danh sách phiếu kho</h3>
            <div class="qlcn-section-right" id="vt05-doc-create-group" hidden>
                <button type="button" class="qlcn-btn" data-create-slip="nhap-kho">+ Nhập kho</button>
                <button type="button" class="qlcn-btn" data-create-slip="kiem-ke">+ Kiểm kê</button>
                <button type="button" class="qlcn-btn" data-create-slip="hao-hut">+ Hao hụt</button>
            </div>
        </div>
        <div class="qlcn-toolbar">
            <div class="qlcn-toolbar-left">
                <input type="search" id="vt05-doc-search" class="qlcn-search" placeholder="Tìm mã phiếu, người lập, ghi chú..." aria-label="Tìm phiếu kho">
                <select id="vt05-doc-type" aria-label="Lọc loại phiếu kho">
                    <option value="">Tất cả loại phiếu</option>
                    <option value="nhap-kho">Nhập kho</option>
                    <option value="kiem-ke">Kiểm kê</option>
                    <option value="hao-hut">Hao hụt</option>
                </select>
                <select id="vt05-doc-status" aria-label="Lọc trạng thái phiếu kho">
                    <option value="">Tất cả trạng thái</option>
                    <option value="pending">Chờ duyệt</option>
                    <option value="approved">Đã duyệt</option>
                    <option value="rejected">Từ chối / Đã hủy</option>
                </select>
            </div>
            <div class="qlcn-toolbar-right">
                <button type="button" class="qlcn-btn" id="vt05-doc-reset" hidden>Xóa lọc</button>
            </div>
        </div>

        <div class="qlcn-table-wrap">
            <table class="qlcn-table" aria-label="Bảng phiếu kho chi nhánh">
                <thead>
                    <tr>
                        <th style="width:18%">Mã phiếu</th>
                        <th style="width:15%">Loại phiếu</th>
                        <th style="width:22%">Người lập</th>
                        <th style="width:17%">Ngày lập</th>
                        <th class="num" style="width:11%">Mặt hàng</th>
                        <th style="width:17%">Trạng thái</th>
                    </tr>
                </thead>
                <tbody id="vt05-doc-tbody"></tbody>
            </table>
            <div id="vt05-doc-empty" class="qlcn-empty" role="status">Đang tải danh sách phiếu kho…</div>
        </div>
        <div class="qlcn-pagination" id="vt05-doc-pagination" hidden></div>
    </div>

    <!-- TAB 3: BIẾN ĐỘNG & KHÁC -->
    <div id="vt05-wh-panel-movements" role="tabpanel" aria-labelledby="vt05-wh-tab-movements"<?= $initialWarehouseTab !== 'movements' ? ' hidden' : '' ?>>
        <div class="qlcn-section-head">
            <h2>Biến động kho &amp; bàn giao đơn</h2>
            <div class="qlcn-section-right">
                <div class="qlcn-subswitch" role="group" aria-label="Chọn phân mục biến động hoặc bàn giao">
                    <button type="button" data-other-mode="bien-dong" aria-pressed="true">Lịch sử biến động</button>
                    <button type="button" data-other-mode="xuat-hang" aria-pressed="false">Chuẩn bị &amp; bàn giao đơn</button>
                </div>
            </div>
        </div>

        <!-- Sub-mode A: Lịch sử biến động -->
        <div id="vt05-other-movements">
            <div class="qlcn-toolbar qlcn-mov-toolbar">
                <div class="qlcn-toolbar-left">
                    <input type="search" id="vt05-mov-search" class="qlcn-search" placeholder="Tìm sản phẩm, SKU, chứng từ..." aria-label="Tìm sản phẩm, SKU, chứng từ">
                </div>
                <div class="qlcn-toolbar-right">
                    <select id="vt05-mov-period" aria-label="Chọn kỳ thời gian">
                        <option value="today">Hôm nay</option>
                        <option value="last7">7 ngày qua</option>
                        <option value="month">Tháng này</option>
                        <option value="all" selected>Tất cả</option>
                    </select>
                    <select id="vt05-mov-type" aria-label="Lọc theo nghiệp vụ">
                        <option value="">Tất cả nghiệp vụ</option>
                        <option value="POS_OUT">Bán tại quầy</option>
                        <option value="ORDER_HOLD">Giữ tồn</option>
                        <option value="ORDER_RELEASE">Nhả tồn</option>
                        <option value="ORDER_OUT">Xuất bán đơn</option>
                        <option value="RECEIPT">Nhập kho</option>
                        <option value="AUDIT">Điều chỉnh kiểm kê</option>
                        <option value="WASTE">Hao hụt / Thất thoát</option>
                        <option value="GROOMING_OUT">Tiêu hao Grooming</option>
                        <option value="RETURN_IN">Nhập hàng trả</option>
                    </select>
                    <button type="button" class="qlcn-btn" id="vt05-mov-reset" hidden>Xóa lọc</button>
                </div>
            </div>
            <div class="qlcn-table-wrap">
                <table class="qlcn-table qlcn-mov-table" aria-label="Bảng lịch sử biến động tồn kho">
                    <thead>
                        <tr>
                            <th style="width:13%">
                                <button type="button" class="qlcn-sort-btn" id="vt05-mov-sort" aria-label="Sắp xếp theo thời gian">
                                    <span>Thời gian</span>
                                    <span id="vt05-mov-sort-icon" aria-hidden="true">↕</span>
                                </button>
                            </th>
                            <th style="width:27%">Sản phẩm</th>
                            <th style="width:17%">Nghiệp vụ</th>
                            <th class="num" style="width:14%">Biến động</th>
                            <th class="num" style="width:13%">Tồn thực tế sau</th>
                            <th style="width:12%">Chứng từ</th>
                            <th style="width:4%" aria-label="Xem chi tiết"></th>
                        </tr>
                    </thead>
                    <tbody id="vt05-mov-tbody"></tbody>
                </table>
                <div id="vt05-mov-empty" class="qlcn-empty" role="status">Đang tải lịch sử biến động…</div>
            </div>
            <div class="qlcn-pagination" id="vt05-mov-pagination" hidden></div>
        </div>

        <!-- Sub-mode B: Chuẩn bị & bàn giao đơn online -->
        <div id="vt05-other-dispatch" hidden>
            <div class="qlcn-toolbar">
                <div class="qlcn-toolbar-left">
                    <input type="search" id="vt05-dis-search" class="qlcn-search" placeholder="Tìm mã đơn, người nhận..." aria-label="Tìm đơn xuất kho">
                </div>
                <div class="qlcn-toolbar-right">
                    <select id="vt05-dis-status" aria-label="Lọc trạng thái đơn xuất kho">
                        <option value="">Tất cả trạng thái</option>
                        <option value="Đang Chuẩn Bị">Đang chuẩn bị</option>
                        <option value="Đang Giao">Đang giao</option>
                        <option value="Hoàn Thành">Hoàn thành</option>
                    </select>
                    <button type="button" class="qlcn-btn" id="vt05-dis-reset" hidden>Xóa lọc</button>
                </div>
            </div>
            <div class="qlcn-table-wrap">
                <table class="qlcn-table" aria-label="Bảng đơn chuẩn bị và bàn giao xuất kho">
                    <thead>
                        <tr>
                            <th style="width:20%">Mã đơn</th>
                            <th style="width:26%">Người nhận</th>
                            <th style="width:18%">Phương thức</th>
                            <th class="num" style="width:18%">Tổng tiền</th>
                            <th style="width:18%">Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody id="vt05-dis-tbody"></tbody>
                </table>
                <div id="vt05-dis-empty" class="qlcn-empty" role="status">Đang tải danh sách đơn xuất kho…</div>
            </div>
            <div class="qlcn-pagination" id="vt05-dis-pagination" hidden></div>
        </div>
    </div>
</section>

<!-- Panel trượt phải dùng chung cho Kho hàng (Tồn kho / Phiếu kho / Bàn giao đơn) -->
<aside id="vt05-wh-drawer" class="qlcn-drawer" role="dialog" aria-modal="false" aria-labelledby="vt05-wh-drawer-title" hidden>
    <header class="qlcn-drawer-head">
        <div class="qlcn-drawer-title-group">
            <span class="qlcn-drawer-eyebrow" id="vt05-wh-drawer-sub">Chi tiết</span>
            <h2 id="vt05-wh-drawer-title">—</h2>
        </div>
        <button type="button" class="qlcn-drawer-close" id="vt05-wh-drawer-close" aria-label="Đóng bảng chi tiết">×</button>
    </header>
    <div class="qlcn-drawer-body" id="vt05-wh-drawer-body"></div>
    <footer class="qlcn-drawer-foot" id="vt05-wh-drawer-foot" hidden></footer>
</aside>

<!-- Dialog lập/sửa phiếu kho & ghi kết quả kiểm đếm -->
<dialog id="vt05-wh-modal" class="qlcn-modal" aria-labelledby="vt05-wh-modal-title">
    <div class="qlcn-modal-head">
        <h3 id="vt05-wh-modal-title">Phiếu kho</h3>
        <button type="button" class="qlcn-drawer-close" id="vt05-wh-modal-close" aria-label="Đóng hộp thoại">×</button>
    </div>
    <form id="vt05-wh-form">
        <div class="qlcn-modal-body" id="vt05-wh-modal-body"></div>
        <div class="qlcn-modal-foot">
            <button type="button" class="qlcn-btn" id="vt05-wh-modal-cancel">Hủy</button>
            <button type="submit" class="qlcn-btn qlcn-btn-primary" id="vt05-wh-modal-submit">Lưu phiếu</button>
        </div>
    </form>
</dialog>
