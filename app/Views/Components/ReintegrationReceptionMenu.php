<?php
$menuLeTan = [
    ['label'=>'Tổng quan', 'icon'=>'overview', 'route'=>'le-tan-tong-quan', 'params'=>['tab'=>'overview'], 'active'=>$receptionOverview],
    ['label'=>'Lịch hẹn', 'icon'=>'calendar', 'route'=>'le-tan-lich-dat', 'active'=>!$roomMap && !$receptionServices && !$receptionAssignment && in_array($trang, ['le-tan-lich-dat','le-tan-chi-tiet-lich-dat'], true)],
    ['label'=>'Dịch vụ', 'icon'=>'services', 'route'=>'le-tan-lich-dat', 'params'=>['tab'=>'services','status'=>'Đang Thực Hiện'], 'active'=>$receptionServices || $receptionAssignment || $billingPage || in_array($trang,['le-tan-pos','le-tan-don-hang','le-tan-chi-tiet-don-hang'],true)],
    ['label'=>'Phòng lưu trú', 'icon'=>'rooms', 'route'=>'le-tan-lich-dat', 'params'=>['tab'=>'rooms'], 'active'=>$roomMap],
    ['label'=>'Khách hàng', 'icon'=>'user', 'route'=>'le-tan-khach-hang', 'active'=>in_array($trang,['le-tan-khach-hang','le-tan-chi-tiet-khach-hang','van-hanh-khach-hang'],true)],
];
$receptionIconPaths = [
    'overview'=>'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    'calendar'=>'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
    'services'=>'M5 3h14v18H5zM9 7h6M9 11h6M9 15h6',
    'assignment'=>'M3 6h18M3 12h18M3 18h18M8 3v6m8 0v6m-6 0v6',
    'rooms'=>'M3 18V6m0 9h18v3M4 10h6v5m0-6h8q3 0 3 3v3',
];
$receptionNameParts = preg_split('/\s+/u', trim($staffName));
$receptionInitials = mb_substr($receptionNameParts[0] ?? '',0,1) . (count($receptionNameParts)>1 ? mb_substr(end($receptionNameParts),0,1) : '');
?>
<div class="staff-brand reception-brand">
    <span class="reception-brand-symbol" aria-hidden="true"><?= icon('paw') ?></span>
    <span><strong>PawNest</strong><small><?= h(preg_replace('/^(PawNest|Chi nhánh)\s+/ui', '', $branchName)) ?></small></span>
</div>
<nav class="staff-nav" aria-label="Menu nhân viên lễ tân">
    <?php foreach ($menuLeTan as $item): ?>
    <a class="staff-nav-link <?= $item['active'] ? 'is-active' : '' ?>" title="<?= h($item['label']) ?>" href="<?= h($staffUrl($item['route'], $item['params'] ?? [])) ?>" <?= $item['active'] ? 'aria-current="page"' : '' ?>>
        <span class="staff-nav-icon" aria-hidden="true"><?php if (isset($receptionIconPaths[$item['icon']])): ?><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="<?= h($receptionIconPaths[$item['icon']]) ?>"/></svg><?php else: ?><?= icon($item['icon']) ?><?php endif; ?></span><span><?= h($item['label']) ?></span>
    </a>
    <?php endforeach; ?>
</nav>
<?php if (!$receptionOverview && !$receptionAssignment && !$receptionCalendar): ?>
<div class="reception-service-links" aria-label="Giao dịch dịch vụ">
    <a href="<?= h($staffUrl('le-tan-lich-dat', ['tab'=>'assignments'])) ?>">Phân công</a>
    <a href="<?= h($staffUrl('le-tan-tong-quan')) ?>" title="Thanh toán">Thanh toán</a>
    <a href="<?= h($staffUrl('le-tan-pos')) ?>" title="Bán hàng tại quầy">Bán hàng tại quầy</a>
    <a href="<?= h($staffUrl('le-tan-don-hang')) ?>" title="Đơn hàng">Đơn hàng</a>
</div>
<?php endif; ?>
<?php if ($receptionAssignment): ?>
<details class="assignment-legacy-links"><summary>Giao dịch dịch vụ</summary>
    <a href="<?= h($staffUrl('le-tan-lich-dat', ['tab'=>'services','status'=>'Đang Thực Hiện'])) ?>">Dịch vụ</a>
    <a href="<?= h($staffUrl('le-tan-tong-quan')) ?>">Thanh toán</a>
    <a href="<?= h($staffUrl('le-tan-pos')) ?>">Bán hàng tại quầy</a>
    <a href="<?= h($staffUrl('le-tan-don-hang')) ?>">Đơn hàng</a>
</details>
<?php endif; ?>
<div class="staff-sidebar-bottom reception-identity">
    <button type="button" data-staff-profile class="reception-profile" title="Tài khoản cá nhân">
        <span class="staff-avatar" aria-hidden="true"><?= h($receptionInitials) ?></span>
        <span><strong><?= h($staffName) ?></strong><small>Lễ tân</small></span>
    </button>
    <?php if (empty($adminPreview)): ?>
    <button type="button" id="staff-logout" class="reception-logout" title="Đăng xuất">Đăng xuất</button>
    <?php endif; ?>
    <?php if (!$receptionOverview): ?><a class="staff-back-link" href="<?= h(url('trang-chu')) ?>" title="Về website">← <span>Về website</span></a><?php endif; ?>
</div>
