<?php
declare(strict_types=1);
require_once __DIR__ . '/../Controllers/NhanVienController.php';
require_once __DIR__ . '/../Controllers/KhachHangController.php';
require_once __DIR__ . '/../Controllers/QuanTriSanPhamController.php';

/**
 * Đọc danh sách vận hành sau khi router đã kiểm quyền xem màn.
 * Mọi truy vấn chi nhánh nhận mã từ phiên đăng nhập.
 */
function docDanhSachVanHanh(PDO $db, string $screen, ?string $branch, ?string $staffId, array $query = []): array
{
    if (in_array($screen, ['tai-khoan', 'nhan-vien', 'khach-hang', 'san-pham', 'danh-muc-san-pham'], true)) {
        return docDanhSachQuanLyLuong($screen, $query);
    }
    $dieuKienLoc = $branch === null ? '' : ' WHERE ';
    [$cauSql, $cacCot, $boLoc] = match ($screen) {
        'lich-chi-nhanh' => [
            'SELECT l.Ma_DL id, l.Ngay_Tao created, l.Trang_Thai status,
                    (SELECT COUNT(*) FROM CT_Dat_DV d WHERE d.Ma_DL = l.Ma_DL) grooming,
                    (SELECT COUNT(*) FROM CT_Dat_Phong p WHERE p.Ma_DL = l.Ma_DL) rooms
             FROM Dat_Lich l WHERE l.Ma_CN = ? ORDER BY l.Ngay_Tao DESC, l.Ma_DL',
            ['created'=>'Ngày tạo','grooming'=>'Lượt Grooming','rooms'=>'Lượt lưu trú','status'=>'Trạng thái'], ['status'],
        ],
        'viec-cham-soc' => [
            'SELECT pc.Ma_PC_DV id, d.Ten_DV name, p.Ten_TC pet, ct.Bat_Dau_Du_Kien start, pc.Trang_Thai status
             FROM PC_DV pc JOIN CT_Dat_DV ct ON ct.Ma_CT_DV = pc.Ma_CT_DV
             JOIN Dat_Lich l ON l.Ma_DL = ct.Ma_DL
             JOIN Dich_Vu d ON d.Ma_DV = ct.Ma_DV JOIN Thu_Cung p ON p.Ma_TC = ct.Ma_TC
             WHERE l.Ma_CN = ? AND pc.Ma_NV_Thuc_Hien = ? ORDER BY ct.Bat_Dau_Du_Kien, pc.Ma_PC_DV',
            ['name'=>'Dịch vụ','pet'=>'Thú cưng','start'=>'Bắt đầu dự kiến','status'=>'Trạng thái'], ['status'],
        ],
        'ton-kho' => [
            "SELECT s.Ma_SKU id, p.Ten_SP name, s.Ten_Phan_Loai variant, t.SL_Ton_Thuc_Te actual,
                    t.SL_Giu_Cho reserved, t.SL_Kha_Dung available,
                    CASE WHEN t.SL_Kha_Dung <= 0 THEN 'Hết hàng'
                         WHEN t.SL_Kha_Dung <= t.Dinh_Muc_Ton_Toi_Thieu THEN 'Dưới hoặc bằng định mức'
                         ELSE 'Còn hàng' END status
             FROM Ton_Kho t JOIN Kho k ON k.Ma_Kho = t.Ma_Kho
             JOIN Phien_Ban_SP s ON s.Ma_SKU = t.Ma_SKU JOIN San_Pham p ON p.Ma_SP = s.Ma_SP
             WHERE k.Ma_CN = ? ORDER BY s.Ma_SKU",
            ['name'=>'Sản phẩm','variant'=>'Phân loại','actual'=>'Tồn thực tế','reserved'=>'Đã giữ','available'=>'Khả dụng','status'=>'Tình trạng tồn'], ['status'],
        ],
        'chi-nhanh' => [
            'SELECT c.Ma_CN id, c.Ten_CN name, c.Dia_Chi address, c.SDT phone, c.Trang_Thai status, k.Ten_Kho stock
             FROM Chi_Nhanh c LEFT JOIN Kho k ON k.Ma_CN = c.Ma_CN'
             . ($branch === null ? '' : $dieuKienLoc . 'c.Ma_CN = ?') . ' ORDER BY c.Ma_CN',
            ['name'=>'Chi nhánh','address'=>'Địa chỉ','phone'=>'Điện thoại','stock'=>'Kho liên kết','status'=>'Trạng thái'], ['status'],
        ],
        'sku' => [
            'SELECT s.Ma_SKU id, p.Ten_SP product, s.Ten_Phan_Loai name, s.Gia_Ban price, s.Trang_Thai status
             FROM Phien_Ban_SP s JOIN San_Pham p ON p.Ma_SP = s.Ma_SP ORDER BY s.Ma_SKU',
            ['product'=>'Sản phẩm','name'=>'Phân loại','price'=>'Giá bán','status'=>'Trạng thái'], ['product','status'],
        ],
        'grooming' => [
            "SELECT CONCAT(d.Ma_DV, ' / ', c.Ma_CN) id, d.Ten_DV name, m.Ten_DM_DV category, c.Ten_CN branch,
                    d.Gia_DV price, d.Thoi_Luong_Phut duration, d.Trang_Thai status,
                    IF(dc.Dang_Mo, 'Đang cung cấp', 'Tạm ngừng') offering, d.Mo_Ta note
             FROM Dich_Vu_Chi_Nhanh dc JOIN Dich_Vu d ON d.Ma_DV = dc.Ma_DV
             JOIN Danh_Muc_Dich_Vu m ON m.Ma_DM_DV = d.Ma_DM_DV JOIN Chi_Nhanh c ON c.Ma_CN = dc.Ma_CN"
             . ($branch === null ? '' : $dieuKienLoc . 'dc.Ma_CN = ?') . ' ORDER BY c.Ma_CN, d.Ma_DV',
            ['name'=>'Dịch vụ','category'=>'Danh mục','branch'=>'Chi nhánh','price'=>'Giá','duration'=>'Phút','offering'=>'Cung cấp tại chi nhánh'], ['branch','category','offering'],
        ],
        'phong' => [
            'SELECT p.Ma_Phong id, p.Ten_Phong name, c.Ten_CN branch, l.Ten_Loai_Phong type, p.Khu_Vuc area, p.Trang_Thai status
             FROM Phong p JOIN Chi_Nhanh c ON c.Ma_CN = p.Ma_CN JOIN Loai_Phong l ON l.Ma_Loai_Phong = p.Ma_Loai_Phong'
             . ($branch === null ? '' : $dieuKienLoc . 'p.Ma_CN = ?') . ' ORDER BY p.Ma_Phong',
            ['name'=>'Phòng','branch'=>'Chi nhánh','type'=>'Loại phòng','area'=>'Khu vực','status'=>'Trạng thái'], ['branch','type','status'],
        ],
        'loai-phong' => [
            'SELECT l.Ma_Loai_Phong id, l.Ten_Loai_Phong name, l.Suc_Chua_Toi_Da capacity,
                    l.Can_Nang_Toi_Da_Kg weight, l.Tong_Can_Nang_Toi_Da total
             FROM Loai_Phong l'
             . ($branch === null ? '' : $dieuKienLoc . 'EXISTS (SELECT 1 FROM Phong p WHERE p.Ma_Loai_Phong = l.Ma_Loai_Phong AND p.Ma_CN = ?)')
             . ' ORDER BY l.Ma_Loai_Phong',
            ['name'=>'Loại phòng','capacity'=>'Sức chứa','weight'=>'Kg mỗi bé','total'=>'Tổng kg tối đa'], [],
        ],
        'gia-phong' => [
            "SELECT g.Ma_BG id, g.Ten_Goi name, l.Ten_Loai_Phong type, g.So_Gio hours,
                    g.Don_Gia price, IF(g.Dang_Hoat_Dong, 'Áp dụng', 'Ngừng áp dụng') status
             FROM Bang_Gia_Luu_Tru g JOIN Loai_Phong l ON l.Ma_Loai_Phong = g.Ma_Loai_Phong"
             . ($branch === null ? '' : $dieuKienLoc . 'EXISTS (SELECT 1 FROM Phong p WHERE p.Ma_Loai_Phong = g.Ma_Loai_Phong AND p.Ma_CN = ?)')
             . ' ORDER BY l.Ma_Loai_Phong, g.So_Gio',
            ['name'=>'Gói','type'=>'Loại phòng','hours'=>'Số giờ','price'=>'Đơn giá (₫)','status'=>'Trạng thái'], ['type','status'],
        ],
    };
    $truyVan = $db->prepare($cauSql);
    $thamSoTruyVan = $screen === 'viec-cham-soc' ? [$branch, $staffId] : ($branch === null ? [] : [$branch]);
    $truyVan->execute($thamSoTruyVan);
    $cacDong = $truyVan->fetchAll();
    $cacTruong = [];
    foreach ($cacCot + ['account'=>'Tài khoản liên kết', 'note'=>'Mô tả'] as $khoa => $label) {
        if (!isset($cacCot[$khoa]) && !array_key_exists($khoa, $cacDong[0] ?? [])) continue;
        $cacTruong[$khoa] = ['label' => $label, 'type'=>'text', 'options'=>[]];
    }
    foreach ($boLoc as $khoa) {
        foreach ($cacDong as $dong) {
            if ($dong[$khoa] !== null && $dong[$khoa] !== '') $cacTruong[$khoa]['options'][$dong[$khoa]] = $dong[$khoa];
        }
    }
    return ['fields'=>$cacTruong, 'columns'=>array_keys($cacCot), 'filters'=>$boLoc, 'rows'=>$cacDong];
}

