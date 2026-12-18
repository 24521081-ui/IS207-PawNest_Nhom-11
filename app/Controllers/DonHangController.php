<?php
declare(strict_types=1);
require_once __DIR__ . '/DatDonHangController.php';

function xuLyDonHang(string $hanhDong, array $query, array $body): array
{
    if (in_array($hanhDong,['danh-sach-van-hanh','chi-tiet-van-hanh'],true)) {
        $actor=yeuCauVaiTroNhanVien(['VT02','VT05','VT06']);
        $branch=$actor['Ma_VT']==='VT06'?null:($actor['Ma_CN']??throw new LoiXacThuc('Thiếu chi nhánh.',403));
        if($hanhDong==='chi-tiet-van-hanh'){
            if(array_diff(array_keys($query),['action','id']))throw new LoiXacThuc('Bộ lọc không hợp lệ.',400);
            return docDonHangVanHanh(database(),$branch,docMaDanhMucHoacSanPham($query['id']??null,'id'));
        }
        if(array_diff(array_keys($query),['action','page','q','trang_thai','nhom']))throw new LoiXacThuc('Bộ lọc không hợp lệ.',400);
        $page=filter_var($query['page']??1,FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>10000]]);
        $q=$query['q']??'';$status=$query['trang_thai']??'';$group=$query['nhom']??'';
        if(!$page||!is_string($q)||mb_strlen($q)>100||!in_array($status,['','Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao','Hoàn Thành','Đã Hủy'],true)||!in_array($group,['','dang-xu-ly'],true))throw new LoiXacThuc('Bộ lọc không hợp lệ.',400);
        return danhSachDonHangVanHanh(database(),$branch,$page,trim($q),$status,$group);
    }
    if ($hanhDong === 'duyet-tra-hang') {
        $actor = yeuCauVaiTroNhanVien(['VT05', 'VT06']);
        return duyetYeuCauTraHang($actor, docMaDanhMucHoacSanPham($query['id'] ?? null, 'id'), $body);
    }
    $khach = danhTinhKhachMuaHang();
    $pdo = database();
    if ($hanhDong === 'danh-sach') {
        $trang = $query['page'] ?? '1';
        if (!is_string($trang) || !preg_match('/\A[1-9][0-9]{0,3}\z/', $trang)) {
            throw new LoiXacThuc('Trang không hợp lệ.', 400);
        }
        $nhom = $query['nhom'] ?? '';
        if (!in_array($nhom, ['', 'dang-xu-ly'], true)) throw new LoiXacThuc('Nhóm đơn hàng không hợp lệ.', 400);
        return danhSachDonMuaHang($pdo, $khach['Ma_KH'], (int) $trang, $nhom === 'dang-xu-ly');
    }
    if ($hanhDong === 'dat-don') {
        return datDonNhieuChiNhanh($pdo, $khach, $body, null);
    }
    $maDH = docMaDanhMucHoacSanPham($query['id'] ?? null, 'id');
    if ($hanhDong === 'chi-tiet') {
        $don = docDonMuaHang($pdo, 'Ma_DH', $maDH, $khach['Ma_KH'], false)
            ?? throw new LoiXacThuc('Không tìm thấy đơn hàng.', 404);
        return $don + ['items' => docCacDongDonHang($pdo, $maDH)];
    }
    $lyDo = $body['reason'] ?? null;
    if (array_keys($body) !== ['reason'] || !is_string($lyDo) || trim($lyDo) === '' || mb_strlen($lyDo, 'UTF-8') > 1000) {
        throw new LoiXacThuc('Cần lý do hợp lệ, tối đa 1000 ký tự.', 400);
    }
    $pdo->beginTransaction();
    try {
        khoaKhachMuaHang($khach);
        $don = docDonMuaHang($pdo, 'Ma_DH', $maDH, $khach['Ma_KH'], true)
            ?? throw new LoiXacThuc('Không tìm thấy đơn hàng.', 404);
        $maDH = $don['Ma_DH'];
        if ($hanhDong === 'yeu-cau-tra-hang') {
            if ($don['Trang_Thai'] !== 'Hoàn Thành') {
                throw new LoiXacThuc('Chỉ nhận yêu cầu trả toàn bộ đơn đã hoàn thành.', 409);
            }
            $data = ['Ma_TH' => ghiYeuCauTraToanDon($pdo, $maDH, trim($lyDo)), 'Ma_DH' => $maDH, 'Trang_Thai' => 'Chờ Duyệt'];
        } else {
            if ($don['Trang_Thai'] !== 'Đã Hủy') {
                if (!in_array($don['Trang_Thai'], ['Chờ Thanh Toán', 'Chờ Xử Lý', 'Đang Chuẩn Bị'], true)
                    || donHangDaXuatKho($pdo, $maDH)) {
                    throw new LoiXacThuc('Đơn đã xuất kho hoặc không thể hủy ở trạng thái hiện tại.', 409);
                }
                if ($don['Phuong_Thuc_TT'] !== 'COD' || !kiemTraThanhToanTruocKhiHuy($pdo, $maDH)) {
                    throw new LoiXacThuc('Đơn cần xác minh thanh toán hoặc xử lý hoàn tiền trước khi giải phóng tồn.', 409);
                }
                goiXuLyTonDonHang($pdo, $maDH, true);
                $pdo->prepare('UPDATE Don_Hang SET Ly_Do_Huy = ? WHERE Ma_DH = ?')->execute([trim($lyDo), $maDH]);
            }
            $data = ['Ma_DH' => $maDH, 'Trang_Thai' => 'Đã Hủy'];
        }
        $pdo->commit();
        return $data;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        if ($e instanceof PDOException && ($e->getCode() === '45000' || in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213], true))) {
            throw new LoiXacThuc('Đơn hoặc tồn đang thay đổi, hoặc chưa đủ điều kiện thực hiện.', 409);
        }
        throw $e;
    }
}

