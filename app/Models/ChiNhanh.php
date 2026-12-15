<?php
declare(strict_types=1);
require_once __DIR__ . '/../../Config/database.php';

class LoiChiNhanh extends RuntimeException
{
    public function __construct(string $message, int $status = 409, public readonly ?array $data = null)
    {
        parent::__construct($message, $status);
    }
}

function danhSachChiNhanh(string $keyword = '', ?string $trangThai = null, ?PDO $pdo = null): array
{
    return truyVanDanhSachChiNhanh(false, $keyword, $trangThai, $pdo ?? database());
}

function danhSachChiNhanhHoatDong(string $keyword = '', ?PDO $pdo = null): array
{
    return truyVanDanhSachChiNhanh(true, $keyword, 'Hoạt Động', $pdo ?? database());
}

function truyVanDanhSachChiNhanh(bool $public, string $keyword, ?string $trangThai, PDO $pdo): array
{
    $cacTruong = $public ? 'Ma_CN, Ten_CN, Dia_Chi, Phuong_Xa, Tinh_Thanh, SDT, Email, Trang_Thai'
        : 'Ma_CN, Ten_CN, Dia_Chi, SDT, Email, Trang_Thai, Ngay_Tao, Ngay_Cap_Nhat, Phuong_Xa, Tinh_Thanh';
    $dieuKienLoc = [];
    $thamSoTruyVan = [];
    if ($trangThai !== null) {
        $dieuKienLoc[] = 'Trang_Thai = ?';
        $thamSoTruyVan[] = $trangThai;
    }
    if ($keyword !== '') {
        $dieuKienLoc[] = "(Ma_CN LIKE ? ESCAPE '!' OR Ten_CN LIKE ? ESCAPE '!'
            OR CONCAT_WS(' ', Dia_Chi, Phuong_Xa, Tinh_Thanh) LIKE ? ESCAPE '!')";
        $value = '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $keyword) . '%';
        array_push($thamSoTruyVan, $value, $value, $value);
    }
    $cauLenh = $pdo->prepare('SELECT ' . $cacTruong . ' FROM Chi_Nhanh'
        . ($dieuKienLoc ? ' WHERE ' . implode(' AND ', $dieuKienLoc) : '') . ' ORDER BY Ma_CN ASC');
    $cauLenh->execute($thamSoTruyVan);
    return $cauLenh->fetchAll(PDO::FETCH_ASSOC);
}

function chiNhanhYeuCauTransaction(PDO $pdo): void
{
    if (!$pdo->inTransaction()) {
        throw new LogicException('Thao tác này cần transaction của caller.');
    }
}

