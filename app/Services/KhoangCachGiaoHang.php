<?php
declare(strict_types=1);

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

function layKhoangCachCacChiNhanh(?DinhViDiaChi $dinhVi, ?string $diaChiNhan, array $cacChiNhanh): array
{
    if ($dinhVi === null || $diaChiNhan === null || ($diemNhan = $dinhVi->timToaDo($diaChiNhan)) === null) {
        return [];
    }
    $cacKhoangCach = [];
    foreach ($cacChiNhanh as $chiNhanh) {
        if ($chiNhanh === null) continue;
        $diaChiCN = implode(', ', [$chiNhanh['Dia_Chi'], $chiNhanh['Phuong_Xa'], $chiNhanh['Tinh_Thanh']]);
        $diemCN = $dinhVi->timToaDo($diaChiCN);
        if ($diemCN !== null) {
            $cacKhoangCach[$chiNhanh['Ma_CN']] = khoangCachHaversine($diemNhan, $diemCN);
        }
    }
    asort($cacKhoangCach, SORT_NUMERIC);
    return $cacKhoangCach;
}
