<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/XacThuc.php';
require_once __DIR__ . '/../../Config/mail.php';
require_once __DIR__ . '/../Services/GuiMailDatLaiMatKhau.php';

const THOI_HAN_DAT_LAI_MAT_KHAU = 900;
const MUC_DICH_DAT_LAI_MAT_KHAU = 'password-reset';

function layTruongXacThuc(array $body, string $key): string
{
    if (!isset($body[$key]) || !is_string($body[$key])) {
        throw new LoiXacThuc("Thiếu hoặc sai kiểu trường $key.", 400);
    }
    return $body[$key];
}

function emailHopLe(string $value): bool
{
    return strlen($value) <= 254 && filter_var($value, FILTER_VALIDATE_EMAIL) !== false;
}

function soDienThoaiHopLe(string $value): bool
{
    return preg_match('/^0[0-9]{9}$/D', $value) === 1;
}

function xacNhanMatKhau(array $body): string
{
    $matKhau = layTruongXacThuc($body, 'password');
    if ($matKhau !== layTruongXacThuc($body, 'password_confirmation')) {
        throw new LoiXacThuc('Xác nhận mật khẩu không khớp.', 400);
    }
    if (mb_strlen($matKhau, 'UTF-8') < 6 || strlen($matKhau) > 72 || str_contains($matKhau, "\0")) {
        throw new LoiXacThuc('Mật khẩu phải từ 6 ký tự, tối đa 72 byte và không chứa ký tự NUL.', 400);
    }
    return $matKhau;
}

function dangKyTaiKhoan(array $body): array
{
    $ten = trim(layTruongXacThuc($body, 'name'));
    $diaChiEmail = trim(layTruongXacThuc($body, 'email'));
    $soDienThoai = trim(layTruongXacThuc($body, 'phone'));
    $matKhau = xacNhanMatKhau($body);
    if ($ten === '' || mb_strlen($ten, 'UTF-8') > 100 || !emailHopLe($diaChiEmail) || !soDienThoaiHopLe($soDienThoai)) {
        throw new LoiXacThuc('Kiểm tra họ tên, email và SĐT (10 chữ số bắt đầu bằng 0).', 400);
    }
    try {
        $ketQua = taoTaiKhoanKhachHang($ten, $diaChiEmail, $soDienThoai, password_hash($matKhau, PASSWORD_DEFAULT));
        if (array_key_exists('cho_xac_minh', $ketQua)) {
            if ($ketQua['cho_xac_minh'] !== null) guiXacMinhLienKet($ketQua['cho_xac_minh']);
            return [];
        }
        return $ketQua;
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? null) === 1062) {
            throw new LoiXacThuc('Email hoặc số điện thoại đã được sử dụng.', 409);
        }
        throw $e;
    }
}

function chuKyLienKet(string $noiDung, array $khach): string
{
    return hash_hmac('sha256', json_encode(['lien-ket-khach', $noiDung, $khach], JSON_THROW_ON_ERROR), layKhoaDatLaiMatKhau());
}

function guiXacMinhLienKet(array $khach): void
{
    $khoa = layKhoaDatLaiMatKhau();
    if (!ghiNhanLuotDatLaiMatKhau('lien-ket-ip', $_SERVER['REMOTE_ADDR'] ?? '', $khoa, 5)
        || !ghiNhanLuotDatLaiMatKhau('lien-ket-khach', $khach['Ma_KH'], $khoa, 2)) return;
    $url = cauHinhMail()['reset_url'];
    $https = parse_url($url, PHP_URL_SCHEME) === 'https';
    $local = parse_url($url, PHP_URL_SCHEME) === 'http' && in_array(parse_url($url, PHP_URL_HOST), ['localhost', '127.0.0.1'], true);
    if (!filter_var($url, FILTER_VALIDATE_URL) || (!$https && !$local) || str_contains($url, '#')) {
        throw new LoiXacThuc('Dịch vụ xác minh chưa được cấu hình.', 503);
    }
    $noiDung = rtrim(strtr(base64_encode(json_encode([$khach['Ma_KH'], time() + 900, bin2hex(random_bytes(16))],
        JSON_THROW_ON_ERROR)), '+/', '-_'), '=');
    $mailer = taoMailerDatLaiMatKhau();
    try {
        guiEmailLienKet($mailer, $khach['Email'], $url . '#lien-ket=' . $noiDung . '.' . chuKyLienKet($noiDung, $khach));
    } finally {
        $mailer->smtpClose();
    }
}

