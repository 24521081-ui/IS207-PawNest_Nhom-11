<?php
/** One menu in the original staff shell. Entries only target existing role routes. */
$menuGroups = [];
$menuAdd = static function (string $group, string $label, string $glyph, string $route, array $params = [], bool $active = false, ?string $management = null) use (&$menuGroups, $staffUrl, $roleCode): void {
    $aliases=['system-branches'=>'van-hanh-chi-nhanh','system-services'=>'van-hanh-grooming','system-room-types'=>'van-hanh-loai-phong','system-returns'=>'tong-quan-ly-tra-hang']; if (isset($aliases[$route])) $route=$aliases[$route];
    if ($route==='system-employees') { $route='system-dashboard'; $params=['workspace'=>'workforce']; }
    if ($roleCode==='VT05' && $route==='branch-employees') { $route='branch-dashboard'; $params=['workspace'=>'employees']; }
    if ($route==='branch-info') { $route='branch-dashboard'; $params=['workspace'=>'info']; }
    if ($roleCode==='VT05' && $route==='branch-dashboard' && ($params['view']??'')==='inventory') $params=['workspace'=>'inventory'];
    $params = array_replace(array_fill_keys(['view','id','tab','bill','q','queue','status','date','kind','page','careDetail','executiveBranch','executivePeriod'],null),$params);
    $menuGroups[$group][] = ['label'=>$label,'glyph'=>$glyph,'url'=>$staffUrl($route,$params),'active'=>$active,'management'=>$management];
};
if ($roleCode === 'VT02') {
    $menuAdd('TỔNG QUAN','Tổng quan','⌂','le-tan-tong-quan',['tab'=>'overview'],$receptionOverview);
    $menuAdd('DỊCH VỤ & LƯU TRÚ','Lịch hẹn','▦','le-tan-lich-dat',[], $receptionCalendar || $trang === 'le-tan-chi-tiet-lich-dat');
    $menuAdd('DỊCH VỤ & LƯU TRÚ','Dịch vụ','✦','le-tan-lich-dat',['tab'=>'services','status'=>'Đang Thực Hiện'],$receptionServices || ($trang === 'le-tan-lich-dat' && thamSo('queue') === 'fees'));
    $menuAdd('DỊCH VỤ & LƯU TRÚ','Phân công','☷','le-tan-lich-dat',['tab'=>'assignments'],$receptionAssignment);
    $menuAdd('DỊCH VỤ & LƯU TRÚ','Phòng lưu trú','⌂','le-tan-lich-dat',['tab'=>'rooms'],$roomMap);
    $menuAdd('GIAO DỊCH','Thanh toán','▤','le-tan-tong-quan',[],$billingPage);
    $menuAdd('GIAO DỊCH','Bán hàng tại quầy','＋','le-tan-pos',[],$trang === 'le-tan-pos');
    $menuAdd('GIAO DỊCH','Đơn hàng','▧','le-tan-don-hang',[],in_array($trang,['le-tan-don-hang','le-tan-chi-tiet-don-hang'],true));
    $menuAdd('KHÁCH HÀNG','Khách hàng & thú cưng','♧','le-tan-khach-hang',[],in_array($trang,['le-tan-khach-hang','le-tan-chi-tiet-khach-hang'],true));
} elseif ($roleCode === 'VT03') {
    foreach ([['Lịch được phân công','▦','care-assignments'],['Dịch vụ đang thực hiện','✦','care-services'],['Hồ sơ thú cưng','♧','care-pets'],['Nhật ký lưu trú','▤','care-stays'],['Vệ sinh phòng','◌','care-rooms']] as [$label,$glyph,$route]) {
        $menuAdd('CHĂM SÓC & LƯU TRÚ',$label,$glyph,$route,[],$trang === $route);
    }
    $menuAdd('TÀI KHOẢN','Hồ sơ cá nhân','◎','care-profile',[],$trang === 'care-profile');
} elseif ($roleCode === 'VT04') {
    foreach ([['TỔNG QUAN','Tổng quan','⌂','warehouse-dashboard'],['KHO HÀNG','Tồn kho chi nhánh','▤','warehouse-inventory'],['KHO HÀNG','Phiếu nhập kho','＋','warehouse-inbound'],['KHO HÀNG','Phiếu xuất kho','−','warehouse-outbound'],['KHO HÀNG','Kiểm kê','☷','warehouse-stocktake'],['KHO HÀNG','Biến động kho','↕','warehouse-movements'],['ĐƠN HÀNG','Xử lý đơn','▧','warehouse-orders'],['TÀI KHOẢN','Hồ sơ cá nhân','◎','warehouse-profile']] as [$group,$label,$glyph,$route]) {
        $menuAdd($group,$label,$glyph,$route,[],$trang === $route);
    }
} else {
    // Reuse managementPage exactly: the legacy Management renderer consumes this key.
    $legacy = $legacyManagementPages ?? [];
    $entries = $managementPages;
    if ($roleCode === 'VT06') {
        // Report URLs already redirect to the new overview: keep one overview entry.
        $entries = array_intersect_key($entries,array_flip(['dashboard','branches']));
        $entries['employees'] = ['Nhân sự','♙','system-employees'];
        foreach (['products'=>['Hàng hóa & cung ứng','◈'], 'services'=>['Dịch vụ grooming','✦'], 'room-types'=>['Loại phòng','▦'], 'customers'=>['Khách hàng & thú cưng','♧'], 'donations'=>['Quyên góp','♡'], 'returns'=>['Trả hàng và hoàn tiền','↩']] as $key=>$entry) $entries[$key] = [...$entry,'system-'.$key];
    }
    $routePrefix = $roleCode === 'VT06' ? 'system-' : 'branch-';
    $groupByKey = ['dashboard'=>'TỔNG QUAN','branches'=>'HỆ THỐNG','employees'=>'NHÂN SỰ','accounts'=>'NHÂN SỰ','bookings'=>'DỊCH VỤ & LƯU TRÚ','rooms'=>'DỊCH VỤ & LƯU TRÚ','services'=>'DỊCH VỤ & LƯU TRÚ','room-types'=>'DỊCH VỤ & LƯU TRÚ','materials'=>'DỊCH VỤ & LƯU TRÚ','products'=>'HÀNG HÓA & GIAO DỊCH','inventory'=>'HÀNG HÓA & GIAO DỊCH','approvals'=>'HÀNG HÓA & GIAO DỊCH','donations'=>'BÁO CÁO & QUYÊN GÓP','reports'=>'BÁO CÁO & QUYÊN GÓP','info'=>'CHI NHÁNH'];
    foreach ($entries as $key=>$item) {
        $route = $roleCode === 'VT06' && isset($item[2]) ? $item[2] : $routePrefix . ($item[2] ?? $key);
        $params = $roleCode === 'VT05' && isset($item[2]) ? ['view'=>$key] : [];
        $active = $roleCode === 'VT06' ? $trang === $route : ($trang === $route && ($managementPage === $key || $key === 'info'));
        if ($roleCode === 'VT05' && $branchGoods && in_array($key,['products','inventory','approvals'],true)) $active = ($key === ['orders'=>'products','inventory'=>'inventory','documents'=>'approvals'][$goodsTab]);
        $aliases=['system-branches'=>'van-hanh-chi-nhanh','system-services'=>'van-hanh-grooming','system-room-types'=>'van-hanh-loai-phong','system-returns'=>'tong-quan-ly-tra-hang']; if (isset($aliases[$route])) $active=$trang===$aliases[$route];
        if ($roleCode==='VT06' && in_array($key,['dashboard','employees'],true)) $active=$key==='employees'?$workforcePage:$executiveOverview;
        if ($roleCode==='VT05' && in_array($key,['dashboard','employees','info'],true)) $active=$key==='dashboard'?$branchOverview:($key==='employees'?$branchEmployees:$branchInfo);
        $menuAdd($groupByKey[$key] ?? 'KHÁCH HÀNG',$item[0],$item[1],$route,$params,$active,$roleCode === 'VT06' && !$executiveShell ? $managementPage : $key);
    }
    if (false && $roleCode === 'VT05') {
        foreach ([['Đơn hàng','▧','branch-orders'],['Khách hàng & thú cưng','♧','branch-customers']] as [$label,$glyph,$route]) {
            $menuAdd('KHÁCH HÀNG',$label,$glyph,$route,[],$trang === $route,$managementPage);
        }
    }
    // Some legacy routes default managementPage to dashboard; mark only the real route active.
    $legacyRoute = $roleCode === 'VT06' ? in_array($trang,['system-products','system-services','system-room-types','system-customers','system-donations','system-returns','system-profile'],true) : in_array($trang,['branch-orders','branch-customers','branch-profile'],true);
    if ($legacyRoute) foreach ($menuGroups as &$groupEntries) foreach ($groupEntries as &$entry) {
        if ($entry['management'] === 'dashboard' && strpos($entry['url'],'trang='.$routePrefix.'dashboard') !== false) $entry['active'] = false;
    }
    unset($groupEntries,$entry);
    // Profile remains accessible through the original bottom identity.
}
?>
<div class="staff-brand reception-brand"><span class="reception-brand-symbol" aria-hidden="true"><?= icon('paw') ?></span><span><strong>PawNest</strong><small><?= h(preg_replace('/^PawNest\s+/u', '', $branchName)) ?></small></span></div>
<nav class="staff-nav" aria-label="Menu <?= h($roleTitle) ?>">
<?php foreach ($menuGroups as $groupEntries): foreach ($groupEntries as $entry): ?>
<a class="staff-nav-link <?= $entry['active'] ? 'is-active' : '' ?>" href="<?= h($entry['url']) ?>" title="<?= h($entry['label']) ?>" <?= $entry['active'] ? 'aria-current="page"' : '' ?>><span class="staff-nav-icon" aria-hidden="true"><?= h($entry['glyph']) ?></span><span><?= h($entry['label']) ?></span></a>
<?php endforeach; endforeach; ?>
</nav>
<details class="exec-nav-group"><summary>Nghiệp vụ khác</summary>
<?php foreach (['accounts'=>'Tài khoản nhân viên','materials'=>'Định mức vật tư','donations'=>'Quyên góp','inventory'=>'Kho hàng','approvals'=>'Phê duyệt phiếu kho'] as $key=>$label): $item=$legacyManagementPages[$key]??null; if (!$item) continue; ?>
<a href="<?= h($staffUrl('branch-'.($item[2]??$key),isset($item[2])?['view'=>$key]:[])) ?>"><?= h($label) ?></a>
<?php endforeach; ?>
<a href="<?= h($staffUrl('branch-orders')) ?>">Đơn hàng</a><a href="<?= h($staffUrl('branch-customers')) ?>">Khách hàng &amp; thú cưng</a>
</details>
<div class="staff-sidebar-bottom reception-identity"><a class="reception-profile" href="<?= h($staffUrl('branch-profile')) ?>"><span class="staff-avatar" aria-hidden="true"><?= h(mb_substr($staffName,0,1)) ?></span><span><strong><?= h($staffName) ?></strong><small><?= h($roleTitle) ?></small></span></a></div>
