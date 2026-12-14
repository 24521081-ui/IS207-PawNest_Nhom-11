<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

const CATALOG_PRODUCT_COLUMNS = 'p.Ma_SP, p.Ten_SP, p.Ma_DM_SP, d.Ten_DM_SP, p.Don_Vi_Tinh, p.Duong_Dan_Anh';
const CATALOG_SELLABLE_PRODUCT = "p.Trang_Thai = 'Hoạt Động' AND p.Loai_SP IN ('Bán Hàng', 'Cả Hai')";
const CATALOG_ACTIVE_SKU_JOIN = "JOIN Phien_Ban_SP s ON s.Ma_SP = p.Ma_SP AND s.Trang_Thai = 'Hoạt Động'";
const CATALOG_SORT = [
    'name' => 'Ten_SP ASC, Ma_SP ASC',
    'asc' => 'Gia_Ban_Tu ASC, Ma_SP ASC',
    'desc' => 'Gia_Ban_Tu DESC, Ma_SP ASC',
];
const CATALOG_PRICE = [
    'low' => 'Gia_Ban_Tu < 200000',
    'mid' => 'Gia_Ban_Tu BETWEEN 200000 AND 400000',
    'high' => 'Gia_Ban_Tu > 400000',
];

function danhSachDanhMucCongKhai(): array
{
    $stmt = database()->prepare('SELECT d.Ma_DM_SP, d.Ten_DM_SP, d.Mo_Ta FROM Danh_Muc_San_Pham d
        WHERE EXISTS (SELECT 1 FROM San_Pham p ' . CATALOG_ACTIVE_SKU_JOIN . '
            WHERE p.Ma_DM_SP = d.Ma_DM_SP AND ' . CATALOG_SELLABLE_PRODUCT . ')
        ORDER BY d.Ten_DM_SP, d.Ma_DM_SP');
    $stmt->execute();
    return $stmt->fetchAll();
}

function danhSachSanPhamCongKhai(
    ?string $categoryId,
    string $keyword,
    ?string $price,
    string $sort,
    int $page,
    int $pageSize
): array {
    $where = CATALOG_SELLABLE_PRODUCT;
    $params = [];
    if ($categoryId !== null) {
        $where .= ' AND p.Ma_DM_SP = :category';
        $params[':category'] = $categoryId;
    }
    if ($keyword !== '') {
        $where .= " AND p.Ten_SP LIKE :keyword ESCAPE '!'";
        $params[':keyword'] = '%' . strtr($keyword, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
    }
    $order = CATALOG_SORT[$sort];
    $having = $price === null ? '' : 'HAVING ' . CATALOG_PRICE[$price];
    // Mỗi sản phẩm chỉ có một dòng trước khi tính tổng và phân trang.
    $stmt = database()->prepare('WITH catalog AS (
            SELECT ' . CATALOG_PRODUCT_COLUMNS . ', MIN(s.Gia_Ban) AS Gia_Ban_Tu, MAX(s.Gia_Ban) AS Gia_Ban_Den
            FROM San_Pham p JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP ' . CATALOG_ACTIVE_SKU_JOIN . '
            WHERE ' . $where . '
            GROUP BY p.Ma_SP, d.Ma_DM_SP ' . $having . '
        ), page_items AS (
            SELECT * FROM catalog ORDER BY ' . $order . ' LIMIT :limit OFFSET :offset
        )
        SELECT page_items.*, counts.total_items
        FROM (SELECT COUNT(*) AS total_items FROM catalog) counts
        LEFT JOIN page_items ON TRUE ORDER BY ' . $order);
    foreach ($params as $parameter => $value) {
        $stmt->bindValue($parameter, $value, PDO::PARAM_STR);
    }
    $stmt->bindValue(':limit', $pageSize, PDO::PARAM_INT);
    $stmt->bindValue(':offset', ($page - 1) * $pageSize, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll();
    $total = (int) $rows[0]['total_items'];
    $items = [];
    foreach ($rows as $row) {
        if ($row['Ma_SP'] !== null) {
            unset($row['total_items']);
            $items[] = $row;
        }
    }
    return ['items' => $items, 'pagination' => [
        'page' => $page, 'page_size' => $pageSize, 'total_items' => $total,
        'total_pages' => intdiv($total, $pageSize) + (int) ($total % $pageSize !== 0),
    ]];
}

function chiTietSanPhamCongKhai(string $maSP): ?array
{
    $stmt = database()->prepare('SELECT ' . CATALOG_PRODUCT_COLUMNS . ', p.Mo_Ta,
            MIN(s.Gia_Ban) OVER () AS Gia_Ban_Tu, MAX(s.Gia_Ban) OVER () AS Gia_Ban_Den,
            s.Ma_SKU, s.Ten_Phan_Loai, s.Kich_Thuoc, s.Mau_Sac, s.Gia_Ban, s.Duong_Dan_Anh AS Anh_SKU
        FROM San_Pham p JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP ' . CATALOG_ACTIVE_SKU_JOIN . '
        WHERE p.Ma_SP = ? AND ' . CATALOG_SELLABLE_PRODUCT . ' ORDER BY s.Ma_SKU');
    $stmt->execute([$maSP]);
    $rows = $stmt->fetchAll();
    if ($rows === []) {
        return null;
    }
    $product = $rows[0];
    unset($product['Ma_SKU'], $product['Ten_Phan_Loai'], $product['Kich_Thuoc'],
        $product['Mau_Sac'], $product['Gia_Ban'], $product['Anh_SKU']);
    $product['skus'] = array_map(static fn (array $row): array => [
        'Ma_SKU' => $row['Ma_SKU'],
        'Ten_Phan_Loai' => $row['Ten_Phan_Loai'],
        'Kich_Thuoc' => $row['Kich_Thuoc'],
        'Mau_Sac' => $row['Mau_Sac'],
        'Gia_Ban' => $row['Gia_Ban'],
        'Duong_Dan_Anh' => $row['Anh_SKU'],
    ], $rows);
    return $product;
}

const MANAGED_PRODUCT_SORT = [
    'name_asc' => 'Ten_SP ASC, Ma_SP ASC', 'name_desc' => 'Ten_SP DESC, Ma_SP ASC',
    'code_asc' => 'Ma_SP ASC', 'code_desc' => 'Ma_SP DESC',
];
const PRODUCT_STATUS_VALUES = ['Hoạt Động', 'Ngừng Hoạt Động'];
const PRODUCT_TYPE_VALUES = ['Bán Hàng', 'Vật Tư', 'Cả Hai'];
const PRODUCT_CATEGORY_COLUMNS = 'd.Ma_DM_SP, d.Ten_DM_SP, d.Mo_Ta, d.Bien_Loi_Nhuan_Muc_Tieu,
    (SELECT COUNT(*) FROM San_Pham p WHERE p.Ma_DM_SP = d.Ma_DM_SP) AS So_San_Pham';
const SKU_READ_COLUMNS = 's.Ma_SKU, s.Ma_SP, s.Ten_Phan_Loai, s.Kich_Thuoc, s.Mau_Sac, s.Gia_Ban,
    s.Duong_Dan_Anh, s.Trang_Thai';

function danhSachDanhMucQuanTri(): array
{
    $stmt = database()->prepare('SELECT ' . PRODUCT_CATEGORY_COLUMNS . ' FROM Danh_Muc_San_Pham d
        ORDER BY d.Ten_DM_SP, d.Ma_DM_SP');
    $stmt->execute();
    return $stmt->fetchAll();
}

function timDanhMucTheoMa(string $id, bool $lock = false): ?array
{
    $stmt = database()->prepare('SELECT ' . PRODUCT_CATEGORY_COLUMNS . ' FROM Danh_Muc_San_Pham d WHERE d.Ma_DM_SP = ?'
        . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$id]);
    return $stmt->fetch() ?: null;
}

function danhSachSanPhamQuanTri(array $filters, int $page, int $size): array
{
    $conditions = [];
    $params = [];
    foreach (['Ma_DM_SP' => 'category_id', 'Loai_SP' => 'type', 'Trang_Thai' => 'status'] as $column => $key) {
        if ($filters[$key] !== null) {
            $conditions[] = "p.$column = ?";
            $params[] = $filters[$key];
        }
    }
    if ($filters['q'] !== '') {
        $needle = '%' . strtr($filters['q'], ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
        $conditions[] = "(p.Ma_SP LIKE ? ESCAPE '!' OR p.Ten_SP LIKE ? ESCAPE '!')";
        array_push($params, $needle, $needle);
    }
    $where = $conditions === [] ? '' : 'WHERE ' . implode(' AND ', $conditions);
    $order = MANAGED_PRODUCT_SORT[$filters['sort']];
    $stmt = database()->prepare('WITH products AS (
            SELECT ' . CATALOG_PRODUCT_COLUMNS . ', p.Loai_SP, p.Trang_Thai,
                COUNT(s.Ma_SKU) AS So_SKU, MIN(s.Gia_Ban) AS Gia_Ban_Tu, MAX(s.Gia_Ban) AS Gia_Ban_Den
            FROM San_Pham p JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP
            LEFT JOIN Phien_Ban_SP s ON s.Ma_SP = p.Ma_SP ' . $where . '
            GROUP BY p.Ma_SP, d.Ma_DM_SP
        ), page_rows AS (SELECT * FROM products ORDER BY ' . $order . ' LIMIT ? OFFSET ?)
        SELECT page_rows.*, totals.total_items FROM (SELECT COUNT(*) AS total_items FROM products) totals
        LEFT JOIN page_rows ON TRUE ORDER BY ' . $order);
    foreach ($params as $index => $value) {
        $stmt->bindValue($index + 1, $value, PDO::PARAM_STR);
    }
    $stmt->bindValue(count($params) + 1, $size, PDO::PARAM_INT);
    $stmt->bindValue(count($params) + 2, ($page - 1) * $size, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll();
    $total = (int) $rows[0]['total_items'];
    $items = [];
    foreach ($rows as $row) {
        if ($row['Ma_SP'] !== null) {
            unset($row['total_items']);
            $items[] = $row;
        }
    }
    return ['items' => $items, 'pagination' => ['page' => $page, 'page_size' => $size,
        'total_items' => $total, 'total_pages' => intdiv($total + $size - 1, $size)]];
}

function timSanPhamTheoMa(PDO $pdo, string $id, bool $lock = false): ?array
{
    $stmt = $pdo->prepare('SELECT ' . CATALOG_PRODUCT_COLUMNS . ', p.Loai_SP, p.Trang_Thai, p.Mo_Ta
        FROM San_Pham p JOIN Danh_Muc_San_Pham d ON d.Ma_DM_SP = p.Ma_DM_SP WHERE p.Ma_SP = ?'
        . ($lock ? ' FOR UPDATE OF p' : ''));
    $stmt->execute([$id]);
    return $stmt->fetch() ?: null;
}

function timSkuSanPham(PDO $pdo, string $id, bool $lock = false): ?array
{
    $stmt = $pdo->prepare('SELECT ' . SKU_READ_COLUMNS . ', p.Trang_Thai AS Trang_Thai_San_Pham, p.Loai_SP
        FROM Phien_Ban_SP s JOIN San_Pham p ON p.Ma_SP = s.Ma_SP WHERE s.Ma_SKU = ?' . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$id]);
    return $stmt->fetch() ?: null;
}

function danhSachSkuCuaSanPham(PDO $pdo, string $id, bool $lock = false): array
{
    $stmt = $pdo->prepare('SELECT ' . SKU_READ_COLUMNS . ' FROM Phien_Ban_SP s WHERE s.Ma_SP = ? ORDER BY s.Ma_SKU'
        . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$id]);
    return $stmt->fetchAll();
}

function coRangBuocNgungBan(PDO $pdo, string $id, ?string $maSKU = null): bool
{
    $scope = $maSKU === null ? 's.Ma_SP = ?' : 's.Ma_SKU = ?';
    $params = [$maSKU ?? $id];
    // Khóa cả dòng tồn bằng 0 để writer phải chờ đến khi giao dịch đổi trạng thái kết thúc.
    $stmt = $pdo->prepare("SELECT t.SL_Ton_Thuc_Te > 0 OR t.SL_Giu_Cho > 0
        FROM Phien_Ban_SP s JOIN Ton_Kho t ON t.Ma_SKU = s.Ma_SKU WHERE $scope FOR UPDATE OF t");
    $stmt->execute($params);
    if (in_array(true, array_map('boolval', $stmt->fetchAll(PDO::FETCH_COLUMN)), true)) {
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
    ] as $sql) {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        if ($stmt->fetchColumn() !== false) {
            return true;
        }
    }
    return false;
}

function luuBanGhiCatalog(PDO $pdo, string $entity, string $id, array $fields, bool $create = false): void
{
    [$table, $key] = match ($entity) {
        'category' => ['Danh_Muc_San_Pham', 'Ma_DM_SP'],
        'product' => ['San_Pham', 'Ma_SP'],
        'sku' => ['Phien_Ban_SP', 'Ma_SKU'],
    };
    if ($create) {
        $columns = implode(', ', array_keys($fields));
        $values = implode(', ', array_fill(0, count($fields), '?'));
        $pdo->prepare("INSERT INTO $table ($key, $columns) VALUES (?, $values)")->execute([$id, ...array_values($fields)]);
        return;
    }
    $assignments = implode(' = ?, ', array_keys($fields)) . ' = ?';
    $pdo->prepare("UPDATE $table SET $assignments WHERE $key = ?")->execute([...array_values($fields), $id]);
}

function trungPhanLoaiSku(PDO $pdo, string $maSP, string $id, array $variant): bool
{
    $stmt = $pdo->prepare('SELECT 1 FROM Phien_Ban_SP WHERE Ma_SP = ? AND Ma_SKU <> ?
        AND Ten_Phan_Loai = ? AND Kich_Thuoc <=> ? AND Mau_Sac <=> ? LIMIT 1 FOR UPDATE');
    $stmt->execute([$maSP, $id, $variant['Ten_Phan_Loai'], $variant['Kich_Thuoc'] ?? null, $variant['Mau_Sac'] ?? null]);
    return $stmt->fetchColumn() !== false;
}

function danhSachKhoKhoiTaoSku(PDO $pdo): array
{
    return $pdo->query("SELECT c.Trang_Thai AS branch_status, k.Ma_Kho, k.Trang_Thai AS warehouse_status
        FROM Chi_Nhanh c LEFT JOIN Kho k ON k.Ma_CN = c.Ma_CN ORDER BY c.Ma_CN FOR UPDATE OF c, k")->fetchAll();
}

function khoiTaoTonKhoSku(PDO $pdo, string $maSKU, array $cacMaKho): void
{
    $stmt = $pdo->prepare('INSERT INTO Ton_Kho (Ma_Kho, Ma_SKU) VALUES (?, ?)');
    foreach ($cacMaKho as $maKho) {
        $stmt->execute([$maKho, $maSKU]);
    }
}

function skuCoLichSuGiaoDich(PDO $pdo, string $id): bool
{
    foreach (['CT_Don_Hang', 'CT_PNH', 'CT_Kiem_Ke', 'Bien_Dong_TK', 'Hao_Hut_Vat_Tu'] as $table) {
        $stmt = $pdo->prepare("SELECT 1 FROM $table WHERE Ma_SKU = ? LIMIT 1 FOR UPDATE");
        $stmt->execute([$id]);
        if ($stmt->fetchColumn() !== false) {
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

// Tên PHP tương thích cho tích hợp nghiệp vụ kho.
function productRecord(PDO $pdo, string $id, bool $lock = false): ?array
{
    return timSanPhamTheoMa($pdo, $id, $lock);
}

function productSku(PDO $pdo, string $id, bool $lock = false): ?array
{
    return timSkuSanPham($pdo, $id, $lock);
}