function docHoSoTuTokenLienKet(string $token, bool $khoa): array
{
    $loi = new LoiXacThuc('Liên kết không hợp lệ hoặc đã hết hạn. Vui lòng đăng ký lại hoặc xác minh tại quầy.', 400);
    if (!preg_match('/\A([A-Za-z0-9_-]{1,512})\.([0-9a-f]{64})\z/', $token, $phan)) throw $loi;
    $duLieu = json_decode((string) base64_decode(strtr($phan[1], '-_', '+/'), true), true);
    if (!is_array($duLieu) || !is_string($duLieu[0] ?? null) || !is_int($duLieu[1] ?? null)
        || $duLieu[1] <= time() || $duLieu[1] > time() + 900) throw $loi;
    $lenh = database()->prepare('SELECT k.* FROM Khach_Hang k WHERE Ma_KH = ? AND Ma_TK IS NULL' . ($khoa ? ' FOR UPDATE' : ''));
    $lenh->execute([$duLieu[0]]);
    $khach = $lenh->fetch();
    if (!$khach || $duLieu[1] <= time() || !hash_equals(chuKyLienKet($phan[1], $khach), $phan[2])) throw $loi;
    return $khach;
}

function hoanTatLienKet(array $body): void
{
    $token = $_SESSION['lien_ket_khach'] ?? '';
    $bam = password_hash(xacNhanMatKhau($body), PASSWORD_DEFAULT);
    $db = database();
    $db->beginTransaction();
    try {
        $khach = docHoSoTuTokenLienKet($token, true);
        $ungVien = timUngVienLienKet($db, $khach['Email'], $khach['SDT'], true);
        if (count($ungVien) !== 1 || $ungVien[0]['Ma_KH'] !== $khach['Ma_KH']) {
            throw new LoiXacThuc('Vui lòng xác minh thông tin tại quầy.', 409);
        }
        $trung = $db->prepare('SELECT Ma_TK FROM Tai_Khoan WHERE Email = ? OR SDT = ? LIMIT 1 FOR UPDATE');
        $trung->execute([$khach['Email'], $khach['SDT']]);
        if ($trung->fetchColumn()) throw new LoiXacThuc('Vui lòng xác minh thông tin tại quầy.', 409);
        $maTK = themTaiKhoan('VT01', $khach['Ho_Ten'], $khach['Email'], $khach['SDT'], $bam);
        $lenh = $db->prepare('UPDATE Khach_Hang SET Ma_TK = ? WHERE Ma_KH = ? AND Ma_TK IS NULL');
        $lenh->execute([$maTK, $khach['Ma_KH']]);
        if ($lenh->rowCount() !== 1) throw new LoiXacThuc('Hồ sơ đã thay đổi.', 409);
        $db->commit();
        unset($_SESSION['lien_ket_khach']);
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        if ($e instanceof PDOException && in_array((int) ($e->errorInfo[1] ?? 0), [1062,1205,1213], true)) {
            throw new LoiXacThuc('Hồ sơ vừa thay đổi. Vui lòng xác minh lại.', 409);
        }
        throw $e;
    }
}

function dangNhapTaiKhoan(array $body): array
{
    $key = !array_key_exists('identifier', $body) && array_key_exists('email', $body) ? 'email' : 'identifier';
    $dinhDanh = trim(layTruongXacThuc($body, $key));
    $isEmail = emailHopLe($dinhDanh);
    $matKhau = layTruongXacThuc($body, 'password');
    if ((!$isEmail && !soDienThoaiHopLe($dinhDanh)) || $matKhau === '' || str_contains($matKhau, "\0")) {
        throw new LoiXacThuc('Định danh hoặc mật khẩu không hợp lệ.', 400);
    }
    $banGhi = timThongTinDangNhap($dinhDanh, $isEmail);
    // bcrypt chỉ xét 72 byte đầu. Từ chối đầu vào dài hơn cho loại hash này.
    if (!$banGhi ||
        (strlen($matKhau) > 72 && password_get_info($banGhi['Mat_Khau_Bam'])['algoName'] === 'bcrypt') ||
        !password_verify($matKhau, $banGhi['Mat_Khau_Bam'])) {
        throw new LoiXacThuc('Thông tin đăng nhập chưa đúng.', 401);
    }
    $stamp = $banGhi['Credential_Stamp'];
    $nguoiDung = timTaiKhoanTheoMa($banGhi['Ma_TK'], $stamp);
    if (!$nguoiDung) {
        throw new LoiXacThuc('Tài khoản đã bị khóa hoặc ngừng hoạt động.', 403);
    }
    if (!session_regenerate_id(true)) {
        throw new RuntimeException('Không thể đổi mã phiên.');
    }
    $_SESSION = ['account_id' => $nguoiDung['Ma_TK'], 'credential_stamp' => $stamp];
    return $nguoiDung;
}

