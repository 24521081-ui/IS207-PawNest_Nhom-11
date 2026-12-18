<?php
declare(strict_types=1);
require_once __DIR__ . '/ThanhToanDonHangController.php';
require_once dirname(__DIR__) . '/Models/TraHang.php';
require_once dirname(__DIR__) . '/Services/PhieuBanHang.php';

function nguoiDocPhieuBanHang(): array
{
    $nguoiDung = yeuCauVaiTro(['VT01','VT02','VT05','VT06']);
    if ($nguoiDung['Ma_VT'] === 'VT01') {
        if (empty($nguoiDung['Ma_KH'])) throw new LoiXacThuc('Chưa có hồ sơ khách hàng.', 403);
    } elseif (empty($nguoiDung['Ma_NV']) || ($nguoiDung['Ma_VT'] !== 'VT06' && empty($nguoiDung['Ma_CN']))) {
        throw new LoiXacThuc('Chưa có hồ sơ nhân viên hoặc chi nhánh.', 403);
    }
    return $nguoiDung;
}

function boLocPhieuBanHang(array $query, array $nguoiDung): array
{
    $loc = ['tu_khoa'=>$query['q'] ?? '', 'kenh_ban'=>$query['kenh_ban'] ?? '', 'ma_cn'=>$query['ma_cn'] ?? '',
        'tu_ngay'=>$query['tu_ngay'] ?? '', 'den_ngay'=>$query['den_ngay'] ?? '', 'page'=>$query['page'] ?? '1'];
    foreach ($loc as $giaTri) if (!is_string($giaTri)) throw new LoiXacThuc('Bộ lọc không hợp lệ.', 400);
    if (mb_strlen($loc['tu_khoa'])>100 || !preg_match('/\A[1-9][0-9]{0,3}\z/', $loc['page'])
        || !in_array($loc['kenh_ban'], ['','Trực Tuyến','POS'], true)) throw new LoiXacThuc('Bộ lọc không hợp lệ.', 400);
    foreach (['tu_ngay','den_ngay'] as $khoa) {
        if ($loc[$khoa] === '') continue;
        $ngay = DateTimeImmutable::createFromFormat('!Y-m-d', $loc[$khoa]);
        if (!$ngay || $ngay->format('Y-m-d') !== $loc[$khoa]) throw new LoiXacThuc('Ngày lọc không hợp lệ.', 400);
    }
    if ($loc['tu_ngay'] !== '' && $loc['den_ngay'] !== '' && $loc['tu_ngay']>$loc['den_ngay']) throw new LoiXacThuc('Khoảng ngày không hợp lệ.', 400);
    if ($loc['ma_cn'] !== '') {
        docMaDanhMucHoacSanPham($loc['ma_cn'], 'ma_cn');
        if (in_array($nguoiDung['Ma_VT'], ['VT02','VT05'], true) && $loc['ma_cn'] !== $nguoiDung['Ma_CN']) {
            throw new LoiXacThuc('Không có quyền xem chi nhánh khác.', 403);
        }
    }
    $loc['page'] = (int) $loc['page'];
    return $loc;
}

function xuLyPhieuBanHang(string $hanhDong, array $query): array
{
    $nguoiDung = nguoiDocPhieuBanHang();
    $loc = boLocPhieuBanHang($query, $nguoiDung);
    $pdo = database();
    if ($pdo->inTransaction()) throw new LogicException('Đọc phiếu phải sở hữu transaction riêng.');
    // Snapshot ngắn, không FOR UPDATE, không HTTP ngoài và không kéo dài qua thao tác xem/in.
    $pdo->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
    $pdo->beginTransaction();
    try {
        if ($hanhDong === 'danh-sach-phieu-ban-hang') {
            $ketQua = danhSachDonPhieuBanHang($pdo, $nguoiDung, $loc);
            foreach ($ketQua['items'] as &$dong) {
                $dong['dieu_kien'] = duLieuPhieuBanHang($pdo, docDonPhieuBanHang($pdo, $dong['Ma_DH'], $nguoiDung), true)['dieu_kien'];
            }
            unset($dong);
        } else {
            $maDH = docMaDanhMucHoacSanPham($query['id'] ?? null, 'id');
            $don = docDonPhieuBanHang($pdo, $maDH, $nguoiDung);
            $ketQua = duLieuPhieuBanHang($pdo, $don, $hanhDong === 'dieu-kien-phieu-ban-hang');
            if ($hanhDong === 'chi-tiet-phieu-ban-hang' && !$ketQua['dieu_kien']['cho_phep']) {
                throw new LoiXacThuc($ketQua['dieu_kien']['ly_do'], 409);
            }
        }
        $pdo->commit();
        return $ketQua;
    } catch (Throwable $loi) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $loi;
    }
}
