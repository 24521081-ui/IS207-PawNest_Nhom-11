<?php
$menu = [
    'tai-khoan' => ['Tổng quan', 'home'],
    'tai-khoan-lich-dat' => ['Lịch đặt của tôi', 'clock'],
    'tai-khoan-don-hang' => ['Đơn hàng', 'cart'],
    'tai-khoan-thu-cung' => ['Thú cưng của tôi', 'paw'],
    'tai-khoan-ho-so' => ['Thông tin cá nhân', 'user'],
    'tai-khoan-dia-chi' => ['Địa chỉ nhận hàng', 'pin'],
    'tai-khoan-quyen-gop' => ['Lịch sử quyên góp', 'heart'],
];
$accountName = trim((string) ($user['Ho_Ten'] ?? ''));
$accountWords = preg_split('/\s+/u', $accountName, -1, PREG_SPLIT_NO_EMPTY) ?: [];
$accountInitials = mb_strtoupper(implode('', array_map(static fn($word) => mb_substr($word, 0, 1), array_slice($accountWords, -2))));
?>
<aside class="account-nav" aria-label="Tài khoản khách hàng">
    <div class="account-nav-profile">
        <span class="account-nav-avatar" aria-hidden="true"><?= h($accountInitials) ?></span>
        <div><strong><?= h($accountName ?: 'Khách hàng') ?></strong>
            <?php if (!empty($user['SDT'])): ?><small><?= h($user['SDT']) ?></small><?php endif; ?>
        </div>
    </div>
    <nav class="account-nav-links" aria-label="Điều hướng tài khoản">
    <?php foreach ($menu as $key => [$label, $icon]): ?>
        <?php $active = $trang === $key || str_replace(['-chi-tiet-', '-them-', '-sua-'], '-', $trang) === $key; ?>
        <?php if ($key === 'tai-khoan-ho-so'): ?><hr><?php endif; ?>
        <a href="<?= h(url($key)) ?>"<?= $active ? ' class="active" aria-current="page"' : '' ?>>
            <?= icon($icon) ?><span><?= h($label) ?></span>
            <?php if ($key === 'tai-khoan-lich-dat'): ?>
                <span class="account-nav-count" data-account-upcoming hidden></span>
            <?php endif; ?>
        </a>
    <?php endforeach; ?>
    </nav>
</aside>