function capNhatHoSoCaNhan(array $body): array
{
    $nguoiDung = yeuCauDangNhap();
    $khachHang = $nguoiDung['Ma_VT'] === 'VT01';
    if (($khachHang ? $nguoiDung['Ma_KH'] : $nguoiDung['Ma_NV']) === null) {
        throw new LoiXacThuc('Tài khoản chưa có hồ sơ phù hợp.', 403);
    }
    if (array_diff(array_keys($body), ['name', 'email', 'phone'])) {
        throw new LoiXacThuc('Chỉ được cập nhật họ tên, email và số điện thoại.', 400);
    }
    $ten = trim(layTruongXacThuc($body, 'name'));
    $diaChiEmail = trim(layTruongXacThuc($body, 'email'));
    $soDienThoai = trim(layTruongXacThuc($body, 'phone'));
    if ($ten === '' || mb_strlen($ten, 'UTF-8') > 100 || str_contains($body['name'] . $body['email'] . $body['phone'], "\0")
        || !emailHopLe($diaChiEmail) || !soDienThoaiHopLe($soDienThoai)) {
        throw new LoiXacThuc('Kiểm tra họ tên, email và SĐT (10 chữ số bắt đầu bằng 0).', 400);
    }

    try {
        if (!$khachHang) {
            [$updated, $stamp] = capNhatLienHeCaNhanNhanVien($nguoiDung['Ma_TK'], $_SESSION['credential_stamp'], $ten, $diaChiEmail, $soDienThoai)
                ?? throw new LoiXacThuc('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
            $_SESSION['credential_stamp'] = $stamp;
            return $updated;
        }
        $updated = capNhatHoSoKhachHang($nguoiDung['Ma_TK'], $nguoiDung['Ma_KH'], $_SESSION['credential_stamp'], $ten, $diaChiEmail, $soDienThoai);
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? null) === 1062) {
            throw new LoiXacThuc('Email hoặc số điện thoại đã được sử dụng.', 409);
        }
        throw $e;
    }
    if ($updated === null) {
        yeuCauVaiTro(['VT01']);
        throw new LoiXacThuc('Hồ sơ khách hàng không còn thuộc tài khoản này.', 403);
    }
    return $updated;
}

