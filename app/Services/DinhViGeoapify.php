<?php
declare(strict_types=1);
require_once __DIR__ . '/KhoangCachGiaoHang.php';

final class DinhViGeoapify implements DinhViDiaChi
{
    private const DO_TIN_CAY_TOI_THIEU = 0.5;
    private const SO_MUC_CACHE_TOI_DA = 50;
    private const THOI_GIAN_TOI_DA_GIAY = 40;
    private const BANG_CHUAN_DAU = [
        'oà' => 'òa', 'oá' => 'óa', 'oả' => 'ỏa', 'oã' => 'õa', 'oạ' => 'ọa',
        'oè' => 'òe', 'oé' => 'óe', 'oẻ' => 'ỏe', 'oẽ' => 'õe', 'oẹ' => 'ọe',
        'uỳ' => 'ùy', 'uý' => 'úy', 'uỷ' => 'ủy', 'uỹ' => 'ũy', 'uỵ' => 'ụy',
    ];
    private array $ketQua = [];
    private ?\CurlHandle $ketNoi = null;
    private float $hanChot;

    public function __construct(#[SensitiveParameter] private readonly string $khoa)
    {
        $this->hanChot = microtime(true) + self::THOI_GIAN_TOI_DA_GIAY;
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
        if (array_key_exists($noiDung, $this->ketQua)) {
            return $this->ketQua[$noiDung];
        }
        $tuPhien = self::docCachePhien($noiDung);
        if ($tuPhien !== null) {
            return $this->ketQua[$noiDung] = $tuPhien;
        }
        $layTamPhuong = fn (): ?array => $this->timTamPhuong($chuan);
        $ketQuaLuot1 = $this->traCuu($noiDung);
        $toaDo = self::chonToaDo($ketQuaLuot1, $chuan, true)
            ?? self::chonToaDo($ketQuaLuot1, $chuan, false, $layTamPhuong);
        if ($toaDo === null) {
            $ketQuaLuot2 = $this->traCuu($chuan['Dia_Chi'] . ', ' . $chuan['Tinh_Thanh']);
            $toaDo = self::chonToaDo($ketQuaLuot2, $chuan, true)
                ?? self::chonToaDo($ketQuaLuot2, $chuan, false, $layTamPhuong);
        }
        $this->ketQua[$noiDung] = $toaDo;
        if ($toaDo !== null) {
            self::ghiCachePhien($noiDung, $toaDo);
        }
        return $toaDo;
    }

    private function traCuu(string $noiDung): array
    {
        $conLai = (int) (($this->hanChot - microtime(true)) * 1000);
        if ($conLai <= 0) return [];
        if ($this->ketNoi === null) {
            $yeuCau = curl_init();
            if ($yeuCau === false) return [];
            $this->ketNoi = $yeuCau;
        }
        curl_setopt_array($this->ketNoi, [
            CURLOPT_URL => 'https://api.geoapify.com/v1/geocode/search?' . http_build_query([
                'text' => $noiDung . ', Việt Nam', 'filter' => 'countrycode:vn',
                'format' => 'json', 'lang' => 'vi', 'limit' => 5, 'apiKey' => $this->khoa,
            ], '', '&', PHP_QUERY_RFC3986),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT_MS => min(3000, $conLai),
            CURLOPT_TIMEOUT_MS => min(8000, $conLai),
            CURLOPT_FOLLOWLOCATION => false,
        ]);
        $json = curl_exec($this->ketNoi);
        $maHttp = curl_getinfo($this->ketNoi, CURLINFO_RESPONSE_CODE);
        if (in_array($maHttp, [401, 402, 403, 429], true)) {
            // Khóa hoặc hạn mức không dùng được cho các chi nhánh còn lại.
            $this->hanChot = 0;
        }
        if ($maHttp !== 200 || !is_string($json)) return [];
        $cacDiem = json_decode($json, true)['results'] ?? null;
        return is_array($cacDiem) && array_is_list($cacDiem) ? $cacDiem : [];
    }

    private static function khopDiaChi(array $diem, array $diaChi, bool $batBuocPhuongXa = true): bool
    {
        $tinhChuan = self::khoaSoKhop($diaChi['Tinh_Thanh'], true);
        $khopTinh = false;
        foreach ([$diem['state'] ?? null, $diem['city'] ?? null] as $ungVienTinh) {
            if (is_string($ungVienTinh) && self::khoaSoKhop($ungVienTinh, true) === $tinhChuan) {
                $khopTinh = true;
                break;
            }
        }
        if (!$khopTinh) {
            return false;
        }
        // Không dùng tâm đường hoặc số nhà gần đó thay cho số nhà yêu cầu.
        $coSoNhaVaDuong = preg_match('/^(?:số\s+)?(\d[\p{L}\d\/.-]*),?\s+([^,]+)/iu', $diaChi['Dia_Chi'], $phan) === 1;
        if ($coSoNhaVaDuong) {
            $soNha = $diem['housenumber'] ?? null;
            $duong = $diem['street'] ?? null;
            if ((!is_string($soNha) && !is_int($soNha)) || self::chuanSoNha((string) $soNha) !== self::chuanSoNha($phan[1])
                || !is_string($duong) || self::tenDuong($duong) !== self::tenDuong($phan[2])) {
                return false;
            }
        } elseif (!$batBuocPhuongXa) {
            return false;
        }
        if (!$batBuocPhuongXa) {
            return true;
        }
        // Geoapify có thể trả khu phố trong district và phường trong suburb.
        $khop = false;
        $tenGon = [];
        foreach (['ward', 'suburb', 'district', 'municipality', 'village', 'county', 'city'] as $truong) {
            $ten = $diem[$truong] ?? null;
            if (!is_string($ten) || self::khoaSoKhop($ten, true) === $tinhChuan) continue;
            if (preg_match('/^(?:phường|xã|đặc khu)\s/iu', $ten)) {
                if (self::khoaSoKhop($ten) !== self::khoaSoKhop($diaChi['Phuong_Xa'])) return false;
                $khop = true;
            } else {
                $tenGon[] = self::khoaSoKhop($ten);
            }
        }
        if ($khop) return true;
        $xa = preg_replace('/^(?:Phường|Xã|Đặc khu)\s+/u', '', $diaChi['Phuong_Xa']) ?? $diaChi['Phuong_Xa'];
        if (!in_array(self::khoaSoKhop($xa), $tenGon, true)) return false;
        try {
            // Chỉ chấp nhận tên rút gọn duy nhất trong tỉnh.
            return kiemTraDiaChiHanhChinh($diaChi['Tinh_Thanh'], $xa, $diaChi['Dia_Chi']) === $diaChi;
        } catch (LoiXacThuc) {
            return false;
        }
    }

    private static function khoaSoKhop(string $ten, bool $tinh = false): string
    {
        return strtr(khoaTenHanhChinh($ten, $tinh), self::BANG_CHUAN_DAU);
    }

    private static function chuanSoNha(string $soNha): string
    {
        $chuan = self::khoaSoKhop($soNha);
        return preg_replace('/[.,;]\s*\p{L}{2,}(?:\s+\p{L}+)*\z/u', '', $chuan) ?? $chuan;
    }

    private static function tenDuong(string $ten): string
    {
        $chuan = self::khoaSoKhop($ten);
        return preg_replace('/^(?:đường|phố)\s+/u', '', $chuan) ?? $chuan;
    }

    private function timTamPhuong(array $diaChi): ?array
    {
        $tinhChuan = self::khoaSoKhop($diaChi['Tinh_Thanh'], true);
        $xaChuan = self::khoaSoKhop($diaChi['Phuong_Xa']);
        foreach ($this->traCuu($diaChi['Phuong_Xa'] . ', ' . $diaChi['Tinh_Thanh']) as $diem) {
            if (!is_array($diem) || ($diem['country_code'] ?? null) !== 'vn') continue;
            $viDo = $diem['lat'] ?? null;
            $kinhDo = $diem['lon'] ?? null;
            if (!self::trongKhoang($diem['rank']['confidence'] ?? null, self::DO_TIN_CAY_TOI_THIEU, 1)
                || !self::trongKhoang($viDo, 6, 24) || !self::trongKhoang($kinhDo, 102, 118)) continue;
            $khopTinh = false;
            foreach ([$diem['state'] ?? null, $diem['city'] ?? null] as $ungVienTinh) {
                if (is_string($ungVienTinh) && self::khoaSoKhop($ungVienTinh, true) === $tinhChuan) {
                    $khopTinh = true;
                    break;
                }
            }
            if (!$khopTinh) continue;
            foreach (['ward', 'suburb', 'district', 'municipality', 'village', 'county'] as $truong) {
                if (is_string($diem[$truong] ?? null) && self::khoaSoKhop($diem[$truong]) === $xaChuan) {
                    return ['vi_do' => (float) $viDo, 'kinh_do' => (float) $kinhDo];
                }
            }
        }
        return null;
    }

    private static function chonToaDo(array $cacDiem, array $diaChi, bool $batBuocPhuongXa = true, ?callable $layTamPhuong = null): ?array
    {
        $caoNhat = 0.0;
        $ungVien = [];
        foreach ($cacDiem as $diem) {
            if (!is_array($diem) || ($diem['country_code'] ?? null) !== 'vn'
                || !in_array($diem['result_type'] ?? null, ['building', 'amenity', 'street'], true)) continue;
            $tinCay = $diem['rank']['confidence'] ?? null;
            $viDo = $diem['lat'] ?? null;
            $kinhDo = $diem['lon'] ?? null;
            if (!self::trongKhoang($tinCay, self::DO_TIN_CAY_TOI_THIEU, 1) || (float) $tinCay < $caoNhat
                || !self::trongKhoang($viDo, 6, 24) || !self::trongKhoang($kinhDo, 102, 118)
                || !self::khopDiaChi($diem, $diaChi, $batBuocPhuongXa)) continue;
            $toaDo = ['vi_do' => (float) $viDo, 'kinh_do' => (float) $kinhDo];
            if ((float) $tinCay > $caoNhat) {
                $caoNhat = (float) $tinCay;
                $ungVien = [$toaDo];
            } elseif (!in_array($toaDo, $ungVien, true)) {
                $ungVien[] = $toaDo;
            }
        }
        if (count($ungVien) === 1) {
            return $ungVien[0];
        }
        if (count($ungVien) > 1 && !$batBuocPhuongXa && $layTamPhuong !== null) {
            $tam = $layTamPhuong();
            if ($tam !== null) {
                usort($ungVien, static fn (array $a, array $b): int =>
                    khoangCachHaversine($tam, $a) <=> khoangCachHaversine($tam, $b));
                $kcGanNhat = khoangCachHaversine($tam, $ungVien[0]);
                $kcThuHai = khoangCachHaversine($tam, $ungVien[1]);
                if ($kcGanNhat <= 10.0 && ($kcThuHai - $kcGanNhat) >= 0.5) {
                    return $ungVien[0];
                }
            }
        }
        return null;
    }

    private static function docCachePhien(string $noiDung): ?array
    {
        if (session_status() !== PHP_SESSION_ACTIVE) return null;
        $luu = $_SESSION['toa_do_geoapify'][$noiDung] ?? null;
        if (!is_array($luu) || !self::trongKhoang($luu['vi_do'] ?? null, 6, 24)
            || !self::trongKhoang($luu['kinh_do'] ?? null, 102, 118)) {
            return null;
        }
        return ['vi_do' => (float) $luu['vi_do'], 'kinh_do' => (float) $luu['kinh_do']];
    }

    private static function ghiCachePhien(string $noiDung, array $toaDo): void
    {
        if (session_status() !== PHP_SESSION_ACTIVE) return;
        $cachePhien = is_array($_SESSION['toa_do_geoapify'] ?? null) ? $_SESSION['toa_do_geoapify'] : [];
        unset($cachePhien[$noiDung]);
        $cachePhien[$noiDung] = $toaDo;
        if (count($cachePhien) > self::SO_MUC_CACHE_TOI_DA) {
            $cachePhien = array_slice($cachePhien, -self::SO_MUC_CACHE_TOI_DA, null, true);
        }
        $_SESSION['toa_do_geoapify'] = $cachePhien;
    }

    private static function trongKhoang(mixed $so, float $nhoNhat, float $lonNhat): bool
    {
        return (is_float($so) || is_int($so)) && is_finite($so) && $so >= $nhoNhat && $so <= $lonNhat;
    }
}

function dinhViGiaoHang(): ?DinhViDiaChi
{
    if (!function_exists('curl_init')) return null;
    if (getenv('PAWNEST_DEMO') === '1' && trim((string) getenv('PAWNEST_DEMO_DISTANCES')) !== '') return null;
    $khoa = trim((string) getenv('PAWNEST_GEOAPIFY_API_KEY'));
    return $khoa !== '' ? new DinhViGeoapify($khoa) : null;
}
