<div id="warehouse-movements">
<div class="wm-toolbar">
 <div class="wi-search"><span aria-hidden="true">⌕</span><input id="wm-search" placeholder="Tìm sản phẩm, SKU, chứng từ..." aria-label="Tìm sản phẩm, SKU, chứng từ"><button id="wm-clear" aria-label="Xóa tìm kiếm" hidden>×</button></div>
 <button id="wm-context" hidden title="Xóa điều kiện SKU"></button>
 <div class="wm-filters">
  <div class="wm-filter"><button id="wm-time" aria-expanded="false" aria-controls="wm-time-menu">Hôm nay ▾</button><div id="wm-time-menu" class="wm-menu" hidden><div id="wm-presets"></div><form id="wm-custom" hidden><label>Từ ngày<input id="wm-from" type="date" required></label><label>Đến ngày<input id="wm-to" type="date" required></label><p id="wm-validation" role="alert"></p><button type="button" id="wm-back">Quay lại</button><button>Áp dụng</button></form></div></div>
  <div class="wm-filter"><button id="wm-operation" aria-expanded="false" aria-controls="wm-operation-menu">Nghiệp vụ ▾</button><div id="wm-operation-menu" class="wm-menu" hidden></div></div>
 </div>
</div>
<p id="wm-message" role="status">Chưa kết nối dữ liệu biến động kho. Không thể xác định lịch sử và số lượng tồn sau.</p>
<div class="wi-table-scroll"><table class="wi-table wm-table"><thead><tr><th aria-sort="descending"><button id="wm-sort">Thời gian ↓</button></th><th>Sản phẩm</th><th>Nghiệp vụ</th><th>Biến động</th><th>Tồn thực tế sau</th><th>Chứng từ</th><th><span class="wo-sr">Chi tiết</span></th></tr></thead><tbody id="wm-rows"></tbody></table></div>
<footer class="wi-footer"><span id="wm-count">Chưa có dữ liệu phân trang</span><nav id="wm-pages" aria-label="Phân trang biến động"></nav></footer>
<aside id="wm-panel" role="dialog" aria-modal="false" aria-labelledby="wm-title" hidden><header><h2 id="wm-title">Chi tiết biến động</h2><button id="wm-close" aria-label="Đóng chi tiết">×</button></header><div id="wm-detail"></div></aside>
</div>
