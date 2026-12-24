<?php
declare(strict_types=1);
require_once __DIR__ . '/DiaChiHanhChinh.php';

interface DinhViDiaChi
{
    /** @return array{vi_do: float, kinh_do: float}|null */
    public function timToaDo(string $diaChi): ?array;
}

function khoangCachHaversine(array $diemDau, array $diemCuoi): float
{
    foreach ([$diemDau, $diemCuoi] as $diem) {
        foreach (['vi_do' => 90, 'kinh_do' => 180] as $truong => $gioiHan) {
            $giaTri = $diem[$truong] ?? null;
            if ((!is_int($giaTri) && !is_float($giaTri)) || !is_finite($giaTri) || abs($giaTri) > $gioiHan) {
                throw new InvalidArgumentException('Tọa độ ngoài phạm vi.');
            }
        }
    }
    $viDoDau = deg2rad($diemDau['vi_do']);
    $viDoCuoi = deg2rad($diemCuoi['vi_do']);
    $chenhKinhDo = deg2rad($diemCuoi['kinh_do'] - $diemDau['kinh_do']);
    $a = sin(($viDoCuoi - $viDoDau) / 2) ** 2 + cos($viDoDau) * cos($viDoCuoi) * sin($chenhKinhDo / 2) ** 2;
    return 6371.0088 * 2 * asin(sqrt(max(0, min(1, $a))));
}

/**
 * Tọa độ chuẩn dự phòng cho 4 chi nhánh cố định tại TP. Hồ Chí Minh
 * (tránh gọi Geoapify thất bại với địa chỉ demo hoặc tên phường mới).
 *
 * @return array{vi_do: float, kinh_do: float}|null
 */
function toaDoDuPhongChiNhanh(array $chiNhanh): ?array
{
    static $toaDoCoDinh = [
        'CN01' => ['vi_do' => 10.8038, 'kinh_do' => 106.7332], // PawNest Thảo Điền
        'CN02' => ['vi_do' => 10.7992, 'kinh_do' => 106.6803], // PawNest Phú Nhuận
        'CN03' => ['vi_do' => 10.7296, 'kinh_do' => 106.7218], // PawNest Quận 7
        'CN04' => ['vi_do' => 10.8037, 'kinh_do' => 106.7091], // PawNest Bình Thạnh
    ];

    $maCN = strtoupper(trim((string) ($chiNhanh['Ma_CN'] ?? '')));
    if (!isset($toaDoCoDinh[$maCN])) {
        return null;
    }
    $tinhThanh = trim((string) ($chiNhanh['Tinh_Thanh'] ?? ''));
    if ($tinhThanh !== '' && khoaTenHanhChinh($tinhThanh, true) !== 'hồ chí minh') {
        return null;
    }
    return $toaDoCoDinh[$maCN];
}

function layKhoangCachCacChiNhanh(?DinhViDiaChi $dinhVi, ?string $diaChiNhan, array $cacChiNhanh): array
{
    if ($diaChiNhan !== null) {
        $diaChiNhan = gonThanhPhanDiaChi(preg_replace('/\s*,\s*/u', ', ', $diaChiNhan) ?? $diaChiNhan);
    }
    if ($dinhVi === null || $diaChiNhan === null || ($diemNhan = $dinhVi->timToaDo($diaChiNhan)) === null) {
        return [];
    }
    $laGeoapify = $dinhVi instanceof DinhViGeoapify;
    $cacKhoangCach = [];
    foreach ($cacChiNhanh as $chiNhanh) {
        if ($chiNhanh === null) continue;
        $toaDoDuPhong = toaDoDuPhongChiNhanh($chiNhanh);
        if ($laGeoapify && $toaDoDuPhong !== null) {
            $diemCN = $toaDoDuPhong;
        } else {
            $diaChiCN = diaChiDayDuDinhVi($chiNhanh);
            $diemCN = $dinhVi->timToaDo($diaChiCN) ?? $toaDoDuPhong;
        }
        if ($diemCN !== null) {
            $cacKhoangCach[$chiNhanh['Ma_CN']] = khoangCachHaversine($diemNhan, $diemCN);
        }
    }
    asort($cacKhoangCach, SORT_NUMERIC);
    return $cacKhoangCach;
}
