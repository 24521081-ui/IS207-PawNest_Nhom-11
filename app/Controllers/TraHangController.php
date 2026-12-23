<?php
declare(strict_types=1);
require_once __DIR__ . '/ThanhToanDonHangController.php';
require_once __DIR__ . '/../Models/TraHang.php';
require_once __DIR__ . '/../Models/HoaDon.php';
require_once __DIR__ . '/../Services/PhieuBanHang.php';

function dieuKienYeuCauTraHang(PDO $pdo, array $don): array
{
    $ketQua = ['du_dieu_kien'=>false,'trang_thai'=>'KHONG_HOP_LE','ly_do'=>'Chỉ trả toàn bộ đơn đã hoàn thành.',
        'nhan_luc'=>$don['Ngay_Hoan_Thanh'],'han_tra_hang'=>null];
    if ($don['Trang_Thai'] !== 'Hoàn Thành') return $ketQua;
    $moc = docMocNhanVaHanTra($pdo, $don['Ma_DH']);
    $ketQua['han_tra_hang'] = $moc['Han_Tra_Hang'];
    if (!(bool) $moc['Moc_Hop_Le'] || !donDaXuatDuHang($pdo, $don)) {
        return array_replace($ketQua, ['trang_thai'=>'PENDING','ly_do'=>'PENDING: thiếu hoặc không khớp mốc nhận hàng/chứng từ xuất. Không dùng ngày tạo đơn thay ngày nhận.']);
    }
    foreach (cacYeuCauCuaDon($pdo, $don['Ma_DH']) as $phieu) {
        if (traHangDaPhatSinh($pdo, $phieu['Ma_TH']) || in_array($phieu['Trang_Thai'], ['Đã Nhận Hàng','Hoàn Thành'], true)) {
            return array_replace($ketQua, ['ly_do'=>'Đơn đã có xử lý hàng trả hoặc tài chính, không tạo yêu cầu trả mới.']);
        }
        if (in_array($phieu['Trang_Thai'], ['Chờ Duyệt','Đã Duyệt'], true)) {
            return array_replace($ketQua, ['ly_do'=>'Đơn đã có yêu cầu trả hàng đang xử lý.']);
        }
    }
    if (!(bool) $moc['Trong_Han']) return array_replace($ketQua, ['ly_do'=>'Đã quá 7 ngày kể từ khi nhận hàng.']);
    return array_replace($ketQua, ['du_dieu_kien'=>true,'trang_thai'=>'SAN_SANG',
        'ly_do'=>'Được gửi yêu cầu trả toàn bộ đơn trong 7 ngày từ mốc nhận. Quản lý xét lý do và tình trạng hàng.']);
}

