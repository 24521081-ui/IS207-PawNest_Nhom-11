<?php
declare(strict_types=1);
require_once __DIR__ . '/KhoangCachGiaoHang.php';

final class DinhViGeoapify implements DinhViDiaChi
{
    private const DO_TIN_CAY_TOI_THIEU = 0.8;
    private array $ketQua = [];
    private float $hanChot;

    public function __construct(#[SensitiveParameter] private readonly string $khoa)
    {
        $this->hanChot = microtime(true) + 8;
    }

    public function timToaDo(string $diaChi): ?array
    {
        // Chỉ tách hai phần cuối vì địa chỉ cụ thể có thể chứa dấu phẩy.
        $phan = explode(',', $diaChi);
        if (count($phan) < 3) return null;
        $tinh = array_pop($phan);
        $xa = array_pop($phan);
        try {
            $chuan = kiemTraDiaChiHanhChinh($tinh, $xa, implode(', ', array_map('trim', $phan)));
        } catch (LoiXacThuc) {
            return null;
        }
        $noiDung = diaChiDayDuDinhVi($chuan);
        if (!array_key_exists($noiDung, $this->ketQua)) {
            $this->ketQua[$noiDung] = self::chonToaDo($this->traCuu($noiDung), $chuan);
        }
        return $this->ketQua[$noiDung];
    }

    private function traCuu(string $noiDung): array
    {
        $conLai = (int) (($this->hanChot - microtime(true)) * 1000);
        if ($conLai <= 0) return [];
        $yeuCau = curl_init('https://api.geoapify.com/v1/geocode/search?' . http_build_query([
            'text' => $noiDung . ', Việt Nam', 'filter' => 'countrycode:vn',
            'format' => 'json', 'lang' => 'vi', 'limit' => 5, 'apiKey' => $this->khoa,
        ], '', '&', PHP_QUERY_RFC3986));
        if ($yeuCau === false) return [];
        curl_setopt_array($yeuCau, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT_MS => 1200,
            CURLOPT_TIMEOUT_MS => min(3000, $conLai),
            CURLOPT_FOLLOWLOCATION => false,
        ]);
        $json = curl_exec($yeuCau);
        $maHttp = curl_getinfo($yeuCau, CURLINFO_RESPONSE_CODE);
        if (in_array($maHttp, [401, 402, 403, 429], true)) {
            // Khóa hoặc hạn mức không dùng được cho các chi nhánh còn lại.
            $this->hanChot = 0;
        }
        if ($maHttp !== 200 || !is_string($json)) return [];
        $cacDiem = json_decode($json, true)['results'] ?? null;
        return is_array($cacDiem) && array_is_list($cacDiem) ? $cacDiem : [];
    }

    private static function khopDiaChi(array $diem, array $diaChi): bool
    {
        $tinh = $diem['state'] ?? $diem['city'] ?? null;
        if (!is_string($tinh) || khoaTenHanhChinh($tinh, true) !== khoaTenHanhChinh($diaChi['Tinh_Thanh'], true)) {
            return false;
        }
        // Không dùng tâm đường hoặc số nhà gần đó thay cho số nhà yêu cầu.
        if (preg_match('/^(?:số\s+)?(\d[\p{L}\d\/.-]*),?\s+([^,]+)/iu', $diaChi['Dia_Chi'], $phan)) {
            $soNha = $diem['housenumber'] ?? null;
            $duong = $diem['street'] ?? null;
            if ((!is_string($soNha) && !is_int($soNha)) || khoaTenHanhChinh((string) $soNha) !== khoaTenHanhChinh($phan[1])
                || !is_string($duong) || self::tenDuong($duong) !== self::tenDuong($phan[2])) {
                return false;
            }
        }
        // Geoapify có thể trả khu phố trong district và phường trong suburb.
        $khop = false;
        $tenGon = [];
        foreach (['ward', 'suburb', 'district', 'municipality', 'village', 'county', 'city'] as $truong) {
            $ten = $diem[$truong] ?? null;
            if (!is_string($ten) || $ten === $tinh) continue;
            if (preg_match('/^(?:phường|xã|đặc khu)\s/iu', $ten)) {
                if (khoaTenHanhChinh($ten) !== khoaTenHanhChinh($diaChi['Phuong_Xa'])) return false;
                $khop = true;
            } else {
                $tenGon[] = khoaTenHanhChinh($ten);
            }
        }
        if ($khop) return true;
        $xa = preg_replace('/^(?:Phường|Xã|Đặc khu)\s+/u', '', $diaChi['Phuong_Xa']);
        if (!in_array(khoaTenHanhChinh($xa), $tenGon, true)) return false;
        try {
            // Chỉ chấp nhận tên rút gọn duy nhất trong tỉnh.
            return kiemTraDiaChiHanhChinh($tinh, $xa, $diaChi['Dia_Chi']) === $diaChi;
        } catch (LoiXacThuc) {
            return false;
        }
    }

    private static function tenDuong(string $ten): string
    {
        return preg_replace('/^(?:đường|phố)\s+/u', '', khoaTenHanhChinh($ten));
    }

    private static function chonToaDo(array $cacDiem, array $diaChi): ?array
    {
        $caoNhat = 0;
        $chon = null;
        foreach ($cacDiem as $diem) {
            if (!is_array($diem) || ($diem['country_code'] ?? null) !== 'vn'
                || !in_array($diem['result_type'] ?? null, ['building', 'amenity', 'street'], true)) continue;
            $tinCay = $diem['rank']['confidence'] ?? null;
            $viDo = $diem['lat'] ?? null;
            $kinhDo = $diem['lon'] ?? null;
            if (!self::trongKhoang($tinCay, self::DO_TIN_CAY_TOI_THIEU, 1) || $tinCay < $caoNhat
                || !self::trongKhoang($viDo, 6, 24) || !self::trongKhoang($kinhDo, 102, 118)
                || !self::khopDiaChi($diem, $diaChi)) continue;
            $toaDo = ['vi_do' => (float) $viDo, 'kinh_do' => (float) $kinhDo];
            // Đồng hạng nhưng khác tọa độ thì chưa đủ căn cứ để tính phí.
            $chon = ($tinCay > $caoNhat || $chon === $toaDo) ? $toaDo : null;
            $caoNhat = $tinCay;
        }
        return $chon;
    }

    private static function trongKhoang(mixed $so, float $nhoNhat, float $lonNhat): bool
    {
        return (is_float($so) || is_int($so)) && is_finite($so) && $so >= $nhoNhat && $so <= $lonNhat;
    }
}

function dinhViGiaoHang(): ?DinhViDiaChi
{
    if (getenv('PAWNEST_DEMO') === '1' || !function_exists('curl_init')) return null;
    $khoa = trim((string) getenv('PAWNEST_GEOAPIFY_API_KEY'));
    return $khoa !== '' ? new DinhViGeoapify($khoa) : null;
}
