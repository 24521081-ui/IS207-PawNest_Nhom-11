<?php
declare(strict_types=1);

function moiTruongDemo(): bool
{
    $port = getenv('PAWNEST_DEMO_DB_PORT');
    return getenv('PAWNEST_DEMO') === '1' && getenv('PAWNEST_DB_HOST') === '127.0.0.1'
        && is_string($port) && ctype_digit($port) && (int) $port > 1024 && (int) $port <= 65535
        && $port !== '3306' && getenv('PAWNEST_DB_PORT') === $port;
}

function duLieuDemoChoPhep(?string $maKH): bool
{
    return moiTruongDemo() && $maKH !== null
        && in_array($maKH, explode(',', (string) getenv('PAWNEST_DEMO_CUSTOMERS')), true);
}

function taoQrDemo(string $maDH): string
{
    require_once dirname(__DIR__, 2) . '/vendor/autoload.php';
    $renderer = new \BaconQrCode\Renderer\ImageRenderer(new \BaconQrCode\Renderer\RendererStyle\RendererStyle(240),
        new \BaconQrCode\Renderer\Image\SvgImageBackEnd());
    return 'data:image/svg+xml;base64,' . base64_encode((new \BaconQrCode\Writer($renderer))->writeString('PAWNEST DEMO - KHONG CHUYEN TIEN - ' . $maDH));
}
