<?php
/** VT05 analytics: no demo business data or unapproved API. Guard lives in router. */
$vt05Reasons = [
    'revenue' => 'Chưa có nguồn doanh thu thuần được xác nhận.',
    'profit' => 'Chưa đủ dữ liệu giá vốn để xác định.',
    'orders' => 'Chưa kết nối dữ liệu đơn hàng đủ điều kiện.',
    'pets' => 'Chưa kết nối lượt thú cưng đã hoàn thành.',
];
?>
<div class="vt05-analytics" id="vt05-overview" data-state="BLOCKED">
    <section aria-labelledby="vt05-business">
        <div class="vt05-section-heading"><h2 id="vt05-business">Kết quả kinh doanh</h2>
            <label class="vt05-period"><span class="vt05-sr">Kỳ báo cáo</span><select id="vt05-period">
                <option value="today">Hôm nay</option><option value="last7">7 ngày gần nhất</option>
                <option value="month" selected>Tháng này</option><option value="previousMonth">Tháng trước</option>
            </select></label>
        </div>
        <p class="vt05-range" id="vt05-range">Tháng này · Chưa xác nhận múi giờ và mốc đối chiếu.</p>
        <div class="vt05-kpis">
        <?php foreach (['revenue'=>'Doanh thu','profit'=>'Lợi nhuận gộp','orders'=>'Đơn hàng','pets'=>'Lượt thú cưng phục vụ'] as $key=>$label): ?>
            <article data-kpi="<?= h($key) ?>"><h3><?= h($label) ?></h3><div class="vt05-value">—</div>
                <span class="vt05-tip-anchor" tabindex="0" aria-describedby="vt05-tip-<?= h($key) ?>">Chưa có dữ liệu
                    <span role="tooltip" id="vt05-tip-<?= h($key) ?>"><?= h($vt05Reasons[$key]) ?></span>
                </span>
            </article>
        <?php endforeach; ?>
        </div>
    </section>
    <div class="vt05-middle">
        <section aria-labelledby="vt05-revenue-title"><div class="vt05-section-heading"><h2 id="vt05-revenue-title">Doanh thu lũy kế</h2></div>
            <div class="vt05-chart-legend"><span><i class="vt05-blue"></i>Kỳ hiện tại</span><span><i class="vt05-sky"></i>Kỳ đối chiếu</span></div>
            <div class="vt05-line" id="vt05-line"><p class="vt05-empty">Chưa có dữ liệu doanh thu lũy kế.</p></div>
        </section>
        <section aria-labelledby="vt05-action-title"><div class="vt05-section-heading"><h2 id="vt05-action-title">Cần xử lý</h2></div>
            <?php foreach (['receipts'=>['Phiếu nhập kho','Chờ duyệt','peach'],'counts'=>['Phiếu kiểm kê','Chờ duyệt','peach'],'late'=>['Lịch hẹn quá giờ','Chưa tiếp nhận','coral'],'stock'=>['Sản phẩm dưới định mức','Cần bổ sung','coral']] as $key=>[$label,$sub,$color]): ?>
            <button type="button" class="vt05-action" data-panel="<?= h($key) ?>" aria-expanded="false" aria-controls="vt05-panel">
                <i class="vt05-<?= h($color) ?>"></i><span><?= h($label) ?><small><?= h($sub) ?></small></span><span class="vt05-count">—</span><span class="vt05-chevron" aria-hidden="true">›</span>
            </button>
            <?php endforeach; ?>
        </section>
    </div>
    <div class="vt05-bottom">
        <section aria-labelledby="vt05-composition-title"><div class="vt05-section-heading"><h2 id="vt05-composition-title">Cơ cấu doanh thu</h2></div>
            <div class="vt05-composition"><div class="vt05-donut" id="vt05-donut" aria-label="Cơ cấu doanh thu chưa có dữ liệu"><span><strong>—</strong><small>Doanh thu</small></span></div>
                <div class="vt05-sources">
                <?php foreach (['Sản phẩm'=>'blue','Grooming'=>'mint','Lưu trú'=>'violet'] as $label=>$color): ?>
                    <button type="button" data-source="<?= h($color) ?>" aria-pressed="false" disabled><i class="vt05-<?= h($color) ?>"></i><span><?= h($label) ?><small>Chưa có dữ liệu</small></span><span>—</span></button>
                <?php endforeach; ?>
                </div>
            </div>
        </section>
        <section aria-labelledby="vt05-operations-title"><div class="vt05-section-heading"><h2 id="vt05-operations-title">Tình hình vận hành</h2><small>Hôm nay</small></div>
            <div class="vt05-operations">
                <div><h3>Grooming hôm nay</h3><p class="vt05-operation-value">— <small>lượt thú cưng</small></p><div class="vt05-track" aria-label="Chưa có phân bố Grooming"></div>
                    <dl><div><dt><i class="vt05-mint"></i>Đã hoàn thành</dt><dd>—</dd></div><div><dt><i class="vt05-blue"></i>Đang chăm sóc</dt><dd>—</dd></div><div><dt><i class="vt05-sky"></i>Chưa thực hiện</dt><dd>—</dd></div></dl>
                </div>
                <div><h3>Phòng lưu trú</h3><p class="vt05-operation-value">— <small>Chưa có snapshot phòng</small></p><div class="vt05-track" aria-label="Chưa có phân bố phòng"></div>
                    <dl><div><dt><i class="vt05-violet"></i>Đang sử dụng</dt><dd>—</dd></div><div><dt><i class="vt05-pale"></i>Sẵn sàng</dt><dd>—</dd></div><div><dt><i class="vt05-peach"></i>Chờ vệ sinh</dt><dd>—</dd></div></dl>
                </div>
            </div>
            <div class="vt05-workload"><div><h3>Khối lượng nhân viên</h3><small>Giờ phân công / ca</small></div><p>Chưa có dữ liệu phân công và ca làm việc.</p></div>
        </section>
    </div>
    <p class="vt05-status" role="status" aria-live="polite">Chưa kết nối nguồn dữ liệu Tổng quan. Các chỉ số chưa xác định được hiển thị bằng dấu —.</p>
    <aside class="vt05-panel" id="vt05-panel" aria-labelledby="vt05-panel-title" hidden>
        <header><h2 id="vt05-panel-title"></h2><button type="button" aria-label="Đóng chi tiết" id="vt05-panel-close">×</button></header>
        <nav class="vt05-panel-groups" aria-label="Nhóm cần xử lý">
            <?php foreach (['receipts'=>'Phiếu nhập kho','counts'=>'Phiếu kiểm kê','late'=>'Lịch hẹn quá giờ','stock'=>'Sản phẩm dưới định mức'] as $key=>$label): ?>
            <button type="button" data-panel="<?= h($key) ?>" aria-expanded="false" aria-controls="vt05-panel"><?= h($label) ?></button>
            <?php endforeach; ?>
        </nav>
        <div class="vt05-panel-body" tabindex="0"></div>
    </aside>
</div>
<?php if (isset($vt05Snapshot)): ?>
<script id="vt05-snapshot" type="application/json"><?= json_encode($vt05Snapshot, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
<?php endif; ?>
