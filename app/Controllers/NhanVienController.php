<?php
declare(strict_types=1);
require_once __DIR__ . '/XacThucController.php';
require_once __DIR__ . '/../Models/NhanVien.php';

const VAI_TRO_NHAN_VIEN_VAN_HANH = ['VT02', 'VT03', 'VT04'];
const VAI_TRO_NHAN_VIEN_DUOC_QUAN_LY = ['VT02', 'VT03', 'VT04', 'VT05'];
const TRANG_THAI_TAI_KHOAN_NHAN_VIEN = ['Hoạt Động', 'Khóa'];
const TRANG_THAI_LAM_VIEC_NHAN_VIEN = ['Đang Làm Việc', 'Nghỉ Việc'];

function docMaQuanLyNhanVien(mixed $value, string $field): string
{
    if (!is_string($value) || preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $value) !== 1) {
        throw new LoiXacThuc("Tham số $field không hợp lệ.", 400);
    }
    return $value;
}

function docPhanTrangNhanVien(mixed $value, string $field, int $max): int
{
    if (!is_string($value) || !preg_match('/\A[1-9][0-9]{0,4}\z/', $value) || (int) $value > $max) {
        throw new LoiXacThuc("Tham số $field phải là số nguyên từ 1 đến $max.", 400);
    }
    return (int) $value;
}

function kiemTraLienHeNhanVien(array $body): array
{
    $ten = trim(layTruongXacThuc($body, 'name'));
    $diaChiEmail = trim(layTruongXacThuc($body, 'email'));
    $soDienThoai = trim(layTruongXacThuc($body, 'phone'));
    if ($ten === '' || mb_strlen($ten, 'UTF-8') > 100 || str_contains($body['name'] . $body['email'] . $body['phone'], "\0") ||
        !emailHopLe($diaChiEmail) || !soDienThoaiHopLe($soDienThoai)) {
        throw new LoiXacThuc('Kiểm tra họ tên, email và SĐT (10 chữ số bắt đầu bằng 0).', 400);
    }
    return [$ten, $diaChiEmail, $soDienThoai];
}

