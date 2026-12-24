<?php
// VT03 dùng khung đầy đủ bên dưới; KhungChamSoc chưa có bộ CSS/JS tương ứng.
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
                                    <option value="<?= h($key) ?>" <?= $key === $role ? ' selected' : '' ?>><?= h($label) ?></option>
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
                            <section class="panel">
                                <h2>Trang này nằm ngoài phạm vi vai trò mẫu</h2>
                                <p>Chọn vai trò có màn thuộc đợt bàn giao để xem trước. Các luồng lễ tân, chăm sóc và kho được giữ cho đợt riêng.</p>
                            </section>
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
            <script id="pawnest-data" type="application/json">
                <?= json_encode(['page' => $trang, 'accountId' => $user['Ma_TK'], 'role' => $role, 'csrfToken' => layCsrfToken(), 'products' => $products, 'branches' => $branches, 'paths' => $paths, 'initial' => $duLieuBanDau], JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?>
            </script>
            <script src="js/Chung.js" defer></script>
            <script src="js/XacThuc.js" defer></script>
            <?php if (!empty($screenData['liveEditor'])): ?><script src="js/VanHanhLuong.js" defer></script><?php endif; ?>
        <?php elseif ($allowed && $role === 'VT01'): ?>
            <div id="modal"></div>
            <?php $trangMau = ['ho-so' => 'tai-khoan-ho-so', 'dia-chi' => 'tai-khoan-dia-chi', 'thu-cung' => 'tai-khoan-thu-cung'][$screen]; ?>
            <script id="pawnest-data" type="application/json">
                <?= json_encode(['page' => $trangMau, 'accountId' => 'fe-preview', 'role' => 'VT01', 'products' => [], 'branches' => [], 'paths' => [], 'initial' => ['profile' => ['name' => 'Khách hàng mẫu', 'phone' => '0900000001', 'email' => 'khach@example.invalid', 'address' => ''], 'pets' => [], 'orders' => [], 'bookings' => [], 'donations' => [], 'cart' => []]], JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?>
            </script>
            <script src="js/Chung.js" defer></script>
            <script src="js/<?= h($customerScreens[$screen][2]) ?>.js" defer></script>
        <?php endif; ?>
    </body>

    </html>
<?php return;
}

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
$serviceLive=$staffOrderLive=$branchServiceCatalog=$khoTrucTiep=$giaoTraTrucTiep=$donQuanLyTrucTiep=false;
$staffAsset=static fn(string $path):string=>is_file(THU_MUC_GOC.'/public/'.$path)?$path.'?v='.filemtime(THU_MUC_GOC.'/public/'.$path):$path;
$workspace=thamSo('workspace');
$executiveOverview = $roleCode === 'VT06' && $trang === 'system-dashboard' && $workspace !== 'workforce' && thamSo('backend') !== '1';
$workforcePage = $roleCode === 'VT06' && ($trang === 'system-employees' || ($trang === 'system-dashboard' && $workspace === 'workforce')) && thamSo('backend') !== '1';
$executiveBranches = $roleCode === 'VT06' && in_array($trang, ['van-hanh-chi-nhanh', 'system-branches'], true) && thamSo('backend') !== '1';
$executiveCatalogRoutes = [
    'van-hanh-grooming' => 'services',
    'system-services' => 'services',
    'van-hanh-loai-phong' => 'room-types',
    'system-room-types' => 'room-types',
    'van-hanh-san-pham' => 'products',
    'van-hanh-danh-muc' => 'products',
    'van-hanh-sku' => 'products',
    'system-products' => 'products',
    'van-hanh-chinh-sach' => 'policies',
];
$executiveCatalog = $roleCode === 'VT06' && isset($executiveCatalogRoutes[$trang]) && thamSo('backend') !== '1';
$executiveCatalogTab = $executiveCatalog
    ? (in_array(thamSo('tab'), ['services', 'room-types', 'products', 'policies'], true) ? thamSo('tab') : $executiveCatalogRoutes[$trang])
    : 'services';
$executiveSupply = $roleCode === 'VT06' && $trang === 'system-kho' && thamSo('backend') !== '1';
$executiveSupplyTab = $executiveSupply && thamSo('tab') === 'suppliers' ? 'suppliers' : 'inventory';
$executiveRooms = $roleCode === 'VT06' && $trang === 'van-hanh-phong' && thamSo('backend') !== '1';
$executiveRoomPrices = $roleCode === 'VT06' && $trang === 'van-hanh-gia-phong' && thamSo('backend') !== '1';
$executiveShell = $roleCode === 'VT06' && thamSo('backend') !== '1';
$restorationFixture = !empty($adminPreview) && in_array($roleCode, ['VT02','VT03','VT04','VT05','VT06'], true) && (thamSo('restoreSource') === 'fixture' || thamSo('sampleData') === '1');
if ($workforcePage) {
    $workforceData = ['version' => '1.3', 'preview' => (bool)($adminPreview ?? false), 'api' => empty($adminPreview) ? 'existing-team-staff-contract' : null, 'roles' => [['id' => 'VT05', 'name' => 'Quản lý chi nhánh', 'short' => 'Quản lý', 'color' => '#334D73'], ['id' => 'VT02', 'name' => 'Lễ tân', 'short' => 'Lễ tân', 'color' => '#6589B5'], ['id' => 'VT03', 'name' => 'Chăm sóc', 'short' => 'Chăm sóc', 'color' => '#80B7BE'], ['id' => 'VT04', 'name' => 'Nhân viên kho', 'short' => 'Kho', 'color' => '#A9AECF']], 'overview' => ['status' => 'unconnected', 'branches' => [], 'totals' => null], 'message' => 'Chưa kết nối nguồn nhân sự hệ thống.'];
}
if ($roleCode === 'VT06' && $trang === 'system-reports') {
    header('Location: ' . url('system-dashboard', !empty($adminPreview) ? ['previewRole' => 'VT06'] : []));
    return;
}
$executiveData = null;
if ($executiveOverview) {
    $period = thamSo('executivePeriod') ?: 'month';
    if (!in_array($period,['today','last7','month','previousMonth','quarter','year'],true)) $period='month';
    $execBranch = preg_match('/\A[A-Za-z0-9_-]{1,20}\z/', thamSo('executiveBranch')) ? thamSo('executiveBranch') : '';
    $execBranches = [];
    if (empty($adminPreview)) {
        try {
            $rowsCN = database()->query('SELECT Ma_CN, Ten_CN FROM Chi_Nhanh ORDER BY Ma_CN')->fetchAll(PDO::FETCH_ASSOC);
            $execBranches = array_map(static fn(array $r): array => ['id' => (string) $r['Ma_CN'], 'name' => (string) $r['Ten_CN']], $rowsCN);
            if ($execBranch !== '' && !in_array($execBranch, array_column($execBranches, 'id'), true)) $execBranch = '';
        } catch (Throwable) {
            $execBranches = [];
        }
    }
    $now=(new DateTimeImmutable('now',new DateTimeZone('Asia/Ho_Chi_Minh')))->format(DateTimeInterface::ATOM);
    $executiveData=['version'=>'2.4','status'=>empty($adminPreview)?'loading':'unconnected','directoryStatus'=>$execBranches?'ready':'unconnected','branches'=>$execBranches, 'branch'=>$execBranch,'period'=>$period,'ranges'=>['current'=>[$now,$now],'previous'=>[$now,$now]], 'granularity'=>'day','reference'=>$now,'preview'=>(bool)($adminPreview ?? false),'tabs'=>[], 'message'=>empty($adminPreview)?'Đang tải dữ liệu thống kê hệ thống…':'Chưa kết nối nguồn thống kê đã đối soát.'];
}
// Đường dẫn tổng quan cũ vẫn mở lịch chăm sóc trong cùng phiên.
if ($roleCode === 'VT03' && $trang === 'care-dashboard') {
    $trang = 'care-assignments';
    $cauHinh = $danhSachTrang[$trang];
    $tenTrang = $cauHinh['ten'];
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
$roomMap = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && thamSo('tab') === 'rooms';
$desktopApp = $roleCode === 'VT02';
$receptionOverview = $desktopApp && $trang === 'le-tan-tong-quan'
    && (thamSo('tab') === 'overview' || (thamSo('tab') === '' && thamSo('bill') === '' && thamSo('q') === ''));
$billingPage = $roleCode === 'VT02' && $trang === 'le-tan-tong-quan' && !$receptionOverview;
$paymentWorkspace = $desktopApp && ($billingPage || in_array($trang, ['le-tan-pos','le-tan-thanh-toan'], true));
$receptionDirectory = $desktopApp && in_array($trang, ['le-tan-don-hang','le-tan-chi-tiet-don-hang','le-tan-khach-hang','le-tan-chi-tiet-khach-hang'], true);
if ($receptionDirectory) {
    $tenTrang = str_contains($trang, 'don-hang') ? 'Đơn hàng' : 'Khách hàng';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
$receptionServices = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && thamSo('tab') === 'services';
$receptionAssignment = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && thamSo('tab') === 'assignments';
$receptionCalendar = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && !$roomMap && !$receptionServices && !$receptionAssignment && thamSo('queue') !== 'fees';
$calendarFixture = $receptionCalendar && !empty($adminPreview) && thamSo('calendarSource') === 'fixture';
$receptionLive = $roleCode === 'VT02' && empty($adminPreview) && !$calendarFixture
    && in_array($trang, ['le-tan-tong-quan', 'le-tan-lich-dat', 'le-tan-chi-tiet-lich-dat', 'le-tan-phan-cong', 'le-tan-thanh-toan'], true)
    && is_file(dirname(__DIR__, 3) . '/public/api/dich-vu-dat-lich.php');
$receptionServiceLive = $receptionLive && !$paymentWorkspace && !$receptionOverview && !$receptionCalendar && !$receptionAssignment && !$roomMap
    && in_array($trang, ['le-tan-lich-dat', 'le-tan-chi-tiet-lich-dat', 'le-tan-phan-cong', 'le-tan-thanh-toan', 'le-tan-tong-quan'], true);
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
$roleTitles = ['VT02' => 'Nhân viên lễ tân', 'VT03' => 'Nhân viên chăm sóc', 'VT04' => 'Nhân viên kho', 'VT05' => 'Quản lý chi nhánh', 'VT06' => 'Tổng quản lý'];
$roleTitle = $roleTitles[$roleCode] ?? 'Khu vực vận hành';
$staffUrl = static function (string $route, array $params = []) use ($adminPreview, $roleCode): string {
    $query = [];
    if ($roleCode === 'VT03') unset($query['careDetail']);
    if ($roleCode === 'VT02') unset($query['tab'], $query['bill'], $query['q'], $query['id'], $query['queue'], $query['status'], $query['date'], $query['kind']);
    unset($query['trang'], $query['role'], $query['previewRole']);
    $query = array_replace($query, $params);
    if ($adminPreview) {
        $query['previewRole'] = $roleCode;
        if (thamSo('restoreSource') === 'fixture') $query['restoreSource'] = 'fixture';
        if (thamSo('sampleData') === '1') {
            $query['sampleData'] = '1';
            if ($roleCode === 'VT03') $query['backend'] = '1';
            if ($roleCode === 'VT02' && $route === 'le-tan-lich-dat' && empty($params['tab']) && empty($params['queue'])) $query['calendarSource'] = 'fixture';
        }
    }
    return url($route, $query);
};
$warehouseMovements = $roleCode === 'VT04' && $trang === 'warehouse-movements';
$warehouseReceipts = $roleCode === 'VT04' && $trang === 'warehouse-inbound';
$warehouseWorkspace = $roleCode === 'VT04' && in_array($trang, ['warehouse-dashboard', 'warehouse-inventory', 'warehouse-inbound', 'warehouse-stocktake'], true);
$warehouseInventory = $roleCode === 'VT04' && $trang === 'warehouse-inventory';
$warehouseOverview = $roleCode === 'VT04' && $trang === 'warehouse-dashboard';
if ($warehouseReceipts) {
    $tenTrang = 'Phiếu nhập kho';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
if ($warehouseInventory) {
    $tenTrang = 'Tồn kho';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
if ($warehouseOverview) {
    $tenTrang = 'Tổng quan';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
if ($roleCode === 'VT04' && $trang === 'warehouse-products') {
    header('Location: ' . $staffUrl('warehouse-inventory'));
    exit;
}
$stocktakePage = false; // Legacy browser-storage demo is not loaded in the new VT04 workspace.
if ($trang === 'warehouse-stocktake' && $warehouseWorkspace) {
    $tenTrang = 'Kiểm kê';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
if (in_array($roleCode, ['VT05', 'VT06'], true)) require THU_MUC_VIEWS . '/Components/ReintegrationManagementPages.php';
$branchOverview = $roleCode === 'VT05' && $trang === 'branch-dashboard' && ($managementPage ?? '') === 'dashboard' && $workspace === '';
if ($executiveOverview) { $tenTrang = 'Tổng quan'; $tieuDeTrang = 'Tổng quan | PawNest'; }
if ($workforcePage) { $tenTrang = 'Nhân sự'; $tieuDeTrang = 'Nhân sự | PawNest'; }
if ($executiveBranches) { $tenTrang = 'Mạng lưới chi nhánh'; $tieuDeTrang = 'Mạng lưới chi nhánh | PawNest'; }
if ($executiveCatalog) { $tenTrang = 'Danh mục & chính sách'; $tieuDeTrang = 'Danh mục & chính sách | PawNest'; }
if ($executiveSupply) { $tenTrang = 'Hàng hóa & cung ứng'; $tieuDeTrang = 'Hàng hóa & cung ứng | PawNest'; }
if ($executiveRooms) { $tenTrang = 'Quản lý phòng'; $tieuDeTrang = 'Quản lý phòng | PawNest'; }
if ($executiveRoomPrices) { $tenTrang = 'Giá lưu trú theo gói'; $tieuDeTrang = 'Giá lưu trú theo gói | PawNest'; }
$branchEmployees = $roleCode === 'VT05' && ($trang === 'branch-employees' || ($trang === 'branch-dashboard' && $workspace === 'employees'));
$branchBookings = $roleCode === 'VT05' && $trang === 'branch-bookings' && ($managementPage ?? '') === 'bookings';
$branchRooms = $roleCode === 'VT05' && $trang === 'branch-rooms' && ($managementPage ?? '') === 'rooms';
$branchServices = $roleCode === 'VT05' && $trang === 'branch-dashboard' && ($managementPage ?? '') === 'services';
$branchReports = $roleCode === 'VT05' && $trang === 'branch-reports' && ($managementPage ?? '') === 'reports';
$branchInfo = $roleCode === 'VT05' && ($trang === 'branch-info' || ($trang === 'branch-dashboard' && $workspace === 'info'));
$branchOrders = $roleCode === 'VT05' && in_array($trang, ['quan-ly-don-mua', 'quan-ly-chi-tiet-don-mua', 'branch-orders'], true) && thamSo('backend') !== '1';
$branchWarehouse = $roleCode === 'VT05' && in_array($trang, ['branch-kho', 'branch-approvals'], true) && thamSo('backend') !== '1';
if ($roleCode === 'VT05' && $trang === 'branch-dashboard' && $workspace === 'inventory') $managementPage='inventory';
$branchGoods = !$branchWarehouse && $roleCode === 'VT05' && in_array($managementPage ?? '', ['products','inventory','approvals'], true);
$goodsTab = $branchGoods ? (['inventory'=>'inventory','approvals'=>'documents'][$managementPage] ?? 'orders') : 'orders';
if ($branchGoods) { $managementPage = 'products'; $tenTrang = 'Hàng hóa'; $tieuDeTrang = $tenTrang . ' | PawNest'; }
if ($branchOrders) { $tenTrang = 'Đơn hàng'; $tieuDeTrang = $tenTrang . ' | PawNest'; }
if ($branchWarehouse) { $tenTrang = 'Kho hàng'; $tieuDeTrang = $tenTrang . ' | PawNest'; }
// Auth currently provides Ma_CN, not Ten_CN. Do not present the demo name map as verified identity.
if ($branchOverview || $branchEmployees || $branchBookings || $branchRooms || $branchServices || $branchOrders || $branchWarehouse) $branchName = (string) ($user['Ten_CN'] ?? ('Chi nhánh ' . $branchCode));
if ($branchGoods) $branchName = (string) ($user['Ten_CN'] ?? ('Chi nhánh ' . $branchCode));
if ($branchReports) $branchName = (string) ($user['Ten_CN'] ?? ('Chi nhánh ' . $branchCode));
if ($branchEmployees) {
    $tenTrang = 'Nhân viên';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
if ($branchInfo) {
    $tenTrang = 'Thông tin chi nhánh';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
if ($branchInfo) $branchName = (string) ($user['Ten_CN'] ?? ('Chi nhánh ' . $branchCode));


$refinedContent = thamSo('backend') !== '1' && (
    $executiveBranches
    || $executiveCatalog
    || $executiveSupply
    || $executiveRooms
    || $executiveRoomPrices
    || $branchOrders
    || $branchWarehouse
    || $receptionDirectory
    || $paymentWorkspace
    || (empty($sharedDirectory) && (
        $executiveOverview
        || $workforcePage
        || $branchOverview
        || $branchEmployees
        || $branchBookings
        || $branchRooms
        || $branchServices
        || $branchGoods
        || $branchReports
        || $branchInfo
        || $warehouseWorkspace
        || $warehouseMovements
        || $receptionOverview
        || $receptionAssignment
        || $receptionCalendar
        || $roomMap
    ))
);

if (!$refinedContent) {
    $tenTrang = $cauHinh['ten'];
    $tieuDeTrang = $tenTrang . ' | PawNest';
}

if (!$refinedContent) {
    $sharedDirectory = $sharedDirectory ?? false;
    $roomMap = $roleCode === 'VT02' && $trang === 'le-tan-lich-dat' && thamSo('tab') === 'rooms';
    $billingPage = $billingPage && !$receptionOverview;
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
    $serviceLive = !$branchServiceCatalog && empty($adminPreview) && ($billingHistory || (in_array($trang, [
        'le-tan-lich-dat',
        'le-tan-chi-tiet-lich-dat',
        'le-tan-phan-cong',
        'le-tan-thanh-toan',
        'care-dashboard',
        'care-assignments',
        'care-services',
        'care-stays',
        'care-rooms',
        'care-pets',
        'branch-dashboard',
        'branch-bookings',
        'branch-reports',
        'branch-rooms',
        'system-dashboard',
        'system-reports',
        'system-rooms'
    ], true) && in_array(thamSo('view'), ['', 'services', 'stays', 'reports', 'bookings'], true)));
    $staffOrderLive = empty($adminPreview) && in_array($trang, ['le-tan-don-hang', 'le-tan-chi-tiet-don-hang', 'branch-orders', 'system-orders'], true);
    if ($staffOrderLive) $fileNoiDung = THU_MUC_VIEWS . '/VanHanh/DonHang/VanHanh.php';
    if ($branchServiceCatalog) {
        $fileNoiDung = THU_MUC_VIEWS . '/VanHanh/DanhMucDichVuChiNhanh.php';
    } elseif ($serviceLive) {
        $fileNoiDung = THU_MUC_VIEWS . '/VanHanh/VongDoiDichVu.php';
    }
    $staffAsset = static fn(string $path): string => $path . '?v=' . filemtime(THU_MUC_GOC . '/public/' . $path);
    $roleTitles = ['VT02' => 'Nhân viên lễ tân', 'VT03' => 'Nhân viên chăm sóc', 'VT04' => 'Nhân viên kho', 'VT05' => 'Quản lý chi nhánh', 'VT06' => 'Tổng quản lý'];
    $roleTitle = $roleTitles[$roleCode] ?? 'Khu vực vận hành';
    $staffUrl = static function (string $route, array $params = []) use ($adminPreview, $roleCode): string {
        $query = $params;
        if ($adminPreview) {
            $query['previewRole'] = $roleCode;
            if (thamSo('restoreSource') === 'fixture') $query['restoreSource'] = 'fixture';
            if (thamSo('sampleData') === '1') {
                $query['sampleData'] = '1';
                if ($roleCode === 'VT03') $query['backend'] = '1';
                if ($roleCode === 'VT02' && $route === 'le-tan-lich-dat' && empty($params['tab']) && empty($params['queue'])) $query['calendarSource'] = 'fixture';
            }
        }
        return url($route, $query);
    };

    if ($serviceLive && in_array($trang, ['care-assignments', 'care-services', 'care-stays'], true)) {
        $tenTrang = 'Công việc của tôi';
        $tieuDeTrang = $tenTrang . ' | PawNest';
    }
    $khoTrucTiep = empty($adminPreview) && in_array($trang, [
        'warehouse-inventory',
        'warehouse-products',
        'warehouse-inbound',
        'warehouse-outbound',
        'warehouse-stocktake',
        'warehouse-movements',
        'warehouse-orders',
        'branch-approvals',
        'le-tan-pos',
        'le-tan-ton-kho',
        'care-ton-kho',
        'branch-kho',
        'system-kho',
        'branch-pos',
        'system-pos'
    ], true);
    $stocktakePage = !$khoTrucTiep && $roleCode === 'VT04' && $trang === 'warehouse-stocktake';
    if (in_array($roleCode, ['VT05', 'VT06'], true)) {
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
    $donQuanLyTrucTiep = $giaoTraTrucTiep || (empty($adminPreview) && in_array($trang, ['quan-ly-don-mua', 'quan-ly-chi-tiet-don-mua'], true));
    if ($khoTrucTiep || $donQuanLyTrucTiep) {
        $tenTrang = $cauHinh['ten'];
        $tieuDeTrang = $tenTrang . ' | PawNest';
    }
}
$desktopStaff = in_array($roleCode, ['VT03', 'VT04'], true);
$careWorkspace = $roleCode === 'VT03' && in_array($trang, ['care-assignments', 'care-stays'], true) && thamSo('backend') !== '1';
if ($careWorkspace) {
    $tenTrang = $trang === 'care-stays' ? 'Chăm sóc lưu trú' : 'Lịch làm việc';
    $tieuDeTrang = $tenTrang . ' | PawNest';
}
$desktopApp = $desktopApp || $desktopStaff;
$sharedDesktopChrome = in_array($roleCode, ['VT05', 'VT06'], true);
$useDesktopChrome = $desktopApp || $sharedDesktopChrome;
if ($desktopApp) {
    require_once THU_MUC_VIEWS . '/Components/DesktopIcons.php';
    require THU_MUC_VIEWS . '/Components/' . ($desktopStaff ? 'DesktopStaffNavigation.php' : 'DesktopReceptionNavigation.php');
    if (empty($adminPreview) && $branchCode !== '') {
        require_once THU_MUC_GOC . '/app/Models/ChiNhanh.php';
        try {
            $branchName = chiTietChiNhanh($branchCode)['Ten_CN'] ?? $branchCode;
        } catch (PDOException $e) {
            $branchName = $branchCode;
        }
    }
    $branchName = preg_replace('/^PawNest\s+/ui', '', $branchName);
    foreach ($desktopMenu as $item) {
        if (!$desktopStaff && $item['active'] && !str_contains($trang, '-chi-tiet-') && !$receptionServices && !$billingHistory) {
            $tenTrang = $item['label'];
            $tieuDeTrang = $tenTrang . ' | PawNest';
            break;
        }
    }
} elseif ($sharedDesktopChrome) {
    require_once THU_MUC_VIEWS . '/Components/DesktopIcons.php';
    $desktopConfig = [
        'notificationApi' => null,
        'notificationRoutes' => [],
        'logoutApi' => 'api/xac-thuc.php?action=dang-xuat',
    ];
    if ($roleCode === 'VT06') {
        $branchName = 'Toàn hệ thống';
    } elseif (empty($adminPreview) && $branchCode !== '') {
        require_once THU_MUC_GOC . '/app/Models/ChiNhanh.php';
        try {
            $branchName = chiTietChiNhanh($branchCode)['Ten_CN'] ?? ($user['Ten_CN'] ?? $branchCode);
        } catch (PDOException $e) {
            $branchName = (string) ($user['Ten_CN'] ?? $branchCode);
        }
    } else {
        $branchName = (string) ($user['Ten_CN'] ?? $branchName);
    }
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
    <?php if ($restorationFixture): ?><script src="fixtures/role-samples.js" defer></script><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/ReintegrationVanHanhBase.css">
    <link rel="stylesheet" href="tainguyen/ReintegrationVanHanh.css">
    <link rel="stylesheet" href="tainguyen/ReintegrationAdminConsole.css">
    <?php if (in_array($roleCode, ['VT02', 'VT03', 'VT04'], true)): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationStaffOpsTheme.css"><?php endif; ?>
    <?php if ($roleCode === 'VT03'): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationChamSoc.css"><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/ReintegrationMenuTaiKhoan.css">
    <?php if (isset($managementPage)): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationManagement.css"><?php endif; ?>
    <?php if ($roleCode === 'VT02'): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationThuNgan.css"><?php endif; ?>
    <?php if ($roomMap): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationPhongLeTan.css"><?php endif; ?>
    <?php if ($roleCode === 'VT02'): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationReceptionDashboard.css"><?php endif; ?>
    <?php if ($roleCode === 'VT02' || $receptionOverview || $receptionAssignment || $receptionCalendar || $roomMap || $paymentWorkspace): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationReceptionOverview.css"><?php endif; ?>
    <?php if ($paymentWorkspace): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationReceptionPayment.css"><?php endif; ?>
    <?php if ($receptionDirectory): ?><link rel="stylesheet" href="tainguyen/DanhBaVanHanhLeTan.css"><?php endif; ?>
    <?php if ($receptionCalendar || $receptionOverview || $roomMap): ?>
        <?php require_once THU_MUC_GOC . '/app/Models/LichGrooming.php'; ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationReceptionCalendar.css">
        <script src="<?= h($staffAsset('js/ReintegrationReceptionCalendar.js')) ?>" defer></script><?php endif; ?>
    <?php if ($receptionAssignment || $receptionOverview): ?>
        <link rel="stylesheet" href="<?= h($staffAsset('tainguyen/ReintegrationReceptionAssignment.css')) ?>">
        <script src="<?= h($staffAsset('js/ReintegrationReceptionAssignment.js')) ?>" defer></script><?php endif; ?>
    <?php if ($receptionLive): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationReceptionLive.css"><?php endif; ?>
    <?php if ($receptionServiceLive): ?>
        <link rel="stylesheet" href="tainguyen/ServiceWorkspace.css"><?php endif; ?>
    <?php if ($stocktakePage): ?>
        <link rel="stylesheet" href="tainguyen/Stocktake.css">
        <script src="js/Stocktake.js" defer></script>
    <?php endif; ?>
    <?php if ($warehouseWorkspace): ?><script src="js/ReintegrationWarehouseStatus.js" defer></script>
        <link rel="stylesheet" href="tainguyen/ReintegrationReceptionOverview.css">
        <link rel="stylesheet" href="tainguyen/ReintegrationWarehouseOverview.css"><?php endif; ?>
    <?php if ($warehouseWorkspace): ?>
        <link rel="stylesheet" href="tainguyen/ReintegrationWarehouseInventory.css">
        <link rel="stylesheet" href="tainguyen/ReintegrationWarehouseReceipts.css">
        <link rel="stylesheet" href="tainguyen/ReintegrationWarehouseCount.css"><?php endif; ?>
    <?php if ($warehouseMovements): ?>
        <script src="<?= h($staffAsset('js/ReintegrationWarehouseStatus.js')) ?>" defer></script>
        <link rel="stylesheet" href="tainguyen/ReintegrationReceptionOverview.css">
        <link rel="stylesheet" href="tainguyen/ReintegrationWarehouseOverview.css">
        <link rel="stylesheet" href="tainguyen/ReintegrationWarehouseInventory.css">
        <link rel="stylesheet" href="tainguyen/ReintegrationWarehouseMovements.css">
        <script src="js/ReintegrationReceptionShell.js" defer></script><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/ReintegrationStaffTable.css">
    <?php if ($branchOverview): ?><link rel="stylesheet" href="tainguyen/ReintegrationBranchOverview.css"><?php endif; ?>
    <?php if ($branchEmployees): ?><link rel="stylesheet" href="tainguyen/ReintegrationBranchOverview.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchEmployees.css"><?php endif; ?>
    <?php if ($branchBookings): ?><link rel="stylesheet" href="tainguyen/ReintegrationBranchOverview.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchEmployees.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchBookings.css"><?php endif; ?>
    <?php if ($branchRooms): ?><link rel="stylesheet" href="tainguyen/ReintegrationBranchOverview.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchRooms.css"><?php endif; ?>
    <?php if ($branchServices): ?><link rel="stylesheet" href="tainguyen/ReintegrationBranchOverview.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchEmployees.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchServices.css"><?php endif; ?>
    <?php if ($branchGoods): ?><link rel="stylesheet" href="tainguyen/ReintegrationBranchOverview.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchEmployees.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchGoods.css"><?php endif; ?>
    <?php if ($branchReports): ?><link rel="stylesheet" href="tainguyen/ReintegrationBranchOverview.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchEmployees.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchReports.css"><?php endif; ?>
    <?php if ($branchInfo): ?><link rel="stylesheet" href="tainguyen/ReintegrationBranchOverview.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchEmployees.css"><link rel="stylesheet" href="tainguyen/ReintegrationBranchInfo.css"><?php endif; ?>
    <?php if ($branchOrders || $branchWarehouse): ?><link rel="stylesheet" href="tainguyen/ReintegrationBranchOverview.css"><link rel="stylesheet" href="<?= h($staffAsset('tainguyen/ReintegrationExecutiveSubpages.css')) ?>"><link rel="stylesheet" href="<?= h($staffAsset('tainguyen/ReintegrationBranchOps.css')) ?>"><?php endif; ?>
    <script src="js/ReintegrationStaffTable.js" defer></script>
    <?php if ($executiveShell): ?><link rel="stylesheet" href="tainguyen/ReintegrationExecutiveDashboard.css"><?php endif; ?>
    <?php if ($executiveBranches || $executiveCatalog || $executiveSupply || $executiveRooms || $executiveRoomPrices): ?><link rel="stylesheet" href="<?= h($staffAsset('tainguyen/ReintegrationExecutiveSubpages.css')) ?>"><?php endif; ?>
    <?php if ($workforcePage): ?><link rel="stylesheet" href="tainguyen/ReintegrationWorkforceDashboard.css"><?php endif; ?>
<?php if ($roleCode === 'VT05' && $refinedContent): ?><link rel="stylesheet" href="tainguyen/ReintegrationRecoveredShell.css"><?php endif; ?>
<link rel="stylesheet" href="tainguyen/ReintegrationIntegration.css">
<script src="js/ReintegrationData.js" defer></script>
<link rel="stylesheet" href="tainguyen/ServiceWorkspace.css"><link rel="stylesheet" href="tainguyen/ChiTiet.css"><link rel="stylesheet" href="tainguyen/BangCuon.css">
<script src="js/ChiTiet.js" defer></script>
<?php if ($branchRooms): ?><script src="js/ReintegrationReceptionLive.js" defer></script><?php endif; ?>
<?php if ($useDesktopChrome): ?>
    <?php foreach (['DesktopAppShell','DesktopSidebar','DesktopHeadbar','DesktopComponents'] as $sheet): ?>
        <link rel="stylesheet" href="<?= h($staffAsset("tainguyen/$sheet.css")) ?>">
    <?php endforeach; ?>
    <?php if ($receptionOverview): ?><link rel="stylesheet" href="<?= h($staffAsset('tainguyen/ReceptionOverview.css')) ?>"><?php endif; ?>
    <?php if ($desktopStaff): ?><link rel="stylesheet" href="<?= h($staffAsset('tainguyen/DesktopStaffContent.css')) ?>"><?php endif; ?>
<?php endif; ?>
</head>
<body class="staff-body role-<?= h(strtolower($roleCode)) ?><?= in_array($roleCode, ['VT02', 'VT03', 'VT04'], true) ? ' staff-ops-theme' : '' ?><?= ($roleCode === 'VT02' || $warehouseWorkspace || $warehouseMovements || $receptionOverview || $receptionAssignment || $receptionCalendar || $roomMap || $paymentWorkspace) ? ' reception-overview' : '' ?><?= $paymentWorkspace ? ' reception-payment' : '' ?><?= $receptionAssignment ? ' reception-assignment' : '' ?><?= $receptionCalendar ? ' reception-calendar' : '' ?><?= !empty($adminPreview) ? ' is-preview' : '' ?>">
    <?php if ($roleCode === 'VT05' && $refinedContent): ?><script>document.body.classList.add('recovered-role-shell');</script><?php endif; ?>
    <?php if ($branchOverview || $branchEmployees || $branchBookings || $branchRooms || $branchServices): ?><script>document.body.classList.add('vt05-overview-page');</script><?php if ($branchBookings): ?><script>document.body.classList.add('vt05-bookings-page');</script><?php endif; ?><?php if ($branchServices): ?><script>document.body.classList.add('vt05-services-page');</script><?php endif; ?><?php endif; ?>
    <a class="skip-link" href="#staff-main">Đến nội dung chính</a>
    <?php if ($executiveShell): ?><script>document.body.classList.add('executive-page');</script><?php endif; ?>
    <?php if ($workforcePage): ?><script>document.body.classList.add('workforce-page');</script><?php endif; ?>
    <?php if ($branchGoods): ?><script>document.body.classList.add('vt05-overview-page','vt05-goods-page');</script><?php endif; ?>
    <?php if ($branchReports): ?><script>document.body.classList.add('vt05-overview-page','vt05-reports-page');</script><?php endif; ?>
    <?php if ($branchInfo): ?><script>document.body.classList.add('vt05-overview-page','vt05-info-page');</script><?php endif; ?>
    <?php if ($branchOrders): ?><script>document.body.classList.add('vt05-overview-page','vt05-orders-page');</script><?php endif; ?>
    <?php if ($branchWarehouse): ?><script>document.body.classList.add('vt05-overview-page','vt05-warehouse-page');</script><?php endif; ?>
    <div class="staff-shell<?= $useDesktopChrome ? ' desktop-app' : '' ?>">
        <aside class="staff-sidebar" id="staff-sidebar" aria-label="Điều hướng vận hành">
            <?php require THU_MUC_VIEWS . '/Components/' . ($desktopApp ? 'DesktopSidebar.php' : ($warehouseWorkspace || $warehouseMovements ? 'ReintegrationWarehouseMenu.php' : ($roleCode === 'VT06' ? 'ReintegrationExecutiveMenu.php' : ($roleCode === 'VT05' ? 'ReintegrationBranchMenu.php' : 'ReintegrationMenu.php')))); ?>
        </aside>
        <div class="staff-main-column">
            <?php if ($useDesktopChrome): require THU_MUC_VIEWS . '/Components/DesktopHeadbar.php'; else: ?>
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
                    <?php if ($workforcePage && empty($adminPreview)): ?><a class="reintegration-workflow" href="<?= h($staffUrl('van-hanh-nhan-vien')) ?>">Thao tác nghiệp vụ</a><?php elseif ($executiveShell && empty($adminPreview) && in_array($trang, ['van-hanh-nhan-vien', 'van-hanh-tai-khoan'], true)): ?><a class="reintegration-workflow" href="<?= h($staffUrl('system-dashboard', ['workspace'=>'workforce'])) ?>">← Tổng quan nhân sự</a><?php elseif ($refinedContent && !$executiveOverview && empty($adminPreview) && !$receptionCalendar): ?><a class="reintegration-workflow" href="<?= h($staffUrl($branchEmployees?'branch-employees':($branchInfo?'branch-dashboard':$trang),['backend'=>'1'])) ?>">Thao tác nghiệp vụ</a><?php endif; ?>
                </div>
                <?php if ($billingPage && !$billingHistory): ?>
                <a class="staff-button staff-button-light bill-history-link" href="<?= h($staffUrl('le-tan-tong-quan', ['tab'=>'history'])) ?>">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
                    </svg>
                    Lịch sử giao dịch
                </a>
                <?php endif; ?>
                <?php if ($roleCode === 'VT02' || $warehouseWorkspace || $warehouseMovements || $executiveShell || ($roleCode === 'VT05' && $refinedContent)): ?>
                <div class="reception-header-tools">
                    <?php if ($receptionCalendar): ?>
                    <span class="calendar-source" role="status"><?php if ($calendarFixture): ?>Dữ liệu mẫu · <a href="<?= h($staffUrl('le-tan-lich-dat')) ?>">Lịch thực tế</a><?php else: ?><a href="<?= h($staffUrl('le-tan-lich-dat', ['calendarSource'=>'fixture'])) ?>">Xem lịch mẫu</a><?php endif; ?></span>
                    <?php endif; ?>
                    <?php if ($restorationFixture): ?><span class="calendar-source" role="status">Dữ liệu mẫu · Không phải dữ liệu vận hành</span><?php endif; ?>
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
<?php endif; ?>
<main id="staff-main" class="staff-content">
    <div class="staff-content-inner<?= !$refinedContent && !empty($sharedDirectory) ? ' van-hanh' : '' ?>">

        <?php if ($receptionDirectory): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/DanhBaLeTan.php'; ?>

        <?php elseif ($paymentWorkspace): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/ThanhToan/Workspace.php'; ?>

        <?php elseif ($receptionOverview): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/TongQuanNguon.php'; ?>

        <?php elseif ($careWorkspace): ?>
            <section id="care-workspace" aria-live="polite">
                <p role="status">Đang tải công việc…</p>
            </section>

        <?php elseif (!$refinedContent): ?>
            <?php require $fileNoiDung; ?>

        <?php elseif ($workforcePage): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/NhanSuHeThong.php'; ?>

        <?php elseif ($executiveBranches): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/ChiNhanhHeThong.php'; ?>

        <?php elseif ($executiveCatalog): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/DanhMucChinhSachHeThong.php'; ?>

        <?php elseif ($executiveSupply): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/HangHoaCungUngHeThong.php'; ?>

        <?php elseif ($executiveRooms): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/PhongHeThong.php'; ?>

        <?php elseif ($executiveRoomPrices): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/GiaPhongHeThong.php'; ?>

        <?php elseif ($executiveOverview): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/TongQuanHeThong.php'; ?>

        <?php elseif ($branchOverview): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/TongQuanChiNhanh.php'; ?>

        <?php elseif ($branchInfo): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/ThongTinChiNhanh.php'; ?>

        <?php elseif ($branchReports): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/BaoCaoChiNhanh.php'; ?>

        <?php elseif ($branchOrders): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/DonHangChiNhanh.php'; ?>

        <?php elseif ($branchWarehouse): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/KhoChiNhanh.php'; ?>

        <?php elseif ($branchGoods): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/HangHoaChiNhanh.php'; ?>

        <?php elseif ($branchServices): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/DichVuChiNhanh.php'; ?>

        <?php elseif ($warehouseMovements): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/Kho/Movements.php'; ?>

        <?php elseif ($branchRooms): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/PhongLuuTruChiNhanh.php'; ?>

        <?php elseif ($branchBookings): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/LichHenChiNhanh.php'; ?>

        <?php elseif ($branchEmployees): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/NhanVien.php'; ?>

        <?php elseif ($warehouseWorkspace): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/Kho/Workspace.php'; ?>

        <?php elseif ($receptionServiceLive): ?>
            <?php require THU_MUC_VIEWS . '/VanHanh/VongDoiDichVu.php'; ?>

        <?php elseif ($receptionAssignment): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/PhanCong.php'; ?>

        <?php elseif ($receptionCalendar): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/LichDat/Calendar.php'; ?>

        <?php elseif ($roomMap): ?>
            <?php require THU_MUC_VIEWS . '/Refined/VanHanh/PhongLuuTru.php'; ?>

        <?php else: ?>
            <?php require $fileNoiDung; ?>
        <?php endif; ?>

    </div>
</main>
<?php if (!$useDesktopChrome && !$receptionCalendar): ?>
    <footer class="staff-footer">
        <span>© PawNest · Hệ thống quản lý vận hành</span>
    </footer>
<?php endif; ?>
</div>


<?php if ($useDesktopChrome) require THU_MUC_VIEWS . '/Components/DesktopOverlays.php'; ?>
</div>
<div class="staff-sidebar-backdrop" id="staff-sidebar-backdrop" hidden></div>
<div id="modal"></div>
<div id="toast" role="status" aria-live="polite"></div>

<script id="pawnest-data" type="application/json">
    <?= json_encode([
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
        'cacheScope' => empty($adminPreview) && session_id() !== ''
            ? hash('sha256', 'pawnest-view|' . session_id() . '|' . layCsrfToken()) : null,
        'role' => $user['Ma_VT'] ?? null,
        ...($useDesktopChrome ? ['desktop' => $desktopConfig] : []),

        'managementPage' => $managementPage ?? null,
        'managementTabs' => $managementTabs ?? [],
        'managementUrls' => array_map(
            static fn($item) => $item['url'],
            $managementPages ?? []
        ),

        'csrfToken' => !empty($adminPreview)
            ? null
            : (function_exists('layCsrfToken')
                ? layCsrfToken()
                : (function_exists('csrfToken') ? csrfToken() : null)),

        'admin' => [
            'roleCode' => $roleCode,
            'roleTitle' => $roleTitle,
            'page' => $cauHinh['adminPage'] ?? 'dashboard',
            'pageTitle' => $tenTrang,
            'description' => $cauHinh['moTa'] ?? '',
            'branchCode' => $branchCode,
            'branchName' => $branchName,
            'employeeId' => $user['Ma_NV'] ?? null,
            'preview' => (bool)($adminPreview ?? false)
        ],

        'reception' => [
            'branchCode' => $branchCode,
            'branchName' => $branchName,
            'staffName' => $staffName,

            'serviceApi' => ($receptionLive || ($serviceLive ?? false))
                ? 'api/dich-vu-dat-lich.php'
                : null,

            ...(($receptionCalendar || $receptionOverview) ? [
                'hours' => [
                    'open' => chinhSachGrooming()['gio_mo'],
                    'close' => chinhSachGrooming()['gio_dong']
                ]
            ] : []),

            ...(($executiveShell
                || $paymentWorkspace
                || $branchOverview
                || $branchEmployees
                || $branchBookings
                || $branchRooms
                || $branchServices
                || $branchGoods
                || $branchOrders
                || $branchWarehouse
                || $branchReports
                || $branchInfo
            ) ? [
                'logoutApi' => 'api/xac-thuc.php?action=dang-xuat'
            ] : []),
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>
</script>

<script src="js/Chung.js" defer></script>
<?php if ($warehouseMovements): ?><script src="<?= h($staffAsset('js/ReintegrationWarehouseMovements.js')) ?>" defer></script><?php endif; ?>

<?php if ($receptionOverview || $warehouseWorkspace): ?>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveShared.js')) ?>" defer></script>
<?php endif; ?>

<?php if ($careWorkspace): ?>
    <script src="<?= h($staffAsset('js/CareWorkspace.js')) ?>" defer></script>
<?php endif; ?>

<?php if ($warehouseWorkspace && empty($adminPreview)): ?>
    <script src="<?= h($staffAsset('js/WarehouseOperations.js')) ?>" defer></script>
<?php endif; ?>

<?php if ($restorationFixture): ?>
    <script src="fixtures/restored-original.js" defer></script>
    <script src="js/ReintegrationOriginalPreview.js" defer></script>
    <script src="js/ReintegrationRoleSampleData.js" defer></script>
<?php endif; ?>

<?php if (!empty($adminPreview) && $roleCode === 'VT02' && !$receptionCalendar): ?>
    <script src="js/StaffDemo.js" defer></script>
<?php endif; ?>

<?php if ($receptionDirectory): ?>
    <?php if (in_array($trang, ['le-tan-don-hang', 'le-tan-chi-tiet-don-hang'], true)): ?>
        <script src="<?= h($staffAsset('js/DonHangVanHanh.js')) ?>" defer></script>
    <?php endif; ?>
    <script src="<?= h($staffAsset('js/DanhBaVanHanhLeTan.js')) ?>" defer></script>

<?php elseif ($paymentWorkspace): ?>
    <script src="<?= h($staffAsset('js/ReintegrationReceptionPayment.js')) ?>" defer></script>

<?php elseif (!$refinedContent): ?>
    <script src="js/XacThuc.js" defer></script>
    <?php if ($roleCode === 'VT02'): ?>
        <script src="<?= h($staffAsset('js/HoaDonVanHanh.js')) ?>" defer></script>
    <?php endif; ?>
    <script src="js/BangCuon.js" defer></script>


                <script src="js/DongHoVanHanh.js" defer></script>
                <?php if ($roleCode === 'VT03'): ?><script src="js/AnhVeSinh.js" defer></script><?php endif; ?>
                <?php if (empty($adminPreview) && in_array($roleCode, ['VT02', 'VT03', 'VT05', 'VT06'], true)): ?><script src="js/ServiceHeader.js" defer></script><?php endif; ?>
                <?php if ($sharedDirectory): ?>
                    <script src="js/ReintegrationTeamVanHanh.js" defer></script>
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


                    <?php endif; ?>
                    <?php if (!$giaoTraTrucTiep && in_array($roleCode, ['VT02', 'VT03', 'VT04'], true)): ?>

                    <?php endif; ?>
                    <?php if ($giaoTraTrucTiep): ?>
                    <?php elseif ($khoTrucTiep): ?><script src="<?= h($staffAsset('js/Kho.js')) ?>" defer></script>
                    <?php elseif (!$donQuanLyTrucTiep): ?>
                        <?php if ($roleCode === 'VT02'): ?><script src="<?= h($staffAsset('js/ThuNgan.js')) ?>" defer></script>
                            <script src="<?= h($staffAsset('js/LeTan.js')) ?>" defer></script><?php else: ?><script src="<?= h($staffAsset('js/ReintegrationAdminConsole.js')) ?>" defer></script><?php endif; ?>
                    <?php endif; ?>
                    <?php if (in_array($trang, ['quan-ly-don-mua', 'quan-ly-chi-tiet-don-mua'], true)): ?>
                        <script src="<?= h($staffAsset('js/DonHangVanHanh.js')) ?>" defer></script>
                    <?php endif; ?>
                    <?php if ($roomMap): ?>
                        <script src="<?= h($staffAsset('js/ReintegrationAdminConsole.js')) ?>" defer></script>
                        <script src="js/PhongLeTan.js" defer></script>
                    <?php endif; ?>
                <?php endif; ?>

            <?php else: ?>


<?php if (isset($managementPage)
    && !$executiveShell
    && !$branchOverview
    && !$branchEmployees
    && !$branchBookings
    && !$branchRooms
    && !$branchServices
    && !$branchGoods
    && !$branchOrders
    && !$branchWarehouse
    && !$branchReports
    && !$branchInfo): ?>
    <script src="js/Management.js" defer></script>
<?php endif; ?>

<?php if ($workforcePage): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationWorkforceCharts.js" defer></script>
    <script src="js/ReintegrationWorkforceDashboard.js" defer></script>

<?php elseif ($executiveBranches): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveShared.js')) ?>" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveBranches.js')) ?>" defer></script>

<?php elseif ($executiveCatalog): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveShared.js')) ?>" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveCatalog.js')) ?>" defer></script>

<?php elseif ($executiveSupply): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveShared.js')) ?>" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationWarehouseStatus.js')) ?>" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveSupply.js')) ?>" defer></script>

<?php elseif ($executiveRooms): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveShared.js')) ?>" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveRooms.js')) ?>" defer></script>

<?php elseif ($executiveRoomPrices): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveShared.js')) ?>" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationExecutiveRoomPrices.js')) ?>" defer></script>

<?php elseif ($executiveOverview): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationExecutiveCharts.js" defer></script>
    <script src="js/ReintegrationExecutiveDashboard.js" defer></script>

<?php elseif ($branchOverview): ?>
    <script src="js/ReintegrationBranchAnalytics.js" defer></script>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationBranchOverview.js" defer></script>

<?php elseif ($branchInfo): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationBranchInfo.js" defer></script>

<?php elseif ($branchReports): ?>
    <script src="js/ReintegrationWarehouseStatus.js" defer></script>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationBranchReportCharts.js" defer></script>
    <script src="js/ReintegrationBranchReports.js" defer></script>

<?php elseif ($branchOrders): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationBranchOrders.js')) ?>" defer></script>

<?php elseif ($branchWarehouse): ?>
    <script src="js/ReintegrationWarehouseStatus.js" defer></script>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationBranchWarehouse.js')) ?>" defer></script>

<?php elseif ($branchGoods): ?>
    <script src="js/ReintegrationWarehouseStatus.js" defer></script>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationBranchGoods.js" defer></script>

<?php elseif ($branchServices): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationBranchServices.js" defer></script>

<?php elseif ($branchRooms): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationBranchRooms.js" defer></script>

<?php elseif ($branchBookings): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationBranchBookings.js" defer></script>

<?php elseif ($branchEmployees): ?>
    <script src="js/ReintegrationReceptionShell.js" defer></script>
    <script src="js/ReintegrationBranchEmployees.js" defer></script>

<?php elseif ($receptionOverview): ?>

<?php elseif ($careWorkspace): ?>

<?php elseif ($receptionLive): ?>
    <script src="js/ReintegrationReceptionDashboard.js" defer></script>
    <script src="<?= h($staffAsset('js/ReintegrationReceptionLive.js')) ?>" defer></script>
    <?php if ($receptionServiceLive): ?>
        <script src="js/VongDoiDichVu.js" defer></script>
    <?php endif; ?>

<?php elseif ($roleCode === 'VT02' && !$receptionCalendar): ?>
    <script src="js/ReintegrationReceptionRoomData.js" defer></script>
    <script src="js/ReintegrationReceptionDashboard.js" defer></script>
    <script src="js/ThuNgan.js" defer></script>
    <script src="js/LeTan.js" defer></script>

<?php elseif (!$warehouseWorkspace && !$warehouseMovements): ?>
    <script src="js/ReintegrationAdminConsole.js" defer></script>
<?php endif; ?>

<?php if ($roomMap): ?>
    <script src="js/ReintegrationPhongLeTan.js" defer></script>
<?php endif; ?>

<?php if ($warehouseWorkspace || (empty($adminPreview) && $branchOverview)): ?>
    <script src="js/ReintegrationOverviewLive.js" defer></script>
<?php endif; ?>

<?php endif; ?>

<?php if (!$useDesktopChrome): ?>
    <script src="js/ReintegrationShell.js" defer></script>
<?php endif; ?>

<?php if ($useDesktopChrome): ?>
    <script src="<?= h($staffAsset('js/DesktopAppShell.js')) ?>" defer></script>

    <?php if ($desktopStaff): ?>
        <script src="<?= h($staffAsset('js/DesktopStaffContent.js')) ?>" defer></script>
    <?php endif; ?>

    <?php if ($receptionOverview): ?>
        <script src="<?= h($staffAsset('js/ReintegrationReceptionLive.js')) ?>" defer></script>
        <script src="<?= h($staffAsset('js/ReceptionOverview.js')) ?>" defer></script>
    <?php endif; ?>
<?php endif; ?>

</body>

</html>
