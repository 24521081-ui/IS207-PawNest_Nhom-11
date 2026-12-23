<?php
declare(strict_types=1);

require_once __DIR__ . '/KhachHang.php';
require_once __DIR__ . '/DonHang.php';
require_once __DIR__ . '/ThaoTacDichVu.php';

function nguonLichSapToiLeTan(): string
{
    return "WITH moc AS (
        SELECT Ma_DL, Bat_Dau_Du_Kien AS Gio_Hen FROM CT_Dat_DV WHERE Trang_Thai='Đã Giữ Chỗ'
        UNION ALL
        SELECT Ma_DL, Nhan_Phong_Du_Kien FROM CT_Dat_Phong WHERE Trang_Thai='Đã Giữ Chỗ'
    ), sap_toi AS (
        SELECT d.Ma_DL,d.Ma_KH,d.Ma_CN,d.Trang_Thai,d.Tong_Tien,d.Giam_Gia,MIN(m.Gio_Hen) Gio_Hen
        FROM Dat_Lich d JOIN moc m ON m.Ma_DL=d.Ma_DL
        WHERE d.Ma_CN=? AND d.Trang_Thai IN ('Chờ Duyệt','Đã Xác Nhận','Đang Thực Hiện')
          AND (d.Trang_Thai<>'Chờ Duyệt' OR " . dieuKienNhomLichDichVu('sap-toi') . ")
        GROUP BY d.Ma_DL
        HAVING MIN(m.Gio_Hen) >= NOW()
    ) ";
}

