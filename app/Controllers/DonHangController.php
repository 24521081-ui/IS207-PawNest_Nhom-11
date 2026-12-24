<?php
declare(strict_types=1);
require_once __DIR__ . '/ThanhToanDonHangController.php';
require_once __DIR__ . '/GiaoHangController.php';
require_once __DIR__ . '/TraHangController.php';
require_once __DIR__ . '/HoaDonController.php';

function xuLyDonHang(string $hanhDong, array $query, array $body): array
{
    if (in_array($hanhDong, ['danh-sach-le-tan', 'chi-tiet-le-tan'], true)) {
        $actor = yeuCauVaiTroNhanVien(['VT02']);
        $branch = $actor['Ma_CN'] ?? throw new LoiXacThuc('Thiếu chi nhánh.', 403);
        $pdo = database();
        if ($hanhDong === 'chi-tiet-le-tan') {
            $don = docDonLeTan($pdo, $branch, docMaDanhMucHoacSanPham($query['id'] ?? null, 'id'));
            return duLieuChiTietDonHang($pdo, $don);
        }
        $page = filter_var($query['page'] ?? 1, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 10000]]);
        $q = $query['q'] ?? '';
        $kenh = $query['kenh'] ?? '';
        $trangThai = $query['trang_thai'] ?? '';
        $sapXep = $query['sap_xep'] ?? 'moi-truoc';
        $nhom = $query['nhom'] ?? '';
        if (!$page || !is_string($q) || !mb_check_encoding($q, 'UTF-8') || mb_strlen($q) > 100
            || !in_array($kenh, ['', 'POS', 'Trực Tuyến'], true)
            || !in_array($trangThai, ['', 'da-thanh-toan-pos', ...TRANG_THAI_DON_HANG], true)
            || !in_array($sapXep, ['moi-truoc', 'cu-truoc'], true)
            || !in_array($nhom,['','dang-xu-ly'],true)) {
            throw new LoiXacThuc('Bộ lọc không hợp lệ.', 400);
        }
        return danhSachDonLeTan($pdo,$branch,$page,trim($q),$kenh,$trangThai,$sapXep === 'cu-truoc',dangXuLy:$nhom === 'dang-xu-ly');
    }
    if (in_array($hanhDong, ['danh-sach-phieu-ban-hang','chi-tiet-phieu-ban-hang','dieu-kien-phieu-ban-hang'], true)) {
        return xuLyPhieuBanHang($hanhDong, $query);
    }
    if (in_array($hanhDong, ['giao-hang-danh-sach','giao-hang-chi-tiet','xac-nhan-giao-hang','giao-that-bai','giao-lai','chuyen-hang-hoan-ve'], true)) {
        return xuLyGiaoHang($hanhDong, $query, $body);
    }
    if (in_array($hanhDong, ['yeu-cau-tra-hang','dieu-kien-tra-hang','danh-sach-tra-hang','chi-tiet-tra-hang',
        'van-hanh-tra-cuu-tra-hang-khach-le','van-hanh-yeu-cau-tra-hang-khach-le',
        'van-hanh-danh-sach-tra-hang','van-hanh-chi-tiet-tra-hang','rut-tra-hang','duyet-tra-hang','tu-choi-tra-hang',
        'nhan-tra-hang','ghi-nhan-hoan-tien','xac-nhan-hoan-tien','hoan-tat-tra-hang'], true)) {
        return xuLyTraHang($hanhDong, $query, $body);
    }
    if (in_array($hanhDong, ['van-hanh-danh-sach','van-hanh-chi-tiet','tiep-nhan','van-hanh-huy'], true)) {
        return xuLyDonVanHanh($hanhDong, $query, $body);
    }
    if (in_array($hanhDong,['danh-sach-van-hanh','chi-tiet-van-hanh'],true)) {
        $actor=yeuCauVaiTroNhanVien(['VT02','VT05','VT06']);
        $branch=$actor['Ma_VT']==='VT06'?null:($actor['Ma_CN']??throw new LoiXacThuc('Thiếu chi nhánh.',403));
        $gomPos=$actor['Ma_VT']==='VT05';
        if($hanhDong==='chi-tiet-van-hanh'){
            if(array_diff(array_keys($query),['action','id']))throw new LoiXacThuc('Bộ lọc không hợp lệ.',400);
            return docDonHangVanHanh(database(),$branch,docMaDanhMucHoacSanPham($query['id']??null,'id'),$gomPos);
        }
        if(array_diff(array_keys($query),['action','page','q','trang_thai','nhom']))throw new LoiXacThuc('Bộ lọc không hợp lệ.',400);
        $page=filter_var($query['page']??1,FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>10000]]);
        $q=$query['q']??'';$status=$query['trang_thai']??'';$group=$query['nhom']??'';
        if(!$page||!is_string($q)||mb_strlen($q)>100||!in_array($status,['','Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị','Đang Giao','Hoàn Thành','Đã Hủy'],true)||!in_array($group,['','dang-xu-ly'],true))throw new LoiXacThuc('Bộ lọc không hợp lệ.',400);
        return danhSachDonHangVanHanh(database(),$branch,$page,trim($q),$status,$group,$gomPos);
    }
    $khach = danhTinhKhachMuaHang();
    $pdo = database();
    if ($hanhDong === 'danh-sach') {
        $trang = $query['page'] ?? '1';
        if (!is_string($trang) || !preg_match('/\A[1-9][0-9]{0,3}\z/', $trang)) {
            throw new LoiXacThuc('Trang không hợp lệ.', 400);
        }
        return danhSachDonMuaHang($pdo, $khach['Ma_KH'], (int) $trang, docBoLocDonHang($query));
    }
    if ($hanhDong === 'phuong-thuc-giao') {
        return danhSachPhuongThucGiao($pdo);
    }
    if ($hanhDong === 'bao-gia') {
        return baoGiaDatDon($pdo, $khach, $body, dinhViGiaoHang());
    }
    if ($hanhDong === 'dat-don') {
        $ketQua = datDonNhieuChiNhanh($pdo, $khach, $body);
        $hanMoLienKet = microtime(true) + 8;
        foreach ($ketQua['branches'] as &$cn) {
            if (!$cn['success'] || $cn['order']['Phuong_Thuc_TT'] !== 'Trực Tuyến') continue;
            if (microtime(true) >= $hanMoLienKet) {
                $cn['payment_error'] = 'Đơn đã tạo. Mở thanh toán để lấy liên kết của đơn.';
                continue;
            }
            try {
                $cn['payment'] = xuLyThanhToanDemo($pdo, $cn['order']['Ma_DH'], $khach);
            } catch (LoiXacThuc $e) {
                $cn['payment_error'] = $e->getMessage();
            }
        }
        unset($cn);
        return $ketQua;
    }
    $maDH = docMaDanhMucHoacSanPham($query['id'] ?? null, 'id');
    if ($hanhDong === 'chi-tiet') {
        $don = docDonMuaHang($pdo, 'Ma_DH', $maDH, $khach['Ma_KH'], false)
            ?? throw new LoiXacThuc('Không tìm thấy đơn hàng.', 404);
        return duLieuChiTietDonHang($pdo, $don);
    }
    $lyDo = $body['reason'] ?? null;
    if (array_keys($body) !== ['reason'] || !is_string($lyDo) || trim($lyDo) === '' || mb_strlen($lyDo, 'UTF-8') > 1000) {
        throw new LoiXacThuc('Cần lý do hợp lệ, tối đa 1000 ký tự.', 400);
    }
    if ($hanhDong === 'huy-don') {
        return huyDonTheoPhamVi($pdo, $maDH, docLyDoHuyDon($body), $khach);
    }
    throw new LoiXacThuc('Không tìm thấy API.', 404);
}

