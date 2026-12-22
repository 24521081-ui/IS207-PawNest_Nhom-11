<?php $warehousePreview = !empty($adminPreview); ?>
<div id="warehouse-overview" data-preview="<?= $warehousePreview ? 'true' : 'false' ?>">
<?php if ($warehousePreview): ?><p class="wo-preview">Xem trước giao diện · Dữ liệu mẫu, không phải tồn kho thực tế.</p><?php endif; ?>
<div class="wo-grid">
<div>
<section aria-labelledby="wo-stock-title"><header class="wo-heading"><h2 id="wo-stock-title">Tình hình kho</h2><a href="<?= h($staffUrl('warehouse-inventory')) ?>">Xem tồn kho <span aria-hidden="true">›</span></a></header><div id="wo-stock" aria-live="polite">Chưa kết nối dữ liệu tồn kho.</div></section>
<section aria-labelledby="wo-low-title"><header class="wo-heading"><h2 id="wo-low-title">Hàng cần bổ sung</h2><button id="wo-create" disabled>＋ Lập phiếu nhập</button></header><div id="wo-low"></div><p id="wo-context" role="status"></p><a id="wo-more" href="<?= h($staffUrl('warehouse-inventory')) ?>">Xem đầy đủ trong Tồn kho ›</a></section>
</div>
<div>
<section aria-labelledby="wo-doc-title"><header class="wo-heading"><h2 id="wo-doc-title">Chứng từ theo dõi</h2></header><div id="wo-docs" aria-live="polite">Chưa kết nối dữ liệu chứng từ.</div></section>
<section aria-labelledby="wo-activity-title"><header class="wo-heading"><h2 id="wo-activity-title">Hoạt động đáng chú ý</h2><a href="<?= h($staffUrl('warehouse-movements')) ?>" aria-label="Xem biến động kho">›</a></header><div id="wo-activity" aria-live="polite">Chưa kết nối dữ liệu hoạt động.</div></section>
</div>
</div>
<aside class="wo-panel" id="wo-panel" role="dialog" aria-modal="false" aria-labelledby="wo-panel-title" hidden><header><h2 id="wo-panel-title"></h2><button id="wo-close" aria-label="Đóng chi tiết">×</button></header><div id="wo-panel-content"></div></aside>
</div>
<?php if ($warehousePreview): ?><script src="js/WarehouseOverviewFixture.js" defer></script><?php endif; ?>
