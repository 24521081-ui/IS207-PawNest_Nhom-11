<?php
// VT03 presentation from references/. Authentication and route guards remain in public/index.php.
$careStay = in_array($trang, ['care-stays','care-pets'], true);
$carePreview = !empty($adminPreview);
$careTitle = $careStay ? 'Chăm sóc lưu trú' : 'Lịch làm việc';
$careName = $carePreview ? 'Nguyễn Thanh Tú' : ($duLieuBanDau['profile']['name'] ?? $user['Ho_Ten'] ?? 'Nhân viên');
$careBranch = $user['Ten_CN'] ?? ('Chi nhánh ' . ($user['Ma_CN'] ?? ''));
if ($carePreview) $careBranch = 'Thảo Điền';
$careUrl = static fn(string $page, array $params = []): string => url($page, array_merge($carePreview ? ['previewRole'=>'VT03'] : [], $params));
$carePaw = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4"/><ellipse cx="5" cy="10" rx="2" ry="3" transform="rotate(-25 5 10)"/><ellipse cx="10" cy="5" rx="2" ry="3"/><ellipse cx="17" cy="7" rx="2" ry="3" transform="rotate(25 17 7)"/></svg>';
?>
<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title><?= h($careTitle) ?> | PawNest</title>
<link rel="icon" href="tainguyen/images/logo/dog.svg"><link rel="stylesheet" href="tainguyen/ReintegrationCareWorkspace.css"></head>
<body class="care-app">
<a href="#care-main" class="care-skip">Đến nội dung chính</a>
<aside class="care-sidebar" id="care-sidebar" aria-label="Điều hướng chăm sóc">
<a class="care-brand" href="<?= h($careUrl('care-assignments')) ?>"><?= $carePaw ?><span><strong>PawNest</strong><small><?= h($careBranch) ?></small></span></a>
<nav aria-label="Chăm sóc"><a href="<?= h($careUrl('care-assignments')) ?>" <?= !$careStay ? 'aria-current="page"' : '' ?>><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 5h16v16H4zM4 10h16M8 2v6m8-6v6M8 14h2m4 0h2m-8 3h2m4 0h2"/></svg>Lịch làm việc</a><a href="<?= h($careUrl('care-stays')) ?>" <?= $careStay ? 'aria-current="page"' : '' ?>><?= $carePaw ?>Chăm sóc lưu trú</a></nav>
<details class="care-account"><summary><span class="care-avatar">TT</span><span><strong><?= h($careName) ?></strong><small>Nhân viên chăm sóc</small></span></summary><div>
<?php foreach (['care-services'=>'Dịch vụ đang thực hiện','care-pets'=>'Hồ sơ thú cưng','care-stays'=>'Nhật ký lưu trú','care-rooms'=>'Vệ sinh phòng','care-profile'=>'Hồ sơ cá nhân'] as $page=>$label): ?><a href="<?= h($careUrl($page, ['backend'=>'1'])) ?>"><?= h($label) ?></a><?php endforeach; ?>
<?php if (!$carePreview): ?><button type="button" id="care-logout">Đăng xuất</button><?php endif; ?></div></details>
</aside>
<div class="care-column"><header class="care-header"><button type="button" id="care-menu" aria-label="Ẩn hoặc mở menu" aria-expanded="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 4h18v16H3zM9 4v16"/></svg></button><h1><?= h($careTitle) ?></h1><div class="care-header-right"><?php if ($carePreview): ?><span class="care-preview">Dữ liệu mẫu</span><?php endif; ?><time id="care-clock"></time><details class="care-notifications"><summary aria-label="Thông báo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 3 7 3 8H3c0-1 3-2 3-8M10 21h4"/></svg></summary><p>Chưa có nguồn thông báo được kết nối.</p></details></div></header>
<main id="care-main" data-view="<?= $careStay ? 'stays' : 'schedule' ?>"><div class="care-day"><h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 5h16v16H4zM4 10h16M8 2v6m8-6v6"/></svg><span id="care-date"></span></h2><span id="care-context"></span></div><p id="care-status" role="status" hidden></p><div id="care-content" aria-live="polite"></div></main></div>
<button type="button" class="care-backdrop" id="care-backdrop" aria-label="Đóng menu" hidden></button>
<dialog id="care-detail" aria-labelledby="care-detail-title"><header><h2 id="care-detail-title"></h2><button type="button" data-close aria-label="Đóng chi tiết">×</button></header><div id="care-detail-body"></div></dialog>
<script id="care-bootstrap" type="application/json"><?= json_encode(['preview'=>$carePreview,'branch'=>$user['Ma_CN'] ?? '', 'employee'=>$user['Ma_NV'] ?? '', 'csrf'=> $carePreview ? null : layCsrfToken(), 'legacyUrl'=>$careUrl('care-assignments',['backend'=>'1'])], JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE) ?></script><script src="js/ReintegrationCareWorkspace.js" defer></script></body></html>
