<?php
declare(strict_types=1);
require_once __DIR__ . '/XacThucController.php';
require_once __DIR__ . '/../Models/KhachHang.php';
require_once __DIR__ . '/../Models/DiaChiKhachHang.php';
require_once __DIR__ . '/../Models/ThuCung.php';

function docMaDanhBaKhachHang(mixed $value, string $field): string
{
    if (!is_string($value) || preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $value) !== 1) {
        throw new LoiXacThuc("Tham số $field không hợp lệ.", 400);
    }
    return $value;
}

function docPhanTrangKhachHang(mixed $value, string $field, int $max): int
{
    if (!is_string($value) || !preg_match('/\A[1-9][0-9]{0,4}\z/', $value) || (int) $value > $max) {
        throw new LoiXacThuc("Tham số $field phải là số nguyên từ 1 đến $max.", 400);
    }
    return (int) $value;
}

function kiemTraDuLieuKhachTaiQuay(array $body, bool $create): array
{
    $rules = ['name' => ['Ho_Ten', 100], 'phone' => ['SDT', 10], 'email' => ['Email', 254],
        'address' => ['Dia_Chi', 255], 'notes' => ['Ghi_Chu', 65535]];
    if (!$body || array_diff(array_keys($body), array_keys($rules)) || ($create && !isset($body['name']))) {
        throw new LoiXacThuc('Thiếu tên khách hàng hoặc yêu cầu chứa trường không được hỗ trợ.', 400);
    }
    $fields = [];
    foreach ($body as $khoa => $raw) {
        [$cot, $gioiHan] = $rules[$khoa];
        if ($raw === null && $khoa !== 'name') {
            $fields[$cot] = null;
            continue;
        }
        if (!is_string($raw) || !mb_check_encoding($raw, 'UTF-8') || str_contains($raw, "\0")) {
            throw new LoiXacThuc("Trường $khoa không hợp lệ.", 400);
        }
        $value = trim($raw);
        if ($value === '' || ($khoa === 'notes' ? strlen($value) : mb_strlen($value, 'UTF-8')) > $gioiHan ||
            ($khoa === 'phone' && !soDienThoaiHopLe($value)) || ($khoa === 'email' && !emailHopLe($value))) {
            throw new LoiXacThuc("Trường $khoa không hợp lệ.", 400);
        }
        $fields[$cot] = $value;
    }
    return $fields;
}

function luuHoSoKhachTaiQuay(array $actor, ?string $branch, ?string $id, array $fields): array
{
    $db = database();
    $db->beginTransaction();
    try {
        if (timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true) === null) {
            throw new LoiXacThuc('Phiên đăng nhập đã hết hiệu lực.', 401);
        }
        if ($id === null) {
            $id = capMaDinhDanh($db,'KH');
            themHoSoKhachTaiQuay($db, $id, $fields);
        } else {
            $banGhi = timHoSoKhachHang($db, $id, $branch, true)
                ?? throw new LoiXacThuc('Không tìm thấy khách hàng trong phạm vi được phép.', 404);
            if ($banGhi['Ma_TK'] !== null && array_diff(array_keys($fields), ['Dia_Chi', 'Ghi_Chu'])) {
                throw new LoiXacThuc('Hồ sơ online chỉ cho phép sửa địa chỉ và ghi chú tại quầy.', 409);
            }
            capNhatHoSoKhachTaiQuay($db, $id, $fields);
        }
        $banGhi = timHoSoKhachHang($db, $id) ?? throw new RuntimeException('Không đọc được hồ sơ khách hàng sau khi ghi.');
        $db->commit();
        return $banGhi;
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        if ($e instanceof PDOException && in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213], true)) {
            throw new LoiXacThuc('Dữ liệu đang thay đổi. Vui lòng thử lại.', 409);
        }
        throw $e;
    }
}

