<?php
declare(strict_types=1);
require_once __DIR__ . '/ThanhToanDonHangController.php';

function docDonGiaoHang(PDO $pdo, string $maDH, array $nguoiDung, bool $khoa): array
{
    return $nguoiDung['Ma_VT'] === 'VT06'
        ? (docDonMuaHang($pdo, 'Ma_DH', $maDH, null, $khoa) ?? throw new LoiXacThuc('Không tìm thấy đơn.', 404))
        : docDonVanHanh($pdo, $maDH, $nguoiDung, $khoa);
}

function dieuKienHoanThanhGiao(PDO $pdo, array $don, bool $khoa = false): array
{
    $ketQua = ['cho_phep'=>false,'trang_thai'=>'KHONG_HOP_LE','ly_do'=>'Đơn chưa ở trạng thái Đang Giao.'];
    if ($don['Trang_Thai'] !== 'Đang Giao') return $ketQua;
    if ($don['Ma_PTG'] === MA_PHUONG_THUC_NHAN_TAI_CUA_HANG) {
        return array_replace($ketQua, ['ly_do'=>'Đơn nhận tại cửa hàng dùng nghiệp vụ bàn giao trực tiếp.']);
    }
    if (!donDaXuatDuHang($pdo, $don)) {
        return array_replace($ketQua, ['ly_do'=>'Chứng từ thực xuất chưa khớp toàn bộ đơn. Cần quản lý đối soát.']);
    }
    $taiChinh = dieuKienTaiChinhDon($pdo, $don, $khoa, true);
    if (!$taiChinh['du_dieu_kien']) return array_replace($ketQua, ['ly_do'=>$taiChinh['thong_bao']]);
    if ($don['Phuong_Thuc_TT'] === 'COD') {
        $thu = docYeuCauDemo($pdo,$don['Ma_DH'],$khoa);
        if (duLieuDemoChoPhep($don['Ma_KH']) && $thu && $thu['Trang_Thai']==='Thành Công' && $thu['So_Tien']===$don['Tong_Tien'] && $thu['Thoi_Diem_TT'] !== null) return ['cho_phep'=>true,'trang_thai'=>'SAN_SANG','ly_do'=>'Đã xác nhận thực thu mô phỏng.'];
        return array_replace($ketQua, ['trang_thai'=>'BLOCKED',
            'ly_do'=>'BLOCKED: chưa có hợp đồng Minh xác minh chứng từ thực thu đủ COD để hoàn tất giao hàng.']);
    }
    return ['cho_phep'=>true,'trang_thai'=>'SAN_SANG','ly_do'=>$taiChinh['thong_bao']];
}

function duLieuGiaoHang(PDO $pdo, array $don): array
{
    return $don + ['items'=>docCacDongDonHang($pdo, $don['Ma_DH']), 'lich_su'=>docMocDonHang($pdo, $don['Ma_DH']),
        'tai_chinh'=>dieuKienTaiChinhDon($pdo, $don), 'giao_hang'=>[
            'ban_giao'=>docBanGiaoDonHang($pdo, $don['Ma_DH']),
            'hoan_thanh'=>dieuKienHoanThanhGiao($pdo, $don),
            'giao_that_bai'=>['trang_thai'=>'BLOCKED','ly_do'=>'V3 chưa có trạng thái/chứng từ giao thất bại, giao lại và hàng hoàn về.'],
        ]];
}

function xuLyGiaoHang(string $hanhDong, array $query, array $body): array
{
    $nguoiDung = yeuCauVaiTroNhanVien(['VT02','VT05','VT06']);
    if ($nguoiDung['Ma_VT'] !== 'VT06' && empty($nguoiDung['Ma_CN'])) throw new LoiXacThuc('Nhân viên chưa có chi nhánh.', 403);
    $pdo = database();
    if ($hanhDong === 'giao-hang-danh-sach') {
        $loc = docBoLocDonHang($query + ['status'=>'Đang Giao']);
        if (!in_array($loc['trang_thai'], ['Đang Giao','Hoàn Thành'], true)) throw new LoiXacThuc('Chỉ lọc Đang Giao hoặc Hoàn Thành.', 400);
        $trang = $query['page'] ?? '1';
        if (!is_string($trang) || !preg_match('/\A[1-9][0-9]{0,3}\z/', $trang)) throw new LoiXacThuc('Trang không hợp lệ.', 400);
        $maCN = $nguoiDung['Ma_CN'];
        if (isset($query['ma_cn'])) {
            $yeuCau = docMaDanhMucHoacSanPham($query['ma_cn'], 'ma_cn');
            if ($nguoiDung['Ma_VT'] !== 'VT06' && $yeuCau !== $maCN) throw new LoiXacThuc('Không có quyền xem chi nhánh khác.', 403);
            $maCN = $yeuCau;
        }
        if ($nguoiDung['Ma_VT'] === 'VT06' && !isset($query['ma_cn'])) $maCN = null;
        return danhSachDonMuaHang($pdo, null, (int) $trang, $loc, $maCN,
            $nguoiDung['Ma_VT'] === 'VT02' ? $nguoiDung['Ma_NV'] : null);
    }
    $maDH = docMaDanhMucHoacSanPham($query['id'] ?? null, 'id');
    if ($hanhDong === 'giao-hang-chi-tiet') return duLieuGiaoHang($pdo, docDonGiaoHang($pdo, $maDH, $nguoiDung, false));
    if ($hanhDong !== 'xac-nhan-giao-hang') {
        docDonGiaoHang($pdo, $maDH, $nguoiDung, false);
        throw new LoiXacThuc('BLOCKED: V3 chưa có hợp đồng ghi giao thất bại/giao lại/hàng hoàn về. Không hủy đơn đã xuất hoặc thay đổi tồn.', 409);
    }
    if (array_keys($body) !== ['da_nhan_du_hang'] || $body['da_nhan_du_hang'] !== true) {
        throw new LoiXacThuc('Cần xác nhận khách đã thực sự nhận đủ hàng, không nhận thêm trường khác.', 400);
    }
    batDauGiaoDichDonHang($pdo);
    try {
        $nguoiDung = timTaiKhoanTheoMa($nguoiDung['Ma_TK'], $_SESSION['credential_stamp'], true)
            ?? throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
        $don = docDonGiaoHang($pdo, $maDH, $nguoiDung, true);
        if ($don['Trang_Thai'] === 'Hoàn Thành' && $don['Ngay_Hoan_Thanh'] !== null && donDaXuatDuHang($pdo, $don)) {
            $ketQua = duLieuGiaoHang($pdo, $don) + ['co_lap_lai'=>true];
        } else {
            $dieuKien = dieuKienHoanThanhGiao($pdo, $don, true);
            if (!$dieuKien['cho_phep']) throw new LoiXacThuc($dieuKien['ly_do'], 409);
            ghiHoanThanhGiaoHang($pdo, $maDH);
            $ketQua = duLieuGiaoHang($pdo, docDonGiaoHang($pdo, $maDH, $nguoiDung, false)) + ['co_lap_lai'=>false];
        }
        $pdo->commit();
        return $ketQua;
    } catch (Throwable $loi) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        nemLoiGiaoDichDonHang($loi);
    }
}
