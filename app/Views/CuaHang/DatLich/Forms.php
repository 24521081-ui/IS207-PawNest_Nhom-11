<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&amp;display=swap">
<link rel="stylesheet" href="tainguyen/DatLich.css?v=<?= filemtime(dirname(__DIR__, 4) . '/public/tainguyen/DatLich.css') ?>">
<div class="booking-prototype">
    <section class="booking-hero" aria-labelledby="booking-page-title">
        <div class="container">
            <p class="booking-hero-signature">PawNest</p>
            <h1 id="booking-page-title">Đặt lịch dịch vụ</h1>
        </div>
    </section>
    <div class="container booking-container">
        <div class="breadcrumb"><a href="<?= h(url('trang-chu')) ?>">Trang chủ</a> <span class="booking-breadcrumb-divider" aria-hidden="true">/</span> <strong aria-current="page">Đặt lịch</strong></div>
        <div class="layout booking-layout">
            <div class="booking-flow">
                <p id="booking-auth" class="booking-auth" role="status">Đang tải hồ sơ của bạn…</p>
                <button type="button" class="link" id="booking-auth-retry" hidden>Thử tải lại hồ sơ</button>
                <div id="booking-step-one" hidden>
                    <?php require __DIR__ . '/Components/ChonThuCungChiNhanh.php'; ?>
                    <section class="panel booking-type-panel" aria-labelledby="booking-type-title">
                        <h2 id="booking-type-title"><span class="booking-step">2</span>Hình thức đặt lịch</h2>
                        <div class="needs booking-types" id="booking-types" role="group" aria-labelledby="booking-type-title">
                            <label><input type="radio" name="booking-need" value="spa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="m8.2 8.2 11.3 11.3M14 10l5.5-5.5M8.2 15.8l3.6-3.6"></path></svg><span>Grooming</span></label>
                            <label><input type="radio" name="booking-need" value="luu-tru"><?= icon('home') ?><span>Lưu trú</span></label>
                            <label><input type="radio" name="booking-need" value="ket-hop"><?= icon('paw') ?><span>Kết hợp</span></label>
                        </div>
                    </section>
                    <button type="button" id="booking-next" hidden>Tiếp tục chọn chi nhánh</button>
                </div>
                <div id="booking-step-two" hidden>
                    <?php require __DIR__ . '/Components/ChonChiNhanh.php'; ?>
                    <button type="button" id="booking-back" hidden>Quay lại</button>
                    <button type="button" id="booking-continue" disabled hidden>Tiếp tục</button>
                </div>
                <div id="booking-context" hidden aria-live="polite"></div>
                <?php require __DIR__ . '/Components/ChonLuuTru.php'; ?>
                <?php require __DIR__ . '/Components/ChonGrooming.php'; ?>
                <section class="panel booking-recovery" id="booking-conflict" hidden role="alert">
                    <h2>Lựa chọn vừa thay đổi</h2><div id="booking-conflict-detail"></div>
                    <button type="button" class="btn" id="booking-conflict-retry">Kiểm tra lại lựa chọn</button>
                    <p class="hint">Thông tin của bạn được giữ lại. Chưa có tài nguyên nào được giữ cho yêu cầu không thành công.</p>
                </section>
                <?php require __DIR__ . '/Components/TongHopChiPhi.php'; ?>
                <?php require __DIR__ . '/Components/DatCocVaKetQua.php'; ?>
                <button type="button" class="link booking-reset" id="booking-cancel" hidden>Xóa lựa chọn chưa gửi</button>
            </div>
        </div>
    </div>
</div>