function duLieuChiTietTraHang(PDO $pdo, array $phieu, array $nguoiDung): array
{
    $don = docDonTraHang($pdo, $phieu['Ma_DH'], null, false);
    $daPhatSinh = traHangDaPhatSinh($pdo, $phieu['Ma_TH']);
    $choDuyet = $phieu['Trang_Thai'] === 'Chờ Duyệt' && !$daPhatSinh;
    $lichSu = [['loai'=>'Tạo yêu cầu','thoi_diem'=>$phieu['Ngay_Tao'],'ma_nv'=>null]];
    if ($phieu['Ngay_Duyet'] !== null) $lichSu[] = ['loai'=>$phieu['Trang_Thai'] === 'Từ Chối' ? 'Từ chối' : 'Duyệt',
        'thoi_diem'=>$phieu['Ngay_Duyet'],'ma_nv'=>$phieu['Ma_NV_Duyet']];
    if ($phieu['Ngay_Nhan'] !== null) $lichSu[] = ['loai'=>'Nhận hàng thực tế','thoi_diem'=>$phieu['Ngay_Nhan'],'ma_nv'=>$phieu['Ma_NV_Nhan']];
    return $phieu + ['items'=>docDongTraHang($pdo, $phieu['Ma_TH']), 'don_goc'=>$don,
        'thanh_toan'=>docTaiChinhTraHang($pdo, $don['Ma_DH']), 'tai_chinh'=>dieuKienTaiChinhDon($pdo, $don),
        'lich_su'=>$lichSu, 'quyen'=>[
            'rut'=>$nguoiDung['Ma_VT'] === 'VT01' && $choDuyet,
            'tai_minh_chung'=>$nguoiDung['Ma_VT'] === 'VT01' && $choDuyet,
            'duyet'=>in_array($nguoiDung['Ma_VT'], ['VT05','VT06'], true) && $choDuyet,
            'tu_choi'=>in_array($nguoiDung['Ma_VT'], ['VT05','VT06'], true) && $choDuyet,
            'nhan'=>in_array($nguoiDung['Ma_VT'],['VT04','VT05','VT06'],true) && $phieu['Trang_Thai']==='Đã Duyệt',
            'ghi_hoan'=>in_array($nguoiDung['Ma_VT'],['VT05','VT06'],true) && $phieu['Trang_Thai']==='Đã Nhận Hàng',
        ], 'xu_ly_hang'=>['trang_thai'=>$phieu['Trang_Thai'],'ly_do'=>'Nhận đủ toàn đơn và nhập lại hàng đủ điều kiện.'],
        'xu_ly_tien'=>['trang_thai'=>$phieu['Trang_Thai'],'ly_do'=>'Chỉ xác nhận chi hoàn demo theo giao dịch gốc.'],
        'chinh_sach_hang_mo'=>'Chỉ nhập lại số lượng còn đủ điều kiện bán. Hàng hỏng, hết hạn hoặc đã sử dụng không đủ điều kiện bán phải ghi nhận thực tế và ghi chú kiểm tra.'];
}

function docTraHangTrongPhamVi(PDO $pdo, string $maTH, array $nguoiDung): array
{
    return timYeuCauTraHang($pdo, $maTH, $nguoiDung) ?? throw new LoiXacThuc('Không tìm thấy yêu cầu trong phạm vi được phép.', 404);
}

function taoYeuCauTraHang(array $khach, string $maDH, array $body): array
{
    $lyDo = docLyDoHuyDon($body);
    $pdo = database();
    batDauGiaoDichDonHang($pdo);
    try {
        khoaKhachMuaHang($khach);
        $don = docDonTraHang($pdo, $maDH, $khach['Ma_KH'], true)
            ?? throw new LoiXacThuc('Không tìm thấy đơn hàng.', 404);
        $ketQua = ghiYeuCauTraHangDaKhoa($pdo, $don, $khach, $lyDo);
        $pdo->commit();
        return $ketQua;
    } catch (Throwable $loi) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        nemLoiGiaoDichDonHang($loi);
    }
}

/** Caller đã khóa đơn gốc, kiểm chủ hoặc chi nhánh và sở hữu transaction. */
function ghiYeuCauTraHangDaKhoa(PDO $pdo, array $don, array $nguoiDung, string $lyDo): array
{
    $maDH = $don['Ma_DH'];
    if ($don['Trang_Thai'] !== 'Hoàn Thành') throw new LoiXacThuc('Chỉ nhận yêu cầu trả toàn bộ đơn đã hoàn thành.', 409);
    $cacPhieu = cacYeuCauCuaDon($pdo, $maDH, true);
    $moc = docMocNhanVaHanTra($pdo, $maDH);
    foreach ($cacPhieu as $phieu) {
        if ($phieu['Trang_Thai'] === 'Chờ Duyệt' && $phieu['Ly_Do'] === $lyDo && !traHangDaPhatSinh($pdo, $phieu['Ma_TH'])
            && (bool) $moc['Moc_Hop_Le'] && donDaXuatDuHang($pdo,$don)
            && $phieu['Ngay_Tao'] >= $don['Ngay_Hoan_Thanh'] && $phieu['Ngay_Tao'] <= $moc['Han_Tra_Hang']
            && traHangDuToanDon($pdo, $phieu['Ma_TH'], $maDH)) {
            return duLieuChiTietTraHang($pdo, docTraHangTrongPhamVi($pdo, $phieu['Ma_TH'], $nguoiDung), $nguoiDung) + ['co_lap_lai'=>true];
        }
    }
    $dieuKien = dieuKienYeuCauTraHang($pdo, $don);
    if (!$dieuKien['du_dieu_kien']) throw new LoiXacThuc($dieuKien['ly_do'], 409);
    $maTH = ghiYeuCauTraToanDon($pdo, $maDH, $lyDo);
    return duLieuChiTietTraHang($pdo, docTraHangTrongPhamVi($pdo, $maTH, $nguoiDung), $nguoiDung) + ['co_lap_lai'=>false];
}

