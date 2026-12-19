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
$serviceLive = empty($adminPreview) && in_array($trang, [
    'le-tan-lich-dat','le-tan-chi-tiet-lich-dat','le-tan-tong-quan','le-tan-phan-cong','le-tan-thanh-toan','care-dashboard',
    'care-assignments','care-services','care-stays','care-rooms','care-pets',
    'branch-dashboard','branch-bookings','branch-reports','branch-rooms','system-dashboard','system-reports','system-rooms'
], true) && in_array(thamSo('view'), ['', 'services', 'stays', 'reports'], true);
$staffOrderLive=empty($adminPreview)&&in_array($trang,['branch-orders','system-orders'],true);
if($staffOrderLive)$fileNoiDung=THU_MUC_VIEWS.'/VanHanh/DonHang/VanHanh.php';
if ($serviceLive) {
    $fileNoiDung = THU_MUC_VIEWS . '/VanHanh/VongDoiDichVu.php';
    $billingPage = false;
    $billingHistory = false;
}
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
    <?php if (in_array($roleCode, ['VT02', 'VT03', 'VT04'], true) || in_array($trang, ['quan-ly-don-mua','quan-ly-chi-tiet-don-mua'], true)): ?><link rel="stylesheet" href="tainguyen/StaffOpsTheme.css"><?php endif; ?>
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
<body class="staff-body<?= $serviceLive||$staffOrderLive||$sharedDirectory?' service-workspace-live':'' ?> role-<?= h(strtolower($roleCode)) ?><?= in_array($roleCode, ['VT02', 'VT03', 'VT04'], true) ? ' staff-ops-theme' : '' ?><?= !empty($adminPreview) ? ' is-preview' : '' ?>">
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
                    <?php elseif ($giaoTraTrucTiep): ?>
                    <nav class="bill-breadcrumb" aria-label="Đường dẫn">
                        <a href="<?= h($staffUrl($cauHinh['tienToGiaoTra'] . '-' . $cauHinh['phanHeGiaoTra'], ['id'=>null])) ?>"><?= h($cauHinh['phanHeGiaoTra'] === 'giao-hang' ? 'Giao hàng' : 'Trả hàng') ?></a>
                        <span aria-hidden="true">/</span><span aria-current="page"><?= h($tenTrang) ?></span>
                    </nav>
                    <?php elseif ($donQuanLyTrucTiep): ?>
                    <nav class="bill-breadcrumb" aria-label="Đường dẫn">
                        <a href="<?= h($staffUrl('quan-ly-don-mua', ['id'=>null])) ?>">Đơn hàng sản phẩm</a>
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
                    <?php if (empty($adminPreview) && in_array($roleCode,['VT02','VT03','VT05','VT06'],true)): ?>
                    <details class="service-alerts"><summary>Thông báo <span id="service-alert-count">…</span></summary><div id="service-alert-list" aria-live="polite">Đang tải…</div></details>
                    <?php endif; ?>
                    <?php require THU_MUC_VIEWS . '/Components/TaiKhoanHeader.php'; ?>
                </div>
            </header>
            <main id="staff-main" class="staff-content">
                <div class="staff-content-inner<?= $sharedDirectory ? ' van-hanh' : '' ?>">
                    <?php if ($roomMap && !$serviceLive): ?>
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
        'csrfToken' => $adminPreview ? null : layCsrfToken(),
        'admin' => ['roleCode'=>$roleCode, 'roleTitle'=>$roleTitle, 'page'=>$cauHinh['adminPage'] ?? 'dashboard', 'pageTitle'=>$tenTrang, 'description'=>$cauHinh['moTa'] ?? '', 'branchCode'=>$branchCode, 'branchName'=>$branchName, 'employeeId'=>$user['Ma_NV'] ?? null, 'preview'=>(bool)($adminPreview ?? false)],
        'reception' => [
            'branchCode' => $branchCode,
            'branchName' => $branchName,
            'staffName' => $staffName,
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
    <script src="js/Chung.js" defer></script>
    <script src="js/XacThuc.js" defer></script>
    <?php if (empty($adminPreview) && in_array($roleCode,['VT02','VT03','VT05','VT06'],true)): ?><script src="js/ServiceHeader.js" defer></script><?php endif; ?>
    <?php if ($sharedDirectory): ?>
    <script src="js/VanHanh.js" defer></script>
    <?php if (!empty($screenData['liveEditor'])): ?><script src="js/VanHanhLuong.js" defer></script><?php endif; ?>
    <?php elseif ($staffOrderLive): ?>
    <script src="js/DonHangVanHanh.js" defer></script>
    <?php elseif ($serviceLive): ?>
    <script src="js/VongDoiDichVu.js" defer></script>
    <?php else: ?>
    <?php if (isset($managementPage) && !$khoTrucTiep && !$donQuanLyTrucTiep): ?>
    <script src="js/StaffDemo.js" defer></script>
    <script src="js/Management.js" defer></script>
    <?php endif; ?>
    <?php if (!$giaoTraTrucTiep && in_array($roleCode, ['VT02','VT03','VT04'], true)): ?>
    <script src="js/StaffDemo.js" defer></script>
    <?php endif; ?>
    <?php if ($giaoTraTrucTiep): ?>
    <?php elseif ($khoTrucTiep): ?><script src="js/Kho.js" defer></script>
    <?php elseif ($roleCode === 'VT02'): ?><script src="js/ThuNgan.js" defer></script><script src="js/LeTan.js" defer></script><?php elseif (!$donQuanLyTrucTiep): ?><script src="js/AdminConsole.js" defer></script><?php endif; ?>
    <?php if (in_array($trang, ['le-tan-don-hang','le-tan-chi-tiet-don-hang','quan-ly-don-mua','quan-ly-chi-tiet-don-mua'], true)): ?>
    <script src="js/DonHangVanHanh.js" defer></script>
    <?php endif; ?>
    <?php if ($roomMap): ?>
    <script src="js/AdminConsole.js" defer></script>
    <script src="js/PhongLeTan.js" defer></script>
    <?php endif; ?>
    <?php endif; ?>
</body>
</html>
