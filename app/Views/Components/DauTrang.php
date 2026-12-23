<?php /* Header giữ theo bản tham chiếu; điều hướng bằng Router PHP. */ ?>
<header id="header">
<div class="header-inner">
<button class="menu-toggle iconbtn" type="button" aria-expanded="false" aria-label="Điều hướng chính" onclick="toggleMenu(this)">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path d="M3 6h18M3 12h18M3 18h18">
</path>
</svg>
</button>
<a href="index.php?trang=trang-chu" class="logo">
<?php if ($dungDauTrangDongBo): ?>
<svg viewBox="0 0 50 54" fill="currentColor" aria-hidden="true">
<ellipse cx="5.8" cy="22.8" rx="4.4" ry="6.3" transform="rotate(20 5.8 22.8)"></ellipse>
<ellipse cx="15.1" cy="13" rx="5.3" ry="8.3" transform="rotate(12 15.1 13)"></ellipse>
<ellipse cx="30.2" cy="9.1" rx="5.6" ry="8.5" transform="rotate(-4 30.2 9.1)"></ellipse>
<ellipse cx="43.6" cy="17.9" rx="5.1" ry="7.5" transform="rotate(-12 43.6 17.9)"></ellipse>
<path d="M22 26.5c7.2-2 13.5 1.1 18.6 7.9 4.8 6.2 4.9 13.1-.4 15.6-4 2-8.6.3-13.2.7-5.1.4-9.4 3.7-14.5 1.5-5.5-2.4-5.1-9.2-1-15.3 2.7-4.3 6.3-8.9 10.5-10.4Z"></path>
</svg>
<?php else: ?>
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path d="M12 13c-3 0-6 3-6 5s3 3 6 1c3 2 6 1 6-1s-3-5-6-5Z M5 12c-3 0-3-5-1-5s3 5 1 5Z M9 8c-2 0-3-6-1-6s3 6 1 6Z M15 8c-2 0-1-6 1-6s1 6-1 6Z M19 12c-2 0-1-5 1-5s2 5-1 5Z">
</path>
</svg>
<?php endif; ?>
<span>PawNest
</span>
</a>
<nav aria-label="Điều hướng chính">
<?php foreach (['cho'=>'Cho chó', 'meo'=>'Cho mèo'] as $loaiThuCung => $nhanMenu): ?>
<div class="navitem flat-navitem">
    <a class="flat-nav-link" href="<?= h(url('san-pham', ['thu-cung'=>$loaiThuCung])) ?>"><?= h($nhanMenu) ?></a>
    <button class="mobile-expand" type="button" aria-expanded="false" aria-controls="pet-drop-<?= h($loaiThuCung) ?>" onclick="toggleSubmenu(this)">
        <?= h($nhanMenu) ?> <span aria-hidden="true">⌄</span>
    </button>
    <div class="drop flat-drop" id="pet-drop-<?= h($loaiThuCung) ?>">
        <?php foreach (['Thức ăn hạt'=>'Thức ăn hạt', 'Pate / thức ăn ướt'=>'Pate / Thức ăn ướt', 'Đồ chơi'=>'Đồ chơi'] as $boLoc => $nhanBoLoc): ?>
            <a href="<?= h(url('san-pham', ['thu-cung'=>$loaiThuCung, 'loai-sp'=>$boLoc])) ?>"><?= h($nhanBoLoc) ?></a>
        <?php endforeach; ?>
    </div>
</div>
<?php endforeach; ?>
<div class="navitem flat-navitem">
    <a class="flat-nav-link" href="<?= h(url('dich-vu')) ?>">Dịch vụ</a>
    <button class="mobile-expand" type="button" aria-expanded="false" aria-controls="service-drop" onclick="toggleSubmenu(this)">
        Dịch vụ <span aria-hidden="true">⌄</span>
    </button>
    <div class="drop flat-drop" id="service-drop">
        <a href="<?= h(url('dich-vu')) ?>">Tắm &amp; Cắt tỉa lông</a>
        <a href="<?= h(url('luu-tru')) ?>">Lưu trú thú cưng</a>
    </div>
</div>
<div class="navitem">
<a href="index.php?trang=quyen-gop">Quyên góp</a>
</div>
<div class="navitem">
<a href="index.php?trang=chi-nhanh">Chi nhánh</a>
</div>
<div class="navitem store-mobile-booking">
<?php if (!in_array($user['Ma_VT'] ?? null, ['VT02', 'VT03', 'VT04', 'VT05', 'VT06'], true)): ?>
<a href="index.php?trang=dat-lich"><?= $dungDauTrangDongBo ? 'Đặt lịch' : 'Đặt lịch dịch vụ' ?></a>
<?php else: ?>
<a href="index.php?trang=khu-nhan-vien">Khu nhân viên</a>
<?php endif; ?>
</div>
</nav>
<div class="actions">
<button class="iconbtn" aria-label="Tìm sản phẩm" onclick="searchModal()">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path d="m21 21-5-5 M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15">
</path>
</svg>
</button>
<button class="iconbtn" aria-label="Tùy chọn tài khoản" onclick="accountMenu()">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path d="M20 21v-2a7 7 0 0 0-14 0v2 M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10">
</path>
</svg>
<?php if (($user['Ma_VT'] ?? '') === 'VT01'): ?>
<span class="account-notice-badge" data-account-notice-badge hidden aria-hidden="true"></span>
<?php endif; ?>
</button>
<a href="index.php?trang=gio-hang" class="iconbtn" aria-label="Giỏ hàng">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<?php if ($dungDauTrangDongBo): ?>
<path d="M2 4h3l3.5 11.5h11L22 7H6"></path>
<circle cx="10" cy="20" r="1.5"></circle>
<circle cx="18" cy="20" r="1.5"></circle>
<?php else: ?>
<path d="M3 3h2l3 13h11l2-9H6 M9 21h.01 M18 21h.01"></path>
<?php endif; ?>
</svg>
<span class="badge" data-empty>0</span>
</a>
<?php if (in_array($user['Ma_VT'] ?? null, ['VT02', 'VT03', 'VT04', 'VT05', 'VT06'], true)): ?>
<a href="index.php?trang=khu-nhan-vien" class="btn store-header-booking">Khu nhân viên</a>
<?php else: ?>
<a href="index.php?trang=dat-lich" class="btn store-header-booking"><?= $dungDauTrangDongBo ? 'Đặt lịch' : 'Đặt lịch dịch vụ' ?></a>
<?php endif; ?>
</div>
</div>
</header>
