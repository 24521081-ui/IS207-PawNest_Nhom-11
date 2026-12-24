<div class="home">
    <section class="home-hero-christmas" aria-labelledby="loi-chao">
        <img src="tainguyen/images/banners/pawnest-christmas-hero.png" alt="" width="1672" height="941" fetchpriority="high">
        <div class="christmas-hero-inner">
            <div class="christmas-intro">
                <h1 id="loi-chao">Giáng sinh ấm áp,<br>yêu thương trọn vẹn</h1>
                <p>Cùng PawNest chăm sóc những người bạn nhỏ trong mùa Giáng sinh.</p>
                <div class="christmas-actions">
                    <a class="btn hero-pill-motion" href="#dich-vu">Khám phá dịch vụ</a>
                    <a class="christmas-shop hero-arrow-link" href="<?= h(url('san-pham')) ?>">Mua sắm ngay <span class="hero-link-arrow" aria-hidden="true">→</span></a>
                </div>
            </div>
        </div>
    </section>

    <section id="dich-vu" class="container home-services" aria-label="Dịch vụ dành cho thú cưng">
        <div class="shop-paw-layer" aria-hidden="true">
            <span class="paw-watermark"><?= icon('paw') ?></span>
            <span class="paw-watermark"><?= icon('paw') ?></span>
        </div>
        <a class="home-service-link home-service-grooming group" href="<?= h(url('dich-vu')) ?>" aria-labelledby="home-grooming-title" aria-describedby="home-grooming-description">
            <div class="home-service-photo">
                <img src="tainguyen/images/trang-chu/pawnest-home-grooming-cutout.png" width="865" height="812" loading="lazy" alt="Chó cài nơ đỏ bên lược và kéo cắt tỉa">
            </div>
            <div class="home-service-content">
                <h2 id="home-grooming-title" class="service-display-title">SPA &amp; GROOMING</h2>
                <p id="home-grooming-description">Tắm, sấy, vệ sinh và cắt tỉa lông cho chó mèo. Bạn có thể xem từng dịch vụ và thời lượng trước khi đặt.</p>
                <span class="home-service-cta">Xem chi tiết <span class="home-service-arrow" aria-hidden="true">→</span></span>
            </div>
        </a>
        <a class="home-service-link home-service-stay group" href="<?= h(url('luu-tru')) ?>" aria-labelledby="home-stay-title" aria-describedby="home-stay-description">
            <div class="home-service-photo">
                <img src="tainguyen/images/trang-chu/pawnest-home-stay-cutout.png" width="950" height="748" loading="lazy" alt="Mèo đứng trước cửa ngôi nhà dành cho thú cưng">
            </div>
            <div class="home-service-content">
                <h2 id="home-stay-title" class="service-display-title">LƯU TRÚ</h2>
                <p id="home-stay-description">Gửi chó mèo khi bạn đi xa. Xem loại phòng, gói lưu trú và chọn ngày nhận, trả phù hợp.</p>
                <span class="home-service-cta">Xem chi tiết <span class="home-service-arrow" aria-hidden="true">→</span></span>
            </div>
        </a>
    </section>

    <?php
    $maNoiBat = ['SP01', 'SP02', 'SP03', 'SP04', 'SP07', 'SP08', 'SP13', 'SP15', 'SP17', 'SP18', 'SP19', 'SP20'];
    $sanPhamTheoMa = array_column($danhMucSanPham ?? [], null, 'id');
    if (isset($sanPhamTheoMa['SP101'])) {
        $maNoiBat = ['SP101', 'SP110', 'SP117', 'SP118', 'SP141', 'SP143', 'SP149', 'SP121', 'SP134', 'SP137', 'SP151', 'SP153'];
    }
    $sanPhamNoiBat = array_filter(array_map(static fn(string $ma) => $sanPhamTheoMa[$ma] ?? null, $maNoiBat));
    ?>
    <section class="container home-shop" aria-labelledby="home-shop-title">
        <div class="shop-paw-layer" aria-hidden="true">
            <span class="paw-watermark"><?= icon('paw') ?></span>
            <span class="paw-watermark"><?= icon('paw') ?></span>
        </div>
        <div class="featured-products" data-featured-products>
            <div class="featured-heading">
                <h2 id="home-shop-title">Sản phẩm nổi bật</h2>
                <a class="featured-all" href="<?= h(url('san-pham')) ?>">Xem tất cả sản phẩm <?= icon('arrow') ?></a>
            </div>
            <?php if ($sanPhamNoiBat): ?>
            <div class="featured-viewport" id="featured-carousel">
                <div class="featured-track">
                    <ul class="featured-lane" aria-label="Sản phẩm nổi bật">
                        <?php foreach ($sanPhamNoiBat as $p): ?>
                            <?php $p['shared_pet'] = ($phanLoaiDanhMuc[$p['id']][0] ?? null) === 'chung'; ?>
                            <li><?php theSanPham($p, $bienTheGioHang[$p['id']] ?? [], true); ?></li>
                        <?php endforeach; ?>
                    </ul>
                </div>
            </div>
            <?php else: ?>
                <p class="notice" role="status">Chưa có sản phẩm nổi bật để hiển thị.</p>
            <?php endif; ?>
        </div>
    </section>

    <?php
    $camKetPawNest = [
        ['shield', 'Chính hãng', 'Sản phẩm rõ nguồn gốc'],
        ['paw', 'Nhẹ nhàng', 'Chăm sóc tận tâm từng bé'],
        ['home', 'Sạch sẽ', 'Lưu trú thoáng mát mỗi ngày'],
        ['heart', 'Ý nghĩa', 'Đồng hành quỹ quyên góp'],
    ];
    ?>
    <div class="home-paw-section home-paw-community">
    <section class="container home-promises" aria-label="Cam kết PawNest">
        <ul>
            <?php foreach ($camKetPawNest as [$bieuTuong, $tieuDe, $moTa]): ?>
                <li>
                    <span class="home-promise-icon"><?= icon($bieuTuong) ?></span>
                    <strong><?= h($tieuDe) ?></strong>
                    <small><?= h($moTa) ?></small>
                </li>
            <?php endforeach; ?>
        </ul>
    </section>

    <?php
    $anhChiNhanh = 'tainguyen/images/trang-chu/branch.jpg';
    $anhQuyenGop = 'tainguyen/images/trang-chu/donation.jpg';
    if (!is_file(THU_MUC_GOC . '/public/' . $anhChiNhanh)) {
        $anhChiNhanh = 'tainguyen/images/trang-chu/meo-con-tren-tru-leo-7330190.webp';
    }
    if (!is_file(THU_MUC_GOC . '/public/' . $anhQuyenGop)) {
        $anhQuyenGop = anh('rescue.jpg');
    }
    ?>
    <div class="container home-local-links">
        <section class="home-local-card">
            <a href="<?= h(url('chi-nhanh')) ?>">
                <div class="home-local-photo"><img src="<?= h($anhChiNhanh) ?>" alt="" loading="lazy"></div>
                <div class="home-local-content">
                    <span class="home-local-eyebrow">Hệ thống cửa hàng</span>
                    <h2>Chi nhánh PawNest</h2>
                    <p>Tìm địa chỉ và thông tin liên hệ của cơ sở gần bạn.</p>
                    <span class="home-local-cta">Xem các chi nhánh <?= icon('arrow') ?></span>
                </div>
            </a>
        </section>
        <section class="home-local-card home-local-donation">
            <a href="<?= h(url('quyen-gop')) ?>">
                <div class="home-local-photo"><img src="<?= h($anhQuyenGop) ?>" alt="" loading="lazy"></div>
                <div class="home-local-content">
                    <span class="home-local-eyebrow">Chương trình cộng đồng</span>
                    <h2>Quyên góp</h2>
                    <p>Tìm hiểu chương trình hỗ trợ chó mèo cần được chăm sóc.</p>
                    <span class="home-local-cta">Xem chương trình <?= icon('arrow') ?></span>
                </div>
            </a>
        </section>
    </div>

    </div>

    <?php
    // Danh sách ảnh cho mục Những khoảnh khắc nhỏ.
    $anhKhoanhKhac = [
        ['file'=>'gallery-tam-cho.png', 'alt'=>'Chú chó lông vàng đang được tắm'],
        ['file'=>'gallery-tam-meo.png', 'alt'=>'Mèo xám đang được tắm với bọt xà phòng'],
        ['file'=>'gallery-tia-long-poodle.png', 'alt'=>'Chú Poodle màu kem đang được tỉa lông'],
        ['file'=>'gallery-meo-quan-khan.png', 'alt'=>'Mèo trắng quấn khăn xám sau khi tắm'],
    ];
    ?>
    <section class="home-gallery home-paw-section" aria-labelledby="khoanh-khac">
        <div class="container">
            <h2 id="khoanh-khac" data-home-reveal>Những khoảnh khắc nhỏ tại PawNest</h2>
            <div class="home-photo-grid">
                <?php foreach ($anhKhoanhKhac as $anh): ?>
                    <figure data-home-reveal>
                        <img src="<?= h('tainguyen/images/trang-chu/' . $anh['file']) ?>" loading="lazy" decoding="async" alt="<?= h($anh['alt']) ?>">
                    </figure>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

    <?php
    $danhGiaMinhHoa = [
        ['quote'=>'Đem Bơ qua tỉa lông mặt với tắm, làm tầm tiếng rưỡi là xong. Lúc đón thấy thơm tho, lông quanh mắt gọn gàng hẳn mà bé không bị hoảng.', 'name'=>'Minh Anh', 'initial'=>'M', 'pet'=>'Bé Bơ', 'breed'=>'Corgi'],
        ['quote'=>'Gửi Mướp ở đây 2 hôm đi công tác. Sáng nào các bạn cũng gửi clip cập nhật bé ăn uống với chơi bình thường nên mình yên tâm hẳn.', 'name'=>'Gia Huy', 'initial'=>'G', 'pet'=>'Mướp', 'breed'=>'ALN'],
        ['quote'=>'Kiki nhà mình nhát tiếng máy sấy lắm mà bên đây chịu khó dỗ bé làm quen từ từ. Có mua thêm bịch hạt với cái đồ chơi, bé mê tít.', 'name'=>'Thảo Vy', 'initial'=>'T', 'pet'=>'Kiki', 'breed'=>'Poodle'],
    ];
    ?>
    <div class="home-paw-section home-paw-reviews">
    <section class="container home-reviews" aria-labelledby="goc-danh-gia">
        <div class="home-review-panel">
            <h2 id="goc-danh-gia">Góc đánh giá từ Sen</h2>
            <p class="home-review-note">Một vài chia sẻ minh họa về trải nghiệm chăm sóc và lưu trú tại PawNest.</p>
            <div class="home-review-grid">
                <?php foreach ($danhGiaMinhHoa as $danhGia): ?>
                    <figure class="home-review-card">
                        <span class="home-review-mark" aria-hidden="true">“</span>
                        <span class="home-review-stars" role="img" aria-label="5 trên 5 sao">★★★★★</span>
                        <blockquote><?= h($danhGia['quote']) ?></blockquote>
                        <figcaption>
                            <span class="home-review-avatar" aria-hidden="true"><?= h($danhGia['initial']) ?></span>
                            <div><strong><?= h($danhGia['name']) ?></strong>
                                <span class="home-review-pet">· <?= h($danhGia['pet']) ?> (<?= h($danhGia['breed']) ?>)</span>
                            </div>
                        </figcaption>
                    </figure>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

    </div>

    <div class="home-paw-section home-paw-reading">
    <section class="container home-reading" aria-labelledby="goc-cham-soc">
        <div class="home-reading-intro" data-home-reveal>
            <h2 id="goc-cham-soc">Một chút kiến thức, thêm nhiều yêu thương</h2>
            <p>Vài lưu ý nhỏ giúp buổi tắm tỉa hay kỳ nghỉ của bé nhẹ nhàng và vui hơn.</p>
        </div>
        <div class="home-stories">
            <details>
                <summary>Trước buổi Grooming, nên chuẩn bị những gì? <?= icon('chevron') ?></summary>
                <ul>
                    <li>Chụp sẵn ảnh kiểu lông mong muốn (nếu có) để dễ trao đổi với nhân viên.</li>
                    <li>Ghi chú trước nếu bé nhạy cảm tiếng máy sấy, sợ nước hoặc đang có vùng da dễ kích ứng.</li>
                    <li>Cho bé đi vệ sinh trước khi tới và không cho ăn quá no sát giờ hẹn.</li>
                </ul>
            </details>
            <details>
                <summary>Cần mang theo gì khi gửi thú cưng lưu trú? <?= icon('chevron') ?></summary>
                <ul>
                    <li>Thức ăn quen thuộc của bé (nếu bé kén ăn hoặc có chế độ ăn riêng).</li>
                    <li>Một món đồ chơi hoặc chiếc khăn có mùi quen để bé đỡ lạ chỗ.</li>
                    <li>Sổ theo dõi tiêm phòng hoặc thuốc đang dùng kèm ghi chú liều lượng (nếu có).</li>
                </ul>
            </details>
            <details>
                <summary>Cách lựa chọn đồ chơi phù hợp cho mèo <?= icon('chevron') ?></summary>
                <ul>
                    <li>Mèo thích rượt đuổi: chọn bóng lăn, vòng tròn tương tác hoặc cần câu lông vũ.</li>
                    <li>Mèo thích ôm/cắn: ưu tiên thú bông mềm hoặc đồ chơi dây thừng bền chắc.</li>
                    <li>Nên đổi luân phiên đồ chơi mỗi vài ngày để bé không bị chán.</li>
                </ul>
            </details>
        </div>
    </section>
    </div>
</div>
<script src="js/TrangChu.js" defer></script>
