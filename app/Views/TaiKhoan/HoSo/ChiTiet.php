<section class="panel" id="account-overview">
    <h2>Chào <?= h($user['Ho_Ten']) ?></h2>
    <div class="stats service-stats">
        <?php foreach ([
            ['Thu_Cung','Thú cưng đang hoạt động','tai-khoan-thu-cung',[]],
            ['bookings','Tổng lịch đặt','tai-khoan-lich-dat',[]],
            ['sap-toi','Lịch sắp tới','tai-khoan-lich-dat',['nhom'=>'sap-toi']],
            ['dang-thuc-hien','Lịch đang thực hiện','tai-khoan-lich-dat',['nhom'=>'dang-thuc-hien']],
            ['Don_Hang','Đơn hàng trực tuyến','tai-khoan-don-hang',[]],
            ['Don_Dang_Xu_Ly','Đơn trực tuyến đang xử lý','tai-khoan-don-hang',['nhom'=>'dang-xu-ly']],
            ['Voucher_Dich_Vu_Da_Ap_Dung','Lịch đã áp voucher dịch vụ','tai-khoan-lich-dat',['nhom'=>'co-voucher']],
        ] as [$key,$label,$route,$params]): ?>
        <a href="<?= h(url($route,$params)) ?>" class="stat"><b data-count="<?= h($key) ?>">…</b><span><?= h($label) ?></span></a>
        <?php endforeach; ?>
    </div>
    <p id="overview-feedback" role="status">Đang tải tổng quan…</p>
    <div class="account-notification-heading">
        <h3>Cập nhật dịch vụ</h3>
        <button type="button" class="btn outline sm" id="overview-refresh">Làm mới</button>
    </div>
    <ul id="overview-notifications" class="service-notifications" aria-live="polite"></ul>
</section>
<div class="panel"><h2>Đặt lịch dịch vụ</h2><p>Đặt spa hoặc một kỳ nghỉ. PawNest luôn sẵn sàng chào đón.</p><a class="btn" href="<?= h(url('dat-lich')) ?>">Đặt lịch dịch vụ</a> <a class="btn outline" id="continue-booking-draft" href="<?= h(url('dat-lich',['ban-nhap'=>'1'])) ?>" hidden>Tiếp tục bản nháp</a><div id="pending-booking-requests" hidden></div></div>
