<?php
declare(strict_types=1);

function database(): PDO
{
    static $db;
    if ($db instanceof PDO) {
        return $db;
    }
    $path = __DIR__ . '/database.local.php';
    $local = is_file($path) ? require $path : [];
    $host = getenv('PAWNEST_DB_HOST') ?: ($local['host'] ?? '127.0.0.1');
    $port = getenv('PAWNEST_DB_PORT') ?: ($local['port'] ?? '3306');
    $user = getenv('PAWNEST_DB_USER') ?: ($local['user'] ?? '');
    $password = getenv('PAWNEST_DB_PASSWORD');
    $name = getenv('PAWNEST_DB_NAME') ?: ($local['name'] ?? 'paw_nest');
    if (!is_string($name) || !preg_match('/\A[A-Za-z0-9_]{1,64}\z/', $name)) {
        throw new RuntimeException('Tên database không hợp lệ.');
    }
    $db = new PDO("mysql:host=$host;port=$port;dbname=$name;charset=utf8mb4",
        $user, $password === false ? ($local['password'] ?? '') : $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    require_once dirname(__DIR__) . '/app/Models/MaDinhDanh.php';
    damBaoBoDemDinhDanh($db);
    return $db;
}
