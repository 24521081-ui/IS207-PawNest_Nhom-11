<?php /** Preserve the approved components without displaying demo values as live data. */ ?>
<section class="reception-dashboard" aria-label="Tổng quan chi nhánh">
    <p class="reception-empty" role="status">Chưa kết nối nguồn dữ liệu vận hành.</p>
    <div class="reception-priority">
        <section class="reception-work"><h2>Công việc trong ngày</h2>
            <div class="reception-tasks">
                <a class="reception-task" href="<?= h($staffUrl('le-tan-lich-dat', ['queue'=>'receive'])) ?>"><span>Chờ tiếp nhận</span><strong>—</strong><small>thú cưng</small></a>
                <a class="reception-task" href="<?= h($staffUrl('le-tan-lich-dat', ['queue'=>'handover'])) ?>"><span>Chờ bàn giao</span><strong>—</strong><small>thú cưng</small></a>
            </div>
        </section>
        <section class="reception-revenue"><h2>Doanh thu hôm nay</h2><div><strong>—</strong> <span>₫</span></div></section>
    </div>
    <div class="reception-operations">
        <section class="reception-serving"><h2>Đang phục vụ</h2><div class="reception-serving-total"><strong>—</strong><span>thú cưng</span></div><p class="reception-empty">Chưa có nguồn phân bố dịch vụ.</p></section>
        <section class="reception-rooms"><h2>Phòng lưu trú</h2><p class="reception-empty">Chưa kết nối dữ liệu phòng.</p><a href="<?= h($staffUrl('le-tan-lich-dat', ['tab'=>'rooms'])) ?>">Xem phòng lưu trú</a></section>
        <section class="reception-activity"><h2>Hoạt động gần đây</h2><p class="reception-empty">Chưa kết nối nguồn lịch sử.</p></section>
        <section class="reception-schedule"><div class="reception-section-heading"><h2>Lịch hẹn sắp tới</h2><a href="<?= h($staffUrl('le-tan-lich-dat')) ?>">Xem lịch hẹn</a></div><p class="reception-empty">Chưa kết nối dữ liệu Calendar.</p></section>
    </div>
</section>