function chiTietChiNhanh(string $maCN, ?PDO $pdo = null, bool $khoa = false): ?array
{
    $pdo ??= database();
    if ($khoa) {
        chiNhanhYeuCauTransaction($pdo);
    }
    $cauLenh = $pdo->prepare('SELECT Ma_CN, Ten_CN, Dia_Chi, SDT, Email, Trang_Thai,
            Ngay_Tao, Ngay_Cap_Nhat, Phuong_Xa, Tinh_Thanh
        FROM Chi_Nhanh WHERE Ma_CN = ?' . ($khoa ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$maCN]);
    return $cauLenh->fetch(PDO::FETCH_ASSOC) ?: null;
}

function chiNhanhTonTai(string $maCN, ?PDO $pdo = null): bool
{
    return chiTietChiNhanh($maCN, $pdo) !== null;
}

function chiNhanhHoatDong(string $maCN, ?PDO $pdo = null): bool
{
    $dong = chiTietChiNhanh($maCN, $pdo);
    return $dong !== null && $dong['Trang_Thai'] === 'Hoạt Động';
}

function layKhoTheoChiNhanh(string $maCN, ?PDO $pdo = null, bool $khoa = false): ?array
{
    $pdo ??= database();
    if ($khoa) {
        chiNhanhYeuCauTransaction($pdo);
    }
    $cauLenh = $pdo->prepare('SELECT Ma_Kho, Ma_CN, Ten_Kho, Trang_Thai FROM Kho WHERE Ma_CN = ?'
        . ($khoa ? ' FOR UPDATE' : ''));
    $cauLenh->execute([$maCN]);
    return $cauLenh->fetch(PDO::FETCH_ASSOC) ?: null;
}

// Consumer gọi trước mọi ghi nghiệp vụ, dùng cùng PDO và giữ khóa tới commit/rollback.
function khoaChiNhanhHoatDong(string $maCN, PDO $pdo): array
{
    chiNhanhYeuCauTransaction($pdo);
    $dong = chiTietChiNhanh($maCN, $pdo, true);
    if ($dong === null) {
        throw new LoiChiNhanh('Không tìm thấy chi nhánh.', 404);
    }
    $kho = layKhoTheoChiNhanh($maCN, $pdo, true);
    if ($dong['Trang_Thai'] !== 'Hoạt Động' || $kho === null || $kho['Trang_Thai'] !== 'Hoạt Động') {
        throw new LoiChiNhanh('Chi nhánh hoặc kho không sẵn sàng phát sinh giao dịch.');
    }
    return $dong + ['Kho' => $kho];
}

function chuanHoaDiaChiChiNhanh(string $value): string
{
    return mb_strtolower(trim(preg_replace('/\s+/u', ' ', $value)), 'UTF-8');
}

function kiemTraTrungDiaChiChiNhanh(array $input, ?string $exclude, PDO $pdo): void
{
    $cauLenh = $pdo->prepare('SELECT Ma_CN, Dia_Chi, Phuong_Xa, Tinh_Thanh FROM Chi_Nhanh ORDER BY Ma_CN');
    $cauLenh->execute();
    $cacTruong = ['Dia_Chi', 'Phuong_Xa', 'Tinh_Thanh'];
    $key = array_map(static fn($field) => chuanHoaDiaChiChiNhanh($input[$field]), $cacTruong);
    foreach ($cauLenh->fetchAll(PDO::FETCH_ASSOC) as $dong) {
        if ($dong['Ma_CN'] !== $exclude
            && array_map(static fn($field) => chuanHoaDiaChiChiNhanh($dong[$field]), $cacTruong) === $key) {
            throw new LoiChiNhanh('Địa chỉ chi nhánh đã tồn tại.');
        }
    }
}

// Chỉ dùng dưới khóa ghi F12; so sánh phần số bằng chuỗi để không tràn số nguyên.
function sinhMaChiNhanhKho(PDO $pdo, bool $kho = false): string
{
    chiNhanhYeuCauTransaction($pdo);
    $lock = $pdo->query("SELECT IS_USED_LOCK('paw_nest:f12:write') = CONNECTION_ID()")->fetchColumn();
    if ((int) $lock !== 1) {
        throw new LogicException('Sinh mã cần khóa ghi F12.');
    }
    $table = $kho ? 'Kho' : 'Chi_Nhanh';
    $cot = $kho ? 'Ma_Kho' : 'Ma_CN';
    $prefix = $kho ? 'K' : 'CN';
    $max = '0';
    foreach ($pdo->query("SELECT $cot FROM $table")->fetchAll(PDO::FETCH_COLUMN) as $maBanGhi) {
        if (preg_match('/^' . $prefix . '([0-9]+)$/D', $maBanGhi, $match)) {
            $number = ltrim($match[1], '0') ?: '0';
            if (strlen($number) > strlen($max) || (strlen($number) === strlen($max) && strcmp($number, $max) > 0)) {
                $max = $number;
            }
        }
    }
    $next = $max;
    $carry = true;
    for ($i = strlen($next) - 1; $i >= 0 && $carry; $i--) {
        if ($next[$i] === '9') {
            $next[$i] = '0';
        } else {
            $next[$i] = (string) ((int) $next[$i] + 1);
            $carry = false;
        }
    }
    if ($carry) {
        $next = '1' . $next;
    }
    $maBanGhi = $prefix . str_pad($next, 2, '0', STR_PAD_LEFT);
    if (strlen($maBanGhi) > 20) {
        throw new LoiChiNhanh('Đã hết phạm vi mã định danh chi nhánh hoặc kho.');
    }
    return $maBanGhi;
}

function themChiNhanhVaKho(array $input, PDO $pdo): string
{
    chiNhanhYeuCauTransaction($pdo);
    kiemTraTrungDiaChiChiNhanh($input, null, $pdo);
    $maCN = sinhMaChiNhanhKho($pdo);
    $maKho = sinhMaChiNhanhKho($pdo, true);
    $cauLenh = $pdo->prepare("INSERT INTO Chi_Nhanh (Ma_CN, Ten_CN, Dia_Chi, Phuong_Xa, Tinh_Thanh, SDT, Email, Trang_Thai)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Hoạt Động')");
    $cauLenh->execute([$maCN, $input['Ten_CN'], $input['Dia_Chi'], $input['Phuong_Xa'], $input['Tinh_Thanh'], $input['SDT'], $input['Email']]);
    $cauLenh = $pdo->prepare("INSERT INTO Kho (Ma_Kho, Ma_CN, Ten_Kho, Trang_Thai) VALUES (?, ?, ?, 'Hoạt Động')");
    $cauLenh->execute([$maKho, $maCN, 'Kho ' . $input['Ten_CN']]);
    return $maCN;
}

function capNhatBanGhiChiNhanh(string $maCN, array $input, PDO $pdo): void
{
    chiNhanhYeuCauTransaction($pdo);
    $duocPhep = ['Ten_CN', 'Dia_Chi', 'Phuong_Xa', 'Tinh_Thanh', 'SDT', 'Email'];
    if (!$input || array_diff(array_keys($input), $duocPhep)) {
        throw new LogicException('Thuộc tính cập nhật không hợp lệ.');
    }
    $set = implode(', ', array_map(static fn($key) => "$key = ?", array_keys($input)));
    $cauLenh = $pdo->prepare('UPDATE Chi_Nhanh SET ' . $set . ' WHERE Ma_CN = ?');
    $cauLenh->execute([...array_values($input), $maCN]);
    if (isset($input['Ten_CN'])) {
        $cauLenh = $pdo->prepare('UPDATE Kho SET Ten_Kho = ? WHERE Ma_CN = ?');
        $cauLenh->execute(['Kho ' . $input['Ten_CN'], $maCN]);
    }
}

function capNhatTrangThaiChiNhanhKho(string $maCN, string $trangThai, PDO $pdo): void
{
    chiNhanhYeuCauTransaction($pdo);
    $cauLenh = $pdo->prepare('UPDATE Chi_Nhanh SET Trang_Thai = ? WHERE Ma_CN = ?');
    $cauLenh->execute([$trangThai, $maCN]);
    $cauLenh = $pdo->prepare('UPDATE Kho SET Trang_Thai = ? WHERE Ma_CN = ?');
    $cauLenh->execute([$trangThai, $maCN]);
}

function kiemTraDieuKienNgungHoatDong(string $maCN, ?PDO $pdo = null, bool $khoa = false): array
{
    $pdo ??= database();
    if ($khoa) {
        chiNhanhYeuCauTransaction($pdo);
    }
    $dong = chiTietChiNhanh($maCN, $pdo, $khoa);
    if ($dong === null) {
        throw new LoiChiNhanh('Không tìm thấy chi nhánh.', 404);
    }
    $warehouse = layKhoTheoChiNhanh($maCN, $pdo, $khoa);
    $blockers = [];
    if ($warehouse === null || $warehouse['Trang_Thai'] !== $dong['Trang_Thai']) {
        $blockers[] = ['code' => 'WAREHOUSE_INCONSISTENT', 'message' => 'Liên kết hoặc trạng thái kho không hợp lệ.', 'count' => 1];
    }
    $checks = [
        ['OPEN_ORDERS', 'Chi nhánh còn đơn hàng chưa kết thúc.',
            "SELECT Ma_DH FROM Don_Hang WHERE Ma_CN = ? AND Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy')", [$maCN]],
        ['OPEN_BOOKINGS', 'Chi nhánh còn lịch đặt chưa kết thúc.',
            "SELECT Ma_DL FROM Dat_Lich WHERE Ma_CN = ? AND Trang_Thai NOT IN ('Hoàn Thành','Đã Hủy','Từ Chối')", [$maCN]],
        ['ACTIVE_STAYS', 'Chi nhánh còn lượt lưu trú chưa trả.',
            "SELECT c.Ma_CT_DP FROM CT_Dat_Phong c JOIN Phong p ON p.Ma_Phong = c.Ma_Phong
                WHERE p.Ma_CN = ? AND (c.Trang_Thai = 'Đang Lưu Trú'
                OR (c.Nhan_Phong_Thuc_Te IS NOT NULL AND c.Tra_Phong_Thuc_Te IS NULL))", [$maCN]],
    ];
    if ($warehouse !== null) {
        $maKho = $warehouse['Ma_Kho'];
        array_push($checks,
            ['PENDING_WAREHOUSE_DOCUMENTS', 'Kho còn chứng từ chưa xử lý.',
                "SELECT Ma_PNH FROM Phieu_NH WHERE Ma_Kho = ? AND Trang_Thai = 'Nháp'", [$maKho]],
            ['PENDING_WAREHOUSE_DOCUMENTS', 'Kho còn chứng từ chưa xử lý.',
                "SELECT Ma_PKK FROM Phieu_Kiem_Ke WHERE Ma_Kho = ? AND Trang_Thai = 'Nháp'", [$maKho]],
            ['PENDING_WAREHOUSE_DOCUMENTS', 'Kho còn chứng từ chưa xử lý.',
                "SELECT Ma_HH FROM Hao_Hut_Vat_Tu WHERE Ma_Kho = ? AND (Trang_Thai = 'Chờ Duyệt' OR Trang_Thai IS NULL)", [$maKho]],
            ['PENDING_WAREHOUSE_DOCUMENTS', 'Kho còn chứng từ chưa xử lý.',
                "SELECT t.Ma_TH FROM Tra_Hang t JOIN Don_Hang d ON d.Ma_DH = t.Ma_DH
                    WHERE d.Ma_CN = ? AND t.Trang_Thai IN ('Chờ Duyệt','Đã Duyệt')", [$maCN]],
            ['HELD_STOCK', 'Kho còn số lượng giữ chỗ khác 0.',
                'SELECT Ma_SKU FROM Ton_Kho WHERE Ma_Kho = ? AND SL_Giu_Cho <> 0', [$maKho]],
            ['PHYSICAL_STOCK', 'Kho còn tồn thực tế khác 0.',
                'SELECT Ma_SKU FROM Ton_Kho WHERE Ma_Kho = ? AND SL_Ton_Thuc_Te <> 0', [$maKho]]);
    }
    foreach ($checks as [$code, $message, $cauSql, $thamSoTruyVan]) {
        $cauLenh = $pdo->prepare($cauSql . ($khoa ? ' FOR UPDATE' : ''));
        $cauLenh->execute($thamSoTruyVan);
        $count = count($cauLenh->fetchAll(PDO::FETCH_COLUMN));
        if ($count > 0) {
            $chiSo = array_search($code, array_column($blockers, 'code'), true);
            if ($chiSo === false) {
                $blockers[] = ['code' => $code, 'message' => $message, 'count' => $count];
            } else {
                $blockers[$chiSo]['count'] += $count;
            }
        }
    }
    return ['Ma_CN' => $maCN, 'can_deactivate' => $blockers === [], 'blockers' => $blockers];
}