function docBoLocDonHang(array $query): array
{
    $tuKhoa = $query['q'] ?? '';
    $trangThai = $query['status'] ?? '';
    if (!is_string($tuKhoa) || mb_strlen($tuKhoa) > 100 || !is_string($trangThai)
        || ($trangThai !== '' && !in_array($trangThai, TRANG_THAI_DON_HANG, true))) {
        throw new LoiXacThuc('Từ khóa hoặc trạng thái lọc không hợp lệ.', 400);
    }
    $nhom = $query['nhom'] ?? '';
    if (!in_array($nhom, ['', 'dang-xu-ly'], true)) {
        throw new LoiXacThuc('Nhóm đơn hàng không hợp lệ.', 400);
    }
    return ['tu_khoa' => trim($tuKhoa), 'trang_thai' => $trangThai, 'nhom' => $nhom];
}

function duLieuChiTietDonHang(PDO $pdo, array $don): array
{
    $gd = docGiaoDichCuaDon($pdo, $don['Ma_DH']);
    return $don + ['items' => docCacDongDonHang($pdo, $don['Ma_DH']),
        'thanh_toan' => $gd, 'lich_su' => docMocDonHang($pdo, $don['Ma_DH']),
        'demo' => duLieuDemoChoPhep($don['Ma_KH'] ?? null) && count(array_filter($gd,
            static fn(array $thu): bool => $thu['Loai_GD'] === 'Thanh Toán' && $thu['Cong_Thanh_Toan'] === 'PAWNEST_DEMO')) === 1,
        'tai_chinh' => dieuKienTaiChinhDon($pdo, $don),
        'giao_hang' => ['ban_giao'=>docBanGiaoDonHang($pdo,$don['Ma_DH']), 'hoan_thanh'=>dieuKienHoanThanhGiao($pdo,$don)]];
}

