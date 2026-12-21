<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\Exception as MailException;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;

require_once __DIR__ . '/../../Config/mail.php';

function taoMailerDatLaiMatKhau(): PHPMailer
{
    $cauHinh = cauHinhMail();
    $host = trim($cauHinh['host']);
    $port = filter_var($cauHinh['port'], FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 65535],
    ]);
    $encryption = strtolower(trim($cauHinh['encryption']));
    $username = trim($cauHinh['username']);
    $matKhau = $cauHinh['password'];
    $diaChiGui = trim($cauHinh['from']);
    $autoload = dirname(__DIR__, 2) . '/vendor/autoload.php';

    if ((!filter_var($host, FILTER_VALIDATE_IP) &&
            !filter_var($host, FILTER_VALIDATE_DOMAIN, FILTER_FLAG_HOSTNAME)) ||
        $port === false || !in_array($encryption, ['starttls', 'tls'], true) ||
        !filter_var($username, FILTER_VALIDATE_EMAIL) || trim($matKhau) === '' ||
        !extension_loaded('openssl') || !is_readable($autoload)) {
        throw new LoiXacThuc('Dịch vụ gửi email chưa được cấu hình.', 503);
    }

    require_once $autoload;
    if (!class_exists(PHPMailer::class) || !PHPMailer::validateAddress($diaChiGui)) {
        throw new LoiXacThuc('Dịch vụ gửi email chưa được cấu hình.', 503);
    }

    $mailer = new PHPMailer(true);
    $mailer->isSMTP();
    $mailer->Host = $host;
    $mailer->Port = $port;
    $mailer->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mailer->SMTPAuth = true;
    $mailer->Username = $username;
    $mailer->Password = $matKhau;
    $mailer->SMTPDebug = SMTP::DEBUG_OFF;
    $mailer->Timeout = 10;
    $mailer->getSMTPInstance()->Timelimit = 10;
    $mailer->CharSet = PHPMailer::CHARSET_UTF8;
    $mailer->setFrom($diaChiGui, 'PawNest');
    return $mailer;
}

function ketNoiSmtpDatLaiMatKhau(PHPMailer $mailer): void
{
    try {
        if (!$mailer->smtpConnect()) {
            throw new MailException();
        }
    } catch (MailException) {
        error_log('PawNest auth: reset SMTP connection, TLS or authentication failed.');
        throw new LoiXacThuc('Dịch vụ gửi email tạm thời không khả dụng.', 503);
    }
}

function taoNoiDungEmailDatLaiMatKhau(string $link, string $nguCanh = 'quen-mat-khau'): array
{
    if (!in_array($nguCanh, ['quen-mat-khau', 'tao-nhan-vien'], true)) {
        throw new InvalidArgumentException('Ngữ cảnh email không hợp lệ.');
    }
    $laTaoNhanVien = $nguCanh === 'tao-nhan-vien';
    $tieuDeEmail = $laTaoNhanVien
        ? 'PawNest — Thiết lập mật khẩu tài khoản nhân viên'
        : 'PawNest - Đặt lại mật khẩu';
    $tieuDeHopThu = $laTaoNhanVien ? 'Thiết lập mật khẩu tài khoản' : 'Đặt lại mật khẩu';
    $noiDung = $laTaoNhanVien
        ? 'Quản lý đã tạo tài khoản nhân viên PawNest cho bạn. Nhấn vào nút bên dưới để thiết lập mật khẩu đăng nhập.'
        : 'PawNest nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.';
    $nutBam = $laTaoNhanVien ? 'Thiết lập mật khẩu' : 'Đặt lại mật khẩu';
    $ghiChu = $laTaoNhanVien
        ? 'Nếu liên kết hết hạn hoặc bạn không nhận ra yêu cầu này, hãy liên hệ quản lý chi nhánh để được hỗ trợ.'
        : 'Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.';
    $escapedLink = htmlspecialchars($link, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $html = <<<HTML
            <!doctype html>
            <html lang="vi">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>{$tieuDeEmail}</title>
            </head>
            <body style="margin:0;padding:0;background-color:#fff8eb;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fff8eb;">
                    <tr>
                        <td align="center" style="padding:24px 12px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;font-family:Arial,sans-serif;color:#003459;">
                                <tr>
                                    <td style="padding:18px 20px;background-color:#003459;color:#ffffff;font-size:22px;font-weight:bold;line-height:28px;">PawNest</td>
                                </tr>
                                <tr>
                                    <td style="padding:24px 20px;font-size:16px;line-height:24px;">
                                        <h1 style="margin:0 0 16px;font-size:24px;line-height:32px;">{$tieuDeHopThu}</h1>
                                        <p style="margin:0 0 20px;">{$noiDung}</p>
                                        <table role="presentation" cellspacing="0" cellpadding="0">
                                            <tr>
                                                <td style="background-color:#003459;border-radius:6px;mso-padding-alt:12px 20px;">
                                                    <a href="{$escapedLink}" style="display:inline-block;padding:12px 20px;color:#ffffff;font-size:16px;font-weight:bold;line-height:24px;text-decoration:none;">{$nutBam}</a>
                                                </td>
                                            </tr>
                                        </table>
                                        <p style="margin:20px 0 12px;">Liên kết có hiệu lực trong <strong>15 phút</strong>.</p>
                                        <p style="margin:0;">{$ghiChu}</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            HTML;
    $altBody = $laTaoNhanVien
        ? "Quản lý đã tạo tài khoản nhân viên PawNest cho bạn.\r\n\r\n"
            . "Để thiết lập mật khẩu đăng nhập, hãy mở liên kết sau:\r\n$link\r\n\r\n"
            . "Liên kết có hiệu lực trong 15 phút.\r\n"
            . $ghiChu
        : "PawNest nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.\r\n\r\n"
            . "Để đặt lại mật khẩu, hãy mở liên kết sau:\r\n$link\r\n\r\n"
            . "Liên kết có hiệu lực trong 15 phút.\r\n"
            . $ghiChu;

    return ['subject' => $tieuDeEmail, 'body' => $html, 'alt_body' => $altBody];
}

function guiEmailDatLaiMatKhau(PHPMailer $mailer, string $recipient, string $link, string $nguCanh = 'quen-mat-khau'): void
{
    try {
        $mau = taoNoiDungEmailDatLaiMatKhau($link, $nguCanh);
        $mailer->addAddress($recipient);
        $mailer->Subject = $mau['subject'];
        $mailer->isHTML(true);
        $mailer->Body = $mau['body'];
        $mailer->AltBody = $mau['alt_body'];
        if (!$mailer->send()) {
            throw new MailException();
        }
    } catch (MailException) {
        error_log('PawNest auth: reset SMTP delivery failed.');
        throw new LoiXacThuc('Dịch vụ gửi email tạm thời không khả dụng.', 503);
    }
}

function guiEmailLienKet(PHPMailer $mailer, string $email, string $lienKet): void
{
    try {
        $mailer->addAddress($email);
        $mailer->Subject = 'PawNest - Xác minh liên kết tài khoản';
        $mailer->isHTML(false);
        $mailer->Body = "Để liên kết hồ sơ PawNest và tự đặt mật khẩu, mở liên kết trong 15 phút:\n$lienKet\n"
            . 'Nếu bạn không yêu cầu đăng ký, hãy bỏ qua thư này.';
        if (!$mailer->send()) throw new MailException();
    } catch (MailException) {
        throw new LoiXacThuc('Dịch vụ gửi email tạm thời không khả dụng.', 503);
    }
}
