<?php
declare(strict_types=1);

require_once __DIR__ . '/../Services/ThongKeBanHang.php';
require_once __DIR__ . '/../Models/TonKho.php';

function docNgayBaoCao(mixed $giaTri, string $ten): ?string
{
    if ($giaTri === null || $giaTri === '') {
        return null;
    }
    if (!is_string($giaTri) || !preg_match('/\A([1-9][0-9]{3})-([0-9]{2})-([0-9]{2})\z/', $giaTri, $phan)
        || !checkdate((int) $phan[2], (int) $phan[3], (int) $phan[1])) {
        throw new LoiXacThuc("Tham số $ten phải là ngày hợp lệ YYYY-MM-DD.", 400);
    }
    return $giaTri;
}

function boLocBaoCao(string $hanhDong, array $query, array $nguoiDung): array
{
    if (array_diff(array_keys($query), ['action','ma_cn','tu_ngay','den_ngay'])) {
        throw new LoiXacThuc('Tham số báo cáo chưa được hỗ trợ.', 400);
    }
    $maCN = $query['ma_cn'] ?? null;
    $maCN = $maCN === null || $maCN === '' ? null : maTonKho($maCN);
    if ($nguoiDung['Ma_VT'] === 'VT05') {
        $maCNPhien = $nguoiDung['Ma_CN'] ?? null;
        if (!$maCNPhien || ($maCN !== null && $maCN !== $maCNPhien)) {
            throw new LoiXacThuc('Chi nhánh ngoài phạm vi được cấp.', 403);
        }
        $maCN = $maCNPhien;
    }
    if ($hanhDong === 'tong-quan-chi-nhanh' && $maCN === null) {
        throw new LoiXacThuc('Hãy chọn chi nhánh.', 400);
    }
    $tuNgay = docNgayBaoCao($query['tu_ngay'] ?? null, 'tu_ngay');
    $denNgay = docNgayBaoCao($query['den_ngay'] ?? null, 'den_ngay');
    if ($tuNgay !== null && $denNgay !== null && $tuNgay > $denNgay) {
        throw new LoiXacThuc('Khoảng ngày không hợp lệ.', 400);
    }
    return ['ma_cn'=>$maCN,'tu_ngay'=>$tuNgay,'den_ngay'=>$denNgay];
}

function xuLyBaoCao(string $hanhDong, array $query): array
{
    $nguoiDung = yeuCauVaiTroNhanVien($hanhDong === 'tong-quan-he-thong' ? ['VT06'] : ['VT05','VT06']);
    $rutGon = match ([$hanhDong,$query['che_do']??null]) {
        ['tong-quan-chi-nhanh','bieu-do']=>'bieu-do',
        ['tong-quan-he-thong','tong-hop']=>'tong-hop',
        default=>''
    };
    if ($rutGon) unset($query['che_do']);
    $loc = boLocBaoCao($hanhDong, $query, $nguoiDung);
    $thongKe = new ThongKeBanHang(database());
    return $thongKe->layBaoCao($loc,$rutGon);
}
