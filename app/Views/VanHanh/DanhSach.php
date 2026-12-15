<?php if ($duLieuVanHanh === null): ?>
    <div class="panel"><h2>Chưa tải được danh sách</h2><p>Vui lòng tải lại trang để kiểm tra kết nối dữ liệu.</p><a class="btn outline" href="<?= h(url($trang)) ?>">Tải lại</a></div>
<?php else: ?>
    <?php
    $screen = $menuVanHanh[$trang]['man'];
    $screenData = $duLieuVanHanh;
    $lookupRows = [];
    $skuRows = [];
    if ($screen === 'khach-hang') $screenData['detailUrl'] = url($trang);
    $screenData['liveEditor'] = in_array($screen, ['nhan-vien', 'khach-hang', 'san-pham', 'danh-muc-san-pham', 'sku'], true);
    $screenData['branchId'] = $scopeBranch;
    $nhomMan = $menuVanHanh[$trang]['thuoc'] ?? $trang;
    foreach ($menuVanHanh as $route => $muc) {
        if (($muc['thuoc'] ?? $route) === $nhomMan && $route !== $trang) {
            $screenData['related'][$route] = $muc['ten'];
        }
    }
    ?>
    <p class="notice">Phạm vi: <?= $scopeBranch === null ? 'Toàn hệ thống' : 'Chi nhánh ' . h($scopeBranch) ?>.</p>
    <?php if ($maKhachHangChiTiet !== ''): ?>
        <section class="vh-card" id="chi-tiet-khach">
            <?php if ($chiTietKhachHang): ?>
                <h2><?= h($chiTietKhachHang['name']) ?></h2>
                <?php if (isset($chiTietKhachHang['directory'])): ?>
                    <p><?= h(implode(' · ', array_filter($chiTietKhachHang['directory']))) ?></p>
                <?php else: ?>
                <h3>Địa chỉ</h3>
                <?php if (!$chiTietKhachHang['addresses']): ?><p>Chưa có địa chỉ.</p><?php endif; ?>
                <ul>
                    <?php foreach ($chiTietKhachHang['addresses'] as $diaChi): ?>
                        <li><?= h($diaChi['Ten_Nguoi_Nhan']) ?> · <?= h(implode(', ', [$diaChi['Dia_Chi'], $diaChi['Phuong_Xa'], $diaChi['Tinh_Thanh']])) ?><?= $diaChi['Mac_Dinh'] ? ' · Mặc định' : '' ?></li>
                    <?php endforeach; ?>
                </ul>
                <h3>Thú cưng</h3>
                <?php if (!$chiTietKhachHang['pets']): ?><p>Chưa có thú cưng đang hoạt động.</p><?php endif; ?>
                <ul>
                    <?php foreach ($chiTietKhachHang['pets'] as $thuCung): ?>
                        <li><?= h($thuCung['Ten_TC']) ?> · <?= h($thuCung['Loai']) ?><?= $thuCung['Giong'] ? ' · ' . h($thuCung['Giong']) : '' ?></li>
                    <?php endforeach; ?>
                </ul>
                <?php endif; ?>
            <?php else: ?>
                <h2>Không tìm thấy hồ sơ khách hàng</h2>
            <?php endif; ?>
            <a class="btn outline sm" href="<?= h(url($trang)) ?>">Về danh sách</a>
        </section>
    <?php endif; ?>
    <?php require __DIR__ . '/BangVaForm.php'; ?>
<?php endif; ?>