function xuLyTraHangKhachLe(string $hanhDong, array $query, array $body): array
{
    $actor = yeuCauVaiTroNhanVien(['VT02','VT05','VT06']);
    $theoPhieu = array_key_exists('ma_phieu', $query);
    if ($theoPhieu === array_key_exists('id', $query)) throw new LoiXacThuc('Cần một mã đơn hoặc mã phiếu bán hàng.', 400);
    $ma = docMaDanhMucHoacSanPham($query[$theoPhieu ? 'ma_phieu' : 'id'], $theoPhieu ? 'ma_phieu' : 'id');
    $tao = $hanhDong === 'van-hanh-yeu-cau-tra-hang-khach-le';
    if ($tao) {
        if (array_diff(array_keys($body), ['reason','xac_nhan_chung_tu']) || ($body['xac_nhan_chung_tu'] ?? null) !== true) {
            throw new LoiXacThuc('Cần xác nhận đã kiểm tra chứng từ gốc.', 400);
        }
        $lyDo = docLyDoHuyDon(['reason'=>$body['reason'] ?? null]);
    }
    $pdo = database();
    if ($tao) {
        batDauGiaoDichDonHang($pdo);
    } else {
        $pdo->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
        $pdo->beginTransaction();
    }
    try {
        if ($tao) {
            $actor = timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true)
                ?? throw new LoiXacThuc('Phiên đã hết hạn.', 401);
        }
        if (!in_array($actor['Ma_VT'], ['VT02','VT05','VT06'], true) || empty($actor['Ma_NV'])
            || ($actor['Ma_VT'] !== 'VT06' && empty($actor['Ma_CN']))) throw new LoiXacThuc('Không có quyền.', 403);
        $maDH = timDonTraHangKhachLe($pdo, $actor, $ma, $theoPhieu);
        if ($tao) {
            $don = docDonTraHang($pdo, $maDH, null, true);
            if (!$don || $don['Kenh_Ban'] !== 'POS' || $don['Ma_KH'] !== null
                || ($actor['Ma_VT'] !== 'VT06' && $actor['Ma_CN'] !== $don['Ma_CN'])) {
                throw new LoiXacThuc('Không tìm thấy đơn POS khách lẻ trong phạm vi.', 404);
            }
        }
        $don = docDonPhieuBanHang($pdo, $maDH, $actor);
        $bill = duLieuPhieuBanHang($pdo, $don, $tao);
        if ($tao) {
            if (!$bill['dieu_kien']['cho_phep']) throw new LoiXacThuc($bill['dieu_kien']['ly_do'], 409);
            $ketQua = ghiYeuCauTraHangDaKhoa($pdo, $don, $actor, $lyDo);
        } else {
            $dieuKien = dieuKienYeuCauTraHang($pdo, $don);
            if (!$bill['dieu_kien']['cho_phep']) {
                $dieuKien = array_replace($dieuKien, ['du_dieu_kien'=>false,'trang_thai'=>$bill['dieu_kien']['trang_thai'],'ly_do'=>$bill['dieu_kien']['ly_do']]);
            }
            $ketQua = ['Ma_DH'=>$maDH,'dieu_kien'=>$dieuKien,'phieu_ban_hang'=>$bill,'yeu_cau'=>cacYeuCauCuaDon($pdo,$maDH)];
        }
        $pdo->commit();
        return $ketQua;
    } catch (Throwable $loi) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        nemLoiGiaoDichDonHang($loi);
    }
}