function xuLyDonVanHanh(string $hanhDong, array $query, array $body): array
{
    $actor = yeuCauVaiTroNhanVien(['VT02','VT05']);
    kiemTraPhamViDuLieu(null, $actor['Ma_CN']);
    $pdo = database();
    if ($hanhDong === 'van-hanh-danh-sach') {
        $trang = $query['page'] ?? '1';
        if (!is_string($trang) || !preg_match('/\A[1-9][0-9]{0,3}\z/', $trang)) {
            throw new LoiXacThuc('Trang không hợp lệ.', 400);
        }
        return danhSachDonMuaHang($pdo, null, (int) $trang, docBoLocDonHang($query), $actor['Ma_CN'],
            $actor['Ma_VT'] === 'VT02' ? $actor['Ma_NV'] : null);
    }
    $id = docMaDanhMucHoacSanPham($query['id'] ?? null, 'id');
    if ($hanhDong === 'van-hanh-chi-tiet') {
        $don = docDonVanHanh($pdo, $id, $actor, false);
        return duLieuChiTietDonHang($pdo, $don);
    }
    if ($hanhDong === 'van-hanh-huy') {
        return huyDonTheoPhamVi($pdo, $id, docLyDoHuyDon($body), $actor);
    }
    if ($body !== []) throw new LoiXacThuc('Thao tác tiếp nhận không nhận thêm dữ liệu.', 400);
    batDauGiaoDichDonHang($pdo);
    try {
        $actor = timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true)
            ?? throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
        $don = docDonVanHanh($pdo, $id, $actor, true);
        $taiChinh = dieuKienTaiChinhDon($pdo, $don, true);
        if (!$taiChinh['du_dieu_kien']) throw new LoiXacThuc($taiChinh['thong_bao'], 409);
        if ($don['Trang_Thai'] === 'Đang Chuẩn Bị' && $don['Ma_NV_Ho_Tro'] === $actor['Ma_NV']) {
            $pdo->commit();
            return ['Ma_DH' => $id, 'Trang_Thai' => 'Đang Chuẩn Bị', 'Ma_NV_Ho_Tro' => $actor['Ma_NV'], 'tai_chinh' => $taiChinh];
        }
        if ($don['Trang_Thai'] !== 'Chờ Xử Lý' || !donConGiuDuTon($pdo, $don)) {
            throw new LoiXacThuc('Đơn chưa đủ điều kiện tiếp nhận hoặc đã được xử lý.', 409);
        }
        $pdo->prepare("UPDATE Don_Hang SET Trang_Thai='Đang Chuẩn Bị', Ma_NV_Ho_Tro=? WHERE Ma_DH=?")
            ->execute([$actor['Ma_NV'], $id]);
        $pdo->commit();
        return ['Ma_DH' => $id, 'Trang_Thai' => 'Đang Chuẩn Bị', 'Ma_NV_Ho_Tro' => $actor['Ma_NV'], 'tai_chinh' => $taiChinh];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        nemLoiGiaoDichDonHang($e);
    }
}

