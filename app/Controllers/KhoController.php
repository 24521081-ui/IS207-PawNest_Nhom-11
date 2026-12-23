<?php
declare(strict_types=1);
require_once __DIR__ . '/../Services/DieuPhoiKho.php';

function xuLyKho(string $phanHe, string $hanhDong, array $query, array $duLieu): array
{
    $nguoiDung = yeuCauVaiTroNhanVien(['VT02','VT03','VT04','VT05','VT06']);
    session_write_close();
    $dieuPhoi = new DieuPhoiKho(database(),$nguoiDung);
    $dieuPhoi->chiNhanh($query['ma_cn'] ?? null);
    if ($hanhDong === 'kha-nang') return $dieuPhoi->khaNang();
    if ($hanhDong === 'tra-cuu-sku') return $dieuPhoi->traCuuSKU($query);
    if ($phanHe === 'thanh-toan-le-tan') {
        return match ($hanhDong) {
            'danh-muc' => $dieuPhoi->danhMucThanhToanLeTan(),
            'phieu-thanh-toan' => $dieuPhoi->docPhieuThanhToanLeTan(maTonKho($query['id'] ?? null)),
            'bao-gia' => $dieuPhoi->baoGiaThanhToanLeTan($duLieu),
            'hoan-tat' => $dieuPhoi->hoanTatThanhToanLeTan($duLieu),
        };
    }
    if ($phanHe === 'pos') {
        if ($hanhDong === 'bao-gia') return $dieuPhoi->baoGiaPOS($duLieu);
        if (!in_array($nguoiDung['Ma_VT'],['VT02','VT05','VT06'],true)) throw new LoiXacThuc('Không có quyền POS.',403);
        if ($hanhDong === 'hoan-tat') return $dieuPhoi->hoanTatPOS($duLieu);
        if ($hanhDong === 'tao-qr-demo') {
            $baoGia = $dieuPhoi->baoGiaPOS($duLieu + ['phuong_thuc'=>'Chuyển Khoản']);
            if ($baoGia['Phuong_Thuc_TT'] !== 'Chuyển Khoản') throw new LoiXacThuc('Chọn QR demo.',400);
            return $baoGia + ['qr'=>taoQrDemo('POS-'.$baoGia['quote_key'])];
        }
        throw new LoiXacThuc('Kênh payOS đã ngừng.',409);
    }
    if ($hanhDong === 'danh-sach') return $dieuPhoi->danhSach($phanHe,$query);
    if ($hanhDong === 'tao') return $dieuPhoi->tao($phanHe,$duLieu);
    $ma = maTonKho($query['id'] ?? null);
    if ($hanhDong === 'chi-tiet') return $dieuPhoi->chiTiet($phanHe,$ma,$query['ma_cn'] ?? null);
    if ($phanHe === 'xuat-hang' && $hanhDong === 'ban-giao') return $dieuPhoi->xuat($ma,$duLieu);
    if (isset(VanHanhKho::CHUNG_TU[$phanHe])) return $dieuPhoi->capNhat($phanHe,$ma,$hanhDong,$duLieu);
    throw new LoiXacThuc('Không tìm thấy API.',404);
}