function kiemTraDuLieuNhanVien(array $body, ?array $record = null): array
{
    $limits = ['hire_date' => 10, 'birth_date' => 10, 'address' => 255, 'notes' => 65535, 'national_id' => 12];
    $hoSo = [];
    foreach ($limits as $field => $gioiHan) {
        if (!array_key_exists($field, $body)) {
            continue;
        }
        $raw = $body[$field];
        if ($raw === null) {
            $hoSo[$field] = null;
            continue;
        }
        if (!is_string($raw) || str_contains($raw, "\0") || trim($raw) === '') {
            throw new LoiXacThuc("Trường $field phải là chuỗi hợp lệ hoặc null.", 400);
        }
        $value = trim($raw);
        $length = $field === 'notes' ? strlen($value) : mb_strlen($value, 'UTF-8');
        if ($length > $gioiHan) {
            throw new LoiXacThuc("Trường $field vượt quá độ dài cho phép.", 400);
        }
        if ($field === 'national_id' && !preg_match('/\A[0-9]{12}\z/', $value)) {
            throw new LoiXacThuc('CCCD phải có đúng 12 chữ số.', 400);
        }
        if (($field === 'hire_date' || $field === 'birth_date') &&
            (!preg_match('/\A([1-9][0-9]{3})-([0-9]{2})-([0-9]{2})\z/', $value, $cacPhan) ||
             !checkdate((int) $cacPhan[2], (int) $cacPhan[3], (int) $cacPhan[1]))) {
            throw new LoiXacThuc("Trường $field phải là ngày hợp lệ dạng YYYY-MM-DD.", 400);
        }
        $hoSo[$field] = $value;
    }
    if (array_key_exists('birth_date', $hoSo) || array_key_exists('hire_date', $hoSo)) {
        $birth = array_key_exists('birth_date', $hoSo) ? $hoSo['birth_date'] : ($record['Ngay_Sinh'] ?? null);
        $hire = array_key_exists('hire_date', $hoSo) ? $hoSo['hire_date'] : ($record['Ngay_Vao_Lam'] ?? null);
        $today = (new DateTimeImmutable('today', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('Y-m-d');
        if ($birth !== null && ($birth > $today || ($hire !== null && $birth > $hire))) {
            throw new LoiXacThuc('Ngày sinh không được sau ngày hiện tại hoặc ngày vào làm.', 400);
        }
    }
    return $hoSo;
}

function timNhanVienTrongPhamVi(string $id, array $actor, bool $lock, bool $sensitive = false): array
{
    $target = timHoSoNhanVien($id, $lock, $sensitive);
    $roles = $actor['Ma_VT'] === 'VT06' ? VAI_TRO_NHAN_VIEN_DUOC_QUAN_LY : VAI_TRO_NHAN_VIEN_VAN_HANH;
    if (!$target || !in_array($target['Ma_VT'], $roles, true)) {
        throw new LoiXacThuc('Không tìm thấy nhân viên trong phạm vi quản lý.', 404);
    }
    kiemTraPhamViDuLieu(null, $target['Ma_CN']);
    return $target;
}

function docYeuCauDanhSachNhanVien(array $actor, array $query): array
{
    $toanHeThong = $actor['Ma_VT'] === 'VT06';
    $chiNhanh = isset($query['branch_id']) ? docMaQuanLyNhanVien($query['branch_id'], 'branch_id') : null;
    if (!$toanHeThong) {
        if ($chiNhanh !== null) {
            kiemTraPhamViDuLieu(null, $chiNhanh);
        }
        $chiNhanh = $actor['Ma_CN'];
    }
    $boLoc = [];
    foreach (['role' => VAI_TRO_NHAN_VIEN_DUOC_QUAN_LY, 'status' => TRANG_THAI_TAI_KHOAN_NHAN_VIEN, 'work_status' => TRANG_THAI_LAM_VIEC_NHAN_VIEN] as $khoa => $cacGiaTri) {
        $value = $query[$khoa] ?? null;
        if ($value !== null && !in_array($value, $cacGiaTri, true)) {
            throw new LoiXacThuc("Tham số $khoa không hợp lệ.", 400);
        }
        $boLoc[$khoa] = $value;
    }
    $q = $query['q'] ?? '';
    if (!is_string($q) || !mb_check_encoding($q, 'UTF-8') || str_contains($q, "\0") || mb_strlen(trim($q), 'UTF-8') > 150) {
        throw new LoiXacThuc('Tham số q phải là chuỗi UTF-8 tối đa 150 ký tự.', 400);
    }
    $boLoc['q'] = trim($q);
    return danhSachNhanVien($toanHeThong, $chiNhanh, $boLoc, docPhanTrangNhanVien($query['page'] ?? '1', 'page', 10000),
        docPhanTrangNhanVien($query['page_size'] ?? '20', 'page_size', 100));
}

function doiVaiTroNhanVien(array $target, string $role): void
{
    if (!in_array($role, VAI_TRO_NHAN_VIEN_DUOC_QUAN_LY, true)) {
        throw new LoiXacThuc('Vai trò mới không được phép cấp.', in_array($role, ['VT01', 'VT06'], true) ? 403 : 400);
    }
    if ($role === $target['Ma_VT']) {
        return;
    }
    if ($target['Ma_VT'] === 'VT05') {
        throw new LoiXacThuc('Dùng thao tác thay quản lý chi nhánh để đổi vai trò của quản lý hiện tại.', 403);
    }
    $chiNhanh = $target['Ma_CN'];
    if ($chiNhanh === null || $target['Trang_Thai_Lam_Viec'] !== 'Đang Làm Việc' || timChiNhanhDangHoatDong($chiNhanh) === null) {
        throw new LoiXacThuc('Hồ sơ nhân viên hoặc chi nhánh không đủ điều kiện đổi vai trò.', 409);
    }
    if ($role === 'VT05' && ($target['Trang_Thai_Tai_Khoan'] !== 'Hoạt Động' || chiNhanhCoQuanLy($chiNhanh))) {
        throw new LoiXacThuc('Tài khoản đang khóa hoặc chi nhánh đã có quản lý.', 409);
    }
    if (nhanVienCoViecDangXuLy($target['Ma_NV'])) {
        throw new LoiXacThuc('Nhân viên còn công việc chưa hoàn tất. Cần bàn giao trước khi đổi vai trò.', 409);
    }
    capNhatQuyenTaiKhoanNhanVien($target['Ma_TK'], $role, null);
}

function doiTrangThaiTaiKhoanNhanVien(array $target, string $status): void
{
    if (!in_array($status, TRANG_THAI_TAI_KHOAN_NHAN_VIEN, true)) {
        throw new LoiXacThuc('Trạng thái tài khoản không hợp lệ.', 400);
    }
    if (!in_array($target['Ma_VT'], VAI_TRO_NHAN_VIEN_VAN_HANH, true)) {
        throw new LoiXacThuc('Dùng thao tác thay quản lý hoặc ghi nhận nghỉ việc để khóa tài khoản quản lý hiện tại.', 403);
    }
    if ($status === 'Hoạt Động' && ($target['Trang_Thai_Lam_Viec'] !== 'Đang Làm Việc' ||
        $target['Ma_CN'] === null || timChiNhanhDangHoatDong($target['Ma_CN']) === null)) {
        throw new LoiXacThuc('Chỉ mở khóa khi nhân viên đang làm việc tại chi nhánh hoạt động.', 409);
    }
    if ($status === $target['Trang_Thai_Tai_Khoan']) {
        return;
    }
    if ($status === 'Khóa' && nhanVienCoViecDangXuLy($target['Ma_NV'])) {
        throw new LoiXacThuc('Nhân viên còn công việc chưa hoàn tất. Cần bàn giao trước khi khóa.', 409);
    }
    capNhatQuyenTaiKhoanNhanVien($target['Ma_TK'], null, $status);
}

function xuLyYeuCauNhanVien(string $action, array $query, array $body): array
{
    $roles = in_array($action, ['doi-vai-tro', 'chuyen-chi-nhanh', 'thay-quan-ly', 'quay-lai-lam-viec', 'cap-nhat-luong'], true)
        ? ['VT06'] : ['VT05', 'VT06'];
    $actor = yeuCauVaiTro($roles);
    if ($actor['Ma_NV'] === null || ($actor['Ma_VT'] === 'VT05' && $actor['Ma_CN'] === null)) {
        throw new LoiXacThuc('Tài khoản chưa có hồ sơ quản lý hoặc chi nhánh phù hợp.', 403);
    }
    $duocPhep = match ($action) {
        'danh-sach' => ['action', 'q', 'branch_id', 'role', 'status', 'work_status', 'page', 'page_size'],
        'them' => ['action'],
        default => ['action', 'id'],
    };
    if (array_diff(array_keys($query), $duocPhep)) {
        throw new LoiXacThuc('Yêu cầu chứa tham số không được hỗ trợ.', 400);
    }
    if ($action === 'danh-sach') {
        return docYeuCauDanhSachNhanVien($actor, $query);
    }
    $id = $action === 'them' ? null : docMaQuanLyNhanVien($query['id'] ?? null, 'id');
    if ($action === 'chi-tiet') {
        return timNhanVienTrongPhamVi($id, $actor, false, true);
    }
    if (in_array($action, ['cap-nhat-trang-thai', 'doi-vai-tro', 'nghi-viec'], true) && $id === $actor['Ma_NV']) {
        throw new LoiXacThuc('Không được thay đổi vai trò hoặc trạng thái tài khoản của chính mình.', 403);
    }
    $contact = ['name', 'email', 'phone'];
    $duocPhep = match ($action) {
        'them' => [...$contact, 'delivery', 'role', 'branch_id', ...array_keys(TRUONG_HO_SO_NHAN_VIEN)],
        'cap-nhat-tai-khoan' => $contact,
        'cap-nhat-ho-so' => array_diff(array_keys(TRUONG_HO_SO_NHAN_VIEN), ['national_id']),
        'doi-vai-tro' => ['role'],
        'cap-nhat-trang-thai' => ['status'],
        'chuyen-chi-nhanh' => ['branch_id'],
        'thay-quan-ly' => ['replacement_id', 'role', 'status', 'handover_confirmed'],
        'nghi-viec' => ['departure_date', 'handover_confirmed', 'replacement_id', 'role'],
        'quay-lai-lam-viec' => ['branch_id', 'role', 'reset_password'],
        'cap-nhat-luong' => ['base_salary'],
    };
    if ($body === [] || array_diff(array_keys($body), $duocPhep)) {
        throw new LoiXacThuc('Yêu cầu thiếu dữ liệu hoặc chứa trường không được hỗ trợ.', 400);
    }
    if ($action === 'them' || $action === 'cap-nhat-tai-khoan') {
        [$ten, $diaChiEmail, $soDienThoai] = kiemTraLienHeNhanVien($body);
    }
    if ($action === 'them') {
        $role = layTruongXacThuc($body, 'role');
        if (!in_array($role, VAI_TRO_NHAN_VIEN_VAN_HANH, true)) {
            throw new LoiXacThuc('Chỉ có thể tạo tài khoản lễ tân, chăm sóc hoặc kho.',
                in_array($role, ['VT01', 'VT05', 'VT06'], true) ? 403 : 400);
        }
        $branchValue = array_key_exists('branch_id', $body) ? $body['branch_id'] : ($actor['Ma_VT'] === 'VT05' ? $actor['Ma_CN'] : null);
        $chiNhanh = docMaQuanLyNhanVien($branchValue, 'branch_id');
        $hoSo = kiemTraDuLieuNhanVien($body);
        $delivery = layTruongXacThuc($body, 'delivery');
        if (!in_array($delivery, ['show', 'email', 'both'], true)) {
            throw new LoiXacThuc('Phương thức cấp thông tin đăng nhập phải là show, email hoặc both.', 400);
        }
        $initialPassword = bin2hex(random_bytes(16));
        $maBam = password_hash($initialPassword, PASSWORD_DEFAULT);
    } elseif ($action === 'chuyen-chi-nhanh') {
        $destination = docMaQuanLyNhanVien($body['branch_id'] ?? null, 'branch_id');
    } elseif ($action === 'quay-lai-lam-viec' && array_key_exists('reset_password', $body)) {
        if (!is_bool($body['reset_password'])) {
            throw new LoiXacThuc('reset_password phải là boolean.', 400);
        }
        if ($body['reset_password']) {
            $initialPassword = bin2hex(random_bytes(16));
            $maBam = password_hash($initialPassword, PASSWORD_DEFAULT);
        }
    }

    $db = database();
    $db->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    $db->beginTransaction();
    try {
        $currentActor = timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true);
        if ($currentActor === null) {
            throw new LoiXacThuc('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
        }
        if ($action === 'them') {
            kiemTraPhamViDuLieu(null, $chiNhanh);
            $chiNhanh = timChiNhanhDangHoatDong($chiNhanh) ?? throw new LoiXacThuc('Chi nhánh không tồn tại hoặc ngừng hoạt động.', 400);
            $id = themHoSoNhanVien(themTaiKhoan($role, $ten, $diaChiEmail, $soDienThoai, $maBam), $chiNhanh, $hoSo);
        } else {
            $target = timNhanVienTrongPhamVi($id, $currentActor, true);
            switch ($action) {
                case 'nghi-viec':
                    ghiNhanNhanVienNghiViec($target, $currentActor, $body);
                    break;
                case 'thay-quan-ly':
                    thayTheQuanLyChiNhanh($target, $currentActor, $body);
                    break;
                case 'quay-lai-lam-viec':
                    khoiPhucNhanVienQuayLai($target, $body);
                    if (isset($maBam)) {
                        ganMatKhauTiepNhanLai($target['Ma_TK'], $maBam);
                    }
                    break;
                case 'cap-nhat-luong':
                    $luong = layTruongXacThuc($body, 'base_salary');
                    if (!preg_match('/\A[0-9]{1,13}(?:\.[0-9]{1,2})?\z/', $luong)) {
                        throw new LoiXacThuc('Lương phải là chuỗi số không âm, tối đa hai chữ số lẻ.', 400);
                    }
                    capNhatLuongCoBanNhanVien($id, $luong);
                    break;
                case 'cap-nhat-tai-khoan':
                    if ([$ten, $diaChiEmail, $soDienThoai] !== [$target['Ho_Ten'], $target['Email'], $target['SDT']]) {
                        capNhatLienHeTaiKhoanNhanVien($target['Ma_TK'], $ten, $diaChiEmail, $soDienThoai);
                    }
                    break;
                case 'cap-nhat-ho-so':
                    capNhatHoSoNhanVien($id, kiemTraDuLieuNhanVien($body, $target));
                    break;
                case 'chuyen-chi-nhanh':
                    $source = $target['Ma_CN'];
                    if ($target['Ma_VT'] === 'VT05' || $source === null ||
                        $target['Trang_Thai_Tai_Khoan'] !== 'Hoạt Động' || $target['Trang_Thai_Lam_Viec'] !== 'Đang Làm Việc') {
                        throw new LoiXacThuc('Nhân viên hoặc chi nhánh không đủ điều kiện điều chuyển.', 409);
                    }
                    // Khóa chi nhánh theo cùng thứ tự cho cả hai hướng điều chuyển.
                    $cacChiNhanh = [$source, $destination];
                    sort($cacChiNhanh, SORT_STRING);
                    $locked = array_map('timChiNhanhDangHoatDong', $cacChiNhanh);
                    if (in_array(null, $locked, true) || $locked[0] === $locked[1]) {
                        throw new LoiXacThuc('Cần hai chi nhánh khác nhau đang hoạt động.', 409);
                    }
                    if (nhanVienCoViecDangXuLy($id)) {
                        throw new LoiXacThuc('Nhân viên còn công việc chưa hoàn tất.', 409);
                    }
                    chuyenChiNhanhNhanVien($id, $locked[$cacChiNhanh[0] === $destination ? 0 : 1]);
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
        $ketQua = timHoSoNhanVien($id, false, $action === 'cap-nhat-luong')
            ?? throw new RuntimeException('Không đọc được hồ sơ nhân viên sau khi ghi.');
        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        if ($e instanceof PDOException) {
            $code = (int) ($e->errorInfo[1] ?? 0);
            if ($code === 1062) {
                throw new LoiXacThuc('Email, SĐT hoặc CCCD đã được sử dụng.', 409);
            }
            if (in_array($code, [1205, 1213], true)) {
                throw new LoiXacThuc('Dữ liệu đang thay đổi. Vui lòng tải lại trước khi thử lại.', 409);
            }
        }
        throw $e;
    }
    if ($action === 'quay-lai-lam-viec' && isset($initialPassword)) {
        if (!headers_sent()) {
            header('Cache-Control: no-store');
        }
        $ketQua['initial_password'] = $initialPassword;
    }
    if ($action === 'them') {
        $ketQua['delivery'] = $delivery;
        $hienMatKhau = in_array($delivery, ['show', 'both'], true);
        $guiEmail = in_array($delivery, ['email', 'both'], true);
        if ($hienMatKhau) {
            if (!headers_sent()) {
                header('Cache-Control: no-store');
            }
            $ketQua['initial_password'] = $initialPassword;
        }
        if (!$guiEmail) {
            $ketQua['delivery_status'] = 'shown';
        } else {
            $loiGuiMail = null;
            try {
                $sent = yeuCauDatLaiMatKhau(['email' => $diaChiEmail], $ketQua['Ma_TK'], 'tao-nhan-vien');
                if (!$sent) {
                    $loiGuiMail = 'Chưa gửi được email thiết lập mật khẩu do giới hạn tần suất gửi.';
                }
            } catch (LoiXacThuc $e) {
                error_log('PawNest staff setup mail: ' . get_class($e) . ' ' . $e->getCode());
                $sent = false;
                $loiGuiMail = $e->getMessage();
            } catch (Throwable $e) {
                error_log('PawNest staff setup mail: ' . get_class($e) . ' ' . $e->getCode());
                $sent = false;
                $loiGuiMail = 'Dịch vụ gửi email tạm thời không khả dụng.';
            }
            if ($sent) {
                $ketQua['delivery_status'] = $hienMatKhau ? 'shown_and_sent' : 'sent';
            } else {
                $ketQua['delivery_status'] = 'not_sent';
                $ketQua['delivery_error'] = $loiGuiMail ?? 'Dịch vụ gửi email chưa được cấu hình.';
            }
        }
    }
    return $ketQua;
}

function thayTheQuanLyChiNhanh(array $quanLyCu, array $actor, array $body): void
{
    $maThayThe = docMaQuanLyNhanVien($body['replacement_id'] ?? null, 'replacement_id');
    $vaiTroCuMoi = layTruongXacThuc($body, 'role');
    $trangThai = $body['status'] ?? $quanLyCu['Trang_Thai_Tai_Khoan'];
    if (($body['handover_confirmed'] ?? null) !== true || !in_array($vaiTroCuMoi, VAI_TRO_NHAN_VIEN_VAN_HANH, true)
        || !in_array($trangThai, TRANG_THAI_TAI_KHOAN_NHAN_VIEN, true)) {
        throw new LoiXacThuc('Cần xác nhận bàn giao, vai trò vận hành và trạng thái hợp lệ.', 400);
    }
    $maCN = $quanLyCu['Ma_CN'];
    if ($quanLyCu['Ma_VT'] !== 'VT05' || $maCN === null || $maThayThe === $quanLyCu['Ma_NV']
        || timChiNhanhDangHoatDong($maCN) === null) {
        throw new LoiXacThuc('Quản lý hiện tại hoặc chi nhánh không đủ điều kiện thay thế.', 409);
    }
    $nguoiThayThe = timNhanVienTrongPhamVi($maThayThe, $actor, true);
    if ($nguoiThayThe['Ma_CN'] !== $maCN || !in_array($nguoiThayThe['Ma_VT'], VAI_TRO_NHAN_VIEN_VAN_HANH, true)
        || $nguoiThayThe['Trang_Thai_Tai_Khoan'] !== 'Hoạt Động' || $nguoiThayThe['Trang_Thai_Lam_Viec'] !== 'Đang Làm Việc'
        || chiNhanhCoQuanLy($maCN, $quanLyCu['Ma_NV'])
        || nhanVienCoViecDangXuLy($quanLyCu['Ma_NV']) || nhanVienCoViecDangXuLy($maThayThe)) {
        throw new LoiXacThuc('Cần đúng chi nhánh, nhân viên đủ điều kiện và hoàn tất bàn giao công việc.', 409);
    }
    capNhatQuyenTaiKhoanNhanVien($quanLyCu['Ma_TK'], $vaiTroCuMoi, $trangThai);
    capNhatQuyenTaiKhoanNhanVien($nguoiThayThe['Ma_TK'], 'VT05', null);
}

function khoiPhucNhanVienQuayLai(array $nhanVien, array $body): void
{
    $maCN = docMaQuanLyNhanVien($body['branch_id'] ?? null, 'branch_id');
    $vaiTro = layTruongXacThuc($body, 'role');
    if (!in_array($vaiTro, VAI_TRO_NHAN_VIEN_DUOC_QUAN_LY, true)) {
        throw new LoiXacThuc('Vai trò không hợp lệ.', 400);
    }
    if ($nhanVien['Trang_Thai_Lam_Viec'] !== 'Nghỉ Việc' || timChiNhanhDangHoatDong($maCN) !== $maCN
        || nhanVienCoViecDangXuLy($nhanVien['Ma_NV']) || ($vaiTro === 'VT05' && chiNhanhCoQuanLy($maCN, $nhanVien['Ma_NV']))) {
        throw new LoiXacThuc('Hồ sơ hoặc chi nhánh chưa đủ điều kiện tiếp nhận lại.', 409);
    }
    khoiPhucHoSoNhanVien($nhanVien['Ma_NV'], $maCN);
    capNhatQuyenTaiKhoanNhanVien($nhanVien['Ma_TK'], $vaiTro, 'Hoạt Động');
}

function ghiNhanNhanVienNghiViec(array $nhanVien, array $actor, array $body): void
{
    $ngay = layTruongXacThuc($body, 'departure_date');
    $homNay = (new DateTimeImmutable('today', new DateTimeZone('Asia/Ho_Chi_Minh')))->format('Y-m-d');
    if (!preg_match('/\A([1-9][0-9]{3})-([0-9]{2})-([0-9]{2})\z/', $ngay, $phan)
        || !checkdate((int) $phan[2], (int) $phan[3], (int) $phan[1])
        || $ngay > $homNay || ($nhanVien['Ngay_Vao_Lam'] !== null && $ngay < $nhanVien['Ngay_Vao_Lam'])
        || ($nhanVien['Ngay_Nghi_Viec'] !== null && $ngay < $nhanVien['Ngay_Nghi_Viec'])) {
        throw new LoiXacThuc('Ngày nghỉ phải hợp lệ và nằm trong thời gian làm việc.', 400);
    }
    if (($body['handover_confirmed'] ?? null) !== true) {
        throw new LoiXacThuc('Cần xác nhận nhân viên đã bàn giao công việc.', 400);
    }
    if ($nhanVien['Trang_Thai_Lam_Viec'] !== 'Đang Làm Việc') {
        throw new LoiXacThuc('Nhân viên đã nghỉ việc.', 409);
    }

    if ($nhanVien['Ma_VT'] === 'VT05') {
        thayTheQuanLyChiNhanh($nhanVien, $actor, $body + ['status' => 'Khóa']);
    } else {
        if (array_key_exists('replacement_id', $body) || array_key_exists('role', $body)) {
            throw new LoiXacThuc('Chỉ gửi người thay thế và vai trò mới khi xử lý quản lý chi nhánh.', 400);
        }
        if (nhanVienCoViecDangXuLy($nhanVien['Ma_NV'])) {
            throw new LoiXacThuc('Nhân viên còn công việc chưa hoàn tất.', 409);
        }
        capNhatQuyenTaiKhoanNhanVien($nhanVien['Ma_TK'], null, 'Khóa');
    }
    capNhatNhanVienNghiViec($nhanVien['Ma_NV'], $ngay);
}
