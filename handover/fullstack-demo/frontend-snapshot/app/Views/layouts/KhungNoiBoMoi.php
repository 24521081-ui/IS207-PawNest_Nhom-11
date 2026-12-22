<?php
/** Khung dùng chung cho các trang vận hành. */
$branchNames = [
    'CN01' => 'PawNest Thảo Điền',
    'CN02' => 'PawNest Phú Nhuận',
    'CN03' => 'PawNest Quận 7',
    'CN04' => 'PawNest Bình Thạnh',
];
$branchCode = (string) ($user['Ma_CN'] ?? '');
$branchName = $branchCode === '' ? 'Toàn hệ thống' : ($branchNames[$branchCode] ?? 'Chi nhánh chưa được gán');
$roleCode = (string) ($user['Ma_VT'] ?? '');
// Đường dẫn tổng quan cũ vẫn mở lịch chăm sóc trong cùng phiên.
if ($roleCode === 'VT03' && $trang === 'care-dashboard') {
    $trang = 'care-assignments';
    $cauHinh = $danhSachTrang[$trang];
    $tenTrang = $cauHinh['ten'];
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
$roomMap = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && thamSo('tab') === 'rooms';
$receptionOverview = $roleCode === 'VT02' && $trang === 'le-tan-tong-quan' && thamSo('tab') === 'overview';
$billingPage = $roleCode === 'VT02' && $trang === 'le-tan-tong-quan' && !$receptionOverview;
$paymentWorkspace = $roleCode === 'VT02' && (($billingPage && thamSo('tab') !== 'history') || $trang === 'le-tan-pos');
$receptionServices = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && thamSo('tab') === 'services';
$receptionAssignment = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && thamSo('tab') === 'assignments';
$receptionCalendar = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && !$roomMap && !$receptionServices && !$receptionAssignment && thamSo('queue') !== 'fees';
$receptionLive = $roleCode === 'VT02' && empty($adminPreview)
    && in_array($trang, ['le-tan-tong-quan','le-tan-lich-dat','le-tan-chi-tiet-lich-dat','le-tan-phan-cong','le-tan-thanh-toan'], true)
    && is_file(dirname(__DIR__, 3) . '/public/api/dich-vu-dat-lich.php');
$receptionServiceLive = $receptionLive && !$paymentWorkspace && !$receptionOverview && !$receptionCalendar && !$receptionAssignment && !$roomMap
    && in_array($trang, ['le-tan-lich-dat','le-tan-chi-tiet-lich-dat','le-tan-phan-cong','le-tan-thanh-toan','le-tan-tong-quan'], true);
if ($receptionOverview) $tenTrang = 'Tổng quan';
if ($receptionServices) $tenTrang = 'Dịch vụ';
if ($receptionAssignment) $tenTrang = 'Phân công';
if ($receptionCalendar) $tenTrang = 'Lịch hẹn';
if ($receptionOverview || $receptionServices || $receptionAssignment || $receptionCalendar) $tieuDeTrang = $tenTrang . ' | PawNest';
$billingHistory = $billingPage && thamSo('tab') === 'history';
if ($billingPage) {
    $tenTrang = $billingHistory ? 'Lịch sử giao dịch' : 'Thanh toán';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
if ($paymentWorkspace) {
    $tenTrang = 'Thanh toán';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
if ($roomMap) {
    $tenTrang = 'Phòng lưu trú';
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
$roleTitles = ['VT02'=>'Nhân viên lễ tân','VT03'=>'Nhân viên chăm sóc','VT04'=>'Nhân viên kho','VT05'=>'Quản lý chi nhánh','VT06'=>'Tổng quản lý'];
$roleTitle = $roleTitles[$roleCode] ?? 'Khu vực vận hành';
$staffUrl = static function (string $route, array $params = []) use ($adminPreview, $roleCode): string {
    $query = $_GET;
    if ($roleCode === 'VT03') unset($query['careDetail']);
    if ($roleCode === 'VT02') unset($query['tab'], $query['bill'], $query['q'], $query['id'], $query['queue'], $query['status'], $query['date'], $query['kind']);
    unset($query['trang'], $query['role'], $query['previewRole']);
    $query = array_replace($query, $params);
    if ($adminPreview) $query['previewRole'] = $roleCode;
    return url($route, $query);
};
$warehouseMovements = $roleCode === 'VT04' && $trang === 'warehouse-movements';
$warehouseReceipts = $roleCode === 'VT04' && $trang === 'warehouse-inbound';
$warehouseWorkspace = $roleCode === 'VT04' && in_array($trang, ['warehouse-dashboard','warehouse-inventory','warehouse-inbound','warehouse-stocktake'], true);
$warehouseInventory = $roleCode === 'VT04' && $trang === 'warehouse-inventory';
$warehouseOverview = $roleCode === 'VT04' && $trang === 'warehouse-dashboard';
if ($warehouseReceipts) { $tenTrang = 'Phiếu nhập kho'; $tieuDeTrang = $tenTrang . ' | PawNest'; }
if ($warehouseInventory) { $tenTrang = 'Tồn kho'; $tieuDeTrang = $tenTrang . ' | PawNest'; }
if ($warehouseOverview) { $tenTrang = 'Tổng quan'; $tieuDeTrang = $tenTrang . ' | PawNest'; }
if ($roleCode === 'VT04' && $trang === 'warehouse-products') {
    header('Location: ' . $staffUrl('warehouse-inventory'));
    exit;
}
$stocktakePage = false; // Legacy browser-storage demo is not loaded in the new VT04 workspace.
if ($trang === 'warehouse-stocktake' && $warehouseWorkspace) { $tenTrang = 'Kiểm kê'; $tieuDeTrang = $tenTrang . ' | PawNest'; }
if (in_array($roleCode, ['VT05','VT06'], true)) require THU_MUC_VIEWS . '/Components/RefinedManagementPages.php';
$branchOverview = $roleCode === 'VT05' && $trang === 'branch-dashboard' && ($managementPage ?? '') === 'dashboard';
// Auth currently provides Ma_CN, not Ten_CN. Do not present the demo name map as verified identity.
if ($branchOverview && empty($adminPreview)) {
    require_once THU_MUC_GOC . '/app/Services/TongQuanChiNhanh.php';
    try { $vt05Snapshot = TongQuanChiNhanh::read(database(), $user); $branchName=$vt05Snapshot['branchName']; }
    catch (Throwable $error) { $vt05Snapshot=['state'=>'ERROR','message'=>'Không tải được snapshot Tổng quan. Vui lòng tải lại trang.']; error_log('VT05 snapshot: '.get_class($error)); }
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
    <link rel="stylesheet" href="tainguyen/VanHanhRefined.css">
    <link rel="stylesheet" href="tainguyen/AdminConsole.css">
    <?php if (in_array($roleCode, ['VT02', 'VT03', 'VT04'], true)): ?><link rel="stylesheet" href="tainguyen/StaffOpsTheme.css"><?php endif; ?>
    <?php if ($roleCode === 'VT03'): ?><link rel="stylesheet" href="tainguyen/ChamSoc.css"><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/MenuTaiKhoan.css">
    <?php if (isset($managementPage)): ?><link rel="stylesheet" href="tainguyen/Management.css"><?php endif; ?>
    <?php if ($roleCode === 'VT02'): ?><link rel="stylesheet" href="tainguyen/ThuNgan.css"><?php endif; ?>
    <?php if ($roomMap): ?><link rel="stylesheet" href="tainguyen/PhongLeTan.css"><?php endif; ?>
    <?php if ($roleCode === 'VT02'): ?><link rel="stylesheet" href="tainguyen/ReceptionDashboard.css"><?php endif; ?>
    <?php if ($receptionOverview || $receptionAssignment || $receptionCalendar || $roomMap || $paymentWorkspace): ?><link rel="stylesheet" href="tainguyen/ReceptionOverview.css"><?php endif; ?>
    <?php if ($paymentWorkspace): ?><link rel="stylesheet" href="tainguyen/ReceptionPayment.css"><?php endif; ?>
    <?php if ($receptionCalendar): ?><link rel="stylesheet" href="tainguyen/ReceptionCalendar.css"><script src="js/ReceptionCalendar.js" defer></script><?php endif; ?>
    <?php if ($receptionAssignment): ?><link rel="stylesheet" href="tainguyen/ReceptionAssignment.css"><script src="js/ReceptionAssignment.js" defer></script><?php endif; ?>
    <?php if ($receptionLive): ?><link rel="stylesheet" href="tainguyen/ReceptionLive.css"><?php endif; ?>
    <?php if ($receptionServiceLive): ?><link rel="stylesheet" href="tainguyen/ServiceWorkspace.css"><?php endif; ?>
    <?php if ($stocktakePage): ?>
        <link rel="stylesheet" href="tainguyen/Stocktake.css">
        <script src="js/Stocktake.js" defer></script>
    <?php endif; ?>
    <?php if ($warehouseWorkspace): ?><script src="js/WarehouseStatus.js" defer></script><link rel="stylesheet" href="tainguyen/ReceptionOverview.css"><link rel="stylesheet" href="tainguyen/WarehouseOverview.css"><?php endif; ?>
    <?php if ($warehouseWorkspace): ?><link rel="stylesheet" href="tainguyen/WarehouseInventory.css"><link rel="stylesheet" href="tainguyen/WarehouseReceipts.css"><link rel="stylesheet" href="tainguyen/WarehouseCount.css"><?php endif; ?>
    <?php if ($warehouseMovements): ?><link rel="stylesheet" href="tainguyen/ReceptionOverview.css"><link rel="stylesheet" href="tainguyen/WarehouseOverview.css"><link rel="stylesheet" href="tainguyen/WarehouseInventory.css"><link rel="stylesheet" href="tainguyen/WarehouseMovements.css"><script src="js/WarehouseMovements.js" defer></script><script src="js/ReceptionShell.js" defer></script><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/StaffTable.css">
    <?php if ($branchOverview): ?><link rel="stylesheet" href="tainguyen/BranchOverview.css"><?php endif; ?>
    <script src="js/StaffTable.js" defer></script>
</head>
<body class="staff-body role-<?= h(strtolower($roleCode)) ?><?= in_array($roleCode, ['VT02', 'VT03', 'VT04'], true) ? ' staff-ops-theme' : '' ?><?= ($warehouseWorkspace || $warehouseMovements || $receptionOverview || $receptionAssignment || $receptionCalendar || $roomMap || $paymentWorkspace) ? ' reception-overview' : '' ?><?= $paymentWorkspace ? ' reception-payment' : '' ?><?= $receptionAssignment ? ' reception-assignment' : '' ?><?= $receptionCalendar ? ' reception-calendar' : '' ?><?= !empty($adminPreview) ? ' is-preview' : '' ?>">
    <?php if ($branchOverview): ?><script>document.body.classList.add('vt05-overview-page');</script><?php endif; ?>
    <a class="skip-link" href="#staff-main">Đến nội dung chính</a>
    <div class="staff-shell">
        <aside class="staff-sidebar" id="staff-sidebar" aria-label="Điều hướng vận hành">
            <?php require THU_MUC_VIEWS . '/Components/' . ($roleCode === 'VT04' ? 'RefinedMenuKho.php' : ($roleCode === 'VT02' ? 'MenuVanHanh.php' : 'RefinedMenuQuanTri.php')); ?>
        </aside>
        <div class="staff-main-column">
            <header class="staff-topbar">
                <button class="staff-menu-toggle" id="staff-menu-toggle" type="button" aria-label="Mở menu" aria-expanded="false">
                    <span></span><span></span><span></span>
                </button>
                <div class="staff-heading">
                    <?php if ($billingHistory): ?>
                    <nav class="bill-breadcrumb" aria-label="Đường dẫn">
                        <a href="<?= h($staffUrl('le-tan-tong-quan')) ?>">Thanh toán</a>
                    </nav>
                    <?php endif; ?>
                    <h1><?= h($tenTrang) ?></h1>
                </div>
                <?php if ($billingPage && !$billingHistory): ?>
                <a class="staff-button staff-button-light bill-history-link" href="<?= h($staffUrl('le-tan-tong-quan', ['tab'=>'history'])) ?>">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
                    </svg>
                    Lịch sử giao dịch
                </a>
                <?php endif; ?>
                <?php if ($roleCode === 'VT02' || $warehouseWorkspace || $warehouseMovements): ?>
                <div class="reception-header-tools">
                    <time id="reception-clock" aria-label="Ngày giờ Việt Nam"></time>
                    <details class="reception-notifications">
                        <summary aria-label="Thông báo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg></summary>
                        <div role="status">Chưa có nguồn thông báo được kết nối.</div>
                    </details>
                </div>
                <?php else: ?>
                <div class="staff-account">
                    <?php require THU_MUC_VIEWS . '/Components/TaiKhoanHeader.php'; ?>
                </div>
                <?php endif; ?>
            </header>
            <main id="staff-main" class="staff-content">
                <div class="staff-content-inner">
                    <?php if ($branchOverview): ?>
                        <?php require THU_MUC_VIEWS . '/VanHanh/TongQuanChiNhanh.php'; ?>
                    <?php elseif ($warehouseMovements): ?>
                        <?php require THU_MUC_VIEWS . '/VanHanh/Kho/Movements.php'; ?>
                    <?php elseif ($warehouseWorkspace): ?>
                        <?php require THU_MUC_VIEWS . '/VanHanh/Kho/Workspace.php'; ?>
                    <?php elseif ($paymentWorkspace): ?>
                        <?php require THU_MUC_VIEWS . '/VanHanh/ThanhToan/Workspace.php'; ?>
                    <?php elseif ($receptionServiceLive): ?>
                        <?php require THU_MUC_VIEWS . '/VanHanh/VongDoiDichVu.php'; ?>
                    <?php elseif ($receptionAssignment): ?>
                        <?php require THU_MUC_VIEWS . '/VanHanh/PhanCong.php'; ?>
                    <?php elseif ($receptionCalendar): ?>
                        <?php require THU_MUC_VIEWS . '/VanHanh/LichDat/Calendar.php'; ?>
                    <?php elseif ($roomMap): ?>
                        <?php require THU_MUC_VIEWS . '/VanHanh/PhongLuuTru.php'; ?>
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
        'csrfToken' => !empty($adminPreview) ? null : (function_exists('layCsrfToken') ? layCsrfToken() : csrfToken()),
        'admin' => ['roleCode'=>$roleCode, 'roleTitle'=>$roleTitle, 'page'=>$cauHinh['adminPage'] ?? 'dashboard', 'pageTitle'=>$tenTrang, 'description'=>$cauHinh['moTa'] ?? '', 'branchCode'=>$branchCode, 'branchName'=>$branchName, 'employeeId'=>$user['Ma_NV'] ?? null, 'preview'=>(bool)($adminPreview ?? false)],
        'reception' => [
            'branchCode' => $branchCode,
            'branchName' => $branchName,
            'staffName' => $staffName,
            'serviceApi' => $receptionLive ? 'api/dich-vu-dat-lich.php' : null,
            ...(($paymentWorkspace || $branchOverview) ? ['logoutApi' => 'api/xac-thuc.php?action=dang-xuat'] : []),
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
    <script src="js/Chung.js" defer></script>
    <?php if (isset($managementPage) && !$branchOverview): ?>
    <script src="js/StaffDemo.js" defer></script>
    <script src="js/Management.js" defer></script>
    <?php endif; ?>
    <?php if (!$warehouseWorkspace && !$warehouseMovements && !$receptionLive && !$paymentWorkspace && in_array($roleCode, ['VT02','VT03','VT04'], true)): ?>
    <script src="js/StaffDemo.js" defer></script>
    <?php endif; ?>
    <?php if ($branchOverview): ?>
    <script src="js/ReceptionShell.js" defer></script><script src="js/BranchAnalytics.js" defer></script><script src="js/BranchOverview.js" defer></script>
    <?php elseif ($paymentWorkspace): ?>
    <script src="js/ReceptionDashboard.js" defer></script><script src="js/ReceptionShell.js" defer></script><script src="js/ReceptionPayment.js" defer></script>
    <?php elseif ($receptionLive): ?>
    <script src="js/ReceptionDashboard.js" defer></script><script src="js/ReceptionShell.js" defer></script><script src="js/ReceptionLive.js" defer></script>
    <?php if ($receptionServiceLive): ?><script src="js/VongDoiDichVu.js" defer></script><?php endif; ?>
    <?php elseif ($roleCode === 'VT02'): ?><script src="js/ReceptionRoomData.js" defer></script><script src="js/ReceptionDashboard.js" defer></script><script src="js/ThuNgan.js" defer></script><script src="js/LeTan.js" defer></script><?php elseif (!$warehouseWorkspace && !$warehouseMovements): ?><script src="js/AdminConsole.js" defer></script><?php endif; ?>
    <?php if ($receptionOverview && !$receptionLive): ?><script src="js/AdminConsole.js" defer></script><?php endif; ?>
    <?php if ($roomMap): ?>
    <script src="js/PhongLeTan.js" defer></script>
    <?php endif; ?>


<?php if (!$branchOverview): ?><script src="js/IntegratedOverview.js" defer></script><?php endif; ?>
</body>
</html>