function xuLyYeuCauKhachHang(string $action, array $query, array $body = []): array
{
    $actor = yeuCauVaiTro(['VT02', 'VT05', 'VT06']);
    $toanHeThong = $actor['Ma_VT'] === 'VT06';
    $supportOnly = $actor['Ma_VT'] === 'VT02';
    if ($actor['Ma_NV'] === null || (!$toanHeThong && $actor['Ma_CN'] === null)) {
        throw new LoiXacThuc('Tài khoản chưa có hồ sơ nhân viên hoặc chi nhánh phù hợp.', 403);
    }
    $branch = $toanHeThong ? null : $actor['Ma_CN'];
    if (in_array($action, ['danh-ba-le-tan','ho-so-le-tan','lich-su-thu-cung-le-tan','lich-su-mua-le-tan','lich-hen-le-tan','don-hang-le-tan'], true)) {
        if (!$supportOnly) throw new LoiXacThuc('Chức năng dành cho lễ tân.',403);
        require_once __DIR__ . '/../Models/DanhBaLeTan.php';
        $pdo = database();
        $pdo->exec("SET time_zone='+07:00'");
        if ($action === 'danh-ba-le-tan') {
            $q = $query['q'] ?? '';
            if (!is_string($q) || !mb_check_encoding($q, 'UTF-8') || mb_strlen($q) > 100)
                throw new LoiXacThuc('Từ khóa không hợp lệ.',400);
            return danhBaLeTan($pdo,$branch,trim($q),docPhanTrangKhachHang($query['page'] ?? '1','page',10000));
        }
        $id = docMaDanhBaKhachHang($query['id'] ?? null,'id');
        if ($action === 'ho-so-le-tan') return chiTietDanhBaLeTan($pdo,$branch,$id);
        if (!timHoSoKhachHang($pdo,$id,$branch)) throw new LoiXacThuc('Không tìm thấy khách hàng trong chi nhánh.',404);
        if ($action === 'lich-su-thu-cung-le-tan') {
            return lichSuThuCungLeTan($pdo,$branch,$id,docMaDanhBaKhachHang($query['pet'] ?? null,'pet'));
        }
        if ($action === 'lich-su-mua-le-tan') {
            return danhSachDonLeTan($pdo,$branch,docPhanTrangKhachHang($query['page'] ?? '1','page',10000),maKhach:$id);
        }
        $ma = docMaDanhBaKhachHang($query['ma'] ?? null,'ma');
        if ($action === 'don-hang-le-tan') {
            $don = docDonLeTan($pdo,$branch,$ma);
            if ($don['Ma_KH'] !== $id) throw new LoiXacThuc('Đơn không thuộc khách hàng.',404);
            return $don + ['items'=>docCacDongDonHang($pdo,$ma)];
        }
        $stmt = $pdo->prepare(nguonLichSapToiLeTan() . 'SELECT 1 FROM sap_toi WHERE Ma_KH=? AND Ma_DL=?');
        $stmt->execute([$branch,$id,$ma]);
        if (!$stmt->fetchColumn()) throw new LoiXacThuc('Không tìm thấy lịch hẹn sắp tới của khách hàng.',404);
        $lich = chiTietVongDoiDichVu($pdo,$actor,$ma);
        return array_intersect_key($lich,array_flip(['Dat_Lich','Chi_Tiet','Phong','Chi_Phi']));
    }
    if ($supportOnly && in_array($action, ['them','cap-nhat','cap-nhat-trang-thai','tra-cuu-sdt'], true)) {
        throw new LoiXacThuc('Lễ tân chỉ được đọc khách hàng trong chi nhánh.',403);
    }
    $duocPhep = match ($action) {
        'chi-tiet', 'cap-nhat', 'cap-nhat-trang-thai' => ['action', 'id'],
        'them' => ['action'],
        'tra-cuu-sdt' => ['action', 'phone'],
        default => ['action', 'q', 'branch_id', 'account', 'status', 'sort', 'page', 'page_size'],
    };
    if (array_diff(array_keys($query), $duocPhep)) {
        throw new LoiXacThuc('Yêu cầu chứa tham số ngoài hợp đồng tra cứu khách hàng.', 400);
    }
    if ($action === 'tra-cuu-sdt') {
        $sdt = trim(layTruongXacThuc($query, 'phone'));
        if (!soDienThoaiHopLe($sdt)) throw new LoiXacThuc('Nhập đủ 10 chữ số bắt đầu bằng 0.', 400);
        if (!ghiNhanLuotDatLaiMatKhau('tra-cuu-sdt', $actor['Ma_TK'], __DIR__, 30)) {
            throw new LoiXacThuc('Đã đạt giới hạn tra cứu. Vui lòng thử lại sau.', 429);
        }
        $khach = traCuuKhachTheoSoDienThoai($sdt);
        if (count($khach) > 1) throw new LoiXacThuc('Có nhiều hồ sơ phù hợp. Chuyển quản lý xác minh.', 409);
        return $khach;
    }
    if ($action !== 'danh-sach') {
        $id = $action === 'them' ? null : docMaDanhBaKhachHang($query['id'] ?? null, 'id');
        if ($action === 'cap-nhat-trang-thai') {
            if ($supportOnly) {
                throw new LoiXacThuc('Bạn không có quyền đổi trạng thái tài khoản khách.', 403);
            }
            if (array_keys($body) !== ['status'] || !in_array($body['status'], ['Hoạt Động', 'Khóa'], true)) {
                throw new LoiXacThuc('Trạng thái tài khoản không hợp lệ.', 400);
            }
            $khach = doiTrangThaiTaiKhoanKhach($actor, $branch, $id, $body['status']);
            if (!$toanHeThong) unset($khach['Dia_Chi']);
            return $khach;
        }
        $banGhi = $action === 'chi-tiet'
            ? timHoSoKhachHang(database(), $id, $branch) ?? throw new LoiXacThuc('Không tìm thấy khách hàng trong phạm vi được phép.', 404)
            : luuHoSoKhachTaiQuay($actor, $branch, $id, kiemTraDuLieuKhachTaiQuay($body, $action === 'them'));
        if (!$toanHeThong) unset($banGhi['Dia_Chi']);
        if ($supportOnly) {
            $banGhi = ['Ma_KH' => $banGhi['Ma_KH'], 'Ho_Ten' => $banGhi['Ho_Ten'], 'SDT' => $banGhi['SDT']];
        }
        if ($action === 'chi-tiet' && $toanHeThong) {
            $banGhi['Dia_Chi_Nhan_Hang'] = array_map(static fn (array $diaChi): array =>
                array_intersect_key($diaChi, array_flip(['Ten_Nguoi_Nhan', 'Dia_Chi', 'Phuong_Xa', 'Tinh_Thanh', 'Mac_Dinh'])),
                danhSachDiaChiKhachHang($banGhi['Ma_KH']));
        }
        if ($action === 'chi-tiet') {
            if ($supportOnly) require_once __DIR__ . '/../Models/DanhBaLeTan.php';
            $banGhi['Thu_Cung'] = $supportOnly
                ? docThuCungDanhBaLeTan(database(),$branch,$id,false)
                : docThuCungTrongPhamViKhach($id, $branch);
        }
        return $banGhi;
    }

    if (isset($query['branch_id'])) {
        $requestedBranch = docMaDanhBaKhachHang($query['branch_id'], 'branch_id');
        if ($toanHeThong) {
            $branch = $requestedBranch;
        } else {
            kiemTraPhamViDuLieu(null, $requestedBranch);
        }
    }
    $taiKhoan = $query['account'] ?? null;
    if ($taiKhoan !== null) {
        if ($supportOnly) {
            throw new LoiXacThuc('Vai trò này không được lọc theo tài khoản online.', 403);
        }
        if (!in_array($taiKhoan, ['linked', 'unlinked'], true)) {
            throw new LoiXacThuc('Bộ lọc tài khoản không hợp lệ.', 400);
        }
    }
    $trangThai = $query['status'] ?? null;
    if ($trangThai !== null) {
        if ($supportOnly) {
            throw new LoiXacThuc('Vai trò này không được lọc theo trạng thái tài khoản.', 403);
        }
        if (!in_array($trangThai, ['Hoạt Động', 'Khóa'], true)) {
            throw new LoiXacThuc('Trạng thái tài khoản không hợp lệ.', 400);
        }
    }
    $q = $query['q'] ?? '';
    if (!is_string($q) || !mb_check_encoding($q, 'UTF-8') || str_contains($q, "\0") || mb_strlen(trim($q), 'UTF-8') > 254) {
        throw new LoiXacThuc('Tham số q phải là chuỗi UTF-8 tối đa 254 ký tự.', 400);
    }
    $sapXep = $query['sort'] ?? 'name_asc';
    if (!is_string($sapXep) || !isset(SAP_XEP_DANH_SACH_KHACH_HANG[$sapXep])) {
        throw new LoiXacThuc('Thứ tự sắp xếp không hợp lệ.', 400);
    }
    return danhSachKhachHang($branch, $supportOnly, ['q' => trim($q), 'account' => $taiKhoan, 'status' => $trangThai, 'sort' => $sapXep],
        docPhanTrangKhachHang($query['page'] ?? '1', 'page', 10000), docPhanTrangKhachHang($query['page_size'] ?? '20', 'page_size', 100));
}