function xetYeuCauTraHang(array $nguoiDung, string $maTH, string $hanhDong, array $body): array
{
    $lyDo = $hanhDong === 'tu-choi-tra-hang' ? docLyDoHuyDon($body) : null;
    if ($lyDo === null && $body !== []) throw new LoiXacThuc('Thao tác này không nhận trường dữ liệu.', 400);
    $pdo = database();
    batDauGiaoDichDonHang($pdo);
    try {
        $nguoiDung = timTaiKhoanTheoMa($nguoiDung['Ma_TK'], $_SESSION['credential_stamp'], true)
            ?? throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
        $phieu = docTraHangTrongPhamVi($pdo, $maTH, $nguoiDung);
        $don = docDonTraHang($pdo, $phieu['Ma_DH'], null, true);
        $phieuDaKhoa = khoaYeuCauTraHang($pdo, $maTH);
        if ($phieuDaKhoa['Ma_DH'] !== $don['Ma_DH']) throw new LoiXacThuc('Yêu cầu đã thay đổi, tải lại dữ liệu.', 409);
        $phieu = $phieuDaKhoa + ['Ma_CN'=>$don['Ma_CN']];
        $trangThai = match ($hanhDong) { 'rut-tra-hang'=>'Đã Hủy', 'tu-choi-tra-hang'=>'Từ Chối', default=>'Đã Duyệt' };
        if (traHangDaPhatSinh($pdo, $maTH)) throw new LoiXacThuc('Đã có nhận hàng/biến động/tài chính, không rút hoặc xét lại.', 409);
        if ($phieu['Trang_Thai'] === $trangThai && ($lyDo === null || $lyDo === $phieu['Ly_Do_Tu_Choi'])) {
            $ketQua = duLieuChiTietTraHang($pdo, $phieu, $nguoiDung) + ['co_lap_lai'=>true];
        } else {
            if ($phieu['Trang_Thai'] !== 'Chờ Duyệt') throw new LoiXacThuc('Chỉ xử lý yêu cầu Chờ Duyệt. Rút sau duyệt đang BLOCKED hợp đồng transition.', 409);
            if ($hanhDong === 'duyet-tra-hang') {
                $moc = docMocNhanVaHanTra($pdo, $don['Ma_DH']);
                if ($don['Trang_Thai'] !== 'Hoàn Thành' || !(bool) $moc['Moc_Hop_Le'] || !donDaXuatDuHang($pdo, $don)
                    || $phieu['Ngay_Tao'] < $don['Ngay_Hoan_Thanh'] || $phieu['Ngay_Tao'] > $moc['Han_Tra_Hang']
                    || !traHangDuToanDon($pdo, $maTH, $don['Ma_DH'])) {
                    throw new LoiXacThuc('Yêu cầu chưa đủ bằng chứng mốc nhận, thời hạn hoặc không bao gồm toàn bộ đơn.', 409);
                }
                $dangXuLy = array_filter(cacYeuCauCuaDon($pdo, $don['Ma_DH'], true), static fn(array $x): bool => !in_array($x['Trang_Thai'], ['Từ Chối','Đã Hủy'], true));
                if (count($dangXuLy) !== 1) throw new LoiXacThuc('Đơn có nhiều yêu cầu chưa kết thúc, cần đối soát trước duyệt.', 409);
            }
            ghiKetQuaXetTraHang($pdo, $maTH, $trangThai, $nguoiDung['Ma_NV'] ?? null, $lyDo);
            $ketQua = duLieuChiTietTraHang($pdo, docTraHangTrongPhamVi($pdo, $maTH, $nguoiDung), $nguoiDung) + ['co_lap_lai'=>false];
        }
        $pdo->commit();
        return $ketQua;
    } catch (Throwable $loi) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        nemLoiGiaoDichDonHang($loi);
    }
}

