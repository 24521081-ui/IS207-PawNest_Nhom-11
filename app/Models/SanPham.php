<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

const COT_SAN_PHAM_CONG_KHAI = 'p.Ma_SP, p.Ten_SP, p.Ma_DM_SP, d.Ten_DM_SP, p.Don_Vi_Tinh, p.Duong_Dan_Anh';
const DIEU_KIEN_SAN_PHAM_DUOC_BAN = "p.Trang_Thai = 'Hoạt Động' AND p.Loai_SP IN ('Bán Hàng', 'Cả Hai')";
const SQL_LIEN_KET_SKU_HOAT_DONG = "JOIN Phien_Ban_SP s ON s.Ma_SP = p.Ma_SP AND s.Trang_Thai = 'Hoạt Động'";
const SAP_XEP_SAN_PHAM_CONG_KHAI = [
    'name' => 'Ten_SP ASC, Ma_SP ASC',
    'asc' => 'Gia_Ban_Tu ASC, Ma_SP ASC',
    'desc' => 'Gia_Ban_Tu DESC, Ma_SP ASC',
];
const LOC_GIA_SAN_PHAM_CONG_KHAI = [
    'low' => 'Gia_Ban_Tu < 200000',
    'mid' => 'Gia_Ban_Tu BETWEEN 200000 AND 400000',
    'high' => 'Gia_Ban_Tu > 400000',
];

