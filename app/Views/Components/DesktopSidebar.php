<?php
$nameParts = preg_split('/\s+/u', trim($staffName), -1, PREG_SPLIT_NO_EMPTY);
$initials = mb_strtoupper(mb_substr($nameParts[0] ?? '', 0, 1)
    . (count($nameParts) > 1 ? mb_substr(end($nameParts), 0, 1) : ''));
?>
<div class="desktop-brand">
    <img src="tainguyen/images/logo/pawnest-logo.svg" width="32" height="32" alt="">
    <span class="desktop-sidebar-copy"><strong>PawNest</strong><small title="<?= h($branchName) ?>"><?= h($branchName) ?></small></span>
</div>
<nav class="desktop-nav<?= !empty($desktopStaff) ? ' staff-nav' : '' ?>" aria-label="Điều hướng vận hành">
    <?php foreach ($desktopMenu as $item): ?>
        <a href="<?= h($staffUrl($item['route'], $item['params'] ?? [])) ?>" title="<?= h($item['label']) ?>"
            <?= $item['active'] ? 'aria-current="page"' : '' ?>>
            <?= desktopIcon($item['icon']) ?><span class="desktop-sidebar-copy"><?= h($item['label']) ?></span>
        </a>
    <?php endforeach; ?>
</nav>
<div class="desktop-identity">
    <button type="button" class="desktop-account-trigger" data-desktop-toggle="desktop-account"
        aria-controls="desktop-account" aria-expanded="false" aria-label="Menu tài khoản" title="<?= h($staffName) ?>">
        <span class="desktop-avatar" aria-hidden="true"><?= h($initials) ?></span>
        <span class="desktop-sidebar-copy"><strong><?= h($staffName) ?></strong><small><?= h($desktopRoleLabel) ?></small></span>
        <span class="desktop-sidebar-copy"><?= desktopIcon('more') ?></span>
    </button>
    <div id="desktop-account" class="desktop-popover desktop-account" hidden>
        <button type="button" data-desktop-open="desktop-profile"><?= desktopIcon('user') ?> Thông tin tài khoản</button>
        <?php if (empty($adminPreview)): ?>
            <button type="button" data-desktop-open="desktop-logout"><?= desktopIcon('handover') ?> Đăng xuất</button>
        <?php endif; ?>
    </div>
</div>