/** Thú đã có dịch vụ tại chi nhánh của nhân viên; không mở hồ sơ ngoài phạm vi lịch đặt. */
function docThuCungDichVuTaiChiNhanh(PDO $db,string $customerId,string $branch):array
{
    $q=$db->prepare("SELECT t.Ma_TC,t.Ten_TC,t.Loai,t.Giong,t.Can_Nang_Kg,t.Ghi_Chu_Suc_Khoe FROM Thu_Cung t WHERE t.Ma_KH=? AND (
        EXISTS(SELECT 1 FROM CT_Dat_DV s JOIN Dat_Lich d USING(Ma_DL) WHERE s.Ma_TC=t.Ma_TC AND d.Ma_KH=t.Ma_KH AND d.Ma_CN=?)
        OR EXISTS(SELECT 1 FROM CT_TC_Dat_Phong x JOIN CT_Dat_Phong r USING(Ma_CT_DP) JOIN Dat_Lich d USING(Ma_DL) WHERE x.Ma_TC=t.Ma_TC AND d.Ma_KH=t.Ma_KH AND d.Ma_CN=?))
        ORDER BY t.Ten_TC,t.Ma_TC");
    $q->execute([$customerId,$branch,$branch]);
    return $q->fetchAll(PDO::FETCH_ASSOC);
}

