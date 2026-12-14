<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

const CUSTOMER_READ_COLUMNS = 'k.Ma_KH, k.Ho_Ten, k.SDT, k.Email, t.Ma_TK, t.Trang_Thai AS Trang_Thai_Tai_Khoan';
const CUSTOMER_READ_FROM = "FROM Khach_Hang k LEFT JOIN Tai_Khoan t ON t.Ma_TK = k.Ma_TK AND t.Ma_VT = 'VT01'";
const CUSTOMER_VALID_LINK = '(k.Ma_TK IS NULL OR t.Ma_TK IS NOT NULL)';
const CUSTOMER_BRANCH_SCOPE = '(EXISTS (SELECT 1 FROM Don_Hang dh WHERE dh.Ma_KH = k.Ma_KH AND dh.Ma_CN = ?)
    OR EXISTS (SELECT 1 FROM Dat_Lich dl WHERE dl.Ma_KH = k.Ma_KH AND dl.Ma_CN = ?))';
const CUSTOMER_LIST_SORT = [
    'name_asc' => 'Ho_Ten ASC, Ma_KH ASC',
    'name_desc' => 'Ho_Ten DESC, Ma_KH ASC',
    'code_asc' => 'Ma_KH ASC',
    'code_desc' => 'Ma_KH DESC',
];

// Chi nhánh và quyền phải được caller xác định trước. Hàm đọc dùng PDO của caller.
function timHoSoKhachHang(PDO $pdo, string $maKH, ?string $maCN = null, bool $lock = false): ?array
{
    $sql = 'SELECT ' . CUSTOMER_READ_COLUMNS . ' ' . CUSTOMER_READ_FROM . ' WHERE k.Ma_KH = ? AND ' . CUSTOMER_VALID_LINK;
    $params = [$maKH];
    if ($maCN !== null) {
        $sql .= ' AND ' . CUSTOMER_BRANCH_SCOPE;
        array_push($params, $maCN, $maCN);
    }
    $stmt = $pdo->prepare($sql . ($lock ? ' FOR UPDATE OF k' : ''));
    $stmt->execute($params);
    return $stmt->fetch() ?: null;
}

function themHoSoKhachTaiQuay(PDO $pdo, string $id, array $fields): void
{
    $columns = implode(', ', array_keys($fields));
    $values = implode(', ', array_fill(0, count($fields), '?'));
    $stmt = $pdo->prepare("INSERT INTO Khach_Hang (Ma_KH, $columns) VALUES (?, $values)");
    $stmt->execute([$id, ...array_values($fields)]);
}

function capNhatHoSoKhachTaiQuay(PDO $pdo, string $id, array $fields): void
{
    $assignments = implode(' = ?, ', array_keys($fields)) . ' = ?';
    $stmt = $pdo->prepare("UPDATE Khach_Hang SET $assignments WHERE Ma_KH = ?");
    $stmt->execute([...array_values($fields), $id]);
}

function danhSachKhachHang(?string $maCN, bool $supportOnly, array $filters, int $page, int $size): array
{
    $where = CUSTOMER_VALID_LINK;
    $params = [];
    if ($maCN !== null) {
        $where .= ' AND ' . CUSTOMER_BRANCH_SCOPE;
        array_push($params, $maCN, $maCN);
    }
    if ($filters['account'] === 'linked') {
        $where .= ' AND t.Ma_TK IS NOT NULL';
    } elseif ($filters['account'] === 'unlinked') {
        $where .= ' AND k.Ma_TK IS NULL';
    }
    if ($filters['q'] !== '') {
        $needle = '%' . strtr($filters['q'], ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
        $where .= " AND (k.Ma_KH LIKE ? ESCAPE '!' OR k.Ho_Ten LIKE ? ESCAPE '!' OR k.SDT LIKE ? ESCAPE '!'";
        array_push($params, $needle, $needle, $needle);
        if (!$supportOnly) {
            $where .= " OR k.Email LIKE ? ESCAPE '!'";
            $params[] = $needle;
        }
        $where .= ')';
    }

    $columns = $supportOnly ? 'k.Ma_KH, k.Ho_Ten, k.SDT' : CUSTOMER_READ_COLUMNS;
    $order = CUSTOMER_LIST_SORT[$filters['sort']];
    $stmt = database()->prepare('WITH directory AS (SELECT ' . $columns . ' ' . CUSTOMER_READ_FROM . ' WHERE ' . $where . '),
        page_rows AS (SELECT * FROM directory ORDER BY ' . $order . ' LIMIT ? OFFSET ?)
        SELECT page_rows.*, totals.total_items FROM (SELECT COUNT(*) AS total_items FROM directory) totals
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
        if ($row['Ma_KH'] !== null) {
            unset($row['total_items']);
            $items[] = $row;
        }
    }
    return ['items' => $items, 'pagination' => ['page' => $page, 'page_size' => $size,
        'total_items' => $total, 'total_pages' => intdiv($total + $size - 1, $size)]];
}

// Tên PHP tương thích cho tích hợp tra cứu khách hàng.
function customerRecord(PDO $pdo, string $customerId, ?string $branchId = null, bool $lock = false): ?array
{
    return timHoSoKhachHang($pdo, $customerId, $branchId, $lock);
}