function xuLyTraHang(string $hanhDong, array $query, array $body): array
{
    if (in_array($hanhDong, ['van-hanh-tra-cuu-tra-hang-khach-le','van-hanh-yeu-cau-tra-hang-khach-le'], true)) {
        return xuLyTraHangKhachLe($hanhDong, $query, $body);
    }
    $noiBo = str_starts_with($hanhDong, 'van-hanh-') || in_array($hanhDong,
        ['duyet-tra-hang','tu-choi-tra-hang','nhan-tra-hang','ghi-nhan-hoan-tien','xac-nhan-hoan-tien','hoan-tat-tra-hang'], true);
    $nguoiDung = $noiBo ? yeuCauVaiTroNhanVien(in_array($hanhDong, ['duyet-tra-hang','tu-choi-tra-hang','ghi-nhan-hoan-tien','xac-nhan-hoan-tien','hoan-tat-tra-hang'], true)
        ? ['VT05','VT06'] : ['VT04','VT05','VT06']) : danhTinhKhachMuaHang();
    if ($noiBo && $nguoiDung['Ma_VT'] !== 'VT06' && empty($nguoiDung['Ma_CN'])) throw new LoiXacThuc('Nhân viên chưa có chi nhánh.', 403);
    $pdo = database();
    if (in_array($hanhDong, ['danh-sach-tra-hang','van-hanh-danh-sach-tra-hang'], true)) {
        $trang = $query['page'] ?? '1';
        $tuKhoa = $query['q'] ?? '';
        $trangThai = $query['status'] ?? '';
        if (!is_string($trang) || !preg_match('/\A[1-9][0-9]{0,3}\z/', $trang) || !is_string($tuKhoa) || mb_strlen($tuKhoa)>100
            || !is_string($trangThai) || ($trangThai !== '' && !in_array($trangThai, TRANG_THAI_TRA_HANG, true))) throw new LoiXacThuc('Bộ lọc không hợp lệ.', 400);
        return danhSachYeuCauTraHang($pdo, $nguoiDung, ['page'=>(int)$trang,'tu_khoa'=>trim($tuKhoa),'trang_thai'=>$trangThai]);
    }
    $ma = docMaDanhMucHoacSanPham($query['id'] ?? null, 'id');
    if ($hanhDong === 'yeu-cau-tra-hang') return taoYeuCauTraHang($nguoiDung, $ma, $body);
    if ($hanhDong === 'dieu-kien-tra-hang') {
        $don = docDonTraHang($pdo, $ma, $nguoiDung['Ma_KH'], false) ?? throw new LoiXacThuc('Không tìm thấy đơn.',404);
        return dieuKienYeuCauTraHang($pdo, $don) + ['yeu_cau'=>cacYeuCauCuaDon($pdo, $ma)];
    }
    if (in_array($hanhDong, ['chi-tiet-tra-hang','van-hanh-chi-tiet-tra-hang'], true)) return duLieuChiTietTraHang($pdo, docTraHangTrongPhamVi($pdo,$ma,$nguoiDung), $nguoiDung);
    if (in_array($hanhDong, ['rut-tra-hang','duyet-tra-hang','tu-choi-tra-hang'], true)) return xetYeuCauTraHang($nguoiDung, $ma, $hanhDong, $body);
    if ($hanhDong === 'nhan-tra-hang' || $hanhDong === 'ghi-nhan-hoan-tien') return xuLyNhanVaHoanTra($nguoiDung,$ma,$hanhDong,$body);
    if ($hanhDong === 'xac-nhan-hoan-tien' || $hanhDong === 'hoan-tat-tra-hang') {
        if ($body !== []) throw new LoiXacThuc('Body phải rỗng.',400);
        $phieu=docTraHangTrongPhamVi($pdo,$ma,$nguoiDung);
        $lenh=$pdo->prepare("SELECT Ma_TT FROM Thanh_Toan WHERE Ma_TH=? AND Loai_GD='Hoàn Tiền'");$lenh->execute([$ma]);$ids=$lenh->fetchAll(PDO::FETCH_COLUMN);
        if (!$ids && $phieu['Trang_Thai']==='Hoàn Thành' && $phieu['Tong_Tien_Hoan']==='0.00') return duLieuChiTietTraHang($pdo,$phieu,$nguoiDung);
        if (count($ids)!==1) throw new LoiXacThuc('Chưa xác định được nghĩa vụ hoàn.',409);
        if ($hanhDong==='hoan-tat-tra-hang' && $phieu['Trang_Thai']!=='Hoàn Thành') throw new LoiXacThuc('Chưa xử lý đủ nghĩa vụ hoàn.',409);
        xacNhanHoanDemo($pdo,$nguoiDung,$ids[0]);
        return duLieuChiTietTraHang($pdo,docTraHangTrongPhamVi($pdo,$ma,$nguoiDung),$nguoiDung);
    }
    throw new LoiXacThuc('Không tìm thấy API.',404);
}

