<section id="vt05-orders-app" class="qlcn-page" aria-label="Quản lý đơn hàng chi nhánh">
    <!-- Tầng 1 — Tổng quan đơn hàng -->
    <section aria-labelledby="vt05-ord-overview-title">
        <div class="qlcn-section-head">
            <h2 id="vt05-ord-overview-title">Tổng quan đơn hàng</h2>
            <div class="qlcn-section-right">
                <select id="vt05-ord-period" aria-label="Chọn kỳ thống kê đơn hàng">
                    <option value="today">Hôm nay</option>
                    <option value="last7">7 ngày qua</option>
                    <option value="month">Tháng này</option>
                    <option value="all" selected>Tất cả</option>
                </select>
            </div>
        </div>
        <div class="qlcn-kpis" id="vt05-ord-kpis" role="group" aria-label="Chỉ số đơn hàng"></div>
    </section>

    <!-- Tầng 2 — Danh sách đơn hàng -->
    <section aria-labelledby="vt05-ord-list-title">
        <div class="qlcn-section-head">
            <h2 id="vt05-ord-list-title">Danh sách đơn hàng</h2>
        </div>

        <div class="qlcn-toolbar">
            <div class="qlcn-toolbar-left">
                <input type="search" id="vt05-ord-search" class="qlcn-search" placeholder="Tìm mã đơn, khách hàng, SĐT..." aria-label="Tìm mã đơn, khách hàng, số điện thoại">
                <select id="vt05-ord-status" aria-label="Lọc trạng thái đơn hàng">
                    <option value="">Tất cả trạng thái</option>
                    <option value="Chờ Thanh Toán">Chờ Thanh Toán</option>
                    <option value="Chờ Xử Lý">Chờ Xử Lý</option>
                    <option value="Đang Chuẩn Bị">Đang Chuẩn Bị</option>
                    <option value="Đang Giao">Đang Giao</option>
                    <option value="Hoàn Thành">Hoàn Thành</option>
                    <option value="Đã Hủy">Đã Hủy</option>
                </select>
                <select id="vt05-ord-channel" aria-label="Lọc kênh bán và phương thức thanh toán">
                    <option value="">Kênh bán / PTTT: Tất cả</option>
                    <option value="COD">Trực tuyến · COD</option>
                    <option value="Trực Tuyến">Trực tuyến · Thanh toán online</option>
                    <option value="PTG03">Nhận tại cửa hàng</option>
                    <option value="DELIVERY">Giao tận nơi</option>
                </select>
            </div>
            <div class="qlcn-toolbar-right">
                <button type="button" class="qlcn-btn" id="vt05-ord-reset" hidden>Xóa lọc</button>
            </div>
        </div>

        <div class="qlcn-table-wrap">
            <table class="qlcn-table" aria-label="Bảng đơn hàng chi nhánh">
                <thead>
                    <tr>
                        <th style="width:20%">Mã đơn</th>
                        <th style="width:26%">Khách hàng</th>
                        <th style="width:20%">Kênh bán / PTTT</th>
                        <th class="num" style="width:16%">Tổng tiền</th>
                        <th style="width:18%">Trạng thái</th>
                    </tr>
                </thead>
                <tbody id="vt05-ord-tbody"></tbody>
            </table>
            <div id="vt05-ord-empty" class="qlcn-empty" role="status">Đang tải dữ liệu đơn hàng…</div>
        </div>

        <div class="qlcn-pagination" id="vt05-ord-pagination" hidden></div>
    </section>
</section>

<!-- Panel trượt phải: Chi tiết đơn hàng -->
<aside id="vt05-ord-drawer" class="qlcn-drawer" role="dialog" aria-modal="false" aria-labelledby="vt05-ord-drawer-title" hidden>
    <header class="qlcn-drawer-head">
        <div class="qlcn-drawer-title-group">
            <span class="qlcn-drawer-eyebrow" id="vt05-ord-drawer-sub">Chi tiết đơn hàng</span>
            <h2 id="vt05-ord-drawer-title">—</h2>
        </div>
        <button type="button" class="qlcn-drawer-close" id="vt05-ord-drawer-close" aria-label="Đóng chi tiết đơn hàng">×</button>
    </header>
    <div class="qlcn-drawer-body" id="vt05-ord-drawer-body"></div>
    <footer class="qlcn-drawer-foot" id="vt05-ord-drawer-foot" hidden></footer>
</aside>
