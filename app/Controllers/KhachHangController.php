<?php
declare(strict_types=1);
require_once __DIR__ . '/XacThucController.php';
require_once __DIR__ . '/../Models/KhachHang.php';

function docMaDanhBaKhachHang(mixed $value, string $field): string
{
    if (!is_string($value) || preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $value) !== 1) {
        throw new AuthError("Tham số $field không hợp lệ.", 400);
    }
    return $value;
}

function docPhanTrangKhachHang(mixed $value, string $field, int $max): int
{
    if (!is_string($value) || !preg_match('/\A[1-9][0-9]{0,4}\z/', $value) || (int) $value > $max) {
        throw new AuthError("Tham số $field phải là số nguyên từ 1 đến $max.", 400);
    }
    return (int) $value;
}

function kiemTraDuLieuKhachTaiQuay(array $body, bool $create): array
{
    $rules = ['name' => ['Ho_Ten', 100], 'phone' => ['SDT', 10], 'email' => ['Email', 254],
        'address' => ['Dia_Chi', 255], 'notes' => ['Ghi_Chu', 65535]];
    if (!$body || array_diff(array_keys($body), array_keys($rules)) || ($create && !isset($body['name']))) {
        throw new AuthError('Thiếu tên khách hàng hoặc yêu cầu chứa trường không được hỗ trợ.', 400);
    }
    $fields = [];
    foreach ($body as $key => $raw) {
        [$column, $limit] = $rules[$key];
        if ($raw === null && $key !== 'name') {
            $fields[$column] = null;
            continue;
        }
        if (!is_string($raw) || !mb_check_encoding($raw, 'UTF-8') || str_contains($raw, "\0")) {
            throw new AuthError("Trường $key không hợp lệ.", 400);
        }
        $value = trim($raw);
        if ($value === '' || ($key === 'notes' ? strlen($value) : mb_strlen($value, 'UTF-8')) > $limit ||
            ($key === 'phone' && !soDienThoaiHopLe($value)) || ($key === 'email' && !emailHopLe($value))) {
            throw new AuthError("Trường $key không hợp lệ.", 400);
        }
        $fields[$column] = $value;
    }
    return $fields;
}

function luuHoSoKhachTaiQuay(array $actor, ?string $branch, ?string $id, array $fields): array
{
    $db = database();
    $db->beginTransaction();
    try {
        if (timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true) === null) {
            throw new AuthError('Phiên đăng nhập đã hết hiệu lực.', 401);
        }
        if ($id === null) {
            $id = 'KH' . bin2hex(random_bytes(9));
            themHoSoKhachTaiQuay($db, $id, $fields);
        } else {
            $record = timHoSoKhachHang($db, $id, $branch, true)
                ?? throw new AuthError('Không tìm thấy khách hàng trong phạm vi được phép.', 404);
            if ($record['Ma_TK'] !== null && array_diff(array_keys($fields), ['Dia_Chi', 'Ghi_Chu'])) {
                throw new AuthError('Hồ sơ online chỉ cho phép sửa địa chỉ và ghi chú tại quầy.', 409);
            }
            capNhatHoSoKhachTaiQuay($db, $id, $fields);
        }
        $record = timHoSoKhachHang($db, $id) ?? throw new RuntimeException('Không đọc được hồ sơ khách hàng sau khi ghi.');
        $db->commit();
        return $record;
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        if ($e instanceof PDOException && in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213], true)) {
            throw new AuthError('Dữ liệu đang thay đổi. Vui lòng thử lại.', 409);
        }
        throw $e;
    }
}

function xuLyYeuCauKhachHang(string $action, array $query, array $body = []): array
{
    $actor = requireRole(['VT02', 'VT05', 'VT06']);
    $global = $actor['Ma_VT'] === 'VT06';
    $supportOnly = $actor['Ma_VT'] === 'VT02';
    if ($actor['Ma_NV'] === null || (!$global && $actor['Ma_CN'] === null)) {
        throw new AuthError('Tài khoản chưa có hồ sơ nhân viên hoặc chi nhánh phù hợp.', 403);
    }
    $branch = $global ? null : $actor['Ma_CN'];
    $allowed = match ($action) {
        'chi-tiet', 'cap-nhat' => ['action', 'id'],
        'them' => ['action'],
        default => ['action', 'q', 'branch_id', 'account', 'sort', 'page', 'page_size'],
    };
    if (array_diff(array_keys($query), $allowed)) {
        throw new AuthError('Yêu cầu chứa tham số ngoài hợp đồng tra cứu khách hàng.', 400);
    }
    if ($action !== 'danh-sach') {
        $id = $action === 'them' ? null : docMaDanhBaKhachHang($query['id'] ?? null, 'id');
        $record = $action === 'chi-tiet'
            ? timHoSoKhachHang(database(), $id, $branch) ?? throw new AuthError('Không tìm thấy khách hàng trong phạm vi được phép.', 404)
            : luuHoSoKhachTaiQuay($actor, $branch, $id, kiemTraDuLieuKhachTaiQuay($body, $action === 'them'));
        if ($supportOnly) {
            return ['Ma_KH' => $record['Ma_KH'], 'Ho_Ten' => $record['Ho_Ten'], 'SDT' => $record['SDT']];
        }
        return $record;
    }

    if (isset($query['branch_id'])) {
        $requestedBranch = docMaDanhBaKhachHang($query['branch_id'], 'branch_id');
        if ($global) {
            $branch = $requestedBranch;
        } else {
            requireDataScope(null, $requestedBranch);
        }
    }
    $account = $query['account'] ?? null;
    if ($account !== null) {
        if ($supportOnly) {
            throw new AuthError('Vai trò này không được lọc theo tài khoản online.', 403);
        }
        if (!in_array($account, ['linked', 'unlinked'], true)) {
            throw new AuthError('Bộ lọc tài khoản không hợp lệ.', 400);
        }
    }
    $q = $query['q'] ?? '';
    if (!is_string($q) || !mb_check_encoding($q, 'UTF-8') || str_contains($q, "\0") || mb_strlen(trim($q), 'UTF-8') > 254) {
        throw new AuthError('Tham số q phải là chuỗi UTF-8 tối đa 254 ký tự.', 400);
    }
    $sort = $query['sort'] ?? 'name_asc';
    if (!is_string($sort) || !isset(CUSTOMER_LIST_SORT[$sort])) {
        throw new AuthError('Thứ tự sắp xếp không hợp lệ.', 400);
    }
    return danhSachKhachHang($branch, $supportOnly, ['q' => trim($q), 'account' => $account, 'sort' => $sort],
        docPhanTrangKhachHang($query['page'] ?? '1', 'page', 10000), docPhanTrangKhachHang($query['page_size'] ?? '20', 'page_size', 100));
}
