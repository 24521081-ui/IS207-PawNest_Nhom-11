<header class="staff-topbar desktop-headbar">
    <button type="button" class="desktop-icon-button" id="desktop-sidebar-toggle" aria-controls="staff-sidebar"
        aria-expanded="true" aria-label="Thu gọn thanh điều hướng" title="Thanh điều hướng"><?= desktopIcon('panel') ?></button>
    <span class="desktop-headbar-divider" aria-hidden="true"></span>
    <h1><?= h($tenTrang) ?></h1>
    <time id="desktop-clock"></time>
    <div class="desktop-notification">
        <button type="button" class="desktop-icon-button" data-desktop-toggle="desktop-notifications"
            aria-controls="desktop-notifications" aria-expanded="false" aria-label="Thông báo" title="Thông báo">
            <?= desktopIcon('bell') ?><i class="desktop-unread" data-desktop-unread hidden></i>
        </button>
        <section class="desktop-popover desktop-notification-panel" id="desktop-notifications" aria-label="Thông báo" hidden>
            <header><h2>Thông báo</h2><button class="desktop-icon-button" type="button" data-desktop-close-popover aria-label="Đóng thông báo"><?= desktopIcon('close') ?></button></header>
            <div class="desktop-notification-filters">
                <button type="button" data-desktop-filter="all" aria-pressed="true">Tất cả</button>
                <button type="button" data-desktop-filter="unread" aria-pressed="false">Chưa đọc <span data-desktop-unread-count></span></button>
                <button type="button" class="desktop-icon-button" data-desktop-read-all disabled title="Đánh dấu tất cả đã đọc"
                    aria-label="Đánh dấu tất cả đã đọc"><?= desktopIcon('read') ?></button>
            </div>
            <p data-desktop-notification-status role="status"></p>
            <ul data-desktop-notification-list></ul>
        </section>
    </div>
</header>
