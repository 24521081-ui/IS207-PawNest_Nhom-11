<?php
$previewPages = ['dat-lich' => 'Đặt lịch', 'ket-qua' => 'Kết quả', 'lich-su' => 'Lịch sử', 'le-tan' => 'Lễ tân'];
$previewPage = is_string($_GET['man'] ?? null) && isset($previewPages[$_GET['man']]) ? $_GET['man'] : 'dat-lich';
function url(string $page): string { return 'index.php?' . http_build_query(['trang' => $page]); }
?>
<!doctype html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= h($previewPages[$previewPage]) ?> · Demo Đặt lịch PawNest</title>
    <link rel="stylesheet" href="tainguyen/Chung.css">
    <link rel="stylesheet" href="tainguyen/ThanhPhan.css">
    <link rel="stylesheet" href="tainguyen/CuaHang.css">
    <link rel="stylesheet" href="tainguyen/KhachHang.css">
</head>
<body>
    <main class="customer-page">
        <header class="container customer-heading">
            <h1><?= h($previewPages[$previewPage]) ?> · Demo Đặt lịch</h1>
            <p class="notice">Dữ liệu mẫu · Chỉ lưu trên trình duyệt này. Giờ nhận phòng 14:00 và trả phòng 12:00 là quy ước của kịch bản demo. Kịch bản dùng cọc tối đa 50.000 ₫, xác nhận cọc trước khi duyệt và mô phỏng mỗi loại phòng có một suất tại mỗi chi nhánh.</p>
            <nav class="button-row" aria-label="Các màn demo đặt lịch">
                <?php foreach (['dat-lich', 'lich-su', 'le-tan'] as $page): ?>
                    <a class="btn outline sm" href="xem-truoc-fe.php?demo=dat-lich&amp;man=<?= h($page) ?>"<?= $previewPage === $page ? ' aria-current="page"' : '' ?>><?= h($previewPages[$page]) ?></a>
                <?php endforeach; ?>
            </nav>
        </header>
        <?php if ($previewPage === 'dat-lich'): ?>
            <?php $laDemoDatLich = true; require __DIR__ . '/Forms.php'; ?>
        <?php else: ?>
            <div class="container"><section id="booking-demo-records" class="panel"></section></div>
        <?php endif; ?>
        <noscript><p class="container">Cần bật JavaScript để chạy demo đặt lịch.</p></noscript>
    </main>
    <div id="modal"></div>
    <div id="toast" role="status"></div>
    <script id="pawnest-data" type="application/json"><?= json_encode([
        'page' => $previewPage, 'bookingDemo' => true, 'accountId' => 'booking-preview', 'paths' => [], 'products' => [], 'branches' => [], 'services' => [],
        'initial' => ['profile' => [], 'pets' => [], 'cart' => []],
    ], JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?></script>
    <script src="js/Chung.js" defer></script>
    <script src="js/DatLichDemo.js" defer></script>
    <?php if ($previewPage === 'dat-lich'): ?><script src="js/DatLich.js" defer></script><?php endif; ?>
</body>
</html>
