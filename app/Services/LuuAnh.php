<?php
declare(strict_types=1);

const MIME_ANH_PAWNEST = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

function thuMucLuuAnh(): string
{
    return getenv('PAWNEST_UPLOAD_DIR') ?: dirname(__DIR__, 2) . '/var/anh';
}

function tenAnhHopLe(mixed $ten): bool
{
    return is_string($ten) && preg_match('/\A[a-f0-9]{48}\.(jpg|png|webp)\z/', $ten) === 1;
}

function luuAnhTaiLen(array $file): string
{
    $gioiHan = 5 * 1024 * 1024;
    if (in_array($file['error'] ?? null, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
        throw new LoiXacThuc('Ảnh không được vượt quá 5 MB.', 413);
    }
    $tmp = $file['tmp_name'] ?? null;
    if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_string($tmp) || !is_uploaded_file($tmp)) {
        throw new LoiXacThuc('Chọn một tệp ảnh hợp lệ.', 400);
    }
    $kichThuocFile = filesize($tmp);
    if ($kichThuocFile === false || $kichThuocFile < 1 || $kichThuocFile > $gioiHan) {
        throw new LoiXacThuc('Ảnh không được vượt quá 5 MB.', 413);
    }
    if (!extension_loaded('fileinfo')) {
        throw new LoiXacThuc('Máy chủ chưa có bộ kiểm tra định dạng ảnh.', 503);
    }
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp);
    $kichThuocAnh = @getimagesize($tmp);
    if (!isset(MIME_ANH_PAWNEST[$mime]) || !$kichThuocAnh || $kichThuocAnh['mime'] !== $mime
        || $kichThuocAnh[0] * $kichThuocAnh[1] > 12000000) {
        throw new LoiXacThuc('Chỉ nhận ảnh JPEG, PNG hoặc WebP hợp lệ, tối đa 12 triệu điểm ảnh.', 400);
    }
    if (!extension_loaded('gd') || ($mime === 'image/webp' && !function_exists('imagewebp'))) {
        throw new LoiXacThuc('Máy chủ chưa có bộ xử lý định dạng ảnh này.', 503);
    }
    $anh = @imagecreatefromstring(file_get_contents($tmp));
    if (!$anh instanceof GdImage) {
        throw new LoiXacThuc('Không giải mã được nội dung ảnh.', 400);
    }
    $thuMuc = thuMucLuuAnh();
    if (!is_dir($thuMuc) && !@mkdir($thuMuc, 0700, true) && !is_dir($thuMuc)) {
        throw new RuntimeException('Không tạo được thư mục lưu ảnh.');
    }
    $thuMucDaGiai = realpath($thuMuc);
    $public = realpath(dirname(__DIR__, 2) . '/public');
    if ($thuMucDaGiai === false || $public === false
        || str_starts_with(strtolower($thuMucDaGiai . DIRECTORY_SEPARATOR), strtolower($public . DIRECTORY_SEPARATOR))) {
        throw new RuntimeException('Thư mục ảnh phải nằm ngoài public.');
    }
    $thuMuc = $thuMucDaGiai;
    $ten = bin2hex(random_bytes(24)) . '.' . MIME_ANH_PAWNEST[$mime];
    $duongDan = $thuMuc . DIRECTORY_SEPARATOR . $ten;
    $tep = @fopen($duongDan, 'xb');
    if ($tep === false) {
        throw new RuntimeException('Không tạo được tệp ảnh.');
    }
    try {
        imagesavealpha($anh, true);
        $daLuu = match ($mime) {
            'image/jpeg' => imagejpeg($anh, $tep, 90),
            'image/png' => imagepng($anh, $tep),
            'image/webp' => imagewebp($anh, $tep, 90),
        };
        fflush($tep);
        $soByte = fstat($tep)['size'];
        if (!$daLuu || $soByte < 1) {
            throw new RuntimeException('Không ghi được nội dung ảnh.');
        }
        if ($soByte > $gioiHan) {
            throw new LoiXacThuc('Ảnh sau khi xử lý vượt quá 5 MB.', 413);
        }
    } catch (Throwable $e) {
        fclose($tep);
        @unlink($duongDan);
        throw $e;
    }
    fclose($tep);
    return $ten;
}
