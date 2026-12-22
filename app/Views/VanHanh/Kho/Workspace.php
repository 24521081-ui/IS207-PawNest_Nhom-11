<?php // The three screens share one in-memory editing session, never browser storage. ?>
<div id="warehouse-workspace" data-page="<?= h($trang) ?>" data-preview="<?= !empty($adminPreview) ? 'true' : 'false' ?>">
<div data-warehouse-page="warehouse-dashboard" <?= $trang !== 'warehouse-dashboard' ? 'hidden' : '' ?>><?php require __DIR__ . '/TongQuan.php'; ?></div>
<div data-warehouse-page="warehouse-inventory" <?= $trang !== 'warehouse-inventory' ? 'hidden' : '' ?>><div id="wr-picking" hidden><button id="wr-return">‹ Quay lại phiếu đang lập</button><span>Chọn sản phẩm nhập kho · Đổi tìm kiếm hoặc bộ lọc sẽ xóa lựa chọn mới.</span></div><?php require __DIR__ . '/Inventory.php'; ?></div>
<div data-warehouse-page="warehouse-inbound" <?= $trang !== 'warehouse-inbound' ? 'hidden' : '' ?>><?php require __DIR__ . '/NhapKho/Workspace.php'; ?></div>
<div data-warehouse-page="warehouse-stocktake" <?= $trang !== 'warehouse-stocktake' ? 'hidden' : '' ?>><?php require __DIR__ . '/CountWorkspace.php'; ?></div>
<section id="wr-draft" hidden aria-label="Lập phiếu nhập">
<header class="wr-form-toolbar"><button id="wr-back" aria-label="Quay lại danh sách">‹</button><h2>Lập phiếu nhập</h2><button id="wr-add">＋ Bổ sung SKU</button></header>
<p class="wr-disclosure">Bản nháp trong phiên giao diện. Chưa thể gửi duyệt: thiếu API, nguồn nhà cung cấp và chính sách giá nhập.</p>
<div id="wr-form-scroll" class="wr-scroll"><table class="wr-form-table"><thead><tr><th>Sản phẩm</th><th>Khả dụng</th><th>Tối thiểu</th><th>Số lượng nhập</th><th><span class="wo-sr">Xóa SKU</span></th></tr></thead><tbody id="wr-form-rows"></tbody></table><p id="wr-empty" hidden>Chưa có SKU. Chọn Bổ sung SKU để tiếp tục.</p></div>
<footer class="wr-form-footer"><span id="wr-draft-count"></span><div><button id="wr-cancel">Hủy</button><button id="wr-review" class="wr-primary" disabled>Gửi duyệt</button></div></footer>
</section>
<dialog id="wr-confirm" aria-labelledby="wr-confirm-title"><header><h2 id="wr-confirm-title"></h2></header><div id="wr-confirm-content"></div><footer><button id="wr-keep">Giữ lại</button><button id="wr-confirm-action">Xác nhận</button></footer></dialog>
</div>
<?php if (!empty($adminPreview)): ?><script src="js/WarehouseReceiptFixture.js" defer></script><?php endif; ?>
