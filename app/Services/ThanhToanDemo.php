<?php
declare(strict_types=1);

function moiTruongDemo(): bool
{
    $coDemo = strtolower(trim((string) getenv('PAWNEST_DEMO')));
    if (in_array($coDemo, ['0', 'false'], true) || getenv('APP_ENV') === 'production') {
        return false;
    }
    $mayChuDb = strtolower(trim((string) getenv('PAWNEST_DB_HOST')));
    if ($mayChuDb !== '' && !in_array($mayChuDb, ['127.0.0.1', 'localhost', '::1'], true)) {
        return false;
    }
    if (PHP_SAPI === 'cli') {
        return true;
    }
    $diaChiKhach = $_SERVER['REMOTE_ADDR'] ?? '';
    $tenMayChu = strtolower((string) ($_SERVER['SERVER_NAME'] ?? ''));
    $hostYeuCau = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
    $dongNgoac = strpos($hostYeuCau, ']');
    $hostYeuCau = ($dongNgoac !== false && str_starts_with($hostYeuCau, '['))
        ? substr($hostYeuCau, 0, $dongNgoac + 1)
        : explode(':', $hostYeuCau, 2)[0];
    $tapLocal = ['127.0.0.1', 'localhost', '::1', '[::1]'];
    return in_array($diaChiKhach, ['127.0.0.1', '::1'], true)
        && (($tenMayChu === '' && $hostYeuCau === '')
            || in_array($tenMayChu, $tapLocal, true)
            || in_array($hostYeuCau, $tapLocal, true));
}

function choPhepThanhToanDemo(): bool
{
    if (!moiTruongDemo()) {
        return false;
    }
    $coThanhToan = getenv('PAWNEST_DEMO_PAYMENT');
    if ($coThanhToan !== false) {
        return trim($coThanhToan) === '1';
    }
    return getenv('PAWNEST_DEMO') === false;
}

function duLieuDemoChoPhep(?string $maKH): bool
{
    return moiTruongDemo() && $maKH !== null && $maKH !== '';
}

function taoQrDemo(string $maDH): string
{
    return taoQrDoiSoat('PAWNEST DEMO - KHONG CHUYEN TIEN - ' . $maDH);
}

function taoQrDoiSoat(string $noiDung): string
{
    $autoload = dirname(__DIR__, 2) . '/vendor/autoload.php';
    if (!is_file($autoload)) {
        throw new LoiXacThuc('Máy chủ chưa cài thư viện tạo mã QR.', 503);
    }
    require_once $autoload;
    if (!class_exists(\BaconQrCode\Writer::class) || !class_exists(XMLWriter::class)) {
        throw new LoiXacThuc('Máy chủ thiếu thư viện hoặc phần mở rộng để tạo mã QR.', 503);
    }
    $renderer = new \BaconQrCode\Renderer\ImageRenderer(new \BaconQrCode\Renderer\RendererStyle\RendererStyle(240),
        new \BaconQrCode\Renderer\Image\SvgImageBackEnd());
    return 'data:image/svg+xml;base64,' . base64_encode((new \BaconQrCode\Writer($renderer))->writeString($noiDung));
}
