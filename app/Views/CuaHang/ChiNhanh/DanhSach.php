<?php
require_once THU_MUC_GOC . '/app/Controllers/ChiNhanhController.php';
$branchDirectory = null;
try {
    $branchDirectory = array_column(layDanhSachChiNhanhHoatDong(), null, 'Ma_CN');
} catch (Throwable $error) {
    error_log('PawNest branch directory: ' . $error->getCode());
}
$branchDetail = $trang === 'chi-tiet-chi-nhanh';
$branch = $branchDirectory[thamSo('ma_cn')] ?? (!$branchDetail && $branchDirectory ? reset($branchDirectory) : null);
if ($branchDetail && $branchDirectory !== null && !$branch) http_response_code(404);
$positions = [[23, 25], [70, 18], [35, 77], [71, 60]];
?>
<div class="container customer-branches">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <a href="<?= h(url('chi-nhanh')) ?>">Chi nhánh</a></div>
    <div class="customer-branch-heading">
        <h1><?= $branchDetail && $branch ? h($branch['Ten_CN']) : 'Hệ thống chi nhánh PawNest' ?></h1>
        <p>Xem địa chỉ, thông tin liên hệ và dịch vụ có tại từng chi nhánh.</p>
    </div>
    <?php if ($branchDirectory === null): ?>
        <p role="alert">Chưa tải được danh sách chi nhánh. <a class="link" href="<?= h(url('chi-nhanh')) ?>">Thử lại</a></p>
    <?php elseif (!$branch): ?>
        <p role="status">Chưa tìm thấy chi nhánh. <a class="link" href="<?= h(url('chi-nhanh')) ?>">Xem danh sách</a></p>
    <?php else: ?>
    <div class="customer-branch-layout">
        <div class="branch-locator">
            <form method="get" action="index.php">
                <input type="hidden" name="trang" value="chi-nhanh">
                <label class="field">Chọn chi nhánh
                    <select name="ma_cn">
                        <?php foreach ($branchDirectory as $id=>$entry): ?>
                            <option value="<?= h($id) ?>"<?= $branch['Ma_CN'] === $id ? ' selected' : '' ?>><?= h($entry['Ten_CN']) ?></option>
                        <?php endforeach; ?>
                    </select>
                </label>
                <button class="btn outline sm" type="submit">Xem chi nhánh</button>
            </form>
            <article class="customer-branch-card">
                <h2><?= h($branch['Ten_CN']) ?></h2>
                <p><?= icon('pin') ?> <span><?= h(implode(', ', array_filter([$branch['Dia_Chi'] ?? '', $branch['Phuong_Xa'] ?? '', $branch['Tinh_Thanh'] ?? '']))) ?></span></p>
                <?php if (!empty($branch['SDT'])): ?><p><a class="link" href="tel:<?= h($branch['SDT']) ?>"><?= h($branch['SDT']) ?></a></p><?php endif; ?>
                <?php if (!empty($branch['Email'])): ?><p><a class="link" href="mailto:<?= h($branch['Email']) ?>"><?= h($branch['Email']) ?></a></p><?php endif; ?>
                <?php if (!$branchDetail): ?>
                    <a class="btn" href="<?= h(url('chi-tiet-chi-nhanh', ['ma_cn'=>$branch['Ma_CN']])) ?>">Xem chi tiết <?= icon('arrow') ?></a>
                <?php else: ?>
                    <div class="branch-service-links">
                        <a class="link" href="<?= h(url('dich-vu', ['cn'=>$branch['Ma_CN']])) ?>">Grooming tại chi nhánh</a>
                        <a class="link" href="<?= h(url('luu-tru', ['cn'=>$branch['Ma_CN']])) ?>">Lưu trú tại chi nhánh</a>
                    </div>
                <?php endif; ?>
            </article>
        </div>
        <figure class="branch-map">
            <div class="branch-map-scene">
                <svg viewBox="0 0 700 440" preserveAspectRatio="none" aria-hidden="true">
                    <rect width="700" height="440" fill="#e9eee9"/>
                    <path fill="#d4e4cd" d="M20 25h105l12 81H29zM204 152l95-27 24 60-94 34zM491 58h72l15 71-86 14zM465 330l107-23 23 99-98 12zM15 306l85-27 24 103-109 12z"/>
                    <path fill="#bedcd3" d="M588 205q40-42 83-5l6 39-58 23z"/>
                    <g fill="none" stroke="#fbfcf8" stroke-width="12">
                        <path d="M0 105 185 135 380 78 700 129M0 225 118 199 270 248 453 206 700 273M0 351 160 321 358 344 505 280 700 320M0 394 212 400 300 440"/>
                        <path d="M52 0l26 107-14 120 40 213M155 0l34 135-30 186-17 119M304 0l-12 103 61 96-25 241M418 0l-28 156 52 98-25 186M542 0l6 120-21 117 44 203M632 0l6 187-24 253"/>
                    </g>
                    <path d="M748-45C662 56 594 116 604 234S482 321 515 471" stroke="#a3cadb" stroke-width="48" fill="none"/>
                    <path d="M-15 158 155 184 323 126 480 145 715 86M16 443l199-180 248-19 253 112" fill="none" stroke="#fff1c6" stroke-width="9"/>
                </svg>
                <?php foreach (array_values($branchDirectory) as $index=>$entry):
                    if (!isset($positions[$index])) continue;
                    [$x, $y] = $positions[$index];
                    $selected = $entry['Ma_CN'] === $branch['Ma_CN'];
                ?>
                    <a class="locator-pin<?= $selected ? ' is-active' : '' ?>" style="--pin-x:<?= $x ?>%;--pin-y:<?= $y ?>%"
                       href="<?= h(url('chi-nhanh', ['ma_cn'=>$entry['Ma_CN']])) ?>"<?= $selected ? ' aria-current="location"' : '' ?>>
                        <?= icon('pin') ?><span><?= h(preg_replace('/^PawNest\s+/u', '', $entry['Ten_CN'])) ?></span>
                    </a>
                <?php endforeach; ?>
                <?php if (!in_array($branch['Ma_CN'], array_slice(array_keys($branchDirectory), 0, count($positions)), true)): ?>
                    <span class="locator-pin is-active" style="--pin-x:50%;--pin-y:49%" aria-current="location"><?= icon('pin') ?><span><?= h($branch['Ten_CN']) ?></span></span>
                <?php endif; ?>
            </div>
            <figcaption>Bản đồ minh họa, không dùng để chỉ đường</figcaption>
        </figure>
    </div>
    <?php endif; ?>
</div>