function danhSachDanhMucCongKhai(): array
{
    $cauLenh = database()->prepare('SELECT d.Ma_DM_SP, d.Ten_DM_SP, d.Mo_Ta FROM Danh_Muc_San_Pham d
        WHERE EXISTS (SELECT 1 FROM San_Pham p ' . SQL_LIEN_KET_SKU_HOAT_DONG . '
            WHERE p.Ma_DM_SP = d.Ma_DM_SP AND ' . DIEU_KIEN_SAN_PHAM_DUOC_BAN . ')
        ORDER BY d.Ten_DM_SP, d.Ma_DM_SP');
    $cauLenh->execute();
    return $cauLenh->fetchAll();
}

function danhSachSanPhamCongKhai(
    ?string $categoryId,
    string $keyword,
    ?string $price,
    string $sort,
    int $page,
    int $pageSize
): array {
    $dieuKienLoc = DIEU_KIEN_SAN_PHAM_DUOC_BAN;
    $thamSoTruyVan = [];
    if ($categoryId !== null) {
        $dieuKienLoc .= ' AND p.Ma_DM_SP = :category';
        $thamSoTruyVan[':category'] = $categoryId;
    }
    if ($keyword !== '') {
        $dieuKienLoc .= " AND p.Ten_SP LIKE :keyword ESCAPE '!'";
        $thamSoTruyVan[':keyword'] = '%' . strtr($keyword, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
    }
    $thuTuSapXep = SAP_XEP_SAN_PHAM_CONG_KHAI[$sort];
    $having = $price === null ? '' : 'HAVING ' . LOC_GIA_SAN_PHAM_CONG_KHAI[$price];
    // Mỗi sản phẩm chỉ có một dòng trước khi tính tổng và phân trang.
    $cauLenh = database()->prepare('WITH catalog AS (
            SELECT ' . COT_SAN_PHAM_CONG_KHAI . ', MIN(s.Gia_Ban) AS Gia_Ban_Tu, MAX(s.Gia_Ban) AS Gia_Ban_Den
            FROM San_Pham p JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP ' . SQL_LIEN_KET_SKU_HOAT_DONG . '
            WHERE ' . $dieuKienLoc . '
            GROUP BY p.Ma_SP, d.Ma_DM_SP ' . $having . '
        ), page_items AS (
            SELECT * FROM catalog ORDER BY ' . $thuTuSapXep . ' LIMIT :limit OFFSET :offset
        )
        SELECT page_items.*, counts.total_items
        FROM (SELECT COUNT(*) AS total_items FROM catalog) counts
        LEFT JOIN page_items ON TRUE ORDER BY ' . $thuTuSapXep);
    foreach ($thamSoTruyVan as $parameter => $giaTri) {
        $cauLenh->bindValue($parameter, $giaTri, PDO::PARAM_STR);
    }
    $cauLenh->bindValue(':limit', $pageSize, PDO::PARAM_INT);
    $cauLenh->bindValue(':offset', ($page - 1) * $pageSize, PDO::PARAM_INT);
    $cauLenh->execute();
    $cacDong = $cauLenh->fetchAll();
    $tongSo = (int) $cacDong[0]['total_items'];
    $ketQuaTrang = [];
    foreach ($cacDong as $row) {
        if ($row['Ma_SP'] !== null) {
            unset($row['total_items']);
            $ketQuaTrang[] = $row;
        }
    }
    return ['items' => $ketQuaTrang, 'pagination' => [
        'page' => $page, 'page_size' => $pageSize, 'total_items' => $tongSo,
        'total_pages' => intdiv($tongSo, $pageSize) + (int) ($tongSo % $pageSize !== 0),
    ]];
}

function chiTietSanPhamCongKhai(string $maSP): ?array
{
    $cauLenh = database()->prepare('SELECT ' . COT_SAN_PHAM_CONG_KHAI . ', p.Mo_Ta,
            MIN(s.Gia_Ban) OVER () AS Gia_Ban_Tu, MAX(s.Gia_Ban) OVER () AS Gia_Ban_Den,
            s.Ma_SKU, s.Ten_Phan_Loai, s.Kich_Thuoc, s.Mau_Sac, s.Gia_Ban, s.Duong_Dan_Anh AS Anh_SKU
        FROM San_Pham p JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP ' . SQL_LIEN_KET_SKU_HOAT_DONG . '
        WHERE p.Ma_SP = ? AND ' . DIEU_KIEN_SAN_PHAM_DUOC_BAN . ' ORDER BY s.Ma_SKU');
    $cauLenh->execute([$maSP]);
    $cacDong = $cauLenh->fetchAll();
    if ($cacDong === []) {
        return null;
    }
    $sanPham = $cacDong[0];
    unset($sanPham['Ma_SKU'], $sanPham['Ten_Phan_Loai'], $sanPham['Kich_Thuoc'],
        $sanPham['Mau_Sac'], $sanPham['Gia_Ban'], $sanPham['Anh_SKU']);
    $sanPham['skus'] = array_map(static fn (array $row): array => [
        'Ma_SKU' => $row['Ma_SKU'],
        'Ten_Phan_Loai' => $row['Ten_Phan_Loai'],
        'Kich_Thuoc' => $row['Kich_Thuoc'],
        'Mau_Sac' => $row['Mau_Sac'],
        'Gia_Ban' => $row['Gia_Ban'],
        'Duong_Dan_Anh' => $row['Anh_SKU'],
    ], $cacDong);
    return $sanPham;
}

const SAP_XEP_SAN_PHAM_QUAN_TRI = [
    'name_asc' => 'Ten_SP ASC, Ma_SP ASC', 'name_desc' => 'Ten_SP DESC, Ma_SP ASC',
    'code_asc' => 'Ma_SP ASC', 'code_desc' => 'Ma_SP DESC',
];
const CAC_TRANG_THAI_SAN_PHAM = ['Hoạt Động', 'Ngừng Hoạt Động'];
const CAC_LOAI_SAN_PHAM = ['Bán Hàng', 'Vật Tư', 'Cả Hai'];
const COT_DANH_MUC_SAN_PHAM = 'd.Ma_DM_SP, d.Ten_DM_SP, d.Mo_Ta, d.Bien_Loi_Nhuan_Muc_Tieu,
    (SELECT COUNT(*) FROM San_Pham p WHERE p.Ma_DM_SP = d.Ma_DM_SP) AS So_San_Pham';
const COT_DOC_SKU = 's.Ma_SKU, s.Don_Gia_Nhap_Mac_Dinh, s.Ma_SP, s.Ten_Phan_Loai, s.Kich_Thuoc, s.Mau_Sac, s.Gia_Ban,
    s.Duong_Dan_Anh, s.Trang_Thai';

function danhSachDanhMucQuanTri(): array
{
    $cauLenh = database()->prepare('SELECT ' . COT_DANH_MUC_SAN_PHAM . ' FROM Danh_Muc_San_Pham d
        ORDER BY d.Ten_DM_SP, d.Ma_DM_SP');
    $cauLenh->execute();
    return $cauLenh->fetchAll();
}

function timDanhMucTheoMa(string $id, bool $lock = false): ?array
{
    $cauLenh = database()->prepare('SELECT ' . COT_DANH_MUC_SAN_PHAM . ' FROM Danh_Muc_San_Pham d WHERE d.Ma_DM_SP = ?'
        . ($lock ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$id]);
    return $cauLenh->fetch() ?: null;
}

function danhSachSanPhamQuanTri(array $filters, int $page, int $size): array
{
    $conditions = [];
    $thamSoTruyVan = [];
    foreach (['Ma_DM_SP' => 'category_id', 'Loai_SP' => 'type', 'Trang_Thai' => 'status'] as $cot => $khoa) {
        if ($filters[$khoa] !== null) {
            $conditions[] = "p.$cot = ?";
            $thamSoTruyVan[] = $filters[$khoa];
        }
    }
    if ($filters['q'] !== '') {
        $needle = '%' . strtr($filters['q'], ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
        $conditions[] = "(p.Ma_SP LIKE ? ESCAPE '!' OR p.Ten_SP LIKE ? ESCAPE '!')";
        array_push($thamSoTruyVan, $needle, $needle);
    }
    $dieuKienLoc = $conditions === [] ? '' : 'WHERE ' . implode(' AND ', $conditions);
    $thuTuSapXep = SAP_XEP_SAN_PHAM_QUAN_TRI[$filters['sort']];
    $cauLenh = database()->prepare('WITH products AS (
            SELECT ' . COT_SAN_PHAM_CONG_KHAI . ', p.Ma_NCC, (SELECT n.Ten_NCC FROM Nha_Cung_Cap n WHERE n.Ma_NCC=p.Ma_NCC) Ten_NCC, p.Loai_SP, p.Trang_Thai,
                COUNT(s.Ma_SKU) AS So_SKU, MIN(s.Gia_Ban) AS Gia_Ban_Tu, MAX(s.Gia_Ban) AS Gia_Ban_Den
            FROM San_Pham p JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP
            LEFT JOIN Phien_Ban_SP s ON s.Ma_SP = p.Ma_SP ' . $dieuKienLoc . '
            GROUP BY p.Ma_SP, d.Ma_DM_SP
        ), page_rows AS (SELECT * FROM products ORDER BY ' . $thuTuSapXep . ' LIMIT ? OFFSET ?)
        SELECT page_rows.*, totals.total_items FROM (SELECT COUNT(*) AS total_items FROM products) totals
        LEFT JOIN page_rows ON TRUE ORDER BY ' . $thuTuSapXep);
    foreach ($thamSoTruyVan as $chiSo => $giaTri) {
        $cauLenh->bindValue($chiSo + 1, $giaTri, PDO::PARAM_STR);
    }
    $cauLenh->bindValue(count($thamSoTruyVan) + 1, $size, PDO::PARAM_INT);
    $cauLenh->bindValue(count($thamSoTruyVan) + 2, ($page - 1) * $size, PDO::PARAM_INT);
    $cauLenh->execute();
    $cacDong = $cauLenh->fetchAll();
    $tongSo = (int) $cacDong[0]['total_items'];
    $ketQuaTrang = [];
    foreach ($cacDong as $row) {
        if ($row['Ma_SP'] !== null) {
            unset($row['total_items']);
            $ketQuaTrang[] = $row;
        }
    }
    return ['items' => $ketQuaTrang, 'pagination' => ['page' => $page, 'page_size' => $size,
        'total_items' => $tongSo, 'total_pages' => intdiv($tongSo + $size - 1, $size)]];
}

function timSanPhamTheoMa(PDO $pdo, string $id, bool $lock = false): ?array
{
    $cauLenh = $pdo->prepare('SELECT ' . COT_SAN_PHAM_CONG_KHAI . ', p.Ma_NCC, (SELECT n.Ten_NCC FROM Nha_Cung_Cap n WHERE n.Ma_NCC=p.Ma_NCC) Ten_NCC, p.Loai_SP, p.Trang_Thai, p.Mo_Ta
        FROM San_Pham p JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP WHERE p.Ma_SP = ?'
        . ($lock ? ' FOR UPDATE OF p' : ''));
    $cauLenh->execute([$id]);
    return $cauLenh->fetch() ?: null;
}

function timSkuSanPham(PDO $pdo, string $id, bool $lock = false): ?array
{
    $cauLenh = $pdo->prepare('SELECT ' . COT_DOC_SKU . ', p.Trang_Thai AS Trang_Thai_San_Pham, p.Loai_SP
        FROM Phien_Ban_SP s JOIN San_Pham p ON p.Ma_SP = s.Ma_SP WHERE s.Ma_SKU = ?' . ($lock ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$id]);
    return $cauLenh->fetch() ?: null;
}

function danhSachSkuCuaSanPham(PDO $pdo, string $id, bool $lock = false): array
{
    $cauLenh = $pdo->prepare('SELECT ' . COT_DOC_SKU . ' FROM Phien_Ban_SP s WHERE s.Ma_SP = ? ORDER BY s.Ma_SKU'
        . ($lock ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$id]);
    return $cauLenh->fetchAll();
}

function coRangBuocNgungBan(PDO $pdo, string $id, ?string $maSKU = null): bool
{
    $scope = $maSKU === null ? 's.Ma_SP = ?' : 's.Ma_SKU = ?';
    $thamSoTruyVan = [$maSKU ?? $id];
    // Khóa cả dòng tồn bằng 0 để writer phải chờ đến khi giao dịch đổi trạng thái kết thúc.
    $cauLenh = $pdo->prepare("SELECT t.SL_Ton_Thuc_Te > 0 OR t.SL_Giu_Cho > 0
        FROM Phien_Ban_SP s JOIN Ton_Kho t ON t.Ma_SKU = s.Ma_SKU WHERE $scope FOR UPDATE OF t");
    $cauLenh->execute($thamSoTruyVan);
    if (in_array(true, array_map('boolval', $cauLenh->fetchAll(PDO::FETCH_COLUMN)), true)) {
        return true;
    }

    foreach ([
        "SELECT 1 FROM Phien_Ban_SP s JOIN CT_PNH c ON c.Ma_SKU = s.Ma_SKU JOIN Phieu_NH p ON p.Ma_PNH = c.Ma_PNH
            WHERE $scope AND p.Trang_Thai = 'Nháp' LIMIT 1 FOR UPDATE OF c, p",
        "SELECT 1 FROM Phien_Ban_SP s JOIN CT_Kiem_Ke c ON c.Ma_SKU = s.Ma_SKU JOIN Phieu_Kiem_Ke p ON p.Ma_PKK = c.Ma_PKK
            WHERE $scope AND p.Trang_Thai = 'Nháp' LIMIT 1 FOR UPDATE OF c, p",
        "SELECT 1 FROM Phien_Ban_SP s JOIN Hao_Hut_Vat_Tu h ON h.Ma_SKU = s.Ma_SKU
            WHERE $scope AND h.Trang_Thai = 'Chờ Duyệt' LIMIT 1 FOR UPDATE OF h",
        "SELECT 1 FROM Phien_Ban_SP s JOIN CT_Don_Hang c ON c.Ma_SKU = s.Ma_SKU JOIN Don_Hang d ON d.Ma_DH = c.Ma_DH
            WHERE $scope AND d.Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy') LIMIT 1 FOR UPDATE OF c, d",
        "SELECT 1 FROM Phien_Ban_SP s JOIN CT_Don_Hang c ON c.Ma_SKU = s.Ma_SKU
            JOIN CT_Tra_Hang r ON r.Ma_DH = c.Ma_DH AND r.Ma_CT_DH = c.Ma_CT_DH
            JOIN Tra_Hang t ON t.Ma_TH = r.Ma_TH AND t.Ma_DH = r.Ma_DH
            WHERE $scope AND t.Trang_Thai IN ('Chờ Duyệt','Đã Duyệt','Đã Nhận Hàng') LIMIT 1 FOR UPDATE OF c, r, t",
        "SELECT 1 FROM Phien_Ban_SP s JOIN Dinh_Muc_Vat_Tu_DV d ON d.Ma_SKU = s.Ma_SKU
            WHERE $scope LIMIT 1 FOR UPDATE OF d",
    ] as $cauSql) {
        $cauLenh = $pdo->prepare($cauSql);
        $cauLenh->execute($thamSoTruyVan);
        if ($cauLenh->fetchColumn() !== false) {
            return true;
        }
    }
    return false;
}

function luuBanGhiQuanTriSanPham(PDO $pdo, string $entity, string $id, array $fields, bool $create = false): void
{
    [$table, $khoa] = match ($entity) {
        'category' => ['Danh_Muc_San_Pham', 'Ma_DM_SP'],
        'product' => ['San_Pham', 'Ma_SP'],
        'sku' => ['Phien_Ban_SP', 'Ma_SKU'],
    };
    if ($create) {
        $cacCot = implode(', ', array_keys($fields));
        $cacGiaTri = implode(', ', array_fill(0, count($fields), '?'));
        $pdo->prepare("INSERT INTO $table ($khoa, $cacCot) VALUES (?, $cacGiaTri)")->execute([$id, ...array_values($fields)]);
        return;
    }
    $assignments = implode(' = ?, ', array_keys($fields)) . ' = ?';
    $pdo->prepare("UPDATE $table SET $assignments WHERE $khoa = ?")->execute([...array_values($fields), $id]);
}

function trungPhanLoaiSku(PDO $pdo, string $maSP, string $id, array $variant): bool
{
    $cauLenh = $pdo->prepare('SELECT 1 FROM Phien_Ban_SP WHERE Ma_SP = ? AND Ma_SKU <> ?
        AND Ten_Phan_Loai = ? AND Kich_Thuoc <=> ? AND Mau_Sac <=> ? LIMIT 1 FOR UPDATE');
    $cauLenh->execute([$maSP, $id, $variant['Ten_Phan_Loai'], $variant['Kich_Thuoc'] ?? null, $variant['Mau_Sac'] ?? null]);
    return $cauLenh->fetchColumn() !== false;
}

function danhSachKhoKhoiTaoSku(PDO $pdo): array
{
    return $pdo->query("SELECT c.Trang_Thai AS branch_status, k.Ma_Kho, k.Trang_Thai AS warehouse_status
        FROM Chi_Nhanh c LEFT JOIN Kho k ON k.Ma_CN = c.Ma_CN ORDER BY c.Ma_CN FOR UPDATE OF c, k")->fetchAll();
}

function khoiTaoTonKhoSku(PDO $pdo, string $maSKU, array $cacMaKho): void
{
    $cauLenh = $pdo->prepare('INSERT INTO Ton_Kho (Ma_Kho, Ma_SKU) VALUES (?, ?)');
    foreach ($cacMaKho as $maKho) {
        $cauLenh->execute([$maKho, $maSKU]);
    }
}

function skuCoLichSuGiaoDich(PDO $pdo, string $id): bool
{
    foreach (['CT_Don_Hang', 'CT_PNH', 'CT_Kiem_Ke', 'Bien_Dong_TK', 'Hao_Hut_Vat_Tu'] as $table) {
        $cauLenh = $pdo->prepare("SELECT 1 FROM $table WHERE Ma_SKU = ? LIMIT 1 FOR UPDATE");
        $cauLenh->execute([$id]);
        if ($cauLenh->fetchColumn() !== false) {
            return true;
        }
    }
    return false;
}

function xoaSkuChuaSuDung(PDO $pdo, string $id): void
{
    $pdo->prepare('DELETE FROM CT_Gio_Hang WHERE Ma_SKU = ?')->execute([$id]);
    $pdo->prepare('DELETE FROM Ton_Kho WHERE Ma_SKU = ? AND SL_Ton_Thuc_Te = 0 AND SL_Giu_Cho = 0
        AND Dinh_Muc_Ton_Toi_Thieu = 0 AND Gia_Von_Binh_Quan = 0')->execute([$id]);
    $pdo->prepare('DELETE FROM Phien_Ban_SP WHERE Ma_SKU = ?')->execute([$id]);
}

function skuConTrongGio(PDO $pdo, string $maSKU): bool
{
    $cauLenh = $pdo->prepare('SELECT 1 FROM CT_Gio_Hang WHERE Ma_SKU = ? AND Han_Luu > NOW(6) LIMIT 1 FOR UPDATE');
    $cauLenh->execute([$maSKU]);
    return $cauLenh->fetchColumn() !== false;
}
