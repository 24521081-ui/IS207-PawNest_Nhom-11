<?php
declare(strict_types=1);

// Chỉ kiểm tra môi trường, không in bí mật, kết nối DB hoặc tạo tệp.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$tuyChon = array_slice($argv, 1);
$upload = in_array('--upload', $tuyChon, true);
$mail = in_array('--mail', $tuyChon, true);
$geoapify = in_array('--geoapify', $tuyChon, true);
$demo = in_array('--demo', $tuyChon, true);
$thieu = false;
function baoMoiTruong(string $muc, bool $dat, bool $batBuoc = true): void
{
    global $thieu;
    echo ($dat ? 'OK' : ($batBuoc ? 'MISSING' : 'OPTIONAL')) . "\t" . $muc . PHP_EOL;
    if (!$dat && $batBuoc) $thieu = true;
}
function soByteIni(string $giaTri): int
{
    $giaTri = trim($giaTri);
    $so = (int) $giaTri;
    return $so * match (strtolower(substr($giaTri, -1))) { 'g' => 1073741824, 'm' => 1048576, 'k' => 1024, default => 1 };
}
function thuMucGhiNgoaiPublic(string $duongDan): bool
{
    // Dấu .. được realpath giải sau khi tìm thư mục tổ tiên đã tồn tại.
    if ($duongDan === '' || str_contains($duongDan, "\0")) return false;
    $duoi = [];
    $moc = $duongDan;
    while (!file_exists($moc) && dirname($moc) !== $moc) {
        array_unshift($duoi, basename($moc));
        $moc = dirname($moc);
    }
    $giai = realpath($moc);
    if ($giai === false || !is_dir($giai) || !is_writable($giai) || in_array('..', $duoi, true)) return false;
    $dich = str_replace('\\', '/', $giai . '/' . implode('/', $duoi));
    $public = str_replace('\\', '/', (string) realpath(dirname(__DIR__) . '/public'));
    if (PHP_OS_FAMILY === 'Windows') { $dich = strtolower($dich); $public = strtolower($public); }
    return !str_starts_with(rtrim($dich, '/') . '/', rtrim($public, '/') . '/');
}
baoMoiTruong('PHP >=8.2, <9.0', PHP_VERSION_ID >= 80200 && PHP_VERSION_ID < 90000);
foreach (['PDO','pdo_mysql','session','mbstring','openssl','iconv','ctype','filter','hash','json'] as $ten) baoMoiTruong('ext-' . $ten, extension_loaded($ten));
foreach (['gd','fileinfo'] as $ten) baoMoiTruong('ext-' . $ten . ' (upload)', extension_loaded($ten), $upload);
foreach (['jpeg','png','webp'] as $dinhDang) {
    baoMoiTruong('GD decode/encode ' . $dinhDang,
        function_exists('imagecreatefrom' . $dinhDang) && function_exists('image' . $dinhDang), $upload);
}
baoMoiTruong('ext-curl (Geoapify)', extension_loaded('curl'), $geoapify);
baoMoiTruong('PAWNEST_GEOAPIFY_API_KEY', trim((string) getenv('PAWNEST_GEOAPIFY_API_KEY')) !== '', $geoapify);
baoMoiTruong('Demo QR vendor', is_readable(dirname(__DIR__) . '/vendor/autoload.php'), $demo);
baoMoiTruong('vendor/autoload.php (Composer install)', is_file(dirname(__DIR__) . '/vendor/autoload.php'));
baoMoiTruong('session.save_handler=files', ini_get('session.save_handler') === 'files');
$session = preg_replace('/^\d+;(?:[0-7]+;)?/', '', (string) ini_get('session.save_path'));
baoMoiTruong('session.save_path writable, outside public', thuMucGhiNgoaiPublic($session ?: sys_get_temp_dir()));
baoMoiTruong('file_uploads=On', (bool) ini_get('file_uploads'), $upload);
baoMoiTruong('upload_tmp_dir writable', is_dir(ini_get('upload_tmp_dir') ?: sys_get_temp_dir())
    && is_writable(ini_get('upload_tmp_dir') ?: sys_get_temp_dir()), $upload);
baoMoiTruong('upload_max_filesize >=5M', soByteIni((string) ini_get('upload_max_filesize')) >= 5 * 1024 * 1024, $upload);
baoMoiTruong('post_max_size > upload_max_filesize', soByteIni((string) ini_get('post_max_size')) > soByteIni((string) ini_get('upload_max_filesize')), $upload);
baoMoiTruong('upload directory writable, outside public', thuMucGhiNgoaiPublic(getenv('PAWNEST_UPLOAD_DIR') ?: dirname(__DIR__) . '/var/anh'), $upload);
baoMoiTruong('reset quota directory writable, outside public', thuMucGhiNgoaiPublic(getenv('PAWNEST_RESET_RATE_DIR') ?: sys_get_temp_dir()), $mail);
// Không gọi SMTP hoặc Geoapify thật.
exit($thieu ? 1 : 0);
