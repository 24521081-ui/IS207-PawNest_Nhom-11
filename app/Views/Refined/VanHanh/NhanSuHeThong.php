<section id="workforce-dashboard" class="workforce" aria-labelledby="hr-title">
    <h2 id="hr-title">Nhân sự toàn hệ thống</h2>
    <div class="hr-tabs" role="tablist" aria-label="Nhân sự hệ thống"><button type="button" role="tab" id="hr-tab-overview" data-hr-tab="overview" aria-controls="hr-overview" aria-selected="true">Tổng quan nhân sự</button><button type="button" role="tab" id="hr-tab-directory" data-hr-tab="directory" aria-controls="hr-directory" aria-selected="false" tabindex="-1">Danh sách nhân viên</button><i id="hr-tab-indicator" aria-hidden="true"></i></div>
    <div class="hr-kpis" id="hr-kpis"></div>
    <div id="hr-overview" role="tabpanel" aria-labelledby="hr-tab-overview">
        <div class="hr-charts">
            <section aria-labelledby="hr-distribution-title"><div class="exec-chart-header hr-heading"><h3 id="hr-distribution-title">Phân bổ nhân sự</h3><label><span class="hr-sr">Vai trò phân bổ</span><select id="hr-chart-role" aria-label="Vai trò phân bổ"><option value="">Tất cả vai trò</option><?php foreach ($workforceData['roles'] as $role): ?><option value="<?= h($role['id']) ?>"><?= h($role['name']) ?></option><?php endforeach; ?></select></label></div><div id="hr-bars" class="hr-bar-plot"></div></section>
            <section aria-labelledby="hr-composition-title"><div class="exec-chart-header hr-heading"><h3 id="hr-composition-title">Cơ cấu theo vai trò</h3></div><div id="hr-donut" class="hr-donut-plot"></div></section>
        </div>
        <section class="hr-structure" aria-labelledby="hr-structure-title"><div class="exec-chart-header hr-heading"><h3 id="hr-structure-title">Cơ cấu nhân sự từng chi nhánh</h3></div><div class="hr-table-scroll"><table id="hr-structure-table"><thead></thead><tbody></tbody><tfoot></tfoot></table></div><div class="hr-pagination" id="hr-structure-pagination"></div></section>
    </div>
    <div id="hr-directory" role="tabpanel" aria-labelledby="hr-tab-directory" hidden>
        <div class="exec-chart-header hr-heading hr-directory-heading"><h3>Danh sách nhân viên</h3><div class="hr-controls"><label class="hr-search"><span class="hr-sr">Tìm nhân viên</span><?= icon('search') ?><input id="hr-search" type="search" maxlength="100" placeholder="Tìm nhân viên…" autocomplete="off" aria-label="Tìm nhân viên theo mã hoặc họ tên"></label><label><span class="hr-sr">Chi nhánh</span><select id="hr-list-branch" aria-label="Chi nhánh nhân viên"><option value="">Tất cả chi nhánh</option></select></label><label><span class="hr-sr">Vai trò</span><select id="hr-list-role" aria-label="Vai trò nhân viên"><option value="">Tất cả vai trò</option><?php foreach ($workforceData['roles'] as $role): ?><option value="<?= h($role['id']) ?>"><?= h($role['name']) ?></option><?php endforeach; ?></select></label></div></div>
        <div class="hr-table-scroll"><table id="hr-directory-table"><thead><tr><th scope="col">Nhân viên</th><th scope="col">Chi nhánh</th><th scope="col">Vai trò</th><th scope="col">Trạng thái</th></tr></thead><tbody></tbody></table></div><div class="hr-pagination" id="hr-directory-pagination"></div>
    </div>
    <div id="hr-status" class="hr-status" role="status"><span><?= h($workforceData['message']) ?></span><button type="button" id="hr-retry" hidden>Thử lại</button></div>
    <noscript><p>Vui lòng bật JavaScript để tra cứu nhân sự.</p></noscript>
</section>
<aside id="hr-detail" class="exec-detail hr-detail" aria-labelledby="hr-detail-title" hidden><header><h2 id="hr-detail-title">Chi tiết nhân sự</h2><button id="hr-close" type="button" aria-label="Đóng chi tiết nhân sự">×</button></header><div id="hr-detail-body"></div><footer id="hr-detail-footer"></footer></aside>
<script id="workforce-data" type="application/json"><?= json_encode($workforceData, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_THROW_ON_ERROR) ?></script>