function docChiTietKhachHangVanHanh(string $customerId): ?array
{
    $actor = yeuCauVaiTroNhanVien(['VT02', 'VT05', 'VT06']);
    $db = database();
    try {
        $khach = xuLyYeuCauKhachHang('chi-tiet', ['id' => $customerId]);
    } catch (LoiXacThuc $e) {
        if (in_array($e->getCode(), [400, 404], true)) return null;
        throw $e;
    }
    if ($actor['Ma_VT'] !== 'VT06') {
        $branch=$actor['Ma_CN'];
        $q=$db->prepare("SELECT Ma_DL,Trang_Thai,Ngay_Tao FROM Dat_Lich WHERE Ma_KH=? AND Ma_CN=? ORDER BY Ngay_Tao DESC,Ma_DL DESC LIMIT 20");
        $q->execute([$customerId,$branch]);
        return $khach + ['directory'=>array_intersect_key($khach,array_flip(['Ma_KH','SDT','Email'])),
            'pets'=>docThuCungDichVuTaiChiNhanh($db,$customerId,$branch),'bookings'=>$q->fetchAll(PDO::FETCH_ASSOC)];
    }

    return $khach;
}

function docDanhSachQuanLyLuong(string $man, array $query = []): array
{
    [$endpoint, $hanhDong, $cacTruong, $boLoc] = match ($man) {
        'tai-khoan' => ['xac-thuc', 'danh-sach-tai-khoan', [
            'name'=>['Ho_Ten','Họ tên'], 'email'=>['Email','Email'], 'phone'=>['SDT','Điện thoại'],
            'role'=>['Ma_VT','Vai trò'], 'status'=>['Trang_Thai','Trạng thái'],
        ], ['role', 'status']],
        'nhan-vien' => ['nhan-vien', 'danh-sach', [
            'name'=>['Ho_Ten','Họ tên'], 'phone'=>['SDT','Điện thoại'], 'role'=>['Ten_VT','Vai trò'],
            'branch'=>['Ten_CN','Chi nhánh'], 'status'=>['Trang_Thai_Tai_Khoan','Tài khoản'], 'work'=>['Trang_Thai_Lam_Viec','Công việc'],
        ], ['role', 'branch', 'status', 'work']],
        'khach-hang' => ['khach-hang', 'danh-sach', [
            'name'=>['Ho_Ten','Họ tên'], 'phone'=>['SDT','Điện thoại'], 'email'=>['Email','Email'],
            'status'=>['Trang_Thai_Tai_Khoan','Tài khoản'],
        ], ['status']],
        'san-pham' => ['quan-tri-san-pham', 'danh-sach', [
            'name'=>['Ten_SP','Sản phẩm'], 'category'=>['Ten_DM_SP','Danh mục'], 'kind'=>['Loai_SP','Loại'],
            'price'=>['Gia_Ban_Tu','Giá SKU thấp nhất'], 'status'=>['Trang_Thai','Trạng thái'],
        ], ['category', 'kind', 'status']],
        'danh-muc-san-pham' => ['quan-tri-san-pham', 'danh-muc', [
            'name'=>['Ten_DM_SP','Danh mục'], 'note'=>['Mo_Ta','Mô tả'],
        ], []],
    };
    $danhTinh = yeuCauDangNhap();
    $phanTrangMayChu = in_array($man, ['tai-khoan', 'khach-hang'], true);
    $thamSoTrang = [];
    if ($man === 'khach-hang') {
        if ($danhTinh['Ma_VT'] === 'VT02') {
            unset($cacTruong['email'], $cacTruong['status']);
            $boLoc = [];
        } else {
            $cacTruong['account'] = ['Lien_Ket','Liên kết'];
            $boLoc[] = 'account';
        }
    }
    $lay = static fn (array $query): array => match ($endpoint) {
        'xac-thuc' => docTaiKhoanQuanTri($hanhDong, $query),
        'nhan-vien' => xuLyYeuCauNhanVien($hanhDong, $query, []),
        'khach-hang' => xuLyYeuCauKhachHang($hanhDong, $query),
        'quan-tri-san-pham' => xuLyYeuCauQuanTriSanPham($hanhDong, $query),
    };
    $cacDong = [];
    if ($phanTrangMayChu) {
        $thamSoTrang = array_filter(array_intersect_key($query, array_flip(['q', 'page', 'page_size', ...$boLoc])),
            static fn (mixed $giaTri): bool => $giaTri !== '');
        $ketQua = $lay($thamSoTrang);
        $cacDong = $ketQua['items'];
        $phanTrang = $ketQua['pagination'];
    } elseif ($hanhDong === 'danh-muc') {
        $cacDong = $lay([]);
    } else {
        // Cùng ràng buộc phân trang và phạm vi với API hiện hành.
        for ($trang = 1; $trang <= 10000; $trang++) {
            $ketQua = $lay(['page' => (string) $trang, 'page_size' => '100']);
            array_push($cacDong, ...$ketQua['items']);
            if ($trang >= $ketQua['pagination']['total_pages']) break;
        }
    }
    $ma = match ($man) {
        'tai-khoan' => 'Ma_TK', 'nhan-vien' => 'Ma_NV', 'khach-hang' => 'Ma_KH', 'san-pham' => 'Ma_SP', 'danh-muc-san-pham' => 'Ma_DM_SP',
    };
    $fields = $rows = [];
    foreach ($cacTruong as $khoa => [$cot, $label]) {
        $fields[$khoa] = ['label' => $label, 'type' => 'text', 'options' => []];
    }
    if ($phanTrangMayChu && isset($fields['status'])) {
        $fields['status']['options'] = ['Hoạt Động' => 'Hoạt Động', 'Khóa' => 'Khóa'];
    }
    if ($man === 'tai-khoan') {
        $fields['role']['options'] = array_column(database()->query('SELECT Ma_VT, Ten_VT FROM Vai_Tro ORDER BY Ma_VT')->fetchAll(), 'Ten_VT', 'Ma_VT');
    }
    if (isset($fields['account'])) {
        $fields['account']['options'] = ['linked' => 'Đã liên kết', 'unlinked' => 'Tại quầy'];
    }
    if($man==='khach-hang'&&in_array($danhTinh['Ma_VT'],['VT02','VT05'],true))$fields['pets']=['label'=>'Thú từng đến chi nhánh','type'=>'text','options'=>[]];
    foreach ($cacDong as $dong) {
        $row = ['id' => $dong[$ma]];
        if (isset($fields['account'])) $dong['Lien_Ket'] = isset($dong['Ma_TK']) ? 'linked' : 'unlinked';
        foreach ($cacTruong as $khoa => [$cot]) {
            $row[$khoa] = $dong[$cot] ?? null;
            if (!$phanTrangMayChu && in_array($khoa, $boLoc, true) && $row[$khoa] !== null) {
                $fields[$khoa]['options'][$row[$khoa]] = $row[$khoa];
            }
        }
        if ($man === 'khach-hang') {
            $row['linked'] = isset($dong['Ma_TK']);
            if(isset($fields['pets']))$row['pets']=implode(', ',array_map(static fn($p)=>$p['Ten_TC'].' ('.$p['Ma_TC'].')',docThuCungDichVuTaiChiNhanh(database(),$row['id'],$danhTinh['Ma_CN'])));
        }
        $rows[] = $row;
    }
    $duLieu = ['fields'=>$fields, 'columns'=>array_keys($fields), 'filters'=>$boLoc, 'rows'=>$rows];
    if ($phanTrangMayChu) {
        $duLieu['serverPage'] = $phanTrang;
        $duLieu['serverQuery'] = $thamSoTrang;
    }
    return $duLieu;
}
