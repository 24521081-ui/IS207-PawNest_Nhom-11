<div class="home">
    <section class="home-hero" aria-labelledby="loi-chao">
        <!-- Photo: Domingos Moreira, Pexels 10331253 (Pexels License). -->
        <img src="tainguyen/images/banners/cho-nam-tren-sofa.jpg" alt="Chú chó nâu nằm nghỉ trên ghế sofa" width="1920" height="1280" fetchpriority="high">
        <div class="container home-hero-inner">
            <div class="home-intro">
                <h1 id="loi-chao">Ngôi nhà nhỏ, yêu thương lớn.</h1>
                <p>Dịch vụ grooming, lưu trú và đồ dùng cho chó mèo.</p>
                <a class="btn" href="<?= h(url('dat-lich')) ?>">Đặt lịch dịch vụ</a>
                <?php if (getenv('PAWNEST_HOLIDAY_UI') === '1'): ?><small class="home-seasonal">Chúc bạn và các bé một mùa Giáng sinh ấm áp</small><?php endif; ?>
            </div>
        </div>
    </section>

    <section class="container home-services" aria-labelledby="dich-vu">
        <h2 id="dich-vu">Dịch vụ dành cho thú cưng</h2>
        <div class="home-service-pair">
            <article data-home-reveal>
                <a class="home-service-link" href="<?= h(url('dich-vu')) ?>">
                <img src="tainguyen/images/trang-chu/pawnest-dv1.webp" width="1080" height="720" loading="lazy" alt="Người thợ cắt tỉa lông quanh mặt một chú chó Yorkshire">
                <h3>Spa &amp; Grooming</h3>
                <p>Từ tắm, vệ sinh và sấy đến chải, cắt tỉa lông, hãy chọn cách chăm sóc phù hợp cho chó mèo nhà bạn.</p>
                <span class="link">Xem Grooming</span>
                </a>
            </article>
            <article data-home-reveal>
                <a class="home-service-link" href="<?= h(url('luu-tru')) ?>">
                <img src="tainguyen/images/trang-chu/meo-con-tren-tru-leo-7330190.webp" width="1200" height="800" loading="lazy" alt="Hai chú mèo con nghỉ trên hai bệ của trụ leo">
                <h3>Pet Hotel – Lưu trú</h3>
                <p>Tìm hiểu các loại phòng nghỉ cho thú cưng và chọn ngày đến, ngày về cho kỳ lưu trú.</p>
                <span class="link">Xem Lưu trú</span>
                </a>
            </article>
        </div>
    </section>

    <section class="container home-shop" aria-labelledby="home-shop-title">
        <h2 id="home-shop-title">Sản phẩm nổi bật</h2>
        <div class="button-row">
            <a class="btn outline" href="<?= h(url('san-pham', ['thu-cung' => 'cho'])) ?>">Cho chó</a>
            <a class="btn outline" href="<?= h(url('san-pham', ['thu-cung' => 'meo'])) ?>">Cho mèo</a>
            <a class="link" href="<?= h(url('san-pham')) ?>">Xem tất cả sản phẩm <?= icon('arrow') ?></a>
        </div>
        <?php if (!empty($danhMucSanPham)): ?>
            <div class="product-grid"><?php foreach (array_slice($danhMucSanPham, 0, 4) as $sanPham) theSanPham($sanPham); ?></div>
        <?php endif; ?>
    </section>

    <section class="container home-about" aria-labelledby="gioi-thieu" data-home-reveal>
        <h2 id="gioi-thieu">Chăm sóc chó mèo cùng PawNest</h2>
        <p>Đặt lịch tắm tỉa cho bé, tìm chỗ gửi khi bạn đi xa hoặc chọn thêm đồ dùng cho bữa ăn, giờ chơi và giấc ngủ hằng ngày.</p>
    </section>

    <section class="home-gallery" aria-labelledby="khoanh-khac">
        <div class="container">
            <h2 id="khoanh-khac" data-home-reveal>Những khoảnh khắc nhỏ, niềm vui lớn</h2>
            <div class="home-photo-grid">
                <figure data-home-reveal>
                    <img src="tainguyen/images/trang-chu/pawnest-ga1.webp" width="800" height="1000" decoding="async" alt="Hai bàn tay dùng khăn lau bộ lông ẩm của chú chó nhỏ">
                    <figcaption>Lau khô sau khi tắm</figcaption>
                </figure>
                <figure data-home-reveal>
                    <img src="tainguyen/images/trang-chu/pawnest-ga2.webp" width="840" height="560" decoding="async" alt="Một chú mèo mướp được chải lông bằng bàn chải vàng">
                    <figcaption>Chải lông cho mèo</figcaption>
                </figure>
                <figure data-home-reveal>
                    <img src="tainguyen/images/trang-chu/pawnest-ga3.webp" width="840" height="560" decoding="async" alt="Chú chó lạp xưởng đang ngậm và kéo món đồ chơi dây thừng">
                    <figcaption>Giờ chơi ở nhà</figcaption>
                </figure>
            </div>
        </div>
    </section>

    <section class="container home-preparation" aria-labelledby="home-preparation-title">
        <h2 id="home-preparation-title">Chuẩn bị cho buổi hẹn</h2>
        <div>
            <p><strong>Chọn dịch vụ và địa điểm</strong> Xem bảng giá, loại phòng và chi nhánh có dịch vụ bạn cần.</p>
            <p><strong>Kiểm tra chỗ trước khi đặt</strong> Chọn thú cưng và thời gian để PawNest kiểm tra khung giờ hoặc phòng phù hợp.</p>
            <p><strong>Theo dõi trong tài khoản</strong> Xem thông tin lịch, tình trạng đặt cọc và tiến độ chăm sóc.</p>
        </div>
    </section>

    <div class="container home-local-links">
        <section class="home-local-card">
            <a href="<?= h(url('chi-nhanh')) ?>">
                <img src="tainguyen/images/trang-chu/meo-con-tren-tru-leo-7330190.webp" alt="" width="1200" height="800" loading="lazy">
                <div><h2>Chi nhánh PawNest</h2><p>Tìm địa chỉ và thông tin liên hệ của cơ sở gần bạn.</p><span class="link">Xem các chi nhánh <?= icon('arrow') ?></span></div>
            </a>
        </section>
        <section class="home-local-card">
            <a href="<?= h(url('quyen-gop')) ?>">
                <img src="<?= h(anh('rescue.jpg')) ?>" alt="" loading="lazy">
                <div><h2>Quyên góp</h2><p>Tìm hiểu chương trình hỗ trợ chó mèo cần được chăm sóc.</p><span class="link">Xem chương trình <?= icon('arrow') ?></span></div>
            </a>
        </section>
    </div>

    <section class="container home-reading" aria-labelledby="goc-cham-soc">
        <h2 id="goc-cham-soc" data-home-reveal>Một chút kiến thức, thêm nhiều yêu thương</h2>
        <div class="home-stories">
            <details>
                <summary><strong>Trước buổi Grooming, nên chuẩn bị những gì?</strong><span>Một ảnh tham khảo và vài ghi chú giúp bạn trao đổi dễ hơn lúc bàn giao.</span></summary>
                <p>Chụp bộ lông hiện tại và lưu một ảnh kiểu tỉa bạn thích. Ghi lại phần muốn giữ dài hoặc cắt gọn, chẳng hạn lông quanh mặt hay đuôi. Nếu thú cưng thường né bàn chải ở một vị trí, hãy kể lại để người chăm sóc biết.</p>
            </details>
            <details>
                <summary><strong>Cần mang theo gì khi gửi thú cưng lưu trú?</strong><span>Hỏi cơ sở những món đã có sẵn trước khi soạn túi cho thú cưng.</span></summary>
                <p>Ghi giờ ăn, loại thức ăn quen dùng và số điện thoại người liên hệ. Nếu cơ sở nhận khăn, bát hay đồ chơi riêng, đánh dấu tên thú cưng lên từng món. Giữ danh sách ngắn để đối chiếu khi đón về.</p>
            </details>
            <details>
                <summary><strong>Cách lựa chọn đồ chơi phù hợp cho mèo</strong><span>Quan sát xem mèo thích rượt đuổi, ôm hay vờn đồ vật trên sàn.</span></summary>
                <p>Thử bóng nhẹ với mèo thích vờn hoặc đồ chơi vải dài với mèo hay ôm bằng hai chân trước. Nếu dùng cần câu, dành thời gian chơi cùng mèo rồi cất dây khi kết thúc. Thử từng món để nhận ra trò mèo thích nhất.</p>
            </details>
        </div>
    </section>
</div>
<script src="js/TrangChu.js" defer></script>