function xuLyNhanVaHoanTra(array $actor,string $maTH,string $hanhDong,array $body):array
{
    $pdo=database(); batDauGiaoDichDonHang($pdo);
    try {
        $actor=timTaiKhoanTheoMa($actor['Ma_TK'],$_SESSION['credential_stamp'],true) ?? throw new LoiXacThuc('Phiên đã hết hạn.',401);
        $roles=$hanhDong==='nhan-tra-hang'?['VT04','VT05','VT06']:['VT05','VT06'];
        if (!in_array($actor['Ma_VT'],$roles,true) || empty($actor['Ma_NV']) || ($actor['Ma_VT']!=='VT06' && empty($actor['Ma_CN']))) throw new LoiXacThuc('Không có quyền.',403);
        $phieu=docTraHangTrongPhamVi($pdo,$maTH,$actor);
        $don=docDonTraHang($pdo,$phieu['Ma_DH'],null,true) ?? throw new LoiXacThuc('Không tìm thấy đơn.',404);
        $phieu=khoaYeuCauTraHang($pdo,$maTH)+['Ma_CN'=>$don['Ma_CN']];
        if ($phieu['Ma_DH']!==$don['Ma_DH'] || ($actor['Ma_VT']!=='VT06' && $actor['Ma_CN']!==$don['Ma_CN'])) throw new LoiXacThuc('Phiếu ngoài phạm vi.',403);
        if ($don['Trang_Thai']!=='Hoàn Thành' || !donDaXuatDuHang($pdo,$don) || !traHangDuToanDon($pdo,$maTH,$don['Ma_DH'])) throw new LoiXacThuc('Đơn hoặc phiếu trả không đủ căn cứ.',409);
        if ($hanhDong==='nhan-tra-hang') {
            if (array_keys($body)!==['items'] || !is_array($body['items']) || !array_is_list($body['items'])) throw new LoiXacThuc('Cần danh sách dòng thực nhận.',400);
            $rows=docDongTraHang($pdo,$maTH); $byId=array_column($rows,null,'Ma_CT_DH'); $seen=[];
            if (count($body['items'])!==count($rows)) throw new LoiXacThuc('Phải nhận đủ toàn bộ đơn.',409);
            $replay=in_array($phieu['Trang_Thai'],['Đã Nhận Hàng','Hoàn Thành'],true);
            if (!$replay && ($phieu['Trang_Thai']!=='Đã Duyệt' || traHangDaPhatSinh($pdo,$maTH))) throw new LoiXacThuc('Phiếu chưa đủ điều kiện nhận.',409);
            foreach ($body['items'] as $row) {
                if (!is_array($row) || array_diff(array_keys($row),['ma_ct_dh','sl_thuc_nhan','sl_nhap_lai','ghi_chu_kiem_tra'])) throw new LoiXacThuc('Dòng nhận không hợp lệ.',400);
                $id=$row['ma_ct_dh'] ?? null; $nhan=$row['sl_thuc_nhan'] ?? null; $nhap=$row['sl_nhap_lai'] ?? null; $note=$row['ghi_chu_kiem_tra'] ?? null;
                if ((!is_string($id)&&!is_int($id)) || !isset($byId[$id]) || isset($seen[$id]) || !is_int($nhan) || !is_int($nhap) || $nhap<0 || $nhap>$nhan || !is_string($note) || trim($note)==='' || mb_strlen($note)>1000) throw new LoiXacThuc('Dòng nhận hoặc ghi chú không hợp lệ.',400);
                $seen[$id]=true; $goc=$byId[$id];
                if ($nhan!==(int)$goc['SL_Yeu_Cau']) throw new LoiXacThuc('Khách chưa giao đủ toàn bộ đơn.',409);
                if ($replay) {
                    if ($nhan!==(int)$goc['SL_Thuc_Nhan'] || $nhap!==(int)$goc['SL_Nhap_Lai'] || $note!==$goc['Ghi_Chu_Kiem_Tra']) throw new LoiXacThuc('Phiếu đã nhận với dữ liệu khác.',409);
                } else $pdo->prepare('UPDATE CT_Tra_Hang SET SL_Thuc_Nhan=?,SL_Nhap_Lai=?,Ghi_Chu_Kiem_Tra=? WHERE Ma_TH=? AND Ma_CT_DH=?')->execute([$nhan,$nhap,$note,$maTH,$id]);
            }
            if (!$replay) {
                khoBanHangTonKho($don['Ma_CN'],$pdo);
                $lenh=$pdo->prepare('CALL sp_xac_nhan_tra_hang(?,?)');$lenh->execute([$maTH,$actor['Ma_NV']]);$lenh->closeCursor();
            }
        } else {
            if (array_keys($body)!==['loi_cua_hang'] || !is_bool($body['loi_cua_hang'])) throw new LoiXacThuc('Cần xác nhận lỗi thuộc cửa hàng.',400);
            ghiNghiaVuHoanTra($pdo,$don,$phieu,$body['loi_cua_hang']);
        }
        $ketQua=duLieuChiTietTraHang($pdo,docTraHangTrongPhamVi($pdo,$maTH,$actor),$actor);
        $pdo->commit(); return $ketQua;
    } catch(Throwable $e) {if($pdo->inTransaction())$pdo->rollBack();nemLoiGiaoDichDonHang($e);}
}

