<?php
declare(strict_types=1);

require_once __DIR__ . '/../Core/XacThuc.php';

function danhMucDiaChiHanhChinh(): array
{
    static $danhMuc;
    if ($danhMuc === null) {
        $danhMuc = json_decode(file_get_contents(dirname(__DIR__, 2) . '/public/dulieu/dia-chi-hanh-chinh.json'), true, 512, JSON_THROW_ON_ERROR);
    }
    return $danhMuc['tinh_thanh'];
}

function gonThanhPhanDiaChi(string $giaTri): string
{
    return trim(preg_replace('/[\p{Z}\s]+/u', ' ', $giaTri) ?? $giaTri);
}

function khoaTenHanhChinh(string $ten, bool $tinh = false): string
{
    $ten = mb_strtolower(gonThanhPhanDiaChi($ten), 'UTF-8');
    return $tinh ? (preg_replace('/\A(?:tỉnh|thành phố|tp\.?)\s+/u', '', $ten) ?? $ten) : $ten;
}

/** Chỉ nhận tên hiện hành hoặc tên viết gọn duy nhất; không suy đoán địa danh đã sáp nhập. */
function kiemTraDiaChiHanhChinh(mixed $tinhThanh, mixed $phuongXa, mixed $diaChi): array
{
    foreach ([$tinhThanh, $phuongXa, $diaChi] as $giaTri) {
        if (!is_string($giaTri) || !mb_check_encoding($giaTri, 'UTF-8')
            || preg_match('/[\x00-\x1f\x7f]/', $giaTri) || gonThanhPhanDiaChi($giaTri) === '') {
            throw new LoiXacThuc('Vui lòng nhập đầy đủ địa chỉ cụ thể và chọn tỉnh/thành phố, phường/xã hợp lệ.', 400);
        }
    }
    if (mb_strlen($tinhThanh, 'UTF-8') > 100 || mb_strlen($phuongXa, 'UTF-8') > 100 || mb_strlen($diaChi, 'UTF-8') > 255) {
        throw new LoiXacThuc('Địa chỉ vượt quá độ dài cho phép.', 400);
    }
    $cacTinh = array_values(array_filter(danhMucDiaChiHanhChinh(),
        static fn(array $tinh): bool => khoaTenHanhChinh($tinh['ten'], true) === khoaTenHanhChinh($tinhThanh, true)));
    if (count($cacTinh) !== 1) {
        throw new LoiXacThuc('Tỉnh/thành phố không có trong danh mục hiện hành. Vui lòng chọn lại.', 400);
    }
    $cacXa = array_values(array_filter($cacTinh[0]['phuong_xa'], static function (array $xa) use ($phuongXa): bool {
        $tenGon = preg_replace('/\A(?:Phường|Xã|Đặc khu)\s+/u', '', $xa['ten']);
        return in_array(khoaTenHanhChinh($phuongXa), [khoaTenHanhChinh($xa['ten']), khoaTenHanhChinh($tenGon)], true);
    }));
    if (count($cacXa) !== 1) {
        throw new LoiXacThuc('Phường/xã không thuộc tỉnh/thành phố đã chọn hoặc tên không còn hiện hành. Vui lòng chọn lại.', 400);
    }
    return ['Tinh_Thanh' => $cacTinh[0]['ten'], 'Phuong_Xa' => $cacXa[0]['ten'], 'Dia_Chi' => gonThanhPhanDiaChi($diaChi)];
}

/** Dùng trước Geocode; giữ nguyên địa danh cũ, không ghi lại địa chỉ hay snapshot. */
function diaChiDayDuDinhVi(array $diaChi): string
{
    return implode(', ', array_filter(array_map(static fn(string $truong): string =>
        gonThanhPhanDiaChi((string) ($diaChi[$truong] ?? '')), ['Dia_Chi', 'Phuong_Xa', 'Tinh_Thanh']),
        static fn(string $phan): bool => $phan !== ''));
}
