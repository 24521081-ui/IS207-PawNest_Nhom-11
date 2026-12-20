<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/XacThuc.php';
require_once __DIR__ . '/../Models/ChiNhanh.php';
require_once __DIR__ . '/../Services/DiaChiHanhChinh.php';

function layDanhSachChiNhanh(array $query = []): array
{
    yeuCauVaiTroNhanVien(['VT06']);
    return danhSachChiNhanh(tuKhoaChiNhanh($query['keyword'] ?? ''),
        isset($query['trang_thai']) ? trangThaiChiNhanh($query['trang_thai']) : null);
}

function layDanhSachChiNhanhHoatDong(array $query = []): array
{
    return danhSachChiNhanhHoatDong(tuKhoaChiNhanh($query['keyword'] ?? ''));
}

function maChiNhanh(mixed $value): string
{
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8') || trim($value) === ''
        || mb_strlen(trim($value), 'UTF-8') > 20 || preg_match('/[\x00-\x1F\x7F]/', $value)) {
        throw new LoiXacThuc('Mã chi nhánh không hợp lệ.', 400);
    }
    return trim($value);
}

function tuKhoaChiNhanh(mixed $value): string
{
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8') || mb_strlen($value, 'UTF-8') > 255) {
        throw new LoiXacThuc('Từ khóa phải là chuỗi tối đa 255 ký tự.', 400);
    }
    return trim($value);
}

function trangThaiChiNhanh(mixed $value): string
{
    if (!is_string($value) || !in_array($value, ['Hoạt Động', 'Ngừng Hoạt Động'], true)) {
        throw new LoiXacThuc('Trạng thái chi nhánh không hợp lệ.', 400);
    }
    return $value;
}

function duLieuChiNhanh(array $body, bool $create, string $role = 'VT06'): array
{
    $duocPhep = $role === 'VT05' ? ['SDT', 'Email'] : ['Ten_CN', 'Dia_Chi', 'Phuong_Xa', 'Tinh_Thanh', 'SDT', 'Email'];
    if (array_diff(array_keys($body), $duocPhep)) {
        throw new LoiXacThuc('Request chứa thuộc tính không được phép chỉnh sửa.', $role === 'VT05' ? 403 : 400);
    }
    if (($create && count($body) !== 6) || !$body) {
        throw new LoiXacThuc('Thiếu thuộc tính bắt buộc hoặc không có dữ liệu cập nhật.', 400);
    }
    $limits = ['Ten_CN' => 96, 'Dia_Chi' => 255, 'Phuong_Xa' => 100, 'Tinh_Thanh' => 100, 'SDT' => 20, 'Email' => 254];
    $duLieuDauVao = [];
    foreach ($body as $key => $value) {
        if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
            throw new LoiXacThuc('Thiếu hoặc sai kiểu trường ' . $key . '.', 400);
        }
        $value = trim(preg_replace('/\s+/u', ' ', $value));
        if ($value === '' || mb_strlen($value, 'UTF-8') > $limits[$key]) {
            throw new LoiXacThuc($key === 'Ten_CN'
                ? 'Tên chi nhánh bắt buộc và tối đa 96 ký tự để tên kho không vượt 100 ký tự.'
                : 'Trường ' . $key . ' bắt buộc và không được vượt ' . $limits[$key] . ' ký tự.', 400);
        }
        if ($key === 'Email' && (strlen($value) > 254 || filter_var($value, FILTER_VALIDATE_EMAIL) === false)) {
            throw new LoiXacThuc('Email không hợp lệ.', 400);
        }
        if ($key === 'SDT' && preg_match('/^0[0-9]{9}$/D', $value) !== 1) {
            throw new LoiXacThuc('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.', 400);
        }
        $duLieuDauVao[$key] = $value;
    }
    if ($create) {
        $duLieuDauVao = array_replace($duLieuDauVao, kiemTraDiaChiHanhChinh(
            $duLieuDauVao['Tinh_Thanh'], $duLieuDauVao['Phuong_Xa'], $duLieuDauVao['Dia_Chi']));
    }
    return $duLieuDauVao;
}

function dtoCongKhaiChiNhanh(array $row): array
{
    $dto = [];
    foreach (['Ma_CN', 'Ten_CN', 'Dia_Chi', 'Phuong_Xa', 'Tinh_Thanh', 'SDT', 'Email', 'Trang_Thai'] as $key) {
        $dto[$key] = $row[$key];
    }
    return $dto;
}

function chiNhanhKemKho(string $maCN, ?PDO $pdo = null, bool $khoa = false): array
{
    $pdo ??= database();
    $row = chiTietChiNhanh($maCN, $pdo, $khoa);
    if ($row === null) {
        throw new LoiXacThuc('Không tìm thấy chi nhánh.', 404);
    }
    $warehouse = layKhoTheoChiNhanh($maCN, $pdo, $khoa);
    if ($warehouse === null || $warehouse['Trang_Thai'] !== $row['Trang_Thai']) {
        throw new LoiChiNhanh('Liên kết hoặc trạng thái kho không hợp lệ.', 409,
            ['Ma_CN' => $maCN, 'blockers' => [['code' => 'WAREHOUSE_INCONSISTENT', 'message' => 'Cần kiểm tra dữ liệu kho.']]]);
    }
    return $row + ['Kho' => $warehouse];
}

function layChiTietChiNhanh(mixed $id): array
{
    yeuCauVaiTroNhanVien(['VT06']);
    return chiNhanhKemKho(maChiNhanh($id));
}

function layChiTietCongKhaiChiNhanh(mixed $id): array
{
    $row = chiTietChiNhanh(maChiNhanh($id));
    if ($row === null || $row['Trang_Thai'] !== 'Hoạt Động') {
        throw new LoiXacThuc('Không tìm thấy chi nhánh.', 404);
    }
    return dtoCongKhaiChiNhanh($row);
}

