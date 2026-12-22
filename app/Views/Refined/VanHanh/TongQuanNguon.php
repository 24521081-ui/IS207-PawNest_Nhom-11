<?php
$today = (new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('Y-m-d');
$roomsUrl = static fn(array $params = []): string => $staffUrl('le-tan-lich-dat', ['tab'=>'rooms'] + $params);
$servingUrl = static fn(array $params = []): string => $staffUrl('le-tan-lich-dat', ['view'=>'list','serving'=>'1'] + $params);
?>
<div class="desktop-overview" aria-label="Tổng quan chi nhánh" aria-busy="<?= empty($adminPreview) ? 'true' : 'false' ?>">
    <div class="overview-top">
        <section>
            <h2 class="overview-section-rule">Công việc trong ngày</h2>
            <div class="overview-tasks">
                <?php foreach (['receive'=>'Chờ tiếp nhận','handover'=>'Chờ bàn giao'] as $queue => $label): ?>
                    <a class="overview-task" href="<?= h($staffUrl('le-tan-lich-dat', ['queue'=>$queue,'date'=>$today,'view'=>'list','pending'=>'1'])) ?>">
                        <span class="overview-task-label" data-queue="<?= h($queue) ?>"><?= desktopIcon($queue) ?><?= h($label) ?></span>
                        <span><strong data-overview-value="<?= h($queue) ?>">—</strong> <small>thú cưng</small></span>
                    </a>
                <?php endforeach; ?>
            </div>
        </section>
        <section>
            <h2 class="overview-section-rule">Doanh thu hôm nay</h2>
            <a class="overview-revenue" href="<?= h($staffUrl('le-tan-thanh-toan', ['tu_ngay'=>$today,'den_ngay'=>$today])) ?>"
                title="Thực thu dịch vụ gồm cọc và thanh toán thành công, trừ hoàn tiền">
                <strong data-overview-value="cash">—</strong><span aria-label="đồng"> đ</span>
            </a>
        </section>
    </div>
    <div class="overview-lower">
        <div class="overview-operations">
            <div class="overview-split">
                <section class="overview-serving">
                    <h2>Đang phục vụ</h2>
                    <a class="overview-serving-total" href="<?= h($servingUrl()) ?>"><strong data-overview-value="serving">—</strong> <small>thú cưng</small></a>
                    <div class="overview-distribution" aria-hidden="true">
                        <?php foreach (['grooming','stay','combined'] as $key): ?><span data-overview-segment="<?= h($key) ?>"></span><?php endforeach; ?>
                    </div>
                    <div class="overview-breakdown">
                        <?php foreach (['grooming'=>'Grooming','stay'=>'Lưu trú','combined'=>'Kết hợp'] as $key => $label): ?>
                            <a href="<?= h($servingUrl(['group'=>$key])) ?>"><span><i data-series="<?= h($key) ?>"></i><?= h($label) ?></span><strong data-overview-value="<?= h($key) ?>">—</strong></a>
                        <?php endforeach; ?>
                    </div>
                </section>
                <section class="overview-rooms">
                    <h2>Phòng lưu trú</h2>
                    <div class="overview-room-contents">
                        <a class="overview-donut" href="<?= h($roomsUrl()) ?>" aria-label="Xem tất cả phòng lưu trú">
                            <svg viewBox="0 0 128 128" aria-hidden="true">
                                <circle cx="64" cy="64" r="54" fill="none" stroke-width="16"/>
                                <?php foreach (['ready','occupied','cleaning','other'] as $key): ?>
                                    <circle cx="64" cy="64" r="54" fill="none" stroke-width="16" pathLength="100"
                                        transform="rotate(-90 64 64)" data-room-segment="<?= h($key) ?>" stroke-dasharray="0 100"/>
                                <?php endforeach; ?>
                            </svg>
                            <span><strong data-overview-value="rooms">—</strong><small>phòng</small></span>
                        </a>
                        <div class="overview-room-legend">
                            <?php foreach (['ready'=>'Sẵn sàng','occupied'=>'Đang sử dụng','cleaning'=>'Cần vệ sinh','other'=>'Trạng thái khác'] as $key => $label): ?>
                                <a href="<?= h($roomsUrl(['roomState'=>$key === 'other' ? 'unknown' : $key])) ?>" <?= $key === 'other' ? 'hidden' : '' ?>>
                                    <i data-series="<?= h($key) ?>"></i><span><?= h($label) ?></span><strong data-overview-value="<?= h($key) ?>">—</strong>
                                </a>
                            <?php endforeach; ?>
                        </div>
                    </div>
                </section>
            </div>
            <section class="overview-schedule">
                <header><h2>Lịch trình sắp tới</h2><a href="<?= h($staffUrl('le-tan-lich-dat')) ?>">Xem lịch hẹn</a></header>
                <div class="overview-chart" data-overview-chart aria-label="Số thú cưng tiếp nhận và bàn giao theo giờ"></div>
                <div class="overview-chart-legend"><span><i data-series="receive"></i>Tiếp nhận</span><span><i data-series="handover"></i>Bàn giao</span></div>
            </section>
        </div>
        <section class="overview-activity">
            <h2 class="overview-section-rule">Hoạt động gần đây</h2>
            <ul data-overview-activity></ul>
        </section>
    </div>
    <div class="overview-status">
        <p data-overview-status role="status"><?= empty($adminPreview) ? 'Đang tải dữ liệu…' : 'Đăng nhập bằng tài khoản lễ tân để xem dữ liệu vận hành.' ?></p>
        <button type="button" class="desktop-button" data-overview-retry hidden>Thử lại</button>
    </div>
</div>
