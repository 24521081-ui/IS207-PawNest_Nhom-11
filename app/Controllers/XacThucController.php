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
        return taoTaiKhoanKhachHang($ten, $diaChiEmail, $soDienThoai, password_hash($matKhau, PASSWORD_DEFAULT));
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? null) === 1062) {
            throw new LoiXacThuc('Email hoặc số điện thoại đã được sử dụng.', 409);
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

function yeuCauDatLaiMatKhau(array $body, ?string $expectedAccountId = null): bool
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
        guiEmailDatLaiMatKhau($mailer, $account['Email'], $url . '#token=' . $tokenXacThuc);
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
