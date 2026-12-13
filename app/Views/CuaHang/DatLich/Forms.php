<div class="container">
    <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> / Đặt lịch</div>
    <div class="layout">
        <div>
            <?php require __DIR__ . '/Components/ChonThuCungChiNhanh.php'; ?>
            <section class="panel">
                <h2 id="booking-type-title"><span class="booking-step">2</span>Chọn loại đặt lịch</h2>
                <div class="needs booking-types" id="booking-types" role="group" aria-labelledby="booking-type-title">
                    <label><input type="radio" name="booking-type" value="spa"> Grooming</label>
                    <label><input type="radio" name="booking-type" value="luu-tru"> Lưu trú</label>
                    <label><input type="radio" name="booking-type" value="ket-hop"> Kết hợp</label>
                </div>
            </section>
            <?php require __DIR__ . '/Components/ChonChiNhanh.php'; ?>
            <p class="notice" id="booking-branch-hint" hidden>Chọn chi nhánh để xem phòng hoặc khung giờ phù hợp.</p>
            <?php require __DIR__ . '/Components/ChonLuuTru.php'; ?>
            <?php require __DIR__ . '/Components/ChonDichVu.php'; ?>
        </div>
        <?php require __DIR__ . '/Components/TongHopChiPhi.php'; ?>
    </div>
</div>
