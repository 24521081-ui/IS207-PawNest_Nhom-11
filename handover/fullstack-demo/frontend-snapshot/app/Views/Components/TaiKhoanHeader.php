<?php
$accountRole = $user['Ma_VT'];
$accountName = $staffName ?? $user['Ho_Ten'];
$accountTitle = $roleTitle ?? $user['Ten_VT'] ?? 'Khách hàng';
$accountInitial = preg_split('//u', $accountName, -1, PREG_SPLIT_NO_EMPTY)[0] ?? 'P';
$profileRoute = [
    'VT01' => 'tai-khoan-ho-so',
    'VT02' => 'le-tan-tong-quan',
    'VT03' => 'care-profile',
    'VT04' => 'warehouse-profile',
    'VT05' => 'branch-profile',
    'VT06' => 'system-profile',
][$accountRole];
$inStaffLayout = isset($staffUrl);
$profileUrl = $inStaffLayout ? $staffUrl($profileRoute) : url($profileRoute);
if (!$inStaffLayout && $accountRole === 'VT02') $profileUrl .= '#staff-profile';
?>
<details class="account-menu">
    <summary class="staff-account-info" aria-label="Tài khoản của <?= h($accountName) ?>, <?= h($accountTitle) ?>">
        <span class="staff-avatar" aria-hidden="true"><?= h($accountInitial) ?></span>
        <span class="account-identity"><strong><?= h($accountName) ?></strong><small><?= h($accountTitle) ?></small></span>
        <?= icon('chevron') ?>
    </summary>
    <div class="account-pop">
        <?php if ($inStaffLayout && $accountRole === 'VT02'): ?>
            <button type="button" data-staff-profile><?= icon('user') ?>Tài khoản cá nhân</button>
        <?php else: ?>
            <a href="<?= h($profileUrl) ?>"><?= icon('user') ?>Tài khoản cá nhân</a>
        <?php endif; ?>
        <?php if ($inStaffLayout && empty($adminPreview)): ?>
            <a href="<?= h(url('trang-chu')) ?>"><?= icon('home') ?>Website PawNest</a>
        <?php endif; ?>
        <?php if (!empty($adminPreview)): ?>
            <a class="account-logout" href="<?= h(url('trang-chu')) ?>">
        <?php else: ?>
            <button class="account-logout" type="button" <?= $inStaffLayout ? 'id="staff-logout"' : 'onclick="logout()"' ?>>
        <?php endif; ?>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5m6-14 5 5-5 5M9 12h12"/>
            </svg>
            Đăng xuất
        <?= !empty($adminPreview) ? '</a>' : '</button>' ?>
    </div>
</details>
