<?php
$nguonQuy = 'https://interpetfest.com/vi/quy-interpetfest/';
$mocQuyenGop = [
    ['50 triệu đ', 'Tháng 02/2025', '5 trạm cứu hộ và hàng trăm phần quà'],
    ['20 triệu đ', 'Tháng 08/2025', 'Trao tặng SAR và Have Paws'],
    ['12 triệu đ', 'Tháng 10/2025', 'Phối hợp cùng Quỹ MB Team'],
];
$tramCuuHo = [
    ['SAR – Trung tâm Cứu hộ Động vật Sài Gòn', 'Sacombank', '060171753212', 'Nguyễn Thị Kim Hên'],
    ['Have Paws', 'Vietcombank', '1029760216', 'CTY TNHH DOANH NGHIEP XA HOI HAVE'],
    ['Sân Nhà Nhiều Chó', 'Vietcombank', '1060402678', 'Trung Tâm Cứu Hộ Chó Mèo Sân Nhà Nhiều Chó'],
    ['Vườn Mèo Lang Thang', 'ACB', '886688966', '', '0339773480'],
    ['Laws for Paws Vietnam', 'Timo by BVBank', '9021382173778', 'Carmen Jade Le Roux'],
    ['Forever Wheelchair', 'TPBank', '99993889999', 'Trần Anh Thư'],
    ['Nhà Xanh (The Green House)', 'BIDV', '6802030912', ''],
];
?>
<link rel="stylesheet" href="tainguyen/QuyenGop.css?v=<?= filemtime(dirname(__DIR__, 4) . '/public/tainguyen/QuyenGop.css') ?>">
<section class="donation-editorial">
    <div class="donation-editorial-paws" aria-hidden="true">
        <span><?= icon('paw') ?></span><span><?= icon('paw') ?></span>
    </div>
    <article class="donation-article">
        <nav class="donation-breadcrumb" aria-label="Đường dẫn">
            <a href="<?= h(url('trang-chu')) ?>">Trang chủ</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Quyên góp</span>
        </nav>
        <h1>Quỹ InterPetFest — Chung tay bảo vệ chó mèo bị bỏ rơi</h1>
        <p class="donation-lead">PawNest tổng hợp và giới thiệu thông tin từ Quỹ InterPetFest để kết nối cộng đồng ủng hộ trực tiếp đến các trạm cứu hộ động vật uy tín tại Việt Nam.</p>
        <img class="donation-cover" src="tainguyen/images/quyen-gop/image_ef23da.jpg" alt="Ảnh ghép chó mèo trong chiến dịch Quỹ InterPetFest" width="1024" height="576">

        <div class="donation-story">
            <p><strong>Về Quỹ InterPetFest.</strong> Ra đời trong khuôn khổ lễ hội thú cưng quốc tế InterPetFest, quỹ kết nối cộng đồng, doanh nghiệp và người yêu động vật để bảo vệ chó mèo bị bỏ rơi tại Việt Nam. Ngoài hỗ trợ tài chính cho các trạm cứu hộ, quỹ còn khuyến khích nhận nuôi và chăm sóc thú cưng có trách nhiệm.</p>
            <p><strong>Hoạt động năm 2025.</strong> Với sự đồng hành của ban tổ chức, khách tham quan, MSD Animal Health và Quỹ MB Team, quỹ đã huy động tiền mặt và hàng trăm phần quà thiết yếu. Các đơn vị được hỗ trợ gồm SAR, Sân Nhà Nhiều Chó, Have Paws, Laws for Paws, Forever Wheelchair, Vườn Mèo Lang Thang và Nhà Xanh.</p>
            <p><strong>Định hướng năm 2026.</strong> Qua các đợt InterPetFest tại Hà Nội và TP. Hồ Chí Minh, quỹ hướng tới mở rộng mạng lưới hỗ trợ y tế, triệt sản, phục hồi chức năng và tìm mái ấm mới cho các bé. Khoản đóng góp được gửi <strong>trực tiếp đến từng trạm cứu hộ</strong> theo thông tin bên dưới.</p>
        </div>

        <section class="donation-milestones" aria-label="Mốc hoạt động năm 2025">
            <?php foreach ($mocQuyenGop as [$soTien, $thang, $suKien]): ?>
                <div>
                    <strong><?= h($soTien) ?></strong>
                    <span><?= h($thang) ?></span>
                    <span><?= h($suKien) ?></span>
                </div>
            <?php endforeach; ?>
        </section>

        <div class="donation-photo-grid">
            <figure>
                <img src="tainguyen/images/quyen-gop/image_ef20ad.png" alt="Tình nguyện viên chăm sóc chó tại sân cứu hộ" width="1600" height="900" loading="lazy">
                <figcaption>Đội ngũ tình nguyện viên chăm sóc các bé được cứu hộ.</figcaption>
            </figure>
            <figure>
                <img src="tainguyen/images/quyen-gop/image_ef1d12.jpg" alt="Nhóm tình nguyện viên đứng cạnh các lồng vận chuyển thú cưng" width="1024" height="683" loading="lazy">
                <figcaption>Tình nguyện viên cùng các lồng vận chuyển thú cưng.</figcaption>
            </figure>
        </div>

        <section class="donation-accounts">
            <h2>Quyên góp trực tiếp cho các trạm cứu hộ</h2>
            <div class="donation-account-grid">
                <?php foreach ($tramCuuHo as $tram): ?>
                    <?php [$tenTram, $nganHang, $soTaiKhoan, $chuTaiKhoan] = $tram; ?>
                    <div class="donation-account-card">
                        <h3><?= h($tenTram) ?></h3>
                        <span class="donation-bank"><?= h($nganHang) ?></span>
                        <div class="donation-account-row">
                            <strong class="donation-account-number"><?= h($soTaiKhoan) ?></strong>
                            <button type="button" class="donation-copy" aria-label="Sao chép số tài khoản <?= h($tenTram) ?>">Sao chép</button>
                        </div>
                        <?php if ($chuTaiKhoan !== ''): ?><p class="donation-holder"><?= h($chuTaiKhoan) ?></p><?php endif; ?>
                        <?php if (isset($tram[4])): ?><p class="donation-holder">MoMo <?= h($tram[4]) ?></p><?php endif; ?>
                    </div>
                <?php endforeach; ?>
            </div>
            <p class="donation-copy-status" role="status"></p>
        </section>

        <details class="donation-demo">
            <summary>Trải nghiệm quyên góp mô phỏng PawNest</summary>
            <p class="hint">Các lượt mô phỏng được lưu trên trình duyệt này và không chuyển tiền.</p>
            <progress id="donation-progress" value="32000000" max="50000000" aria-label="Tiến độ đóng góp mô phỏng"></progress>
            <div class="row small">
                <b id="donation-total">32.000.000 ₫ / 50.000.000 ₫</b>
                <span id="donation-percent">64% mục tiêu</span>
            </div>
            <?php require __DIR__ . '/Forms.php'; ?>
        </details>

        <p class="donation-source">Nguồn thông tin <a href="<?= h($nguonQuy) ?>">Quỹ InterPetFest</a>. PawNest chỉ giới thiệu và dẫn nguồn, không trực tiếp thu tiền hộ.</p>
    </article>
</section>
<script>
(() => {
    const accounts = document.querySelector('.donation-accounts');
    const status = accounts.querySelector('.donation-copy-status');
    const resetTimers = new WeakMap();
    accounts.addEventListener('click', async event => {
        const button = event.target.closest('.donation-copy');
        if (!button) return;
        const number = button.previousElementSibling.textContent.trim();
        try {
            await navigator.clipboard.writeText(number);
            button.textContent = 'Đã chép';
            status.textContent = 'Đã sao chép số tài khoản.';
            clearTimeout(resetTimers.get(button));
            resetTimers.set(button, setTimeout(() => { button.textContent = 'Sao chép'; }, 2400));
        } catch {
            const selection = getSelection();
            const range = document.createRange();
            range.selectNodeContents(button.previousElementSibling);
            selection.removeAllRanges();
            selection.addRange(range);
            status.textContent = 'Số tài khoản đã được chọn. Bạn có thể sao chép thủ công.';
        }
    });
})();
</script>
