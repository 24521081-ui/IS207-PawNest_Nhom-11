<?php if ($duLieuVanHanh === null): ?>
    <div class="panel"><h2>Chưa tải được danh sách</h2><p>Vui lòng tải lại trang để kiểm tra kết nối dữ liệu.</p><a class="btn outline" href="<?= h(url($trang)) ?>">Tải lại</a></div>
<?php else: ?>
    <?php
    $screen = $menuVanHanh[$trang]['man'];
    $screenData = $duLieuVanHanh;
    $lookupRows = [];
    $skuRows = [];
    if ($screen === 'khach-hang') {
        $screenData['detailUrl'] = url($trang);
        $screenData['columns'] = array_values(array_diff($screenData['columns'], ['phone']));
    }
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
                    <div data-customer-history="<?= h($maKhachHangChiTiet) ?>">
                    <h3>Thú cưng đã sử dụng dịch vụ tại chi nhánh</h3>
                    <?php if (!$chiTietKhachHang['pets']): ?><p>Chưa có hồ sơ thú trong lịch của chi nhánh.</p><?php endif; ?>
                    <ul>
                        <?php foreach($chiTietKhachHang['pets'] as $pet): ?>
                            <li><strong><?= h($pet['Ten_TC']) ?></strong> · <?= h($pet['Loai']) ?> · <?= h($pet['Giong']??'') ?> · <?= h($pet['Can_Nang_Kg']??'Chưa cập nhật') ?> kg<?php if($pet['Ghi_Chu_Suc_Khoe']): ?><p><?= h($pet['Ghi_Chu_Suc_Khoe']) ?></p><?php endif; ?></li>
                        <?php endforeach; ?>
                    </ul>
                    <h3>Lịch dịch vụ gần đây tại chi nhánh</h3>
                    <ul>
                        <?php foreach($chiTietKhachHang['bookings'] as $booking): ?>
                            <li><a href="<?= h(url($role==='VT02'?'le-tan-chi-tiet-lich-dat':'branch-bookings',['id'=>$booking['Ma_DL']])) ?>" title="<?= h($booking['Ma_DL']) ?>"><?= h(strlen($booking['Ma_DL'])>12?'DL…'.substr($booking['Ma_DL'],-6):$booking['Ma_DL']) ?></a> · <?= h($booking['Trang_Thai']) ?> · <?= h((new DateTimeImmutable($booking['Ngay_Tao']))->format('d/m/Y H:i')) ?></li>
                        <?php endforeach; ?>
                    </ul>
                    </div>
                <?php else: ?>
                <div data-customer-history="<?= h($maKhachHangChiTiet) ?>">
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
                </div>
                <?php endif; ?>
            <?php else: ?>
                <h2>Không tìm thấy hồ sơ khách hàng</h2>
            <?php endif; ?>
            <a class="btn outline sm" href="<?= h(url($trang)) ?>">Về danh sách</a>
        </section>
    <?php endif; ?>
    <?php require __DIR__ . '/BangVaForm.php'; ?>
<?php endif; ?>
