<?php
/** VT05 analytics: no demo business data or unapproved API. Guard lives in router. */
$vt05Reasons = [
    'revenue' => 'Đang tải dữ liệu…',
    'profit' => 'Đang tải dữ liệu…',
    'orders' => 'Đang tải dữ liệu…',
    'pets' => 'Đang tải dữ liệu…',
];
?>
<div class="vt05-analytics" id="vt05-overview" data-state="LOADING">
    <section aria-labelledby="vt05-business">
        <div class="vt05-section-heading"><h2 id="vt05-business">Kết quả kinh doanh</h2>
            <label class="vt05-period"><span class="vt05-sr">Kỳ báo cáo</span><select id="vt05-period">
                <option value="today">Hôm nay</option><option value="last7">7 ngày gần nhất</option>
                <option value="month" selected>Tháng này</option><option value="previousMonth">Tháng trước</option>
            </select></label>
        </div>
        <p class="vt05-range" id="vt05-range">Đang tải kỳ báo cáo…</p>
        <div class="vt05-kpis">
        <?php foreach (['revenue'=>['Doanh thu','tr.'],'profit'=>['Lợi nhuận gộp','tr.'],'orders'=>['Đơn hàng',''],'pets'=>['Lượt thú cưng phục vụ','']] as $key=>[$label,$unit]): ?>
            <article data-kpi="<?= h($key) ?>"><h3><?= h($label) ?></h3><div class="vt05-value">—<?php if ($unit !== ''): ?> <small><?= h($unit) ?></small><?php endif; ?></div>
                <div class="vt05-kpi-delta"><span class="vt05-trend">—</span></div>
            </article>
        <?php endforeach; ?>
        </div>
    </section>
    <div class="vt05-middle">
        <section aria-labelledby="vt05-revenue-title"><div class="vt05-section-heading"><h2 id="vt05-revenue-title">Doanh thu lũy kế</h2></div>
            <div class="vt05-chart-legend"><span><i class="vt05-blue"></i>Kỳ hiện tại</span><span><i class="vt05-sky"></i>Kỳ trước</span></div>
            <div class="vt05-line" id="vt05-line"><p class="vt05-empty">Đang tải doanh thu lũy kế…</p></div>
        </section>
        <section aria-labelledby="vt05-action-title"><div class="vt05-section-heading"><h2 id="vt05-action-title" class="vt05-action-heading"><i class="vt05-red-dot" aria-hidden="true"></i>Cần xử lý</h2></div>
            <?php foreach (['receipts'=>['Phiếu kho chờ duyệt','Nhập kho / hao hụt','peach','index.php?trang=branch-kho&tab=documents&loai=nhap-kho&trang_thai=cho-duyet'],'counts'=>['Phiếu kiểm kê','Chờ duyệt','peach','index.php?trang=branch-kho&tab=documents&loai=kiem-ke&trang_thai=cho-duyet'],'late'=>['Lịch hẹn quá giờ','Chưa tiếp nhận','coral','index.php?trang=branch-bookings'],'stock'=>['Sản phẩm dưới định mức','Cần bổ sung','coral','index.php?trang=branch-kho&tab=inventory&tinh_trang=ton-thap']] as $key=>[$label,$sub,$color,$href]): ?>
            <a class="vt05-action" data-action-item="<?= h($key) ?>" href="<?= h($href) ?>">
                <i class="vt05-<?= h($color) ?>"></i><span><?= h($label) ?><small><?= h($sub) ?></small></span><span class="vt05-count">—</span><span class="vt05-chevron" aria-hidden="true">›</span>
            </a>
            <?php endforeach; ?>
        </section>
    </div>
    <div class="vt05-bottom">
        <section aria-labelledby="vt05-composition-title"><div class="vt05-section-heading"><h2 id="vt05-composition-title">Cơ cấu doanh thu</h2></div>
            <div class="vt05-composition"><div class="vt05-donut" id="vt05-donut" aria-label="Cơ cấu doanh thu"><span><strong>—</strong><small>triệu đồng</small></span></div>
                <div class="vt05-sources">
                <?php foreach (['Sản phẩm'=>'blue','Grooming'=>'mint','Lưu trú'=>'violet'] as $label=>$color): ?>
                    <button type="button" data-source="<?= h($color) ?>" aria-pressed="false" disabled><i class="vt05-<?= h($color) ?>"></i><span><?= h($label) ?><small>0%</small></span><span>—</span></button>
                <?php endforeach; ?>
                </div>
            </div>
        </section>
        <section aria-labelledby="vt05-operations-title"><div class="vt05-section-heading"><h2 id="vt05-operations-title">Tình hình vận hành</h2><small>Hôm nay</small></div>
            <div class="vt05-operations">
                <div data-ops="grooming"><h3>Grooming hôm nay</h3><p class="vt05-operation-value">— <small>lượt thú cưng</small></p><div class="vt05-track" aria-label="Phân bố Grooming hôm nay"></div>
                    <dl><div><dt><i class="vt05-groom-done"></i>Đã hoàn thành</dt><dd>—</dd></div><div><dt><i class="vt05-groom-active"></i>Đang chăm sóc</dt><dd>—</dd></div><div><dt><i class="vt05-groom-pending"></i>Chưa thực hiện</dt><dd>—</dd></div></dl>
                </div>
                <div data-ops="rooms"><h3>Phòng lưu trú</h3><p class="vt05-operation-value">— <small>phòng</small></p><div class="vt05-track" aria-label="Phân bố phòng lưu trú"></div>
                    <dl><div><dt><i class="vt05-room-occupied"></i>Đang sử dụng</dt><dd>—</dd></div><div><dt><i class="vt05-room-ready"></i>Sẵn sàng</dt><dd>—</dd></div><div><dt><i class="vt05-room-cleaning"></i>Chờ vệ sinh</dt><dd>—</dd></div></dl>
                </div>
            </div>
            <div class="vt05-workload"><div><h3>Khối lượng nhân viên</h3><small>Lượt phân công</small></div><div class="vt05-workload-list" id="vt05-workload-list"><p>Đang tải danh sách nhân viên chăm sóc…</p></div></div>
        </section>
    </div>
    <p class="vt05-status" role="status" aria-live="polite" hidden></p>
</div>
<?php if (isset($vt05Snapshot)): ?>
<script id="vt05-snapshot" type="application/json"><?= json_encode($vt05Snapshot, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
<?php endif; ?>