function ghiNghiaVuHoanTra(PDO $pdo,array $don,array $phieu,bool $loiCuaHang):void
{
    if (!in_array($phieu['Trang_Thai'],['Đã Nhận Hàng','Hoàn Thành'],true)) throw new LoiXacThuc('Chưa nhận đủ hàng.',409);
    docGiaoDichCuaDon($pdo,$don['Ma_DH'],true);
    $gd=docTaiChinhPhieuBanHang($pdo,$don['Ma_DH']);
    $thu=array_values(array_filter($gd,static fn($x)=>$x['Loai_GD']==='Thanh Toán' && $x['Trang_Thai']==='Thành Công' && (bool)$x['Co_Moc_Xac_Nhan']));
    if (count($thu)!==1 || $thu[0]['So_Tien']!==$don['Tong_Tien'] || $thu[0]['Phuong_Thuc_TT']!==$don['Phuong_Thuc_TT'] || !in_array($thu[0]['Cong_Thanh_Toan'],['PAWNEST_DEMO','POS_CASH','POS_TRANSFER'],true)) throw new LoiXacThuc('Chưa có khoản thu gốc đủ căn cứ.',409);
    $thu=$thu[0];
    if ($thu['Cong_Thanh_Toan']==='PAWNEST_DEMO' && !moiTruongDemo()) throw new LoiXacThuc('Chỉ xử lý dữ liệu demo trong môi trường demo.',409);
    $hang=docTienDonHang($don['Tien_Hang'])-docTienDonHang($don['Giam_Tien_Hang']);
    $phi=$loiCuaHang ? docTienDonHang($don['Phi_Giao'])-docTienDonHang($don['Giam_Phi_Giao']) : 0;
    $key=hash('sha256','hoan-tra:'.$phieu['Ma_TH']);
    foreach($gd as $row) {
        if ($row['Loai_GD']!=='Hoàn Tiền') continue;
        if ($row['Request_Key']===$key && $row['Ma_TH']===$phieu['Ma_TH'] && $row['So_Tien']===tienDonHangTuSoNguyen($hang+$phi)) return;
        throw new LoiXacThuc('Đơn có nghĩa vụ hoàn khác cần đối soát riêng.',409);
    }
    if ($phieu['Trang_Thai']==='Hoàn Thành') {if ($hang+$phi===0) return; throw new LoiXacThuc('Phiếu đã hoàn thành.',409);}
    if ($hang+$phi>docTienDonHang($thu['So_Tien'])) throw new LoiXacThuc('Nghĩa vụ vượt tiền đã thu.',409);
    $rows=docDongTraHang($pdo,$phieu['Ma_TH']); $sum=0; $sumGiam=0; $gross=docTienDonHang($don['Tien_Hang']);
    foreach($rows as $r) {
        $sum+=docTienDonHang($r['Don_Gia_Khi_Dat'])*(int)$r['So_Luong'];
        $sumGiam+=docTienDonHang($r['Tien_Giam_Phan_Bo']);
    }
    if ($sum!==$gross) throw new LoiXacThuc('Snapshot tiền hàng không khớp.',409);
    $luyKe=0; $daChia=0;
    foreach($rows as $r) {
        $giaDong=docTienDonHang($r['Don_Gia_Khi_Dat'])*(int)$r['So_Luong'];
        $luyKe+=$giaDong;
        if ($sumGiam===docTienDonHang($don['Giam_Tien_Hang'])) {
            $phan=$daChia+$giaDong-docTienDonHang($r['Tien_Giam_Phan_Bo']);
        } else {
            $lenh=$pdo->prepare('SELECT (CAST(? AS DECIMAL(30,0))*CAST(? AS DECIMAL(30,0))) DIV NULLIF(?,0)');
            $lenh->execute([$luyKe,$hang,$gross]);$phan=$gross===0?0:(int)$lenh->fetchColumn();
        }
        $pdo->prepare('UPDATE CT_Tra_Hang SET Tien_Hoan=? WHERE Ma_TH=? AND Ma_CT_DH=?')->execute([tienDonHangTuSoNguyen($phan-$daChia),$phieu['Ma_TH'],$r['Ma_CT_DH']]);$daChia=$phan;
    }
    $pdo->prepare('UPDATE Tra_Hang SET Tien_Hoan_Hang=?,Tien_Hoan_Phi_Giao=? WHERE Ma_TH=?')->execute([tienDonHangTuSoNguyen($hang),tienDonHangTuSoNguyen($phi),$phieu['Ma_TH']]);
    if ($hang+$phi===0) {$pdo->prepare("UPDATE Tra_Hang SET Trang_Thai='Hoàn Thành' WHERE Ma_TH=?")->execute([$phieu['Ma_TH']]);return;}
    $pdo->prepare("INSERT INTO Thanh_Toan(Ma_TT,Ma_DH,Loai_GD,Phuong_Thuc_TT,So_Tien,Ma_TT_Goc,Ma_TH,Trang_Thai,Request_Key,Ghi_Chu) VALUES (?,?,'Hoàn Tiền',?,?,?,?,'Cần Hoàn Tiền',?,?)")
        ->execute([capMaDinhDanh($pdo,'TT'),$don['Ma_DH'],$thu['Phuong_Thuc_TT'],tienDonHangTuSoNguyen($hang+$phi),$thu['Ma_TT'],$phieu['Ma_TH'],$key,json_encode(['muc_dich'=>'tra-hang','loi_cua_hang'=>$loiCuaHang],JSON_THROW_ON_ERROR)]);
}
