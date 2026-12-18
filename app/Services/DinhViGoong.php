<?php
declare(strict_types=1);
require_once __DIR__ . '/KhoangCachGiaoHang.php';
require_once __DIR__ . '/ThanhToanDemo.php';

final class DinhViGoong implements DinhViDiaChi
{
    private array $ketQua = [];
    private float $hanChot;

    public function __construct(private readonly string $khoa)
    {
        $this->hanChot = microtime(true) + 8;
    }

    public function timToaDo(string $diaChi): ?array
    {
        $diaChi = trim($diaChi);
        if ($diaChi === '' || !function_exists('curl_init')) {
            return null;
        }
        if (array_key_exists($diaChi, $this->ketQua)) {
            return $this->ketQua[$diaChi];
        }
        $conLai = (int) (($this->hanChot - microtime(true)) * 1000);
        if ($conLai <= 0) return null;
        $url = 'https://rsapi.goong.io/v2/geocode?' . http_build_query([
            'address' => $diaChi, 'api_key' => $this->khoa,
        ], '', '&', PHP_QUERY_RFC3986);
        $yeuCau = curl_init($url);
        curl_setopt_array($yeuCau, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT_MS => 900,
            CURLOPT_TIMEOUT_MS => min(1800, $conLai),
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ]);
        $json = curl_exec($yeuCau);
        $maHttp = curl_getinfo($yeuCau, CURLINFO_RESPONSE_CODE);
        curl_close($yeuCau);
        if ($maHttp !== 200 || !is_string($json)) {
            return $this->ketQua[$diaChi] = null;
        }
        $body = json_decode($json, true);
        $results = $body['results'] ?? null;
        if (!is_array($results) || count($results) !== 1 || ($results[0]['partial_match'] ?? false)) {
            return $this->ketQua[$diaChi] = null;
        }
        $location = $results[0]['geometry']['location'] ?? [];
        $viDo = $location['lat'] ?? null;
        $kinhDo = $location['lng'] ?? null;
        if (!is_numeric($viDo) || !is_numeric($kinhDo) || !is_finite((float) $viDo) || !is_finite((float) $kinhDo)
            || abs((float) $viDo) > 90 || abs((float) $kinhDo) > 180) {
            return $this->ketQua[$diaChi] = null;
        }
        return $this->ketQua[$diaChi] = ['vi_do' => (float) $viDo, 'kinh_do' => (float) $kinhDo];
    }
}

function dinhViGiaoHang(): ?DinhViDiaChi
{
    if (getenv('PAWNEST_DEMO') === '1') return null;
    $khoa = getenv('PAWNEST_GOONG_API_KEY');
    if ($khoa === false) {
        $path = dirname(__DIR__, 2) . '/Config/goong.local.php';
        $cauHinh = is_file($path) ? require $path : [];
        $khoa = $cauHinh['api_key'] ?? '';
    }
    return is_string($khoa) && trim($khoa) !== '' ? new DinhViGoong(trim($khoa)) : null;
}
