<div id="account-overview">
    <section class="account-card account-section-head account-welcome">
        <div>
            <h2>Chào <?= h($user['Ho_Ten']) ?>,</h2>
            <p>Xem lịch hẹn, đơn hàng và hồ sơ thú cưng của bạn.</p>
        </div>
        <a class="btn" href="<?= h(url('dat-lich')) ?>"><?= icon('plus') ?> Đặt lịch dịch vụ</a>
        <a class="btn outline" id="continue-booking-draft" href="<?= h(url('dat-lich', ['ban-nhap'=>'1'])) ?>" hidden>Tiếp tục bản nháp</a>
        <div id="pending-booking-requests" hidden></div>
    </section>
    <div class="stats service-stats">
        <?php foreach ([
            ['Thu_Cung','Thú cưng đang hoạt động','tai-khoan-thu-cung',[]],
            ['sap-toi','Lịch sắp tới','tai-khoan-lich-dat',['nhom'=>'sap-toi']],
            ['dang-thuc-hien','Lịch đang thực hiện','tai-khoan-lich-dat',['nhom'=>'dang-thuc-hien']],
            ['Don_Dang_Xu_Ly','Đơn hàng đang xử lý','tai-khoan-don-hang',['nhom'=>'dang-xu-ly']],
        ] as [$key,$label,$route,$params]): ?>
        <a href="<?= h(url($route,$params)) ?>" class="stat"><b data-count="<?= h($key) ?>">…</b><span><?= h($label) ?></span></a>
        <?php endforeach; ?>
    </div>
    <p id="overview-feedback" role="status">Đang tải tổng quan…</p>
    <section class="account-card account-upcoming">
        <div class="account-section-head"><h3>Lịch hẹn sắp tới</h3><a class="link" href="<?= h(url('tai-khoan-lich-dat', ['nhom'=>'sap-toi'])) ?>">Xem tất cả</a></div>
        <div id="overview-bookings">Đang tải…</div>
    </section>
    <div class="account-overview-columns">
        <section class="account-card">
            <div class="account-section-head"><h3>Thú cưng của tôi</h3><a class="link" href="<?= h(url('tai-khoan-thu-cung')) ?>">Xem tất cả</a></div>
            <div id="overview-pets">Đang tải…</div>
        </section>
        <section class="account-card">
            <div class="account-section-head"><h3>Cập nhật dịch vụ</h3><button type="button" class="btn outline sm" id="overview-refresh">Làm mới</button></div>
            <ul id="overview-notifications" class="service-notifications" aria-live="polite"></ul>
        </section>
    </div>
    <section class="account-card">
        <div class="account-section-head"><h3>Đơn hàng gần đây</h3><a class="link" href="<?= h(url('tai-khoan-don-hang')) ?>">Xem tất cả</a></div>
        <div id="overview-orders">Đang tải…</div>
    </section>
</div>