function doiMatKhauCaNhan(array $body): void
{
    $nguoiDung = yeuCauDangNhap();
    if (array_diff(array_keys($body), ['current_password', 'password', 'password_confirmation'])) {
        throw new LoiXacThuc('Yêu cầu đổi mật khẩu chứa trường không được hỗ trợ.', 400);
    }
    $hienTai = layTruongXacThuc($body, 'current_password');
    if ($hienTai === '' || str_contains($hienTai, "\0")) {
        throw new LoiXacThuc('Mật khẩu hiện tại không hợp lệ.', 400);
    }
    $matKhau = xacNhanMatKhau($body);
    $account = timTaiKhoanDuDieuKienDatLaiMatKhau($nguoiDung['Ma_TK'], false);
    if (!$account || !hash_equals($_SESSION['credential_stamp'], $account['Credential_Stamp'])) {
        throw new LoiXacThuc('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
    }
    $maBam = $account['Mat_Khau_Bam'];
    if ((strlen($hienTai) > 72 && password_get_info($maBam)['algoName'] === 'bcrypt') ||
        !password_verify($hienTai, $maBam)) {
        throw new LoiXacThuc('Mật khẩu hiện tại không đúng.', 400);
    }
    if (!capNhatMatKhauTaiKhoan($nguoiDung['Ma_TK'], $maBam, password_hash($matKhau, PASSWORD_DEFAULT), $account['Credential_Stamp'])) {
        throw new LoiXacThuc('Phiên đăng nhập đã hết hiệu lực. Vui lòng đăng nhập lại.', 401);
    }
}

function layKhoaDatLaiMatKhau(): string
{
    $khoaBiMat = cauHinhMail()['reset_secret'];
    if (!preg_match('/\A[0-9a-fA-F]{64}\z/', $khoaBiMat)) {
        throw new LoiXacThuc('Dịch vụ đặt lại mật khẩu chưa được cấu hình.', 503);
    }
    return hex2bin($khoaBiMat);
}

function kyTokenDatLaiMatKhau(string $payload, array $account, string $key): string
{
    $duLieuCanKy = [$payload, $account['Email'], $account['Mat_Khau_Bam'], $account['Credential_Stamp']];
    $thongBao = json_encode($duLieuCanKy,
        JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    return hash_hmac('sha256', $thongBao, $key);
}

function ghiNhanLuotDatLaiMatKhau(string $scope, string $id, string $key, int $limit): bool
{
    $dir = cauHinhMail()['reset_rate_dir'] ?: sys_get_temp_dir() . DIRECTORY_SEPARATOR .
        'pawnest-reset-' . hash('sha256', dirname(__DIR__, 2));
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        throw new RuntimeException('Không tạo được nơi lưu bộ đếm gửi email.');
    }
    $file = @fopen($dir . DIRECTORY_SEPARATOR . 'quota.json', 'c+b');
    if ($file === false) {
        throw new RuntimeException('Không mở được nơi lưu bộ đếm gửi email.');
    }
    try {
        if (!flock($file, LOCK_EX)) {
            throw new RuntimeException('Không khóa được bộ đếm gửi email.');
        }
        $duLieuDaLuu = stream_get_contents($file);
        $cacMuc = $duLieuDaLuu === '' ? [] : json_decode($duLieuDaLuu, true, 8, JSON_THROW_ON_ERROR);
        $thoiDiemHienTai = time();
        $cacMuc = array_filter($cacMuc, fn (array $entry): bool => $entry['until'] > $thoiDiemHienTai);
        $maNhomHanMuc = hash_hmac('sha256', "quota:$scope:$id", $key);
        $entry = $cacMuc[$maNhomHanMuc] ?? ['count' => 0, 'until' => $thoiDiemHienTai + THOI_HAN_DAT_LAI_MAT_KHAU];
        if ($entry['count'] >= $limit || (!isset($cacMuc[$maNhomHanMuc]) && count($cacMuc) >= 4096)) {
            return false;
        }
        $entry['count']++;
        $cacMuc[$maNhomHanMuc] = $entry;
        $json = json_encode($cacMuc, JSON_THROW_ON_ERROR);
        if (!rewind($file) || !ftruncate($file, 0) || fwrite($file, $json) !== strlen($json) || !fflush($file)) {
            throw new RuntimeException('Không ghi được bộ đếm gửi email.');
        }
        return true;
    } finally {
        fclose($file);
    }
}

function yeuCauDatLaiMatKhau(array $body, ?string $expectedAccountId = null, string $nguCanh = 'quen-mat-khau'): bool
{
    $diaChiEmail = trim(layTruongXacThuc($body, 'email'));
    if (!emailHopLe($diaChiEmail)) {
        throw new LoiXacThuc('Email không hợp lệ.', 400);
    }
    $key = layKhoaDatLaiMatKhau();
    $url = cauHinhMail()['reset_url'];
    $scheme = parse_url($url, PHP_URL_SCHEME);
    $localHttp = $scheme === 'http' && in_array(parse_url($url, PHP_URL_HOST), ['localhost', '127.0.0.1'], true);
    if (!filter_var($url, FILTER_VALIDATE_URL) || ($scheme !== 'https' && !$localHttp) || str_contains($url, '#')) {
        throw new LoiXacThuc('Dịch vụ gửi email chưa được cấu hình.', 503);
    }
    $mailer = taoMailerDatLaiMatKhau();
    if (!ghiNhanLuotDatLaiMatKhau('ip', $_SERVER['REMOTE_ADDR'] ?? '', $key, 5)) {
        return false;
    }
    try {
        // Kiểm tra SMTP trước khi tra tài khoản để lỗi kết nối không phụ thuộc địa chỉ nhận.
        ketNoiSmtpDatLaiMatKhau($mailer);
        $account = timTaiKhoanDuDieuKienDatLaiMatKhau($diaChiEmail, true);
        if (!$account || ($expectedAccountId !== null && $account['Ma_TK'] !== $expectedAccountId) ||
            !ghiNhanLuotDatLaiMatKhau('account', $account['Ma_TK'], $key, 1)) {
            return false;
        }

        $thoiDiemHienTai = time();
        $duLieuToken = json_encode([
            'sub' => $account['Ma_TK'],
            'purpose' => MUC_DICH_DAT_LAI_MAT_KHAU,
            'iat' => $thoiDiemHienTai,
            'exp' => $thoiDiemHienTai + THOI_HAN_DAT_LAI_MAT_KHAU,
            'nonce' => bin2hex(random_bytes(16)),
        ], JSON_THROW_ON_ERROR);
        $payload = rtrim(strtr(base64_encode($duLieuToken), '+/', '-_'), '=');
        $tokenXacThuc = $payload . '.' . kyTokenDatLaiMatKhau($payload, $account, $key);
        guiEmailDatLaiMatKhau($mailer, $account['Email'], $url . '#token=' . $tokenXacThuc, $nguCanh);
        return true;
    } finally {
        $mailer->smtpClose();
    }
}

function docDuLieuTokenDatLaiMatKhau(string $payload): ?array
{
    $json = base64_decode(strtr($payload, '-_', '+/'), true);
    $duLieuToken = $json === false ? null : json_decode($json, true, 8);
    $thoiDiemHienTai = time();
    if (!is_array($duLieuToken) || !is_string($duLieuToken['sub'] ?? null) || $duLieuToken['sub'] === '' ||
        mb_strlen($duLieuToken['sub'], 'UTF-8') > 20 || ($duLieuToken['purpose'] ?? null) !== MUC_DICH_DAT_LAI_MAT_KHAU ||
        !is_int($duLieuToken['iat'] ?? null) || !is_int($duLieuToken['exp'] ?? null) ||
        $duLieuToken['iat'] > $thoiDiemHienTai || $duLieuToken['exp'] <= $thoiDiemHienTai || $duLieuToken['exp'] - $duLieuToken['iat'] !== THOI_HAN_DAT_LAI_MAT_KHAU ||
        !is_string($duLieuToken['nonce'] ?? null) || !preg_match('/\A[0-9a-f]{32}\z/', $duLieuToken['nonce'])) {
        return null;
    }
    return $duLieuToken;
}

function datLaiMatKhauBangToken(array $body): void
{
    $tokenXacThuc = layTruongXacThuc($body, 'token');
    $matKhau = xacNhanMatKhau($body);
    $thongBaoTokenKhongHopLe = 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.';
    if (!preg_match('/\A([A-Za-z0-9_-]{1,1024})\.([0-9a-f]{64})\z/', $tokenXacThuc, $cacPhan)) {
        throw new LoiXacThuc($thongBaoTokenKhongHopLe, 400);
    }
    $key = layKhoaDatLaiMatKhau();
    $duLieuToken = docDuLieuTokenDatLaiMatKhau($cacPhan[1]);
    $account = $duLieuToken ? timTaiKhoanDuDieuKienDatLaiMatKhau($duLieuToken['sub'], false) : null;
    if (!$account || !hash_equals(kyTokenDatLaiMatKhau($cacPhan[1], $account, $key), $cacPhan[2]) ||
        !capNhatMatKhauKhiDatLai($account, password_hash($matKhau, PASSWORD_DEFAULT), $duLieuToken['exp'])) {
        throw new LoiXacThuc($thongBaoTokenKhongHopLe, 400);
    }
}

function docTaiKhoanQuanTri(string $hanhDong, array $query): array
{
    yeuCauVaiTroNhanVien(['VT06']);
    $duocPhep = $hanhDong === 'chi-tiet-tai-khoan'
        ? ['action', 'id'] : ['action', 'q', 'role', 'status', 'page', 'page_size'];
    if (array_diff(array_keys($query), $duocPhep)) {
        throw new LoiXacThuc('Yêu cầu chứa tham số không được hỗ trợ.', 400);
    }
    if ($hanhDong === 'chi-tiet-tai-khoan') {
        $maTK = $query['id'] ?? null;
        if (!is_string($maTK) || preg_match('/\A[^\x00-\x20\x7f]{1,20}\z/u', $maTK) !== 1) {
            throw new LoiXacThuc('Mã tài khoản không hợp lệ.', 400);
        }
        return timTaiKhoanQuanTri($maTK) ?? throw new LoiXacThuc('Không tìm thấy tài khoản.', 404);
    }
    $q = $query['q'] ?? '';
    $role = $query['role'] ?? null;
    $status = $query['status'] ?? null;
    if (!is_string($q) || !mb_check_encoding($q, 'UTF-8') || str_contains($q, "\0") || mb_strlen(trim($q), 'UTF-8') > 254
        || ($role !== null && !in_array($role, ['VT01', 'VT02', 'VT03', 'VT04', 'VT05', 'VT06'], true))
        || ($status !== null && !in_array($status, ['Hoạt Động', 'Khóa'], true))) {
        throw new LoiXacThuc('Từ khóa hoặc bộ lọc không hợp lệ.', 400);
    }
    $page = filter_var($query['page'] ?? 1, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 10000]]);
    $size = filter_var($query['page_size'] ?? 20, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100]]);
    if ($page === false || $size === false) {
        throw new LoiXacThuc('Phân trang không hợp lệ.', 400);
    }
    return danhSachTaiKhoanQuanTri(trim($q), $role, $status, $page, $size);
}
