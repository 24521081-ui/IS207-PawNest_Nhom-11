<?php
declare(strict_types=1);
require_once __DIR__ . '/DatDonHangController.php';

function xuLyThanhToanDemo(PDO $pdo, string $maDH, ?array $actor, bool $xacNhan = false, bool $khachTuXacNhan = false): array
{
    if ($khachTuXacNhan && !choPhepThanhToanDemo()) {
        throw new LoiXacThuc('Thanh toán trực tuyến hiện chưa khả dụng.', 403);
    }
    $don = docDonMuaHang($pdo, 'Ma_DH', $maDH, null, false)
        ?? throw new LoiXacThuc('Không tìm thấy đơn.', 404);
    if (!duLieuDemoChoPhep($don['Ma_KH'])) throw new LoiXacThuc('Giao dịch chưa được cấu hình hoặc cần đối soát riêng.',409);
    if ($actor !== null) {
        if ($actor['Ma_VT'] === 'VT01') {
            if ($actor['Ma_KH'] !== $don['Ma_KH'] || ($xacNhan && !$khachTuXacNhan)) throw new LoiXacThuc('Không có quyền xác nhận.',403);
        } elseif ($khachTuXacNhan || !in_array($actor['Ma_VT'], ['VT02','VT05','VT06'],true) || empty($actor['Ma_NV'])) {
            throw new LoiXacThuc('Không có quyền xác nhận thanh toán.',403);
        }
    } elseif ($xacNhan || PHP_SAPI !== 'cli') throw new LoiXacThuc('Không có quyền.',403);
    batDauGiaoDichDonHang($pdo);
    try {
        if ($actor !== null) {
            $actor = timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true)
                ?? throw new LoiXacThuc('Vui lòng đăng nhập lại.',401);
        }
        $pdo->prepare('SELECT Ma_KH FROM Khach_Hang WHERE Ma_KH=? FOR UPDATE')->execute([$don['Ma_KH']]);
        $don = docDonMuaHang($pdo, 'Ma_DH', $maDH, null, true) ?? throw new LoiXacThuc('Không tìm thấy đơn.',404);
        if ($actor !== null && $actor['Ma_VT'] === 'VT01') {
            if ($actor['Ma_KH'] !== $don['Ma_KH'] || ($xacNhan && (!$khachTuXacNhan || !choPhepThanhToanDemo()))) throw new LoiXacThuc('Không có quyền.',403);
            if ($khachTuXacNhan && $don['Phuong_Thuc_TT'] !== 'Trực Tuyến') {
                throw new LoiXacThuc('Chỉ hỗ trợ xác nhận thanh toán chuyển khoản QR.', 409);
            }
        } elseif ($actor !== null) {
            if ($khachTuXacNhan || !in_array($actor['Ma_VT'], ['VT02','VT05','VT06'],true) || empty($actor['Ma_NV'])) throw new LoiXacThuc('Không có quyền.',403);
            if ($actor['Ma_VT'] !== 'VT06') docDonVanHanh($pdo, $maDH, $actor, true);
        }
        $thu = docYeuCauDemo($pdo,$maDH,true) ?? throw new LoiXacThuc('Không tìm thấy yêu cầu thanh toán hợp lệ.',409);
        $meta = json_decode($thu['Ghi_Chu'] ?? '',true);
        $cacKhoanThu = array_filter(docGiaoDichCuaDon($pdo,$maDH,true), static fn(array $gd): bool => $gd['Loai_GD'] !== 'Hoàn Tiền');
        if (!duLieuDemoChoPhep($don['Ma_KH']) || ($meta['demo'] ?? false) !== true || $thu['So_Tien'] !== $don['Tong_Tien']
            || $thu['Phuong_Thuc_TT'] !== $don['Phuong_Thuc_TT'] || $thu['Ma_Tham_Chieu_GD'] !== $maDH
            || count($cacKhoanThu) !== 1) throw new LoiXacThuc('Dữ liệu giao dịch không hợp lệ.',409);
        $lenh = $pdo->prepare('SELECT UNIX_TIMESTAMP(Han_Thanh_Toan) AS Han, Han_Thanh_Toan<=NOW() AS Het_Han FROM Don_Hang WHERE Ma_DH=?');
        $lenh->execute([$maDH]); $han = $lenh->fetch();
        if ($don['Phuong_Thuc_TT'] === 'Trực Tuyến' && $han['Han'] === null) throw new LoiXacThuc('Thiếu hạn giữ hàng.',409);
        $daHetHanKhiXacNhan = false;
        if ($don['Phuong_Thuc_TT'] === 'COD') {
            if ($xacNhan && $thu['Trang_Thai'] !== 'Thành Công') {
                $duDieuKien = ($don['Trang_Thai'] === 'Đang Giao' && donDaXuatDuHang($pdo,$don))
                    || ($don['Ma_PTG'] === 'PTG03' && $don['Trang_Thai'] === 'Đang Chuẩn Bị' && donConGiuDuTon($pdo,$don));
                if (!$duDieuKien || $thu['Trang_Thai'] !== 'Chờ Xác Nhận') throw new LoiXacThuc('Đơn COD chưa đủ điều kiện xác nhận thu tiền.',409);
                $meta['da_nhan']=soTienThanhToanVND($thu['So_Tien']); $meta['lien_ket']=$maDH;
                $pdo->prepare("UPDATE Thanh_Toan SET Trang_Thai='Thành Công',Thoi_Diem_TT=NOW(),Ma_NV_Duyet=?,Ghi_Chu=? WHERE Ma_TT=?")
                    ->execute([$actor['Ma_NV'] ?? null,json_encode($meta,JSON_THROW_ON_ERROR),$thu['Ma_TT']]);
                $thu['Trang_Thai']='Thành Công';
            }
        } elseif ($don['Trang_Thai'] === 'Chờ Thanh Toán' && $thu['Trang_Thai'] === 'Chờ Xác Nhận') {
            if ($han['Het_Han']) {
                if (donHangDaXuatKho($pdo,$maDH)) throw new LoiXacThuc('Đơn đã xuất kho.',409);
                goiXuLyTonDonHang($pdo,$maDH,true,$actor['Ma_NV'] ?? null);
                $pdo->prepare("UPDATE Thanh_Toan SET Trang_Thai='Hết Hạn' WHERE Ma_TT=?")->execute([$thu['Ma_TT']]);
                $pdo->prepare("UPDATE Don_Hang SET Ly_Do_Huy='Hết hạn thanh toán trực tuyến' WHERE Ma_DH=?")->execute([$maDH]);
                $thu['Trang_Thai']='Hết Hạn'; $don['Trang_Thai']='Đã Hủy';
                $daHetHanKhiXacNhan = $khachTuXacNhan;
            } elseif ($xacNhan) {
                if (!donConGiuDuTon($pdo,$don)) throw new LoiXacThuc('Đơn không còn đủ giữ tồn.',409);
                $meta['da_nhan']=soTienThanhToanVND($thu['So_Tien']); $meta['lien_ket']=$maDH;
                $pdo->prepare("UPDATE Thanh_Toan SET Trang_Thai='Thành Công',Thoi_Diem_TT=NOW(),Ma_NV_Duyet=?,Ghi_Chu=? WHERE Ma_TT=?")
                    ->execute([$actor['Ma_NV'] ?? null,json_encode($meta,JSON_THROW_ON_ERROR),$thu['Ma_TT']]);
                $pdo->prepare("UPDATE Don_Hang SET Trang_Thai='Chờ Xử Lý' WHERE Ma_DH=?")->execute([$maDH]);
                foreach ($meta['dong'] as [$sku,$phien]) xoaDongGioHang($pdo,$meta['gio'],$sku,$don['Ma_CN'],$phien);
                $thu['Trang_Thai']='Thành Công'; $don['Trang_Thai']='Chờ Xử Lý';
            }
        } elseif ($khachTuXacNhan) {
            $thongBaoTrangThai = $thu['Trang_Thai'] === 'Thành Công'
                ? 'Đơn hàng này đã được thanh toán trước đó.'
                : ($don['Trang_Thai'] === 'Đã Hủy' || $thu['Trang_Thai'] === 'Hết Hạn'
                    ? 'Đơn hàng đã hủy hoặc đã hết hạn thanh toán.'
                    : 'Đơn hàng không còn ở trạng thái chờ thanh toán.');
            throw new LoiXacThuc($thongBaoTrangThai, 409);
        } elseif ($xacNhan && $thu['Trang_Thai'] !== 'Thành Công') throw new LoiXacThuc('Yêu cầu đã kết thúc.',409);
        $lenh = $pdo->prepare("SELECT COUNT(*) FROM Thanh_Toan WHERE Ma_DH=? AND Loai_GD='Hoàn Tiền' AND Trang_Thai='Cần Hoàn Tiền'");
        $lenh->execute([$maDH]);
        $canHoan = (int) $lenh->fetchColumn() > 0;
        $pdo->commit();
        if ($daHetHanKhiXacNhan) {
            throw new LoiXacThuc('Đơn hàng đã quá thời hạn thanh toán 15 phút và đã được hủy tự động.', 409);
        }
        return ['Ma_DH'=>$maDH,'Trang_Thai_Don'=>$don['Trang_Thai'],'Trang_Thai'=>$thu['Trang_Thai'],'So_Tien'=>$thu['So_Tien'],
            'Da_Nhan'=>$meta['da_nhan'] ?? 0,'Can_Hoan_Tien'=>$canHoan,'Han_Thanh_Toan'=>(int)$han['Han'],
            'demo'=>true,'cho_phep_tu_xac_nhan'=>choPhepThanhToanDemo(),
            'qr'=>$don['Phuong_Thuc_TT']==='Trực Tuyến' && $thu['Trang_Thai']==='Chờ Xác Nhận' ? taoQrDemo($maDH) : null,'url'=>null];
    } catch (Throwable $loi) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        nemLoiGiaoDichDonHang($loi);
    }
}

