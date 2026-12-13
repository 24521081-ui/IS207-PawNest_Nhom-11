<?php
declare(strict_types=1);
require_once __DIR__ . '/XacThucController.php';
require_once __DIR__ . '/../Models/NhanVien.php';

const STAFF_OPERATION_ROLES = ['VT02', 'VT03', 'VT04'];
const STAFF_MANAGED_ROLES = ['VT02', 'VT03', 'VT04', 'VT05'];
const STAFF_ACCOUNT_STATUSES = ['Hoạt Động', 'Khóa'];
const STAFF_WORK_STATUSES = ['Đang Làm Việc', 'Nghỉ Việc'];

function docMaQuanLyNhanVien(mixed $value, string $field): string
{
    if (!is_string($value) || preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $value) !== 1) {
        throw new AuthError("Tham số $field không hợp lệ.", 400);
    }
    return $value;
}

function docPhanTrangNhanVien(mixed $value, string $field, int $max): int
{
    if (!is_string($value) || !preg_match('/\A[1-9][0-9]{0,4}\z/', $value) || (int) $value > $max) {
        throw new AuthError("Tham số $field phải là số nguyên từ 1 đến $max.", 400);
    }
    return (int) $value;
}

function kiemTraLienHeNhanVien(array $body): array
{
    $name = trim(layTruongXacThuc($body, 'name'));
    $email = trim(layTruongXacThuc($body, 'email'));
    $phone = trim(layTruongXacThuc($body, 'phone'));
    if ($name === '' || mb_strlen($name, 'UTF-8') > 100 || str_contains($body['name'] . $body['email'] . $body['phone'], "\0") ||
        !emailHopLe($email) || !soDienThoaiHopLe($phone)) {
        throw new AuthError('Kiểm tra họ tên, email và SĐT (10 chữ số bắt đầu bằng 0).', 400);
    }
    return [$name, $email, $phone];
}