function duyetYeuCauTraHang(array $actor, string $maTH, array $body): array
{
    if ($body !== []) throw new LoiXacThuc('Yêu cầu duyệt không nhận trường dữ liệu.', 400);
    $pdo = database();
    $pdo->beginTransaction();
    try {
        $actor = timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true)
            ?? throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
        $cauLenh = $pdo->prepare('SELECT t.Ma_TH, t.Ma_DH, d.Ma_CN, t.Trang_Thai, d.Trang_Thai AS Trang_Thai_Don
            FROM Tra_Hang t JOIN Don_Hang d ON d.Ma_DH = t.Ma_DH WHERE t.Ma_TH = ? FOR UPDATE OF d, t');
        $cauLenh->execute([$maTH]);
        $phieu = $cauLenh->fetch() ?: throw new LoiXacThuc('Không tìm thấy yêu cầu trả hàng.', 404);
        kiemTraPhamViDuLieu(null, $phieu['Ma_CN']);
        if ($phieu['Trang_Thai'] !== 'Chờ Duyệt' || $phieu['Trang_Thai_Don'] !== 'Hoàn Thành') {
            throw new LoiXacThuc('Yêu cầu trả hàng không còn ở trạng thái chờ duyệt.', 409);
        }
        // Phiếu cũ có thể được lập trước quy tắc trả toàn đơn. Kiểm cả độ phủ và số lượng.
        $cauLenh = $pdo->prepare('SELECT COUNT(*) FROM CT_Don_Hang d LEFT JOIN CT_Tra_Hang t
            ON t.Ma_DH = d.Ma_DH AND t.Ma_CT_DH = d.Ma_CT_DH AND t.Ma_TH = ?
            WHERE d.Ma_DH = ? AND (t.Ma_TH IS NULL OR t.SL_Yeu_Cau <> d.So_Luong)');
        $cauLenh->execute([$maTH, $phieu['Ma_DH']]);
        if ((int) $cauLenh->fetchColumn() !== 0) {
            throw new LoiXacThuc('Yêu cầu phải bao gồm toàn bộ sản phẩm của đơn.', 409);
        }
        $pdo->prepare("UPDATE Tra_Hang SET Trang_Thai = 'Đã Duyệt', Ma_NV_Duyet = ?, Ngay_Duyet = NOW() WHERE Ma_TH = ?")
            ->execute([$actor['Ma_NV'], $maTH]);
        $pdo->commit();
        return ['Ma_TH' => $phieu['Ma_TH'], 'Ma_DH' => $phieu['Ma_DH'], 'Trang_Thai' => 'Đã Duyệt'];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}