function doiTrangThaiTaiKhoanKhach(array $actor, ?string $maCN, string $maKH, string $trangThai): array
{
    $pdo = database();
    $pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    $pdo->beginTransaction();
    try {
        if (timTaiKhoanTheoMa($actor['Ma_TK'], $_SESSION['credential_stamp'], true) === null) {
            throw new LoiXacThuc('Vui lòng đăng nhập lại.', 401);
        }
        $khach = timHoSoKhachHang($pdo, $maKH, $maCN)
            ?? throw new LoiXacThuc('Không tìm thấy khách hàng trong phạm vi được phép.', 404);
        if ($khach['Ma_TK'] === null) {
            throw new LoiXacThuc('Khách hàng chưa có tài khoản online.', 409);
        }
        $trangThaiCu = khoaTaiKhoanKhachHang($pdo, $khach['Ma_TK']);
        $khachDaKhoa = timHoSoKhachHang($pdo, $maKH, $maCN, true);
        if ($trangThaiCu === null || $khachDaKhoa === null || $khachDaKhoa['Ma_TK'] !== $khach['Ma_TK']) {
            throw new LoiXacThuc('Thông tin hoặc phạm vi của khách hàng đã thay đổi.', 409);
        }
        if ($trangThai !== $trangThaiCu) {
            if ($trangThai === 'Khóa' && khachHangCoGiaoDichMo($pdo, $maKH)) {
                throw new LoiXacThuc('Khách hàng còn đơn hàng hoặc lịch dịch vụ chưa hoàn tất.', 409);
            }
            capNhatTrangThaiTaiKhoanKhach($pdo, $khach['Ma_TK'], $trangThai);
        }
        $khach['Trang_Thai_Tai_Khoan'] = $trangThai;
        $pdo->commit();
        return $khach;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($e instanceof PDOException && in_array((int) ($e->errorInfo[1] ?? 0), [1205, 1213], true)) {
            throw new LoiXacThuc('Dữ liệu đang thay đổi. Vui lòng thử lại.', 409);
        }
        throw $e;
    }
}
