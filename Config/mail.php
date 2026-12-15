<?php
declare(strict_types=1);

/** @return array<string, string> */
function cauHinhMail(): array
{
    static $cauHinh;
    if ($cauHinh !== null) {
        return $cauHinh;
    }

    $duongDan = __DIR__ . '/mail.local.php';
    $cucBo = is_file($duongDan) ? require $duongDan : [];
    $cucBo = is_array($cucBo) ? $cucBo : [];
    $tenBien = [
        'host' => 'PAWNEST_SMTP_HOST',
        'port' => 'PAWNEST_SMTP_PORT',
        'encryption' => 'PAWNEST_SMTP_ENCRYPTION',
        'username' => 'PAWNEST_SMTP_USERNAME',
        'password' => 'PAWNEST_SMTP_PASSWORD',
        'from' => 'PAWNEST_MAIL_FROM',
        'reset_secret' => 'PAWNEST_RESET_SECRET',
        'reset_url' => 'PAWNEST_RESET_URL',
        'reset_rate_dir' => 'PAWNEST_RESET_RATE_DIR',
    ];

    $cauHinh = [];
    foreach ($tenBien as $khoa => $bien) {
        $giaTri = getenv($bien);
        if ($giaTri === false) {
            $giaTri = $cucBo[$khoa] ?? '';
        }
        $cauHinh[$khoa] = is_string($giaTri) || ($khoa === 'port' && is_int($giaTri)) ? (string) $giaTri : '';
    }
    return $cauHinh;
}
