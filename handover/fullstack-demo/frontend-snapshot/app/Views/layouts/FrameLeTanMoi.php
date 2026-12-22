<?php
/** Presentation-only composition: keep original content, JSON, API scripts and role guards. */
$receptionOverview = $trang === 'le-tan-tong-quan' && thamSo('tab') === 'overview';
$receptionAssignment = $trang === 'le-tan-phan-cong' || ($trang === 'le-tan-lich-dat' && thamSo('tab') === 'assignments');
$receptionCalendar = false;
$receptionServices = !$roomMap && ($serviceLive || in_array($trang, ['le-tan-tong-quan','le-tan-thanh-toan','le-tan-pos','le-tan-don-hang','le-tan-chi-tiet-don-hang','le-tan-ton-kho'], true));
$paymentWorkspace = in_array($trang, ['le-tan-tong-quan','le-tan-thanh-toan'], true) && !$receptionOverview;
if ($trang === 'van-hanh-khach-hang') $tenTrang = 'Khách hàng';
elseif ($trang === 'le-tan-lich-dat' && thamSo('tab') === 'services') $tenTrang = 'Dịch vụ';
elseif ($paymentWorkspace) $tenTrang = thamSo('tab') === 'history' ? 'Lịch sử giao dịch' : 'Thanh toán';
ob_start(); require THU_MUC_VIEWS . '/Components/MenuReceptionRefined.php'; $vt02Menu = ob_get_clean();
ob_start(); ?>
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
                <?php if ($roleCode === 'VT02'): ?>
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
<?php $vt02Header = ob_get_clean();
$vt02Html = preg_replace('~(<aside\b[^>]*id="staff-sidebar"[^>]*>).*?</aside>~s', '$1' . $vt02Menu . '</aside>', $vt02Html, 1);
$vt02Html = preg_replace('~(<div class="staff-main-column">)\s*<button\b[^>]*id="staff-menu-toggle".*?</button>~s', '$1' . $vt02Header, $vt02Html, 1);
$vt02Html = preg_replace('~(<body class=")([^"]*)(")~', '$1$2 reception-overview vt02-unified$3', $vt02Html, 1);
$vt02Html = str_replace('</head>', '<link rel="stylesheet" href="tainguyen/ReceptionDashboard.css"><link rel="stylesheet" href="tainguyen/ReceptionOverview.css"><link rel="stylesheet" href="tainguyen/ReceptionUnified.css"></head>', $vt02Html);
$vt02Html = str_replace('<script src="js/MenuVanHanh.js" defer></script>', '<script src="js/ReceptionUnified.js" defer></script>', $vt02Html);
$vt02Html = str_replace('js/DongHoVanHanh.js', 'js/DongHoVanHanh.js', $vt02Html);
echo $vt02Html;