/** Xác nhận nghĩa vụ hoàn đã tồn tại, chỉ đối với khoản thu mô phỏng. */
function xacNhanHoanDemo(PDO $pdo,array $actor,string $maTT):array
{
    if (!moiTruongDemo()) throw new LoiXacThuc('Chưa thể xác nhận hoàn tiền trên môi trường hiện tại.',409);
    batDauGiaoDichDonHang($pdo);
    try {
        $actor=timTaiKhoanTheoMa($actor['Ma_TK'],$_SESSION['credential_stamp'],true) ?? throw new LoiXacThuc('Phiên hết hạn.',401);
        if (!in_array($actor['Ma_VT'],['VT05','VT06'],true) || empty($actor['Ma_NV'])) throw new LoiXacThuc('Không có quyền.',403);
        $lenh=$pdo->prepare("SELECT Ma_DH,Ma_TH FROM Thanh_Toan WHERE Ma_TT=? AND Loai_GD='Hoàn Tiền'");$lenh->execute([$maTT]);$ref=$lenh->fetch() ?? null;
        if (!$ref) throw new LoiXacThuc('Không tìm thấy giao dịch hoàn.',404);
        $lenh=$pdo->prepare('SELECT * FROM Don_Hang WHERE Ma_DH=? FOR UPDATE');$lenh->execute([$ref['Ma_DH']]);$don=$lenh->fetch();
        if (!$don || ($actor['Ma_VT']!=='VT06' && $actor['Ma_CN']!==$don['Ma_CN'])) throw new LoiXacThuc('Chi nhánh ngoài quyền.',403);
        if ($don['Ma_KH']!==null && !duLieuDemoChoPhep($don['Ma_KH'])) throw new LoiXacThuc('Thông tin khách hàng không hợp lệ.',409);
        $phieu=null;
        if ($ref['Ma_TH']!==null) {
            $lenh=$pdo->prepare('SELECT * FROM Tra_Hang WHERE Ma_TH=? AND Ma_DH=? FOR UPDATE');$lenh->execute([$ref['Ma_TH'],$don['Ma_DH']]);$phieu=$lenh->fetch();
            if (!$phieu || !in_array($phieu['Trang_Thai'],['Đã Nhận Hàng','Hoàn Thành'],true)) throw new LoiXacThuc('Phiếu chưa nhận hàng.',409);
        } elseif ($don['Trang_Thai']!=='Đã Hủy') throw new LoiXacThuc('Chỉ hoàn đơn đã hủy hoặc đã nhận trả.',409);
        $lenh=$pdo->prepare('SELECT * FROM Thanh_Toan WHERE Ma_DH=? ORDER BY Ma_TT FOR UPDATE');$lenh->execute([$don['Ma_DH']]);$rows=array_column($lenh->fetchAll(),null,'Ma_TT');$hoan=$rows[$maTT] ?? null;$goc=$rows[$hoan['Ma_TT_Goc'] ?? ''] ?? null;
        if (!$hoan || !$goc || $goc['Cong_Thanh_Toan']!=='PAWNEST_DEMO' || $goc['Trang_Thai']!=='Thành Công' || $goc['Loai_GD']!=='Thanh Toán' || $goc['Thoi_Diem_TT']===null || $goc['So_Tien']!==$don['Tong_Tien'] || $hoan['Phuong_Thuc_TT']!==$goc['Phuong_Thuc_TT'] || !in_array($hoan['Trang_Thai'],['Cần Hoàn Tiền','Đã Hoàn Tiền'],true)) throw new LoiXacThuc('Khoản thu hoặc hoàn tiền không đủ căn cứ xác nhận.',409);
        $meta=json_decode($hoan['Ghi_Chu'] ?? '',true);
        if ($phieu) {
            if ($hoan['So_Tien']!==$phieu['Tong_Tien_Hoan'] || $hoan['Request_Key']!==hash('sha256','hoan-tra:'.$phieu['Ma_TH'])) throw new LoiXacThuc('Nghĩa vụ hoàn không khớp phiếu.',409);
            if (count(array_filter($rows,static fn($r)=>$r['Ma_TH']===$phieu['Ma_TH'] && $r['Loai_GD']==='Hoàn Tiền'))!==1) throw new LoiXacThuc('Phiếu có nhiều nghĩa vụ hoàn cần đối soát.',409);
        } elseif (($meta['muc_dich'] ?? null)!=='huy-don' || $hoan['Request_Key']!==hash('sha256','yeu-cau-hoan-don:'.$goc['Ma_TT'])) throw new LoiXacThuc('Không có nghĩa vụ hoàn hủy hợp lệ.',409);
        $tong=0;
        foreach($rows as $row) if ($row['Loai_GD']==='Hoàn Tiền' && $row['Ma_TT_Goc']===$goc['Ma_TT'] && in_array($row['Trang_Thai'],['Cần Hoàn Tiền','Đã Hoàn Tiền'],true)) $tong+=docTienDonHang($row['So_Tien']);
        if ($tong>docTienDonHang($goc['So_Tien'])) throw new LoiXacThuc('Nghĩa vụ hoàn vượt khoản thu.',409);
        $lap=$hoan['Trang_Thai']==='Đã Hoàn Tiền';
        if (!$lap) $pdo->prepare("UPDATE Thanh_Toan SET Trang_Thai='Đã Hoàn Tiền',Thoi_Diem_TT=NOW(),Ma_NV_Duyet=? WHERE Ma_TT=?")->execute([$actor['Ma_NV'],$maTT]);
        if ($phieu) $pdo->prepare("UPDATE Tra_Hang SET Trang_Thai='Hoàn Thành' WHERE Ma_TH=? AND Trang_Thai='Đã Nhận Hàng'")->execute([$phieu['Ma_TH']]);
        $pdo->commit(); return ['Ma_TT'=>$maTT,'Trang_Thai'=>'Đã Hoàn Tiền','demo'=>true,'co_lap_lai'=>$lap];
    } catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();nemLoiGiaoDichDonHang($e);}
}
