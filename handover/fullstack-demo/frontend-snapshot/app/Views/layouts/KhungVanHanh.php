<?php
if (empty($adminPreview) && thamSo('backend') !== '1' && ((($user['Ma_VT'] ?? '') === 'VT05' && $trang === 'branch-dashboard' && thamSo('view') === '') || (($user['Ma_VT'] ?? '') === 'VT04' && in_array($trang, ['warehouse-dashboard','warehouse-inventory','warehouse-inbound','warehouse-stocktake'], true)))) { require __DIR__.'/KhungNoiBoMoi.php'; return; }
?>
<?php
if (($user['Ma_VT'] ?? '') === 'VT02' && in_array($trang, ['le-tan-tong-quan','le-tan-lich-dat','le-tan-chi-tiet-lich-dat','le-tan-phan-cong','le-tan-thanh-toan'], true) && !in_array(thamSo('tab'), ['services','history'], true) && ($trang !== 'le-tan-tong-quan' || thamSo('tab') === 'overview')) { require __DIR__.'/KhungLeTanRefined.php'; return; }
?>
<?php
if (!isset($cauHinh['role'])) {
/**
 * Mục đích: Ghép menu, thanh đầu và vùng nội dung công việc nội bộ.
 * Người dùng: Nhân viên lễ tân, Nhân viên kho, Nhân viên chăm sóc, Quản lý chi nhánh, Quản lý tổng chi nhánh theo quyền, chi nhánh và nhiệm vụ.
 * Liên quan: app/Views/VanHanh; app/Views/Components/MenuVanHanh.php; public/tainguyen/VanHanh.css.
 * Hiện trạng: Sườn giao diện, chưa có nội dung hoặc xử lý nghiệp vụ.
 */
?>
<!doctype html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= h($pageTitle) ?> · <?= $laBanXemTruoc ? 'Xem trước PawNest' : 'PawNest' ?></title>
    <link rel="stylesheet" href="tainguyen/Chung.css">
    <link rel="stylesheet" href="tainguyen/ThanhPhan.css">
    <link rel="stylesheet" href="tainguyen/VanHanh.css">
    <link rel="stylesheet" href="tainguyen/ChiTiet.css">
    <script src="js/ChiTiet.js" defer></script>
</head>
<body class="van-hanh">
    <a href="#noi-dung" class="skip-link">Đến nội dung</a>
    <div class="vh-shell">
        <?php require THU_MUC_VIEWS . '/Components/MenuVanHanh.php'; ?>
        <div class="vh-main">
            <header id="header" class="vh-topbar">
                <div class="vh-topbar-label">
                    <button type="button" class="btn outline sm" id="vh-menu-toggle" aria-controls="vh-sidebar" aria-expanded="false">Menu</button>
                    <?php if ($laBanXemTruoc): ?>
                        <strong><?= h($roles[$role]) ?> · <?= $role === 'VT05' ? 'Thảo Điền' : 'Xem trước' ?></strong>
                    <?php else: ?>
                        <strong><?= h($user['Ho_Ten']) ?> · <?= h($roles[$role]) ?><?php if (!empty($user['Ma_CN'])): ?> · <?= h($user['Ma_CN']) ?><?php endif; ?></strong>
                    <?php endif; ?>
                </div>
                <?php if ($laBanXemTruoc): ?>
                <form method="get">
                    <label for="vh-role">Vai trò mẫu</label>
                    <select id="vh-role" name="vai-tro" data-vh-role>
                        <?php foreach ($roles as $key => $label): ?>
                            <option value="<?= h($key) ?>"<?= $key === $role ? ' selected' : '' ?>><?= h($label) ?></option>
                        <?php endforeach; ?>
                    </select>
                    <noscript><button type="submit">Đổi vai trò</button></noscript>
                </form>
                <?php else: ?>
                    <button class="btn outline sm" type="button" onclick="logout()">Đăng xuất</button>
                <?php endif; ?>
            </header>
            <main id="noi-dung" class="vh-content">
                <p class="breadcrumb">PawNest / <?= $laBanXemTruoc ? 'Bản xem trước / ' : '' ?><?= h($pageTitle) ?></p>
                <h1><?= h($pageTitle) ?></h1>
                <?php if (!$laBanXemTruoc): ?>
                    <?php require $fileVanHanh; ?>
                <?php else: ?>
                <p class="notice">Dữ liệu mẫu · Thao tác trong bản xem trước chỉ thay đổi dữ liệu trên trình duyệt.</p>
                <?php if (!$allowed): ?>
                    <section class="panel"><h2>Trang này nằm ngoài phạm vi vai trò mẫu</h2><p>Chọn vai trò có màn thuộc đợt bàn giao để xem trước. Các luồng lễ tân, chăm sóc và kho được giữ cho đợt riêng.</p></section>
                <?php elseif ($role === 'VT01'): ?>
                    <?php require THU_MUC_VIEWS . '/' . $customerScreens[$screen][1]; ?>
                <?php else: ?>
                    <?php require THU_MUC_VIEWS . '/VanHanh/QuanLyXemTruoc.php'; ?>
                <?php endif; ?>
                <?php endif; ?>
            </main>
        </div>
    </div>
    <div id="toast" role="status" aria-live="polite"></div>
    <script src="js/VanHanh.js" defer></script>
    <?php if (!$laBanXemTruoc): ?>
        <div id="modal"></div>
        <script id="pawnest-data" type="application/json"><?= json_encode(['page'=>$trang,'accountId'=>$user['Ma_TK'],'role'=>$role,'csrfToken'=>layCsrfToken(),'products'=>$products,'branches'=>$branches,'paths'=>$paths,'initial'=>$duLieuBanDau], JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?></script>
        <script src="js/Chung.js" defer></script>
        <script src="js/XacThuc.js" defer></script>
        <?php if (!empty($screenData['liveEditor'])): ?><script src="js/VanHanhLuong.js" defer></script><?php endif; ?>
    <?php elseif ($allowed && $role === 'VT01'): ?>
        <div id="modal"></div>
        <?php $trangMau = ['ho-so'=>'tai-khoan-ho-so','dia-chi'=>'tai-khoan-dia-chi','thu-cung'=>'tai-khoan-thu-cung'][$screen]; ?>
        <script id="pawnest-data" type="application/json"><?= json_encode(['page'=>$trangMau, 'accountId'=>'fe-preview', 'role'=>'VT01', 'products'=>[], 'branches'=>[], 'paths'=>[], 'initial'=>['profile'=>['name'=>'Khách hàng mẫu','phone'=>'0900000001','email'=>'khach@example.invalid','address'=>''], 'pets'=>[], 'orders'=>[], 'bookings'=>[], 'donations'=>[], 'cart'=>[]]], JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?></script>
        <script src="js/Chung.js" defer></script>
        <script src="js/<?= h($customerScreens[$screen][2]) ?>.js" defer></script>
    <?php endif; ?>
</body>
</html>
<?php return;
}
$vt02UseUnifiedFrame = ($user['Ma_VT'] ?? '') === 'VT02';
if ($vt02UseUnifiedFrame) ob_start();
/** Khung dùng chung cho các trang vận hành. */
$branchNames = [
    'CN01' => 'PawNest Thảo Điền',
    'CN02' => 'PawNest Phú Nhuận',
    'CN03' => 'PawNest Quận 7',
    'CN04' => 'PawNest Bình Thạnh',
];
$branchCode = (string) ($user['Ma_CN'] ?? '');
$branchName = $branchCode === '' ? 'Toàn hệ thống' : ($branchNames[$branchCode] ?? $branchCode);
if ($branchCode !== '' && empty($adminPreview)) {
    $branchQuery = database()->prepare('SELECT Ten_CN FROM Chi_Nhanh WHERE Ma_CN=?');
    $branchQuery->execute([$branchCode]);
    $branchName = $branchQuery->fetchColumn() ?: $branchCode;
}
$roleCode = (string) ($user['Ma_VT'] ?? '');
$sharedDirectory = $sharedDirectory ?? false;
$roomMap = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && thamSo('tab') === 'rooms';
$billingPage = !empty($adminPreview) && $roleCode === 'VT02' && $trang === 'le-tan-tong-quan';
$billingHistory = $billingPage && thamSo('tab') === 'history';
if ($billingPage) {
    $tenTrang = $billingHistory ? 'Lịch sử giao dịch' : 'Thanh toán';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
if ($roomMap) {
    $tenTrang = 'Trạng thái phòng';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
$staffProfile = $duLieuBanDau['profile'] ?? [];
if (!empty($adminPreview)) {
    // Chỉ đổi thông tin hiển thị, giữ nguyên tài khoản và mã nhân viên dùng cho phân công.
    $profiles = [
        'VT02' => ['Nguyễn Minh Anh', 'minh.anh'],
        'VT03' => ['Trần Quốc Bảo', 'quoc.bao'],
        'VT04' => ['Lê Hà My', 'ha.my'],
        'VT05' => ['Nguyễn An', 'nguyen.an'],
        'VT06' => ['Đỗ Thanh Hà', 'thanh.ha'],
    ];
    [$name, $alias] = $profiles[$roleCode] ?? ['Nhân viên', 'nhan.vien'];
    $staffProfile['name'] = $name;
    $staffProfile['email'] = $alias . '@example.local';
}
$staffName = (string) ($staffProfile['name'] ?? 'Nhân viên');
$branchServiceCatalog = $roleCode === 'VT05' && $trang === 'branch-dashboard' && thamSo('view') === 'services';
$serviceLive = !$branchServiceCatalog && empty($adminPreview) && in_array($trang, [
    'le-tan-lich-dat','le-tan-chi-tiet-lich-dat','le-tan-tong-quan','le-tan-phan-cong','le-tan-thanh-toan','care-dashboard',
    'care-assignments','care-services','care-stays','care-rooms','care-pets',
    'branch-dashboard','branch-bookings','branch-reports','branch-rooms','system-dashboard','system-reports','system-rooms'
], true) && in_array(thamSo('view'), ['', 'services', 'stays', 'reports', 'bookings'], true);
$staffOrderLive=empty($adminPreview)&&in_array($trang,['le-tan-don-hang','le-tan-chi-tiet-don-hang','branch-orders','system-orders'],true);
if($staffOrderLive)$fileNoiDung=THU_MUC_VIEWS.'/VanHanh/DonHang/VanHanh.php';
if ($branchServiceCatalog) {
    $fileNoiDung = THU_MUC_VIEWS . '/VanHanh/DanhMucDichVuChiNhanh.php';
} elseif ($serviceLive) {
    $fileNoiDung = THU_MUC_VIEWS . '/VanHanh/VongDoiDichVu.php';
    $billingPage = false;
    $billingHistory = false;
}
$staffAsset = static fn(string $path): string => $path . '?v=' . filemtime(THU_MUC_GOC . '/public/' . $path);
$roleTitles = ['VT02'=>'Nhân viên lễ tân','VT03'=>'Nhân viên chăm sóc','VT04'=>'Nhân viên kho','VT05'=>'Quản lý chi nhánh','VT06'=>'Tổng quản lý'];
$roleTitle = $roleTitles[$roleCode] ?? 'Khu vực vận hành';
$staffUrl = static function (string $route, array $params = []) use ($adminPreview, $roleCode): string {
    $query = $params;
    if ($adminPreview) $query['previewRole'] = $roleCode;
    return url($route, $query);
};
if ($roleCode === 'VT04' && in_array($trang, ['warehouse-dashboard', 'warehouse-products'], true)) {
    header('Location: ' . $staffUrl('warehouse-inventory'));
    exit;
}
if ($serviceLive && in_array($trang, ['care-assignments','care-services','care-stays'], true)) {
    $tenTrang = 'Công việc của tôi';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
$khoTrucTiep = empty($adminPreview) && in_array($trang, ['warehouse-inventory','warehouse-products','warehouse-inbound','warehouse-outbound',
    'warehouse-stocktake','warehouse-movements','warehouse-orders','branch-approvals','le-tan-pos',
    'le-tan-ton-kho','care-ton-kho','branch-kho','system-kho','branch-pos','system-pos'], true);
$stocktakePage = !$khoTrucTiep && $roleCode === 'VT04' && $trang === 'warehouse-stocktake';
if (in_array($roleCode, ['VT05','VT06'], true)) {
    $originalTitle = $tenTrang;
    require THU_MUC_VIEWS . '/Components/ManagementPages.php';
    if ($sharedDirectory || $staffOrderLive || $trang === 'branch-bookings') {
        if ($trang === 'van-hanh-khach-hang') $managementPage = 'customers';
        if ($trang === 'van-hanh-nhan-vien') $managementPage = 'employees';
        $tenTrang = $originalTitle;
        $tieuDeTrang = $tenTrang . ' | PawNest';
    }
}
$giaoTraTrucTiep = empty($adminPreview) && isset($cauHinh['phanHeGiaoTra']);
$donQuanLyTrucTiep = $giaoTraTrucTiep || (empty($adminPreview) && in_array($trang, ['quan-ly-don-mua','quan-ly-chi-tiet-don-mua'], true));
if ($khoTrucTiep || $donQuanLyTrucTiep) {
    $tenTrang = $cauHinh['ten'];
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
?>
<!doctype html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Khu vực vận hành PawNest.">
    <title><?= h($tieuDeTrang) ?></title>
    <link rel="icon" href="tainguyen/images/logo/dog.svg" type="image/svg+xml">
    <link rel="stylesheet" href="tainguyen/VanHanhBase.css">
    <link rel="stylesheet" href="tainguyen/VanHanh.css">
    <link rel="stylesheet" href="tainguyen/AdminConsole.css">
    <link rel="stylesheet" href="tainguyen/ServiceWorkspace.css">
    <?php if (in_array($roleCode, ['VT02', 'VT03', 'VT04'], true)): ?><link rel="stylesheet" href="tainguyen/StaffOpsTheme.css"><?php endif; ?>
    <?php if ($roleCode === 'VT03'): ?><link rel="stylesheet" href="<?= h($staffAsset('tainguyen/ChamSoc.css')) ?>"><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/MenuTaiKhoan.css">
    <?php if (isset($managementPage)): ?><link rel="stylesheet" href="tainguyen/Management.css"><?php if ($serviceLive && $managementPage === 'dashboard'): ?><link rel="stylesheet" href="tainguyen/TongQuanKinhDoanh.css"><?php endif; ?><?php endif; ?>
    <?php if ($roleCode === 'VT02'): ?><link rel="stylesheet" href="<?= h($staffAsset('tainguyen/ThuNgan.css')) ?>"><?php endif; ?>
    <?php if ($roomMap): ?><link rel="stylesheet" href="tainguyen/PhongLeTan.css"><?php endif; ?>
    <?php if ($stocktakePage): ?>
        <link rel="stylesheet" href="tainguyen/Stocktake.css">
        <script src="js/Stocktake.js" defer></script>
    <?php endif; ?>
    <?php if ($serviceLive && $trang === 'care-dashboard'): ?><link rel="stylesheet" href="tainguyen/LichChamSoc.css"><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/ChiTiet.css">
    <?php if ($branchServiceCatalog): ?><link rel="stylesheet" href="tainguyen/DichVuChiNhanh.css"><?php endif; ?>
    <link rel="stylesheet" href="<?= h($staffAsset('tainguyen/BangCuon.css')) ?>">
    <script src="js/ChiTiet.js" defer></script>
</head>
<body class="staff-body<?= $serviceLive||$staffOrderLive||$sharedDirectory?' service-workspace-live':'' ?> role-<?= h(strtolower($roleCode)) ?><?= in_array($roleCode, ['VT02', 'VT03', 'VT04'], true) ? ' staff-ops-theme' : '' ?><?= !empty($adminPreview) ? ' is-preview' : '' ?>">
    <a class="skip-link" href="#staff-main">Đến nội dung chính</a>
    <div class="staff-shell">
        <aside class="staff-sidebar" id="staff-sidebar" aria-label="Điều hướng vận hành">
            <div class="staff-brand">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 13c-3 0-6 3-6 5s3 3 6 1c3 2 6 1 6-1s-3-5-6-5Z M5 12c-3 0-3-5-1-5s3 5 1 5Z M9 8c-2 0-3-6-1-6s3 6 1 6Z M15 8c-2 0-1-6 1-6s1 6-1 6Z M19 12c-2 0-1-5 1-5s2 5-1 5Z">
                </path>
                </svg>
                <span>PawNest</span>
                <button class="staff-menu-toggle" id="staff-menu-close" type="button" aria-controls="staff-sidebar" aria-label="Thu gọn menu">‹</button>
            </div>
            <div class="staff-context">
                <div class="staff-clock" hidden>
                    <span class="staff-clock-date"></span>
                    <time></time>
                </div>
                <div class="staff-branch"><?= h($branchName) ?></div>
                <?php if (empty($adminPreview) && in_array($roleCode,['VT02','VT03','VT05','VT06'],true)): ?>
                <details class="service-alerts"><summary>Thông báo <span id="service-alert-count">…</span></summary><div id="service-alert-list" aria-live="polite">Đang tải…</div></details>
                <?php endif; ?>
            </div>
            <?php require THU_MUC_VIEWS . '/Components/' . ($roleCode === 'VT02' ? 'MenuVanHanh.php' : 'MenuQuanTri.php'); ?>
            <div class="staff-account">
                <?php require THU_MUC_VIEWS . '/Components/TaiKhoanHeader.php'; ?>
            </div>
        </aside>
        <div class="staff-main-column">
            <button class="staff-menu-toggle" id="staff-menu-toggle" type="button" aria-controls="staff-sidebar" aria-label="Mở menu" aria-expanded="false">
                <span></span><span></span><span></span>
            </button>
            <main id="staff-main" class="staff-content">
                <div class="staff-content-inner<?= $sharedDirectory ? ' van-hanh' : '' ?>">
                    <?php if ($roleCode === 'VT02' && in_array($trang,['le-tan-pos','le-tan-don-hang','le-tan-chi-tiet-don-hang'],true)): ?>
                        <a class="staff-button staff-button-light" href="<?= h($staffUrl($trang==='le-tan-pos'?'le-tan-don-hang':'le-tan-pos')) ?>"><?= $trang==='le-tan-pos'?'Đơn hàng trực tuyến':'Bán hàng tại quầy' ?> →</a>
                    <?php elseif ($roleCode === 'VT04' && in_array($trang,['warehouse-inbound','warehouse-outbound'],true)): ?>
                        <a class="admin-button secondary" href="<?= h($staffUrl($trang==='warehouse-inbound'?'warehouse-outbound':'warehouse-inbound')) ?>"><?= $trang==='warehouse-inbound'?'Phiếu xuất kho':'Phiếu nhập kho' ?> →</a>
                    <?php elseif ($serviceLive && ($managementPage ?? '') === 'dashboard'): ?>
                        <div id="sales-overview" class="mg"></div>
                    <?php endif; ?>
                    <?php if ($billingPage): ?>
                        <a class="staff-button staff-button-light bill-history-link" href="<?= h($staffUrl('le-tan-tong-quan', $billingHistory ? [] : ['tab'=>'history'])) ?>">
                            <?php if ($billingHistory): ?>
                            Thanh toán
                            <?php else: ?>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                                <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
                            </svg>
                            Lịch sử giao dịch
                            <?php endif; ?>
                        </a>
                    <?php endif; ?>
                    <?php if ($roomMap && !$serviceLive): ?>
                        <section id="reception-rooms" aria-label="Sơ đồ phòng lưu trú">Đang tải sơ đồ phòng…</section>
                    <?php else: ?>
                        <?php require $fileNoiDung; ?>
                    <?php endif; ?>
                </div>
            </main>
        </div>
    </div>
    <div class="staff-sidebar-backdrop" id="staff-sidebar-backdrop" hidden></div>
    <div id="modal"></div>
    <div id="toast" role="status" aria-live="polite"></div>
    <script id="pawnest-data" type="application/json"><?= json_encode([
        'products' => $products,
        'groups' => $groups,
        'branches' => $branches,
        'addresses' => $addresses,
        'services' => $services,
        'rooms' => $rooms,
        'initial' => array_replace($duLieuBanDau, ['profile' => $staffProfile]),
        'paths' => $paths,
        'page' => $trang,
        'accountId' => $user['Ma_TK'] ?? null,
        'role' => $user['Ma_VT'] ?? null,
        'csrfToken' => $adminPreview ? null : layCsrfToken(),
        'managementPage' => $managementPage ?? null,
        'managementTabs' => $managementTabs ?? [],
        'managementUrls' => array_map(static fn($item) => $item['url'], $managementPages ?? []),
        'admin' => ['roleCode'=>$roleCode, 'roleTitle'=>$roleTitle, 'page'=>$cauHinh['adminPage'] ?? 'dashboard', 'pageTitle'=>$tenTrang, 'description'=>$cauHinh['moTa'] ?? '', 'branchCode'=>$branchCode, 'branchName'=>$branchName, 'employeeId'=>$user['Ma_NV'] ?? null, 'preview'=>(bool)($adminPreview ?? false)],
        'reception' => [
            'branchCode' => $branchCode,
            'branchName' => $branchName,
            'staffName' => $staffName,
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
    <script src="js/Chung.js" defer></script>
    <script src="js/XacThuc.js" defer></script>
    <?php if ($roleCode === 'VT02'): ?><script src="<?= h($staffAsset('js/HoaDonVanHanh.js')) ?>" defer></script><?php endif; ?>
    <script src="js/BangCuon.js" defer></script>
    <script src="js/MenuVanHanh.js" defer></script>
    <script src="js/DongHoVanHanh.js" defer></script>
    <?php if ($roleCode === 'VT03'): ?><script src="js/AnhVeSinh.js" defer></script><?php endif; ?>
    <?php if (empty($adminPreview) && in_array($roleCode,['VT02','VT03','VT05','VT06'],true)): ?><script src="js/ServiceHeader.js" defer></script><?php endif; ?>
    <?php if ($sharedDirectory): ?>
    <script src="js/VanHanh.js" defer></script>
    <?php if (!empty($screenData['liveEditor'])): ?><script src="js/VanHanhLuong.js" defer></script><?php endif; ?>
    <?php elseif ($staffOrderLive): ?>
    <script src="<?= h($staffAsset('js/DonHangVanHanh.js')) ?>" defer></script>
    <?php elseif ($branchServiceCatalog): ?>
    <?php if (!$adminPreview): ?><script src="js/DichVuChiNhanh.js" defer></script><?php endif; ?>
    <?php elseif ($serviceLive): ?>
    <?php if ($trang === 'care-dashboard'): ?><script src="js/LichChamSoc.js" defer></script><?php endif; ?>
    <?php if (($managementPage ?? '') === 'dashboard'): ?><script src="js/TongQuanKinhDoanh.js" defer></script><?php endif; ?>
    <script src="<?= h($staffAsset('js/VongDoiDichVu.js')) ?>" defer></script>
    <?php else: ?>
    <?php if (isset($managementPage) && !$khoTrucTiep && !$donQuanLyTrucTiep): ?>
    <script src="js/StaffDemo.js" defer></script>
    <script src="js/Management.js" defer></script>
    <?php endif; ?>
    <?php if (!$giaoTraTrucTiep && in_array($roleCode, ['VT02','VT03','VT04'], true)): ?>
    <script src="js/StaffDemo.js" defer></script>
    <?php endif; ?>
    <?php if ($giaoTraTrucTiep): ?>
    <?php elseif ($khoTrucTiep): ?><script src="<?= h($staffAsset('js/Kho.js')) ?>" defer></script>
    <?php elseif (!$donQuanLyTrucTiep): ?>
    <?php if ($roleCode === 'VT02'): ?><script src="<?= h($staffAsset('js/ThuNgan.js')) ?>" defer></script><script src="<?= h($staffAsset('js/LeTan.js')) ?>" defer></script><?php else: ?><script src="<?= h($staffAsset('js/AdminConsole.js')) ?>" defer></script><?php endif; ?>
    <?php endif; ?>
    <?php if (in_array($trang, ['quan-ly-don-mua','quan-ly-chi-tiet-don-mua'], true)): ?>
    <script src="<?= h($staffAsset('js/DonHangVanHanh.js')) ?>" defer></script>
    <?php endif; ?>
    <?php if ($roomMap): ?>
    <script src="<?= h($staffAsset('js/AdminConsole.js')) ?>" defer></script>
    <script src="js/PhongLeTan.js" defer></script>
    <?php endif; ?>
    <?php endif; ?>
</body>
</html>

<?php if (!empty($vt02UseUnifiedFrame)) { $vt02Html = ob_get_clean(); require __DIR__ . "/FrameLeTanMoi.php"; } ?>
