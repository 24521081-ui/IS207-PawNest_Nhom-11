<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/Auth.php';
require_once __DIR__ . '/../Models/ThuCung.php';

function docMaThuCung(mixed $id): string
{
    if (!is_string($id) || preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $id) !== 1) {
        throw new AuthError('Mã thú cưng không hợp lệ.', 400);
    }
    return $id;
}

function kiemTraDuLieuThuCung(array $body, bool $creating): array
{
    $rules = [
        'name' => ['Ten_TC', 100],
        'species' => ['Loai', 30],
        'breed' => ['Giong', 100],
        'sex' => ['Gioi_Tinh', 15],
        'birth_date' => ['Ngay_Sinh', 10],
        'weight_kg' => ['Can_Nang_Kg', 7],
        'health_notes' => ['Ghi_Chu_Suc_Khoe', 65535],
    ];
    if ($body === [] || array_diff(array_keys($body), array_keys($rules))) {
        throw new AuthError('Yêu cầu thiếu dữ liệu hoặc chứa trường thú cưng không được hỗ trợ.', 400);
    }

    $fields = [];
    foreach ($rules as $key => [$column, $limit]) {
        $required = $key === 'name' || $key === 'species';
        if (!array_key_exists($key, $body)) {
            if ($creating && $required) {
                throw new AuthError("Thiếu trường $key.", 400);
            }
            continue;
        }
        $raw = $body[$key];
        if ($raw === null && !$required) {
            $fields[$column] = null;
            continue;
        }
        if (!is_string($raw) || str_contains($raw, "\0") || trim($raw) === '') {
            throw new AuthError("Trường $key phải là chuỗi hợp lệ.", 400);
        }
        $value = trim($raw);
        $length = $key === 'health_notes' ? strlen($value) : mb_strlen($value, 'UTF-8');
        if ($length > $limit) {
            throw new AuthError("Trường $key vượt quá độ dài cho phép.", 400);
        }
        $fields[$column] = $value;
    }

    if (isset($fields['Loai']) && !in_array($fields['Loai'], ['Chó', 'Mèo'], true)) {
        throw new AuthError('Loài thú cưng phải là Chó hoặc Mèo.', 400);
    }
    if (isset($fields['Ngay_Sinh'])) {
        $date = $fields['Ngay_Sinh'];
        $today = (new DateTimeImmutable('today', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('Y-m-d');
        if (!preg_match('/\A([1-9][0-9]{3})-([0-9]{2})-([0-9]{2})\z/', $date, $parts) ||
            !checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1]) || $date > $today) {
            throw new AuthError('Ngày sinh phải hợp lệ, theo dạng YYYY-MM-DD và không vượt quá ngày hiện tại.', 400);
        }
    }
    if (isset($fields['Can_Nang_Kg'])) {
        $weight = $fields['Can_Nang_Kg'];
        if (!preg_match('/\A[0-9]{1,4}(?:\.[0-9]{1,2})?\z/', $weight) || trim($weight, '0.') === '') {
            throw new AuthError('Cân nặng phải lớn hơn 0, tối đa 9999.99 kg và có tối đa hai chữ số thập phân.', 400);
        }
    }
    return $fields;
}

function xuLyYeuCauThuCung(string $action, mixed $queryId, array $body): ?array
{
    $maKH = requireRole(['VT01'])['Ma_KH'];
    if ($maKH === null) {
        throw new AuthError('Tài khoản chưa có hồ sơ khách hàng.', 403);
    }
    if ($action === 'danh-sach' || $action === 'ngung-hoat-dong') {
        return danhSachThuCungCuaKhachHang($maKH, $action === 'danh-sach');
    }

    $maTC = $action === 'them' ? null : docMaThuCung($queryId);
    $notFound = 'Không tìm thấy hồ sơ thú cưng.';
    if ($action === 'chi-tiet') {
        $pet = timThuCungCuaKhachHang($maKH, $maTC);
        if ($pet === null || !$pet['Dang_Hoat_Dong']) {
            throw new AuthError($notFound, 404);
        }
        return $pet;
    }
    $lifecycle = in_array($action, ['xoa', 'khoi-phuc'], true);
    if ($lifecycle && $body !== []) {
        throw new AuthError('Yêu cầu này không nhận trường dữ liệu.', 400);
    }
    $fields = $lifecycle ? [] : kiemTraDuLieuThuCung($body, $action === 'them');

    $db = database();
    $db->beginTransaction();
    try {
        if ($action === 'them') {
            $maTC = themThuCungCuaKhachHang($maKH, $fields);
        } else {
            $pet = timThuCungCuaKhachHang($maKH, $maTC, true) ?? throw new AuthError($notFound, 404);
            if ($lifecycle) {
                $booking = layTrangThaiLichDatCuaThuCung($maTC);
                if ($booking['has_open_work']) {
                    throw new AuthError('Thú cưng còn lịch hoặc công việc chăm sóc chưa hoàn tất.', 409);
                }
                if ($action === 'xoa') {
                    if ($booking['has_history']) {
                        capNhatTrangThaiThuCung($maKH, $maTC, false);
                    } else {
                        xoaThuCungCuaKhachHang($maKH, $maTC);
                    }
                    $db->commit();
                    return null;
                }
                capNhatTrangThaiThuCung($maKH, $maTC, true);
            } else {
                if (!$pet['Dang_Hoat_Dong']) {
                    throw new AuthError($notFound, 404);
                }
                capNhatThuCungCuaKhachHang($maKH, $maTC, $fields);
            }
        }

        $pet = timThuCungCuaKhachHang($maKH, $maTC) ?? throw new RuntimeException('Không đọc được hồ sơ thú cưng sau khi ghi.');
        $db->commit();
        return $pet;
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        if ($e instanceof PDOException && in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213, 1451], true)) {
            throw new AuthError('Dữ liệu thú cưng đang thay đổi hoặc còn được tham chiếu.', 409);
        }
        throw $e;
    }
}