function danhBaLeTan(PDO $pdo, string $branch, string $q, int $page): array
{
    $params = [$branch, $branch];
    $scope = DIEU_KIEN_LIEN_KET_KHACH_HANG . ' AND ' . PHAM_VI_KHACH_HANG_THEO_CHI_NHANH;
    if ($q !== '') {
        $needle = '%' . strtr($q, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
        $scope .= " AND (k.Ma_KH LIKE ? ESCAPE '!'
            OR REPLACE(LOWER(k.Ho_Ten),'đ','d') COLLATE utf8mb4_0900_ai_ci LIKE REPLACE(LOWER(?),'đ','d') ESCAPE '!'
            OR EXISTS (SELECT 1 FROM Thu_Cung c WHERE c.Ma_KH=k.Ma_KH AND c.Dang_Hoat_Dong=1
                AND REPLACE(LOWER(c.Ten_TC),'đ','d') COLLATE utf8mb4_0900_ai_ci LIKE REPLACE(LOWER(?),'đ','d') ESCAPE '!'
                AND " . PHAM_VI_THU_CUNG_THEO_CHI_NHANH . ')';
        array_push($params, $needle, $needle, $needle, $branch, $branch);
        if (preg_match('/^[+0-9\s.()\-]+$/u', $q)) {
            $so = preg_replace('/\D/', '', $q);
            if ($so !== '') {
                $scope .= " OR REGEXP_REPLACE(k.SDT,'[^0-9]','') LIKE ?";
                $params[] = '%' . preg_replace('/^84(?=\d{9}$)/', '0', $so) . '%';
            }
        }
        $scope .= ')';
    }
    $stmt = $pdo->prepare('SELECT COUNT(*) ' . NGUON_DOC_KHACH_HANG . ' WHERE ' . $scope);
    $stmt->execute($params);
    $total = (int)$stmt->fetchColumn();
    $pages = (int)ceil($total / 20);
    $page = min($page, max(1,$pages));
    $offset = ($page - 1) * 20;
    $stmt = $pdo->prepare(nguonLichSapToiLeTan() . "SELECT k.Ma_KH,k.Ho_Ten,k.SDT,
        (SELECT COUNT(*) FROM Thu_Cung c WHERE c.Ma_KH=k.Ma_KH AND c.Dang_Hoat_Dong=1 AND "
            . PHAM_VI_THU_CUNG_THEO_CHI_NHANH . ") AS So_Thu_Cung,
        (SELECT COUNT(*) FROM sap_toi s WHERE s.Ma_KH=k.Ma_KH) AS So_Lich_Sap_Toi,
        (SELECT MAX(p.Thoi_Diem_TT) FROM Thanh_Toan p
            LEFT JOIN Don_Hang h ON h.Ma_DH=p.Ma_DH LEFT JOIN Dat_Lich l ON l.Ma_DL=p.Ma_DL
            WHERE p.Trang_Thai='Thành Công' AND p.Loai_GD IN ('Thanh Toán','Đặt Cọc')
                AND ((h.Ma_KH=k.Ma_KH AND h.Ma_CN=?) OR (l.Ma_KH=k.Ma_KH AND l.Ma_CN=?))) AS Giao_Dich_Gan_Nhat "
        . NGUON_DOC_KHACH_HANG . " WHERE $scope ORDER BY k.Ho_Ten,k.Ma_KH LIMIT 20 OFFSET $offset");
    $stmt->execute([$branch, $branch, $branch, $branch, $branch, ...$params]);
    return ['items'=>$stmt->fetchAll(), 'pagination'=>['page'=>$page, 'total'=>$total, 'total_pages'=>$pages]];
}

function chiTietDanhBaLeTan(PDO $pdo, string $branch, string $id): array
{
    $khach = timHoSoKhachHang($pdo, $id, $branch) ?? throw new LoiXacThuc('Không tìm thấy khách hàng trong chi nhánh.',404);
    $pets = docThuCungDanhBaLeTan($pdo,$branch,$id);
    $stmt = $pdo->prepare(nguonLichSapToiLeTan() . "SELECT s.*,
        (SELECT GROUP_CONCAT(DISTINCT t.Ten_TC ORDER BY t.Ten_TC SEPARATOR ', ')
            FROM Thu_Cung t WHERE t.Ma_KH=s.Ma_KH AND (
                EXISTS (SELECT 1 FROM CT_Dat_DV c WHERE c.Ma_TC=t.Ma_TC AND c.Ma_DL=s.Ma_DL AND c.Trang_Thai<>'Đã Hủy')
                OR EXISTS (SELECT 1 FROM CT_TC_Dat_Phong x JOIN CT_Dat_Phong p USING(Ma_CT_DP)
                    WHERE x.Ma_TC=t.Ma_TC AND p.Ma_DL=s.Ma_DL AND p.Trang_Thai<>'Đã Hủy'))) AS Ten_Thu_Cung,
        EXISTS (SELECT 1 FROM CT_Dat_DV g WHERE g.Ma_DL=s.Ma_DL AND g.Trang_Thai<>'Đã Hủy') AS Co_Grooming,
        EXISTS (SELECT 1 FROM CT_Dat_Phong r WHERE r.Ma_DL=s.Ma_DL AND r.Trang_Thai<>'Đã Hủy') AS Co_Luu_Tru
        FROM sap_toi s WHERE s.Ma_KH=? ORDER BY s.Gio_Hen,s.Ma_DL");
    $stmt->execute([$branch,$id]);
    return array_intersect_key($khach,array_flip(['Ma_KH','Ho_Ten','SDT','Email']))
        + ['Thu_Cung'=>$pets,'Lich_Sap_Toi'=>$stmt->fetchAll()];
}

function docThuCungDanhBaLeTan(PDO $pdo, string $branch, string $id, bool $full = true): array
{
    $cot = $full ? ',Gioi_Tinh,Ngay_Sinh,Can_Nang_Kg,Ghi_Chu_Suc_Khoe,Duong_Dan_Anh' : '';
    $stmt = $pdo->prepare("SELECT Ma_TC,Ten_TC,Giong,Loai $cot FROM Thu_Cung c
        WHERE c.Ma_KH=? AND c.Dang_Hoat_Dong=1 AND " . PHAM_VI_THU_CUNG_THEO_CHI_NHANH . ' ORDER BY Ten_TC,Ma_TC');
    $stmt->execute([$id,$branch,$branch]);
    return $stmt->fetchAll();
}

function lichSuThuCungLeTan(PDO $pdo, string $branch, string $id, string $pet): array
{
    $stmt = $pdo->prepare('SELECT 1 FROM Thu_Cung c WHERE Ma_TC=? AND Ma_KH=? AND Dang_Hoat_Dong=1 AND ' . PHAM_VI_THU_CUNG_THEO_CHI_NHANH);
    $stmt->execute([$pet,$id,$branch,$branch]);
    if (!$stmt->fetchColumn()) throw new LoiXacThuc('Không tìm thấy thú cưng của khách hàng.',404);
    $stmt = $pdo->prepare("SELECT c.Ma_CT_DV,c.Ma_DL,c.Bat_Dau_Du_Kien,c.Ket_Thuc_Du_Kien,c.Don_Gia_Khi_Dat,c.Trang_Thai,v.Ten_DV
        FROM CT_Dat_DV c JOIN Dat_Lich d USING(Ma_DL) JOIN Dich_Vu v USING(Ma_DV)
        WHERE c.Ma_TC=? AND d.Ma_KH=? AND d.Ma_CN=? AND c.Trang_Thai='Hoàn Thành'
        ORDER BY c.Bat_Dau_Du_Kien DESC,c.Ma_CT_DV");
    $stmt->execute([$pet,$id,$branch]);
    $grooming = $stmt->fetchAll();
    $stmt = $pdo->prepare("SELECT p.Ma_CT_DP,p.Ma_DL,p.Nhan_Phong_Du_Kien,p.Tra_Phong_Du_Kien,p.Trang_Thai,
        r.Ten_Phong,l.Ten_Loai_Phong,p.So_Gio_Goi_Khi_Dat,
        (SELECT COUNT(*) FROM CT_TC_Dat_Phong c WHERE c.Ma_CT_DP=p.Ma_CT_DP) AS So_Thu_Cung,
        p.Thanh_Tien AS Tien_Phong
        FROM CT_TC_Dat_Phong x JOIN CT_Dat_Phong p USING(Ma_CT_DP) JOIN Dat_Lich d USING(Ma_DL)
        JOIN Phong r ON r.Ma_Phong=p.Ma_Phong JOIN Loai_Phong l ON l.Ma_Loai_Phong=r.Ma_Loai_Phong
        WHERE x.Ma_TC=? AND d.Ma_KH=? AND d.Ma_CN=? AND p.Trang_Thai='Hoàn Thành'
        ORDER BY p.Nhan_Phong_Du_Kien DESC,p.Ma_CT_DP");
    $stmt->execute([$pet,$id,$branch]);
    return ['Grooming'=>$grooming,'Luu_Tru'=>$stmt->fetchAll()];
}