function docLyDoHuyDon(array $body): string
{
    $lyDo = $body['reason'] ?? null;
    if (array_keys($body) !== ['reason'] || !is_string($lyDo) || trim($lyDo) === '' || mb_strlen($lyDo) > 1000
        || str_contains($lyDo, "\0")) {
        throw new LoiXacThuc('Cần lý do hợp lệ, tối đa 1000 ký tự.', 400);
    }
    return trim($lyDo);
}

function huyDonTheoPhamVi(PDO $pdo, string $maDH, string $lyDo, array $actor): array
{
    $noiBo = $actor['Ma_VT'] !== 'VT01';
    $docDon = static fn (bool $khoa): array => $noiBo
        ? docDonVanHanh($pdo, $maDH, $actor, $khoa)
        : (docDonMuaHang($pdo, 'Ma_DH', $maDH, $actor['Ma_KH'], $khoa)
            ?? throw new LoiXacThuc('Không tìm thấy đơn hàng.', 404));
    $don = $docDon(false);
    if ($don['Trang_Thai'] === 'Đã Hủy') return ['Ma_DH' => $maDH,'Trang_Thai' => 'Đã Hủy'];
    $maNV = $noiBo ? $actor['Ma_NV'] : null;
    batDauGiaoDichDonHang($pdo);
    try {
        if ($noiBo) {
            if (timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true) === null) {
                throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
            }
        } else {
            khoaKhachMuaHang($actor);
        }
        $don = $docDon(true);
        if ($don['Trang_Thai'] !== 'Đã Hủy') {
            if (!in_array($don['Trang_Thai'], ['Chờ Thanh Toán','Chờ Xử Lý','Đang Chuẩn Bị'], true)
                || donHangDaXuatKho($pdo, $maDH)) {
                throw new LoiXacThuc('Đơn đã xuất kho hoặc không thể hủy.', 409);
            }
            foreach (docGiaoDichCuaDon($pdo, $maDH, true) as $gd) {
                if ($gd['Loai_GD'] === 'Hoàn Tiền') continue;
                if ($gd['Cong_Thanh_Toan'] === 'PAWNEST_DEMO' && !duLieuDemoChoPhep($don['Ma_KH'])) {
                    throw new LoiXacThuc('Đơn mô phỏng phải được xử lý trong môi trường demo.',409);
                }
                if ($gd['Cong_Thanh_Toan'] === 'payOS' && !in_array($gd['Trang_Thai'], ['Thất Bại','Hết Hạn'], true)) throw new LoiXacThuc('Giao dịch payOS cũ cần đối soát riêng.',409);
                if ($gd['Cong_Thanh_Toan'] === 'PAWNEST_DEMO' && $gd['Trang_Thai'] === 'Chờ Xác Nhận' && duLieuDemoChoPhep($don['Ma_KH'])) {
                    $pdo->prepare("UPDATE Thanh_Toan SET Trang_Thai='Thất Bại' WHERE Ma_TT=?")->execute([$gd['Ma_TT']]);
                    continue;
                }
                if ($gd['Trang_Thai'] === 'Thành Công') {
                    ghiCanHoanTienDon($pdo, $gd + ['Ma_DH' => $maDH], $gd['So_Tien']);
                } elseif (!in_array($gd['Trang_Thai'], ['Thất Bại','Hết Hạn','Cần Hoàn Tiền','Đã Hoàn Tiền'], true)) {
                    throw new LoiXacThuc('Đơn có giao dịch cần xác minh trước khi hủy.', 409);
                }
            }
            goiXuLyTonDonHang($pdo, $maDH, true, $maNV);
            $pdo->prepare('UPDATE Don_Hang SET Ly_Do_Huy=? WHERE Ma_DH=?')->execute([$lyDo,$maDH]);
        }
        $pdo->commit();
        return ['Ma_DH' => $maDH,'Trang_Thai' => 'Đã Hủy'];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        nemLoiGiaoDichDonHang($e);
    }
}
