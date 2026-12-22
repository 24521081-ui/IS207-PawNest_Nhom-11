<?php /** Data prepared by the controller before any HTML is sent. */ ?>
<section id="executive-dashboard" class="executive" aria-label="Hiệu quả toàn hệ thống">
    <div class="exec-heading"><h2>Hiệu quả toàn hệ thống</h2>
        <form class="exec-filters" method="get">
            <input type="hidden" name="trang" value="system-dashboard">
            <?php if (!empty($adminPreview)): ?><input type="hidden" name="previewRole" value="VT06"><?php endif; ?>
            <label><span class="exec-sr">Chi nhánh</span><select name="executiveBranch" aria-label="Chi nhánh"><option value="">Toàn hệ thống</option><?php foreach ($executiveData['branches'] as $item): ?><option value="<?= h($item['id']) ?>" <?= $item['id'] === $executiveData['branch'] ? 'selected' : '' ?>><?= h($item['name']) ?></option><?php endforeach; ?></select></label>
            <label><span class="exec-sr">Kỳ phân tích</span><select name="executivePeriod" aria-label="Kỳ phân tích"><?php foreach (['today'=>'Hôm nay','last7'=>'7 ngày qua','month'=>'Tháng này','previousMonth'=>'Tháng trước','quarter'=>'Quý này','year'=>'Năm nay'] as $key=>$label): ?><option value="<?= h($key) ?>" <?= $key === $executiveData['period'] ? 'selected' : '' ?>><?= h($label) ?></option><?php endforeach; ?></select></label>
            <noscript><button type="submit">Áp dụng</button></noscript>
        </form>
    </div>
    <p class="exec-range" id="exec-range" tabindex="0"></p>
    <div class="exec-tabs" role="tablist" aria-label="Phân tích hệ thống"><?php foreach (['summary'=>'Tổng hợp','services'=>'Dịch vụ & lưu trú','goods'=>'Hàng hóa','customers'=>'Khách hàng'] as $key=>$label): ?><button type="button" id="exec-tab-<?= h($key) ?>" role="tab" data-tab="<?= h($key) ?>" aria-controls="exec-panel" aria-selected="<?= $key === 'summary' ? 'true' : 'false' ?>" tabindex="<?= $key === 'summary' ? '0' : '-1' ?>"><?= h($label) ?></button><?php endforeach; ?></div>
    <div id="exec-panel" role="tabpanel" aria-labelledby="exec-tab-summary">
        <div class="exec-kpis" id="exec-kpis"></div>
        <div class="exec-charts"><section class="exec-chart" aria-labelledby="exec-left-title"><div class="exec-chart-header"><h3 id="exec-left-title"></h3><div id="exec-left-control"></div></div><div id="exec-left" class="exec-plot"></div></section><section class="exec-chart" aria-labelledby="exec-right-title"><div class="exec-chart-header"><h3 id="exec-right-title"></h3><div id="exec-right-control"></div></div><div id="exec-right" class="exec-plot"></div></section></div>
        <section class="exec-analysis" aria-labelledby="exec-table-title"><div class="exec-chart-header"><h3 id="exec-table-title">Phân tích chi nhánh</h3><button type="button" id="exec-export" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg> Xuất báo cáo</button></div><div class="exec-table-scroll"><table id="exec-table"><thead></thead><tbody></tbody><tfoot></tfoot></table></div><div class="exec-pagination"><button type="button" id="exec-prev" aria-label="Trang trước">‹</button><span id="exec-page"></span><button type="button" id="exec-next" aria-label="Trang sau">›</button></div></section>
    </div>
    <p class="exec-status" role="status" id="exec-status"><?= h($executiveData['message']) ?></p>
    <noscript><p>Vui lòng bật JavaScript để xem bảng và biểu đồ tương tác. Nguồn thống kê hiện chưa kết nối.</p></noscript>
</section>
<aside id="exec-detail" class="exec-detail" aria-labelledby="exec-detail-title" hidden><header><h2 id="exec-detail-title">Chi tiết chi nhánh</h2><button type="button" id="exec-close" aria-label="Đóng chi tiết">×</button></header><div id="exec-detail-body"></div><button type="button" id="exec-isolate">Xem riêng chi nhánh</button></aside>
<script type="application/json" id="executive-data"><?= json_encode($executiveData, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_THROW_ON_ERROR) ?></script>
