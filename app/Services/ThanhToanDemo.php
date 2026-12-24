<?php
declare(strict_types=1);

function moiTruongDemo(): bool
{
    return strtolower(trim((string) getenv('APP_ENV'))) !== 'production';
}

function choPhepThanhToanDemo(): bool
{
    return moiTruongDemo();
}

function duLieuDemoChoPhep(?string $maKH): bool
{
    return moiTruongDemo() && $maKH !== null && $maKH !== '';
}

function taoQrDemo(string $maDH): string
{
    return taoQrDoiSoat('PAWNEST - THANH TOAN DON HANG ' . $maDH);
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
