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
$mapEntries = array_values($branchDirectory ?? []);
$selectedPosition = [50, 49];
foreach ($positions as $index => $position) {
    if (isset($mapEntries[$index]) && $mapEntries[$index]['Ma_CN'] === ($branch['Ma_CN'] ?? null)) {
        $selectedPosition = $position;
        break;
    }
}
?>
<link rel="stylesheet" href="tainguyen/ChiNhanh.css?v=<?= filemtime(dirname(__DIR__, 4) . '/public/tainguyen/ChiNhanh.css') ?>">
<section class="branch-directory-page">
    <div class="branch-directory-paws" aria-hidden="true"><span><?= icon('paw') ?></span><span><?= icon('paw') ?></span></div>
    <div class="container customer-branches">
        <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <a href="<?= h(url('chi-nhanh')) ?>">Chi nhánh</a></div>
        <div class="customer-branch-heading">
            <h1><?= $branchDetail && $branch ? h($branch['Ten_CN']) : 'Hệ thống chi nhánh PawNest' ?></h1>
        </div>
        <?php if ($branchDirectory === null): ?>
            <p role="alert">Chưa tải được danh sách chi nhánh. <a class="link" href="<?= h(url('chi-nhanh')) ?>">Thử lại</a></p>
        <?php elseif (!$branch): ?>
            <p role="status">Chưa tìm thấy chi nhánh. <a class="link" href="<?= h(url('chi-nhanh')) ?>">Xem danh sách</a></p>
        <?php else: ?>
        <div class="customer-branch-layout">
            <div class="branch-locator">
                <form class="branch-picker" method="get" action="index.php">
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
                    <?php if ($branchDetail): ?>
                        <div class="branch-service-links">
                            <a class="link" href="<?= h(url('dich-vu', ['cn'=>$branch['Ma_CN']])) ?>">Grooming tại chi nhánh</a>
                            <a class="link" href="<?= h(url('luu-tru', ['cn'=>$branch['Ma_CN']])) ?>">Lưu trú tại chi nhánh</a>
                        </div>
                    <?php endif; ?>
                </article>
            </div>
            <figure class="branch-map">
                <div class="branch-map-viewport" role="group" aria-label="Bản đồ minh họa các chi nhánh" tabindex="0">
                    <div class="branch-map-scene">
                        <?php require __DIR__ . '/BanDo.php'; ?>
                        <span class="branch-map-origin" title="Vị trí của bạn (minh họa)">
                            <svg viewBox="0 0 24 30" aria-hidden="true"><path fill="#e53935" stroke="#fff" stroke-width="1.5" d="M12 1a10 10 0 0 0-10 10c0 7 10 17 10 17s10-10 10-17A10 10 0 0 0 12 1Z"/><circle cx="12" cy="11" r="3.5" fill="#fff"/></svg>
                            <span>Vị trí của bạn</span>
                        </span>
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
                    <div class="branch-map-controls" role="group" aria-label="Thu phóng bản đồ" hidden>
                        <button type="button" class="branch-map-zoom-in" aria-label="Phóng to" title="Phóng to">+</button>
                        <button type="button" class="branch-map-zoom-out" aria-label="Thu nhỏ" title="Thu nhỏ">−</button>
                        <button type="button" class="branch-map-reset" aria-label="Đặt lại góc nhìn" title="Đặt lại góc nhìn">↺</button>
                    </div>
                </div>
            </figure>
        </div>
        <?php endif; ?>
    </div>
</section>