function layChiNhanhNhanVien(): array
{
    $nguoiDung = yeuCauVaiTroNhanVien(['VT02', 'VT03', 'VT04', 'VT05']);
    if ($nguoiDung['Ma_CN'] === null || !chiNhanhTonTai($nguoiDung['Ma_CN'])) {
        throw new LoiXacThuc('Tài khoản chưa được phân công chi nhánh hợp lệ.', 403);
    }
    $row = chiTietChiNhanh($nguoiDung['Ma_CN']);
    kiemTraPhamViDuLieu(null, $row['Ma_CN']);
    if ($nguoiDung['Ma_VT'] === 'VT05') {
        return chiNhanhKemKho($row['Ma_CN']);
    }
    $dto = dtoCongKhaiChiNhanh($row);
    if ($nguoiDung['Ma_VT'] === 'VT04') {
        $warehouse = layKhoTheoChiNhanh($row['Ma_CN']);
        if ($warehouse === null) {
            throw new LoiChiNhanh('Chi nhánh chưa có kho hợp lệ.');
        }
        $dto['Ma_Kho'] = $warehouse['Ma_Kho'];
    }
    return $dto;
}

// Controller sở hữu transaction cho ghi F12; không gọi bên trong transaction của consumer.
function giaoDichChiNhanh(callable $work): array
{
    $pdo = database();
    if ($pdo->inTransaction()) {
        throw new LogicException('Không mở transaction F12 lồng nhau.');
    }
    $cauLenh = $pdo->prepare("SELECT GET_LOCK('paw_nest:f12:write', 5)");
    $cauLenh->execute();
    if ((int) $cauLenh->fetchColumn() !== 1) {
        throw new LoiChiNhanh('Chi nhánh đang được cập nhật. Vui lòng thử lại.');
    }
    try {
        $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
        $pdo->beginTransaction();
        $ketQua = $work($pdo);
        $pdo->commit();
        return $ketQua;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    } finally {
        try {
            $pdo->query("SELECT RELEASE_LOCK('paw_nest:f12:write')")->fetchColumn();
        } catch (Throwable $e) {
            error_log('PawNest chi-nhanh lock: ' . get_class($e) . ' ' . $e->getCode());
        }
    }
}

function taoChiNhanh(array $body): array
{
    yeuCauVaiTroNhanVien(['VT06']);
    $duLieuDauVao = duLieuChiNhanh($body, true);
    return giaoDichChiNhanh(static function (PDO $pdo) use ($duLieuDauVao): array {
        $id = themChiNhanhVaKho($duLieuDauVao, $pdo);
        return chiNhanhKemKho($id, $pdo, true);
    });
}

function suaChiNhanh(array $body): array
{
    $nguoiDung = yeuCauVaiTroNhanVien(['VT05', 'VT06']);
    $id = maChiNhanh($body['Ma_CN'] ?? null);
    if ($nguoiDung['Ma_VT'] === 'VT05' && ($nguoiDung['Ma_CN'] === null || $nguoiDung['Ma_CN'] !== $id)) {
        throw new LoiXacThuc('Dữ liệu ngoài phạm vi được cấp quyền.', 403);
    }
    unset($body['Ma_CN']);
    $duLieuDauVao = duLieuChiNhanh($body, false, $nguoiDung['Ma_VT']);
    return giaoDichChiNhanh(static function (PDO $pdo) use ($id, $duLieuDauVao): array {
        $hienTai = chiNhanhKemKho($id, $pdo, true);
        kiemTraPhamViDuLieu(null, $hienTai['Ma_CN']);
        if (array_intersect(array_keys($duLieuDauVao), ['Dia_Chi', 'Phuong_Xa', 'Tinh_Thanh'])) {
            $diaChi = array_replace($hienTai, $duLieuDauVao);
            $duLieuDauVao = array_replace($duLieuDauVao, kiemTraDiaChiHanhChinh(
                $diaChi['Tinh_Thanh'], $diaChi['Phuong_Xa'], $diaChi['Dia_Chi']));
            kiemTraTrungDiaChiChiNhanh(array_replace($hienTai, $duLieuDauVao), $id, $pdo);
        }
        capNhatBanGhiChiNhanh($id, $duLieuDauVao, $pdo);
        return chiNhanhKemKho($id, $pdo);
    });
}

function kiemTraNgungChiNhanh(mixed $id): array
{
    yeuCauVaiTroNhanVien(['VT06']);
    return kiemTraDieuKienNgungHoatDong(maChiNhanh($id));
}

function doiTrangThaiChiNhanh(array $body): array
{
    yeuCauVaiTroNhanVien(['VT06']);
    if (array_diff(array_keys($body), ['Ma_CN', 'Trang_Thai'])) {
        throw new LoiXacThuc('Request chứa thuộc tính ngoài contract.', 400);
    }
    $id = maChiNhanh($body['Ma_CN'] ?? null);
    $state = trangThaiChiNhanh($body['Trang_Thai'] ?? null);
    return giaoDichChiNhanh(static function (PDO $pdo) use ($id, $state): array {
        $hienTai = chiNhanhKemKho($id, $pdo, true);
        if ($hienTai['Trang_Thai'] === $state) {
            return $hienTai;
        }
        if ($state === 'Ngừng Hoạt Động') {
            $check = kiemTraDieuKienNgungHoatDong($id, $pdo, true);
            if (!$check['can_deactivate']) {
                throw new LoiChiNhanh('Chi nhánh chưa đủ điều kiện ngừng hoạt động.', 409, $check);
            }
        }
        capNhatTrangThaiChiNhanhKho($id, $state, $pdo);
        return chiNhanhKemKho($id, $pdo);
    });
}
