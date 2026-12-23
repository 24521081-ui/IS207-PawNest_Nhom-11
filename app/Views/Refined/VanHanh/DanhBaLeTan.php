<?php $laDonHang = in_array($trang, ['le-tan-don-hang', 'le-tan-chi-tiet-don-hang'], true); ?>
<section class="reception-directory" data-reception-directory="<?= $laDonHang ? 'orders' : 'customers' ?>" aria-label="<?= $laDonHang ? 'Đơn hàng' : 'Khách hàng' ?>">
    <?php foreach (['search','filter','right','left','calendar'] as $tenIcon): ?>
        <template data-icon="<?= h($tenIcon) ?>"><?= desktopIcon($tenIcon) ?></template>
    <?php endforeach; ?>
    <template data-icon="copy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M8 8h12v13H8zM16 4H4v13"/></svg></template>
</section>
