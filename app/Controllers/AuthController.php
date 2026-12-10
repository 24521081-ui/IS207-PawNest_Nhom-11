<?php
declare(strict_types=1);
require_once __DIR__ . '/../Core/Auth.php';

function authField(array $body, string $key): string
{
    if (!isset($body[$key]) || !is_string($body[$key])) {
        throw new AuthError("Thiếu hoặc sai kiểu trường $key.", 400);
    }
    return $body[$key];
}

function registerAccount(array $body): array
{
    $name = trim(authField($body, 'name'));
    $email = trim(authField($body, 'email'));
    $phone = trim(authField($body, 'phone'));
    $password = authField($body, 'password');
    if ($name === '' || mb_strlen($name, 'UTF-8') > 100 ||
        !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254 ||
        !preg_match('/^0[0-9]{9}$/D', $phone) || mb_strlen($password, 'UTF-8') < 6 ||
        strlen($password) > 72 || str_contains($password, "\0")) {
        throw new AuthError('Kiểm tra họ tên, email, SĐT (10 chữ số bắt đầu bằng 0) và mật khẩu (từ 6 ký tự, tối đa 72 byte).', 400);
    }
    try {
        return createCustomerAccount($name, $email, $phone, password_hash($password, PASSWORD_DEFAULT));
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? null) === 1062) {
            throw new AuthError('Email hoặc số điện thoại đã được sử dụng.', 409);
        }
        throw $e;
    }
}

function loginAccount(array $body): array
{
    $email = trim(authField($body, 'email'));
    $password = authField($body, 'password');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '' || str_contains($password, "\0")) {
        throw new AuthError('Email hoặc mật khẩu không hợp lệ.', 400);
    }
    $record = credentialsByEmail($email);
    if (!$record || !password_verify($password, $record['Mat_Khau_Bam'])) {
        throw new AuthError('Email hoặc mật khẩu chưa đúng.', 401);
    }
    $user = accountById($record['Ma_TK']);
    if (!$user) {
        throw new AuthError('Tài khoản đã bị khóa hoặc ngừng hoạt động.', 403);
    }
    if (!session_regenerate_id(true)) {
        throw new RuntimeException('Không thể đổi mã phiên.');
    }
    $_SESSION = ['account_id' => $user['Ma_TK']];
    return $user;
}
