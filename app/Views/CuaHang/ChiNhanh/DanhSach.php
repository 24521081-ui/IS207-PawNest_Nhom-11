<?php
require_once THU_MUC_GOC . '/app/Controllers/ChiNhanhController.php';
$chiNhanhCongKhai = null;
try {
    $chiNhanhCongKhai = layDanhSachChiNhanhHoatDong();
} catch (Throwable $loi) {
    error_log('PawNest branch directory: ' . $loi->getCode());
}
$maDangChon = thamSo('ma_cn');
$chiNhanhHienThi = $trang === 'chi-tiet-chi-nhanh' && $chiNhanhCongKhai !== null
    ? array_values(array_filter($chiNhanhCongKhai, static fn(array $muc): bool => $muc['Ma_CN'] === $maDangChon))
    : $chiNhanhCongKhai;
?>
<div class="container customer-branches">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / <a href="<?= h(url('chi-nhanh')) ?>">Chi nhánh</a></div>
    <div class="customer-branch-heading">
        <h1><?= $trang === 'chi-tiet-chi-nhanh' && $chiNhanhHienThi ? h($chiNhanhHienThi[0]['Ten_CN']) : 'Ghé thăm PawNest' ?></h1>
        <p>Xem địa chỉ và thông tin liên hệ của các chi nhánh PawNest.</p>
    </div>

    <?php if ($chiNhanhHienThi === null): ?>
        <p role="alert">Chưa tải được danh sách chi nhánh. <a class="link" href="<?= h(url('chi-nhanh')) ?>">Thử lại</a></p>
    <?php elseif (!$chiNhanhHienThi): ?>
        <p role="status">Chưa có chi nhánh để hiển thị. <a class="link" href="<?= h(url('chi-nhanh')) ?>">Xem danh sách</a></p>
    <?php else: ?>
        <div class="customer-branch-layout">
            <div class="branch-grid">
                <?php foreach ($chiNhanhHienThi as $muc): ?>
                    <article class="customer-branch-card" id="branch-<?= h($muc['Ma_CN']) ?>">
                        <h2><?= h($muc['Ten_CN']) ?></h2>
                        <p><?= icon('pin') ?> <span><?= h(implode(', ', array_filter([$muc['Dia_Chi'] ?? '', $muc['Phuong_Xa'] ?? '', $muc['Tinh_Thanh'] ?? '']))) ?></span></p>
                        <?php if (!empty($muc['SDT'])): ?>
                            <a href="tel:<?= h($muc['SDT']) ?>"><?= h($muc['SDT']) ?></a>
                        <?php endif; ?>
                        <?php if (!empty($muc['Email'])): ?>
                            <a href="mailto:<?= h($muc['Email']) ?>"><?= h($muc['Email']) ?></a>
                        <?php endif; ?>
                        <?php if ($trang !== 'chi-tiet-chi-nhanh'): ?>
                            <a class="btn outline" href="<?= h(url('chi-tiet-chi-nhanh', ['ma_cn' => $muc['Ma_CN']])) ?>">Xem chi tiết <?= icon('arrow') ?></a>
                        <?php else: ?>
                            <a class="btn outline" href="<?= h(url('chi-nhanh')) ?>">Xem các chi nhánh</a>
                        <?php endif; ?>
                    </article>
                <?php endforeach; ?>
            </div>
            <?php $soHang = (int) ceil(count($chiNhanhCongKhai) / 3); $caoBanDo = max(270, 75 + 110 * $soHang); ?>
            <figure class="branch-map">
                <svg viewBox="0 0 420 <?= $caoBanDo ?>" aria-labelledby="branch-map-title">
                    <title id="branch-map-title">Sơ đồ minh họa chi nhánh PawNest</title>
                    <path d="M0 55H420 M0 165H420 M95 0V<?= $caoBanDo ?> M220 0V<?= $caoBanDo ?> M340 0V<?= $caoBanDo ?>" stroke="#fff" stroke-width="24" fill="none"/>
                    <path d="M0 96Q135 48 220 145T420 170" stroke="#b8d8ed" stroke-width="20" fill="none"/>
                    <?php foreach ($chiNhanhCongKhai as $index => $muc):
                        $x = 65 + ($index % 3) * 135;
                        $y = 85 + intdiv($index, 3) * 110 + ($index % 2) * 32;
                    ?>
                        <a href="<?= h(url('chi-tiet-chi-nhanh', ['ma_cn' => $muc['Ma_CN']])) ?>"
                            class="map-marker<?= $muc['Ma_CN'] === $maDangChon ? ' map-selected' : '' ?>" aria-label="<?= h($muc['Ten_CN']) ?>">
                            <circle cx="<?= $x ?>" cy="<?= $y ?>" r="20"/>
                            <text x="<?= $x ?>" y="<?= $y ?>" dy=".35em" fill="#fff" stroke="none" text-anchor="middle"><?= $index + 1 ?></text>
                        </a>
                    <?php endforeach; ?>
                </svg>
                <figcaption>
                    <strong>Bản đồ minh họa, không dùng để chỉ đường</strong>
                    <ol class="branch-map-legend">
                        <?php foreach ($chiNhanhCongKhai as $index => $muc): ?>
                            <li><a class="link" href="<?= h(url('chi-tiet-chi-nhanh', ['ma_cn' => $muc['Ma_CN']])) ?>"<?= $muc['Ma_CN'] === $maDangChon ? ' aria-current="page"' : '' ?>><?= $index + 1 ?>. <?= h($muc['Ten_CN']) ?></a></li>
                        <?php endforeach; ?>
                    </ol>
                </figcaption>
            </figure>
        </div>
    <?php endif; ?>
</div>