function kiemTraDuLieuNhanVien(array $body, ?array $record = null): array
{
    $limits = ['hire_date' => 10, 'birth_date' => 10, 'address' => 255, 'notes' => 65535, 'national_id' => 12];
    $profile = [];
    foreach ($limits as $field => $limit) {
        if (!array_key_exists($field, $body)) {
            continue;
        }
        $raw = $body[$field];
        if ($raw === null) {
            $profile[$field] = null;
            continue;
        }
        if (!is_string($raw) || str_contains($raw, "\0") || trim($raw) === '') {
            throw new AuthError("Trường $field phải là chuỗi hợp lệ hoặc null.", 400);
        }
        $value = trim($raw);
        $length = $field === 'notes' ? strlen($value) : mb_strlen($value, 'UTF-8');
        if ($length > $limit) {
            throw new AuthError("Trường $field vượt quá độ dài cho phép.", 400);
        }
        if ($field === 'national_id' && !preg_match('/\A[0-9]{12}\z/', $value)) {
            throw new AuthError('CCCD phải có đúng 12 chữ số.', 400);
        }
        if (($field === 'hire_date' || $field === 'birth_date') &&
            (!preg_match('/\A([1-9][0-9]{3})-([0-9]{2})-([0-9]{2})\z/', $value, $parts) ||
             !checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1]))) {
            throw new AuthError("Trường $field phải là ngày hợp lệ dạng YYYY-MM-DD.", 400);
        }
        $profile[$field] = $value;
    }
    if (array_key_exists('birth_date', $profile) || array_key_exists('hire_date', $profile)) {
        $birth = array_key_exists('birth_date', $profile) ? $profile['birth_date'] : ($record['Ngay_Sinh'] ?? null);
        $hire = array_key_exists('hire_date', $profile) ? $profile['hire_date'] : ($record['Ngay_Vao_Lam'] ?? null);
        $today = (new DateTimeImmutable('today', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('Y-m-d');
        if ($birth !== null && ($birth > $today || ($hire !== null && $birth > $hire))) {
            throw new AuthError('Ngày sinh không được sau ngày hiện tại hoặc ngày vào làm.', 400);
        }
    }
    return $profile;
}

function timNhanVienTrongPhamVi(string $id, array $actor, bool $lock, bool $sensitive = false): array
{
    $target = timHoSoNhanVien($id, $lock, $sensitive);
    $roles = $actor['Ma_VT'] === 'VT06' ? STAFF_MANAGED_ROLES : STAFF_OPERATION_ROLES;
    if (!$target || !in_array($target['Ma_VT'], $roles, true)) {
        throw new AuthError('Không tìm thấy nhân viên trong phạm vi quản lý.', 404);
    }
    requireDataScope(null, $target['Ma_CN']);
    return $target;
}

function docYeuCauDanhSachNhanVien(array $actor, array $query): array
{
    $global = $actor['Ma_VT'] === 'VT06';
    $branch = isset($query['branch_id']) ? docMaQuanLyNhanVien($query['branch_id'], 'branch_id') : null;
    if (!$global) {
        if ($branch !== null) {
            requireDataScope(null, $branch);
        }
        $branch = $actor['Ma_CN'];
    }
    $filters = [];
    foreach (['role' => STAFF_MANAGED_ROLES, 'status' => STAFF_ACCOUNT_STATUSES, 'work_status' => STAFF_WORK_STATUSES] as $key => $values) {
        $value = $query[$key] ?? null;
        if ($value !== null && !in_array($value, $values, true)) {
            throw new AuthError("Tham số $key không hợp lệ.", 400);
        }
        $filters[$key] = $value;
    }
    $q = $query['q'] ?? '';
    if (!is_string($q) || !mb_check_encoding($q, 'UTF-8') || str_contains($q, "\0") || mb_strlen(trim($q), 'UTF-8') > 150) {
        throw new AuthError('Tham số q phải là chuỗi UTF-8 tối đa 150 ký tự.', 400);
    }
    $filters['q'] = trim($q);
    return danhSachNhanVien($global, $branch, $filters, docPhanTrangNhanVien($query['page'] ?? '1', 'page', 10000),
        docPhanTrangNhanVien($query['page_size'] ?? '20', 'page_size', 100));
}

function doiVaiTroNhanVien(array $target, string $role): void
{
    if (!in_array($role, STAFF_MANAGED_ROLES, true)) {
        throw new AuthError('Vai trò mới không được phép cấp.', in_array($role, ['VT01', 'VT06'], true) ? 403 : 400);
    }
    if ($role === $target['Ma_VT']) {
        return;
    }
    if ($target['Ma_VT'] === 'VT05') {
        throw new AuthError('Thay đổi vai trò của quản lý chi nhánh đang chờ chốt bàn giao.', 403);
    }
    $branch = $target['Ma_CN'];
    if ($branch === null || $target['Trang_Thai_Lam_Viec'] !== 'Đang Làm Việc' || timChiNhanhDangHoatDong($branch) === null) {
        throw new AuthError('Hồ sơ nhân viên hoặc chi nhánh không đủ điều kiện đổi vai trò.', 409);
    }
    if ($role === 'VT05' && ($target['Trang_Thai_Tai_Khoan'] !== 'Hoạt Động' || chiNhanhCoQuanLy($branch))) {
        throw new AuthError('Tài khoản đang khóa hoặc chi nhánh đã có quản lý.', 409);
    }
    if (nhanVienCoViecDangXuLy($target['Ma_NV'])) {
        throw new AuthError('Nhân viên còn công việc chưa hoàn tất. Cần bàn giao trước khi đổi vai trò.', 409);
    }
    capNhatQuyenTaiKhoanNhanVien($target['Ma_TK'], $role, null);
}

function doiTrangThaiTaiKhoanNhanVien(array $target, string $status): void
{
    if (!in_array($status, STAFF_ACCOUNT_STATUSES, true)) {
        throw new AuthError('Trạng thái tài khoản không hợp lệ.', 400);
    }
    if (!in_array($target['Ma_VT'], STAFF_OPERATION_ROLES, true)) {
        throw new AuthError('Khóa hoặc mở khóa tài khoản quản lý đang chờ chốt quyền.', 403);
    }
    if ($status === 'Hoạt Động' && ($target['Trang_Thai_Lam_Viec'] !== 'Đang Làm Việc' ||
        $target['Ma_CN'] === null || timChiNhanhDangHoatDong($target['Ma_CN']) === null)) {
        throw new AuthError('Chỉ mở khóa khi nhân viên đang làm việc tại chi nhánh hoạt động.', 409);
    }
    if ($status === $target['Trang_Thai_Tai_Khoan']) {
        return;
    }
    if ($status === 'Khóa' && nhanVienCoViecDangXuLy($target['Ma_NV'])) {
        throw new AuthError('Nhân viên còn công việc chưa hoàn tất. Cần bàn giao trước khi khóa.', 409);
    }
    capNhatQuyenTaiKhoanNhanVien($target['Ma_TK'], null, $status);
}

function xuLyYeuCauNhanVien(string $action, array $query, array $body): array
{
    $roles = in_array($action, ['doi-vai-tro', 'chuyen-chi-nhanh'], true) ? ['VT06'] : ['VT05', 'VT06'];
    $actor = requireRole($roles);
    if ($actor['Ma_NV'] === null || ($actor['Ma_VT'] === 'VT05' && $actor['Ma_CN'] === null)) {
        throw new AuthError('Tài khoản chưa có hồ sơ quản lý hoặc chi nhánh phù hợp.', 403);
    }
    $allowed = match ($action) {
        'danh-sach' => ['action', 'q', 'branch_id', 'role', 'status', 'work_status', 'page', 'page_size'],
        'them' => ['action'],
        default => ['action', 'id'],
    };
    if (array_diff(array_keys($query), $allowed)) {
        throw new AuthError('Yêu cầu chứa tham số không được hỗ trợ.', 400);
    }
    if ($action === 'danh-sach') {
        return docYeuCauDanhSachNhanVien($actor, $query);
    }
    $id = $action === 'them' ? null : docMaQuanLyNhanVien($query['id'] ?? null, 'id');
    if ($action === 'chi-tiet') {
        return timNhanVienTrongPhamVi($id, $actor, false, true);
    }
    if (($action === 'cap-nhat-trang-thai' || $action === 'doi-vai-tro') && $id === $actor['Ma_NV']) {
        throw new AuthError('Không được thay đổi vai trò hoặc trạng thái tài khoản của chính mình.', 403);
    }
    $contact = ['name', 'email', 'phone'];
    $allowed = match ($action) {
        'them' => [...$contact, 'delivery', 'role', 'branch_id', ...array_keys(STAFF_PROFILE_FIELDS)],
        'cap-nhat-tai-khoan' => $contact,
        'cap-nhat-ho-so' => array_diff(array_keys(STAFF_PROFILE_FIELDS), ['national_id']),
        'doi-vai-tro' => ['role'],
        'cap-nhat-trang-thai' => ['status'],
        'chuyen-chi-nhanh' => ['branch_id'],
    };
    if ($body === [] || array_diff(array_keys($body), $allowed)) {
        throw new AuthError('Yêu cầu thiếu dữ liệu hoặc chứa trường không được hỗ trợ.', 400);
    }
    if ($action === 'them' || $action === 'cap-nhat-tai-khoan') {
        [$name, $email, $phone] = kiemTraLienHeNhanVien($body);
    }
    if ($action === 'them') {
        $role = layTruongXacThuc($body, 'role');
        if (!in_array($role, STAFF_OPERATION_ROLES, true)) {
            throw new AuthError('Chỉ có thể tạo tài khoản lễ tân, chăm sóc hoặc kho.',
                in_array($role, ['VT01', 'VT05', 'VT06'], true) ? 403 : 400);
        }
        $branchValue = array_key_exists('branch_id', $body) ? $body['branch_id'] : ($actor['Ma_VT'] === 'VT05' ? $actor['Ma_CN'] : null);
        $branch = docMaQuanLyNhanVien($branchValue, 'branch_id');
        $profile = kiemTraDuLieuNhanVien($body);
        $delivery = layTruongXacThuc($body, 'delivery');
        if (!in_array($delivery, ['show', 'email'], true)) {
            throw new AuthError('Phương thức cấp thông tin đăng nhập phải là show hoặc email.', 400);
        }
        $initialPassword = bin2hex(random_bytes(16));
        $hash = password_hash($initialPassword, PASSWORD_DEFAULT);
    } elseif ($action === 'chuyen-chi-nhanh') {
        $destination = docMaQuanLyNhanVien($body['branch_id'] ?? null, 'branch_id');
    }

    $db = database();
    $db->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    $db->beginTransaction();
    try {
        $currentActor = timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true);
        if ($currentActor === null) {
            throw new AuthError('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
        }
        if ($action === 'them') {
            requireDataScope(null, $branch);
            $branch = timChiNhanhDangHoatDong($branch) ?? throw new AuthError('Chi nhánh không tồn tại hoặc ngừng hoạt động.', 400);
            $id = themHoSoNhanVien(themTaiKhoan($role, $name, $email, $phone, $hash), $branch, $profile);
        } else {
            $target = timNhanVienTrongPhamVi($id, $currentActor, true);
            switch ($action) {
                case 'cap-nhat-tai-khoan':
                    if ([$name, $email, $phone] !== [$target['Ho_Ten'], $target['Email'], $target['SDT']]) {
                        capNhatLienHeTaiKhoanNhanVien($target['Ma_TK'], $name, $email, $phone);
                    }
                    break;
                case 'cap-nhat-ho-so':
                    capNhatHoSoNhanVien($id, kiemTraDuLieuNhanVien($body, $target));
                    break;
                case 'chuyen-chi-nhanh':
                    $source = $target['Ma_CN'];
                    if ($target['Ma_VT'] === 'VT05' || $source === null ||
                        $target['Trang_Thai_Tai_Khoan'] !== 'Hoạt Động' || $target['Trang_Thai_Lam_Viec'] !== 'Đang Làm Việc') {
                        throw new AuthError('Nhân viên hoặc chi nhánh không đủ điều kiện điều chuyển.', 409);
                    }
                    // Khóa chi nhánh theo cùng thứ tự cho cả hai hướng điều chuyển.
                    $branches = [$source, $destination];
                    sort($branches, SORT_STRING);
                    $locked = array_map('timChiNhanhDangHoatDong', $branches);
                    if (in_array(null, $locked, true) || $locked[0] === $locked[1]) {
                        throw new AuthError('Cần hai chi nhánh khác nhau đang hoạt động.', 409);
                    }
                    if (nhanVienCoViecDangXuLy($id)) {
                        throw new AuthError('Nhân viên còn công việc chưa hoàn tất.', 409);
                    }
                    chuyenChiNhanhNhanVien($id, $locked[$branches[0] === $destination ? 0 : 1]);
                    capNhatQuyenTaiKhoanNhanVien($target['Ma_TK'], null, null);
                    break;
                case 'doi-vai-tro':
                    doiVaiTroNhanVien($target, layTruongXacThuc($body, 'role'));
                    break;
                case 'cap-nhat-trang-thai':
                    doiTrangThaiTaiKhoanNhanVien($target, layTruongXacThuc($body, 'status'));
                    break;
            }
        }
        $result = timHoSoNhanVien($id) ?? throw new RuntimeException('Không đọc được hồ sơ nhân viên sau khi ghi.');
        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        if ($e instanceof PDOException) {
            $code = (int) ($e->errorInfo[1] ?? 0);
            if ($code === 1062) {
                throw new AuthError('Email, SĐT hoặc CCCD đã được sử dụng.', 409);
            }
            if (in_array($code, [1205, 1213], true)) {
                throw new AuthError('Dữ liệu đang thay đổi. Vui lòng tải lại trước khi thử lại.', 409);
            }
        }
        throw $e;
    }
    if ($action === 'them') {
        $result['delivery'] = $delivery;
        if ($delivery === 'show') {
            $result['delivery_status'] = 'shown';
            $result['initial_password'] = $initialPassword;
        } else {
            try {
                $sent = yeuCauDatLaiMatKhau(['email' => $email], $result['Ma_TK']);
            } catch (Throwable $e) {
                error_log('PawNest staff setup mail: ' . get_class($e) . ' ' . $e->getCode());
                $sent = false;
            }
            $result['delivery_status'] = $sent ? 'sent' : 'not_sent';
        }
    }
    return $result;
}
