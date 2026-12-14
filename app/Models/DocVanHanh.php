<?php
declare(strict_types=1);

/**
 * Đọc danh sách vận hành sau khi router đã kiểm quyền xem màn.
 * Mọi truy vấn chi nhánh nhận mã từ phiên đăng nhập.
 */
function docDanhSachVanHanh(PDO $db, string $screen, ?string $branch, ?string $staffId): array
{
    $where = $branch === null ? '' : ' WHERE ';
    [$sql, $columns, $filters] = match ($screen) {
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
        'tai-khoan' => [
            'SELECT t.Ma_TK id, t.Ho_Ten name, t.Email email, v.Ten_VT role, t.Trang_Thai status
             FROM Tai_Khoan t JOIN Vai_Tro v ON v.Ma_VT = t.Ma_VT ORDER BY t.Ma_TK',
            ['name'=>'Họ tên','email'=>'Email','role'=>'Vai trò','status'=>'Trạng thái'], ['role','status'],
        ],
        'nhan-vien' => [
            'SELECT n.Ma_NV id, t.Ho_Ten name, t.SDT phone, v.Ten_VT role, c.Ten_CN branch,
                    n.Trang_Thai status, t.Ma_TK account
             FROM Nhan_Vien n JOIN Tai_Khoan t ON t.Ma_TK = n.Ma_TK
             JOIN Vai_Tro v ON v.Ma_VT = t.Ma_VT LEFT JOIN Chi_Nhanh c ON c.Ma_CN = n.Ma_CN'
             . ($branch === null ? '' : $where . 'n.Ma_CN = ? AND t.Ma_VT IN (\'VT02\', \'VT03\', \'VT04\', \'VT05\')') . ' ORDER BY n.Ma_NV',
            ['name'=>'Họ tên','phone'=>'Điện thoại','role'=>'Vai trò','branch'=>'Chi nhánh','status'=>'Trạng thái'], ['branch','role','status'],
        ],
        'khach-hang' => [
            'SELECT k.Ma_KH id, k.Ho_Ten name, k.Email email, k.SDT phone,
                    (SELECT COUNT(*) FROM Dia_Chi_KH a WHERE a.Ma_KH = k.Ma_KH) addresses,
                    (SELECT COUNT(*) FROM Thu_Cung p WHERE p.Ma_KH = k.Ma_KH) pets
             FROM Khach_Hang k ORDER BY k.Ma_KH',
            ['name'=>'Họ tên','email'=>'Email','phone'=>'Điện thoại','addresses'=>'Số địa chỉ','pets'=>'Số thú cưng'], [],
        ],
        'chi-nhanh' => [
            'SELECT c.Ma_CN id, c.Ten_CN name, c.Dia_Chi address, c.SDT phone, c.Trang_Thai status, k.Ten_Kho stock
             FROM Chi_Nhanh c LEFT JOIN Kho k ON k.Ma_CN = c.Ma_CN'
             . ($branch === null ? '' : $where . 'c.Ma_CN = ?') . ' ORDER BY c.Ma_CN',
            ['name'=>'Chi nhánh','address'=>'Địa chỉ','phone'=>'Điện thoại','stock'=>'Kho liên kết','status'=>'Trạng thái'], ['status'],
        ],
        'san-pham' => [
            'SELECT p.Ma_SP id, p.Ten_SP name, d.Ten_DM_SP category, p.Loai_SP kind, p.Trang_Thai status,
                    (SELECT MIN(s.Gia_Ban) FROM Phien_Ban_SP s WHERE s.Ma_SP = p.Ma_SP) price, p.Mo_Ta note
             FROM San_Pham p JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP ORDER BY p.Ma_SP',
            ['name'=>'Sản phẩm','category'=>'Danh mục','kind'=>'Loại','price'=>'Giá SKU thấp nhất','status'=>'Trạng thái'], ['category','kind','status'],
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
             . ($branch === null ? '' : $where . 'dc.Ma_CN = ?') . ' ORDER BY c.Ma_CN, d.Ma_DV',
            ['name'=>'Dịch vụ','category'=>'Danh mục','branch'=>'Chi nhánh','price'=>'Giá','duration'=>'Phút','offering'=>'Cung cấp tại chi nhánh'], ['branch','category','offering'],
        ],
        'phong' => [
            'SELECT p.Ma_Phong id, p.Ten_Phong name, c.Ten_CN branch, l.Ten_Loai_Phong type, p.Khu_Vuc area, p.Trang_Thai status
             FROM Phong p JOIN Chi_Nhanh c ON c.Ma_CN = p.Ma_CN JOIN Loai_Phong l ON l.Ma_Loai_Phong = p.Ma_Loai_Phong'
             . ($branch === null ? '' : $where . 'p.Ma_CN = ?') . ' ORDER BY p.Ma_Phong',
            ['name'=>'Phòng','branch'=>'Chi nhánh','type'=>'Loại phòng','area'=>'Khu vực','status'=>'Trạng thái'], ['branch','type','status'],
        ],
        'loai-phong' => [
            'SELECT l.Ma_Loai_Phong id, l.Ten_Loai_Phong name, l.Suc_Chua_Toi_Da capacity,
                    l.Can_Nang_Toi_Da_Kg weight, l.Tong_Can_Nang_Toi_Da total
             FROM Loai_Phong l'
             . ($branch === null ? '' : $where . 'EXISTS (SELECT 1 FROM Phong p WHERE p.Ma_Loai_Phong = l.Ma_Loai_Phong AND p.Ma_CN = ?)')
             . ' ORDER BY l.Ma_Loai_Phong',
            ['name'=>'Loại phòng','capacity'=>'Sức chứa','weight'=>'Kg mỗi bé','total'=>'Tổng kg tối đa'], [],
        ],
        'gia-phong' => [
            "SELECT g.Ma_BG id, g.Ten_Goi name, l.Ten_Loai_Phong type, g.So_Gio hours,
                    g.Don_Gia price, IF(g.Dang_Hoat_Dong, 'Áp dụng', 'Ngừng áp dụng') status
             FROM Bang_Gia_Luu_Tru g JOIN Loai_Phong l ON l.Ma_Loai_Phong = g.Ma_Loai_Phong"
             . ($branch === null ? '' : $where . 'EXISTS (SELECT 1 FROM Phong p WHERE p.Ma_Loai_Phong = g.Ma_Loai_Phong AND p.Ma_CN = ?)')
             . ' ORDER BY l.Ma_Loai_Phong, g.So_Gio',
            ['name'=>'Gói','type'=>'Loại phòng','hours'=>'Số giờ','price'=>'Đơn giá (₫)','status'=>'Trạng thái'], ['type','status'],
        ],
    };
    $query = $db->prepare($sql);
    $params = $screen === 'viec-cham-soc' ? [$branch, $staffId] : ($branch === null ? [] : [$branch]);
    $query->execute($params);
    $rows = $query->fetchAll();
    $fields = [];
    foreach ($columns + ['account'=>'Tài khoản liên kết', 'note'=>'Mô tả'] as $key => $label) {
        if (!isset($columns[$key]) && !array_key_exists($key, $rows[0] ?? [])) continue;
        $fields[$key] = ['label' => $label, 'type'=>'text', 'options'=>[]];
    }
    foreach ($filters as $key) {
        foreach ($rows as $row) {
            if ($row[$key] !== null && $row[$key] !== '') $fields[$key]['options'][$row[$key]] = $row[$key];
        }
    }
    return ['fields'=>$fields, 'columns'=>array_keys($columns), 'filters'=>$filters, 'rows'=>$rows];
}

function docChiTietKhachHangVanHanh(PDO $db, string $customerId): ?array
{
    $customer = $db->prepare('SELECT Ho_Ten FROM Khach_Hang WHERE Ma_KH = ?');
    $customer->execute([$customerId]);
    $name = $customer->fetchColumn();
    if ($name === false) return null;

    $addresses = $db->prepare('SELECT Ten_Nguoi_Nhan, Dia_Chi, Phuong_Xa, Tinh_Thanh, Mac_Dinh
        FROM Dia_Chi_KH WHERE Ma_KH = ? ORDER BY Mac_Dinh DESC, Ma_DC');
    $addresses->execute([$customerId]);
    $pets = $db->prepare('SELECT Ten_TC, Loai, Giong FROM Thu_Cung
        WHERE Ma_KH = ? AND Dang_Hoat_Dong = 1 ORDER BY Ten_TC, Ma_TC');
    $pets->execute([$customerId]);
    return ['name'=>$name, 'addresses'=>$addresses->fetchAll(), 'pets'=>$pets->fetchAll()];
}
