<?php
$menusByRole = [
 'VT03'=>[['Tổng quan','⌂','care-dashboard'],['Công việc của tôi','▦','care-assignments'],['Grooming','✦','care-services'],['Lưu trú','⌂','care-stays'],['Vệ sinh phòng','◌','care-rooms']],
'VT04'=>[['Tồn kho chi nhánh','▤','warehouse-inventory'],['Phiếu nhập kho','＋','warehouse-inbound'],['Phiếu xuất kho','−','warehouse-outbound'],['Kiểm kê','☷','warehouse-stocktake'],['Biến động kho','↕','warehouse-movements'],['Xử lý đơn','▧','warehouse-orders']],
];
$dash = $previewDashboards;
$items = $menusByRole[$roleCode] ?? [];
if (empty($adminPreview) && $roleCode === 'VT03') $items[] = ['Tồn kho chi nhánh','▤','care-ton-kho'];
?>
<div class="staff-brand"><span class="staff-brand-mark" aria-hidden="true">P</span><span><strong>PawNest</strong><small>CARE & HOTEL</small></span></div>
<div class="staff-role-card"><span class="staff-role-icon" aria-hidden="true">✦</span><span><strong><?= h($roleTitle) ?></strong><?php if (empty($adminPreview)): ?><small><?= h($branchName) ?></small><?php endif; ?></span></div>
<nav class="staff-nav" aria-label="Menu <?= h($roleTitle) ?>">
<?php if (empty($adminPreview) && in_array($roleCode,['VT05','VT06'],true)): ?>
<?php if ($roleCode === 'VT06'): ?>
<a class="staff-nav-link <?= $trang === 'system-kho' ? 'is-active' : '' ?>" href="<?= h($staffUrl('system-kho')) ?>" <?= $trang === 'system-kho' ? 'aria-current="page"' : '' ?>><span class="staff-nav-icon">▤</span><span>Kho và chứng từ</span></a>
<?php endif; ?>
<a class="staff-nav-link <?= in_array($trang,['branch-pos','system-pos'],true) ? 'is-active' : '' ?>" href="<?= h($staffUrl($roleCode === 'VT06' ? 'system-pos' : 'branch-pos')) ?>"><span class="staff-nav-icon">₫</span><span>Bán hàng tại quầy</span></a>
<?php endif; ?>
<?php if (isset($managementPages)): ?>
<?php foreach ($managementPages as $key => $item): $active = $managementPage === $key && !in_array($trang,['system-kho','branch-pos','system-pos'],true); ?>
<a class="staff-nav-link <?= $active ? 'is-active' : '' ?>" data-management="<?= h($key) ?>" title="<?= h($item[0]) ?>" href="<?= h($item['url']) ?>" <?= $active ? 'aria-current="page"' : '' ?>><span class="staff-nav-icon" aria-hidden="true"><?= h($item[1]) ?></span><span><?= h($item[0]) ?></span></a>
<?php endforeach; ?>
<?php else: ?>
<?php if (!in_array($roleCode, ['VT03','VT04'], true)): ?><a class="staff-nav-link <?= $trang===($dash[$roleCode]??'')?'is-active':'' ?>" href="<?= h($staffUrl($dash[$roleCode]??'trang-chu')) ?>"><span class="staff-nav-icon" aria-hidden="true">⌂</span><span>Tổng quan</span></a><?php endif; ?>
<span class="staff-nav-caption">NGHIỆP VỤ</span><?php foreach($items as [$label,$icon,$route]):$active=$trang===$route; ?><a class="staff-nav-link <?= $active?'is-active':'' ?>" title="<?= h($label) ?>" href="<?= h($staffUrl($route)) ?>" <?= $active?'aria-current="page"':'' ?>><span class="staff-nav-icon" aria-hidden="true"><?= h($icon) ?></span><span><?= h($label) ?></span></a><?php endforeach; ?><?php endif; ?></nav>
<?php if (empty($adminPreview)): ?>
<div class="staff-sidebar-bottom"><a class="staff-back-link" href="<?= h(url('trang-chu')) ?>">← Website PawNest</a></div>
<?php endif; ?>
