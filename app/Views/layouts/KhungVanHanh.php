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
$billingPage = $roleCode === 'VT02' && $trang === 'le-tan-tong-quan';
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
if ($roleCode === 'VT04' && in_array($trang, ['warehouse-dashboard', 'warehouse-products'], true)) {
    header('Location: ' . $staffUrl('warehouse-inventory'));
    exit;
}
$stocktakePage = $roleCode === 'VT04' && $trang === 'warehouse-stocktake';
if (in_array($roleCode, ['VT05','VT06'], true)) require THU_MUC_VIEWS . '/Components/ManagementPages.php';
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
    <?php if (in_array($roleCode, ['VT02', 'VT03', 'VT04'], true)): ?><link rel="stylesheet" href="tainguyen/StaffOpsTheme.css"><?php endif; ?>
    <?php if ($roleCode === 'VT03'): ?><link rel="stylesheet" href="tainguyen/ChamSoc.css"><?php endif; ?>
    <link rel="stylesheet" href="tainguyen/MenuTaiKhoan.css">
    <?php if (isset($managementPage)): ?><link rel="stylesheet" href="tainguyen/Management.css"><?php endif; ?>
    <?php if ($roleCode === 'VT02'): ?><link rel="stylesheet" href="tainguyen/ThuNgan.css"><?php endif; ?>
    <?php if ($roomMap): ?><link rel="stylesheet" href="tainguyen/PhongLeTan.css"><?php endif; ?>
    <?php if ($stocktakePage): ?>
        <link rel="stylesheet" href="tainguyen/Stocktake.css">
        <script src="js/Stocktake.js" defer></script>
    <?php endif; ?>
</head>
<body class="staff-body role-<?= h(strtolower($roleCode)) ?><?= in_array($roleCode, ['VT02', 'VT03', 'VT04'], true) ? ' staff-ops-theme' : '' ?><?= !empty($adminPreview) ? ' is-preview' : '' ?>">
    <a class="skip-link" href="#staff-main">Đến nội dung chính</a>
    <div class="staff-shell">
        <aside class="staff-sidebar" id="staff-sidebar" aria-label="Điều hướng vận hành">
            <?php require THU_MUC_VIEWS . '/Components/' . ($roleCode === 'VT02' ? 'MenuVanHanh.php' : 'MenuQuanTri.php'); ?>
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
                        <span aria-hidden="true">/</span>
                        <span aria-current="page"><?= h($tenTrang) ?></span>
                    </nav>
                    <?php else: ?>
                    <span class="staff-eyebrow">KHU VỰC VẬN HÀNH</span>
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
                <div class="staff-account">
                    <div class="staff-branch"><span class="staff-live-dot"></span><?= h($branchName) ?></div>
                    <?php require THU_MUC_VIEWS . '/Components/TaiKhoanHeader.php'; ?>
                </div>
            </header>
            <main id="staff-main" class="staff-content">
                <div class="staff-content-inner">
                    <?php if ($roomMap): ?>
                        <section id="reception-rooms" aria-label="Sơ đồ phòng lưu trú">Đang tải sơ đồ phòng…</section>
                    <?php else: ?>
                        <?php require $fileNoiDung; ?>
                    <?php endif; ?>
                </div>
            </main>
            <footer class="staff-footer">
                <span>© PawNest · Hệ thống quản lý vận hành</span>
            </footer>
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
        'csrfToken' => $adminPreview ? null : csrfToken(),
        'admin' => ['roleCode'=>$roleCode, 'roleTitle'=>$roleTitle, 'page'=>$cauHinh['adminPage'] ?? 'dashboard', 'pageTitle'=>$tenTrang, 'description'=>$cauHinh['moTa'] ?? '', 'branchCode'=>$branchCode, 'branchName'=>$branchName, 'employeeId'=>$user['Ma_NV'] ?? null, 'preview'=>(bool)($adminPreview ?? false)],
        'reception' => [
            'branchCode' => $branchCode,
            'branchName' => $branchName,
            'staffName' => $staffName,
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
    <script src="js/Chung.js" defer></script>
    <?php if (isset($managementPage)): ?>
    <script src="js/StaffDemo.js" defer></script>
    <script src="js/Management.js" defer></script>
    <?php endif; ?>
    <?php if (in_array($roleCode, ['VT02','VT03','VT04'], true)): ?>
    <script src="js/StaffDemo.js" defer></script>
    <?php endif; ?>
    <?php if ($roleCode === 'VT02'): ?><script src="js/ThuNgan.js" defer></script><script src="js/LeTan.js" defer></script><?php else: ?><script src="js/AdminConsole.js" defer></script><?php endif; ?>
    <?php if ($roomMap): ?>
    <script src="js/AdminConsole.js" defer></script>
    <script src="js/PhongLeTan.js" defer></script>
    <?php endif; ?>
</body>
</html>
